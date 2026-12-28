import { createFileRoute } from "@tanstack/react-router";
import { webhookGet, webhookPost } from "@/lib/beautyos-webhook";

export const Route = createFileRoute("/api/public/agent/webhook")({
  server: { handlers: { GET: webhookGet, POST: ({ request }) => webhookPost(request) } },
});
