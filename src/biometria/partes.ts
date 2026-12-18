/** O que a pessoa pode incluir no PDF, na ordem em que aparece. */
export const PARTES = [
    { id: "geral", nome: "Resumo geral", detalhe: "Indicadores, situações e maiores municípios", arquivo: "geral" },
    { id: "zona", nome: "Por zona eleitoral", detalhe: "Tabela com todas as zonas do filtro", arquivo: "por-zona" },
    { id: "municipio", nome: "Por município", detalhe: "Tabela com todos os municípios do filtro", arquivo: "por-municipio" }
] as const;
export type Partes = Record<typeof PARTES[number]["id"], boolean>;
export const TODAS: Partes = { geral: true, zona: true, municipio: true };
