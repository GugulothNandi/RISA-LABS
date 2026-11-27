import { useState } from "react";
import { Plus } from "lucide-react";

export default function TaskBoard({ tasks, campaigns, onAddTask, onStatusChange, onDeleteTask }) {
  const [title, setTitle] = useState("");
  const [owner, setOwner] = useState("Meera Iyer");
  const [campaignId, setCampaignId] = useState("ALL");
  const [deadline, setDeadline] = useState("2025-04-10");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({
      title: title.trim(),
      campaign_id: campaignId,
      owner,
      deadline,
    });
    setTitle("");
  };

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-sm text-slate-800">
          Campaign Execution & Task Board
        </h2>
        <span className="text-xs text-slate-500">
          {tasks.filter((t) => t.status !== "Done").length} open actions
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 sm:grid-cols-12 gap-2"
      >
        <input
          type="text"
          placeholder="New growth action item..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="sm:col-span-5 border border-slate-300 rounded-lg px-3 py-1.5 text-xs"
        />
        <select
          value={campaignId}
          onChange={(e) => setCampaignId(e.target.value)}
          className="sm:col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-xs bg-white"
        >
          <option value="ALL">ALL</option>
          {campaigns.map((c) => (
            <option key={c.campaign_id} value={c.campaign_id}>
              {c.campaign_id}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={owner}
          onChange={(e) => setOwner(e.target.value)}
          className="sm:col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-xs"
        />
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="sm:col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-xs"
        />
        <button
          type="submit"
          className="sm:col-span-1 bg-slate-900 text-white rounded-lg flex items-center justify-center py-1.5 hover:bg-slate-800"
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>

      <div className="divide-y divide-slate-100">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
          >
            <div>
              <span className="font-mono text-[11px] text-indigo-600 mr-2">
                [{t.campaign_id}]
              </span>
              <span
                className={
                  t.status === "Done"
                    ? "line-through text-slate-400"
                    : "font-medium text-slate-800"
                }
              >
                {t.title}
              </span>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Owner: {t.owner} • Due: {t.deadline}
              </div>
            </div>
            <select
              value={t.status}
              onChange={(e) => onStatusChange(t.id, e.target.value)}
              className={`border rounded px-2 py-1 text-xs font-medium ${
                t.status === "Done"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-white border-slate-300"
              }`}
            >
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="Done">Done</option>
            </select>
            <button
              onClick={() => onDeleteTask(t.id)}
              className="text-[11px] text-rose-600 hover:underline"
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
