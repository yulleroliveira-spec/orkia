import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useOrkia } from "./provider";
import { AuthFrame, Panel } from "./shell";
import { EmptyState, Modal, Section, SubmitButton, closeDialog } from "./ui";
import { formatDay, formatReais, type Role, type SessionUser } from "@/lib/beautyos-data";
import { supabase } from "@/integrations/supabase/client";

export function AuthPage({ mode = "login" }: { mode?: "login" | "signup" }) {
  const navigate = useNavigate();
  const { refresh } = useOrkia();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [business, setBusiness] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setConfirmation("");
    if (!email.includes("@")) { setError("Informe um e-mail válido."); return; }
    if (password.length < 6) { setError("A senha precisa ter pelo menos 6 caracteres."); return; }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/inicio`, data: { name: business.trim() || "Minha casa", business_name: business.trim() || "Minha casa" } } });
        if (signUpError) { setError("Não foi possível criar a casa. Confira o e-mail e tente novamente."); return; }
        setConfirmation("Casa criada. Confira seu e-mail para confirmar o acesso e escolher sua senha no primeiro login.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) { setError("E-mail ou senha inválidos. Confira os dados e tente novamente."); return; }
        await refresh();
        await navigate({ to: "/inicio" });
      }
    } catch {
      setError("Não foi possível concluir o acesso agora. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthFrame><h1 className="h2 text-center mb-2">{mode === "signup" ? "Crie sua casa" : "Entrar na sua casa"}</h1><p className="text-secondary text-center mb-4">Acesso à operação do salão.</p>{error ? <div className="alert alert-danger">{error}</div> : null}{confirmation ? <div className="alert alert-success">{confirmation}</div> : null}<form onSubmit={submit}><label>E-mail<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label><label>Senha<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={6} /></label>{mode === "signup" ? <label>Nome da casa<input name="business" value={business} onChange={(event) => setBusiness(event.target.value)} placeholder="Ex.: Studio Aurora" required /></label> : null}<SubmitButton label={busy ? "Aguarde…" : mode === "signup" ? "Criar casa" : "Entrar"} /></form><div className="bos-between mt-3"><Link className="small" to="/">Ver demonstração</Link><Link className="small" to="/entrar" search={{ modo: mode === "signup" ? undefined : "cadastro" }}>{mode === "signup" ? "Já tenho uma casa" : "Criar uma casa"}</Link></div></AuthFrame>;
}

export function AccessPage() {
  const { accessUsers, setAccessRole, setAccessActive } = useOrkia();
  return <Panel title="Acesso"><div className="desk"><div className="desk-bar"><Modal label="Convidar pessoa" title="Novo acesso" tone="blue"><form onSubmit={(event) => { event.preventDefault(); closeDialog(event.currentTarget); toast.success("Convite preparado. A criação de contas será concluída na etapa de autenticação."); }}><label>Nome<input name="name" required /></label><label>E-mail<input name="email" type="email" required /></label><label>Nível<select name="role" defaultValue="balcao"><option value="administrador">Administrador</option><option value="balcao">Balcão</option><option value="profissional">Profissional</option><option value="cliente">Cliente</option></select></label><SubmitButton label="Preparar convite" /></form></Modal><span className="badge bg-secondary-lt">{accessUsers.length}</span></div><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Nome</th><th>E-mail</th><th>Nível</th><th>Vínculo</th><th>Ativo</th></tr></thead><tbody>{accessUsers.map((user) => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td><select aria-label={`Nível de ${user.name}`} value={user.role} onChange={(event) => { setAccessRole(user.id, event.target.value as Role); toast.success("Nível atualizado."); }}><option value="administrador">Administrador</option><option value="balcao">Balcão</option><option value="profissional">Profissional</option><option value="cliente">Cliente</option></select></td><td>{user.professionalId ? "profissional" : user.clientId ? "cliente" : "—"}</td><td><input type="checkbox" aria-label={`Ativo: ${user.name}`} checked={user.active} onChange={(event) => setAccessActive(user.id, event.target.checked)} /></td></tr>)}</tbody></table></div></div></Panel>;
}

export function AgentPage() {
  const [messages, setMessages] = useState([{ id: "m1", author: "Cliente", text: "Oi! Tem horário amanhã de manhã?" }, { id: "m2", author: "Orkia", text: "Bom dia! Temos horários às 9h e às 10h30. Qual serviço você gostaria?" }]);
  const [text, setText] = useState("");
  return <Panel title="Agente"><div className="desk"><div className="desk-bar"><Link className="btn btn-outline" to="/agente/config">Configuração</Link><span className="badge bg-orange-lt text-orange">Modo de demonstração</span></div><div className="row row-deck"><div className="col-lg-4"><Section title="Conversas" meta="1"><div className="queue-row"><strong>Beatriz Santos</strong><span>WhatsApp</span><span className="badge bg-orange-lt text-orange">aberta</span></div></Section></div><div className="col-lg-8"><Section title="Beatriz Santos" meta="agente pausável"><div className="stack">{messages.map((message) => <div key={message.id} className="card lift"><div className="card-body"><div className="subheader">{message.author}</div><p className="mb-0">{message.text}</p></div></div>)}</div><form className="desk-bar mt-3" onSubmit={(event) => { event.preventDefault(); if (!text.trim()) return; setMessages((current) => [...current, { id: `m-${Date.now()}`, author: "Marina", text: text.trim() }]); setText(""); }}><input value={text} onChange={(event) => setText(event.target.value)} placeholder="Responder como balcão" aria-label="Mensagem" /><button className="btn btn-primary" type="submit">Enviar</button></form></Section></div></div></div></Panel>;
}

export function AgentConfigPage() {
  const [greeting, setGreeting] = useState("Olá! Sou a assistente da Studio Aurora. Posso ajudar com horários, serviços e dúvidas.");
  const [handoff, setHandoff] = useState("Vou chamar uma pessoa da equipe para continuar por aqui.");
  return <Panel title="Configuração do agente"><div className="desk"><div className="row row-deck"><div className="col-lg-6"><Section title="Mensagens"><form className="stack" onSubmit={(event) => { event.preventDefault(); toast.success("Textos do agente salvos nesta demonstração."); }}><label>Saudação<textarea value={greeting} onChange={(event) => setGreeting(event.target.value)} rows={4} /></label><label>Quando chamar uma pessoa<textarea value={handoff} onChange={(event) => setHandoff(event.target.value)} rows={4} /></label><SubmitButton label="Salvar textos" /></form></Section></div><div className="col-lg-6"><Section title="WhatsApp"><div className="alert alert-warning">A conexão com Evolution e o provedor de IA serão ativados com as credenciais da sua operação. Nenhuma credencial é exibida no painel.</div><div className="queue-row"><strong>Canal</strong><span>Evolution</span><span className="badge bg-secondary-lt">não conectado</span></div><div className="queue-row"><strong>Webhook</strong><span>/api/public/agent/webhook</span></div></Section><Section title="Segurança"><p className="desk-hint">Mensagens recebidas são verificadas pela assinatura do webhook antes de entrar na conversa.</p></Section></div></div></div></Panel>;
}

export function LogsPage() {
  const rows = [{ id: "l1", at: "09:50", actor: "Marina Costa", action: "Recebeu comanda", target: "Rafael Almeida" }, { id: "l2", at: "09:32", actor: "Marina Costa", action: "Confirmou horário", target: "Rafael Almeida" }, { id: "l3", at: "08:15", actor: "Sistema", action: "Criou lembrete", target: "Juliana Melo" }];
  return <Panel title="Log"><div className="desk"><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Hora</th><th>Quem</th><th>Ação</th><th>Alvo</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td>{row.at}</td><td>{row.actor}</td><td>{row.action}</td><td>{row.target}</td></tr>)}</tbody></table></div></div></Panel>;
}

export function AccountPage({ user }: { user?: SessionUser }) {
  const { orders, clientPackages, appointments, professionals } = useOrkia();
  const clientId = user?.clientId ?? "c2";
  const clientOrders = orders.filter((order) => order.clientId === clientId);
  const packages = clientPackages.filter((item) => item.clientId === clientId);
  const future = appointments.filter((item) => item.clientId === clientId);
  return <Panel title="Meu salão"><div className="desk"><div className="order-hero"><div className="order-hero-main"><h2>Olá, Beatriz</h2><p className="meta">Seus horários, pacotes e histórico.</p></div><div className="order-hero-side"><Link className="btn btn-primary" to="/agenda">Agendar</Link></div></div><Section title="Próximos horários">{future.length === 0 ? <EmptyState>Nenhum horário futuro.</EmptyState> : null}{future.map((item) => <div className="queue-row" key={item.id}><strong className="mono">{formatDay(item.day)} · {item.start}</strong><span>{item.serviceName}</span><span>{professionals.find((person) => person.id === item.professionalId)?.name ?? "—"}</span></div>)}</Section><Section title="Meus pacotes">{packages.map((item) => <div className="queue-row" key={item.id}><strong>{item.packageName}</strong><span>{item.used}/{item.total} usadas</span><span>{item.nextVisit ?? "falta agendar"}</span></div>)}</Section><Section title="Histórico">{clientOrders.map((order) => <div className="queue-row" key={order.id}><strong className="mono">{formatDay(order.day)}</strong><span>{order.lines.map((line) => line.name).join(" · ")}</span><span className="mono">{formatReais(order.lines.reduce((sum, line) => sum + line.unitCents * line.qty, 0))}</span></div>)}</Section></div></Panel>;
}

export function CouponPage({ token }: { token: string }) {
  const [fileName, setFileName] = useState("");
  return <AuthFrame><h1 className="h2 text-center mb-2">Enviar cupom</h1><p className="text-secondary text-center mb-4">Identificação {token.slice(0, 12)}</p><form onSubmit={(event) => { event.preventDefault(); if (!fileName) { toast.error("Escolha a foto ou o PDF do cupom."); return; } toast.success("Cupom recebido para leitura."); }}><label>Foto ou PDF do cupom<input type="file" accept="image/*,.pdf" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")} required /></label><label>Código digitado<textarea name="code" rows={3} placeholder="Cole aqui o código da NFC-e, se preferir" /></label><SubmitButton label="Enviar cupom" /></form><p className="small text-secondary mt-3 mb-0">O arquivo será usado para identificar produtos e preços da compra.</p></AuthFrame>;
}

export function HealthPage() {
  return <Panel title="Saúde do sistema"><div className="desk"><div className="alert alert-success">Aplicação disponível.</div><div className="queue-row"><strong>Ambiente</strong><span>prévia</span></div><div className="queue-row"><strong>Dados</strong><span>Lovable Cloud</span></div></div></Panel>;
}
