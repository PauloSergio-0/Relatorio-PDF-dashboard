import { useEffect, useMemo, useState } from "react";
import { Download, FileWarning, LoaderCircle } from "lucide-react";
import { decodificar } from "./biometria/codigo";
import { NOMES, num, pct, soma, somar, taxa, VOTO } from "./biometria/dados";
import { ORGAO, TITULO } from "./biometria/textos";
import LOGO from "./logo.png?inline";

export function Pagina({ codigo }: { codigo: string }) {
    const dados = useMemo(() => decodificar(codigo), [codigo]);
    const [arquivo, setArquivo] = useState<{ url: string; nome: string } | null>(null);
    const [erro, setErro] = useState("");

    useEffect(() => {
        if (!dados) return;
        let url = "", ativo = true;
        setErro("");
        // O gerador é pesado: carrega depois que a página já apareceu.
        import("./biometria/gerar").then(m => m.gerar(dados)).then(({ arquivo, nome }) => {
            if (!ativo) return;
            url = URL.createObjectURL(arquivo);
            setArquivo({ url, nome });
        }).catch(e => ativo && setErro(String(e)));
        return () => { ativo = false; setArquivo(null); URL.revokeObjectURL(url); };
    }, [dados]);

    const topo = <header><img src={LOGO} width={103} height={39} alt={ORGAO} /><h1>{TITULO}</h1></header>;
    if (!dados) return (
        <>{topo}<main className="centro"><FileWarning size={44} aria-hidden />
            <h2>{codigo ? "Este link está incompleto ou foi alterado" : "Nenhum relatório para mostrar"}</h2>
            <p>Volte ao painel e clique em <b>Gerar PDF</b>. Esta página recebe os números do painel e monta o arquivo.</p></main></>
    );

    const t = somar(dados.linhas), { ativa } = dados;
    const zonas = new Set(dados.linhas.map(l => l.zona)), municipios = new Set(dados.linhas.map(l => l.municipio));
    const citar = (s: Set<string>, um: string, varios: string) => s.size <= 3 ? [...s].join(", ") : `${s.size} ${s.size === 1 ? um : varios}`;
    const itens = [
        ["Situação do eleitor", ativa === "todas" ? NOMES.todas : `${NOMES[ativa]} (${VOTO[ativa].toLowerCase()})`],
        ["Zonas eleitorais", citar(zonas, "zona", "zonas")], ["Municípios", citar(municipios, "município", "municípios")],
        ["Sem biometria", `${num(soma(t.sem, ativa))} (${pct(taxa(t, ativa))})`], ["Dados atualizados em", dados.atualizado || "Não informado"]
    ];
    return (
        <>{topo}
            <main>
                <aside>
                    <h2>Seu relatório</h2>
                    <dl>{itens.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
                    {arquivo ? <a className="baixar" href={arquivo.url} download={arquivo.nome}><Download size={20} aria-hidden />Baixar PDF</a>
                        : erro ? <p className="erro" role="alert">Não foi possível montar o PDF. Recarregue a página ou tente outro navegador. <small>{erro}</small></p>
                            : <p className="baixar espera" role="status"><LoaderCircle size={20} aria-hidden />Montando o PDF...</p>}
                    <p className="dica">Para mudar os filtros, volte ao painel e clique em Gerar PDF de novo.</p>
                </aside>
                {arquivo && <iframe src={`${arquivo.url}#navpanes=0`} title="Prévia do relatório" />}
            </main></>
    );
}
