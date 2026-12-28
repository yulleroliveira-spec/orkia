import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/meu")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Meu salão · BeautyOS" }] }),
});

function RouteComponent() {
  return <AccountPage />;
}
