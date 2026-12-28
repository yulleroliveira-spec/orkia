import type { Role } from "./beautyos-data";

export const NAV_GROUPS = [
  {
    name: "Operação",
    items: [
      { to: "/inicio", label: "Início" },
      { to: "/agenda", label: "Agenda" },
      { to: "/comandas", label: "Comandas" },
      { to: "/espera", label: "Espera" },
      { to: "/lembretes", label: "Lembretes" },
      { to: "/caixa", label: "Caixa" },
      { to: "/comissao", label: "Comissão" },
      { to: "/relatorios", label: "Relatórios" },
      { to: "/agente", label: "Conversas" },
    ],
  },
  {
    name: "Cadastros",
    items: [
      { to: "/servicos", label: "Serviços" },
      { to: "/profissionais", label: "Profissionais" },
      { to: "/clientes", label: "Clientes" },
      { to: "/aniversariantes", label: "Aniversariantes" },
      { to: "/volta", label: "Volta" },
      { to: "/produtos", label: "Produtos" },
      { to: "/produtos/compra", label: "Compra / NFC-e" },
      { to: "/fornecedores", label: "Fornecedores" },
      { to: "/pacotes", label: "Pacotes" },
      { to: "/pacotes/vendidos", label: "Vendidos" },
      { to: "/pacotes/relatorio", label: "Relatório de pacotes" },
    ],
  },
  {
    name: "Financeiro",
    items: [
      { to: "/financeiro", label: "A pagar" },
      { to: "/financeiro/receber", label: "A receber" },
      { to: "/financeiro/bancos", label: "Bancos" },
      { to: "/financeiro/cartoes", label: "Cartões" },
      { to: "/financeiro/plano", label: "Plano" },
      { to: "/financeiro/fluxo", label: "Fluxo" },
    ],
  },
  {
    name: "Sistema",
    items: [
      { to: "/logs", label: "Logs" },
      { to: "/acesso", label: "Acesso" },
      { to: "/meu", label: "Minha conta" },
    ],
  },
] as const;

export const ROLE_MENU_PATHS: Record<Role, readonly string[]> = {
  administrador: NAV_GROUPS.flatMap((group) => group.items.map((item) => item.to)),
  balcao: [
    "/inicio", "/agenda", "/comandas", "/espera", "/lembretes", "/caixa", "/relatorios", "/agente",
    "/servicos", "/profissionais", "/clientes", "/aniversariantes", "/volta", "/produtos", "/produtos/compra", "/fornecedores", "/pacotes", "/pacotes/vendidos", "/pacotes/relatorio",
    "/financeiro/receber", "/meu",
  ],
  profissional: [
    "/inicio", "/agenda", "/comandas", "/comissao", "/clientes", "/aniversariantes", "/volta", "/pacotes", "/pacotes/vendidos", "/meu",
  ],
  cliente: ["/meu"],
};

export function navigationForRole(role: Role) {
  const allowed = new Set(ROLE_MENU_PATHS[role]);
  return NAV_GROUPS
    .map((group) => ({ ...group, items: group.items.filter((item) => allowed.has(item.to)) }))
    .filter((group) => group.items.length > 0);
}

export const ROLE_LABEL: Record<Role, string> = {
  balcao: "Balcão",
  administrador: "Administrador",
  profissional: "Profissional",
  cliente: "Cliente",
};
