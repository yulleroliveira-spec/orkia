import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
import orkiaCss from "../orkia.css?url";
import { OrkiaProvider } from "../components/beautyos/provider";
import { supabase } from "../integrations/supabase/client";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ORKIA_DESCRIPTION } from "../lib/orkia-head";

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("orkia-theme");document.documentElement.dataset.theme=t==="barbeiro"?"barbeiro":"salao";}catch(e){document.documentElement.dataset.theme="salao";}})();`;

function NotFoundComponent() {
  return <div className="auth"><main className="auth-panel"><div className="auth-card"><span className="page-pretitle">Orkia</span><h1>Página não encontrada</h1><p className="text-secondary">Este endereço não existe ou foi movido.</p><Link className="btn btn-primary" to="/">Voltar ao painel</Link></div></main></div>;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return <div className="auth"><main className="auth-panel"><div className="auth-card"><span className="page-pretitle">Orkia</span><h1>Esta página não abriu</h1><p className="text-secondary">Tente novamente. Seus dados não foram alterados.</p><button className="btn btn-primary" onClick={() => { router.invalidate(); reset(); }}>Tentar novamente</button><Link className="btn btn-outline mt-2" to="/">Voltar ao painel</Link></div></main></div>;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Orkia · Operação para salões e barbearias" },
      { name: "description", content: ORKIA_DESCRIPTION },
      { property: "og:title", content: "Orkia" },
      { property: "og:description", content: ORKIA_DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: orkiaCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Fraunces:wght@500;600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return <html lang="pt-BR" data-theme="salao" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /><HeadContent /></head><body>{children}<Toaster position="top-right" /><Scripts /></body></html>;
}

function AuthEvents() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => subscription.unsubscribe();
  }, [queryClient, router]);
  return null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return <QueryClientProvider client={queryClient}><OrkiaProvider><AuthEvents /><Outlet /></OrkiaProvider></QueryClientProvider>;
}
