import { pdf } from "@react-pdf/renderer";
import type { Pacote } from "./codigo";
import { PARTES, type Partes } from "./partes";
import { Relatorio } from "./Relatorio";
import { CORES, NOTA, ORGAO, RODAPE, TITULO } from "./textos";

const dois = (n: number) => String(n).padStart(2, "0");

/** Monta o PDF no navegador. Nada é enviado a servidor algum. */
export async function gerar(dados: Pacote, partes: Partes): Promise<{ arquivo: Blob; nome: string }> {
    const d = new Date(), [ano, mes, dia] = [d.getFullYear(), dois(d.getMonth() + 1), dois(d.getDate())];
    const arquivo = await pdf(
        <Relatorio {...dados} titulo={TITULO} orgao={ORGAO} nota={NOTA} rodape={RODAPE} cores={CORES} logo maiores
            geral={partes.geral} zonas={partes.zona} municipios={partes.municipio}
            geradoEm={`${dia}/${mes}/${ano} às ${dois(d.getHours())}:${dois(d.getMinutes())}`} />
    ).toBlob();
    const escolhidas = PARTES.filter(x => partes[x.id]);
    const trecho = escolhidas.length === PARTES.length ? "" : `_${escolhidas.map(x => x.arquivo).join("_")}`;
    return { arquivo, nome: `eleitores-sem-biometria_${dados.ativa}${trecho}_${ano}-${mes}-${dia}.pdf` };
}
