import { Sparkles, Send, Check, X, AlertTriangle, CheckCircle2 } from "lucide-react";

const SAMPLE_PROMPTS = [
  "Which campaign has the best ROI and why?",
  "Compare Meera Iyer vs Arjun Verma campaigns",
  "How many duplicate rows and non-external records were excluded?",
  "Create a task for Meera to follow up with unverified registrants",
  "What is our cross-day unique reach and total GST?",
];

export default function CopilotPanel({
  messages,
  chatInput,
  onChatInputChange,
  chatLoading,
  isGeminiLive,
  onSend,
  onConfirmAction,
  onDismissAction,
}) {
  return (
    <aside className="lg:col-span-4 bg-white border-l border-slate-200 flex flex-col h-[calc(100vh-92px)] sticky top-0">
      <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h2 className="font-bold text-sm">AI Growth Analyst & Copilot</h2>
        </div>
        <span
          className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
            isGeminiLive ? "bg-emerald-600 text-white" : "bg-amber-600 text-white"
          }`}
        >
          {isGeminiLive ? "Gemini Live" : "Paste API Key"}
        </span>
      </div>

      <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
        {SAMPLE_PROMPTS.map((sample) => (
          <button
            key={sample}
            onClick={() => onSend(sample)}
            className="text-[11px] bg-white border border-slate-200 hover:border-indigo-400 px-2 py-1 rounded-md text-slate-700 transition text-left"
          >
            {sample}
          </button>
        ))}
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[90%] rounded-xl px-3.5 py-2.5 whitespace-pre-line leading-relaxed ${
                m.role === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-800 border border-slate-200"
              }`}
            >
              {m.text}
            </div>

            {m.proposedAction && (
              <div className="mt-2 max-w-[90%] bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs space-y-2">
                <div className="font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" /> Confirm Execution
                  Action
                </div>
                <div className="text-amber-800">
                  {m.proposedAction.type === "CREATE_TASK"
                    ? `Add Task: "${m.proposedAction.title}" (${m.proposedAction.owner}, Due ${m.proposedAction.deadline})`
                    : `Update Campaign ${m.proposedAction.campaign_id} → Status: ${m.proposedAction.status}`}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onConfirmAction(idx, m.proposedAction)}
                    className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded font-semibold"
                  >
                    <Check className="w-3.5 h-3.5" /> Confirm & Execute
                  </button>
                  <button
                    onClick={() => onDismissAction(idx)}
                    className="flex items-center gap-1 bg-white border border-slate-300 px-2.5 py-1 rounded text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" /> Dismiss
                  </button>
                </div>
              </div>
            )}

            {m.actionExecuted && (
              <div className="mt-1 text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Action executed &
                dashboard updated.
              </div>
            )}
          </div>
        ))}
        {chatLoading && (
          <div className="text-slate-400 italic">
            Analyzing live dataset with Gemini...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
        className="p-3 border-t border-slate-200 flex gap-2 bg-white"
      >
        <input
          type="text"
          placeholder="Ask any question or follow-up..."
          value={chatInput}
          onChange={(e) => onChatInputChange(e.target.value)}
          className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </aside>
  );
}
