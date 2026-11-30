import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

interface ReceiptInput {
  registrationId: string;
  fullName: string;
  email: string;
  category: string;
  totalAmount: number;
  currency: string;
  paymentRef: string;
}

export function generateReceiptPdf({
  registrationId,
  fullName,
  email,
  category,
  totalAmount,
  currency,
  paymentRef
}: ReceiptInput) {
  return {
    invoiceNumber: `RCPT-ICCTIT2027-${registrationId}`,
    issueDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    registrant: fullName,
    email,
    category,
    amountPaid: `${currency === 'INR' ? '₹' : '$'}${totalAmount.toLocaleString('en-IN')}`,
    paymentReference: paymentRef,
    conferenceRecord: 'ICCTIT 2027'
  };
}

/** Generates a genuine PDF payment receipt; this is not represented as a GST tax invoice. */
export async function createReceiptPdfBytes(input: ReceiptInput): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  const page = document.addPage([595.28, 841.89]);
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const left = 54;
  let y = 770;

  page.drawText('ICCTIT 2027', { x: left, y, size: 22, font: bold, color: rgb(0.05, 0.12, 0.22) });
  y -= 28;
  page.drawText('PAYMENT RECEIPT', { x: left, y, size: 13, font: bold, color: rgb(0.12, 0.30, 0.48) });
  y -= 18;
  page.drawText('Payment acknowledgement — not a GST tax invoice', { x: left, y, size: 9, font: regular, color: rgb(0.35, 0.35, 0.35) });
  y -= 42;

  const rows: Array<[string, string]> = [
    ['Receipt number', `RCPT-ICCTIT2027-${input.registrationId}`],
    ['Registration ID', input.registrationId],
    ['Issue date', new Date().toLocaleDateString('en-IN')],
    ['Registrant', input.fullName],
    ['Email', input.email],
    ['Registration category', input.category],
    ['Amount received', `${input.currency} ${input.totalAmount.toLocaleString('en-IN')}`],
    ['Payment reference', input.paymentRef],
    ['Conference', 'International Conference on Consumer Technologies and Innovation Transfer']
  ];

  for (const [label, value] of rows) {
    page.drawText(label, { x: left, y, size: 10, font: bold, color: rgb(0.20, 0.24, 0.29) });
    const safeValue = value.length > 78 ? `${value.slice(0, 75)}...` : value;
    page.drawText(safeValue, { x: 190, y, size: 10, font: regular, color: rgb(0.12, 0.14, 0.17) });
    y -= 27;
  }

  y -= 22;
  page.drawText('This receipt confirms the payment recorded for the registration above.', {
    x: left, y, size: 9, font: regular, color: rgb(0.30, 0.30, 0.30)
  });
  page.drawText('Please retain this document for your records.', {
    x: left, y: y - 16, size: 9, font: regular, color: rgb(0.30, 0.30, 0.30)
  });

  return document.save();
}

export function generateVisaSupportLetter({
  fullName,
  passportNumber,
  institution,
  country,
  paperTitle,
  paperId
}: any) {
  return {
    letterRef: `VISA-ICCTIT2027-${Date.now()}`,
    issueDate: new Date().toLocaleDateString('en-GB'),
    delegateName: fullName,
    passportNumber,
    institution,
    country,
    paperTitle,
    paperId,
    conferenceDates: '29–31 July 2027',
    venue: 'Vishwakarma Institute of Technology (VIT), Bibwewadi, Pune, India',
    organizerSignatory: 'Dr. Rajesh Jalnekar (General Chair, Director VIT Pune)',
    status: 'ISSUED'
  };
}
