import { useState } from "react";
import {
  createDefaultEmbroideryInvoice,
  createDefaultStandardInvoice,
} from "./data/defaults";
import type { EmbroideryTheme, InvoiceTemplate } from "./types/invoice";
import { printInvoice } from "./utils/format";
import { ActionBar } from "./components/ActionBar";
import { StandardInvoice } from "./components/StandardInvoice";
import { EmbroideryInvoice } from "./components/EmbroideryInvoice";
import { PwaStatus } from "./components/PwaStatus";

export function App() {
  const [template, setTemplate] = useState<InvoiceTemplate>("standard");
  const [embroideryTheme, setEmbroideryTheme] = useState<EmbroideryTheme>(
    "clean-white",
  );
  const [standardData, setStandardData] = useState(
    createDefaultStandardInvoice,
  );
  const [embroideryData, setEmbroideryData] = useState(
    createDefaultEmbroideryInvoice,
  );

  const handleToggleStyle = () => {
    setTemplate((prev) => (prev === "standard" ? "embroidery" : "standard"));
  };

  const handleToggleTheme = () => {
    setEmbroideryTheme((
      prev,
    ) => (prev === "classic-red" ? "clean-white" : "classic-red"));
  };

  const handleReset = () => {
    if (template === "standard") {
      if (window.confirm("Are you sure you want to reset all invoice data?")) {
        setStandardData(createDefaultStandardInvoice());
      }
    } else if (
      window.confirm("Are you sure you want to reset all fields data?")
    ) {
      setEmbroideryData(createDefaultEmbroideryInvoice());
    }
  };

  const handlePrint = () => {
    if (template === "standard") {
      printInvoice(standardData.billNo, standardData.buyerName);
    } else {
      printInvoice(embroideryData.billNo, embroideryData.clientName);
    }
  };

  return (
    <>
      <ActionBar
        onToggleStyle={handleToggleStyle}
        onToggleTheme={template === "embroidery"
          ? handleToggleTheme
          : undefined}
        onReset={handleReset}
        onPrint={handlePrint}
      />

      {template === "standard"
        ? <StandardInvoice data={standardData} onChange={setStandardData} />
        : (
          <EmbroideryInvoice
            data={embroideryData}
            theme={embroideryTheme}
            onChange={setEmbroideryData}
          />
        )}

      <PwaStatus />
    </>
  );
}

export default App;
