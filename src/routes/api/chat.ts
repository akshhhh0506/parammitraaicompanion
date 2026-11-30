import { createFileRoute } from "@tanstack/react-router";
import { chatRequestSchema } from "@/lib/companion";
export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (request.headers.get("origin") !== new URL(request.url).origin)
          return Response.json({ error: "Conversation origin rejected." }, { status: 403 });
        if (Number(request.headers.get("content-length") ?? 0) > 400000)
          return Response.json({ error: "Conversation is too long." }, { status: 413 });
        try {
          const body = await request.text();
          if (body.length > 400000)
            return Response.json({ error: "Conversation is too long." }, { status: 413 });
          const parsed = chatRequestSchema.safeParse(JSON.parse(body));
          if (!parsed.success)
            return Response.json(
              { error: "Please check your message and try again." },
              { status: 400 },
            );
          const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
          const { companionInstructions } = await import("@/lib/companion");
          try {
            const stream = await streamResponse(
              {
                model: "openai/gpt-6-astra",
                input: parsed.data.messages,
                instructions: companionInstructions(parsed.data.preferences),
              },
              { signal: request.signal },
            );
            return stream.toResponse();
          } catch (error) {
            const message =
              error instanceof GatewayError && error.code === "payment_required"
                ? "AI credits are needed before we can continue."
                : "Mitra couldn’t reply this time. Your message is still here; please try again.";
            return Response.json({ error: message }, { status: 503 });
          }
        } catch {
          return Response.json({ error: "Please send a valid conversation." }, { status: 400 });
        }
      },
    },
  },
});
