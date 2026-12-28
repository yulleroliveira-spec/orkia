import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { navigationForRole, ROLE_LABEL } from "@/lib/beautyos-navigation";
import { MobileNav, NavIcon } from "./mobile-nav";
import { OrkiaMark } from "./orkia-mark";
import { useOrkia } from "./provider";

type ThemeName = "salao" | "barbeiro";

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
  const initials = user.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase() || "O";
  const homePath = user.role === "cliente" ? "/meu" : "/inicio";
  const logout = () => { void signOut().then(() => navigate({ to: "/entrar", replace: true })); };

  return (
    <div className="page">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <aside className={`navbar-vertical${open ? " show" : ""}`} aria-label="Menu principal">
        <div className="sidebar-inner">
          <div className="sidebar-brand">
            <Link to={homePath} onClick={() => setOpen(false)}>
              <OrkiaMark accountName={user.accountName} />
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
                          <NavIcon path={item.to} />
                          <span className="nav-link-title">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>
          <div className="sidebar-user">
            <span className="sidebar-user-avatar" aria-hidden="true">{initials}</span>
            <span className="sidebar-user-copy"><strong>{user.name}</strong><small>{ROLE_LABEL[user.role]}</small></span>
            <button className="sidebar-sign-out" type="button" aria-label="Sair" title="Sair" onClick={logout}><LogOut size={20} strokeWidth={1.75} aria-hidden="true" /></button>
          </div>
        </div>
      </aside>
      <div className="page-wrapper">
        <header className="app-topbar">
          <div className="mobile-header-brand"><Link to={homePath}><OrkiaMark accountName={user.accountName} /></Link></div>
          <div className="topbar-main">
            <div>
              <span className="page-pretitle">{ROLE_LABEL[user.role]} · operação</span>
              <h2 className="page-title">{title}</h2>
            </div>
          </div>
          <div className="topbar-actions">
            {!cloudReady ? <span className="skel topbar-loading" aria-label="Carregando dados" /> : null}
            <div className="desktop-theme-switcher"><ThemeSwitcher /></div>
            <details className="mobile-user-menu">
              <summary className="mobile-user-trigger" aria-label="Abrir conta do usuário"><span aria-hidden="true">{initials}</span></summary>
              <div className="mobile-user-popover">
                <strong>{user.name}</strong>
                <span className="mobile-user-role">{ROLE_LABEL[user.role]}</span>
                <ThemeSwitcher />
                <button className="btn btn-danger mobile-sign-out" type="button" onClick={logout}><LogOut size={20} strokeWidth={1.75} aria-hidden="true" />Sair</button>
              </div>
            </details>
          </div>
        </header>
        <main className="page-body" id="conteudo">
          <div className={`content rise d1${wide ? " content-wide" : ""}`}>{children}</div>
        </main>
        <footer className="app-footer"><strong>Orkia</strong><span>Operação de salões e barbearias · ambiente de demonstração</span></footer>
      </div>
      <MobileNav groups={groups} pathname={pathname} />
    </div>
  );
}

export function AuthFrame({ title, lede, children }: { title?: string; lede?: string; children: ReactNode }) {
  return (
    <div className="auth">
      <section className="auth-brand">
        <div className="auth-brand-top"><OrkiaMark /></div>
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
