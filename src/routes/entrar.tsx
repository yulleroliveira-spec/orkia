import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "../components/beautyos/misc";

export const Route = createFileRoute("/entrar")({
  validateSearch: (search: Record<string, unknown>): { modo?: string | undefined } => ({ modo: typeof search["modo"] === "string" ? search["modo"] : undefined }),
  component: RouteComponent,
  head: () => orkiaHead("Entrar · Orkia"),
});

function RouteComponent() {
  const { modo } = Route.useSearch();
  return <AuthPage mode={modo === "cadastro" ? "signup" : "login"} />;
}
