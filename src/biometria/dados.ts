export type Situacao = "regular" | "suspenso" | "cancelado";
export type Ativa = Situacao | "todas";
export const SITUACOES: Situacao[] = ["regular", "suspenso", "cancelado"];
export const NOMES: Record<Ativa, string> = { regular: "Regular", suspenso: "Suspenso", cancelado: "Cancelado", todas: "Todas" };
export const PLURAL: Record<Ativa, string> = { regular: "regulares", suspenso: "suspensos", cancelado: "cancelados", todas: "de todas as situações" };

/** Só os regulares votam. "Todas" mistura os dois grupos. */
export const VOTO: Record<Ativa, string> = {
    regular: "Podem votar", suspenso: "Não podem votar", cancelado: "Não podem votar", todas: "Todas as situações"
};

type Valores = Record<Situacao, number>;
export interface Grupo {
    valor: string;                 // como está nos dados, para filtrar
    nome: string;
    detalhe: string;               // zonas do município, ou municípios da zona
    com: Valores;
    sem: Valores;
}
export type Chave = "municipio" | "zona";
export interface Linha { zona: string; municipio: string; com: Valores; sem: Valores; }

const texto = (v: unknown) => v === null || v === undefined ? "" : String(v).trim();
const numero = (z: string) => Number(/\d+/.exec(z)?.[0] ?? Infinity);
const vazio = (): Valores => ({ regular: 0, suspenso: 0, cancelado: 0 });

/** Papéis "semRegular", "comSuspenso" etc. viram { sem: { regular }, com: { suspenso } }. */
export function lerLinhas(linhas: unknown[][], col: Record<string, number>): Linha[] {
    const ler = (l: unknown[], prefixo: string): Valores => {
        const v = vazio();
        for (const s of SITUACOES) v[s] = Number(l[col[prefixo + NOMES[s]]]) || 0;
        return v;
    };
    return linhas.map(l => ({ zona: texto(l[col.zona]), municipio: texto(l[col.municipio]), com: ler(l, "com"), sem: ler(l, "sem") }));
}

/** O primeiro e o último valor só são iguais com uma situação escolhida. Sem escolha, vale a regular. */
export function lerAtiva(valores: unknown[]): Ativa {
    const v = [...new Set(valores.map(x => texto(x).toLowerCase()))];
    if (v.length !== 1) return "regular";
    return (["todas", ...SITUACOES] as Ativa[]).find(s => NOMES[s].toLowerCase() === v[0]) ?? "regular";
}

export const soma = (v: Valores, a: Ativa) => a === "todas" ? v.regular + v.suspenso + v.cancelado : v[a];
/** Parte dos eleitores da situação que não tem biometria. */
export const taxa = (g: Pick<Grupo, "com" | "sem">, a: Ativa) => {
    const s = soma(g.sem, a), t = s + soma(g.com, a);
    return t ? s / t : 0;
};

export function somar(grupos: Pick<Grupo, "com" | "sem">[]): Pick<Grupo, "com" | "sem"> {
    const r = { com: vazio(), sem: vazio() };
    for (const g of grupos) for (const s of SITUACOES) { r.com[s] += g.com[s]; r.sem[s] += g.sem[s]; }
    return r;
}

const juntar = (l: string[]) => l.length > 1 ? `${l.slice(0, -1).join(", ")} e ${l[l.length - 1]}` : l[0] ?? "";

export function agrupar(linhas: Linha[], chave: Chave): Grupo[] {
    const mapa = new Map<string, Linha[]>();
    for (const l of linhas) if (l[chave]) mapa.set(l[chave], [...(mapa.get(l[chave]) ?? []), l]);
    return [...mapa].map(([valor, ls]) => {
        const zonas = [...new Set(ls.map(l => l.zona).filter(Boolean))].sort((a, b) => numero(a) - numero(b));
        const municipios = [...new Set(ls.map(l => l.municipio).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
        const curta = (z: string) => Number.isFinite(numero(z)) ? `${numero(z)}ª` : z;
        return {
            valor, ...somar(ls),
            nome: chave === "zona" ? `${curta(valor)} ZE` : valor,
            detalhe: chave === "zona" ? juntar(municipios) : zonas.length ? `${juntar(zonas.map(curta))} ZE` : ""
        };
    });
}

export const num = (v: number) => v.toLocaleString("pt-BR");
export const pct = (v: number) => v.toLocaleString("pt-BR", { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Busca sem diferenciar acentos nem maiúsculas. */
export const simples = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
