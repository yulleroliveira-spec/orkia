import { createFileRoute } from "@tanstack/react-router";
import { WaitlistPage } from "../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/espera")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "espera · BeautyOS" }] }),
});

function RouteComponent() {
  return <WaitlistPage />;
}
