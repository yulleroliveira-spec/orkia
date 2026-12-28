import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { navigationForRole, ROLE_LABEL } from "@/lib/beautyos-navigation";
import { useOrkia } from "./provider";

type ThemeName = "salao" | "barbeiro";

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true">O</span>;
}

export function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeName>("salao");

  useEffect(() => {
    if (document.documentElement.dataset["theme"] === "barbeiro") setTheme("barbeiro");
  }, []);

  function choose(next: ThemeName) {
    setTheme(next);
    document.documentElement.dataset["theme"] = next;
    try {
      localStorage.setItem("orkia-theme", next);
    } catch {
      // A troca visual continua funcionando mesmo sem armazenamento local.
    }
  }

  return (
    <div className="theme-switcher" role="group" aria-label="Tema visual">
      <span className="sr">Tema visual</span>
      <button type="button" className={theme === "salao" ? "is-active" : ""} aria-pressed={theme === "salao"} onClick={() => choose("salao")}>Salão</button>
      <button type="button" className={theme === "barbeiro" ? "is-active" : ""} aria-pressed={theme === "barbeiro"} onClick={() => choose("barbeiro")}>Barbeiro</button>
    </div>
  );
}

export function Panel({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean }) {
  const { user, signOut, cloudReady } = useOrkia();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const pathname = location.pathname;
  const groups = navigationForRole(user.role);
  const mobileItems = groups.flatMap((group) => group.items).slice(0, 4);

  return (
    <div className="page">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <aside className={`navbar-vertical${open ? " show" : ""}`} aria-label="Menu principal">
        <div className="sidebar-inner">
          <div className="sidebar-brand">
            <Link to={user.role === "cliente" ? "/meu" : "/inicio"} onClick={() => setOpen(false)}>
              <BrandMark />
              <span className="brand-word">Orkia<small>{user.accountName}</small></span>
            </Link>
          </div>
          <nav className="sidebar-nav" aria-label="Módulos">
            {groups.map((group) => (
              <section className="nav-group" key={group.name}>
                <h2>{group.name}</h2>
                <ul className="navbar-nav">
                  {group.items.map((item) => {
                    const active = pathname === item.to || (item.to !== "/inicio" && pathname.startsWith(`${item.to}/`));
                    return (
                      <li key={item.to}>
                        <Link className={`nav-link${active ? " active" : ""}`} to={item.to} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>
                          <span className="nav-link-title">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>
          <div className="sidebar-note">
            <span className="pulse" aria-hidden="true" />
            <div><strong>Laboratório Orkia</strong><small>Somente dados fictícios</small></div>
          </div>
        </div>
      </aside>
      {open ? <button type="button" className="scrim" aria-label="Fechar menu" onClick={() => setOpen(false)} /> : null}
      <div className="page-wrapper">
        <header className="app-topbar">
          <div className="topbar-main">
            <button type="button" className="navbar-toggler" aria-label="Abrir menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>Menu</button>
            <div>
              <span className="page-pretitle">{ROLE_LABEL[user.role]} · operação</span>
              <h2 className="page-title">{title}</h2>
            </div>
          </div>
          <div className="topbar-actions">
            {!cloudReady ? <span className="skel topbar-loading" aria-label="Carregando dados" /> : null}
            <ThemeSwitcher />
            <div className="app-user">
              <span className="user-avatar" aria-hidden="true">{user.name.slice(0, 1)}</span>
              <span><strong>{user.name}</strong><small>{ROLE_LABEL[user.role]}</small></span>
            </div>
            <button className="btn btn-outline sign-out" type="button" onClick={() => { void signOut().then(() => navigate({ to: "/entrar", replace: true })); }}>Sair</button>
          </div>
        </header>
        <main className="page-body" id="conteudo">
          <div className={`content rise d1${wide ? " content-wide" : ""}`}>{children}</div>
        </main>
        <footer className="app-footer"><strong>Orkia</strong><span>Operação de salões e barbearias · ambiente de demonstração</span></footer>
      </div>
      <nav className="mobile-nav" aria-label="Atalhos principais">
        {mobileItems.map((item) => {
          const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
          return <Link key={item.to} to={item.to} className={active ? "active" : ""}>{item.label}</Link>;
        })}
      </nav>
    </div>
  );
}

export function AuthFrame({ title, lede, children }: { title?: string; lede?: string; children: ReactNode }) {
  return (
    <div className="auth">
      <section className="auth-brand">
        <div className="auth-brand-top"><BrandMark /><span>Orkia</span></div>
        <div className="auth-brand-copy">
          <span className="auth-eyebrow">Operação sem ruído</span>
          <h1>A casa inteira, no mesmo compasso.</h1>
          <p>Agenda, comandas e caixa para o trabalho real de salões e barbearias.</p>
        </div>
        <p className="auth-brand-foot">Agenda · Comandas · Caixa</p>
      </section>
      <section className="auth-panel">
        <div className="auth-panel-top"><ThemeSwitcher /></div>
        <div className="auth-card">
          {title ? <h2>{title}</h2> : null}
          {lede ? <p>{lede}</p> : null}
          {children}
        </div>
        <p className="auth-foot">Orkia · ambiente de demonstração com dados fictícios</p>
      </section>
    </div>
  );
}
