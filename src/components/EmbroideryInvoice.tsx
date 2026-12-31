import { useMemo } from "react";
import type {
  EmbroideryInvoiceData,
  EmbroideryLineItem,
  EmbroideryTheme,
} from "../types/invoice";
import { createEmptyEmbroideryItem } from "../data/defaults";
import { parseNumber } from "../utils/format";
import { EditableField } from "./EditableField";
import "./EmbroideryInvoice.css";

interface EmbroideryInvoiceProps {
  data: EmbroideryInvoiceData;
  theme: EmbroideryTheme;
  onChange: (data: EmbroideryInvoiceData) => void;
}

export function EmbroideryInvoice(
  { data, theme, onChange }: EmbroideryInvoiceProps,
) {
  const updateField = <K extends keyof EmbroideryInvoiceData>(
    key: K,
    value: EmbroideryInvoiceData[K],
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateItem = (id: string, patch: Partial<EmbroideryLineItem>) => {
    onChange({
      ...data,
      items: data.items.map((
        item,
      ) => (item.id === id ? { ...item, ...patch } : item)),
    });
  };

  const handleAddRow = () => {
    onChange({ ...data, items: [...data.items, createEmptyEmbroideryItem()] });
  };

  const handleDeleteRow = (item: EmbroideryLineItem) => {
    const hasContent = [
      item.cha,
      item.date,
      item.particulars,
      item.pieces,
      item.rate,
    ].some(
      (val) => val.trim().length > 0,
    );
    if (!hasContent || window.confirm("Delete this row?")) {
      onChange({
        ...data,
        items: data.items.filter((row) => row.id !== item.id),
      });
    }
  };

  const totals = useMemo(() => {
    const rowAmounts = data.items.map(
      (item) => parseNumber(item.pieces) * parseNumber(item.rate, true),
    );
    const subtotal = rowAmounts.reduce((sum, val) => sum + val, 0);
    const cgstPercent = parseNumber(data.cgstPercent, true);
    const sgstPercent = parseNumber(data.sgstPercent, true);
    const cgstAmount = subtotal * (cgstPercent / 100);
    const sgstAmount = subtotal * (sgstPercent / 100);
    const grandTotal = subtotal + cgstAmount + sgstAmount;

    return { rowAmounts, subtotal, cgstAmount, sgstAmount, grandTotal };
  }, [data.items, data.cgstPercent, data.sgstPercent]);

  return (
    <div className="embroidery-invoice-root">
      <div id="invoice-page" className={`invoice-container ${theme}`}>
        {/* Invoice Header Grid */}
        <div className="invoice-header">
          <div className="header-top-row">
            <div className="header-gst">
              <strong>GST No.</strong>{" "}
              <EditableField
                as="span"
                id="company-gst"
                value={data.companyGst}
                onChange={(val) => updateField("companyGst", val)}
              />
              <div className="header-jurisdiction">
                Subject to Surat Jurisdiction
              </div>
            </div>
            <div className="header-invocations">
              || શ્રી ગણેશાય નમઃ ||
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; || શ્રી ખોડિયાર માં
              નમઃ ||
            </div>
            <div className="header-tax-title">
              <div className="tax-invoice-label">TAX INVOICE</div>
              <div className="header-phone">
                <strong>(M)</strong>{" "}
                <EditableField
                  as="span"
                  id="company-phone"
                  value={data.companyPhone}
                  onChange={(val) => updateField("companyPhone", val)}
                />
              </div>
            </div>
          </div>

          <div className="header-main-row">
            {/* Ganesha Icon Column: Hidden */}
            <div className="header-deity deity-left">
              <svg className="deity-svg" viewBox="0 0 100 100">
                <path
                  d="M50,15 C40,15 35,25 35,35 C35,45 42,50 42,55 C42,62 38,68 32,68 C28,68 25,65 25,60 C25,52 30,48 28,40 C26,35 20,38 18,45 C15,55 20,75 32,75 C45,75 48,65 48,58 C48,52 46,48 48,42 C50,38 52,38 54,42 C56,48 54,52 54,58 C54,65 57,75 70,75 C82,75 87,55 84,45 C82,38 76,35 74,40 C72,48 77,52 77,60 C77,65 74,68 70,68 C64,68 60,62 60,55 C60,50 67,45 67,35 C67,25 62,15 50,15 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  d="M50,22 C44,22 43,28 46,30 C48,31 52,31 54,30 C57,28 56,22 50,22 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="2,2"
                />
                <path
                  d="M42,28 Q50,26 58,28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M50,28 L50,38"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="44" cy="33" r="2.5" fill="currentColor" />
                <circle cx="56" cy="33" r="2.5" fill="currentColor" />
                <path
                  d="M46,45 Q50,49 54,45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            {/* Title/Brand Info */}
            <div className="header-brand-info">
              <EditableField
                as="h1"
                className="invoice-title"
                id="company-name"
                value={data.companyName}
                onChange={(val) => updateField("companyName", val)}
              />
              <EditableField
                as="p"
                className="invoice-subtitle"
                id="company-subtitle"
                value={data.companySubtitle}
                onChange={(val) => updateField("companySubtitle", val)}
              />
              <EditableField
                as="p"
                className="invoice-address"
                id="company-address"
                value={data.companyAddress}
                onChange={(val) => updateField("companyAddress", val)}
              />
            </div>

            {/* Hanuman Icon Column: Hidden */}
            <div className="header-deity deity-right">
              <svg className="deity-svg" viewBox="0 0 100 100">
                <path
                  d="M50,15 C45,15 42,20 40,25 C38,30 38,36 41,40 C43,43 45,45 42,48 C38,52 35,58 35,65 C35,72 40,78 50,78 C60,78 65,72 65,65 C65,58 62,52 58,48 C55,45 57,43 59,40 C62,36 62,30 60,25 C58,20 55,15 50,15 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  d="M50,22 L50,38"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M46,30 L54,30"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="45" cy="33" r="2" fill="currentColor" />
                <circle cx="55" cy="33" r="2" fill="currentColor" />
                <path
                  d="M50,15 L50,8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle
                  cx="50"
                  cy="6"
                  r="3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M38,62 Q50,56 62,62"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M45,68 Q50,72 55,68"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Bill & Client Details Block */}
        <div className="invoice-billing-block">
          <div className="billing-left">
            <div className="billing-row">
              <EditableField
                as="span"
                className="billing-label editable-field"
                value={data.clientPrefix}
                onChange={(val) => updateField("clientPrefix", val)}
              />
              <EditableField
                className="billing-value editable-field"
                id="client-name"
                placeholder="Customer Name"
                value={data.clientName}
                onChange={(val) => updateField("clientName", val)}
              />
            </div>
            <div className="billing-row">
              <span className="billing-label">Address:</span>
              <EditableField
                className="billing-value editable-field"
                id="client-address"
                placeholder="Customer Address"
                value={data.clientAddress}
                onChange={(val) => updateField("clientAddress", val)}
              />
            </div>
            <div className="billing-row">
              <span className="billing-label">GST No.:</span>
              <EditableField
                className="billing-value editable-field"
                id="client-gst"
                placeholder="Customer GST No."
                value={data.clientGst}
                onChange={(val) => updateField("clientGst", val)}
              />
            </div>
          </div>
          <div className="billing-right">
            <div className="billing-row">
              <span className="billing-label text-right">Bill No.:</span>
              <EditableField
                className="billing-value editable-field"
                id="bill-no"
                value={data.billNo}
                onChange={(val) => updateField("billNo", val)}
              />
            </div>
            <div className="billing-row">
              <span className="billing-label text-right">Date:</span>
              <EditableField
                className="billing-value editable-field"
                id="bill-date"
                value={data.billDate}
                onChange={(val) => updateField("billDate", val)}
              />
            </div>
            <div className="billing-row">
              <span className="billing-label text-right">Cha. No.:</span>
              <EditableField
                className="billing-value editable-field"
                id="challan-no"
                value={data.challanNo}
                onChange={(val) => updateField("challanNo", val)}
              />
            </div>
          </div>
        </div>

        {/* Invoice Particulars Table */}
        <div className="invoice-table-wrapper">
          <table className="invoice-table" id="items-table">
            <thead>
              <tr>
                <th className="col-cha">Cha. No.</th>
                <th className="col-date">Received Date</th>
                <th className="col-particulars">PARTICULARS</th>
                <th className="col-pieces">Pieces</th>
                <th className="col-rate">Rate</th>
                <th className="col-amount">Amount</th>
              </tr>
            </thead>
            <tbody id="invoice-items-body">
              {data.items.map((item, idx) => {
                const amountVal = totals.rowAmounts[idx];
                return (
                  <tr className="item-row" key={item.id}>
                    <td>
                      <EditableField
                        className="table-input"
                        placeholder="..."
                        value={item.cha}
                        onChange={(val) => updateItem(item.id, { cha: val })}
                      />
                    </td>
                    <td>
                      <EditableField
                        className="table-input"
                        placeholder="..."
                        value={item.date}
                        onChange={(val) => updateItem(item.id, { date: val })}
                      />
                    </td>
                    <td>
                      <EditableField
                        className="table-input text-left"
                        placeholder="Design No / Particulars / Item Name"
                        value={item.particulars}
                        onChange={(val) =>
                          updateItem(item.id, { particulars: val })}
                      />
                    </td>
                    <td>
                      <EditableField
                        className="table-input input-pieces"
                        inputMode="numeric"
                        placeholder="0"
                        value={item.pieces}
                        onChange={(val) => updateItem(item.id, { pieces: val })}
                      />
                    </td>
                    <td>
                      <EditableField
                        className="table-input input-rate"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={item.rate}
                        onChange={(val) => updateItem(item.id, { rate: val })}
                      />
                    </td>
                    <td className="amount-cell">
                      <span className="row-amount">
                        ₹{amountVal.toFixed(2)}
                      </span>
                      <button
                        type="button"
                        className="btn-delete-row no-print"
                        title="Delete Row"
                        onClick={() => handleDeleteRow(item)}
                      >
                        &times;
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Add Row Action (hidden in print) */}
        <div className="table-actions no-print">
          <button
            type="button"
            id="btn-add-row"
            className="btn btn-secondary btn-sm"
            onClick={handleAddRow}
          >
            + Add Line Item
          </button>
        </div>

        {/* Invoice Footer & Summary Grid */}
        <div className="invoice-summary-grid">
          <div className="summary-left">
            <div className="details-row">
              <span className="details-label">
                <strong>PAN No. :</strong>
              </span>
              <EditableField
                className="details-val"
                id="company-pan"
                value={data.companyPan}
                onChange={(val) => updateField("companyPan", val)}
              />
            </div>
            <div className="details-bank-section">
              <div className="details-row">
                <span className="details-label">
                  <strong>BANK NAME :</strong>
                </span>
                <EditableField
                  className="details-val"
                  id="bank-name"
                  placeholder="Enter Bank Name"
                  value={data.bankName}
                  onChange={(val) => updateField("bankName", val)}
                />
              </div>
              <div className="details-row">
                <span className="details-label">
                  <strong>A/c. No. :</strong>
                </span>
                <EditableField
                  className="details-val"
                  id="bank-ac"
                  placeholder="Enter Account Number"
                  value={data.bankAc}
                  onChange={(val) => updateField("bankAc", val)}
                />
              </div>
              <div className="details-row">
                <span className="details-label">
                  <strong>IFSC Code :</strong>
                </span>
                <EditableField
                  className="details-val"
                  id="bank-ifsc"
                  placeholder="Enter IFSC Code"
                  value={data.bankIfsc}
                  onChange={(val) => updateField("bankIfsc", val)}
                />
              </div>
            </div>
          </div>

          <div className="summary-right">
            <table className="calculations-table">
              <tbody>
                <tr>
                  <td className="calc-label">Total Amount to be taxed</td>
                  <td className="calc-val">
                    <span className="currency-symbol">₹</span>
                    <span id="taxable-amount">
                      {totals.subtotal.toFixed(2)}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td className="calc-label">
                    Add : CGST @{" "}
                    <EditableField
                      as="span"
                      id="cgst-percent"
                      className="tax-percent"
                      value={data.cgstPercent}
                      onChange={(val) => updateField("cgstPercent", val)}
                    />
                    %
                  </td>
                  <td className="calc-val">
                    <span className="currency-symbol">₹</span>
                    <span id="cgst-amount">{totals.cgstAmount.toFixed(2)}</span>
                  </td>
                </tr>
                <tr>
                  <td className="calc-label">
                    Add : SGST @{" "}
                    <EditableField
                      as="span"
                      id="sgst-percent"
                      className="tax-percent"
                      value={data.sgstPercent}
                      onChange={(val) => updateField("sgstPercent", val)}
                    />
                    %
                  </td>
                  <td className="calc-val">
                    <span className="currency-symbol">₹</span>
                    <span id="sgst-amount">{totals.sgstAmount.toFixed(2)}</span>
                  </td>
                </tr>
                <tr className="grand-total-row">
                  <td className="calc-label">Total Amount After Tax</td>
                  <td className="calc-val">
                    <span className="currency-symbol">₹</span>
                    <span id="grand-total">{totals.grandTotal.toFixed(2)}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Bottom Notes and Signature */}
        <div className="invoice-bottom">
          <div className="terms-column">
            <div className="terms-heading">TERMS OF SALE :</div>
            <ol className="terms-list">
              <li>Any Complaints for the goods please inform us in 3 days.</li>
              <li>Payment Conditions 30 days Monthly.</li>
            </ol>
            <div className="checked-by-row">
              Checked by{" "}
              <EditableField
                as="span"
                className="checked-by-line editable-field"
                placeholder="____________________"
                value={data.checkedBy}
                onChange={(val) => updateField("checkedBy", val)}
              />
            </div>
          </div>
          <div className="signature-column">
            <div className="ee-label">E.&amp; O.E.</div>
            <div className="signature-block">
              <div className="sig-for">
                For, <span id="sig-company-name">{data.companyName}</span>
              </div>
              <EditableField
                className="sig-space editable-field"
                value={data.signatureText}
                onChange={(val) => updateField("signatureText", val)}
              />
              <div className="sig-title">Partner / Auth. Signatory</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
