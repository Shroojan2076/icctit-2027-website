import AdmZip from 'adm-zip';
import { PDFDocument } from 'pdf-lib';
import fs from 'fs';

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
  // 1. Verify filename and archive safety before extracting any entries.
  const match = originalFilename.match(/^(.+)\.zip$/i);
  if (!match || /[\\/]/.test(originalFilename)) {
    throw new Error(
      `Invalid package filename format: please upload a ZIP archive with a valid filename.`
    );
  }

  const paperId = match[1];

  if (typeof zipFilePathOrBuffer === 'string') {
    const fd = fs.openSync(zipFilePathOrBuffer, 'r');
    try {
      const signature = Buffer.alloc(4);
      const bytesRead = fs.readSync(fd, signature, 0, 4, 0);
      if (bytesRead !== 4 || signature[0] !== 0x50 || signature[1] !== 0x4b || !([0x03, 0x05, 0x07].includes(signature[2])) || !([0x04, 0x06, 0x08].includes(signature[3]))) {
        throw new Error('The uploaded file is not a valid ZIP archive.');
      }
    } finally {
      fs.closeSync(fd);
    }
  }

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
  if (entries.length > 200) {
    throw new Error('The ZIP archive contains too many entries (maximum 200).');
  }

  const MAX_TOTAL_UNCOMPRESSED_BYTES = 150 * 1024 * 1024;
  const MAX_MANUSCRIPT_BYTES = 40 * 1024 * 1024;
  let totalUncompressedBytes = 0;
  for (const entry of entries) {
    const normalizedName = entry.name.replace(/\\\\/g, '/');
    if (normalizedName.startsWith('/') || normalizedName.split('/').some(part => part === '..') || normalizedName.includes('\\0')) {
      throw new Error('The ZIP archive contains an unsafe file path.');
    }
    const uncompressedSize = Number(entry.header.size || 0);
    if (!Number.isFinite(uncompressedSize) || uncompressedSize < 0) {
      throw new Error('The ZIP archive contains an invalid file entry.');
    }
    totalUncompressedBytes += uncompressedSize;
    if (totalUncompressedBytes > MAX_TOTAL_UNCOMPRESSED_BYTES) {
      throw new Error('The ZIP archive expands beyond the 150 MB safety limit.');
    }
  }

  let pdfEntry: AdmZip.IZipEntry | null = null;
  let sourceEntry: AdmZip.IZipEntry | null = null;
  let sourceType: 'WORD' | 'LATEX' | undefined;

  for (const entry of entries) {
    if (entry.isDirectory) continue;
    const nameLower = entry.name.toLowerCase();

    if (nameLower.endsWith('.pdf')) {
      if (pdfEntry) throw new Error('The ZIP archive must contain exactly one PDF manuscript.');
      if (entry.header.size > MAX_MANUSCRIPT_BYTES) throw new Error('The PDF manuscript exceeds the 40 MB safety limit.');
      pdfEntry = entry;
    } else if (nameLower.endsWith('.docx') || nameLower.endsWith('.doc')) {
      if (sourceEntry) throw new Error('The ZIP archive must contain exactly one editable source file.');
      if (entry.header.size > MAX_MANUSCRIPT_BYTES) throw new Error('The source manuscript exceeds the 40 MB safety limit.');
      sourceEntry = entry;
      sourceType = 'WORD';
    } else if (nameLower.endsWith('.tex')) {
      if (sourceEntry) throw new Error('The ZIP archive must contain exactly one editable source file.');
      if (entry.header.size > MAX_MANUSCRIPT_BYTES) throw new Error('The source manuscript exceeds the 40 MB safety limit.');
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
    if (pdfBuffer.length < 5 || pdfBuffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      throw new Error('The manuscript file does not contain a valid PDF signature.');
    }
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
