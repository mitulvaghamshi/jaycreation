export function parseNumber(text: string, isFloat = false): number {
  const cleanText = text.replace(/[^\d.-]/g, "");
  if (isFloat) {
    const val = parseFloat(cleanText);
    return Number.isNaN(val) ? 0 : val;
  }
  const val = parseInt(cleanText, 10);
  return Number.isNaN(val) ? 0 : val;
}

export function formatNumberIndian(val: number, decimals = 2): string {
  const str = val.toFixed(decimals);
  const parts = str.split(".");
  let x = parts[0];
  const lastThree = x.substring(x.length - 3);
  const otherNumbers = x.substring(0, x.length - 3);
  if (otherNumbers !== "") {
    x = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
  } else {
    x = lastThree;
  }
  return decimals > 0 ? `${x}.${parts[1]}` : x;
}

export function formatCurrencyIndian(amount: number): string {
  return `₹${formatNumberIndian(amount, 2)}`;
}

export function convertNumberToWords(amount: number): string {
  const num = Math.round(amount);
  if (num === 0) return "ZERO RUPEES ONLY";

  const units = [
    "",
    "ONE",
    "TWO",
    "THREE",
    "FOUR",
    "FIVE",
    "SIX",
    "SEVEN",
    "EIGHT",
    "NINE",
    "TEN",
    "ELEVEN",
    "TWELVE",
    "THIRTEEN",
    "FOURTEEN",
    "FIFTEEN",
    "SIXTEEN",
    "SEVENTEEN",
    "EIGHTEEN",
    "NINETEEN",
  ];
  const tens = [
    "",
    "",
    "TWENTY",
    "THIRTY",
    "FORTY",
    "FIFTY",
    "SIXTY",
    "SEVENTY",
    "EIGHTY",
    "NINETY",
  ];

  function helper(n: number): string {
    if (n < 20) return units[n];
    if (n < 100) {
      return tens[Math.floor(n / 10)] +
        (n % 10 !== 0 ? " " + units[n % 10] : "");
    }
    if (n < 1000) {
      return units[Math.floor(n / 100)] + " HUNDRED" +
        (n % 100 !== 0 ? " " + helper(n % 100) : "");
    }
    return "";
  }

  let remaining = num;
  let result = "";

  if (remaining >= 10000000) {
    result += helper(Math.floor(remaining / 10000000)) + " CRORE ";
    remaining %= 10000000;
  }
  if (remaining >= 100000) {
    result += helper(Math.floor(remaining / 100000)) + " LAKH ";
    remaining %= 100000;
  }
  if (remaining >= 1000) {
    result += helper(Math.floor(remaining / 1000)) + " THOUSAND ";
    remaining %= 1000;
  }
  if (remaining > 0) {
    result += helper(remaining);
  }

  return `${result.trim().replace(/\s+/g, " ")} ONLY`;
}

export function createRowId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function printInvoice(billNo: string, partyName: string): void {
  const safeBillNo = billNo.trim() || "Draft";
  const safeParty = partyName.trim() || "Client";
  const originalTitle = document.title;

  document.title = `Invoice_${safeBillNo}_${
    safeParty.replace(/[^a-zA-Z0-9]/g, "_")
  }`;
  document.body.classList.add("printing");

  window.print();

  setTimeout(() => {
    document.title = originalTitle;
    document.body.classList.remove("printing");
  }, 100);
}
