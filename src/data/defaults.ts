import type {
  EmbroideryInvoiceData,
  EmbroideryLineItem,
  StandardInvoiceData,
  StandardLineItem,
} from "../types/invoice";
import { createRowId } from "../utils/format";

export function createEmptyStandardItem(): StandardLineItem {
  return {
    id: createRowId(),
    desc: "",
    packing: "",
    pcs: "",
    cut: "",
    mts: "",
    rate: "",
    per: "PCS",
  };
}

export function createDefaultStandardInvoice(): StandardInvoiceData {
  return {
    copyType: "DEX",
    deity: "!! Shree Ganeshaya Namah !!",
    companyName: "JAY CREATION",
    companyGst: "24AUYPK6789Q1Z5",
    companyUdyam: "GJ-05-0593906 (MICRO)",
    companyPan: "AUYPK6789Q",
    companyAddress:
      "224 3RD FLOOR BHAGYODAY INDUSTRIES, B/H DR WORLD AAI MATA ROAD, SURAT",
    companyPhone: "9275182042",
    taxInvoiceTitle: "TAX INVOICE",
    buyerName: "",
    buyerAddress1: "",
    buyerAddress2: "",
    buyerAddress3: "",
    buyerGst: "",
    billNo: "",
    challanNo: "",
    billDate: "",
    orderNo: "",
    placeOfSupply: "",
    consigneeName: "",
    consigneeGst: "",
    agentName: "",
    agentPhone: "",
    agentAddress: "",
    lrNo: "",
    transportName: "",
    stationName: "",
    lrDate: "",
    caseNo: "",
    weightVal: "",
    freightVal: "",
    hsnVal: "",
    bankDetails: {
      name: "ICICI Bank",
      acno: "655705500241",
      ifsc: "ICIC0006557",
    },
    remark: "",
    cgstPercent: "2.50",
    sgstPercent: "2.50",
    dueDays: "",
    ewayBillNo: "",
    transporterId: "",
    qrCodeDataUrl: null,
    items: [createEmptyStandardItem()],
  };
}

export function createEmptyEmbroideryItem(): EmbroideryLineItem {
  return {
    id: createRowId(),
    cha: "",
    date: "",
    particulars: "",
    pieces: "",
    rate: "",
  };
}

export function createDefaultEmbroideryInvoice(): EmbroideryInvoiceData {
  return {
    companyGst: "24AUYPK6789Q1Z5",
    companyPhone: "92751 82042",
    companyName: "JAY CREATION",
    companySubtitle: "All Type of : Embroidery & Sequence Works",
    companyAddress:
      "224, 3rd Floor, Bhagyoday Industries, B/H. DR World, Aai Mata Road, Surat.",
    clientPrefix: "M/s.",
    clientName: "",
    clientAddress: "",
    clientGst: "",
    billNo: "",
    billDate: "",
    challanNo: "",
    companyPan: "AUYPK6789Q",
    bankName: "ICICI Bank",
    bankAc: "655705500241",
    bankIfsc: "ICIC0006557",
    cgstPercent: "2.5",
    sgstPercent: "2.5",
    checkedBy: "____________________",
    signatureText: "",
    items: [createEmptyEmbroideryItem()],
  };
}
