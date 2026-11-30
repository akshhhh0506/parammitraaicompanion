import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Heart,
  Compass,
  ListChecks,
  BookOpen,
  ArrowUpRight,
  Mic,
  ArrowUp,
  Leaf,
  ChevronRight,
  Smile,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputFooter,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { useCompanion } from "@/components/companion/companion-context";
import { Mascot } from "@/components/companion/mascot";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Param Mitra — A friend for your everyday" },
      {
        name: "description",
        content:
          "Make yourself at home with Param Mitra, your warm AI companion for conversation, learning, guidance, and everyday support.",
      },
      { property: "og:title", content: "Param Mitra — A friend for your everyday" },
      {
        property: "og:description",
        content:
          "Talk naturally in English or Hindi with a companion that listens without judgment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});
const suggestions = [
  {
    mode: "Companion",
    icon: Heart,
    title: "A little heart-to-heart",
    description: "Let it out. I’m listening.",
    prompt: "I would like someone to talk to about how I am feeling.",
    className: "companion",
  },
  {
    mode: "Guide",
    icon: Compass,
    title: "Find your next step",
    description: "Think it through, together.",
    prompt: "Help me think through an important decision.",
    className: "guide",
  },
  {
    mode: "Assistant",
    icon: ListChecks,
    title: "Make room in your day",
    description: "A little less on your mind.",
    prompt: "Help me organize a busy day into a manageable plan.",
    className: "assistant",
  },
  {
    mode: "Researcher",
    icon: BookOpen,
    title: "Follow your curiosity",
    description: "Let’s learn something new.",
    prompt: "I want to learn something new. Help me explore a topic.",
    className: "researcher",
  },
];
function Home() {
  const { preferences, setSetupOpen, setPendingPrompt } = useCompanion();
  const navigate = useNavigate();
  const [draft, setDraft] = useState("");
  const [mood, setMood] = useState("");
  const talk = (prompt: string) => {
    setPendingPrompt(prompt);
    void navigate({ to: "/chat/$chatId", params: { chatId: "ongoing" } });
  };
  const hindi = preferences.language === "Hindi";
  return (
    <div className="home-content">
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Leaf size={13} className="text-primary" />A fresh moment, just for you
        </span>
        <Button
          variant="link"
          size="sm"
          className="h-6 px-0 text-[11px]"
          onClick={() => setSetupOpen(true)}
        >
          Make it yours
          <ChevronRight className="size-3" />
        </Button>
      </div>
      <section className="home-welcome">
        <h1>
          {hindi
            ? `नमस्ते${preferences.name ? `, ${preferences.name}` : ""}। मैं यहीं हूँ।`
            : `Hey${preferences.name ? `, ${preferences.name}` : ", you"}. I’m glad you’re here.`}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {hindi
            ? "जो मन में है, कहिए। हम साथ मिलकर सोचेंगे।"
            : "Whatever’s on your mind, you don’t have to carry it alone."}
        </p>
        <Mascot />
        <div className="voice-start">
          <div className="mic-halo">
            <Button variant="microphone" size="microphone" asChild>
              <Link to="/voice" aria-label="Start voice conversation">
                <Mic strokeWidth={1.7} />
              </Link>
            </Button>
          </div>
          <div>
            <p className="text-sm font-medium">
              {hindi ? "आइए, बात करें" : "Let’s talk, I’m here"}
            </p>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              {hindi ? "अपनी बात, अपने शब्दों में" : "Your thoughts. Your words. Your own pace."}
            </p>
          </div>
        </div>
      </section>
      <div className="home-composer">
        <PromptInput
          onSubmit={({ text }) => {
            if (text.trim()) talk(text);
          }}
        >
          <PromptInputTextarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={hindi ? "या यहाँ लिखिए…" : "Or type what’s on your mind…"}
            aria-label="Message Mitra"
            className="px-4 text-sm"
          />
          <PromptInputFooter className="justify-between pb-2">
            <span className="pl-1 text-[10px] text-muted-foreground">
              A safe space to be yourself
            </span>
            <PromptInputSubmit disabled={!draft.trim()}>
              <ArrowUp />
            </PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
      </div>
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">A little company for every part of your day</h2>
          <span className="hidden text-[10px] text-muted-foreground sm:block">
            Where shall we start?
          </span>
        </div>
        <div className="suggestions">
          {suggestions.map((s) => (
            <Button
              key={s.mode}
              variant="ghost"
              className={`suggestion-card ${s.className}`}
              onClick={() => talk(s.prompt)}
            >
              <div className="flex w-full items-center justify-between">
                <s.icon size={19} strokeWidth={1.6} />
                <ArrowUpRight className="size-3 opacity-50" />
              </div>
              <div>
                <span className="block text-[10px] text-muted-foreground">
                  YOUR {s.mode.toUpperCase()}
                </span>
                <span className="mt-2 block text-sm font-semibold">{s.title}</span>
                <span className="mt-1.5 block text-[11px] font-normal text-muted-foreground">
                  {s.description}
                </span>
              </div>
            </Button>
          ))}
        </div>
      </section>
      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div className="flex items-center gap-2.5">
          <Smile size={19} className="text-primary" />
          <div>
            <h2 className="text-xs font-medium">How’s your heart today?</h2>
            <p className="mt-1 text-[10px] text-muted-foreground">Every feeling is welcome here.</p>
          </div>
        </div>
        <div className="flex gap-2">
          {[
            { icon: "😔", label: "Low" },
            { icon: "😕", label: "Unsure" },
            { icon: "😐", label: "Okay" },
            { icon: "🙂", label: "Good" },
            { icon: "😊", label: "Great" },
          ].map((m) => (
            <Button
              key={m.label}
              variant={mood === m.label ? "selected" : "ghost"}
              className="mood-choice"
              aria-label={`Feeling ${m.label.toLowerCase()}`}
              aria-pressed={mood === m.label}
              title={m.label}
              onClick={() => {
                setMood(m.label);
                talk(`I'm feeling ${m.label.toLowerCase()} today. Can we talk?`);
              }}
            >
              {m.icon}
            </Button>
          ))}
        </div>
      </section>
      <div className="quote-band border-t-0 pt-0">
        <p>“You don’t have to have it all figured out to take the next little step.”</p>
        <span className="mt-2 inline-block text-[10px] text-muted-foreground">
          One moment at a time. Together.
        </span>
      </div>
      <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
        <ShieldCheck size={12} />
        No judgment. No pressure. Just a little company.
      </div>
    </div>
  );
}
