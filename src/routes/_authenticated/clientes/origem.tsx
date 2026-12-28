import { createFileRoute } from "@tanstack/react-router";
import { ClientOriginPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/clientes/origem")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Origem · BeautyOS" }] }),
});

function RouteComponent() {
  return <ClientOriginPage />;
}
