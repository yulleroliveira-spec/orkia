import { Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Cake,
  CalendarDays,
  Circle,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  CreditCard,
  HandCoins,
  Home,
  KeyRound,
  Landmark,
  Menu,
  MessageSquare,
  Package,
  PackageOpen,
  Percent,
  ReceiptText,
  RotateCcw,
  Scissors,
  ScrollText,
  ShoppingBag,
  ShoppingCart,
  Truck,
  UserRound,
  UsersRound,
  WalletCards,
} from "lucide-react";
import { navigationForRole } from "@/lib/beautyos-navigation";

const NAV_ICONS = {
  "/inicio": Home,
  "/agenda": CalendarDays,
  "/comandas": ReceiptText,
  "/espera": Clock3,
  "/lembretes": Bell,
  "/caixa": WalletCards,
  "/comissao": Percent,
  "/relatorios": BarChart3,
  "/agente": MessageSquare,
  "/servicos": Scissors,
  "/profissionais": UserRound,
  "/clientes": UsersRound,
  "/aniversariantes": Cake,
  "/volta": RotateCcw,
  "/produtos": Package,
  "/produtos/compra": ShoppingCart,
  "/fornecedores": Truck,
  "/pacotes": PackageOpen,
  "/pacotes/vendidos": ShoppingBag,
  "/pacotes/relatorio": ClipboardList,
  "/financeiro": CircleDollarSign,
  "/financeiro/receber": HandCoins,
  "/financeiro/bancos": Landmark,
  "/financeiro/cartoes": CreditCard,
  "/financeiro/plano": ClipboardList,
  "/financeiro/fluxo": ArrowLeftRight,
  "/logs": ScrollText,
  "/acesso": KeyRound,
  "/meu": UserRound,
  mais: Menu,
};

export function NavIcon({ path }: { path: string }) {
  const Icon = NAV_ICONS[path as keyof typeof NAV_ICONS] ?? Circle;
  return <Icon className="nav-icon" size={20} strokeWidth={1.75} aria-hidden="true" />;
}

const PRIMARY_PATHS = ["/inicio", "/agenda", "/comandas", "/caixa"];

export function MobileNav({ groups, pathname }: { groups: ReturnType<typeof navigationForRole>; pathname: string }) {
  const items = groups.flatMap((group) => group.items);
  const primaryItems = PRIMARY_PATHS.map((path) => items.find((item) => item.to === path)).filter((item) => item !== undefined);
  const primaryPaths = new Set(primaryItems.map((item) => item.to));
  const moreItems = items.filter((item) => !primaryPaths.has(item.to));
  const isActive = (to: string) => pathname === to || (to !== "/inicio" && pathname.startsWith(`${to}/`));
  const moreActive = moreItems.some((item) => isActive(item.to));
  const activePrimaryIndex = primaryItems.findIndex((item) => isActive(item.to));
  const activeIndex = activePrimaryIndex >= 0 ? activePrimaryIndex : moreActive ? primaryItems.length : 0;

  return (
    <nav className="mobile-nav" aria-label="Atalhos principais" data-active-index={activeIndex}>
      <span className="mobile-nav-pill" aria-hidden="true" />
      {primaryItems.map((item) => {
        const active = isActive(item.to);
        return (
          <Link key={item.to} to={item.to} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
            <span className="mobile-nav-icon"><NavIcon path={item.to} /></span>
            <span>{item.label}</span>
          </Link>
        );
      })}
      {moreItems.length > 0 ? (
        <details className="mobile-more">
          <summary className={`mobile-more-trigger${moreActive ? " active" : ""}`}>
            <span className="mobile-nav-icon"><NavIcon path="mais" /></span>
            <span>Mais</span>
          </summary>
          <section className="mobile-sheet" aria-label="Mais módulos">
            <div className="mobile-sheet-head"><h2>Mais módulos</h2></div>
            {groups.map((group) => {
              const groupItems = group.items.filter((item) => !primaryPaths.has(item.to));
              if (groupItems.length === 0) return null;
              return (
                <section className="mobile-sheet-group" key={group.name}>
                  <h3>{group.name}</h3>
                  <div className="mobile-sheet-links">
                    {groupItems.map((item) => (
                      <Link key={item.to} to={item.to} className={isActive(item.to) ? "active" : ""}>
                        <NavIcon path={item.to} />
                        <span>{item.label}</span>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </section>
        </details>
      ) : null}
    </nav>
  );
}
