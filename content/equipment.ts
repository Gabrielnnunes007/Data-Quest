/**
 * Equipment of the Personagem (Especificação Mestra §19, decision D8: equipment
 * is cosmetic; only the consumables in catalog.ts have game effects).
 *
 * 6 slots × 16 items = 96, in two waves of 8 per slot. First wave: 4 sold in
 * the shop (one per rarity) and 4 that only drop as loot (2 rare, 1 epic,
 * 1 legendary). Second wave (15/10): 2 in the shop (common, rare) and 6 loot
 * (2 rare, 2 epic, 2 legendary), so the shop stays within reach.
 * Every piece is unique: a repeated drop is paid back in coins. Ids are
 * forever: rename the text, never the id.
 */
export type Slot = 'arma' | 'armadura' | 'botas' | 'anel' | 'amuleto' | 'reliquia'
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary'

export interface EquipmentDef {
  id: string
  name: string
  description: string
  icon: string
  slot: Slot
  rarity: Rarity
  obtain: 'shop' | 'loot'
}

/** Shop price and minimum level by rarity. Loot is never sold; the price is its value for repeated drops. */
export const RARITY_PRICE: Record<Rarity, number> = { common: 150, rare: 400, epic: 900, legendary: 2000 }
export const RARITY_MIN_LEVEL: Record<Rarity, number> = { common: 1, rare: 10, epic: 15, legendary: 26 }

type Row = [id: string, name: string, description: string, icon: string]

function slotItems(slot: Slot, shop: [Row, Row, Row, Row], loot: [Row, Row, Row, Row]): EquipmentDef[] {
  const shopRarity: Rarity[] = ['common', 'rare', 'epic', 'legendary']
  const lootRarity: Rarity[] = ['rare', 'rare', 'epic', 'legendary']
  const make = (rows: Row[], rarities: Rarity[], obtain: 'shop' | 'loot') =>
    rows.map(([id, name, description, icon], i) => ({ id, name, description, icon, slot, rarity: rarities[i], obtain }))
  return [...make(shop, shopRarity, 'shop'), ...make(loot, lootRarity, 'loot')]
}

/** Second wave per slot: shop [common, rare], loot [rare, rare, epic, epic, legendary, legendary]. */
function secondWave(slot: Slot, shop: [Row, Row], loot: [Row, Row, Row, Row, Row, Row]): EquipmentDef[] {
  const make = (rows: Row[], rarities: Rarity[], obtain: 'shop' | 'loot') =>
    rows.map(([id, name, description, icon], i) => ({ id, name, description, icon, slot, rarity: rarities[i], obtain }))
  return [...make(shop, ['common', 'rare'], 'shop'), ...make(loot, ['rare', 'rare', 'epic', 'epic', 'legendary', 'legendary'], 'loot')]
}

export const equipment: EquipmentDef[] = [
  ...slotItems('arma', [
    ['arma-lamina-estudante', 'Lâmina de Estudante', 'Simples, afiada e honesta. Toda jornada começa com uma.', 'sword'],
    ['arma-cajado-select', 'Cajado do SELECT', 'Aponta exatamente as colunas que você pediu, e nenhuma a mais.', 'wand'],
    ['arma-espada-join', 'Espada do JOIN', 'Duas lâminas que só cortam onde as chaves se encontram.', 'swords'],
    ['arma-martelo-soberano', 'Martelo do Soberano', 'Forjado nas Janelas do reino: nenhum dado escapa do seu golpe.', 'hammer'],
  ], [
    ['arma-adaga-where', 'Adaga do WHERE', 'Espólio de chefe. Filtra o que importa em um único corte.', 'sword'],
    ['arma-machado-group', 'Machado do GROUP BY', 'Espólio de chefe. Divide a pilha em grupos e conta cada um.', 'axe'],
    ['arma-lanca-janela', 'Lança da Janela', 'Espólio épico. Enxerga a linha anterior e a seguinte ao mesmo tempo.', 'swords'],
    ['arma-lamina-primeiro-emprego', 'Lâmina do Primeiro Emprego', 'Espólio lendário. Dizem que ela abre qualquer porta de entrevista.', 'sword'],
  ]),
  ...slotItems('armadura', [
    ['armadura-tunica-aprendiz', 'Túnica de Aprendiz', 'Tecido leve, bolsos fundos e manchas de café.', 'shirt'],
    ['armadura-colete-dados', 'Colete de Dados', 'Costurado com planilhas limpas. Protege contra dados sujos.', 'shirt'],
    ['armadura-indices', 'Armadura de Índices', 'Cada placa aponta para a próxima: nenhuma busca percorre tudo.', 'shield'],
    ['armadura-couraca-normalizada', 'Couraça Normalizada', 'Sem redundância e sem fraquezas: a terceira forma normal em aço.', 'shield'],
  ], [
    ['armadura-manto-nevoa', 'Manto da Névoa', 'Espólio de chefe. Esconde o jogador de números inesperados.', 'ghost'],
    ['armadura-gibao-pandas', 'Gibão de Pandas', 'Espólio de chefe. Feito de DataFrames bem arrumados.', 'shirt'],
    ['armadura-cristal-cte', 'Armadura de Cristal CTE', 'Espólio épico. Cada camada é uma consulta que nomeia a próxima.', 'shield'],
    ['armadura-veste-data-master', 'Veste do Data Master', 'Espólio lendário. Só aparece para quem domina os três reinos.', 'crown'],
  ]),
  ...slotItems('botas', [
    ['botas-viajante', 'Botas de Viajante', 'Gastas nas pontas, prontas para a trilha de SQL.', 'footprints'],
    ['botas-pipeline', 'Botas do Pipeline', 'Cada passo leva ao seguinte, sem tropeçar no anterior.', 'footprints'],
    ['botas-cache', 'Botas Velozes do Cache', 'Lembram o caminho e não pedem a mesma rota duas vezes.', 'zap'],
    ['botas-vento-eterno', 'Botas do Vento Eterno', 'Passam por qualquer campo sem deixar rastro de erro.', 'bird'],
  ], [
    ['botas-sandalias-scroll', 'Sandálias do Scroll', 'Espólio de chefe. Descem a página sem pressa e sem perder a linha.', 'footprints'],
    ['botas-pantano-antigo', 'Botas do Pântano Antigo', 'Espólio de chefe. Atravessam dados sujos sem afundar.', 'footprints'],
    ['botas-eteras', 'Botas Etéreas', 'Espólio épico. Flutuam sobre qualquer duplicata.', 'ghost'],
    ['botas-marcha-incansavel', 'Botas da Marcha Incansável', 'Espólio lendário. Um dia de cada vez, todos os dias.', 'flame'],
  ]),
  ...slotItems('anel', [
    ['anel-latao', 'Anel de Latão', 'Barato, mas já diz que você tem uma jornada.', 'circle-dot'],
    ['anel-chave-primaria', 'Anel da Chave Primária', 'Único no reino: nenhum outro anel carrega o mesmo número.', 'key'],
    ['anel-safira', 'Anel de Safira', 'A pedra muda de tom conforme o gráfico que você está lendo.', 'gem'],
    ['anel-infinito', 'Anel do Infinito', 'Um laço sem fim, como um loop que você sabe quando parar.', 'infinity'],
  ], [
    ['anel-foreign-key', 'Anel da Chave Estrangeira', 'Espólio de chefe. Aponta sempre para o anel de outro dono.', 'key'],
    ['anel-mediana', 'Anel da Mediana', 'Espólio de chefe. Ignora os extremos e fica no meio justo.', 'circle-dot'],
    ['anel-esmeralda-grupo', 'Anel de Esmeralda', 'Espólio épico. Agrupa tudo o que brilha com a mesma cor.', 'gem'],
    ['anel-ouroboros', 'Anel do Ouroboros', 'Espólio lendário. Uma recursão que termina bem.', 'infinity'],
  ]),
  ...slotItems('amuleto', [
    ['amuleto-madeira', 'Amuleto de Madeira', 'Entalhado à mão, com a primeira consulta que você escreveu.', 'leaf'],
    ['amuleto-bussola', 'Amuleto da Bússola', 'Aponta para a próxima missão, mesmo em dia nublado.', 'compass'],
    ['amuleto-lua-dados', 'Amuleto da Lua de Dados', 'Cheia de registros, vazia de ruído.', 'moon'],
    ['amuleto-sol-dashboard', 'Amuleto do Sol do Dashboard', 'Ilumina o que importa e esconde o que só enfeita.', 'sun'],
  ], [
    ['amuleto-trevo', 'Trevo do Join Certo', 'Espólio de chefe. Raro: poucos acertam o join de primeira.', 'clover'],
    ['amuleto-coracao-bosque', 'Coração do Bosque', 'Espólio de chefe. Bate no ritmo de um loop bem escrito.', 'heart'],
    ['amuleto-olho-auditor', 'Olho do Auditor', 'Espólio épico. Vê o total que não bate antes de todo mundo.', 'eye'],
    ['amuleto-estrela-guilda', 'Estrela da Guilda', 'Espólio lendário. Entregue a quem conclui o que começa.', 'star'],
  ]),
  ...slotItems('reliquia', [
    ['reliquia-pergaminho', 'Pergaminho Antigo', 'A primeira anotação de todo estudante: "volte aqui amanhã".', 'scroll'],
    ['reliquia-cristal-consulta', 'Cristal de Consulta', 'Mostra o plano de execução de qualquer pergunta.', 'gem'],
    ['reliquia-ampulheta', 'Ampulheta da Ofensiva', 'A areia só cai se você continuar voltando.', 'hourglass'],
    ['reliquia-coroa-lenda', 'Coroa da Lenda dos Dados', 'Reservada a quem já conheceu todos os reinos.', 'crown'],
  ], [
    ['reliquia-lente', 'Lente do Detalhe', 'Espólio de chefe. Revela a coluna que todos esqueceram de checar.', 'glasses'],
    ['reliquia-grimorio-menor', 'Grimório Menor', 'Espólio de chefe. Cada página revisada vale uma caixa a mais.', 'book'],
    ['reliquia-telescopio', 'Telescópio dos Padrões', 'Espólio épico. Mostra a tendência antes de ela virar manchete.', 'telescope'],
    ['reliquia-pedra-filosofal', 'Pedra Filosofal dos Dados', 'Espólio lendário. Transforma ruído em decisão.', 'sparkles'],
  ]),

  // ---- Second wave (15/10): 8 more per slot, themed on Python, Power BI, statistics and career.
  // Only 2 per slot go to the shop (common and rare), so the whole game still pays most of the
  // shop (engine test, economy block); the other 6 widen the loot (2 rare, 2 epic, 2 legendary).
  ...secondWave('arma', [
    ['arma-varinha-pandas', 'Varinha do Pandas', 'Um .groupby() bem feito e o caos vira tabela.', 'wand'],
    ['arma-besta-api', 'Besta da API', 'Dispara requisições e volta com JSON fresco.', 'target'],
  ], [
    ['arma-faca-regex', 'Faca da Regex', 'Espólio de chefe. Corta exatamente o padrão que você escreveu.', 'sword'],
    ['arma-cajado-numpy', 'Cajado do NumPy', 'Espólio de chefe. Vetoriza qualquer loop que cruzar o caminho.', 'wand'],
    ['arma-machado-etl', 'Machado do ETL', 'Espólio épico. Extrai, transforma e carrega num golpe só.', 'axe'],
    ['arma-besta-power-query', 'Besta do Power Query', 'Espólio épico. Cada passo aplicado é uma flecha no alvo.', 'target'],
    ['arma-montante-dax', 'Montante do DAX', 'Espólio lendário. CALCULATE na lâmina, contexto de filtro no fio.', 'swords'],
    ['arma-martelo-modelo-estrela', 'Martelo do Modelo Estrela', 'Espólio lendário. Um fato no centro, dimensões em volta e nenhum relacionamento ambíguo.', 'hammer'],
  ]),
  ...secondWave('armadura', [
    ['armadura-capa-analista', 'Capa do Analista', 'Leve, discreta e com bolso para o caderno de consultas.', 'shirt'],
    ['armadura-elmo-dashboard', 'Traje do Dashboard', 'Visão de cima: o KPI no centro e o ruído do lado de fora.', 'shield'],
  ], [
    ['armadura-colete-rest', 'Colete REST', 'Espólio de chefe. Resiste a timeouts e a erros 500.', 'shirt'],
    ['armadura-capuz-ingles', 'Traje do Inglês Técnico', 'Espólio de chefe. Entende documentação em qualquer reino.', 'ghost'],
    ['armadura-manto-estatistico', 'Manto Estatístico', 'Espólio épico. Bordado com intervalos de confiança.', 'ghost'],
    ['armadura-placas-indices-compostos', 'Placas dos Índices Compostos', 'Espólio épico. Duas colunas, uma busca, nenhum full scan.', 'shield'],
    ['armadura-armadura-senior', 'Armadura do Sênior', 'Espólio lendário. Forjada em revisões de código e prazos apertados.', 'crown'],
    ['armadura-manto-cientista', 'Manto do Cientista de Dados', 'Espólio lendário. Reservado a quem vai do SELECT ao modelo.', 'crown'],
  ]),
  ...secondWave('botas', [
    ['botas-couro-cru', 'Botas de Couro Cru', 'Para quem ainda está limpando os primeiros dados.', 'footprints'],
    ['botas-sprint', 'Botas do Sprint', 'Duas semanas de passos firmes.', 'zap'],
  ], [
    ['botas-desvio-padrao', 'Botas do Desvio Padrão', 'Espólio de chefe. Nunca se afastam demais da média.', 'footprints'],
    ['botas-avaliacao-preguicosa', 'Botas da Avaliação Preguiçosa', 'Espólio de chefe. Só andam quando alguém precisa do resultado.', 'ghost'],
    ['botas-git', 'Botas do Git', 'Espólio épico. Cada passo vira commit; nenhum se perde.', 'git'],
    ['botas-streaming', 'Botas do Streaming', 'Espólio épico. Nunca param: processam o caminho em tempo real.', 'bolt'],
    ['botas-sete-leguas', 'Botas de Sete Léguas', 'Espólio lendário. Atravessam um reino inteiro numa sessão de estudo.', 'bird'],
    ['botas-ofensiva-eterna', 'Botas da Ofensiva Eterna', 'Espólio lendário. Cem dias sem apagar a chama.', 'flame'],
  ]),
  ...secondWave('anel', [
    ['anel-cobre', 'Anel de Cobre', 'Simples, mas brilha quando você acerta de primeira.', 'circle-dot'],
    ['anel-indice', 'Anel do Índice', 'Encontra qualquer registro sem varrer a tabela.', 'key'],
  ], [
    ['anel-null', 'Anel do NULL', 'Espólio de chefe. Ninguém sabe o que tem dentro, nem ele.', 'circle-dot'],
    ['anel-chave-composta', 'Anel da Chave Composta', 'Espólio de chefe. Duas pedras que só valem juntas.', 'key'],
    ['anel-ametista', 'Anel de Ametista', 'Espólio épico. A pedra muda de cor junto com o contexto de filtro.', 'gem'],
    ['anel-rubi-outlier', 'Anel do Rubi Outlier', 'Espólio épico. Brilha longe de todos os outros.', 'gem'],
    ['anel-recursao', 'Anel da Recursão', 'Espólio lendário. Um anel dentro de um anel dentro de um anel.', 'infinity'],
    ['anel-percentil-99', 'Anel do Percentil 99', 'Espólio lendário. Melhor que quase tudo que já foi medido.', 'star'],
  ]),
  ...secondWave('amuleto', [
    ['amuleto-semente', 'Amuleto da Semente', 'Plantado no primeiro dia; cresce a cada revisão.', 'leaf'],
    ['amuleto-grafico', 'Amuleto do Gráfico', 'Mostra a tendência antes de você perguntar.', 'chart-line'],
  ], [
    ['amuleto-serpente', 'Amuleto da Serpente', 'Espólio de chefe. Sussurra a indentação certa.', 'python'],
    ['amuleto-banco', 'Amuleto do Banco de Dados', 'Espólio de chefe. Guarda tudo, mas só entrega o que você consulta.', 'database'],
    ['amuleto-globo', 'Amuleto do Globo', 'Espólio épico. Abre portas em vagas de qualquer país.', 'globe'],
    ['amuleto-insight', 'Amuleto do Insight', 'Espólio épico. Acende quando o número finalmente faz sentido.', 'bulb'],
    ['amuleto-medalha-vaga', 'Medalha da Primeira Vaga', 'Espólio lendário. Quem a carrega já passou da entrevista técnica.', 'award'],
    ['amuleto-coroa-miniatura', 'Coroa em Miniatura', 'Espólio lendário. Prova de que você reina sobre os três reinos.', 'crown'],
  ]),
  ...secondWave('reliquia', [
    ['reliquia-caderno', 'Caderno de Consultas', 'Cada página, uma pergunta de negócio respondida.', 'book'],
    ['reliquia-bandeira', 'Bandeira do Portfólio', 'Fincada no GitHub, visível de longe.', 'flag'],
  ], [
    ['reliquia-pergaminho-sql', 'Pergaminho do SQL Antigo', 'Espólio de chefe. Escrito antes das funções de janela.', 'scroll'],
    ['reliquia-oculos-eda', 'Óculos da Análise Exploratória', 'Espólio de chefe. Mostram a distribuição antes do primeiro gráfico.', 'glasses'],
    ['reliquia-castelo', 'Castelo de BI', 'Espólio épico. Um dashboard tão bem feito que se sustenta sozinho.', 'castle'],
    ['reliquia-portal', 'Portal dos Dados', 'Espólio épico. Liga qualquer fonte a qualquer destino.', 'gate'],
    ['reliquia-trofeu', 'Troféu do Hackathon', 'Espólio lendário. Feito em 48 horas, lembrado por anos.', 'award'],
    ['reliquia-coracao', 'Coração do Data Realm', 'Espólio lendário. Bate no ritmo de cada estudo concluído.', 'heart'],
  ]),
]
