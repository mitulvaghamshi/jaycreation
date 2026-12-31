export type InvoiceTemplate = "standard" | "embroidery";
export type EmbroideryTheme = "clean-white" | "classic-red";

export interface StandardLineItem {
  id: string;
  desc: string;
  packing: string;
  pcs: string;
  cut: string;
  mts: string;
  rate: string;
  per: string;
}

export interface StandardInvoiceData {
  copyType: string;
  deity: string;
  companyName: string;
  companyGst: string;
  companyUdyam: string;
  companyPan: string;
  companyAddress: string;
  companyPhone: string;
  taxInvoiceTitle: string;
  buyerName: string;
  buyerAddress1: string;
  buyerAddress2: string;
  buyerAddress3: string;
  buyerGst: string;
  billNo: string;
  challanNo: string;
  billDate: string;
  orderNo: string;
  placeOfSupply: string;
  consigneeName: string;
  consigneeGst: string;
  agentName: string;
  agentPhone: string;
  agentAddress: string;
  lrNo: string;
  transportName: string;
  stationName: string;
  lrDate: string;
  caseNo: string;
  weightVal: string;
  freightVal: string;
  hsnVal: string;
  bankDetails: {
    name: string;
    acno: string;
    ifsc: string;
  };
  remark: string;
  cgstPercent: string;
  sgstPercent: string;
  dueDays: string;
  ewayBillNo: string;
  transporterId: string;
  qrCodeDataUrl: string | null;
  items: StandardLineItem[];
}

export interface EmbroideryLineItem {
  id: string;
  cha: string;
  date: string;
  particulars: string;
  pieces: string;
  rate: string;
}

export interface EmbroideryInvoiceData {
  companyGst: string;
  companyPhone: string;
  companyName: string;
  companySubtitle: string;
  companyAddress: string;
  clientPrefix: string;
  clientName: string;
  clientAddress: string;
  clientGst: string;
  billNo: string;
  billDate: string;
  challanNo: string;
  companyPan: string;
  bankName: string;
  bankAc: string;
  bankIfsc: string;
  cgstPercent: string;
  sgstPercent: string;
  checkedBy: string;
  signatureText: string;
  items: EmbroideryLineItem[];
}
