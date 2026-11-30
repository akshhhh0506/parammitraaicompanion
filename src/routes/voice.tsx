import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
  MessageCircle,
  Play,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { useCompanion } from "@/components/companion/companion-context";
import { Mascot } from "@/components/companion/mascot";
export const Route = createFileRoute("/voice")({
  head: () => ({
    meta: [
      { title: "Talk to Mitra — Param Mitra" },
      {
        name: "description",
        content:
          "Start a natural voice conversation with Param Mitra in English or Hindi, with live captions and a friendly companion.",
      },
      { property: "og:title", content: "Talk to Mitra — Param Mitra" },
      {
        property: "og:description",
        content: "A moment to speak freely and feel heard by your AI companion.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VoicePage,
});
type Caption = { role: "user" | "assistant"; text: string; start: number; end: number };
function VoicePage() {
  const { preferences, updateChat, chats } = useCompanion();
  const [consent, setConsent] = useState(false);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [outputMuted, setOutputMuted] = useState(false);
  const [seconds, setSeconds] = useState<number | null>(null);
  const [thinking, setThinking] = useState(false);
  const onEvent = (e: LiveEvent) => {
    if (
      e.type === "session.input_transcript.delta" ||
      e.type === "session.output_transcript.delta"
    ) {
      const delta = e["delta"];
      if (typeof delta !== "string") return;
      const role = e.type === "session.input_transcript.delta" ? "user" : "assistant";
      const start = typeof e["start_ms"] === "number" ? e["start_ms"] : 0;
      const end = typeof e["end_ms"] === "number" ? e["end_ms"] : start;
      setCaptions((old) => [...old, { role, text: delta, start, end }]);
      setThinking(false);
    }
    if (e.type === "app.delegation.pending") setThinking(true);
    if (e.type === "session.usage.updated" || e.type === "session.closed") {
      const s = e.usage?.seconds;
      if (typeof s === "number" && Number.isFinite(s)) setSeconds(Math.max(15, s));
    }
  };
  const call = useLiveVoice({ preferences, onEvent });
  const active = call.status === "connecting" || call.status === "connected";
  const rows: Caption[] = [];
  for (const fragment of [...captions].sort((a, b) => a.start - b.start)) {
    const last = rows.at(-1);
    if (last && last.role === fragment.role && fragment.start <= last.end + 1800) {
      last.text += fragment.text;
      last.end = Math.max(last.end, fragment.end);
    } else rows.push({ ...fragment });
  }
  const endCall = () => {
    call.stop();
    const history = chats.find((c) => c.id === "ongoing")?.messages ?? [];
    updateChat("ongoing", [
      ...history,
      ...rows
        .filter((r) => r.text.trim())
        .map((r) => ({
          id: crypto.randomUUID(),
          role: r.role,
          parts: [{ type: "text" as const, text: r.text }],
        })),
    ]);
  };
  return (
    <section className="mx-auto max-w-3xl px-6 pb-8">
      <div className="call-stage">
        <p className="text-xs text-primary">
          {preferences.language === "Hindi"
            ? "आपकी बात, आपके शब्दों में"
            : "YOUR VOICE. YOUR OWN PACE."}
        </p>
        <Mascot
          speaking={call.status === "connected" && rows.at(-1)?.role === "assistant"}
          decoration={false}
        />
        <h1 className="font-display text-3xl">
          {call.status === "connected"
            ? thinking
              ? "Thinking it through with you…"
              : "I’m listening."
            : call.status === "connecting"
              ? "Getting comfortable…"
              : "A moment, just for us."}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {call.status === "connected"
            ? "Take your time. You can interrupt whenever you need."
            : "No perfect words needed. Start wherever you are."}
        </p>
        <audio
          ref={call.audioRef}
          controls
          className={call.status === "connected" ? "mx-auto mt-5 h-9 max-w-full" : "hidden"}
        />
        {!active && call.status !== "stopping" && (
          <div className="mx-auto mt-6 max-w-sm">
            <label className="mb-5 flex items-start gap-2 text-left text-xs leading-relaxed text-muted-foreground">
              <Checkbox
                checked={consent}
                onCheckedChange={(v) => setConsent(v === true)}
                className="mt-0.5"
              />
              I agree to use my microphone and have my voice processed by AI for this conversation.
              Audio is not saved by this app.
            </label>
            <Button
              size="lg"
              className="rounded-full"
              disabled={!consent}
              onClick={() => {
                setCaptions([]);
                setSeconds(null);
                call.start();
              }}
            >
              <Mic />
              {call.status === "closed" ? "Talk again" : "Start talking"}
            </Button>
          </div>
        )}
        {active && (
          <div className="mt-7 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              size="icon"
              aria-label={call.muted ? "Unmute microphone" : "Mute microphone"}
              title={call.muted ? "Unmute microphone" : "Mute microphone"}
              onClick={() => call.setMuted(!call.muted)}
            >
              {call.muted ? <MicOff /> : <Mic />}
            </Button>
            <Button variant="destructive" size="lg" className="rounded-full" onClick={endCall}>
              <PhoneOff />
              End conversation
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={outputMuted ? "Unmute speaker" : "Mute speaker"}
              title={outputMuted ? "Unmute speaker" : "Mute speaker"}
              onClick={() => {
                setOutputMuted(!outputMuted);
                if (call.audioRef.current) call.audioRef.current.muted = !outputMuted;
              }}
            >
              {outputMuted ? <VolumeX /> : <Volume2 />}
            </Button>
          </div>
        )}
        {call.status === "stopping" && (
          <p className="mt-5 text-xs text-muted-foreground">
            Conversation ended. Closing the connection…
          </p>
        )}
        {call.playbackBlocked && (
          <Button className="mt-5" onClick={call.resumePlayback}>
            <Play />
            Play Mitra’s voice
          </Button>
        )}
        {call.error && (
          <div role="alert" className="mx-auto mt-5 max-w-md text-sm text-destructive">
            <p>{call.error}</p>
            <p className="mt-2 text-xs">
              You can type instead, or start a new conversation once this one closes.
            </p>
          </div>
        )}
        <Button variant="link" className="mt-5" asChild>
          <Link to="/chat/$chatId" params={{ chatId: "ongoing" }} onClick={endCall}>
            <MessageCircle />
            Prefer a quiet conversation? Type instead.
          </Link>
        </Button>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
          <ShieldCheck size={12} />
          Your AI companion · English & हिन्दी
          {seconds !== null && ` · ${Math.round(seconds)} confirmed billable voice seconds`}
        </p>
      </div>
      {rows.length > 0 && (
        <div className="border-t pt-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xs font-medium">Our conversation</h2>
            <span className="text-[10px] text-muted-foreground">Live captions</span>
          </div>
          <div className="max-h-64 space-y-4 overflow-y-auto">
            {rows.map((r, i) => (
              <div key={`${r.role}-${r.start}-${i}`} className="text-sm leading-relaxed">
                <span className="mb-1 block text-[10px] text-muted-foreground">
                  {r.role === "user" ? preferences.name || "You" : "Mitra"}
                </span>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      <p className="mt-6 text-center text-[10px] leading-relaxed text-muted-foreground">
        Captions may contain recognition errors. Sign-language translation and speech-synchronized
        facial animation are not available in this pilot.
      </p>
    </section>
  );
}
