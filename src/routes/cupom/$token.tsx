import { createFileRoute } from "@tanstack/react-router";
import { CouponPage } from "../../components/beautyos/misc";

export const Route = createFileRoute("/cupom/$token")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Cupom · BeautyOS" }] }),
});

function RouteComponent() {
  const { token } = Route.useParams();
  return <CouponPage token={token} />;
}
