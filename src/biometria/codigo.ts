import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";
import { NOMES, type Ativa, type Linha } from "./dados";

/** O que o botão do Power BI envia para a página, no próprio link. */
export interface Pacote { ativa: Ativa; atualizado: string; linhas: Linha[]; }

/** Textos que se repetem em todo envio. Ficam nos dois lados para o link ser curto. Nome fora da lista também funciona.
 *  Mudou esta lista? Publique a página e atualize o visual juntos, ou os links deixam de abrir. */
const DICIONARIO = strToU8("ª Zona Eleitoral|Amparo do São Francisco|Aquidabã|Aracaju|Arauá|Areia Branca|Barra dos Coqueiros|Boquim|Brejo Grande|Campo do Brito|Canhoba|Canindé de São Francisco|Capela|Carira|Carmópolis|Cedro de São João|Cristinápolis|Cumbe|Divina Pastora|Estância|Feira Nova|Frei Paulo|Gararu|General Maynard|Graccho Cardoso|Ilha das Flores|Indiaroba|Itabaiana|Itabaianinha|Itabi|Itaporanga D'Ajuda|Japaratuba|Japoatã|Lagarto|Laranjeiras|Macambira|Malhada dos Bois|Malhador|Maruim|Moita Bonita|Monte Alegre de Sergipe|Muribeca|Neópolis|Nossa Senhora Aparecida|Nossa Senhora da Glória|Nossa Senhora das Dores|Nossa Senhora de Lourdes|Nossa Senhora do Socorro|Pacatuba|Pedra Mole|Pedrinhas|Pinhão|Pirambu|Porto da Folha|Poço Redondo|Poço Verde|Propriá|Riachuelo|Riachão do Dantas|Ribeirópolis|Rosário do Catete|Salgado|Santa Luzia do Itanhy|Santa Rosa de Lima|Santana do São Francisco|Santo Amaro das Brotas|Simão Dias|Siriri|São Cristóvão|São Domingos|São Francisco|São Miguel do Aleixo|Telha|Tobias Barreto|Tomar do Geru|Umbaúba|");
const LIMITE = 200000;             // bytes abertos: muito acima do normal, só para barrar links adulterados

const paraLink = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const doLink = (t: string) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const CHAVES = ["regular", "suspenso", "cancelado"] as const;

/** Formato 1: situação, data e uma linha por zona e município, com as quantidades em base 36. */
export function codificar({ ativa, atualizado, linhas }: Pacote): string {
    const corpo = linhas.map(l => [l.zona, l.municipio, ...[l.sem, l.com].flatMap(v => CHAVES.map(s => Math.round(v[s]).toString(36)))].join("|"));
    return "1" + paraLink(deflateSync(strToU8([ativa, atualizado, ...corpo].join("\n")), { level: 9, dictionary: DICIONARIO }));
}

export function decodificar(t: string): Pacote | null {
    try {
        if (t[0] !== "1" || t.length > 20000) return null;
        const aberto = inflateSync(doLink(t.slice(1)), { dictionary: DICIONARIO, out: new Uint8Array(LIMITE) });
        const [ativa, atualizado, ...corpo] = strFromU8(aberto).split("\n");
        if (!(ativa in NOMES) || !/^(\d\d\/\d\d\/\d{4})?$/.test(atualizado) || !corpo.length) return null;
        const linhas = corpo.map(x => {
            const [zona, municipio, ...q] = x.split("|"), n = q.map(v => parseInt(v, 36));
            if (n.length !== 6 || n.some(v => !Number.isSafeInteger(v) || v < 0)) throw new Error("linha inválida");
            return {
                zona: zona.slice(0, 60), municipio: municipio.slice(0, 60),
                sem: { regular: n[0], suspenso: n[1], cancelado: n[2] }, com: { regular: n[3], suspenso: n[4], cancelado: n[5] }
            };
        });
        return { ativa: ativa as Ativa, atualizado, linhas };
    } catch {
        return null;
    }
}
