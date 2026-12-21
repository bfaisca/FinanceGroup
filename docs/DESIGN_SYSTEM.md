# Design System — GroupFinance

Referência visual e de interação do frontend. Os valores vivem no código; este documento explica **por que** eles existem e **como** usá-los.

| Onde                                        | O quê                                                                 |
| ------------------------------------------- | --------------------------------------------------------------------- |
| `frontend/src/assets/styles/tokens.css`     | Tokens próprios (`--gf-*`): tipografia, espaço, raios, semântica, nav |
| `frontend/src/plugins/primevue.ts`          | Preset PrimeVue: escala de marca, neutros e tokens de componentes     |
| `frontend/src/components/charts/palette.ts` | Cores e “chrome” dos gráficos (claro e escuro)                        |
| `frontend/src/assets/styles/main.css`       | Base, utilitários e padrões globais (painéis, linhas, chips, tabelas) |

Regra geral: componentes usam tokens, nunca valores soltos de cor, raio ou sombra.

---

## 1. Diagnóstico (antes do redesenho)

O que motivou a revisão, tela por tela:

- **Geral**: visual de template (Aura padrão, azul/verde genéricos, fonte Inter), cartões com borda e sombra para tudo, hierarquia achatada (todo bloco pesava igual), vermelho em toda despesa (a tela parecia sempre em alerta).
- **Navegação**: dez itens soltos na mesma lista, sem agrupamento; “Nova movimentação” só existia em algumas telas.
- **Dashboard**: seis cartões de mesmo peso disputavam atenção; o saldo projetado não se destacava como o número principal; no celular a página tinha quase 5.000 px de altura; o donut de categorias era difícil de comparar.
- **Movimentações**: coluna “Origem” repetia “Individual” em quase todas as linhas; filtros ocupavam a tela inteira no celular; o período ativo não aparecia junto da contagem.
- **Contas**: cartões grandes para poucas informações; ações principais e destrutivas com o mesmo peso.
- **Cartões**: dia de fechamento e vencimento escondidos no meio do texto.
- **Grupos**: metadados (papel, membros) espalhados; quatro indicadores em cartões separados.
- **Relatórios / Parcelamentos**: mesmo problema de cartões repetidos e cores de gráfico sem relação com a semântica.
- **Configurações**: seção do Telegram sem a folha de estilo compartilhada (título desproporcional).
- **Bug encontrado**: abrir `?new=1` sem filtros apagava o período padrão (mês atual) da URL.

## 2. Direção visual

**Jabuticaba e ouro.** Um trilho de navegação escuro e arroxeado (`#22112c`) com um único acento dourado (`#e3b552`) para o item ativo e para a marca. O conteúdo fica em superfícies claras, quase brancas, com neutros levemente frios. A ousadia está em um só lugar (o trilho); o restante é quieto.

- **Tipografia**: Manrope Variable, uma família só, com pesos intermediários (450/550/650/750). Números grandes com tracking levemente negativo.
- **Dinheiro não grita**: despesas usam a cor de texto; receitas usam verde. Vermelho fica reservado para o que realmente pede atenção (atrasado, erro, ação destrutiva).
- **Projeção é sempre rotulada**: valores estimados levam a etiqueta tracejada `Projetado` (`.gf-projected-tag`) e uma legenda “Estimativa, não é o saldo bancário.”
- **Menos caixas**: listas são uma superfície com divisórias (`.gf-rows`), indicadores relacionados ficam numa faixa única (`MetricStrip`), não em cartões separados.
- **Sombra só no que flutua**: overlays e modais. Painéis usam borda de 1 px.

## 3. Tokens

### Cor

| Token                          | Claro     | Uso                                         |
| ------------------------------ | --------- | ------------------------------------------- |
| primária (`jabuticaba.700`)    | `#57316c` | Botões primários, links, foco               |
| `--gf-success` / `--gf-income` | `#17703f` | Receita, pago, recebido                     |
| `--gf-danger`                  | `#ad2f26` | Atrasado, erro, ações destrutivas           |
| `--gf-warning`                 | `#8a5300` | Pendente, alerta                            |
| `--gf-info`                    | `#275a99` | Previsto, informação                        |
| `--gf-projected`               | primária  | Valores estimados                           |
| `--gf-nav-bg`                  | `#22112c` | Trilho de navegação, painel do login        |
| `--gf-nav-accent`              | `#e3b552` | Item ativo, marca, contador de notificações |

Todas as cores de texto semânticas atendem contraste AA sobre a superfície. O tema escuro (`:root.app-dark`) redefine os mesmos tokens; a primária passa para `jabuticaba.300`.

Gráficos (`palette.ts`): receita `#2f8f5b`, despesa `#86579f`, resultado `#c48a1a`, pendente `#d4a24c`. Categorias usam a cor cadastrada; sem cor, `colorFor()` escolhe uma da paleta de reserva.

### Tipografia

`xs 12 · sm 13 · base 15 · md 17 · lg 22 · xl 28 · display 40` (px). Título de página = `xl`; título de seção = `md`; o número principal da tela (saldo projetado) = `display`.

### Espaço, raio, elevação

- Espaço em base 4: `--gf-space-1` (4 px) até `--gf-space-12` (48 px).
- Raios crescem com o elemento: `sm 5` (chips, barras), `md 8` (botões, campos), `lg 12` (painéis), `xl 16` (diálogos, login), `pill` (status).
- Sombras: `--gf-shadow-overlay` (menus, popovers) e `--gf-shadow-modal` (diálogos, drawers). Nada mais tem sombra.

### Layout

Sidebar 244 px (72 px recolhida no tablet), conteúdo até 1240 px. Breakpoints: celular < 768, tablet 768–1023, desktop ≥ 1024.

## 4. Componentes compartilhados

| Componente                           | Papel                                                                                                             |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `PageHeader`                         | Título, descrição, slots `before-title` (voltar), `meta` (chips) e `actions`                                      |
| `MetricStrip` + `FinancialCard`      | Faixa de indicadores com divisórias; cada célula tem ícone, rótulo, valor e etiqueta de projeção quando aplicável |
| `CategoryDot`                        | Ícone da categoria sobre um quadrado tingido com a cor dela (decorativo, `aria-hidden`)                           |
| `ToneChip` / `TransactionStatusChip` | Chips `.gf-chip` com tons `success/warning/danger/info/neutral`                                                   |
| `EmptyState`                         | Ícone, título, texto e ação, sem moldura                                                                          |
| `LoadingState`                       | Spinner ou, com `rows`, esqueleto em linhas                                                                       |
| `ChartPanel` / `BaseChart`           | Gráfico com “ver dados em tabela” acessível e chrome claro/escuro                                                 |
| `BrandLogo`                          | Monograma de duas moedas sobrepostas; `inverse` para fundos escuros                                               |
| `AppNav`                             | Navegação agrupada (Meu dinheiro, Planejamento, Compartilhado, Análise, Conta)                                    |

### Padrões CSS globais

- `.gf-panel` / `.surface-card`: superfície com borda e raio `lg`.
- `.gf-section-head`, `.gf-section-title`, `.gf-section-link`: cabeçalho de seção.
- `.gf-rows` / `.gf-row`: lista de linhas com divisórias (substitui listas de cartões).
- `.gf-projected-tag`: etiqueta de valor estimado.
- `.money--income` / `.money--expense`: cor de valores.
- `.gf-hint`: texto de ajuda.
- Tabelas PrimeVue ganham moldura própria; dentro de painel, diálogo ou drawer a moldura some (sem caixa dentro de caixa).

## 5. Padrões de UX

- **Uma ação principal por tela**, botão primário no cabeçalho. “Lançar” fica no topo de todas as telas (exceto Movimentações, que já tem o seu) e abre o formulário de nova movimentação.
- **Feedback**: toast curto após salvar, confirmação antes de ações destrutivas, mensagens de erro que dizem o que fazer.
- **Filtros recolhidos** por padrão; abrem sozinhos quando há filtro ativo, e o botão mostra quantos estão aplicados.
- **Período visível**: Dashboard e Movimentações mostram o período em texto junto do seletor/contagem.
- **Grupos**: gráficos separados para “quem cadastrou” e “quem pagou”; textos deixam claro que percentuais são informativos e não geram dívidas.
- **Celular**: tabelas viram linhas empilhadas; nenhuma função essencial some; menu em drawer com a mesma navegação.

## 6. Acessibilidade

- Foco visível em tudo (`2px` na cor primária), incluindo links do menu e o seletor de período.
- `aria-current="page"` no item ativo do menu; seções do menu com títulos reais (`h2`).
- Cor nunca é o único sinal: status têm ícone e texto; valores têm sinal (`+`/`−`) e texto para leitor de tela.
- Gráficos oferecem a mesma informação em tabela.
- `prefers-reduced-motion` desativa transições.
