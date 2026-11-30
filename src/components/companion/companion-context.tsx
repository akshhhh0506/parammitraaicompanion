import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { UIMessage } from "ai";
import { defaultPreferences, type Preferences } from "@/lib/companion";
export type Chat = { id: string; title: string; messages: UIMessage[] };
type CompanionContext = {
  preferences: Preferences;
  setPreferences: (p: Preferences) => void;
  chats: Chat[];
  createChat: () => string;
  updateChat: (id: string, messages: UIMessage[]) => void;
  deleteChat: (id: string) => void;
  setupOpen: boolean;
  setSetupOpen: (open: boolean) => void;
  pendingPrompt: string;
  setPendingPrompt: (text: string) => void;
};
const Context = createContext<CompanionContext | null>(null);
export function CompanionProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [chats, setChats] = useState<Chat[]>([
    { id: "ongoing", title: "Our everyday conversation", messages: [] },
  ]);
  const [setupOpen, setSetupOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState("");
  const createChat = () => {
    const id = crypto.randomUUID();
    setChats((old) => [...old, { id, title: "A new conversation", messages: [] }]);
    return id;
  };
  const updateChat = useCallback(
    (id: string, messages: UIMessage[]) =>
      setChats((old) => {
        const first = messages.find((m) => m.role === "user")?.parts.find((p) => p.type === "text");
        const title =
          id === "ongoing"
            ? "Our everyday conversation"
            : first?.type === "text"
              ? first.text.slice(0, 38)
              : "A new conversation";
        return old.some((c) => c.id === id)
          ? old.map((c) => (c.id === id ? { ...c, title, messages } : c))
          : [...old, { id, title, messages }];
      }),
    [],
  );
  return (
    <Context.Provider
      value={{
        preferences,
        setPreferences,
        chats,
        createChat,
        updateChat,
        deleteChat: (id) => setChats((old) => old.filter((c) => c.id !== id)),
        setupOpen,
        setSetupOpen,
        pendingPrompt,
        setPendingPrompt,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useCompanion() {
  const value = useContext(Context);
  if (!value) throw new Error("Companion provider is missing");
  return value;
}
