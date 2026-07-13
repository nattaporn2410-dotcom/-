export interface PayerInfo {
  name: string;
  department: string;
  phone: string;
  email: string;
  billingAddress: string;
}

export interface TransactionInfo {
  serviceType: string; // e.g., 'หนังสือ', 'หนังสือปกแข็งงานวิจัย', 'สติ๊กเกอร์', 'ใบประกาศนียบัตร', 'โบร์ชัวร์', 'นามบัตร', 'โปสเตอร์/ไวนิล', 'อื่นๆ'
  otherServiceDetails?: string;
  totalAmount: number;
  paymentDateTime: string; // ISO string or local string
  transferBank: string;
  slipImageName1?: string;
  slipImageName2?: string;
  slipBase64_1?: string; // base64 representation for api call
  slipBase64_2?: string; // base64 representation for api call
}

export interface SlipVerificationResult {
  bank: string;
  date: string;
  time: string;
  amount: number;
  transactionRef: string;
  senderName: string;
  receiverName: string;
  isVerified: boolean;
  notes: string;
  confidenceScore: number; // 0-100
  rawAnalysis?: string;
}

export interface Submission {
  id: string;
  payerInfo: PayerInfo;
  transactionInfo: TransactionInfo;
  verificationResult?: SlipVerificationResult;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes?: string;
  createdAt: string;
  bookNo?: string;
  receiptNo?: string;
}
