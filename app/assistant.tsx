"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useUser } from "@clerk/nextjs";
import { AssistantChatTransport, useChatRuntime } from "@assistant-ui/ai-sdk";
import type { ChatTransport, UIMessage } from "ai";
import {
  AssistantRuntimeProvider,
  ThreadPrimitive,
  useLocalRuntime,
  type ThreadMessageLike,
  ComposerPrimitive,
  MessagePrimitive,
  ActionBarPrimitive,
  AuiIf,
  useAui,
  useAuiState,
  useRemoteThreadListRuntime,
  type ToolCallMessagePartComponent,
} from "@assistant-ui/react";
import {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
  createContext,
  useContext,
  type ReactNode,
} from "react";
import {
  ArrowUp,
  Plus,
  Square,
  PanelLeft,
  X,
  Info,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Copy,
  FileText,
  Paperclip,
  ChevronRight,
  Library,
  Terminal,
  Search,
  LogOut,
  Pencil,
  Brain,
} from "lucide-react";
import { parse } from "papaparse";
import { toast } from "sonner";
import { AccountFooter } from "@/components/account-footer";
import { RelayLogo } from "@/components/relay-logo";
import { ThreadListItems } from "@/components/assistant-ui/elements/thread-list.aui";
import { MarkdownText } from "@/components/assistant-ui/elements/markdown-text";
import {
  ToolGroupRoot,
  ToolGroupTrigger,
  ToolGroupContent,
} from "@/components/assistant-ui/elements/tool-group.aui";
import { ArtifactPreviewCard } from "@/components/relay/artifact-preview-card";
import { LiveArtifactPanel } from "@/components/relay/live-artifact";
import { artifactMeta, artifactTitle, streamingLabel, thumbForAgent } from "@/lib/live-artifact";
import {
  CanvasSplit,
  CanvasSplitThread,
  CanvasSplitDocument,
} from "@/components/assistant-ui/elements/canvas-split";
import { ArtifactSkeleton } from "@/components/artifact-view";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AGENTS,
  AGENT_LABEL,
  MODEL_NAME,
  PREFERENCES,
  ROUTER_MODEL_NAME,
  api,
  money,
  pct,
  type Agent,
  type Preference,
  type Recorded,
  type Artifact,
  type Status,
  type Run,
} from "@/lib/api";
import { chatMeta, type ChatMeta, type ArtifactSelection } from "@/lib/chat-meta";
import { useIsMobile } from "@/hooks/use-mobile";
import { csvSizeError, liveRun, ROUTER_QUALITY, routerReason } from "@/lib/route-state";
import { createThreadListAdapter, type Db } from "@/lib/persistence/conversations";
import { useSupabaseAdapters } from "@/lib/persistence/history";
import { saveRun, saveVerdict } from "@/lib/persistence/runs";
import { SpendSetting } from "@/components/spend-setting";
import { supabaseConfigured } from "@/lib/supabase/config";
import { useSupabase } from "@/lib/supabase/client";

type Options = {
  preference: Preference;
  agentMode: boolean;
  csv: { name: string; body: string } | null;
  override: { agent?: Agent; model?: string; rerun_of?: string } | null;
};
const initial: Options = { preference: "balanced", agentMode: false, csv: null, override: null };
/** The run the backend is still working on, published even after this tab's event stream has dropped. */
type LiveRun = { id: string; status: Run["status"]; tools: number; lastTool: string | null };
const ChatContext = createContext<{
  options: Options;
  setOptions: React.Dispatch<React.SetStateAction<Options>>;
  openArtifact: (value: ArtifactSelection | null) => void;
  /** Stores a thumbs verdict with the run. Absent when history is not saved. */
  saveVerdict?: (runId: string, passed: boolean) => Promise<void>;
  /**
   * Set by the message that owns a run the backend is still working on. The stream can die with the tab
   * and the run keeps going, so the composer and the card read this instead of the thread's own state.
   */
  liveRun: LiveRun | null;
  setLiveRun: React.Dispatch<React.SetStateAction<LiveRun | null>>;
}>({
  options: initial,
  setOptions: () => {},
  openArtifact: () => {},
  liveRun: null,
  setLiveRun: () => {},
});
const useChat = () => useContext(ChatContext);
const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The run status is a plain string in the chat metadata; narrow it for the artifact window. */
const runStatus = (s: string | undefined): ArtifactSelection["status"] =>
  s === "running" || s === "passed" || s === "failed" || s === "stopped" || s === "error"
    ? s
    : undefined;
const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Something went wrong. Try again.";
/** A duration for the reply info row. A run that never reported one shows a dash instead of NaN. */
const seconds = (s: number | undefined) =>
  typeof s === "number" && Number.isFinite(s) ? `${s.toFixed(1)} s` : "—";

export function Assistant() {
  return supabaseConfigured() ? <SavedAssistant /> : <LocalAssistant footer={<AccountFooter />} />;
}

function useChatOptions(injected?: ChatTransport<UIMessage>) {
  const [options, setOptions] = useState(initial);
  const latest = useRef(options);
  latest.current = options;
  const transport = useMemo(
    () =>
      injected ??
      new AssistantChatTransport({
        api: "/api/chat",
        // Chat mode ignores the preference entirely: it routes to the router's most likely model.
        body: () => latest.current,
      }),
    [injected],
  );
  const onFinish = () => setOptions((o) => ({ ...o, override: null }));
  return { options, setOptions, transport, onFinish };
}

/** Chats live in memory and vanish on reload. Used when Supabase is not configured. */
function LocalAssistant({ footer }: { footer: ReactNode }) {
  const { options, setOptions, transport, onFinish } = useChatOptions();
  const runtime = useChatRuntime({ transport, onFinish });
  const [artifact, openArtifact] = useState<ArtifactSelection | null>(null);
  const [liveRun, setLiveRun] = useState<LiveRun | null>(null);
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ChatContext.Provider value={{ options, setOptions, openArtifact, liveRun, setLiveRun }}>
        <ChatShell artifact={artifact} footer={footer} />
      </ChatContext.Provider>
    </AssistantRuntimeProvider>
  );
}

/** Waits for the Clerk session, because the first Supabase request has to carry its token. */
function SavedAssistant() {
  const { isLoaded, user } = useUser();
  const db = useSupabase();
  if (!isLoaded || !user || !db) return <div className="auth-screen" aria-busy="true" />;
  return <PersistedAssistant db={db} userId={user.id} footer={<AccountFooter />} />;
}

/** Chats, messages and finished runs saved to Supabase, so the sidebar list and old chats survive reload. */
export function PersistedAssistant({
  db,
  userId,
  footer,
  transport: injected,
}: {
  db: Db;
  userId: string;
  footer: ReactNode;
  transport?: ChatTransport<UIMessage>;
}) {
  const { options, setOptions, transport, onFinish } = useChatOptions(injected);
  const adapter = useMemo(
    () => ({
      ...createThreadListAdapter(db),
      unstable_useAdapters: function useAdapters() {
        return useSupabaseAdapters(db);
      },
    }),
    [db],
  );
  const runtime = useRemoteThreadListRuntime({
    runtimeHook: function RuntimeHook() {
      return useChatRuntime({ transport, onFinish });
    },
    adapter,
  });
  const [artifact, openArtifact] = useState<ArtifactSelection | null>(null);
  const [liveRun, setLiveRun] = useState<LiveRun | null>(null);
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ChatContext.Provider
        value={{
          options,
          setOptions,
          openArtifact,
          saveVerdict: (runId, passed) => saveVerdict(db, runId, passed),
          liveRun,
          setLiveRun,
        }}
      >
        <RunSaver db={db} userId={userId} />
        <ChatShell artifact={artifact} footer={footer} />
      </ChatContext.Provider>
    </AssistantRuntimeProvider>
  );
}

/** Writes an agent run's record and files when its reply finishes. Runs reopened from history are not rewritten. */
function RunSaver({ db, userId }: { db: Db; userId: string }) {
  const aui = useAui();
  const running = useAuiState((s) => s.thread.isRunning);
  const wasRunning = useRef(false);
  useEffect(() => {
    if (running) {
      wasRunning.current = true;
      return;
    }
    if (!wasRunning.current) return;
    wasRunning.current = false;
    const last = aui.thread.getState().messages.at(-1);
    const raw = last?.metadata.custom as { run?: Run } | undefined;
    if (!last || !raw?.run || raw.run.status === "running") return;
    const run = raw.run;
    void (async () => {
      const item = aui.threads.item("main");
      const conversationId =
        item.getState().remoteId ?? (await item.initialize().catch(() => null))?.remoteId ?? null;
      const { failed } = await saveRun(db, {
        run,
        userId,
        conversationId,
        messageId: last.id,
        backend: (path) => fetch(`/api/py/${path}`),
      });
      if (failed.length)
        toast.error(`The run was saved, but some files were not: ${failed.join("; ")}`);
    })().catch((e) => toast.error(errorText(e)));
  }, [running, aui, db, userId]);
  return null;
}

function ChatShell({
  artifact,
  footer,
  fixture = false,
}: {
  artifact: ArtifactSelection | null;
  footer: ReactNode;
  /** The design fixture has no backend, no saved threads, and no router status to poll. */
  fixture?: boolean;
}) {
  const aui = useAui();
  const mobile = useIsMobile();
  const { openArtifact, setOptions } = useChat();
  const [sidebar, setSidebar] = useState(false);
  const [library, setLibrary] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const [offline, setOffline] = useState(false);
  const refreshStatus = () =>
    api<Status>("status").then(
      (s) => {
        setStatus(s);
        setOffline(false);
      },
      () => setOffline(true),
    );
  const historyLoading = useAuiState((s) => s.thread.isLoading);
  const hasChats = useAuiState((s) => s.threads.threadIds.length > 0);
  const threadId = useAuiState((s) => s.threads.mainThreadId);
  const running = useAuiState((s) => s.thread.isRunning);
  const firstText = useAuiState(
    (s) =>
      s.thread.messages.find((m) => m.role === "user")?.content.find((p) => p.type === "text")
        ?.text,
  );
  useEffect(() => {
    if (fixture) return;
    const item = aui.threads.item("main");
    // A reopened chat keeps its stored title instead of being renamed again.
    if (firstText && !item.getState().title) item.rename(firstText.slice(0, 60));
  }, [firstText, threadId, aui, fixture]);
  useEffect(() => {
    // Switching chats closes the window. The fixture opens with a window, so it keeps it.
    if (fixture) return;
    openArtifact(null);
    setSidebar(false);
  }, [threadId, openArtifact, fixture]);
  // A link ending in ?artifact=<run id> reopens that run's preview, so a finished file can be shared or reloaded.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("artifact");
    if (!id) return;
    api<Run>(`runs/${encodeURIComponent(id)}`)
      .then((run) => {
        if (run.artifact)
          openArtifact({
            artifact: run.artifact,
            title: artifactTitle(run.artifact),
            docxHref: `/api/py/runs/${run.id}/docx`,
            runId: run.id,
            status: runStatus(run.status),
            detail: run.result?.detail,
            model: run.model,
            cost: run.result?.cost_usd,
            wall: run.result?.wall_s,
          });
      })
      .catch((e) => toast.error(errorText(e)));
  }, [openArtifact]);
  useEffect(() => {
    if (fixture) return;
    void refreshStatus();
    const timer = setInterval(refreshStatus, 8000);
    return () => clearInterval(timer);
  }, [fixture]);
  const newChat = () => {
    if (running) aui.thread.cancelRun();
    aui.threads.switchToNewThread();
    openArtifact(null);
    setOptions((o) => ({ ...o, csv: null, override: null }));
    setSidebar(false);
  };
  return (
    <div className="chat-app relay-studio rs-live">
      {sidebar && (
        <button
          className="nav-scrim"
          aria-label="Close navigation"
          onClick={() => setSidebar(false)}
        />
      )}
      <aside className={`chat-sidebar ${sidebar ? "is-open" : ""}`} aria-label="Navigation">
        <div className="sidebar-brand">
          <RelayLogo />
          <span>Relay</span>
          <button
            className="icon-button mobile-only"
            aria-label="Close navigation"
            onClick={() => setSidebar(false)}
          >
            <X size={18} />
          </button>
        </div>
        <button className="nav-button" onClick={newChat}>
          <Pencil size={17} />
          New chat
        </button>
        <button
          className="nav-button"
          onClick={() => {
            setLibrary(true);
            setSidebar(false);
          }}
        >
          <Library size={17} />
          Recorded artifacts
        </button>
        <div className="sidebar-chats">
          <p className="section-label">Chats</p>
          {hasChats ? (
            <ThreadListItems />
          ) : (
            <div className="rs-empty">
              <p>Nothing here yet</p>
              <span>Your threads land in this column once you start one.</span>
            </div>
          )}
        </div>
        <SpendSetting status={status} refresh={refreshStatus} />
        {footer}
      </aside>
      <main className="chat-main">
        <header className={`chat-header${firstText || historyLoading ? " chat-header-active" : ""}`}>
          <button
            className="icon-button mobile-only"
            aria-label="Open navigation"
            onClick={() => setSidebar(true)}
          >
            <PanelLeft size={20} />
          </button>
          <span>
            Relay <span className="header-subtitle">Chat</span>
          </span>
          <button
            className="icon-button ml-auto"
            aria-label="New chat"
            title="New chat"
            onClick={newChat}
          >
            <Pencil size={18} />
          </button>
        </header>
        {!fixture && (offline || status?.stopped) && (
          <div className="connection-notice" role="status">
            {offline
              ? "The backend is unavailable. Reconnecting…"
              : `Live calls are stopped: ${status?.stopped}`}
          </div>
        )}
        <CanvasSplit className="chat-split">
          <CanvasSplitThread>
            <ChatThread />
          </CanvasSplitThread>
          {artifact && !mobile && <ArtifactPanel artifact={artifact} />}
        </CanvasSplit>
      </main>
      {artifact && mobile && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) openArtifact(null);
          }}
        >
          <DialogContent className="artifact-sheet" showCloseButton={false}>
            <DialogTitle className="sr-only">{artifact.title} artifact</DialogTitle>
            <DialogDescription className="sr-only">Generated artifact preview</DialogDescription>
            <ArtifactPanel artifact={artifact} />
          </DialogContent>
        </Dialog>
      )}
      <RecordedLibrary open={library} onOpenChange={setLibrary} />
    </div>
  );
}

function ArtifactPanel({ artifact }: { artifact: ArtifactSelection }) {
  const { openArtifact } = useChat();
  return (
    <CanvasSplitDocument className="rs-artifact-slot" role="region" aria-label="Artifact preview">
      <LiveArtifactPanel selection={artifact} onClose={() => openArtifact(null)} />
    </CanvasSplitDocument>
  );
}

function ChatThread() {
  const loading = useAuiState((s) => s.thread.isLoading);
  if (loading) {
    return (
      <div aria-busy="true" className="chat-history-loading" role="status">
        <span aria-hidden="true" className="chat-history-spinner" />
        <span>Loading conversation</span>
      </div>
    );
  }
  return <LoadedChatThread />;
}

function LoadedChatThread() {
  const empty = useAuiState((s) => s.thread.messages.length === 0);
  return (
    <ThreadPrimitive.Root className={`chat-thread ${empty ? "is-empty" : ""}`}>
      <ThreadPrimitive.Viewport className="chat-viewport" autoScroll>
        <div className="chat-column">
          {empty && (
            <div className="chat-welcome">
              <h1>What can I help with?</h1>
            </div>
          )}
          <div className="chat-messages">
            <ThreadPrimitive.Messages components={{ UserMessage, AssistantMessage }} />
          </div>
          <ThreadPrimitive.ViewportFooter className="chat-footer">
            <ChatComposer />
            <p className="composer-note">
              {empty
                ? "Ask a question, or turn on Agent to create something."
                : "AI can make mistakes. Check important details."}
            </p>
          </ThreadPrimitive.ViewportFooter>
        </div>
      </ThreadPrimitive.Viewport>
    </ThreadPrimitive.Root>
  );
}
function AgentSteps({
  running,
  count,
  children,
}: {
  running: boolean;
  count: number;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <ToolGroupRoot variant="ghost" open={running || expanded} onOpenChange={setExpanded}>
      <ToolGroupTrigger count={count} active={running} />
      <ToolGroupContent>
        <div className="agent-steps">{children}</div>
      </ToolGroupContent>
    </ToolGroupRoot>
  );
}
function UserMessage() {
  return (
    <MessagePrimitive.Root className="user-message">
      <MessagePrimitive.Parts />
    </MessagePrimitive.Root>
  );
}
function RunStatus({ status, detail }: { status: string; detail?: string }) {
  if (status === "passed" || status === "running") return null;
  const label = status === "failed" ? "Contract failed" : status === "stopped" ? "Stopped" : "Run error";
  return (
    <div className={`run-status ${status}`} role="status">
      <strong>{label}</strong>
      <span>{detail || "The agent did not finish."}</span>
    </div>
  );
}
function AssistantMessage() {
  const raw = useAuiState((s) => s.message.metadata.custom);
  const result = chatMeta.safeParse(raw);
  const meta = result.success ? result.data : {};
  const running = useAuiState((s) => s.message.status?.type === "running");
  const content = useAuiState((s) => s.message.content);
  const { openArtifact, setLiveRun } = useChat();
  // A tab that closed mid-run leaves the message with a runId but no final run metadata. Ask the backend
  // for the run until it finishes, so the reply and artifact come back without rerunning the agent.
  const [recovered, setRecovered] = useState<Run | null>(null);
  const runId = meta.runId;
  const knownStatus = meta.run?.status;
  useEffect(() => {
    if (!runId || (knownStatus && knownStatus !== "running")) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      try {
        const state = await api<Run>(`runs/${encodeURIComponent(runId)}`);
        if (stopped) return;
        setRecovered(state);
        // Publish the backend's own view of the run: this tab's event stream may already be gone.
        setLiveRun(
          state.status === "running"
            ? { id: runId, status: state.status, tools: state.tools ?? 0, lastTool: state.last_tool ?? null }
            : null,
        );
        if (state.status !== "running") return;
      } catch {
        // The backend may be restarting; try again.
      }
      if (!stopped) timer = setTimeout(poll, 3000);
    };
    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
      setLiveRun((current) => (current?.id === runId ? null : current));
    };
  }, [runId, knownStatus, setLiveRun]);
  const run = liveRun(meta.run, recovered, runId);
  const effectiveMeta: ChatMeta = run ? { ...meta, run } : meta;
  const open = useCallback(
    (r: NonNullable<ChatMeta["run"]>) => {
      if (!r.artifact) return;
      openArtifact({
        artifact: r.artifact,
        title: artifactTitle(r.artifact),
        docxHref: `/api/py/runs/${r.id}/docx`,
        runId: r.id,
        status: runStatus(r.status),
        detail: r.result?.detail,
        model: r.model,
        cost: r.result?.cost_usd,
        wall: r.result?.wall_s,
      });
    },
    [openArtifact],
  );
  // A run that finishes while you are watching opens its artifact. One that was already finished when
  // the thread loaded stays closed, so reopening an old chat does not throw a window at you.
  const watched = useRef(false);
  const openedFor = useRef<string | null>(null);
  useEffect(() => {
    if (running || run?.status === "running") watched.current = true;
  }, [running, run?.status]);
  useEffect(() => {
    if (!watched.current || !run || run.status === "running" || !run.artifact) return;
    if (openedFor.current === run.id) return;
    openedFor.current = run.id;
    open(run);
  }, [run, open]);
  const tools = content.filter((p) => p.type === "tool-call");
  const recentToolIds = new Set(tools.slice(-3).map((tool) => tool.toolCallId));
  const liveBusy = running || run?.status === "running";
  // "Just answer" writes agentMode:false and no run, so chat mode must never get the artifact card.
  const agentRun = meta.agentMode !== false && Boolean(runId || meta.run);
  // A dropped stream stops writing tool parts but the backend keeps counting, so the card reads whichever
  // is further along and the step count keeps climbing while a run is alive on the server.
  const steps = Math.max(tools.length, run?.status === "running" ? (run.tools ?? 0) : 0);
  const lastTool =
    [...tools].reverse().find((t) => t.toolName !== "text")?.toolName ?? run?.last_tool ?? undefined;
  const artifact = run?.artifact;
  return (
    <MessagePrimitive.Root className={`assistant-message ${meta.failed ? "message-error" : ""}`}>
      {running && content.length === 0 && (
        <div role="status" className="thinking-state">
          <span className="thinking-dot" />
          <span className="shimmer">Thinking</span>
        </div>
      )}
      <MessagePrimitive.GroupedParts
        groupBy={(part) => (part.type === "tool-call" ? ["group-tools"] : [])}
      >
        {({ part, children }) => {
          if (part.type === "group-tools")
            return (
              <AgentSteps count={steps} running={liveBusy}>
                {children}
              </AgentSteps>
            );
          if (part.type === "text") return <MarkdownText />;
          if (part.type === "tool-call") {
            if (running && !recentToolIds.has(part.toolCallId)) return null;
            return <AgentStep {...part} />;
          }
          return null;
        }}
      </MessagePrimitive.GroupedParts>
      {liveBusy && agentRun ? (
        <ArtifactPreviewCard
          meta=""
          progress={Math.min(0.15 + steps * 0.12, 0.92)}
          progressLabel={streamingLabel(lastTool)}
          status="streaming"
          thumb={thumbForAgent(run?.agent ?? "code")}
          title={run ? AGENT_LABEL[run.agent] : "Artifact"}
        />
      ) : artifact && run ? (
        <ArtifactPreviewCard
          meta={artifactMeta(artifact).join(" · ")}
          onOpen={() => open(run)}
          status={run.status === "failed" || run.status === "error" ? "failed" : "ready"}
          thumb={thumbForAgent(run.agent)}
          title={artifactTitle(artifact)}
        />
      ) : null}
      {run && <RunStatus status={run.status} detail={run.result?.detail} />}
      {!liveBusy && <ReplyActions meta={effectiveMeta} />}
      <AuiIf condition={(s) => s.message.status?.type === "incomplete" && !liveBusy}>
        <p className="text-sm text-muted-foreground mt-3">
          Response stopped. You can send another message or retry.
        </p>
      </AuiIf>
    </MessagePrimitive.Root>
  );
}
const AgentStep: ToolCallMessagePartComponent = ({ toolName, args, status }) => {
  const active = status.type === "running";
  const text = typeof args.text === "string" ? args.text : toolName;
  if (toolName === "text")
    return (
      <div className="agent-note">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
      </div>
    );
  const label = titleCase(toolName);
  const Icon = /shell|bash/.test(toolName)
    ? Terminal
    : /grep|read|glob/.test(toolName)
      ? Search
      : /write|edit/.test(toolName)
        ? Pencil
        : Brain;
  return (
    <div className="agent-step" data-running={active}>
      <Icon size={15} />
      <div>
        <span className={active ? "shimmer" : ""}>{label}</span>
        <p>{text}</p>
      </div>
    </div>
  );
};

function StopButton() {
  const aui = useAui();
  const { liveRun } = useChat();
  const raw = useAuiState((s) => s.thread.messages.at(-1)?.metadata.custom);
  const stop = async () => {
    const parsed = chatMeta.safeParse(raw);
    // After a dropped stream the metadata has no finished run, so the polled id is the one to cancel.
    const runId = liveRun?.id ?? (parsed.success ? parsed.data.runId : undefined);
    if (runId) {
      try {
        await api(`runs/${runId}/cancel`, {});
        return;
      } catch (e) {
        toast.error(errorText(e));
        return;
      }
    }
    aui.thread.cancelRun();
  };
  return (
    <button
      type="button"
      className="send-button ml-auto"
      aria-label="Stop response"
      onClick={() => void stop()}
    >
      <Square size={14} fill="currentColor" />
    </button>
  );
}
function ChatComposer() {
  const { options, setOptions, liveRun } = useChat();
  const streaming = useAuiState((s) => s.thread.isRunning);
  // The stream can drop while the backend keeps working, so Stop stays offered until the run itself ends.
  const running = streaming || liveRun?.status === "running";
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const attach = async (file?: File) => {
    if (!file) return;
    const size = csvSizeError(file);
    if (size) {
      setError(size);
      return;
    }
    try {
      const body = await file.text();
      const parsed = parse(body, { header: true, skipEmptyLines: true });
      if (
        !file.name.toLowerCase().endsWith(".csv") ||
        parsed.errors.length ||
        !parsed.meta.fields?.length ||
        !parsed.data.length
      )
        throw new Error(
          parsed.errors[0]?.message ?? "Attach a CSV with a header and at least one data row.",
        );
      setOptions((o) => ({ ...o, csv: { name: file.name, body }, agentMode: true }));
      setError(null);
      toast.success(`${file.name} attached`);
    } catch (e) {
      setError(errorText(e));
    }
  };
  return (
    <div>
      {error && (
        <p role="alert" className="upload-error">
          {error}
          <button aria-label="Dismiss upload error" onClick={() => setError(null)}>
            <X size={14} />
          </button>
        </p>
      )}
      <ComposerPrimitive.Root className="chat-composer">
        {options.csv && (
          <div className="attached-csv">
            <Paperclip size={16} />
            <span>{options.csv.name}</span>
            <button
              className="icon-button"
              aria-label="Remove CSV"
              onClick={() => setOptions((o) => ({ ...o, csv: null }))}
            >
              <X size={14} />
            </button>
          </div>
        )}
        <ComposerPrimitive.Input
          rows={1}
          autoFocus
          placeholder="Message Relay"
          aria-label="Message Relay"
          className="chat-input"
        />
        <div className="composer-controls">
          <input
            ref={fileInput}
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            tabIndex={-1}
            aria-label="Attach CSV"
            onChange={(e) => {
              void attach(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            className="icon-button"
            aria-label="Attach CSV file"
            title="Attach CSV"
            disabled={running}
            onClick={() => fileInput.current?.click()}
          >
            <Plus size={21} />
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={options.agentMode}
            aria-label="Agent mode"
            className={`agent-toggle ${options.agentMode ? "active" : ""}`}
            disabled={running}
            onClick={() => setOptions((o) => ({ ...o, agentMode: !o.agentMode, override: null }))}
          >
            <span className="toggle-track">
              <span />
            </span>
            Agent
          </button>
          {options.agentMode && (
            <select
              aria-label="Routing mode"
              className="mode-select"
              value={options.preference}
              disabled={running}
              onChange={(e) => {
                const pref = PREFERENCES.find((p) => p === e.target.value);
                if (pref) setOptions((o) => ({ ...o, preference: pref }));
              }}
            >
              {PREFERENCES.map((p) => (
                <option key={p} value={p}>
                  {titleCase(p)}
                </option>
              ))}
            </select>
          )}
          {running ? (
            <StopButton />
          ) : (
            <ComposerPrimitive.Send className="send-button ml-auto" aria-label="Send message">
              <ArrowUp size={20} />
            </ComposerPrimitive.Send>
          )}
        </div>
      </ComposerPrimitive.Root>
    </div>
  );
}

function ReplyActions({ meta }: { meta: ChatMeta }) {
  const { setOptions, openArtifact, saveVerdict } = useChat();
  const aui = useAui();
  const [marked, setMarked] = useState(meta.run?.marked ?? null);
  const [marking, setMarking] = useState(false);
  const rerun = (agent?: Agent, model?: string) => {
    openArtifact(null);
    // Rerunning with a different agent or model is a bad verdict on the first run, even unclicked.
    // The backend marks its memory record; this mirrors the verdict to the saved run, when saving is on.
    const run = meta.run;
    const changed =
      !!run &&
      ((agent !== undefined && agent !== run.agent) || (model !== undefined && model !== run.model));
    if (run && changed && run.result?.appended && marked === null) {
      setMarked(false);
      saveVerdict?.(run.id, false).catch((e) => toast.error(errorText(e)));
      toast.info("Marked the earlier reply bad. Rerunning with a different choice counted as your verdict.");
    }
    setOptions((o) => ({
      ...o,
      agentMode: !!meta.agentMode,
      preference: meta.preference ?? o.preference,
      csv: meta.run ? null : o.csv,
      override: { agent, model, rerun_of: run?.id },
    }));
    // Let the transport's body callback observe the new rerun selection.
    setTimeout(() => {
      aui.message.reload();
    }, 0);
  };
  const mark = async (passed: boolean) => {
    if (!meta.run) return;
    setMarking(true);
    try {
      await api(`runs/${meta.run.id}/mark`, { passed });
      await saveVerdict?.(meta.run.id, passed).catch((e) => toast.error(errorText(e)));
      setMarked(passed);
      toast.success(passed ? "Marked as passed" : "Marked as failed");
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setMarking(false);
    }
  };
  return (
    <div className="reply-actions">
      <ActionBarPrimitive.Root className="contents">
        <ActionBarPrimitive.Copy className="icon-button" aria-label="Copy reply">
          <Copy size={15} />
        </ActionBarPrimitive.Copy>
      </ActionBarPrimitive.Root>
      {meta.run?.result?.appended && (
        <>
          <button
            className="icon-button"
            aria-label="Mark passed"
            aria-pressed={marked === true}
            disabled={marking}
            onClick={() => void mark(true)}
          >
            <ThumbsUp size={15} />
          </button>
          <button
            className="icon-button"
            aria-label="Mark failed"
            aria-pressed={marked === false}
            disabled={marking}
            onClick={() => void mark(false)}
          >
            <ThumbsDown size={15} />
          </button>
        </>
      )}
      <button className="icon-button" aria-label="Rerun reply" onClick={() => rerun()}>
        <RotateCcw size={15} />
      </button>
      <RoutingInfo meta={meta} rerun={rerun} />
    </div>
  );
}
function RoutingInfo({
  meta,
  rerun,
}: {
  meta: ChatMeta;
  rerun: (agent?: Agent, model?: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = meta.route?.decisions[meta.preference ?? "balanced"];
  const [agent, setAgent] = useState<Agent>(meta.run?.agent ?? selected?.agent ?? "code");
  const [model, setModel] = useState(
    meta.run?.model ?? meta.answer?.model ?? selected?.model ?? "",
  );
  const [past, setPast] = useState<Run[]>([]);
  useEffect(() => {
    if (open) api<Run[]>("runs").then(setPast, () => {});
  }, [open]);
  const usage = meta.run?.result ?? meta.answer;
  const router = meta.routing?.router ?? null;
  const picked = meta.routing ? (MODEL_NAME[meta.routing.model] ?? meta.routing.model) : "";
  const reason = router ? routerReason(router, picked) : null;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="icon-button" aria-label="Reply information">
          <Info size={16} />
        </button>
      </DialogTrigger>
      <DialogContent className="routing-dialog">
        <DialogTitle>Reply information</DialogTitle>
        <DialogDescription>How this reply was routed and what it used.</DialogDescription>
        <div className="info-summary">
          <span>{MODEL_NAME[meta.run?.model ?? meta.answer?.model ?? ""] ?? "Router"}</span>
          <span>
            {usage
              ? `${money(usage.cost_usd)} · ${seconds(usage.wall_s)}`
              : "No usage recorded"}
          </span>
        </div>
        {meta.route && (
          <>
            <section>
              <h3>Agent vote</h3>
              <div className="vote-list">
                {meta.route.agents.map((v) => (
                  <div key={v.agent}>
                    <span>{AGENT_LABEL[v.agent]}</span>
                    <span>{pct(v.share)}</span>
                  </div>
                ))}
              </div>
              {selected?.runner_up.agent && (
                <p className="info-muted">
                  Agent runner-up: {AGENT_LABEL[selected.runner_up.agent.agent]} ·{" "}
                  {pct(selected.runner_up.agent.share)}
                </p>
              )}
              {selected?.runner_up.model && (
                <p className="info-muted">
                  Model runner-up:{" "}
                  {MODEL_NAME[selected.runner_up.model.model] ?? selected.runner_up.model.model}
                </p>
              )}
            </section>
            <section>
              <h3>Mode picks</h3>
              <div className="mode-picks">
                {PREFERENCES.map((p) => (
                  <div key={p}>
                    <span>{titleCase(p)}</span>
                    <strong>{MODEL_NAME[meta.route?.decisions[p].model ?? ""]}</strong>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h3>Model estimates</h3>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Model</th>
                      <th>Pass</th>
                      <th>Cost</th>
                      <th>Time</th>
                      <th>Past runs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected?.estimates.map((e) => (
                      <tr key={e.model}>
                        <td>{MODEL_NAME[e.model]}</td>
                        <td>{pct(e.p_pass)}</td>
                        <td>{money(e.cost_usd)}</td>
                        <td>{e.wall_s.toFixed(1)} s</td>
                        <td>{e.runs_seen}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="info-muted">{selected?.reasoning}</p>
            </section>
          </>
        )}
        {meta.routing && (
          <section>
            <h3>Model routing</h3>
            <p>{picked}</p>
            {router && (
              <>
                <p className="info-muted">
                  Pick probability {pct(router.confidence)} · Router {router.routing_ms.toFixed(0)} ms
                </p>
                {reason && <p className="info-muted">{reason}</p>}
                <p className="info-muted">
                  Measured: {pct(ROUTER_QUALITY.pass)} pass on its {ROUTER_QUALITY.testN}-task test split,
                  confidence ECE {ROUTER_QUALITY.ece.toFixed(3)}
                </p>
                {Object.entries(router.probabilities).map(([key, value]) => (
                  <p className="info-muted" key={key}>
                    {ROUTER_MODEL_NAME[key] ?? key}: {pct(value)}
                  </p>
                ))}
              </>
            )}
            {meta.routing.routerError && (
              <p className="info-muted">The router was unavailable. Used the fallback model.</p>
            )}
          </section>
        )}
        {meta.run && (
          <section>
            <h3>Past runs</h3>
            {past
              .filter((r) => r.text === meta.run?.text)
              .map((r) => (
                <p className="info-muted" key={r.id}>
                  {AGENT_LABEL[r.agent]} · {MODEL_NAME[r.model]} · {r.status} ·{" "}
                  {r.result ? money(r.result.cost_usd) : "Running"}
                </p>
              ))}
          </section>
        )}
        <section>
          <h3>Try another selection</h3>
          <div className="rerun-controls">
            {meta.agentMode && (
              <label>
                Change agent
                <select
                  aria-label="Change agent"
                  value={agent}
                  onChange={(e) => {
                    const a = AGENTS.find((a) => a === e.target.value);
                    if (a) setAgent(a);
                  }}
                >
                  {AGENTS.map((a) => (
                    <option key={a} value={a}>
                      {AGENT_LABEL[a]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label>
              Change model
              <select
                aria-label="Change model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                <option value="">Router choice</option>
                {Object.entries(MODEL_NAME).map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <Button
            onClick={() => {
              setOpen(false);
              rerun(meta.agentMode ? agent : undefined, model || undefined);
            }}
          >
            Rerun reply
          </Button>
        </section>
      </DialogContent>
    </Dialog>
  );
}

function RecordedLibrary({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [index, setIndex] = useState<Recorded[]>([]);
  const [loading, setLoading] = useState<Agent | null>(null);
  const { openArtifact } = useChat();
  useEffect(() => {
    if (open) api<Recorded[]>("recorded").then(setIndex, (e) => toast.error(errorText(e)));
  }, [open]);
  const show = async (agent: Agent) => {
    const row =
      index.find((r) => r.agent === agent && r.passed && r.model.startsWith("deepseek/")) ??
      index.find((r) => r.agent === agent && r.passed);
    if (!row) return;
    setLoading(agent);
    const path = `recorded/${row.model.split("/").pop()}/${agent}/${row.task_id}`;
    try {
      const artifact = await api<Artifact>(path);
      openArtifact({
        artifact,
        title: artifactTitle(artifact),
        docxHref: `/api/py/${path}/docx`,
        status: "passed",
      });
      onOpenChange(false);
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setLoading(null);
    }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Recorded artifacts</DialogTitle>
        <DialogDescription>
          Explore finished work. Opening a preview makes no paid calls.
        </DialogDescription>
        <div className="recorded-list">
          {AGENTS.map((a) => (
            <button disabled={!index.length || !!loading} key={a} onClick={() => void show(a)}>
              <FileText size={18} />
              <span>{AGENT_LABEL[a]}</span>
              {loading === a ? (
                <span className="shimmer">Opening</span>
              ) : (
                <ChevronRight size={16} />
              )}
            </button>
          ))}
        </div>
        {!index.length && <ArtifactSkeleton />}
      </DialogContent>
    </Dialog>
  );
}

/** The signed-in footer, with no Clerk session behind it: the fixture has no account. */
function FixtureFooter() {
  return (
    <div className="sidebar-account">
      <div className="sidebar-footer">
        <span className="fixture-avatar">S</span>
        <div className="account-text">
          <span>Shahid</span>
          <p>shahid@example.com</p>
        </div>
      </div>
      <button className="nav-button" type="button">
        <LogOut size={17} />
        Sign out
      </button>
    </div>
  );
}

/**
 * The live shell with a seeded conversation, for `/design/live`. It mounts the same `ChatShell` the
 * app runs, so the shell, the artifact window, and the card can be checked without signing in. The
 * only differences are that nothing is fetched, nothing is saved, and the run is a fixture.
 */
export function LiveShell({
  messages,
  artifact,
}: {
  messages: readonly ThreadMessageLike[];
  artifact: ArtifactSelection | null;
}) {
  const [selected, setSelected] = useState<ArtifactSelection | null>(artifact);
  const options = useMemo(() => initial, []);
  const runtime = useLocalRuntime(
    {
      async *run() {
        yield { content: [] };
      },
    },
    { initialMessages: messages },
  );
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ChatContext.Provider
        value={{ options, setOptions: () => {}, openArtifact: setSelected, liveRun: null, setLiveRun: () => {} }}
      >
        <ChatShell artifact={selected} fixture footer={<FixtureFooter />} />
      </ChatContext.Provider>
    </AssistantRuntimeProvider>
  );
}
