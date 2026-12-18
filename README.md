# Relatório em PDF do painel

Página React que recebe os números do painel Atendimentos ELO, monta o PDF no navegador e oferece o download. Hoje gera o relatório de **Eleitores sem Biometria**.

## Como funciona

1. O botão **Gerar PDF** do painel abre esta página com os números depois do `#` do endereço.
2. O navegador não envia essa parte ao servidor. A página também não guarda dados.
3. A pessoa escolhe o que incluir: resumo geral, por zona eleitoral e por município. Os três vêm marcados.
4. O PDF é montado na hora, com os filtros que estavam na tela.

Não há servidor nem chave de acesso. O repositório é público: **não coloque aqui dados de eleitores nem arquivos `.pbix`**.

## Rodar no computador

Precisa do Node.js 22 ou mais novo.

    npm install
    npm run dev        # abre em http://localhost:5173
    npm test           # confere o formato do link
    npm run build      # confere os tipos e gera a pasta dist

Para ver um relatório com números inventados, abra:

    http://localhost:5173/#1K0pNL81JLOIyMNQHIiMDIzMuQyxFBbQcqEiuKa1JzqwxNDFJr0mvrLFI5rK0xFTuW5qXmXx4bQEwOIE5Lb_GAAjNa8wqDWqSa0wB

## Publicar

Em **Settings > Pages**, escolha **GitHub Actions** em **Source**. É só uma vez. Depois, cada push na `master` testa e publica sozinho em:

    https://paulosergio-0.github.io/Relatorio-PDF-dashboard/

Para usar outro site, rode `npm run build` e envie o conteúdo de `dist`. Depois, troque o endereço no botão do painel.

## Código

| Arquivo | O que faz |
|---|---|
| `src/Pagina.tsx` | A tela: resumo, download e prévia |
| `src/biometria/Relatorio.tsx` | O PDF, em componentes do `@react-pdf/renderer` |
| `src/biometria/partes.ts` | As partes que a pessoa pode escolher |
| `src/biometria/textos.ts` | Título, avisos e cores |
| `src/biometria/gerar.tsx` | Cria o arquivo e o nome |
| `src/biometria/codigo.ts` | Lê os números que vêm no link |
| `src/biometria/dados.ts` | Somas, grupos e formatos |

`codigo.ts` e `dados.ts` são iguais aos do botão do Power BI. Se mudar um lado, mude o outro e publique juntos.

## Limitação

Os números vêm no link, então alguém pode montar um link com valores falsos. Por isso o PDF pede para conferir os valores no painel. Para eliminar esse risco, a página teria de buscar os dados de uma fonte publicada pelo TRE.
