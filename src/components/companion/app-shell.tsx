import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Home,
  MessageCircle,
  SlidersHorizontal,
  Plus,
  Heart,
  ShieldCheck,
  ChevronDown,
  Trash2,
  Leaf,
  AudioLines,
  Menu,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useCompanion } from "./companion-context";
import { SetupDialog } from "./setup-dialog";
import mascot from "@/assets/saathi-mascot.png";
export function AppShell({ children }: { children: ReactNode }) {
  const { preferences, setPreferences, chats, createChat, deleteChat, setSetupOpen } =
    useCompanion();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const newChat = () => {
    const id = createChat();
    setMenuOpen(false);
    void navigate({ to: "/chat/$chatId", params: { chatId: id } });
  };
  const title =
    pathname === "/"
      ? "Your little corner"
      : pathname === "/voice"
        ? "A moment together"
        : "Our conversation";
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-semibold">
          <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-primary">
            <Leaf size={22} />
          </span>
          Param Mitra
        </Link>
        <p className="ml-12 mt-1 text-[11px] text-muted-foreground">A friend for your everyday.</p>
        <nav className="mt-10 flex flex-col gap-2">
          <Button variant={pathname === "/" ? "selected" : "nav"} className="h-11" asChild>
            <Link to="/">
              <Home />
              Home
            </Link>
          </Button>
          <Button
            variant={pathname.startsWith("/chat") ? "selected" : "nav"}
            className="h-11"
            asChild
          >
            <Link to="/chat/$chatId" params={{ chatId: "ongoing" }}>
              <MessageCircle />
              Conversations
            </Link>
          </Button>
          <Button variant={pathname === "/voice" ? "selected" : "nav"} className="h-11" asChild>
            <Link to="/voice">
              <AudioLines />
              Talk to Mitra
            </Link>
          </Button>
          <Button variant="nav" className="h-11" onClick={() => setSetupOpen(true)}>
            <SlidersHorizontal />
            Make it yours
          </Button>
        </nav>
        <div className="mt-9 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase text-muted-foreground">
            This visit
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="New conversation"
                onClick={newChat}
              >
                <Plus />
              </Button>
            </TooltipTrigger>
            <TooltipContent>New conversation</TooltipContent>
          </Tooltip>
        </div>
        <div className="mt-2 space-y-1 overflow-y-auto">
          {chats
            .filter((c) => c.messages.length > 0)
            .map((c) => (
              <div key={c.id} className="flex items-center">
                <Link
                  className="min-w-0 flex-1 truncate rounded-md px-2 py-2 text-xs text-muted-foreground hover:bg-accent"
                  to="/chat/$chatId"
                  params={{ chatId: c.id }}
                >
                  {c.title}
                </Link>
                {c.id !== "ongoing" && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${c.title}`}
                    onClick={() => {
                      deleteChat(c.id);
                      if (pathname.endsWith(c.id)) void navigate({ to: "/" });
                    }}
                  >
                    <Trash2 className="size-3" />
                  </Button>
                )}
              </div>
            ))}
        </div>
        <div className="mt-auto pt-8">
          <div className="mb-5 border-t pt-5">
            <div className="flex items-center gap-2 text-xs font-medium">
              <ShieldCheck size={15} className="text-primary" />
              Just here, just for now.
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Your chats aren’t saved after you refresh.
            </p>
          </div>
          <Button
            variant="nav"
            className="h-auto w-full gap-3 p-0"
            onClick={() => setSetupOpen(true)}
          >
            <img
              src={mascot}
              width={1024}
              height={1024}
              alt=""
              className="size-10 rounded-full bg-secondary object-contain"
            />
            <span className="flex flex-1 flex-col items-start">
              <span className="text-xs font-medium text-foreground">
                {preferences.name || "Make yourself at home"}
              </span>
              <span className="mt-1 text-[10px]">Your personal space</span>
            </span>
            <ChevronDown className="size-3" />
          </Button>
        </div>
      </aside>
      <main className="main-area">
        <header className="page-header">
          <div>
            <span className="hidden text-sm font-medium sm:block">{title}</span>
            <Link to="/" className="flex items-center gap-2 text-base font-semibold sm:hidden">
              <Leaf className="text-primary" />
              Param Mitra
            </Link>
          </div>
          <div className="flex items-center gap-1 sm:gap-4">
            <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
              <span className="size-1.5 rounded-full bg-primary" />
              Your AI companion
            </span>
            <Select
              value={preferences.language}
              onValueChange={(v) =>
                setPreferences({ ...preferences, language: v === "Hindi" ? "Hindi" : "English" })
              }
            >
              <SelectTrigger
                aria-label="Language"
                className="h-8 w-28 border-0 text-xs shadow-none"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Hindi">हिन्दी</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Personalize your companion"
              onClick={() => setSetupOpen(true)}
            >
              <SlidersHorizontal />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Open navigation"
              className="sm:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </Button>
          </div>
        </header>
        {children}
        <footer className="flex justify-center gap-1.5 px-4 pb-5 text-[10px] text-muted-foreground">
          <Heart size={12} />
          AI company, with a human touch. Not a substitute for professional care.
        </footer>
      </main>
      <SetupDialog />
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left">
          <SheetTitle>Param Mitra</SheetTitle>
          <SheetDescription>Your conversations this visit.</SheetDescription>
          <nav className="mt-8 flex flex-col gap-3">
            <Button variant="nav" asChild>
              <Link to="/" onClick={() => setMenuOpen(false)}>
                <Home />
                Home
              </Link>
            </Button>
            <Button variant="nav" asChild>
              <Link
                to="/chat/$chatId"
                params={{ chatId: "ongoing" }}
                onClick={() => setMenuOpen(false)}
              >
                <MessageCircle />
                Everyday conversation
              </Link>
            </Button>
            <Button variant="nav" onClick={newChat}>
              <Plus />
              New conversation
            </Button>
            {chats
              .filter((c) => c.id !== "ongoing")
              .map((c) => (
                <Link
                  key={c.id}
                  className="truncate p-2 text-sm text-muted-foreground"
                  to="/chat/$chatId"
                  params={{ chatId: c.id }}
                  onClick={() => setMenuOpen(false)}
                >
                  {c.title}
                </Link>
              ))}
          </nav>
          <p className="mt-8 text-xs text-muted-foreground">
            Temporary chats disappear after refresh.
          </p>
        </SheetContent>
      </Sheet>
    </div>
  );
}
