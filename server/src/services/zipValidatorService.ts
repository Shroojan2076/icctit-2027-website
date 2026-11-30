import AdmZip from 'adm-zip';
import { PDFDocument } from 'pdf-lib';

export interface ZipValidationResult {
  valid: boolean;
  paperId: string;
  pdfFound: boolean;
  pdfFilename?: string;
  sourceFound: boolean;
  sourceType?: 'WORD' | 'LATEX';
  pageCount: number;
  message?: string;
}

export async function validateCameraReadyZip(
  zipFilePathOrBuffer: string | Buffer,
  originalFilename: string
): Promise<ZipValidationResult> {
  // 1. Verify filename pattern: ICCTIT2027-ID_<PaperID>.zip
  const match = originalFilename.match(/^(.+)\.zip$/i);
  if (!match || /[\\/]/.test(originalFilename)) {
    throw new Error(
      `Invalid package filename format: please upload a ZIP archive with a valid filename.`
    );
  }

  const paperId = match[1];

  // 2. Open zip using AdmZip
  let zip: AdmZip;
  try {
    zip = new AdmZip(zipFilePathOrBuffer);
  } catch (err: any) {
    throw new Error(`Failed to read uploaded .zip file: ${err.message}`);
  }

  const entries = zip.getEntries();
  if (entries.length === 0) {
    throw new Error('The uploaded .zip archive is empty.');
  }

  let pdfEntry: AdmZip.IZipEntry | null = null;
  let sourceEntry: AdmZip.IZipEntry | null = null;
  let sourceType: 'WORD' | 'LATEX' | undefined;

  for (const entry of entries) {
    if (entry.isDirectory) continue;
    const nameLower = entry.name.toLowerCase();

    if (nameLower.endsWith('.pdf')) {
      pdfEntry = entry;
    } else if (nameLower.endsWith('.docx') || nameLower.endsWith('.doc')) {
      sourceEntry = entry;
      sourceType = 'WORD';
    } else if (nameLower.endsWith('.tex')) {
      sourceEntry = entry;
      sourceType = 'LATEX';
    }
  }

  if (!pdfEntry) {
    throw new Error(
      'Missing compiled PDF manuscript! Your .zip archive must contain the final manuscript PDF.'
    );
  }

  if (!sourceEntry) {
    throw new Error(
      'Missing editable manuscript source files! Your .zip archive must contain your original Word (.docx/.doc) or LaTeX (.tex) files.'
    );
  }

  // 3. Read the PDF and report its page count; ICCTIT 2027 page limits are pending publication.
  let pageCount = 0;
  try {
    const pdfBuffer = pdfEntry.getData();
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    pageCount = pdfDoc.getPageCount();
  } catch (pdfErr: any) {
    throw new Error(`Failed to parse enclosed PDF manuscript: ${pdfErr.message}`);
  }

  if (pageCount < 1) {
    throw new Error(
      `Page count violation: Manuscript contains ${pageCount} pages. the uploaded PDF contains no pages.`
    );
  }

  return {
    valid: true,
    paperId,
    pdfFound: true,
    pdfFilename: pdfEntry.name,
    sourceFound: true,
    sourceType,
    pageCount,
    message: `Structural validation successful. Found PDF (${pageCount} pages) and ${sourceType} source file. Official page and formatting requirements are pending.`
  };
}
