import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { CouponPage } from "../../components/beautyos/misc";

export const Route = createFileRoute("/cupom/$token")({
  component: RouteComponent,
  head: () => orkiaHead("Cupom · Orkia"),
});

function RouteComponent() {
  const { token } = Route.useParams();
  return <CouponPage token={token} />;
}
