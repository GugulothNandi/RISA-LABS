import * as XLSX from "xlsx";

// Converts an ArrayBuffer of an .xlsx file into { sheetName: rows[] }
export function parseWorkbookBuffer(buffer) {
  const wb = XLSX.read(buffer, { type: "array", cellDates: true });
  const parsed = {};
  wb.SheetNames.forEach((name) => {
    parsed[name] = XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: "" });
  });
  return { parsed, sheetCount: wb.SheetNames.length };
}
