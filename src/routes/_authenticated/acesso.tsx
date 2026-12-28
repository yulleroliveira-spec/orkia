import { createFileRoute } from "@tanstack/react-router";
import { AccessPage } from "../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/acesso")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Acesso · BeautyOS" }] }),
});

function RouteComponent() {
  return <AccessPage />;
}
