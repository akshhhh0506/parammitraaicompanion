import { useEffect, useRef, useState } from "react";
import type { UIMessage, ChatStatus } from "ai";
import { Volume2, VolumeX, RotateCcw, Copy, Mic, ArrowUp, Trash2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
  MessageActions,
  MessageAction,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { useCompanion } from "./companion-context";
import { Mascot } from "./mascot";
import mascot from "@/assets/saathi-mascot.png";
import { usePendingPrompt } from "@/hooks/use-pending-prompt";
function messageText(m: UIMessage) {
  return m.parts.flatMap((p) => (p.type === "text" ? [p.text] : [])).join("");
}
export function ChatView({ chatId }: { chatId: string }) {
  const { preferences, chats, updateChat, pendingPrompt, setPendingPrompt } = useCompanion();
  const [messages, setMessages] = useState<UIMessage[]>(
    () => chats.find((c) => c.id === chatId)?.messages ?? [],
  );
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [error, setError] = useState("");
  const [muted, setMuted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [draft, setDraft] = useState("");
  const abort = useRef<AbortController | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  const latest = useRef({ messages, preferences, muted });
  latest.current = { messages, preferences, muted };
  useEffect(() => {
    updateChat(chatId, messages);
  }, [chatId, messages, updateChat]);
  useEffect(() => {
    textarea.current?.focus();
    return () => {
      abort.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);
  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) {
      setError(
        "Audio playback is unavailable in this browser. Your text reply is still available.",
      );
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = latest.current.preferences.language === "Hindi" ? "hi-IN" : "en-IN";
    utterance.rate = latest.current.preferences.speed;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };
  const send = async (text: string, retry = false) => {
    if (!text.trim() || abort.current) return;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
    setError("");
    setDraft("");
    const history = retry
      ? latest.current.messages.slice(
          0,
          latest.current.messages.map((m) => m.role).lastIndexOf("user"),
        )
      : latest.current.messages;
    const user: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      parts: [{ type: "text", text }],
    };
    const assistant: UIMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      parts: [{ type: "text", text: "" }],
    };
    const base = [...history, user];
    setMessages(base);
    setStatus("submitted");
    textarea.current?.focus();
    const controller = new AbortController();
    abort.current = controller;
    let output = "";
    let completed = false;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: latest.current.preferences,
          messages: base
            .slice(-60)
            .map((m) => ({ role: m.role, content: messageText(m) }))
            .filter((m) => m.content),
        }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const body: unknown = await response.json();
        throw new Error(
          body && typeof body === "object" && "error" in body && typeof body.error === "string"
            ? body.error
            : "Mitra couldn’t reply. Please try again.",
        );
      }
      if (!response.body) throw new Error("The reply did not arrive. Please try again.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const event = (frame: string) => {
        const data = frame
          .split("\n")
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trimStart())
          .join("\n");
        if (!data || data === "[DONE]") return;
        const e: unknown = JSON.parse(data);
        if (!e || typeof e !== "object" || !("type" in e)) return;
        if (
          e.type === "response.output_text.delta" &&
          "delta" in e &&
          typeof e.delta === "string"
        ) {
          output += e.delta;
          setStatus("streaming");
          setMessages([...base, { ...assistant, parts: [{ type: "text", text: output }] }]);
        }
        if (e.type === "response.completed") completed = true;
        if (
          e.type === "error" ||
          e.type === "response.failed" ||
          e.type === "response.incomplete" ||
          e.type === "gateway.error"
        )
          throw new Error("The reply could not finish. Available text is kept below.");
      };
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        buffer += decoder.decode(chunk.value, { stream: true }).replace(/\r\n/g, "\n");
        let boundary;
        while ((boundary = buffer.indexOf("\n\n")) >= 0) {
          event(buffer.slice(0, boundary));
          buffer = buffer.slice(boundary + 2);
        }
      }
      if (buffer.trim()) event(buffer);
      if (!completed || !output.trim())
        throw new Error("The reply did not finish. Please try again.");
      setStatus("ready");
      if (!latest.current.muted) speak(output);
    } catch (e) {
      if (controller.signal.aborted) {
        setStatus("ready");
      } else {
        setError(e instanceof Error ? e.message : "Connection lost. Please try again.");
        setStatus("error");
        setDraft(text);
      }
    } finally {
      abort.current = null;
      textarea.current?.focus();
    }
  };
  usePendingPrompt(
    pendingPrompt,
    () => setPendingPrompt(""),
    (text) => {
      void send(text);
    },
  );
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  return (
    <section className="chat-layout">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={mascot}
            width={1024}
            height={1024}
            alt=""
            className="size-10 rounded-full bg-secondary object-contain"
          />
          <div>
            <h1 className="text-sm font-semibold">
              {chatId === "ongoing"
                ? "Our everyday conversation"
                : chats.find((c) => c.id === chatId)?.title || "A new conversation"}
            </h1>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {speaking ? "Mitra is speaking" : "Your AI companion · Temporary chat"}
            </p>
          </div>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={muted ? "Enable spoken replies" : "Mute spoken replies"}
            title={muted ? "Enable spoken replies" : "Mute spoken replies"}
            onClick={() => {
              setMuted(!muted);
              window.speechSynthesis?.cancel();
              setSpeaking(false);
            }}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Clear conversation"
            title="Clear conversation"
            disabled={status === "submitted" || status === "streaming"}
            onClick={() => {
              if (window.confirm("Clear this conversation?")) {
                setMessages([]);
                setError("");
                window.speechSynthesis?.cancel();
              }
            }}
          >
            <Trash2 />
          </Button>
        </div>
      </div>
      <Conversation>
        <ConversationContent>
          {messages.length === 0 && (
            <div className="py-8 text-center">
              <Mascot decoration={false} />
              <h2 className="font-display text-2xl">I’m here. What’s on your mind?</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                A big thought, a small worry, or just a hello.
              </p>
            </div>
          )}
          {messages.map((m) => (
            <Message key={m.id} from={m.role}>
              <MessageContent>
                {m.parts.map((p, i) =>
                  p.type === "text" ? <MessageResponse key={i}>{p.text}</MessageResponse> : null,
                )}
              </MessageContent>
              {m.role === "assistant" && messageText(m) && (
                <MessageActions>
                  <MessageAction tooltip="Replay reply" onClick={() => speak(messageText(m))}>
                    <Volume2 />
                  </MessageAction>
                  <MessageAction
                    tooltip="Copy reply"
                    onClick={() => void navigator.clipboard.writeText(messageText(m))}
                  >
                    <Copy />
                  </MessageAction>
                </MessageActions>
              )}
            </Message>
          ))}
          {status === "submitted" && <Shimmer>Mitra is thinking…</Shimmer>}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      {error && (
        <div
          role="alert"
          className="my-3 flex items-center justify-between gap-3 text-xs text-destructive"
        >
          <span>{error}</span>
          {lastUser && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => void send(messageText(lastUser), true)}
            >
              <RotateCcw />
              Retry
            </Button>
          )}
        </div>
      )}
      <PromptInput onSubmit={({ text }) => send(text)}>
        <PromptInputTextarea
          ref={textarea}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            preferences.language === "Hindi"
              ? "जो मन में है, कहिए…"
              : "Tell me what’s on your mind…"
          }
          aria-label="Message Mitra"
          maxLength={12000}
        />
        <PromptInputFooter className="justify-between">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/voice">
              <Mic />
              Talk instead
            </Link>
          </Button>
          <PromptInputSubmit
            status={status}
            onStop={() => abort.current?.abort()}
            disabled={!draft.trim() && status !== "streaming" && status !== "submitted"}
          >
            {status === "ready" || status === "error" ? <ArrowUp /> : undefined}
          </PromptInputSubmit>
        </PromptInputFooter>
      </PromptInput>
      <p className="mt-2 text-center text-[10px] text-muted-foreground">
        Replies can be imperfect. Typed replies use your browser’s spoken voice.
      </p>
    </section>
  );
}
