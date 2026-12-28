import { createFileRoute } from "@tanstack/react-router";
import { ReturnsPage } from "../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/volta")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Volta · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReturnsPage />;
}
