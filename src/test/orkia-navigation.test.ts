import { describe, expect, it } from "vitest";
import { navigationForRole } from "@/lib/beautyos-navigation";

function paths(role: Parameters<typeof navigationForRole>[0]) {
  return navigationForRole(role).flatMap((group) => group.items.map((item) => item.to));
}

describe("menus por perfil", () => {
  it("mostra todos os módulos para o administrador", () => {
    expect(paths("administrador")).toContain("/acesso");
    expect(paths("administrador")).toContain("/financeiro/bancos");
    expect(paths("administrador")).toContain("/produtos/compra");
  });

  it("mantém a operação do balcão sem acesso administrativo", () => {
    expect(paths("balcao")).toContain("/caixa");
    expect(paths("balcao")).toContain("/financeiro/receber");
    expect(paths("balcao")).not.toContain("/acesso");
    expect(paths("balcao")).not.toContain("/financeiro/bancos");
  });

  it("prioriza atendimento e comissão para o profissional", () => {
    expect(paths("profissional")).toContain("/agenda");
    expect(paths("profissional")).toContain("/comissao");
    expect(paths("profissional")).not.toContain("/caixa");
    expect(paths("profissional")).not.toContain("/financeiro");
  });

  it("limita o cliente à própria conta", () => {
    expect(paths("cliente")).toEqual(["/meu"]);
  });
});
