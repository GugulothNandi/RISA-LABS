import { useState, useMemo, useEffect } from "react";

import Header from "./components/Header";
import TargetBar from "./components/TargetBar";
import KpiSection from "./components/KpiSection";
import PlatformActivity from "./components/PlatformActivity";
import CampaignTable from "./components/CampaignTable";
import TaskBoard from "./components/TaskBoard";
import ScenarioPlanner from "./components/ScenarioPlanner";
import CopilotPanel from "./components/CopilotPanel";

import { DEFAULT_TASKS } from "./data/defaultTasks";
import { useWorkbook } from "./hooks/useWorkbook";
import { computeSnapshot } from "./utils/computeSnapshot";
import { isValidGeminiKey } from "./utils/gemini";
import { askGrowthCopilot } from "./services/growthCopilot";

const INITIAL_MESSAGE = {
  role: "assistant",
  text: "I am your **RISA Growth Analyst & Copilot**, wired directly to all 11 tabs of `Attendee Dataset.xlsx`. Paste your Gemini API key in the top bar for full multi-turn AI analysis, or test any question below!",
  proposedAction: null,
};

const newTaskId = () => `TSK-${Date.now().toString().slice(-4)}`;

export default function App() {
  const { workbookData, fileName, handleFileUpload } = useWorkbook();
  const [asOfDate, setAsOfDate] = useState("2025-04-20");

  const [apiKey, setApiKey] = useState(
    () =>
      import.meta.env.VITE_GEMINI_API_KEY ||
      localStorage.getItem("risa_gemini_key") ||
      "",
  );
  const [campaignOverrides, setCampaignOverrides] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("risa_cmp_overrides") || "{}");
    } catch {
      return {};
    }
  });
  const [tasks, setTasks] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("risa_tasks") || "null") ||
        DEFAULT_TASKS
      );
    } catch {
      return DEFAULT_TASKS;
    }
  });

  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);

  useEffect(() => {
    localStorage.setItem("risa_gemini_key", apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem("risa_cmp_overrides", JSON.stringify(campaignOverrides));
  }, [campaignOverrides]);

  useEffect(() => {
    localStorage.setItem("risa_tasks", JSON.stringify(tasks));
  }, [tasks]);

  const snapshot = useMemo(
    () => computeSnapshot(workbookData, asOfDate, campaignOverrides),
    [workbookData, asOfDate, campaignOverrides],
  );

  // ---- campaign / task handlers ----
  const updateCampaignOverride = (campaignId, patch) =>
    setCampaignOverrides((prev) => ({
      ...prev,
      [campaignId]: { ...prev[campaignId], ...patch },
    }));

  const addTask = (task) =>
    setTasks((prev) => [{ id: newTaskId(), status: "Todo", ...task }, ...prev]);

  const updateTaskStatus = (id, status) =>
    setTasks((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));

  const deleteTask = (id) => setTasks((prev) => prev.filter((x) => x.id !== id));

  const resetEdits = () => {
    setCampaignOverrides({});
    setTasks(DEFAULT_TASKS);
  };

  // ---- copilot handlers ----
  const handleSendChat = async (customPrompt) => {
    const text = (customPrompt ?? chatInput).trim();
    if (!text) return;
    setChatInput("");
    const updatedHistory = [...messages, { role: "user", text }];
    setMessages(updatedHistory);
    setChatLoading(true);

    const res = await askGrowthCopilot({
      question: text,
      snapshot,
      tasks,
      apiKey,
      chatHistory: messages,
    });
    setMessages([
      ...updatedHistory,
      { role: "assistant", text: res.reply, proposedAction: res.proposedAction },
    ]);
    setChatLoading(false);
  };

  const confirmCopilotAction = (msgIndex, action) => {
    if (action.type === "CREATE_TASK") {
      addTask({
        title: action.title,
        campaign_id: action.campaign_id || "ALL",
        owner: action.owner || "Meera Iyer",
        deadline: action.deadline || "2025-04-11",
      });
    } else if (action.type === "UPDATE_CAMPAIGN") {
      updateCampaignOverride(action.campaign_id, {
        ...(action.status ? { status: action.status } : {}),
        ...(action.adjustedSpend !== undefined
          ? { adjustedSpend: action.adjustedSpend }
          : {}),
      });
    }
    setMessages((prev) =>
      prev.map((m, idx) =>
        idx === msgIndex
          ? { ...m, proposedAction: null, actionExecuted: true }
          : m,
      ),
    );
  };

  const dismissCopilotAction = (msgIndex) =>
    setMessages((prev) =>
      prev.map((m, i) => (i === msgIndex ? { ...m, proposedAction: null } : m)),
    );

  const totalDupes = Object.values(snapshot.hygiene.duplicatesRemoved).reduce(
    (a, b) => a + b,
    0,
  );
  const isGeminiLive = isValidGeminiKey(apiKey);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header
        fileName={fileName}
        asOfDate={asOfDate}
        onAsOfDateChange={setAsOfDate}
        onFileUpload={handleFileUpload}
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
        isGeminiLive={isGeminiLive}
      />

      <TargetBar
        snapshot={snapshot}
        asOfDate={asOfDate}
        totalDupes={totalDupes}
        onReset={resetEdits}
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
        <main className="lg:col-span-8 p-6 space-y-6 overflow-y-auto">
          <KpiSection snapshot={snapshot} />
          <PlatformActivity funnel={snapshot.funnel} />
          <CampaignTable
            campaigns={snapshot.campaigns}
            onOverrideChange={updateCampaignOverride}
          />
          <ScenarioPlanner snapshot={snapshot} onCreateTask={addTask} />
          <TaskBoard
            tasks={tasks}
            campaigns={snapshot.campaigns}
            onAddTask={addTask}
            onStatusChange={updateTaskStatus}
            onDeleteTask={deleteTask}
          />
        </main>

        <CopilotPanel
          messages={messages}
          chatInput={chatInput}
          onChatInputChange={setChatInput}
          chatLoading={chatLoading}
          isGeminiLive={isGeminiLive}
          onSend={handleSendChat}
          onConfirmAction={confirmCopilotAction}
          onDismissAction={dismissCopilotAction}
        />
      </div>
    </div>
  );
}
