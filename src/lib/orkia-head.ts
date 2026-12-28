export const ORKIA_DESCRIPTION = "Agenda, comandas, clientes, estoque e financeiro para salões e barbearias.";

export function orkiaHead(title: string, description = ORKIA_DESCRIPTION) {
  const fullTitle = title.includes("Orkia") ? title : `${title} · Orkia`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
