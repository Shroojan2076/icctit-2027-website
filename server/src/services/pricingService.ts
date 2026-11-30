export interface PricingParams {
  category: string;
  delegateType: 'INDIAN_INR' | 'INTERNATIONAL_USD';
  coAuthorCount?: number;
  paymentChannel?: 'RAZORPAY' | 'VIERP_PAYTM';
  tierOverride?: { indianBaseFeeInr: number; gstPercent: number; indianTotalFeeInr: number; memberCategory: string };
}

export const ICCTIT_FEE_MATRIX: Record<string, { INR: number; USD: number; label: string }> = {
  STUDENT_IEEE: { INR: 5500, USD: 0, label: "IEEE Student" },
  STUDENT_NON_IEEE: { INR: 6000, USD: 0, label: "Non-IEEE Student" },
  PROFESSIONAL_IEEE: { INR: 6500, USD: 0, label: "IEEE Academic Professional" },
  PROFESSIONAL_NON_IEEE: { INR: 7000, USD: 0, label: "Non-IEEE Academic Professional" },
  INDUSTRY: { INR: 9000, USD: 0, label: "Industry" }
};

export const CO_AUTHOR_FEE_INR = 0;
export const CO_AUTHOR_FEE_USD = 0;

export function calculateRegistrationPricing({
  category,
  delegateType,
  coAuthorCount = 0,
  paymentChannel = 'RAZORPAY',
  tierOverride
}: PricingParams) {
  const normalized = category.trim().toLowerCase();
  const aliases: Record<string, string> = {
    "student (ieee)": "STUDENT_IEEE",
    "ieee student": "STUDENT_IEEE",
    "student (non-ieee)": "STUDENT_NON_IEEE",
    "non-ieee student": "STUDENT_NON_IEEE",
    "professional member (ieee member)": "PROFESSIONAL_IEEE",
    "ieee academic professional": "PROFESSIONAL_IEEE",
    "professional member (non-ieee)": "PROFESSIONAL_NON_IEEE",
    "non-ieee academic professional": "PROFESSIONAL_NON_IEEE",
    "industry": "INDUSTRY",
    "attendee": "INDUSTRY"
  };
  const key = ICCTIT_FEE_MATRIX[category] ? category : aliases[normalized];
  if (!key) throw new Error('Please select a valid ICCTIT 2027 registration category.');
  const tier = ICCTIT_FEE_MATRIX[key];
  if (delegateType === 'INTERNATIONAL_USD') {
    throw new Error('International registration pricing has not been provided for ICCTIT 2027.');
  }
  const currency = 'INR';
  const baseAmount = tierOverride?.indianBaseFeeInr ?? tier.INR;
  const coAuthorAmount = 0;
  const subtotal = baseAmount;
  const totalWithGst = tierOverride?.indianTotalFeeInr ?? subtotal;
  const totalTax = Math.max(0, totalWithGst - subtotal);
  const cgstAmount = Math.round(totalTax / 2);
  const sgstAmount = totalTax - cgstAmount;
  const convenienceFee = 0;
  const totalPayable = +(totalWithGst + convenienceFee).toFixed(2);
  return { categoryKey: key, categoryLabel: tierOverride?.memberCategory || tier.label, currency, baseAmount, coAuthorCount: 0, coAuthorAmount, subtotal, cgstAmount, sgstAmount, totalWithGst, convenienceFee, totalPayable };
}
