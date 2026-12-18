import { pdf } from "@react-pdf/renderer";
import type { Pacote } from "./codigo";
import { Relatorio } from "./Relatorio";
import { CORES, NOTA, ORGAO, RODAPE, TITULO } from "./textos";

const dois = (n: number) => String(n).padStart(2, "0");

/** Monta o PDF no navegador. Nada é enviado a servidor algum. */
export async function gerar(dados: Pacote): Promise<{ arquivo: Blob; nome: string }> {
    const d = new Date(), [ano, mes, dia] = [d.getFullYear(), dois(d.getMonth() + 1), dois(d.getDate())];
    const arquivo = await pdf(
        <Relatorio {...dados} titulo={TITULO} orgao={ORGAO} nota={NOTA} rodape={RODAPE} cores={CORES} logo maiores zonas municipios
            geradoEm={`${dia}/${mes}/${ano} às ${dois(d.getHours())}:${dois(d.getMinutes())}`} />
    ).toBlob();
    return { arquivo, nome: `eleitores-sem-biometria_${dados.ativa}_${ano}-${mes}-${dia}.pdf` };
}
