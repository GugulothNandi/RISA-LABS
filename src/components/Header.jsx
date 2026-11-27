import { Upload, Calendar, Database } from "lucide-react";

export default function Header({
  fileName,
  asOfDate,
  onAsOfDateChange,
  onFileUpload,
  apiKey,
  onApiKeyChange,
  isGeminiLive,
}) {
  return (
    <header className="bg-slate-900 text-white px-6 py-3 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
      <div>
        <div className="flex items-center gap-2">
          <span className="bg-indigo-500 text-xs font-bold px-2 py-0.5 rounded">
            CAMPUSFEST 2025 • BENGALURU
          </span>
          <h1 className="text-lg font-bold tracking-tight">
            RISA Growth Command Center
          </h1>
        </div>
        <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
          <Database className="w-3.5 h-3.5 text-emerald-400" /> {fileName}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg text-xs border border-slate-700">
          <Calendar className="w-4 h-4 text-indigo-400" />
          <span className="text-slate-300">As-Of Date (IST):</span>
          <input
            type="date"
            value={asOfDate}
            min="2025-01-15"
            max="2025-04-20"
            onChange={(e) => onAsOfDateChange(e.target.value)}
            className="bg-transparent text-white font-semibold focus:outline-none"
          />
        </label>

        <label className="cursor-pointer flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-lg text-xs font-semibold transition">
          <Upload className="w-4 h-4" />
          <span>Upload .xlsx</span>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={onFileUpload}
            className="hidden"
          />
        </label>

        <input
          type="password"
          placeholder="Paste Gemini API Key"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
          className={`bg-slate-800 border rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-400 w-48 focus:outline-none ${
            isGeminiLive
              ? "border-emerald-500"
              : "border-slate-700 focus:border-indigo-400"
          }`}
        />
      </div>
    </header>
  );
}
