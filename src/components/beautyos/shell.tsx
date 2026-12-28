import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useBeautyOS } from "./provider";

const NAV_GROUPS = [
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
      { to: "/fornecedores", label: "Fornecedores" },
      { to: "/pacotes", label: "Pacotes" },
      { to: "/pacotes/vendidos", label: "Vendidos" },
      { to: "/pacotes/relatorio", label: "Relatório" },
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

const ROLE_LABEL = {
  balcao: "Balcão",
  administrador: "Administrador",
  profissional: "Profissional",
  cliente: "Cliente",
} as const;

function BrandMark() {
  return (
    <span className="avatar avatar-sm bg-primary text-white me-2 rounded" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M6 4h12v4H6zM8 8v12M16 8v12M10 14h4" />
      </svg>
    </span>
  );
}

export function Panel({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean }) {
  const { user, signOut } = useBeautyOS();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const pathname = location.pathname;
  return (
    <div className="page">
      <aside className={`navbar navbar-vertical navbar-expand-lg navbar-dark${open ? " show" : ""}`} data-bs-theme="dark">
        <div className="container-fluid">
          <button type="button" className="navbar-toggler" aria-label="Abrir menu" onClick={() => setOpen((value) => !value)}>
            <span className="navbar-toggler-icon" />
          </button>
          <h1 className="navbar-brand navbar-brand-autodark">
            <Link to="/inicio" onClick={() => setOpen(false)}>
              <BrandMark />
              <span>
                BeautyOS
                <span className="d-block text-secondary small fw-normal">{user.accountName}</span>
              </span>
            </Link>
          </h1>
          <div className={`collapse navbar-collapse${open ? " show" : ""}`} id="sidebar-menu">
            <ul className="navbar-nav pt-lg-3">
              {NAV_GROUPS.map((group) => (
                <li key={group.name} className="nav-item pt-2">
                  <span className="nav-link nav-link-group disabled">{group.name}</span>
                  {group.items.map((item) => {
                    const active = pathname === item.to || (item.to !== "/inicio" && pathname.startsWith(`${item.to}/`));
                    return (
                      <Link
                        key={item.to}
                        className={`nav-link${active ? " active" : ""}`}
                        to={item.to}
                        aria-current={active ? "page" : undefined}
                        onClick={() => setOpen(false)}
                      >
                        <span className="nav-link-title">{item.label}</span>
                      </Link>
                    );
                  })}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
      {open ? <button type="button" className="scrim" aria-label="Fechar menu" onClick={() => setOpen(false)} /> : null}
      <div className="page-wrapper">
        <div className="page-header d-print-none">
          <div className="container-xl">
            <div className="row g-2 align-items-center">
              <div className="col">
                <div className="page-pretitle">Painel</div>
                <h2 className="page-title">{title}</h2>
              </div>
              <div className="col-auto ms-auto d-print-none">
                <div className="d-flex align-items-center gap-3">
                  <div className="d-none d-md-flex align-items-center">
                    <span className="avatar avatar-sm avatar-icon me-2" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <circle cx="12" cy="8" r="3.2" />
                        <path d="M5 19c1.4-3.2 3.8-4.8 7-4.8s5.6 1.6 7 4.8" />
                      </svg>
                    </span>
                    <div className="lh-sm">
                      <div className="fw-medium">{user.name}</div>
                      <div className="text-secondary small">{ROLE_LABEL[user.role]}</div>
                    </div>
                  </div>
                  <button className="btn btn-outline" type="button" onClick={() => { void signOut().then(() => navigate({ to: "/entrar", replace: true })); }}>
                    Sair
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <main className="page-body">
          <div className={`container-xl content${wide ? " content-wide" : ""}`}>{children}</div>
        </main>
      </div>
    </div>
  );
}

export function AuthFrame({ title, lede, children }: { title?: string; lede?: string; children: ReactNode }) {
  return (
    <div className="auth">
      <section className="auth-brand">
        <span className="brand-mark" aria-hidden="true">B</span>
        <h1>BeautyOS</h1>
        <p>Sistema operacional do balcão — agenda, comanda e caixa numa casa só.</p>
      </section>
      <section className="auth-panel">
        {title ? <h2>{title}</h2> : null}
        {lede ? <p>{lede}</p> : null}
        {children}
      </section>
    </div>
  );
}
