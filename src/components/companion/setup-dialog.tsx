import { useState } from "react";
import {
  Check,
  ChevronLeft,
  ArrowRight,
  Play,
  Heart,
  Compass,
  ListChecks,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useCompanion } from "./companion-context";
import { modes, preferencesSchema, type Preferences } from "@/lib/companion";
import mascot from "@/assets/saathi-mascot.png";
const icons = [Heart, Compass, ListChecks, BookOpen];
export function SetupDialog() {
  const { setupOpen, setSetupOpen, preferences, setPreferences } = useCompanion();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(preferences);
  const [previewError, setPreviewError] = useState("");
  const patch = (p: Partial<Preferences>) => setDraft((old) => ({ ...old, ...p }));
  const finish = () => {
    setPreferences(preferencesSchema.parse(draft));
    setSetupOpen(false);
    setStep(0);
  };
  const preview = () => {
    if (!("speechSynthesis" in window)) {
      setPreviewError("Voice preview is unavailable in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const text =
      draft.language === "Hindi"
        ? "नमस्ते, मैं परम मित्र हूँ। आज आप कैसा महसूस कर रहे हैं?"
        : "Hi, I’m Param Mitra. I’m happy you’re here. How are you feeling today?";
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = draft.language === "Hindi" ? "hi-IN" : "en-IN";
    speech.rate = draft.speed;
    speech.onend = () => setPreviewError("");
    speech.onerror = () => setPreviewError("Your browser could not play the preview.");
    window.speechSynthesis.speak(speech);
  };
  return (
    <Dialog
      open={setupOpen}
      onOpenChange={(open) => {
        setSetupOpen(open);
        if (open) {
          setDraft(preferences);
          setStep(0);
        } else window.speechSynthesis?.cancel();
      }}
    >
      <DialogContent className="max-w-lg max-h-[90svh] overflow-y-auto rounded-2xl p-7">
        <DialogHeader>
          <p className="mb-2 text-xs font-medium text-primary">
            A LITTLE MORE YOU · {step + 1} OF 3
          </p>
          <DialogTitle className="font-display text-2xl font-medium">
            {["Let’s get to know you", "What brings you here?", "Meet your kind of company"][step]}
          </DialogTitle>
          <DialogDescription>
            {
              [
                "Start with what feels comfortable.",
                "Choose one, a few, or all four.",
                "A familiar face and a voice that feels right.",
              ][step]
            }
          </DialogDescription>
        </DialogHeader>
        {step === 0 && (
          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="preferred-name">What should I call you?</Label>
              <Input
                id="preferred-name"
                placeholder="Your preferred name"
                maxLength={40}
                value={draft.name}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Our conversation language</Label>
              <Select
                value={draft.language}
                onValueChange={(v) => patch({ language: v === "Hindi" ? "Hindi" : "English" })}
              >
                <SelectTrigger aria-label="Conversation language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Hindi">हिन्दी · Hindi</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="text-xs text-muted-foreground">
              You’re talking with AI, not a mental health professional. Conversations are temporary
              and disappear when you refresh.
            </p>
          </div>
        )}
        {step === 1 && (
          <div className="grid grid-cols-2 gap-3 py-4">
            {modes.map((mode, i) => {
              const Icon = icons[i] ?? Heart;
              const selected = draft.modes.includes(mode);
              return (
                <Button
                  key={mode}
                  variant={selected ? "selected" : "outline"}
                  aria-pressed={selected}
                  className="preference-choice gap-3"
                  onClick={() =>
                    patch({
                      modes: selected
                        ? draft.modes.length > 1
                          ? draft.modes.filter((m) => m !== mode)
                          : draft.modes
                        : [...draft.modes, mode],
                    })
                  }
                >
                  <Icon className="size-6" />
                  <span>{mode}</span>
                  {selected && <Check className="size-3" />}
                </Button>
              );
            })}
          </div>
        )}
        {step === 2 && (
          <div className="space-y-5 py-2">
            <div className="grid grid-cols-3 gap-3">
              {(["Mint", "Berry", "Sunny"] as const).map((avatar) => (
                <Button
                  key={avatar}
                  variant={draft.avatar === avatar ? "selected" : "outline"}
                  className="preference-choice min-h-0"
                  aria-pressed={draft.avatar === avatar}
                  onClick={() => patch({ avatar })}
                >
                  <img
                    src={mascot}
                    width={1024}
                    height={1024}
                    alt={`${avatar} companion`}
                    className={`h-20 w-20 object-contain avatar-${avatar.toLowerCase()}`}
                    loading="lazy"
                  />
                  <span>{avatar}</span>
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Voice</Label>
                <Select
                  value={draft.voice}
                  onValueChange={(v) =>
                    patch({ voice: v === "cedar" ? "cedar" : v === "coral" ? "coral" : "marin" })
                  }
                >
                  <SelectTrigger aria-label="Voice">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="marin">Marin · Warm</SelectItem>
                    <SelectItem value="cedar">Cedar · Grounded</SelectItem>
                    <SelectItem value="coral">Coral · Bright</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Personality</Label>
                <Select
                  value={draft.style}
                  onValueChange={(v) =>
                    patch({
                      style: v === "Lively" ? "Lively" : v === "Balanced" ? "Balanced" : "Gentle",
                    })
                  }
                >
                  <SelectTrigger aria-label="Personality">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Gentle", "Balanced", "Lively"].map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-3">
              <Label>Speaking pace · {draft.speed}×</Label>
              <Slider
                aria-label="Speaking pace"
                min={0.75}
                max={1.25}
                step={0.05}
                value={[draft.speed]}
                onValueChange={(v) => patch({ speed: v[0] ?? 1 })}
              />
            </div>
            <Button variant="outline" onClick={preview}>
              <Play />
              Preview greeting
            </Button>
            <p className="text-xs text-muted-foreground">
              Preview uses your browser’s voice. Live calls use your chosen AI voice; pace is a
              preference, not an exact playback rate.
            </p>
            {previewError && (
              <p role="alert" className="text-xs text-destructive">
                {previewError}
              </p>
            )}
          </div>
        )}
        <div className="flex items-center justify-between border-t pt-5">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            <ChevronLeft />
            Back
          </Button>
          <Button onClick={() => (step < 2 ? setStep((s) => s + 1) : finish())}>
            {step === 2 ? "Make yourself at home" : "Continue"}
            <ArrowRight />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
