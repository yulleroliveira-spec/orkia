import { createFileRoute } from "@tanstack/react-router";
import { RemindersPage } from "../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/lembretes")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "lembretes · BeautyOS" }] }),
});

function RouteComponent() {
  return <RemindersPage />;
}
