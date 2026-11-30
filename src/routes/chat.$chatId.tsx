import { createFileRoute } from "@tanstack/react-router";
import { ChatView } from "@/components/companion/chat-view";
export const Route = createFileRoute("/chat/$chatId")({
  head: () => ({
    meta: [
      { title: "A conversation with Mitra — Param Mitra" },
      {
        name: "description",
        content: "Share what is on your mind with your personal AI companion in English or Hindi.",
      },
      { property: "og:title", content: "A conversation with Mitra — Param Mitra" },
      { property: "og:description", content: "A friendly space to think, talk, and feel heard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});
function ChatPage() {
  const { chatId } = Route.useParams();
  return <ChatView key={chatId} chatId={chatId} />;
}
