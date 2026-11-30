import { useEffect, useRef } from "react";

// Defer until the route is mounted: React's development effect replay must
// not start and then abort a paid request before the conversation is ready.
export function usePendingPrompt(
  prompt: string,
  consume: () => void,
  send: (text: string) => void,
) {
  const sent = useRef(false);
  const latest = useRef({ consume, send });
  latest.current = { consume, send };
  useEffect(() => {
    if (!prompt || sent.current) return;
    const timer = setTimeout(() => {
      if (sent.current) return;
      sent.current = true;
      latest.current.consume();
      latest.current.send(prompt);
    }, 0);
    return () => clearTimeout(timer);
  }, [prompt]);
}
