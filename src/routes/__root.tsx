import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Outlet, Link, createRootRouteWithContext, useRouter, HeadContent, Scripts, type ErrorComponentProps } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";
import appCss from "../styles.css?url";
import beautyCss from "../beautyos.css?url";
import { BeautyOSProvider } from "../components/beautyos/provider";
import { supabase } from "../integrations/supabase/client";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return <div className="bos-auth"><div className="bos-auth-main"><div className="auth-card"><h1 className="h2">Página não encontrada</h1><p className="text-secondary">Este endereço não existe ou foi movido.</p><Link className="btn btn-primary" to="/">Voltar ao painel</Link></div></div></div>;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return <div className="bos-auth"><div className="bos-auth-main"><div className="auth-card"><h1 className="h2">Esta página não abriu</h1><p className="text-secondary">Tente novamente. Seus dados não foram alterados.</p><button className="btn btn-primary" onClick={() => { router.invalidate(); reset(); }}>Tentar novamente</button><Link className="btn btn-outline mt-2" to="/">Voltar ao painel</Link></div></div></div>;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "BeautyOS · Operação do salão" },
      { name: "description", content: "Agenda, comandas, clientes, estoque e financeiro do salão em um só lugar." },
      { property: "og:title", content: "BeautyOS" },
      { property: "og:description", content: "Operação completa para salões de beleza." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "theme-color", content: "#182230" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: "/tabler.min.css" },
      { rel: "stylesheet", href: beautyCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/icon-192.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return <html lang="pt-BR"><head><HeadContent /></head><body>{children}<Toaster richColors position="top-right" /><Scripts /></body></html>;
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
  return <QueryClientProvider client={queryClient}><BeautyOSProvider><AuthEvents /><Outlet /></BeautyOSProvider></QueryClientProvider>;
}
