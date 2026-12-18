import { Document, Font, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { agrupar, NOMES, num, pct, PLURAL, SITUACOES, soma, somar, taxa, VOTO, type Ativa, type Chave, type Grupo, type Linha, type Situacao } from "./dados";
import LOGO from "../logo.png?inline";

export interface Opcoes {
    titulo: string;
    orgao: string;
    logo: boolean;
    geral: boolean;                // indicadores, situações e maiores municípios
    maiores: boolean;
    zonas: boolean;
    municipios: boolean;
    nota: string;
    rodape: string;
    cores: Record<Situacao | "com" | "principal", string>;
}
export interface RelatorioProps extends Opcoes {
    linhas: Linha[];
    ativa: Ativa;
    atualizado: string;
    geradoEm: string;
}

// Sem quebrar palavras com hífen: aqui quase tudo é nome próprio.
Font.registerHyphenationCallback(palavra => [palavra]);

const TEXTO = "#17302F", SUAVE = "#4A6160", LINHA = "#CFDADA", CLARO = "#F1F5F5", TITULO = "#005F5F";
const e = StyleSheet.create({
    pagina: { paddingTop: 82, paddingBottom: 42, paddingHorizontal: 36, fontFamily: "Helvetica", fontSize: 9, color: TEXTO },
    topo: { position: "absolute", top: 24, left: 36, right: 36, height: 46, flexDirection: "row", alignItems: "center", borderBottomWidth: 1.5, paddingBottom: 8 },
    logo: { width: 93, height: 36, objectFit: "contain", marginRight: 14 },
    titulo: { fontFamily: "Helvetica-Bold", fontSize: 16, color: TITULO },
    orgao: { color: SUAVE, marginTop: 3 },
    datas: { marginLeft: "auto", alignItems: "flex-end", color: SUAVE, fontSize: 8, lineHeight: 1.5 },
    rodape: { position: "absolute", bottom: 14, left: 36, right: 36, flexDirection: "row", justifyContent: "space-between", color: SUAVE, fontSize: 8 },
    secao: { fontFamily: "Helvetica-Bold", fontSize: 12, color: TITULO, marginBottom: 8 },
    bloco: { marginTop: 18 },
    recorte: { flexDirection: "row", backgroundColor: CLARO, borderRadius: 6, padding: 10 },
    chave: { color: SUAVE, fontSize: 8, marginBottom: 3 },
    negrito: { fontFamily: "Helvetica-Bold" },
    cards: { flexDirection: "row", marginTop: 12, gap: 10 },
    card: { flex: 1, borderWidth: 1, borderColor: LINHA, borderRadius: 6, padding: 10 },
    numero: { fontFamily: "Helvetica-Bold", fontSize: 19, marginVertical: 5 },
    trilho: { flexDirection: "row", height: 9, borderRadius: 2, overflow: "hidden" },
    entre: { flexDirection: "row", justifyContent: "space-between" },
    barra: { flexDirection: "row", alignItems: "center", height: 17 },
    cabeca: { flexDirection: "row", backgroundColor: "#E3EFEF", color: TITULO, fontFamily: "Helvetica-Bold", paddingVertical: 6, paddingHorizontal: 8 },
    linha: { flexDirection: "row", paddingVertical: 3.1, paddingHorizontal: 8, borderBottomWidth: 0.5, borderBottomColor: LINHA },
    total: { flexDirection: "row", backgroundColor: "#E3EFEF", fontFamily: "Helvetica-Bold", paddingVertical: 6, paddingHorizontal: 8 },
    valor: { width: 74, textAlign: "right" },
    nota: { marginTop: 14, color: SUAVE, fontSize: 8, lineHeight: 1.4 }
});

const plural = (n: number, um: string, varios: string) => `${num(n)} ${n === 1 ? um : varios}`;
/** Poucos itens: os nomes. Muitos: a quantidade. */
const citar = (g: Grupo[], um: string, varios: string) => g.length <= 4 ? g.map(x => x.nome).join(", ") : plural(g.length, um, varios);

function Barra({ partes }: { partes: [number, string][] }) {
    const cheias = partes.filter(([v]) => v > 0);
    return <View style={e.trilho}>{cheias.map(([v, cor], i) => <View key={i} style={{ flexGrow: v, flexBasis: 0, backgroundColor: cor, marginLeft: i ? 1 : 0 }} />)}</View>;
}

function Tabela({ grupos, chave, ativa, titulo }: { grupos: Grupo[]; chave: Chave; ativa: Ativa; titulo: string }) {
    const t = somar(grupos), zona = chave === "zona";
    const valores = (g: Pick<Grupo, "com" | "sem">) => (
        <>
            <Text style={e.valor}>{num(soma(g.com, ativa))}</Text>
            <Text style={[e.valor, e.negrito]}>{num(soma(g.sem, ativa))}</Text>
            <Text style={e.valor}>{pct(taxa(g, ativa))}</Text>
        </>
    );
    return (
        <View>
            <Text style={e.secao}>{titulo}</Text>
            <View style={e.cabeca} fixed>
                <Text style={{ width: zona ? 48 : 150 }}>{zona ? "Zona" : "Município"}</Text>
                <Text style={{ flex: 1 }}>{zona ? "Municípios" : "Zona eleitoral"}</Text>
                <Text style={e.valor}>Com biometria</Text><Text style={e.valor}>Sem biometria</Text><Text style={e.valor}>Sem biom. %</Text>
            </View>
            {grupos.map((g, i) => (
                <View key={g.valor} style={i % 2 ? [e.linha, { backgroundColor: "#F8FAFA" }] : e.linha} wrap={false}>
                    <Text style={[e.negrito, { width: zona ? 48 : 150 }]}>{g.nome}</Text>
                    <Text style={{ flex: 1, color: SUAVE, paddingRight: 6 }}>{g.detalhe}</Text>
                    {valores(g)}
                </View>
            ))}
            <View style={e.total} wrap={false}>
                <Text style={{ flex: 1 }}>Total: {zona ? plural(grupos.length, "zona", "zonas") : plural(grupos.length, "município", "municípios")}</Text>
                {valores(t)}
            </View>
        </View>
    );
}

export function Relatorio(p: RelatorioProps) {
    const { linhas, ativa, cores } = p;
    const t = somar(linhas), com = soma(t.com, ativa), sem = soma(t.sem, ativa), total = com + sem;
    const zonas = agrupar(linhas, "zona").sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { numeric: true }));
    const municipios = agrupar(linhas, "municipio").sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    const maiores = [...municipios].sort((a, b) => soma(b.sem, ativa) - soma(a.sem, ativa)).slice(0, 12);
    const maximo = Math.max(1, ...maiores.map(g => soma(g.sem, ativa)));
    const partes = ativa === "todas" ? SITUACOES : [ativa];
    const cor = ativa === "todas" ? cores.principal : cores[ativa];
    const cards: [string, string, string, number][] = [
        ["Eleitores com biometria", num(com), `${pct(total ? com / total : 0)} do total`, com],
        ["Eleitores sem biometria", num(sem), `de ${plural(total, "eleitor", "eleitores")}`, sem],
        ["Sem biometria %", pct(taxa(t, ativa)), VOTO[ativa], sem]
    ];
    const sufixo = ativa === "todas" ? "todas as situações" : PLURAL[ativa];

    const porZona = p.zonas && <Tabela grupos={zonas} chave="zona" ativa={ativa} titulo={`Por zona eleitoral: ${sufixo}`} />;
    const porMunicipio = p.municipios && <Tabela grupos={municipios} chave="municipio" ativa={ativa} titulo={`Por município: ${sufixo}`} />;
    const curto = zonas.length + municipios.length <= 12;      // cabe tudo na primeira página

    const moldura = (
        <>
            <View style={[e.topo, { borderBottomColor: cores.principal }]} fixed>
                {p.logo && <Image style={e.logo} src={LOGO} />}
                <View><Text style={e.titulo}>{p.titulo}</Text><Text style={e.orgao}>{p.orgao}</Text></View>
                <View style={e.datas}>{!!p.atualizado && <Text>Dados atualizados em {p.atualizado}</Text>}<Text>Gerado em {p.geradoEm}</Text></View>
            </View>
            <View style={e.rodape} fixed>
                <View>
                    <Text>{p.titulo} - {NOMES[ativa] === "Todas" ? "Todas as situações" : `Situação ${NOMES[ativa]}`}</Text>
                    {!!p.rodape && <Text style={{ marginTop: 2, fontSize: 7 }}>{p.rodape}</Text>}
                </View>
                <Text render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
            </View>
        </>
    );

    const recorte = (
        <View style={e.recorte}>
            <View style={{ width: 150 }}><Text style={e.chave}>Situação do eleitor</Text><Text style={e.negrito}>{NOMES[ativa]}{ativa !== "todas" && ` (${VOTO[ativa].toLowerCase()})`}</Text></View>
            <View style={{ flex: 1, paddingRight: 10 }}><Text style={e.chave}>Zonas eleitorais</Text><Text style={e.negrito}>{citar(zonas, "zona", "zonas")}</Text></View>
            <View style={{ flex: 1.4 }}><Text style={e.chave}>Municípios</Text><Text style={e.negrito}>{citar(municipios, "município", "municípios")}</Text></View>
        </View>
    );
    const nota = !!p.nota && <Text style={e.nota}>{p.nota}</Text>;
    const geral = p.geral && (
        <>
            <View style={e.cards}>
                {cards.map(([nome, valor, nota, parte]) => (
                    <View key={nome} style={e.card}>
                        <Text style={{ color: TITULO }}>{nome}</Text><Text style={e.numero}>{valor}</Text>
                        <Barra partes={[[parte, cor], [total - parte, "#DDE7E7"]]} />
                        <Text style={[e.chave, { marginTop: 5, marginBottom: 0 }]}>{nota}</Text>
                    </View>
                ))}
            </View>

            <View style={e.bloco} wrap={false}>
                <Text style={e.secao}>Comparação das situações</Text>
                {SITUACOES.map(s => {
                    const c = t.com[s], n = t.sem[s];
                    return (
                        <View key={s} style={{ marginBottom: 9 }}>
                            <View style={[e.entre, { marginBottom: 3 }]}>
                                <Text><Text style={e.negrito}>{NOMES[s]}</Text> ({VOTO[s].toLowerCase()})</Text><Text>{plural(c + n, "eleitor", "eleitores")}</Text>
                            </View>
                            <Barra partes={[[c, cores.com], [n, cores[s]]]} />
                            <View style={[e.entre, { marginTop: 3, color: SUAVE }]}>
                                <Text>{num(c)} com biometria</Text><Text>{num(n)} sem biometria ({pct(c + n ? n / (c + n) : 0)})</Text>
                            </View>
                        </View>
                    );
                })}
            </View>

            {p.maiores && municipios.length > 1 && !(curto && p.municipios) && (
                <View style={[e.bloco, { marginTop: 10 }]} wrap={false}>
                    <Text style={e.secao}>{municipios.length > maiores.length ? `Os ${maiores.length} municípios com mais eleitores sem biometria` : "Eleitores sem biometria por município"}</Text>
                    {maiores.map(g => {
                        const n = soma(g.sem, ativa);
                        return (
                            <View key={g.valor} style={e.barra}>
                                <Text style={{ width: 138 }}>{g.nome}</Text>
                                <View style={{ flex: 1, flexDirection: "row" }}>
                                    {partes.map(s => <View key={s} style={{ width: `${g.sem[s] / maximo * 100}%`, height: 10, backgroundColor: cores[s] }} />)}
                                </View>
                                <Text style={[e.negrito, { width: 52, textAlign: "right" }]}>{num(n)}</Text>
                                <Text style={{ width: 50, textAlign: "right" }}>{pct(taxa(g, ativa))}</Text>
                            </View>
                        );
                    })}
                    {partes.length > 1 && (
                        <View style={{ flexDirection: "row", gap: 14, marginTop: 5 }}>
                            {partes.map(s => <View key={s} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}><View style={{ width: 8, height: 8, backgroundColor: cores[s] }} /><Text>{NOMES[s]}</Text></View>)}
                        </View>
                    )}
                </View>
            )}
        </>
    );
    // Sem o resumo, o aviso só faz falta quando os cancelados entram na conta.
    const avisar = p.geral || ativa === "cancelado" || ativa === "todas";
    const tabelas = [porZona, porMunicipio].filter(Boolean);
    // Cada parte em sua página. Com poucos itens, tudo junto.
    const paginas = curto ? [[geral, ...tabelas]] : [...(geral ? [[geral]] : []), ...tabelas.map(x => [x])];

    return (
        <Document title={p.titulo} author={p.orgao} language="pt-BR">
            {paginas.map((partes, i) => (
                <Page key={i} size="A4" style={e.pagina}>
                    {moldura}
                    {i === 0 && recorte}
                    {partes.filter(Boolean).map((parte, n) => <View key={n} style={parte === geral || i > 0 ? {} : e.bloco}>{parte}</View>)}
                    {i === 0 && avisar && nota}
                </Page>
            ))}
        </Document>
    );
}
