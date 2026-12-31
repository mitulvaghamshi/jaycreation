import { type ChangeEvent, useMemo, useRef } from "react";
import type { StandardInvoiceData, StandardLineItem } from "../types/invoice";
import { createEmptyStandardItem } from "../data/defaults";
import {
  convertNumberToWords,
  formatCurrencyIndian,
  formatNumberIndian,
  parseNumber,
} from "../utils/format";
import { EditableField } from "./EditableField";
import "./StandardInvoice.css";

interface StandardInvoiceProps {
  data: StandardInvoiceData;
  onChange: (data: StandardInvoiceData) => void;
}

function computeItemValues(
  item: StandardLineItem,
): { mts: number; amount: number } {
  const pcs = parseNumber(item.pcs);
  const cut = parseNumber(item.cut, true);
  let mts = pcs * cut;

  if (!(pcs > 0 && cut > 0)) {
    mts = parseNumber(item.mts, true);
  }

  const rate = parseNumber(item.rate, true);
  const per = item.per.trim().toUpperCase();
  const isMeterBased = per === "MTS" || per === "MTR" || per === "METER" ||
    per === "METERS";
  const amount = isMeterBased ? mts * rate : pcs * rate;

  return { mts, amount };
}

export function StandardInvoice({ data, onChange }: StandardInvoiceProps) {
  const qrFileInputRef = useRef<HTMLInputElement | null>(null);

  const updateField = <K extends keyof StandardInvoiceData>(
    key: K,
    value: StandardInvoiceData[K],
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateBankField = <K extends keyof StandardInvoiceData["bankDetails"]>(
    key: K,
    value: string,
  ) => {
    onChange({
      ...data,
      bankDetails: {
        ...data.bankDetails,
        [key]: value,
      },
    });
  };

  const updateItem = (id: string, patch: Partial<StandardLineItem>) => {
    const items = data.items.map((item) => {
      if (item.id !== id) return item;
      const updated = { ...item, ...patch };
      if ("pcs" in patch || "cut" in patch) {
        const pcs = parseNumber(updated.pcs);
        const cut = parseNumber(updated.cut, true);
        if (pcs > 0 && cut > 0) {
          updated.mts = formatNumberIndian(pcs * cut, 2);
        }
      }
      return updated;
    });
    onChange({ ...data, items });
  };

  const handleAddRow = () => {
    onChange({ ...data, items: [...data.items, createEmptyStandardItem()] });
  };

  const handleDeleteRow = (item: StandardLineItem) => {
    const hasContent = [
      item.desc,
      item.packing,
      item.pcs,
      item.cut,
      item.mts,
      item.rate,
      item.per,
    ].some(
      (val) => val.trim().length > 0,
    );
    if (!hasContent || window.confirm("Delete this invoice line item?")) {
      onChange({
        ...data,
        items: data.items.filter((row) => row.id !== item.id),
      });
    }
  };

  const handleQrFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        updateField("qrCodeDataUrl", result);
      }
    };
    reader.readAsDataURL(file);
  };

  const totals = useMemo(() => {
    let totalPcs = 0;
    let totalMts = 0;
    let totalTaxable = 0;

    const itemComputed = data.items.map((item) => {
      const computed = computeItemValues(item);
      totalPcs += parseNumber(item.pcs);
      totalMts += computed.mts;
      totalTaxable += computed.amount;
      return computed;
    });

    const cgstPercent = parseNumber(data.cgstPercent, true);
    const sgstPercent = parseNumber(data.sgstPercent, true);
    const cgstAmount = totalTaxable * (cgstPercent / 100);
    const sgstAmount = totalTaxable * (sgstPercent / 100);
    const grandTotal = totalTaxable + cgstAmount + sgstAmount;
    const roundedGrandTotal = Math.round(grandTotal);

    return {
      itemComputed,
      totalPcs,
      totalMts,
      totalTaxable,
      cgstAmount,
      sgstAmount,
      roundedGrandTotal,
      grandTotalWords: convertNumberToWords(roundedGrandTotal),
    };
  }, [data.items, data.cgstPercent, data.sgstPercent]);

  return (
    <div className="standard-invoice-root">
      <div id="invoice-sheet" className="invoice-sheet">
        {/* Header: QR Code, Company Details, Invoice Labels */}
        <div className="header-grid border-bottom">
          <div className="header-left">
            <div
              className="qr-container"
              id="qr-upload-box"
              title="Click to upload QR Code image"
              onClick={() => qrFileInputRef.current?.click()}
            >
              {!data.qrCodeDataUrl && (
                <span className="qr-placeholder-text" id="qr-text">
                  Click to
                  <br />
                  upload
                  <br />
                  QR Code
                </span>
              )}
              {data.qrCodeDataUrl && (
                <img
                  id="qr-image"
                  className="qr-image"
                  src={data.qrCodeDataUrl}
                  alt="QR Code"
                />
              )}
              <input
                ref={qrFileInputRef}
                type="file"
                id="qr-file-input"
                accept="image/*"
                className="no-print"
                style={{ display: "none" }}
                onChange={handleQrFileChange}
              />
            </div>
            <EditableField
              as="span"
              className="copy-type"
              id="copy-type-label"
              value={data.copyType}
              onChange={(val) => updateField("copyType", val)}
            />
          </div>

          <div className="header-center">
            <EditableField
              className="deity-invocation"
              value={data.deity}
              onChange={(val) => updateField("deity", val)}
            />
            <EditableField
              as="h1"
              className="company-title"
              id="company-name"
              value={data.companyName}
              onChange={(val) => updateField("companyName", val)}
            />
            <div className="company-meta-row">
              <strong>GSTIN:</strong>
              <EditableField
                as="span"
                id="company-gst"
                value={data.companyGst}
                onChange={(val) => updateField("companyGst", val)}
              />
              <strong>Udyam (MSME) No.:</strong>
              <EditableField
                as="span"
                id="company-udyam"
                value={data.companyUdyam}
                onChange={(val) => updateField("companyUdyam", val)}
              />
              <strong>PAN NO.:</strong>
              <EditableField
                as="span"
                id="company-pan"
                value={data.companyPan}
                onChange={(val) => updateField("companyPan", val)}
              />
            </div>
            <EditableField
              className="company-address-row"
              id="company-address"
              value={data.companyAddress}
              onChange={(val) => updateField("companyAddress", val)}
            />
          </div>

          <div className="header-right">
            <div>
              <strong>PHONES:</strong>
            </div>
            <EditableField
              className="phone-number"
              id="company-phone"
              value={data.companyPhone}
              onChange={(val) => updateField("companyPhone", val)}
            />
          </div>
        </div>

        {/* TAX INVOICE Title Row */}
        <EditableField
          className="tax-invoice-banner border-bottom"
          value={data.taxInvoiceTitle}
          onChange={(val) => updateField("taxInvoiceTitle", val)}
        />

        {/* Buyer & Bill Details Block */}
        <div className="billing-metadata-grid border-bottom">
          <div className="billing-col">
            <div className="field-row">
              <span className="field-label">Buyer:</span>
              <EditableField
                className="field-value"
                id="buyer-name"
                placeholder="Buyer Company Name"
                value={data.buyerName}
                onChange={(val) => updateField("buyerName", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label" />
              <EditableField
                className="field-value"
                id="buyer-address"
                placeholder="Buyer Address (Line 1)"
                value={data.buyerAddress1}
                onChange={(val) => updateField("buyerAddress1", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label" />
              <EditableField
                className="field-value"
                id="buyer-address-2"
                placeholder="Buyer Address (Line 2)"
                value={data.buyerAddress2}
                onChange={(val) => updateField("buyerAddress2", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label" />
              <EditableField
                className="field-value"
                id="buyer-address-3"
                placeholder="Buyer Address (Line 3)"
                value={data.buyerAddress3}
                onChange={(val) => updateField("buyerAddress3", val)}
              />
            </div>
            <div className="field-row" style={{ marginTop: 6 }}>
              <span className="field-label">GSTIN:</span>
              <EditableField
                className="field-value"
                id="buyer-gst"
                placeholder="Buyer GSTIN"
                value={data.buyerGst}
                onChange={(val) => updateField("buyerGst", val)}
              />
            </div>
          </div>

          <div className="billing-metadata-divider" />

          <div className="metadata-col">
            <div className="field-row">
              <span className="field-label-right">BILL NO.:</span>
              <EditableField
                className="field-value-solid"
                id="bill-no"
                value={data.billNo}
                onChange={(val) => updateField("billNo", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label-right">CHALLAN :</span>
              <EditableField
                className="field-value-solid"
                id="challan-no"
                value={data.challanNo}
                onChange={(val) => updateField("challanNo", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label-right">DATE :</span>
              <EditableField
                className="field-value-solid"
                id="bill-date"
                value={data.billDate}
                onChange={(val) => updateField("billDate", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label-right">ORDER NO:</span>
              <EditableField
                className="field-value-solid"
                id="order-no"
                value={data.orderNo}
                onChange={(val) => updateField("orderNo", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label-right">Place of Supply:</span>
              <EditableField
                className="field-value-solid"
                id="place-of-supply"
                value={data.placeOfSupply}
                onChange={(val) => updateField("placeOfSupply", val)}
              />
            </div>
          </div>
        </div>

        {/* Consignee Details Block */}
        <div className="single-line-grid border-bottom">
          <div className="single-line-col">
            <div className="field-row">
              <span className="field-label-narrow">Consignee:</span>
              <EditableField
                className="field-value"
                id="consignee-name"
                placeholder="Consignee details (if different)"
                value={data.consigneeName}
                onChange={(val) => updateField("consigneeName", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label-narrow">GSTIN:</span>
              <EditableField
                className="field-value"
                id="consignee-gst"
                placeholder="Consignee GSTIN"
                value={data.consigneeGst}
                onChange={(val) => updateField("consigneeGst", val)}
              />
            </div>
          </div>
        </div>

        {/* Agent & Address Block */}
        <div className="single-line-grid border-bottom">
          <div className="single-line-col">
            <div className="field-row">
              <span className="field-label-narrow">AGENT:</span>
              <EditableField
                className="field-value"
                id="agent-name"
                placeholder="Agent Name"
                value={data.agentName}
                onChange={(val) => updateField("agentName", val)}
              />
              <span
                className="field-label"
                style={{ textAlign: "right", width: 80, marginRight: 8 }}
              >
                PHONES:
              </span>
              <EditableField
                className="field-value"
                id="agent-phone"
                placeholder="Agent Phone"
                value={data.agentPhone}
                onChange={(val) => updateField("agentPhone", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label-narrow">ADDRESS:</span>
              <EditableField
                className="field-value"
                id="agent-address"
                placeholder="Agent Address"
                value={data.agentAddress}
                onChange={(val) => updateField("agentAddress", val)}
              />
            </div>
          </div>
        </div>

        {/* LR / Transport details Block */}
        <div className="lr-transporter-grid border-bottom">
          <div className="lr-col border-right">
            <div className="field-row">
              <span className="field-label" style={{ width: 80 }}>
                L.R. NO.:
              </span>
              <EditableField
                className="field-value"
                id="lr-no"
                placeholder="LR Number"
                value={data.lrNo}
                onChange={(val) => updateField("lrNo", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label" style={{ width: 80 }}>
                TRANSPORT:
              </span>
              <EditableField
                className="field-value"
                id="transport-name"
                placeholder="Transporter Name"
                value={data.transportName}
                onChange={(val) => updateField("transportName", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label" style={{ width: 80 }}>
                STATION:
              </span>
              <EditableField
                className="field-value"
                id="station-name"
                placeholder="Destination Station"
                value={data.stationName}
                onChange={(val) => updateField("stationName", val)}
              />
            </div>
          </div>
          <div className="lr-col border-right">
            <div className="field-row">
              <span className="field-label" style={{ width: 70 }}>
                LR DATE:
              </span>
              <EditableField
                className="field-value"
                id="lr-date"
                placeholder="LR Date"
                value={data.lrDate}
                onChange={(val) => updateField("lrDate", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label" style={{ width: 70 }}>
                CASE NO:
              </span>
              <EditableField
                className="field-value"
                id="case-no"
                placeholder="Case details"
                value={data.caseNo}
                onChange={(val) => updateField("caseNo", val)}
              />
            </div>
          </div>
          <div className="lr-col">
            <div className="field-row">
              <span className="field-label" style={{ width: 60 }}>
                WEIGHT:
              </span>
              <EditableField
                className="field-value"
                id="weight-val"
                placeholder="Weight details"
                value={data.weightVal}
                onChange={(val) => updateField("weightVal", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label" style={{ width: 60 }}>
                FREIGHT:
              </span>
              <EditableField
                className="field-value"
                id="freight-val"
                placeholder="Freight details"
                value={data.freightVal}
                onChange={(val) => updateField("freightVal", val)}
              />
            </div>
            <div className="field-row">
              <span className="field-label" style={{ width: 60 }}>
                HSN:
              </span>
              <EditableField
                className="field-value"
                id="hsn-val"
                placeholder="HSN Code"
                value={data.hsnVal}
                onChange={(val) => updateField("hsnVal", val)}
              />
            </div>
          </div>
        </div>

        {/* Particulars Table Container */}
        <div className="table-container border-bottom">
          <table className="invoice-table" id="invoice-items-table">
            <thead>
              <tr className="border-bottom">
                <th className="col-desc">DESCRIPTION</th>
                <th className="col-pack">PACKING</th>
                <th className="col-pcs">PCS</th>
                <th className="col-cut">CUT</th>
                <th className="col-mts">MTS</th>
                <th className="col-rate">RATE</th>
                <th className="col-per">PER</th>
                <th className="col-amt">AMOUNT</th>
              </tr>
            </thead>
            <tbody id="invoice-items-body">
              {data.items.map((item, idx) => {
                const { mts, amount } = totals.itemComputed[idx];
                const pcs = parseNumber(item.pcs);
                const cut = parseNumber(item.cut, true);
                const mtsDisplay = pcs > 0 && cut > 0
                  ? formatNumberIndian(mts, 2)
                  : item.mts;

                return (
                  <tr className="item-row" key={item.id}>
                    <td className="col-desc">
                      <EditableField
                        className="table-cell-edit text-left"
                        placeholder="Item/Design Name"
                        value={item.desc}
                        onChange={(val) => updateItem(item.id, { desc: val })}
                      />
                    </td>
                    <td className="col-pack">
                      <EditableField
                        className="table-cell-edit text-center"
                        placeholder="-"
                        value={item.packing}
                        onChange={(val) =>
                          updateItem(item.id, { packing: val })}
                      />
                    </td>
                    <td className="col-pcs">
                      <EditableField
                        className="table-cell-edit text-right input-pcs"
                        inputMode="numeric"
                        placeholder="0"
                        value={item.pcs}
                        onChange={(val) => updateItem(item.id, { pcs: val })}
                      />
                    </td>
                    <td className="col-cut">
                      <EditableField
                        className="table-cell-edit text-right input-cut"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={item.cut}
                        onChange={(val) => updateItem(item.id, { cut: val })}
                      />
                    </td>
                    <td className="col-mts">
                      <EditableField
                        className="table-cell-edit text-right input-mts"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={mtsDisplay}
                        onChange={(val) => updateItem(item.id, { mts: val })}
                      />
                    </td>
                    <td className="col-rate">
                      <EditableField
                        className="table-cell-edit text-right input-rate"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={item.rate}
                        onChange={(val) => updateItem(item.id, { rate: val })}
                      />
                    </td>
                    <td className="col-per">
                      <EditableField
                        className="table-cell-edit text-center input-per"
                        placeholder="PCS"
                        value={item.per}
                        onChange={(val) => updateItem(item.id, { per: val })}
                      />
                    </td>
                    <td
                      className="col-amt text-right"
                      style={{ position: "relative", fontWeight: "bold" }}
                    >
                      <span className="row-amount">
                        {amount > 0 ? formatNumberIndian(amount, 2) : "0.00"}
                      </span>
                      <button
                        type="button"
                        className="delete-row-btn no-print"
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

        {/* Dynamic Actions (No Print) */}
        <div className="table-actions-bar no-print border-bottom">
          <button
            type="button"
            id="btn-add-row"
            className="btn btn-secondary btn-sm"
            onClick={handleAddRow}
          >
            + Add Line Item
          </button>
        </div>

        {/* Bank Details & Remarks */}
        <div className="bank-remark-container border-bottom">
          <div className="bank-row">
            <strong style={{ marginRight: 8 }}>Bank Name :</strong>
            <EditableField
              className="field-value"
              id="bank-details-name"
              placeholder="Bank Name"
              value={data.bankDetails.name}
              onChange={(val) => updateBankField("name", val)}
            />
            <strong style={{ marginRight: 8 }}>Account No :</strong>
            <EditableField
              className="field-value"
              id="bank-details-acno"
              placeholder="Bank A/C Number"
              value={data.bankDetails.acno}
              onChange={(val) => updateBankField("acno", val)}
            />
            <strong style={{ marginRight: 8 }}>IFSC Code :</strong>
            <EditableField
              className="field-value"
              id="bank-details-ifsc"
              placeholder="IFSC Code"
              value={data.bankDetails.ifsc}
              onChange={(val) => updateBankField("ifsc", val)}
            />
          </div>
          <div className="remark-row">
            <strong style={{ marginRight: 8 }}>REMARK :</strong>
            <EditableField
              className="field-value"
              id="remark-text"
              placeholder="Remarks if any"
              value={data.remark}
              onChange={(val) => updateField("remark", val)}
            />
          </div>
        </div>

        {/* Subtotal Row Table */}
        <div className="border-bottom">
          <table className="subtotal-table">
            <tbody>
              <tr>
                <td className="col-desc text-left">SUB TOTAL</td>
                <td className="col-pack" />
                <td className="col-pcs text-right" id="subtotal-pcs">
                  {totals.totalPcs > 0 ? totals.totalPcs : ""}
                </td>
                <td className="col-cut" />
                <td className="col-mts text-right" id="subtotal-mts">
                  {totals.totalMts > 0
                    ? formatNumberIndian(totals.totalMts, 2)
                    : ""}
                </td>
                <td className="col-rate" />
                <td className="col-per" />
                <td className="col-amt text-right" id="subtotal-amount">
                  {formatCurrencyIndian(totals.totalTaxable)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Tax calculations Grid */}
        <div className="calculations-container border-bottom">
          <div className="calculations-empty-col" />
          <div className="calculations-col">
            <div className="tax-row">
              <div className="tax-row-label">
                CGST @{" "}
                <EditableField
                  as="span"
                  id="cgst-percent"
                  value={data.cgstPercent}
                  onChange={(val) => updateField("cgstPercent", val)}
                  style={{
                    borderBottom: "1px dashed #718096",
                    minWidth: 25,
                    display: "inline-block",
                    textAlign: "center",
                  }}
                />
                % on Taxable Value
              </div>
              <div className="tax-row-value" id="cgst-val">
                {formatCurrencyIndian(totals.cgstAmount)}
              </div>
            </div>
            <div className="tax-row">
              <div className="tax-row-label">
                SGST @{" "}
                <EditableField
                  as="span"
                  id="sgst-percent"
                  value={data.sgstPercent}
                  onChange={(val) => updateField("sgstPercent", val)}
                  style={{
                    borderBottom: "1px dashed #718096",
                    minWidth: 25,
                    display: "inline-block",
                    textAlign: "center",
                  }}
                />
                % on Taxable Value
              </div>
              <div className="tax-row-value" id="sgst-val">
                {formatCurrencyIndian(totals.sgstAmount)}
              </div>
            </div>
          </div>
        </div>

        {/* Grand Total & Due Days Block */}
        <div className="grand-total-container border-bottom">
          <div className="due-days-col">
            DUE DAYS:
            <EditableField
              as="span"
              id="due-days"
              value={data.dueDays}
              onChange={(val) => updateField("dueDays", val)}
              style={{
                marginLeft: 4,
                borderBottom: "1px dashed #cbd5e0",
                minWidth: 30,
                display: "inline-block",
                textAlign: "center",
              }}
            />
          </div>
          <div className="grand-total-col">
            <span>GRAND TOTAL:</span>
            <div className="grand-total-amount-box" id="grand-total-val">
              {formatCurrencyIndian(totals.roundedGrandTotal)}
            </div>
          </div>
        </div>

        {/* Words Total Section */}
        <div className="words-total-container border-bottom">
          <span id="grand-total-words">{totals.grandTotalWords}</span>
        </div>

        {/* Terms and Signatory Box */}
        <div className="footer-grid border-bottom">
          <div className="terms-col border-right">
            <div className="terms-title">TERMS &amp; CONDITIONS:-</div>
            <ol className="terms-list">
              <li>1) SUBJECT TO SURAT JURISDICTION.</li>
              <li>
                2) GOODS HAVE BEEN SOLD &amp; DESPATCHED AT THE ENTIRE RISK OF
                THE PURCHASER.
              </li>
              <li>
                3) COMPLAINTS, IF ANY REGARDING THIS INVOICE MUST BE INFORMED IN
                WRITING WITHIN 48 HOURS.
              </li>
              <li>4) THIS BILL HAS BEEN GENERATED AS PER YOUR ORDER.</li>
            </ol>
          </div>
          <div className="signature-col">
            <div className="signature-for">FOR JAY CREATION</div>
            <div className="signature-space" />
            <div className="signature-title">AUTH. SIGNATORY</div>
          </div>
        </div>

        {/* Verification / Delivery Lines */}
        <div className="verification-signatory-grid border-bottom">
          <div>
            <div className="sign-line-title">CHECKED BY</div>
          </div>
          <div>
            <div className="sign-line-title">DELIVERED BY</div>
          </div>
          <div>
            <div className="sign-line-title-right">AUTH. SIGNATORY</div>
          </div>
        </div>

        {/* E-Way & Transporter details */}
        <div className="eway-transporter-grid">
          <div className="eway-col">
            E-WAY BILL No:{" "}
            <EditableField
              as="span"
              id="eway-bill-no"
              placeholder="Click to edit"
              value={data.ewayBillNo}
              onChange={(val) => updateField("ewayBillNo", val)}
            />
          </div>
          <div className="transporter-col">
            Transporter ID:{" "}
            <EditableField
              as="span"
              id="transporter-id"
              placeholder="Click to edit"
              value={data.transporterId}
              onChange={(val) => updateField("transporterId", val)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
