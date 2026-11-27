import { RotateCcw } from "lucide-react";

export default function TargetBar({ snapshot, asOfDate, totalDupes, onReset }) {
  return (
    <div className="bg-indigo-50 border-b border-indigo-100 px-6 py-2 flex flex-wrap items-center justify-between text-xs text-indigo-950 gap-2">
      <div className="flex flex-wrap items-center gap-4">
        <span>
          <strong>Active Target Plan:</strong>{" "}
          {snapshot.activeTarget.target_version} (Effective ≤ {asOfDate} 23:59
          IST)
        </span>
        <span className="text-indigo-700">
          <strong>Data Hygiene Audit:</strong> {totalDupes} retry duplicates
          stripped • {snapshot.hygiene.nonExternalPeopleExcluded} non-external
          profiles (`internal`/`staff`/`test`) excluded
        </span>
      </div>
      <button
        onClick={onReset}
        className="flex items-center gap-1 text-indigo-700 hover:underline font-medium"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Reset Edits
      </button>
    </div>
  );
}
