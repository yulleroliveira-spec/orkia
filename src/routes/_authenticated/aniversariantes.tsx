import { createFileRoute } from "@tanstack/react-router";
import { BirthdaysPage } from "../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/aniversariantes")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Aniversariantes · BeautyOS" }] }),
});

function RouteComponent() {
  return <BirthdaysPage />;
}
