import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/agent/whatsapp")({
  server: {
    handlers: {
      POST: async () => Response.json({ ok: false, error: "use_evolution", webhook: "/api/agent/webhook" }, { status: 410 }),
    },
  },
});
