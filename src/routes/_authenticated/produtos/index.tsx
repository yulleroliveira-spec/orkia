import { createFileRoute } from "@tanstack/react-router";
import { ProductsPage } from "../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/")({
  validateSearch: (search: Record<string, unknown>): { filtro?: string | undefined } => ({ filtro: typeof search["filtro"] === "string" ? search["filtro"] : undefined }),
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Produtos · BeautyOS" }] }),
});

function RouteComponent() {
  const { filtro } = Route.useSearch();
  return <ProductsPage onlyMinimum={filtro === "minimo"} />;
}
