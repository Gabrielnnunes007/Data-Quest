import type { BossDef } from './types.ts'

/**
 * Guardians of the Python Forest. Every objective is checked against the
 * result of pandas code: column objectives are matched by key, resultset
 * objectives compare the whole list (order does not matter).
 */

const HINT_COSTS = [10, 20, 30, 60] as const
const hints = (...items: [string, string][]) => items.map(([title, body], i) => ({ title, body, cost: HINT_COSTS[i] }))

export const serpentOfIndentation: BossDef = {
  id: 'serpent-of-indentation',
  kind: 'python',
  name: 'A Serpente da Indentação',
  epithet: 'Guardiã das Primeiras Raízes',
  theme: 'Fundamentos de Python: funções, laços, dicionários',
  artKey: 'serpent:python:def',
  dataset: 'forest',
  difficulty: 'easy',
  xpReward: 200,
  coinReward: 80,
  description: 'Uma serpente que se enrola em blocos de código. Um espaço fora do lugar e ela dá o bote.',
  lore: 'A Serpente nasceu do primeiro script esquecido na floresta. Ela respeita quem escreve funções claras e despreza quem copia e cola a mesma conta dez vezes.',
  problem: `A Serpente quer ver se você domina o básico de Python sobre os dados da floresta (harvests, species, collectors).

• Por espécie (species_id): o preço por kg com a taxa de 10% da guilda (price_kg x 1,1).
• Por colheita (harvest_id): o porte, 'grande' quando kg for 8 ou mais e 'pequena' nos outros casos.
• Por coletor (collector_id): o nome em letras MAIÚSCULAS.
• Por espécie (species_id): quantos caracteres tem o nome.
• Uma lista (uma coluna) com as zonas que aparecem em harvests, sem repetição.

Deixe cada resposta em \`resultado\`. Envie quantas tentativas quiser.`,
  objectives: [
    { id: 'serpent-tax', label: 'Taxa da guilda', description: 'price_kg x 1,1, por species_id.', damage: 20, mode: 'column', keyColumns: ['species_id'], skill: 'Operações com colunas', recoveryStage: 'py-basics', solution: "resultado = species.assign(v=species['price_kg'] * 1.1)[['species_id', 'v']]", solutionColumn: 'v' },
    { id: 'serpent-size', label: 'Porte das colheitas', description: "'grande' (kg >= 8) ou 'pequena', por harvest_id.", damage: 20, mode: 'column', keyColumns: ['harvest_id'], skill: 'Funções e condicionais', recoveryStage: 'py-basics', solution: "def porte(kg):\n    return 'grande' if kg >= 8 else 'pequena'\n\nresultado = harvests.assign(v=harvests['kg'].apply(porte))[['harvest_id', 'v']]", solutionColumn: 'v' },
    { id: 'serpent-upper', label: 'Nomes em maiúsculas', description: 'Nome em maiúsculas, por collector_id.', damage: 20, mode: 'column', keyColumns: ['collector_id'], skill: 'Métodos de string', recoveryStage: 'py-basics', solution: "resultado = collectors.assign(v=collectors['name'].str.upper())[['collector_id', 'v']]", solutionColumn: 'v' },
    { id: 'serpent-len', label: 'Tamanho dos nomes', description: 'Caracteres do nome, por species_id.', damage: 20, mode: 'column', keyColumns: ['species_id'], skill: 'len e list comprehension', recoveryStage: 'py-basics', solution: "resultado = species.assign(v=[len(n) for n in species['name']])[['species_id', 'v']]", solutionColumn: 'v' },
    { id: 'serpent-zones', label: 'Zonas da floresta', description: 'Zonas de harvests, sem repetição.', damage: 20, mode: 'resultset', skill: 'Conjuntos / unique', recoveryStage: 'py-basics', solution: "resultado = sorted(set(harvests['zone']))" },
  ],
  hints: hints(
    ['A chave sempre junto', 'Para cada item com "por ...", devolva um DataFrame com a coluna de id e a coluna da resposta, por exemplo species[["species_id"]] mais uma coluna nova.'],
    ['Funções aplicadas', 'Uma função def porte(kg) com if/else pode ser aplicada a uma coluna inteira com .apply(porte).'],
    ['Strings em série', 'Colunas de texto têm o acessor .str: .str.upper(), .str.len(). Para listas sem repetição, set() ou .unique().'],
    ['Solução parcial', "species['com_taxa'] = species['price_kg'] * 1.1\nresultado = species[['species_id', 'com_taxa']]\n\nRepita a ideia para porte, nomes e zonas."],
  ),
}

export const columnGolem: BossDef = {
  id: 'column-golem',
  kind: 'python',
  name: 'O Golem das Colunas',
  epithet: 'Feito de Séries Empilhadas',
  theme: 'DataFrames: seleção, colunas calculadas, inspeção',
  artKey: 'golem:python:df',
  dataset: 'forest',
  difficulty: 'easy',
  xpReward: 210,
  coinReward: 85,
  description: 'Cada bloco do golem é uma coluna. Selecione a errada e ele desaba sobre você.',
  lore: 'O Golem foi montado com as primeiras planilhas da guilda. Ele só obedece a quem sabe exatamente qual coluna pegar e como criar uma nova.',
  problem: `O Golem testa sua leitura dos DataFrames da floresta.

• Por colheita (harvest_id): o valor efetivo por kg (value / kg).
• Por colheita (harvest_id): a taxa de 5% que a guilda cobra sobre value.
• Por coletor (collector_id): a guilda (guild).
• Por espécie (species_id): a categoria (category).
• Quantas linhas tem a tabela harvests (um número).`,
  objectives: [
    { id: 'golem-price-kg', label: 'Valor por kg', description: 'value / kg, por harvest_id.', damage: 20, mode: 'column', keyColumns: ['harvest_id'], skill: 'Colunas calculadas', recoveryStage: 'py-dataframes', solution: "resultado = harvests.assign(v=harvests['value'] / harvests['kg'])[['harvest_id', 'v']]", solutionColumn: 'v' },
    { id: 'golem-fee', label: 'Taxa da guilda', description: '5% de value, por harvest_id.', damage: 20, mode: 'column', keyColumns: ['harvest_id'], skill: 'Colunas calculadas', recoveryStage: 'py-dataframes', solution: "resultado = harvests.assign(v=harvests['value'] * 0.05)[['harvest_id', 'v']]", solutionColumn: 'v' },
    { id: 'golem-guild', label: 'Guildas', description: 'guild, por collector_id.', damage: 20, mode: 'column', keyColumns: ['collector_id'], skill: 'Selecionar colunas', recoveryStage: 'py-dataframes', solution: "resultado = collectors[['collector_id', 'guild']].rename(columns={'guild': 'v'})", solutionColumn: 'v' },
    { id: 'golem-category', label: 'Categorias', description: 'category, por species_id.', damage: 20, mode: 'column', keyColumns: ['species_id'], skill: 'Selecionar colunas', recoveryStage: 'py-dataframes', solution: "resultado = species[['species_id', 'category']].rename(columns={'category': 'v'})", solutionColumn: 'v' },
    { id: 'golem-rows', label: 'Tamanho do registro', description: 'Número de linhas de harvests.', damage: 20, mode: 'resultset', skill: 'shape / len', recoveryStage: 'py-dataframes', solution: 'resultado = len(harvests)' },
  ],
  hints: hints(
    ['Dois colchetes', 'df[["a", "b"]] devolve um DataFrame com as colunas pedidas. Sempre traga o id junto da informação.'],
    ['Contas entre colunas', 'Operações entre colunas são feitas linha a linha: harvests["value"] / harvests["kg"].'],
    ['Tamanho', 'len(df) ou df.shape[0] dão o número de linhas.'],
    ['Solução parcial', "harvests['valor_kg'] = harvests['value'] / harvests['kg']\nharvests['taxa'] = harvests['value'] * 0.05\nresultado = harvests[['harvest_id', 'valor_kg', 'taxa']]"],
  ),
}

export const sieveWitch: BossDef = {
  id: 'sieve-witch',
  kind: 'python',
  name: 'A Bruxa da Peneira',
  epithet: 'Senhora das Máscaras Booleanas',
  theme: 'Filtros: máscaras booleanas, isin, between, str.contains, isna',
  artKey: 'witch:python:[?]',
  dataset: 'forest',
  difficulty: 'easy',
  xpReward: 220,
  coinReward: 85,
  description: 'Ela peneira a floresta linha por linha. Quem esquece um parêntese vê a lista inteira virar pó.',
  lore: 'A Bruxa costurou sua peneira com condições: & para "e", | para "ou", ~ para "não". Cada furo errado deixa passar uma linha que não devia.',
  problem: `A Bruxa quer cinco listas exatas, cada uma com UMA coluna (o id pedido). A ordem não importa.

1. harvest_id das colheitas do 'Vale Sombrio' com kg acima de 8.
2. species_id das espécies das categorias 'Fungo' ou 'Resina'.
3. harvest_id das colheitas feitas em março de 2026.
4. order_id dos pedidos ainda não entregues (delivered_on vazio).
5. collector_id dos coletores cujo nome contém "ar" (sem diferenciar maiúsculas).`,
  objectives: [
    { id: 'sieve-vale', label: 'Colheitas pesadas do Vale', description: "Vale Sombrio e kg > 8.", damage: 20, mode: 'resultset', skill: 'Máscara com &', recoveryStage: 'py-filters', solution: "resultado = harvests[(harvests['zone'] == 'Vale Sombrio') & (harvests['kg'] > 8)]['harvest_id']" },
    { id: 'sieve-categories', label: 'Fungos e resinas', description: "Categorias Fungo ou Resina.", damage: 20, mode: 'resultset', skill: 'isin', recoveryStage: 'py-filters', solution: "resultado = species[species['category'].isin(['Fungo', 'Resina'])]['species_id']" },
    { id: 'sieve-march', label: 'Colheitas de março', description: 'Março de 2026.', damage: 20, mode: 'resultset', skill: 'between em datas', recoveryStage: 'py-filters', solution: "resultado = harvests[harvests['harvest_date'].between('2026-03-01', '2026-03-31')]['harvest_id']" },
    { id: 'sieve-open-orders', label: 'Pedidos pendentes', description: 'delivered_on vazio.', damage: 20, mode: 'resultset', skill: 'isna', recoveryStage: 'py-filters', solution: "resultado = orders[orders['delivered_on'].isna()]['order_id']" },
    { id: 'sieve-names', label: 'Nomes com "ar"', description: 'Nomes que contêm "ar".', damage: 20, mode: 'resultset', skill: 'str.contains', recoveryStage: 'py-filters', solution: "resultado = collectors[collectors['name'].str.contains('ar', case=False)]['collector_id']" },
  ],
  hints: hints(
    ['Uma coluna só', 'A Bruxa compara a lista inteira. Selecione apenas a coluna de id no final: df[mascara]["harvest_id"].'],
    ['Parênteses salvam vidas', 'Em pandas, cada condição vai entre parênteses: (cond1) & (cond2). Sem eles, a precedência do & quebra o filtro.'],
    ['Ferramentas da peneira', 'isin([...]) para listas de valores, between(início, fim) para intervalos (inclusive), isna() para vazios e str.contains(texto, case=False) para trechos de texto.'],
    ['Solução parcial', "mascara = (harvests['zone'] == 'Vale Sombrio') & (harvests['kg'] > 8)\nresultado = harvests[mascara]['harvest_id']"],
  ),
}

export const knightOfOrder: BossDef = {
  id: 'knight-of-order',
  kind: 'python',
  name: 'O Cavaleiro da Ordem Natural',
  epithet: 'Juiz dos Rankings da Floresta',
  theme: 'Ordenação: sort_values, nlargest, nsmallest, rank',
  artKey: 'knight:python:↓',
  dataset: 'forest',
  difficulty: 'easy',
  xpReward: 230,
  coinReward: 90,
  description: 'Um cavaleiro de casca de árvore que só cede passagem a quem sabe quem vem primeiro.',
  lore: 'Nos torneios da floresta, o Cavaleiro decide quem sobe ao pódio. Ele odeia rankings sem critério e listas cortadas no lugar errado.',
  problem: `O Cavaleiro exige cinco rankings.

1. Lista (uma coluna, species_id): as 3 espécies de maior preço por kg.
2. Lista (uma coluna, harvest_id): as 5 colheitas de maior valor (value).
3. Lista (uma coluna, collector_id): os 3 coletores mais antigos na guilda (joined_on).
4. Por espécie (species_id): a posição no ranking de preço por kg (1 = mais cara).
5. Lista (uma coluna, harvest_id): as 4 colheitas com menos kg na 'Clareira Dourada'.`,
  objectives: [
    { id: 'pyknight-top-species', label: 'As mais valiosas', description: '3 espécies de maior price_kg.', damage: 20, mode: 'resultset', skill: 'nlargest', recoveryStage: 'py-sorting', solution: "resultado = species.nlargest(3, 'price_kg')['species_id']" },
    { id: 'pyknight-top-harvests', label: 'Colheitas de ouro', description: '5 colheitas de maior value.', damage: 20, mode: 'resultset', skill: 'sort_values + head', recoveryStage: 'py-sorting', solution: "resultado = harvests.sort_values('value', ascending=False).head(5)['harvest_id']" },
    { id: 'pyknight-veterans', label: 'Veteranos', description: '3 coletores mais antigos.', damage: 20, mode: 'resultset', skill: 'Ordenar datas', recoveryStage: 'py-sorting', solution: "resultado = collectors.nsmallest(3, 'joined_on')['collector_id']" },
    { id: 'pyknight-rank', label: 'Ranking de preço', description: 'Posição por price_kg (1 = mais cara).', damage: 20, mode: 'column', keyColumns: ['species_id'], skill: 'rank', recoveryStage: 'py-sorting', solution: "resultado = species.assign(v=species['price_kg'].rank(ascending=False).astype(int))[['species_id', 'v']]", solutionColumn: 'v' },
    { id: 'pyknight-light', label: 'As mais leves da Clareira', description: '4 colheitas com menos kg na Clareira Dourada.', damage: 20, mode: 'resultset', skill: 'Filtro + nsmallest', recoveryStage: 'py-sorting', solution: "resultado = harvests[harvests['zone'] == 'Clareira Dourada'].nsmallest(4, 'kg')['harvest_id']" },
  ],
  hints: hints(
    ['Ordenar e cortar', 'sort_values(coluna, ascending=False).head(n) ou df.nlargest(n, coluna) dão o top N.'],
    ['Mais antigo = menor data', 'Datas também se ordenam: o mais antigo é o menor joined_on (nsmallest).'],
    ['Posição sem ordenar a tabela', 'Series.rank(ascending=False) devolve a posição de cada linha. Converta para int se quiser números inteiros.'],
    ['Solução parcial', "resultado = species.nlargest(3, 'price_kg')['species_id']\n\nspecies['posicao'] = species['price_kg'].rank(ascending=False)"],
  ),
}

export const aggregatorAutomaton: BossDef = {
  id: 'aggregator-automaton',
  kind: 'python',
  name: 'O Autômato Agregador',
  epithet: 'Máquina de Resumir a Floresta',
  theme: 'groupby, agg, size, nunique',
  artKey: 'automaton:python:Σ',
  dataset: 'forest',
  difficulty: 'medium',
  xpReward: 250,
  coinReward: 95,
  description: 'Uma engrenagem viva que transforma milhares de folhas em poucos números. Ela só respeita quem escolhe o nível certo de resumo.',
  lore: 'O Autômato foi construído pela guilda para fechar o caixa de cada estação. Ele devora quem confunde contar linhas com contar valores diferentes.',
  problem: `O Autômato pede os resumos da temporada (tabela harvests).

• Por zona (zone): o total de kg colhido.
• Por coletor (collector_id): o número de colheitas.
• Por espécie (species_id): a média de kg por colheita.
• Por zona (zone): o valor médio por colheita (value).
• Por zona (zone): quantas espécies diferentes foram colhidas.`,
  objectives: [
    { id: 'automaton-kg', label: 'Peso por zona', description: 'Soma de kg, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'groupby + sum', recoveryStage: 'py-groupby', solution: "resultado = harvests.groupby('zone', as_index=False).agg(v=('kg', 'sum'))", solutionColumn: 'v' },
    { id: 'automaton-count', label: 'Colheitas por coletor', description: 'Número de colheitas, por collector_id.', damage: 20, mode: 'column', keyColumns: ['collector_id'], skill: 'groupby + size', recoveryStage: 'py-groupby', solution: "resultado = harvests.groupby('collector_id').size().reset_index(name='v')", solutionColumn: 'v' },
    { id: 'automaton-mean', label: 'Média por espécie', description: 'Média de kg, por species_id.', damage: 20, mode: 'column', keyColumns: ['species_id'], skill: 'groupby + mean', recoveryStage: 'py-groupby', solution: "resultado = harvests.groupby('species_id', as_index=False).agg(v=('kg', 'mean'))", solutionColumn: 'v' },
    { id: 'automaton-ticket', label: 'Valor médio por zona', description: 'Média de value, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'groupby + mean', recoveryStage: 'py-groupby', solution: "resultado = harvests.groupby('zone', as_index=False).agg(v=('value', 'mean'))", solutionColumn: 'v' },
    { id: 'automaton-variety', label: 'Variedade por zona', description: 'Espécies distintas, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'nunique', recoveryStage: 'py-groupby', solution: "resultado = harvests.groupby('zone', as_index=False).agg(v=('species_id', 'nunique'))", solutionColumn: 'v' },
  ],
  hints: hints(
    ['Uma linha por grupo', 'groupby("zone") junta as linhas de cada zona. Depois escolha a função: sum, mean, size, nunique.'],
    ['Várias métricas de uma vez', 'Named aggregation: .agg(total_kg=("kg", "sum"), media_valor=("value", "mean"), especies=("species_id", "nunique")).'],
    ['Índice ou coluna?', 'Use as_index=False ou .reset_index() para que zone vire uma coluna do resultado.'],
    ['Solução parcial', "resultado = harvests.groupby('zone', as_index=False).agg(\n    total_kg=('kg', 'sum'),\n    especies=('species_id', 'nunique'),\n)"],
  ),
}

export const swampWraith: BossDef = {
  id: 'swamp-wraith',
  kind: 'python',
  name: 'O Espectro do Pântano',
  epithet: 'Feito de Registros Encharcados',
  theme: 'Limpeza: duplicatas, nulos, strings, tipos',
  artKey: 'wraith:python:NaN',
  dataset: 'forest',
  difficulty: 'medium',
  xpReward: 260,
  coinReward: 100,
  description: 'O caderno de campo caiu no pântano e virou este espectro. Cada dado sujo é uma parte do corpo dele.',
  lore: 'Nomes em caixa alta, quilos escritos com vírgula, linhas copiadas duas vezes, notas que nunca foram dadas. O Espectro só se desfaz quando o caderno volta a ser confiável.',
  problem: `O caderno de campo (field_log) está um caos. Em todos os itens, primeiro remova as linhas duplicadas exatas. Padronize coletores com strip + title (ex.: "Ayla Musgo"), zonas com strip, espaços repetidos trocados por um só, title e "B. Norte" virando "Bosque Norte", e kg com strip, vírgula trocada por ponto e pd.to_numeric(errors="coerce").

• Quantas linhas duplicadas exatas existem no caderno (um número).
• Por coletor padronizado (collector): o total de kg válido.
• Por zona padronizada (zone): a média de kg válido.
• Por coletor padronizado (collector): quantos registros têm kg inválido (que virou nulo). Coletores sem nenhum inválido aparecem com 0.
• Por nota (quality, com nulos preenchidos como "sem nota"): o total de kg válido.`,
  objectives: [
    { id: 'wraith-dups', label: 'Cópias fantasmas', description: 'Número de duplicatas exatas.', damage: 20, mode: 'resultset', skill: 'duplicated', recoveryStage: 'py-cleaning', solution: 'resultado = int(field_log.duplicated().sum())' },
    { id: 'wraith-collector-kg', label: 'Peso por coletor', description: 'Soma de kg válido, por coletor padronizado.', damage: 20, mode: 'column', keyColumns: ['collector'], skill: 'Padronizar texto + to_numeric', recoveryStage: 'py-cleaning', solution: "fl = field_log.drop_duplicates().copy()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl.dropna(subset=['kg']).groupby('collector', as_index=False).agg(v=('kg', 'sum'))", solutionColumn: 'v' },
    { id: 'wraith-zone-mean', label: 'Média por zona', description: 'Média de kg válido, por zona padronizada.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'Padronizar categorias', recoveryStage: 'py-cleaning', solution: "fl = field_log.drop_duplicates().copy()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl.groupby('zone', as_index=False).agg(v=('kg', 'mean'))", solutionColumn: 'v' },
    { id: 'wraith-invalid', label: 'Quilos ilegíveis', description: 'Registros com kg inválido, por coletor padronizado.', damage: 20, mode: 'column', keyColumns: ['collector'], skill: 'isna + agregação', recoveryStage: 'py-cleaning', solution: "fl = field_log.drop_duplicates().copy()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl.assign(inv=fl['kg'].isna()).groupby('collector', as_index=False).agg(v=('inv', 'sum'))", solutionColumn: 'v' },
    { id: 'wraith-quality', label: 'Peso por nota', description: 'Soma de kg válido, por quality (nulos = "sem nota").', damage: 20, mode: 'column', keyColumns: ['quality'], skill: 'fillna', recoveryStage: 'py-cleaning', solution: "fl = field_log.drop_duplicates().copy()\nfl['quality'] = fl['quality'].fillna('sem nota')\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl.groupby('quality', as_index=False).agg(v=('kg', 'sum'))", solutionColumn: 'v' },
  ],
  hints: hints(
    ['A ordem da limpeza', 'Remova duplicatas primeiro, depois padronize textos, converta tipos e só então agrupe. Limpar depois de agrupar não funciona.'],
    ['Quilos que são texto', 'kg chega como texto ("4,1", " 9.7 ", "n/d"). strip, replace(",", ".") e pd.to_numeric(..., errors="coerce") transformam o que é número e deixam NaN no resto.'],
    ['Contar inválidos', 'kg.isna() vira True/False; somar booleanos conta os True. Agrupe essa coluna por coletor para manter também quem tem 0.'],
    ['Solução parcial', "fl = field_log.drop_duplicates().copy()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl.groupby('collector', as_index=False)['kg'].sum()"],
  ),
}

export const twoFacedMask: BossDef = {
  id: 'two-faced-mask',
  kind: 'python',
  name: 'A Máscara de Duas Faces',
  epithet: 'Guardiã das Junções',
  theme: 'merge, how=, indicator, concat',
  artKey: 'mask:python:⋈',
  dataset: 'forest',
  difficulty: 'medium',
  xpReward: 270,
  coinReward: 100,
  description: 'Uma face olha para a esquerda, a outra para a direita. Quem junta as tabelas do jeito errado perde linhas sem perceber.',
  lore: 'A Máscara une os registros da guilda: coletores, espécies e colheitas de dois anos. Ela sabe exatamente quem ficou de fora de cada junção.',
  problem: `A Máscara testa suas junções (harvests, species, collectors, harvests_2025).

• Por categoria (category): o valor total colhido (harvests com species).
• Por guilda (guild): o total de kg colhido (harvests com collectors).
• Lista (uma coluna, collector_id): coletores que não têm nenhuma colheita em harvests.
• Lista (uma coluna, species_id): espécies que aparecem em harvests mas não existem no catálogo species.
• Por zona (zone): o total de kg somando harvests e harvests_2025 (empilhe as duas tabelas).`,
  objectives: [
    { id: 'mask-category', label: 'Valor por categoria', description: 'Soma de value, por category.', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'merge inner', recoveryStage: 'py-merge', solution: "m = harvests.merge(species, on='species_id')\nresultado = m.groupby('category', as_index=False).agg(v=('value', 'sum'))", solutionColumn: 'v' },
    { id: 'mask-guild', label: 'Peso por guilda', description: 'Soma de kg, por guild.', damage: 20, mode: 'column', keyColumns: ['guild'], skill: 'merge', recoveryStage: 'py-merge', solution: "m = harvests.merge(collectors, on='collector_id')\nresultado = m.groupby('guild', as_index=False).agg(v=('kg', 'sum'))", solutionColumn: 'v' },
    { id: 'mask-idle', label: 'Coletores parados', description: 'Coletores sem colheitas.', damage: 20, mode: 'resultset', skill: 'Anti-join (how="left", indicator)', recoveryStage: 'py-merge', solution: "m = collectors.merge(harvests[['collector_id']].drop_duplicates(), on='collector_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'left_only']['collector_id']" },
    { id: 'mask-unknown', label: 'Espécies sem catálogo', description: 'species_id de harvests fora de species.', damage: 20, mode: 'resultset', skill: 'isin negado', recoveryStage: 'py-merge', solution: "resultado = harvests.loc[~harvests['species_id'].isin(species['species_id']), 'species_id'].drop_duplicates()" },
    { id: 'mask-two-years', label: 'Dois anos de floresta', description: 'kg de harvests + harvests_2025, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'concat', recoveryStage: 'py-merge', solution: "todas = pd.concat([harvests, harvests_2025], ignore_index=True)\nresultado = todas.groupby('zone', as_index=False).agg(v=('kg', 'sum'))", solutionColumn: 'v' },
  ],
  hints: hints(
    ['Qual chave?', 'harvests se liga a species por species_id e a collectors por collector_id. merge(..., on="chave").'],
    ['Quem ficou de fora', 'how="left" com indicator=True cria a coluna _merge; "left_only" marca quem não encontrou par. ~serie.isin(outra) também resolve.'],
    ['Empilhar não é juntar', 'Tabelas com as mesmas colunas se empilham com pd.concat([a, b]). merge é para juntar colunas de tabelas diferentes.'],
    ['Solução parcial', "m = harvests.merge(species, on='species_id')\nresultado = m.groupby('category', as_index=False)['value'].sum()\n\ntodas = pd.concat([harvests, harvests_2025])"],
  ),
}

export const sapSerpent: BossDef = {
  id: 'sap-serpent',
  kind: 'python',
  name: 'A Serpente de Seiva',
  epithet: 'A Que Marca as Estações',
  theme: 'Datas: dt accessor, períodos, diferenças',
  artKey: 'serpent:python:dt',
  dataset: 'forest',
  difficulty: 'medium',
  xpReward: 280,
  coinReward: 105,
  description: 'Uma serpente cujos anéis são meses. Ela escorre devagar, mas nunca perde a conta dos dias.',
  lore: 'A Serpente de Seiva mede o tempo pela resina que escorre das árvores. Quem confunde dias com meses fica preso nela para sempre.',
  problem: `A Serpente quer a linha do tempo da floresta (harvests e orders).

• Por mês (mes, no formato 'YYYY-MM'): o valor total colhido.
• Por pedido entregue (order_id): quantos dias se passaram entre ordered_on e delivered_on. Só pedidos com delivered_on preenchido.
• Por coletor (collector_id): a data da primeira colheita.
• Por status do pedido (status): a média de dias entre ordered_on e shipped_on, considerando só os pedidos já enviados.
• Por zona (zone): quantas colheitas aconteceram em sábado ou domingo.`,
  objectives: [
    { id: 'sap-monthly', label: 'Valor mensal', description: "Soma de value por mês ('YYYY-MM').", damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'dt.strftime / to_period', recoveryStage: 'py-dates', solution: "resultado = harvests.assign(mes=harvests['harvest_date'].dt.strftime('%Y-%m')).groupby('mes', as_index=False).agg(v=('value', 'sum'))", solutionColumn: 'v' },
    { id: 'sap-delivery', label: 'Tempo de entrega', description: 'Dias entre pedido e entrega, por order_id.', damage: 20, mode: 'column', keyColumns: ['order_id'], skill: 'Diferença de datas (dt.days)', recoveryStage: 'py-dates', solution: "o = orders.dropna(subset=['delivered_on'])\nresultado = o.assign(v=(o['delivered_on'] - o['ordered_on']).dt.days)[['order_id', 'v']]", solutionColumn: 'v' },
    { id: 'sap-first', label: 'Primeira colheita', description: 'Data da primeira colheita, por collector_id.', damage: 20, mode: 'column', keyColumns: ['collector_id'], skill: 'min em datas', recoveryStage: 'py-dates', solution: "resultado = harvests.groupby('collector_id', as_index=False).agg(v=('harvest_date', 'min'))", solutionColumn: 'v' },
    { id: 'sap-ship', label: 'Tempo de envio', description: 'Média de dias até o envio, por status.', damage: 20, mode: 'column', keyColumns: ['status'], skill: 'Diferença de datas + groupby', recoveryStage: 'py-dates', solution: "o = orders.dropna(subset=['shipped_on'])\nresultado = o.assign(d=(o['shipped_on'] - o['ordered_on']).dt.days).groupby('status', as_index=False).agg(v=('d', 'mean'))", solutionColumn: 'v' },
    { id: 'sap-weekend', label: 'Colheitas de fim de semana', description: 'Colheitas em sábado/domingo, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'dt.dayofweek', recoveryStage: 'py-dates', solution: "resultado = harvests.assign(fds=harvests['harvest_date'].dt.dayofweek >= 5).groupby('zone', as_index=False).agg(v=('fds', 'sum'))", solutionColumn: 'v' },
  ],
  hints: hints(
    ['As datas já são datas', 'As colunas de data chegam como datetime64. Use o acessor .dt: .dt.strftime("%Y-%m"), .dt.dayofweek, .dt.month.'],
    ['Subtrair datas', 'Data menos data é um Timedelta; .dt.days transforma em número de dias.'],
    ['Fim de semana', 'dt.dayofweek vai de 0 (segunda) a 6 (domingo). Sábado e domingo são >= 5. Some os True por zona para manter as zonas com 0.'],
    ['Solução parcial', "harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')\nresultado = harvests.groupby('mes', as_index=False)['value'].sum()"],
  ),
}

export const loomGolem: BossDef = {
  id: 'loom-golem',
  kind: 'python',
  name: 'O Golem do Tear',
  epithet: 'Tecelão de Linhas e Colunas',
  theme: 'pivot_table, crosstab, melt',
  artKey: 'golem:python:⊞',
  dataset: 'forest',
  difficulty: 'medium',
  xpReward: 290,
  coinReward: 110,
  description: 'Ele tece tabelas largas em compridas e compridas em largas. Quem perde o fio vira parte do tecido.',
  lore: 'O Golem do Tear monta os quadros que o Conselho da floresta pendura na parede: zonas nas linhas, categorias nas colunas, nenhum buraco sem um zero.',
  problem: `O Golem quer uma tabela dinâmica: zonas nas linhas e categorias de espécie nas colunas, com a soma de kg (junte harvests com species; colheitas de espécies fora do catálogo ficam de fora; use 0 onde não houver colheita).

• Por zona (zone): kg de Fungo.
• Por zona (zone): kg de Erva.
• Por zona (zone): kg de Resina.
• Por zona (zone): kg de Fruto.

E uma tabela cruzada: por categoria (category), o número de colheitas no 'Bosque Norte'.`,
  objectives: [
    { id: 'loom-fungo', label: 'Fungos por zona', description: 'kg de Fungo, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'pivot_table', recoveryStage: 'py-reshape', solution: "m = harvests.merge(species, on='species_id')\nresultado = m.pivot_table(index='zone', columns='category', values='kg', aggfunc='sum', fill_value=0).reset_index()", solutionColumn: 'Fungo' },
    { id: 'loom-erva', label: 'Ervas por zona', description: 'kg de Erva, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'pivot_table', recoveryStage: 'py-reshape', solution: "m = harvests.merge(species, on='species_id')\nresultado = m.pivot_table(index='zone', columns='category', values='kg', aggfunc='sum', fill_value=0).reset_index()", solutionColumn: 'Erva' },
    { id: 'loom-resina', label: 'Resinas por zona', description: 'kg de Resina, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'pivot_table', recoveryStage: 'py-reshape', solution: "m = harvests.merge(species, on='species_id')\nresultado = m.pivot_table(index='zone', columns='category', values='kg', aggfunc='sum', fill_value=0).reset_index()", solutionColumn: 'Resina' },
    { id: 'loom-fruto', label: 'Frutos por zona', description: 'kg de Fruto, por zone.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'pivot_table', recoveryStage: 'py-reshape', solution: "m = harvests.merge(species, on='species_id')\nresultado = m.pivot_table(index='zone', columns='category', values='kg', aggfunc='sum', fill_value=0).reset_index()", solutionColumn: 'Fruto' },
    { id: 'loom-crosstab', label: 'Bosque Norte por categoria', description: 'Colheitas no Bosque Norte, por category.', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'crosstab', recoveryStage: 'py-reshape', solution: "m = harvests.merge(species, on='species_id')\nresultado = pd.crosstab(m['category'], m['zone']).reset_index()", solutionColumn: 'Bosque Norte' },
  ],
  hints: hints(
    ['Largo ou comprido?', 'pivot_table(index="zone", columns="category", values="kg", aggfunc="sum") transforma linhas em colunas. Cada coluna de categoria é uma resposta.'],
    ['Nenhum buraco', 'fill_value=0 troca as combinações sem colheita por 0. Depois, reset_index() traz zone de volta como coluna.'],
    ['Contagem cruzada', 'pd.crosstab(linhas, colunas) conta ocorrências de cada combinação. Use category nas linhas e zone nas colunas.'],
    ['Solução parcial', "m = harvests.merge(species, on='species_id')\nresultado = m.pivot_table(index='zone', columns='category', values='kg',\n                           aggfunc='sum', fill_value=0).reset_index()"],
  ),
}

export const pythonFinalBoss: BossDef = {
  id: 'python-final-boss',
  kind: 'python',
  name: 'A Árvore-Mãe Corrompida',
  epithet: 'Guardiã Final da Python Forest',
  theme: 'Tudo: limpeza, merge, groupby, datas e reshape em análise de negócio',
  artKey: 'dragon:final:py',
  dataset: 'forest',
  difficulty: 'hard',
  xpReward: 500,
  coinReward: 200,
  description: 'A raiz de toda a floresta foi corrompida por dados sem dono. Só uma análise completa devolve a vida a ela.',
  lore: 'A Árvore-Mãe guarda a memória de cada colheita, cada pedido e cada coletor. Para curá-la, você precisa responder ao Conselho sem nenhuma pista de qual função usar.',
  problem: `O Conselho da floresta quer o relatório final da temporada (jan-jun/2026).

• Por coletor (collector_id), entre os que colheram: a participação no valor total colhido, em % (0 a 100).
• Por zona (zone): o mês de maior valor colhido, no formato 'YYYY-MM'.
• Por espécie do catálogo (species_id de 1 a 12): o crescimento de kg do 2º trimestre (abr-jun) sobre o 1º (jan-mar), em %.
• Por cliente (client): quantos pedidos levaram mais de 7 dias entre ordered_on e delivered_on. Inclua todos os clientes, com 0 quando não houver.
• Por guilda (guild): o valor médio por colheita.`,
  objectives: [
    { id: 'tree-share', label: 'Participação dos coletores', description: '% do valor total, por collector_id.', damage: 20, mode: 'column', keyColumns: ['collector_id'], skill: 'Percentual do total', recoveryStage: 'py-groupby', solution: "t = harvests.groupby('collector_id', as_index=False)['value'].sum()\nresultado = t.assign(v=100 * t['value'] / t['value'].sum())[['collector_id', 'v']]", solutionColumn: 'v' },
    { id: 'tree-best-month', label: 'Melhor mês de cada zona', description: "Mês de maior valor ('YYYY-MM'), por zone.", damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'groupby + idxmax', recoveryStage: 'py-dates', solution: "m = harvests.assign(mes=harvests['harvest_date'].dt.strftime('%Y-%m')).groupby(['zone', 'mes'], as_index=False)['value'].sum()\nresultado = m.loc[m.groupby('zone')['value'].idxmax(), ['zone', 'mes']].rename(columns={'mes': 'v'})", solutionColumn: 'v' },
    { id: 'tree-growth', label: 'Crescimento por espécie', description: '% de crescimento de kg Q2 sobre Q1, por species_id.', damage: 20, mode: 'column', keyColumns: ['species_id'], skill: 'Comparar períodos', recoveryStage: 'py-reshape', solution: "h = harvests[harvests['species_id'].isin(species['species_id'])]\nq = h.assign(tri=np.where(h['harvest_date'].dt.month <= 3, 'q1', 'q2')).pivot_table(index='species_id', columns='tri', values='kg', aggfunc='sum').reset_index()\nresultado = q.assign(v=100 * (q['q2'] - q['q1']) / q['q1'])[['species_id', 'v']]", solutionColumn: 'v' },
    { id: 'tree-late', label: 'Entregas lentas', description: 'Pedidos com mais de 7 dias, por client.', damage: 20, mode: 'column', keyColumns: ['client'], skill: 'Datas + contagem condicional', recoveryStage: 'py-dates', solution: "dias = (orders['delivered_on'] - orders['ordered_on']).dt.days\nresultado = orders.assign(lento=dias > 7).groupby('client', as_index=False).agg(v=('lento', 'sum'))", solutionColumn: 'v' },
    { id: 'tree-guild', label: 'Valor médio por guilda', description: 'Média de value por colheita, por guild.', damage: 20, mode: 'column', keyColumns: ['guild'], skill: 'merge + groupby', recoveryStage: 'py-merge', solution: "m = harvests.merge(collectors, on='collector_id')\nresultado = m.groupby('guild', as_index=False).agg(v=('value', 'mean'))", solutionColumn: 'v' },
  ],
  hints: hints(
    ['Desenhe a tabela final', 'Antes de codar, escreva a granularidade de cada resposta (coletor, zona, espécie, cliente, guilda) e de quais tabelas ela depende.'],
    ['O maior de cada grupo', 'Agrupe por zona e mês, some o valor e use groupby("zone")["value"].idxmax() para achar a linha do maior mês de cada zona.'],
    ['Dois trimestres lado a lado', 'Crie uma coluna "q1"/"q2" com np.where(mes <= 3, ...) e faça pivot_table com as duas colunas. Depois (q2 - q1) / q1 * 100.'],
    ['Solução parcial', "total = harvests.groupby('collector_id', as_index=False)['value'].sum()\ntotal['pct'] = 100 * total['value'] / total['value'].sum()\n\ndias = (orders['delivered_on'] - orders['ordered_on']).dt.days\norders['lento'] = dias > 7"],
  ),
}
