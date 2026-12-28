import { createFileRoute } from "@tanstack/react-router";
import { PackagesPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/pacotes/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Pacotes · BeautyOS" }] }),
});

function RouteComponent() {
  return <PackagesPage />;
}
