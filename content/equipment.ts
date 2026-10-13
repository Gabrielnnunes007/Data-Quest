/**
 * Equipment of the Personagem (Especificação Mestra §19, decision D8: equipment
 * is cosmetic; only the consumables in catalog.ts have game effects).
 *
 * 6 slots × 8 items = 48. Per slot: 4 sold in the shop (one per rarity) and 4
 * that only drop as loot (2 rare, 1 epic, 1 legendary). Every piece is unique:
 * a repeated drop is paid back in coins. Ids are forever: rename the text,
 * never the id.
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
]
