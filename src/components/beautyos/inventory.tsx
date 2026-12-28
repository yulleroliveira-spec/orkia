import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useOrkia } from "./provider";
import { Panel } from "./shell";
import { EmptyState, Modal, Section, SubmitButton, closeDialog } from "./ui";
import { formatDay, formatReais, todayIso } from "@/lib/beautyos-data";

function price(raw: string) {
  return Math.round(Number(raw.replace(/\./g, "").replace(",", ".")) * 100);
}

export function ProductsPage({ onlyMinimum = false }: { onlyMinimum?: boolean }) {
  const { products, addProduct, adjustStock } = useOrkia();
  const rows = products.filter((product) => !onlyMinimum || (product.minQty > 0 && product.balance <= product.minQty));
  return (
    <Panel title="Produtos">
      <div className="desk">
        <div className="desk-bar">
          <Modal label="Novo produto" title="Novo produto" tone="blue">
            <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const product = addProduct({ name: String(form.get("name") ?? ""), brand: String(form.get("brand") ?? ""), category: String(form.get("category") ?? ""), salePriceCents: price(String(form.get("price") ?? "0")), costCents: price(String(form.get("cost") ?? "0")), minQty: Number(form.get("min") ?? 0), supplierName: String(form.get("supplier") ?? ""), isSupply: form.get("supply") === "1" }); closeDialog(event.currentTarget); toast.success(`${product.name} cadastrado.`); }}>
              <label>Nome<input name="name" required /></label>
              <div className="split"><label>Marca<input name="brand" /></label><label>Categoria<input name="category" /></label></div>
              <div className="split"><label>Preço de venda<input name="price" inputMode="decimal" defaultValue="0,00" required /></label><label>Custo<input name="cost" inputMode="decimal" defaultValue="0,00" required /></label></div>
              <div className="split"><label>Estoque mínimo<input name="min" type="number" min="0" defaultValue="0" /></label><label>Fornecedor<input name="supplier" /></label></div>
              <label className="check"><input type="checkbox" name="supply" value="1" />Também é insumo de serviço</label>
              <SubmitButton label="Salvar produto" />
            </form>
          </Modal>
          <Link className="btn btn-outline" to="/fornecedores">Fornecedores</Link>
          <Link className="btn btn-outline" to="/produtos/compra">Compra</Link>
          <Link className="btn btn-outline" to="/produtos/movimentos">Movimentos</Link>
          <Link className={onlyMinimum ? "btn" : "btn quiet"} to="/produtos" search={onlyMinimum ? {} : { filtro: "minimo" }}>{onlyMinimum ? "Todos" : "No mínimo"}</Link>
          <span className="badge bg-secondary-lt">{rows.length}</span>
        </div>
        <div className="queue" style={{ overflowX: "auto" }}>
          {rows.length === 0 ? <EmptyState>Nenhum produto neste filtro.</EmptyState> : (
            <table><thead><tr><th>Nome</th><th>Categoria</th><th>Fornecedor</th><th>Saldo</th><th>Venda</th><th>Custo</th><th>Margem</th><th>Movimento</th><th /></tr></thead><tbody>
              {rows.map((product) => { const low = product.minQty > 0 && product.balance <= product.minQty; return <tr key={product.id}><td>{product.name}{product.active ? "" : " · inativo"}</td><td>{product.category || "—"}</td><td>{product.supplierName || "—"}</td><td className={low ? "warn" : undefined}>{product.balance}{low ? " · no mínimo" : ""}</td><td className="mono">{formatReais(product.salePriceCents)}</td><td className="mono">{formatReais(product.costCents)}</td><td className="mono">{formatReais(product.salePriceCents - product.costCents)}</td><td><div className="bos-row"><Modal label="+" title={`Entrada · ${product.name}`} tone="teal"><StockForm productId={product.id} direction="in" onMove={adjustStock} /></Modal><Modal label="−" title={`Saída · ${product.name}`} tone="amber"><StockForm productId={product.id} direction="out" onMove={adjustStock} /></Modal></div></td><td><Link to="/produtos/$id" params={{ id: product.id }}>Abrir</Link></td></tr>; })}
            </tbody></table>
          )}
        </div>
      </div>
    </Panel>
  );
}

function StockForm({ productId, direction, onMove }: { productId: string; direction: "in" | "out"; onMove: (id: string, qty: number, reason?: "venda" | "uso" | "consumo" | "compra" | "ajuste" | "conferencia", note?: string) => string | null }) {
  return <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const qty = Number(form.get("qty") ?? 1); const issue = onMove(productId, direction === "in" ? qty : -qty, direction === "in" ? "compra" : "ajuste", String(form.get("note") ?? "")); if (issue) { toast.error(issue); return; } closeDialog(event.currentTarget); toast.success("Estoque atualizado."); }}><label>Quantidade<input name="qty" type="number" min="1" defaultValue="1" required /></label><label>Motivo<input name="note" defaultValue={direction === "in" ? "Compra" : "Ajuste de saída"} required /></label><SubmitButton label={direction === "in" ? "Dar entrada" : "Dar saída"} /></form>;
}

export function ProductDetailPage({ id }: { id: string }) {
  const { products, stockMovements } = useOrkia();
  const product = products.find((item) => item.id === id);
  if (!product) return <Panel title="Produto"><div className="alert alert-warning">Produto não encontrado.</div></Panel>;
  const movements = stockMovements.filter((item) => item.productId === product.id);
  return <Panel title={product.name}><div className="desk"><div className="order-hero"><div className="order-hero-main"><h2>{product.name}</h2><p className="meta">{product.brand} · {product.category} · {product.supplierName}</p></div><div className="order-hero-side"><div className="subheader">Saldo atual</div><div className="h1">{product.balance}</div><div className="text-secondary">mínimo {product.minQty}</div></div></div><div className="row row-deck row-cards"><div className="col-sm-4"><div className="card lift"><div className="card-body"><div className="subheader">Venda</div><div className="h2">{formatReais(product.salePriceCents)}</div></div></div></div><div className="col-sm-4"><div className="card lift"><div className="card-body"><div className="subheader">Custo</div><div className="h2">{formatReais(product.costCents)}</div></div></div></div><div className="col-sm-4"><div className="card lift"><div className="card-body"><div className="subheader">Margem</div><div className="h2">{formatReais(product.salePriceCents - product.costCents)}</div></div></div></div></div><Section title="Movimentos" meta={`${movements.length}`}>{movements.length === 0 ? <EmptyState>Nenhum movimento registrado.</EmptyState> : null}{movements.map((item) => <div className="queue-row" key={item.id}><strong>{item.qty > 0 ? "+" : ""}{item.qty}</strong><span>{item.reason}</span><span>{item.note}</span><span className="mono">{formatDay(item.createdAt.slice(0, 10))}</span></div>)}</Section></div></Panel>;
}

export function ProductMovementsPage() {
  const { stockMovements } = useOrkia();
  return <Panel title="Movimentos de estoque"><div className="desk"><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Quando</th><th>Produto</th><th>Quantidade</th><th>Motivo</th><th>Nota</th></tr></thead><tbody>{stockMovements.map((item) => <tr key={item.id}><td className="mono">{formatDay(item.createdAt.slice(0, 10))}</td><td><Link to="/produtos/$id" params={{ id: item.productId }}>{item.productName}</Link></td><td>{item.qty > 0 ? "+" : ""}{item.qty}</td><td>{item.reason}</td><td>{item.note}</td></tr>)}</tbody></table></div></div></Panel>;
}

export function SuppliersPage() {
  const { products } = useOrkia();
  const suppliers = [...new Set(products.map((product) => product.supplierName).filter(Boolean))];
  return <Panel title="Fornecedores"><div className="desk"><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Nome</th><th>Produtos</th><th>Itens no mínimo</th><th /></tr></thead><tbody>{suppliers.map((supplier) => { const rows = products.filter((product) => product.supplierName === supplier); return <tr key={supplier}><td>{supplier}</td><td>{rows.length}</td><td>{rows.filter((product) => product.balance <= product.minQty).length}</td><td><Link to="/fornecedores/$id" params={{ id: supplier }}>Abrir</Link></td></tr>; })}</tbody></table></div></div></Panel>;
}

export function SupplierDetailPage({ id }: { id: string }) {
  const { products } = useOrkia();
  const supplier = decodeURIComponent(id);
  const rows = products.filter((product) => product.supplierName === supplier);
  return <Panel title={supplier}><div className="desk"><Section title="Produtos de costume" meta={`${rows.length}`}>{rows.length === 0 ? <EmptyState>Nenhum produto deste fornecedor.</EmptyState> : null}{rows.map((product) => <div className="queue-row" key={product.id}><Link to="/produtos/$id" params={{ id: product.id }}>{product.name}</Link><span>saldo {product.balance}</span><span className="mono">{formatReais(product.costCents)}</span></div>)}</Section></div></Panel>;
}

type Purchase = { id: string; document: string; supplier: string; day: string; totalCents: number; items: number };

export function PurchasesPage() {
  const { products, adjustStock } = useOrkia();
  const [purchases, setPurchases] = useState<Purchase[]>([{ id: "buy1", document: "NFC-e 000123", supplier: "Distribuidora Central", day: todayIso(), totalCents: 68000, items: 12 }]);
  return <Panel title="Compras"><div className="desk"><div className="desk-bar"><Modal label="Nova compra" title="Lançar compra" tone="blue"><form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const product = products.find((item) => item.id === String(form.get("product"))); if (!product) return; const qty = Number(form.get("qty") ?? 1); const cost = price(String(form.get("cost") ?? "0")); const issue = adjustStock(product.id, qty, "compra", String(form.get("document") ?? "Compra manual")); if (issue) { toast.error(issue); return; } setPurchases((current) => [{ id: `buy-${Date.now()}`, document: String(form.get("document") ?? "Sem documento"), supplier: product.supplierName, day: String(form.get("day") ?? todayIso()), totalCents: cost * qty, items: qty }, ...current]); closeDialog(event.currentTarget); toast.success("Compra lançada e estoque atualizado."); }}><label>Documento<input name="document" placeholder="NFC-e, nota ou recibo" required /></label><label>Produto<select name="product" required defaultValue=""><option value="" disabled>Escolha</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label><div className="split"><label>Quantidade<input name="qty" type="number" min="1" defaultValue="1" required /></label><label>Custo unitário<input name="cost" inputMode="decimal" defaultValue="0,00" required /></label></div><label>Data<input name="day" type="date" defaultValue={todayIso()} required /></label><SubmitButton label="Salvar compra" /></form></Modal><Link className="btn btn-outline" to="/produtos">Produtos</Link></div><div className="alert alert-info">A consulta automática de NFC-e e a leitura de recibos continuam previstas na integração; o lançamento manual já atualiza o estoque.</div><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Data</th><th>Documento</th><th>Fornecedor</th><th>Itens</th><th>Total</th><th /></tr></thead><tbody>{purchases.map((purchase) => <tr key={purchase.id}><td className="mono">{formatDay(purchase.day)}</td><td>{purchase.document}</td><td>{purchase.supplier}</td><td>{purchase.items}</td><td className="mono">{formatReais(purchase.totalCents)}</td><td><Link to="/produtos/compra/$id" params={{ id: purchase.id }}>Abrir</Link></td></tr>)}</tbody></table></div></div></Panel>;
}

export function PurchaseDetailPage({ id }: { id: string }) {
  return <Panel title="Compra"><div className="desk"><div className="order-hero"><div className="order-hero-main"><h2>Documento {id}</h2><p className="meta">Compra e entrada de estoque</p></div></div><Link className="btn btn-outline" to="/produtos/compra">Voltar para compras</Link></div></Panel>;
}
