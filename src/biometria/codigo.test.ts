import { expect, test } from "vitest";
import { codificar, decodificar, type Pacote } from "./codigo";

// Números inventados.
const pacote: Pacote = {
    ativa: "regular", atualizado: "01/01/2026",
    linhas: [
        { zona: "1ª Zona Eleitoral", municipio: "Aracaju", sem: { regular: 1200, suspenso: 30, cancelado: 450 }, com: { regular: 52000, suspenso: 610, cancelado: 300 } },
        { zona: "99ª Zona Eleitoral", municipio: "Município Novo", sem: { regular: 0, suspenso: 0, cancelado: 7 }, com: { regular: 9000, suspenso: 12, cancelado: 5 } }
    ]
};

test("o link volta com os mesmos números", () => {
    const codigo = codificar(pacote);
    expect(decodificar(codigo)).toEqual(pacote);
    expect(encodeURIComponent(codigo)).toBe(codigo);
});

test("link vazio, cortado ou de outra versão é recusado", () => {
    const codigo = codificar(pacote);
    for (const ruim of ["", "1", "1abc", codigo.slice(0, -12), "2" + codigo.slice(1)]) expect(decodificar(ruim)).toBeNull();
});

/** Se este teste falhar, os links do botão publicado deixam de abrir: atualize o visual junto. */
test("o formato continua igual ao do botão", () => {
    expect(decodificar("1K0pNL81JLOIyMNQHIiMDIzMuQyxFBbQcqEiuKa1JzqwxNDFJr0mvrLFI5rK0xFTuW5qXmXx4bQEwOIE5Lb_GAAjNa8wqDWqSa0wB")).toEqual(pacote);
});
