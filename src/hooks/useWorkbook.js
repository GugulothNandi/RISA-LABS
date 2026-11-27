import { useState, useEffect } from "react";
import { FALLBACK_WORKBOOK } from "../data/fallbackWorkbook";
import { parseWorkbookBuffer } from "../utils/workbook";

const READY_MSG = 'Ready — Click "Upload .xlsx" to load Attendee Dataset.xlsx';

// Loads the bundled workbook from /public and exposes a manual-upload handler
export function useWorkbook() {
  const [workbookData, setWorkbookData] = useState(FALLBACK_WORKBOOK);
  const [fileName, setFileName] = useState("Loading Attendee Dataset.xlsx...");

  useEffect(() => {
    async function loadBundledWorkbook() {
      try {
        const res = await fetch("/Attendee%20Dataset.xlsx");
        if (!res.ok) {
          setFileName(READY_MSG);
          return;
        }
        const buffer = await res.arrayBuffer();
        const { parsed, sheetCount } = parseWorkbookBuffer(buffer);
        setWorkbookData((prev) => ({ ...prev, ...parsed }));
        setFileName(`Attendee Dataset.xlsx (${sheetCount} Sheets Auto-Loaded)`);
      } catch {
        setFileName(READY_MSG);
      }
    }
    loadBundledWorkbook();
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.item(0);
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const { parsed, sheetCount } = parseWorkbookBuffer(buffer);
    setWorkbookData((prev) => ({ ...prev, ...parsed }));
    setFileName(`${file.name} (${sheetCount} Sheets)`);
  };

  return { workbookData, fileName, handleFileUpload };
}
