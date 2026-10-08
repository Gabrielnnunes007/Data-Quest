import type { BossDef } from './types.ts'

// Bosses da campanha Power BI City. Power BI não roda no navegador, então todos são
// quiz: um caso de negócio com contexto (tabela/código) e 5 perguntas de raciocínio.

export const theArchitect: BossDef = {
  id: 'pbi-the-architect',
  kind: 'quiz',
  name: 'The Architect',
  epithet: 'Construtor de Estrelas Tortas',
  theme: 'Modelagem / star schema',
  artKey: 'golem:powerbi:PK',
  difficulty: 'easy',
  xpReward: 200,
  coinReward: 80,
  description:
    'Um golem de concreto e cabos que ergueu metade dos prédios de Power BI City. Todos parecem firmes, até alguém tentar filtrar alguma coisa.',
  lore:
    'The Architect liga qualquer tabela a qualquer tabela, em qualquer direção. Seus modelos funcionam na demonstração e desabam na primeira reunião de diretoria. Ele só cai diante de quem enxerga a estrela escondida no caos.',
  problem: `A rede Neon Mart importou para o Power BI a tabela de vendas e a tabela de lojas abaixo. O relatório "Vendas por Região" mostra uma linha estranha chamada "(Em branco)" e o diretor quer explicações.

Modelo atual:
• fVendas (tabela abaixo): uma linha por pedido.
• dLoja (no bloco de código): uma linha por loja, com a região.
• dProduto e dCalendario também existem e se ligam a fVendas.

Responda às perguntas do caso. Cada resposta certa causa 20 de dano.`,
  context: {
    table: {
      caption: 'fVendas',
      columns: ['ID_Pedido', 'ID_Loja', 'ID_Produto', 'Valor'],
      rows: [
        [1001, 1, 10, 120],
        [1002, 2, 12, 80],
        [1003, 5, 10, 45],
        [1004, 3, 15, 200],
        [1005, 1, 12, 60],
        [1006, 7, 18, 30],
        [1007, 4, 10, 150],
        [1008, 5, 15, 25],
      ],
    },
    code: {
      language: 'text',
      source: `dLoja
ID_Loja | Loja        | Regiao
1       | Neon Centro | Sul
2       | Neon Porto  | Sudeste
3       | Neon Vale   | Sul
4       | Neon Duna   | Nordeste`,
    },
  },
  objectives: [
    {
      id: 'pbi-the-architect-relationship',
      label: 'O elo certo',
      description: 'Configurar a relação entre dLoja e fVendas.',
      damage: 20,
      mode: 'choice',
      skill: 'Cardinalidade e direção de filtro',
      recoveryStage: 'pbi-model',
      question: 'Como deve ser configurado o relacionamento entre dLoja e fVendas?',
      options: [
        'Muitos-para-muitos, direção Ambas, para garantir que todo filtro funcione',
        'Um-para-um entre dLoja[ID_Loja] e fVendas[ID_Pedido]',
        'Um (dLoja[ID_Loja]) para muitos (fVendas[ID_Loja]), filtro único da dimensão para a fato',
        'Muitos (dLoja) para um (fVendas), filtro da fato para a dimensão',
      ],
      correct: 2,
    },
    {
      id: 'pbi-the-architect-blank',
      label: 'O fantasma em branco',
      description: 'Quanto vale a linha "(Em branco)" do visual.',
      damage: 20,
      mode: 'answer',
      skill: 'Integridade referencial',
      recoveryStage: 'pbi-model',
      question: 'No visual de Vendas (soma de Valor) por dLoja[Regiao], quanto aparece na linha "(Em branco)"?',
      answers: [100],
      format: 'number',
    },
    {
      id: 'pbi-the-architect-diagnosis',
      label: 'A causa da ruína',
      description: 'Explicar por que a linha em branco existe.',
      damage: 20,
      mode: 'choice',
      skill: 'Integridade referencial',
      recoveryStage: 'pbi-model',
      question: 'Qual é a causa da linha "(Em branco)" e a correção adequada?',
      options: [
        'Há lojas na fato (5 e 7) que não existem em dLoja; a dimensão precisa receber essas lojas (ou a origem precisa ser corrigida)',
        'A direção do filtro está errada; basta trocar para Ambas',
        'A coluna Valor tem nulos; basta substituir por zero no Power Query',
        'O visual está sem a medida certa; basta trocar soma por contagem',
      ],
      correct: 0,
    },
    {
      id: 'pbi-the-architect-south',
      label: 'Peso do Sul',
      description: 'Total de vendas da região Sul.',
      damage: 20,
      mode: 'answer',
      skill: 'Propagação de filtro dimensão → fato',
      recoveryStage: 'pbi-model',
      question: 'Com o relacionamento correto, quanto o visual mostra de Vendas para a região Sul?',
      answers: [380],
      format: 'number',
    },
    {
      id: 'pbi-the-architect-shortcut',
      label: 'O atalho proibido',
      description: 'Avaliar a proposta de um colega para o modelo.',
      damage: 20,
      mode: 'choice',
      skill: 'Star schema',
      recoveryStage: 'pbi-model',
      question: 'Um colega sugere trazer Regiao e Loja para dentro de fVendas (mesclando no Power Query) e apagar dLoja, "para ter uma tabela só". Qual é a melhor resposta?',
      options: [
        'Ótima ideia: uma tabela única sempre é mais rápida e simples no Power BI',
        'Indiferente: o Power BI trata tabela única e star schema da mesma forma',
        'Só funciona se todos os relacionamentos forem bidirecionais',
        'Melhor manter o star schema: atributos descritivos ficam na dimensão, a fato fica estreita e o DAX (filtros, ALL, inteligência de tempo) fica mais previsível',
      ],
      correct: 3,
    },
  ],
  hints: [
    { title: 'Quem descreve, quem mede', cost: 10, body: 'Uma tabela tem uma linha por evento (pedido) e números para somar. A outra tem uma linha por coisa (loja) e textos para filtrar. Qual lado é o "um"?' },
    { title: 'Siga as chaves', cost: 20, body: 'Compare cada ID_Loja de fVendas com a lista de dLoja. Toda linha da fato que não encontra par na dimensão vai parar em um grupo sem nome.' },
    { title: 'Some por grupo', cost: 30, body: 'Separe as linhas da fato em três baldes: lojas do Sul (1 e 3), lojas de outras regiões e lojas que não existem em dLoja. Some Valor em cada balde.' },
    { title: 'Quase lá', cost: 60, body: 'As lojas 5 e 7 não estão em dLoja: os pedidos 1003, 1006 e 1008 caem em "(Em branco)". O Sul é formado pelos pedidos das lojas 1 e 3 (1001, 1004 e 1005).' },
  ],
}

export const theAlchemist: BossDef = {
  id: 'pbi-the-alchemist',
  kind: 'quiz',
  name: 'The Alchemist',
  epithet: 'Destiladora de Planilhas',
  theme: 'Power Query / M',
  artKey: 'witch:powerbi:M',
  difficulty: 'easy',
  xpReward: 210,
  coinReward: 85,
  description:
    'Uma bruxa que vive no subsolo da cidade, transformando planilhas tortas em tabelas limpas. Ou em veneno, quando alguém erra uma etapa.',
  lore:
    'Ninguém entrega dados limpos à The Alchemist. Ela recebe planilhas com meses nas colunas, células vazias e preços em outro arquivo, e exige que cada etapa aplicada seja feita com intenção.',
  problem: `O time comercial manda todo mês a planilha abaixo: uma linha por produto e uma coluna por mês com a quantidade vendida (célula vazia = null). Os preços vêm de outra consulta, Precos (no bloco de código), que só tem P01, P02 e P03.

Você escreveu esta consulta:
1. Fonte = planilha abaixo
2. Unpivot: selecionar Produto e "Transformar Outras Colunas em Linhas" (colunas Atributo e Valor, renomeadas para Mes e Qtd)
3. Mesclar com Precos por Produto, Junção Externa Esquerda, e expandir Preco
4. Coluna personalizada Receita = [Qtd] * [Preco]

Responda às perguntas do caso.`,
  context: {
    table: {
      caption: 'Planilha Vendas_Trimestre (quantidades)',
      columns: ['Produto', 'Jan', 'Fev', 'Mar'],
      rows: [
        ['P01', 10, 12, null],
        ['P02', 5, null, 8],
        ['P03', 7, 9, 11],
        ['P04', null, null, 4],
      ],
    },
    code: {
      language: 'text',
      source: `Precos
Produto | Preco
P01     | 20
P02     | 50
P03     | 10

// Etapas 2 a 4 em M
Unpivot = Table.UnpivotOtherColumns(Fonte, {"Produto"}, "Mes", "Qtd"),
Mesclado = Table.NestedJoin(Unpivot, {"Produto"}, Precos, {"Produto"}, "P", JoinKind.LeftOuter),
Expandido = Table.ExpandTableColumn(Mesclado, "P", {"Preco"}),
Receita = Table.AddColumn(Expandido, "Receita", each [Qtd] * [Preco], type number)`,
    },
  },
  objectives: [
    {
      id: 'pbi-the-alchemist-rows',
      label: 'Linhas destiladas',
      description: 'Quantas linhas existem depois do unpivot.',
      damage: 20,
      mode: 'answer',
      skill: 'Unpivot',
      recoveryStage: 'pbi-power-query',
      question: 'Quantas linhas a consulta tem logo após a etapa de unpivot (etapa 2)?',
      answers: [8],
      format: 'number',
    },
    {
      id: 'pbi-the-alchemist-revenue',
      label: 'Ouro do trimestre',
      description: 'Soma da coluna Receita.',
      damage: 20,
      mode: 'answer',
      skill: 'Mesclar e colunas personalizadas',
      recoveryStage: 'pbi-power-query',
      question: 'Qual é a soma da coluna Receita no fim da consulta? (Lembre que null multiplicado por número dá null, e a soma ignora null.)',
      answers: [1360],
      format: 'number',
    },
    {
      id: 'pbi-the-alchemist-anti',
      label: 'Os sem preço',
      description: 'Encontrar produtos sem preço cadastrado.',
      damage: 20,
      mode: 'choice',
      skill: 'Tipos de junção',
      recoveryStage: 'pbi-power-query',
      question: 'O financeiro quer uma consulta só com os produtos vendidos que NÃO têm preço cadastrado. Qual tipo de junção na mesclagem com Precos entrega isso diretamente?',
      options: [
        'Junção Interna',
        'Anti Esquerda',
        'Externa Completa',
        'Acrescentar Precos abaixo da tabela de vendas',
      ],
      correct: 1,
    },
    {
      id: 'pbi-the-alchemist-date',
      label: 'O tempo perdido',
      description: 'Preparar a coluna de mês para o modelo.',
      damage: 20,
      mode: 'choice',
      skill: 'Tipos de dados e colunas personalizadas',
      recoveryStage: 'pbi-power-query',
      question: 'Depois do unpivot, a coluna Mes tem os textos "Jan", "Fev" e "Mar". Qual é a melhor preparação para relacionar essa tabela com a dCalendario?',
      options: [
        'Deixar como texto e relacionar Mes com dCalendario[NomeMes]',
        'Classificar Mes em ordem alfabética para o eixo ficar correto',
        'Criar no Power Query uma coluna Data com o primeiro dia de cada mês (ex.: 01/01/2026), tipada como Data, e relacioná-la com dCalendario[Data]',
        'Converter Mes para número inteiro direto, sem mapeamento',
      ],
      correct: 2,
    },
    {
      id: 'pbi-the-alchemist-april',
      label: 'A planilha de abril',
      description: 'Garantir que a consulta aguente uma coluna nova.',
      damage: 20,
      mode: 'choice',
      skill: 'Consultas robustas',
      recoveryStage: 'pbi-power-query',
      question: 'Em abril a planilha vai ganhar a coluna "Abr". O que acontece com a sua etapa 2?',
      options: [
        'Ela incorpora Abr automaticamente, porque transforma em linhas todas as colunas exceto Produto',
        'Ela quebra com erro, porque a lista de colunas foi fixada no código',
        'Ela ignora Abr até alguém editar a etapa',
        'Ela transforma Produto em linhas também',
      ],
      correct: 0,
    },
  ],
  hints: [
    { title: 'Linhas que somem', cost: 10, body: 'Unpivot gera uma linha por par (produto, mês). Mas preste atenção ao que o Power Query faz com células null nessa operação.' },
    { title: 'Junções e nulls', cost: 20, body: 'Na junção externa esquerda, um produto sem par em Precos continua na tabela, mas com Preco = null. Qualquer conta com null resulta em null.' },
    { title: 'Monte a tabela longa', cost: 30, body: 'Escreva as linhas longas: P01 tem 2 meses preenchidos, P02 tem 2, P03 tem 3, P04 tem 1. Depois multiplique a quantidade de cada produto pelo seu preço.' },
    { title: 'Quase lá', cost: 60, body: 'Some as quantidades por produto: P01 = 22, P02 = 13, P03 = 27, P04 = 4 (sem preço). Multiplique pelos preços e some só os que têm preço.' },
  ],
}

export const theAbacus: BossDef = {
  id: 'pbi-the-abacus',
  kind: 'quiz',
  name: 'The Abacus',
  epithet: 'Autômato das Contas Tortas',
  theme: 'DAX básico / medidas',
  artKey: 'automaton:powerbi:Σ',
  difficulty: 'medium',
  xpReward: 230,
  coinReward: 90,
  description:
    'Um autômato de bronze com mil contas girando no peito. Ele calcula rápido e erra com convicção sempre que alguém confunde coluna com medida.',
  lore:
    'The Abacus foi construído para somar o faturamento da cidade, mas alguém o programou com SUM onde deveria haver SUMX. Desde então ele multiplica médias, divide por zero e apresenta tudo em cartões bonitos.',
  problem: `A livraria-loja Prisma quer um painel com as medidas abaixo. A tabela fPedidos (abaixo) tem uma linha por pedido: quantidade, preço unitário e desconto (0,1 = 10%).

Medidas e colunas do modelo (bloco de código):
• Receita: SUMX linha a linha, considerando o desconto.
• Clientes: contagem distinta de clientes.
• Faixa: coluna calculada que marca pedidos de preço alto.

Responda às perguntas do caso. Valores podem ter até 2 casas decimais.`,
  context: {
    table: {
      caption: 'fPedidos',
      columns: ['Pedido', 'Cliente', 'Categoria', 'Qtd', 'Preco', 'Desconto'],
      rows: [
        ['P1', 'Lia', 'Eletrônicos', 1, 1500, 0],
        ['P2', 'Rui', 'Livros', 3, 40, 0],
        ['P3', 'Lia', 'Livros', 2, 40, 0.1],
        ['P4', 'Mia', 'Eletrônicos', 2, 900, 0.05],
        ['P5', 'Rui', 'Eletrônicos', 1, 1500, 0],
        ['P6', 'Téo', 'Casa', 4, 75, 0],
        ['P7', 'Mia', 'Casa', 1, 75, 0],
        ['P8', 'Lia', 'Casa', 2, 75, 0.2],
      ],
    },
    code: {
      language: 'dax',
      source: `Receita =
SUMX ( fPedidos, fPedidos[Qtd] * fPedidos[Preco] * ( 1 - fPedidos[Desconto] ) )

Clientes = DISTINCTCOUNT ( fPedidos[Cliente] )

Receita por Cliente = DIVIDE ( [Receita], [Clientes] )

-- coluna calculada em fPedidos
Faixa = IF ( fPedidos[Preco] >= 500, "Premium", "Padrão" )`,
    },
  },
  objectives: [
    {
      id: 'pbi-the-abacus-revenue',
      label: 'A conta verdadeira',
      description: 'Receita total do cartão.',
      damage: 20,
      mode: 'answer',
      skill: 'Iteradores (SUMX)',
      recoveryStage: 'pbi-dax-basics',
      question: 'Qual valor o cartão com a medida [Receita] mostra, sem nenhum filtro?',
      answers: [5397],
      format: 'number',
    },
    {
      id: 'pbi-the-abacus-per-customer',
      label: 'Valor de cada alma',
      description: 'Receita por cliente no total.',
      damage: 20,
      mode: 'answer',
      skill: 'DIVIDE e DISTINCTCOUNT',
      recoveryStage: 'pbi-dax-basics',
      question: 'Qual valor o cartão com [Receita por Cliente] mostra, sem filtros?',
      answers: [1349.25],
      format: 'number',
    },
    {
      id: 'pbi-the-abacus-wrong',
      label: 'A engrenagem torta',
      description: 'Diagnosticar uma medida errada.',
      damage: 20,
      mode: 'choice',
      skill: 'Contexto de linha',
      recoveryStage: 'pbi-dax-basics',
      question: 'Um estagiário criou Receita Rápida = SUM(fPedidos[Qtd]) * SUM(fPedidos[Preco]). Por que ela está errada?',
      options: [
        'Porque SUM não aceita colunas numéricas com decimais',
        'Porque multiplica totais já agregados: soma as quantidades e os preços separadamente, em vez de multiplicar linha a linha e depois somar',
        'Porque medidas não podem multiplicar duas funções',
        'Ela está certa; só falta aplicar o desconto',
      ],
      correct: 1,
    },
    {
      id: 'pbi-the-abacus-premium',
      label: 'A faixa dourada',
      description: 'Receita dos pedidos Premium.',
      damage: 20,
      mode: 'answer',
      skill: 'Colunas calculadas como eixo/filtro',
      recoveryStage: 'pbi-dax-basics',
      question: 'Num gráfico de [Receita] por fPedidos[Faixa], qual valor aparece na barra "Premium"?',
      answers: [4710],
      format: 'number',
    },
    {
      id: 'pbi-the-abacus-divide',
      label: 'Divisão pelo vazio',
      description: 'Entender o comportamento do DIVIDE.',
      damage: 20,
      mode: 'choice',
      skill: 'DIVIDE',
      recoveryStage: 'pbi-dax-basics',
      question: 'Num visual por Categoria que inclui uma categoria nova sem pedidos (Clientes = 0 ou em branco), o que [Receita por Cliente] retorna para ela?',
      options: [
        'Um erro de divisão por zero que quebra o visual',
        'Zero',
        'Infinito',
        'BLANK (em branco), porque DIVIDE trata denominador zero ou vazio sem erro',
      ],
      correct: 3,
    },
  ],
  hints: [
    { title: 'Linha a linha', cost: 10, body: 'SUMX percorre fPedidos e calcula a expressão em cada linha (contexto de linha). Só depois soma os resultados.' },
    { title: 'Contando gente', cost: 20, body: 'DISTINCTCOUNT conta nomes diferentes, não pedidos. Quantos clientes diferentes aparecem na tabela?' },
    { title: 'Desconto', cost: 30, body: 'Calcule Qtd × Preco × (1 − Desconto) para cada um dos 8 pedidos. P3 e P8 têm desconto; P4 também.' },
    { title: 'Quase lá', cost: 60, body: 'As receitas por pedido são 1500, 120, 72, 1710, 1500, 300, 75 e 120. Premium são os pedidos com preço unitário a partir de 500 (P1, P4, P5).' },
  ],
}

export const theWarden: BossDef = {
  id: 'pbi-the-warden',
  kind: 'quiz',
  name: 'The Warden',
  epithet: 'Carcereiro dos Contextos',
  theme: 'CALCULATE / contexto de filtro',
  artKey: 'knight:powerbi:CALC',
  difficulty: 'medium',
  xpReward: 240,
  coinReward: 95,
  description:
    'Um cavaleiro de armadura espelhada que decide quais filtros entram e quais saem de cada célula. Quem não entende o contexto fica preso para sempre numa matriz.',
  lore:
    'The Warden guarda a prisão de CALCULATE. Ele substitui filtros sem avisar, apaga segmentadores com ALL e ri dos analistas que esperavam ver outro número no total.',
  problem: `A marca de moda Vértice tem a matriz abaixo: linhas = dCanal[Canal], colunas = dProduto[Categoria]. Para simplificar, a fato fVendas tem exatamente estas 6 linhas (uma por canal e categoria), ligadas a dCanal e dProduto por relacionamentos 1:* com filtro único.

As medidas estão no bloco de código. Responda às perguntas; percentuais com 2 casas (ex.: 12.34).`,
  context: {
    table: {
      caption: 'fVendas (6 linhas)',
      columns: ['Canal', 'Categoria', 'Valor'],
      rows: [
        ['Loja Física', 'Roupas', 400],
        ['Loja Física', 'Calçados', 300],
        ['Loja Física', 'Acessórios', 100],
        ['E-commerce', 'Roupas', 600],
        ['E-commerce', 'Calçados', 200],
        ['E-commerce', 'Acessórios', 400],
      ],
    },
    code: {
      language: 'dax',
      source: `Vendas = SUM ( fVendas[Valor] )

Vendas Roupas =
CALCULATE ( [Vendas], dProduto[Categoria] = "Roupas" )

% no Canal =
DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto[Categoria] ) ) )

% Total =
DIVIDE ( [Vendas], CALCULATE ( [Vendas], REMOVEFILTERS () ) )

Vendas Grandes =
CALCULATE ( [Vendas], FILTER ( fVendas, fVendas[Valor] >= 300 ) )`,
    },
  },
  objectives: [
    {
      id: 'pbi-the-warden-override',
      label: 'O filtro substituído',
      description: 'Valor de Vendas Roupas numa célula de outra categoria.',
      damage: 20,
      mode: 'choice',
      skill: 'CALCULATE substitui filtros',
      recoveryStage: 'pbi-calculate',
      question: 'Na matriz, qual valor [Vendas Roupas] mostra na célula E-commerce × Calçados?',
      options: ['200', '600', '1000', '(em branco)'],
      correct: 1,
    },
    {
      id: 'pbi-the-warden-channel',
      label: 'Fatia do canal',
      description: '% no Canal de uma célula.',
      damage: 20,
      mode: 'answer',
      skill: 'ALL em uma coluna',
      recoveryStage: 'pbi-calculate',
      question: 'Qual o valor de [% no Canal] na célula E-commerce × Acessórios (em %)?',
      answers: [33.33],
      format: 'number',
    },
    {
      id: 'pbi-the-warden-total',
      label: 'Fatia do império',
      description: '% Total de uma célula.',
      damage: 20,
      mode: 'answer',
      skill: '% do total com REMOVEFILTERS',
      recoveryStage: 'pbi-calculate',
      question: 'Qual o valor de [% Total] na célula Loja Física × Roupas (em %)?',
      answers: [20],
      format: 'number',
    },
    {
      id: 'pbi-the-warden-slicer',
      label: 'A cela do segmentador',
      description: 'Corrigir o % quando há segmentador.',
      damage: 20,
      mode: 'choice',
      skill: 'ALLSELECTED x REMOVEFILTERS',
      recoveryStage: 'pbi-calculate',
      question: 'A gerente coloca um segmentador Canal = E-commerce e quer que [% Total] some 100% dentro do que está selecionado. Hoje o total da matriz mostra 60%. Qual ajuste resolve?',
      options: [
        'Trocar REMOVEFILTERS() por ALL(fVendas[Valor])',
        'Trocar DIVIDE pelo operador /',
        'Trocar REMOVEFILTERS() por ALLSELECTED(), que respeita os filtros externos ao visual (como o segmentador)',
        'Desligar a interação do segmentador com a matriz',
      ],
      correct: 2,
    },
    {
      id: 'pbi-the-warden-big',
      label: 'Só os grandes',
      description: 'Vendas Grandes para um canal.',
      damage: 20,
      mode: 'answer',
      skill: 'FILTER como argumento do CALCULATE',
      recoveryStage: 'pbi-calculate',
      question: 'Qual valor [Vendas Grandes] mostra na linha E-commerce (total da linha)?',
      answers: [1000],
      format: 'number',
    },
  ],
  hints: [
    { title: 'Dois tipos de filtro', cost: 10, body: 'Um filtro booleano em CALCULATE (Coluna = valor) substitui o filtro que já existia naquela coluna, mas preserva os filtros nas outras colunas.' },
    { title: 'O que cada ALL apaga', cost: 20, body: 'ALL(dProduto[Categoria]) remove só o filtro de categoria: o canal continua filtrado. REMOVEFILTERS() sem argumentos remove tudo, inclusive segmentadores.' },
    { title: 'Totais de referência', cost: 30, body: 'Calcule antes: total geral, total de cada canal e total de cada categoria. Os percentuais são a célula dividida por um desses totais.' },
    { title: 'Quase lá', cost: 60, body: 'Loja Física soma 800, E-commerce 1200, total 2000. Roupas soma 1000. Em Vendas Grandes, na linha E-commerce, entram só as linhas desse canal com Valor >= 300.' },
  ],
}

export const theChronomancer: BossDef = {
  id: 'pbi-the-chronomancer',
  kind: 'quiz',
  name: 'The Chronomancer',
  epithet: 'Espectro do Ano Anterior',
  theme: 'Inteligência de tempo',
  artKey: 'wraith:powerbi:YTD',
  difficulty: 'medium',
  xpReward: 260,
  coinReward: 100,
  description:
    'Um espectro que vive entre dois anos ao mesmo tempo. Ele compara tudo com o passado e embaralha os calendários de quem não marcou a tabela de datas.',
  lore:
    'The Chronomancer acumula meses como quem acumula almas. Quem confunde acumulado com mensal, ou ano civil com ano fiscal, vira mais um ponto no gráfico dele.',
  problem: `A cafeteria Ampulheta tem uma dCalendario contínua (2024 e 2025 completos), marcada como tabela de datas e ligada a fVendas[Data]. A tabela abaixo mostra [Vendas] por mês.

As medidas de tempo estão no bloco de código. Responda às perguntas; percentuais em % com 2 casas (ex.: -3.25).`,
  context: {
    table: {
      caption: '[Vendas] por mês (em milhares)',
      columns: ['Mês', '2024', '2025'],
      rows: [
        ['Jan', 200, 230],
        ['Fev', 180, 190],
        ['Mar', 220, 260],
        ['Abr', 240, 228],
        ['Mai', 210, 252],
        ['Jun', 250, 300],
      ],
    },
    code: {
      language: 'dax',
      source: `Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )

Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )

Vendas YTD LY =
CALCULATE ( [Vendas YTD], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )

YoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )

Media Movel 3M =
CALCULATE (
    AVERAGEX ( VALUES ( dCalendario[AnoMes] ), [Vendas] ),
    DATESINPERIOD ( dCalendario[Data], MAX ( dCalendario[Data] ), -3, MONTH )
)`,
    },
  },
  objectives: [
    {
      id: 'pbi-the-chronomancer-ytd',
      label: 'O acúmulo',
      description: 'Vendas YTD em junho de 2025.',
      damage: 20,
      mode: 'answer',
      skill: 'TOTALYTD',
      recoveryStage: 'pbi-time',
      question: 'Qual valor [Vendas YTD] mostra para junho de 2025?',
      answers: [1460],
      format: 'number',
    },
    {
      id: 'pbi-the-chronomancer-ytd-growth',
      label: 'O semestre contra o passado',
      description: 'Crescimento do acumulado do ano.',
      damage: 20,
      mode: 'answer',
      skill: 'YTD x YTD do ano anterior',
      recoveryStage: 'pbi-time',
      question: 'Em junho de 2025, qual é o crescimento de [Vendas YTD] sobre [Vendas YTD LY], em %?',
      answers: [12.31],
      format: 'number',
    },
    {
      id: 'pbi-the-chronomancer-april',
      label: 'O mês que caiu',
      description: 'YoY % de abril de 2025.',
      damage: 20,
      mode: 'answer',
      skill: 'SAMEPERIODLASTYEAR e YoY %',
      recoveryStage: 'pbi-time',
      question: 'Qual o valor de [YoY %] em abril de 2025, em %?',
      answers: [-5],
      format: 'number',
    },
    {
      id: 'pbi-the-chronomancer-fiscal',
      label: 'O ano que começa em abril',
      description: 'Ajustar o acumulado para o ano fiscal.',
      damage: 20,
      mode: 'choice',
      skill: 'Ano fiscal no TOTALYTD',
      recoveryStage: 'pbi-time',
      question: 'A controladoria avisa que o ano fiscal da Ampulheta vai de 1º de abril a 31 de março. Como ajustar o acumulado?',
      options: [
        'TOTALYTD ( [Vendas], dCalendario[Data], "03-31" )',
        'TOTALYTD ( [Vendas], dCalendario[Data], "04-01" )',
        'TOTALYTD ( [Vendas], DATEADD ( dCalendario[Data], 3, MONTH ) )',
        'Não é possível; é preciso criar uma segunda tabela de fatos',
      ],
      correct: 0,
    },
    {
      id: 'pbi-the-chronomancer-moving',
      label: 'A média que anda',
      description: 'Média móvel de 3 meses.',
      damage: 20,
      mode: 'answer',
      skill: 'DATESINPERIOD',
      recoveryStage: 'pbi-time',
      question: 'Qual valor [Media Movel 3M] mostra para junho de 2025?',
      answers: [260],
      format: 'number',
    },
  ],
  hints: [
    { title: 'Acumular é somar até aqui', cost: 10, body: 'TOTALYTD soma desde 1º de janeiro do ano do contexto até a última data visível. SAMEPERIODLASTYEAR desloca o mesmo período um ano para trás.' },
    { title: 'Crescimento', cost: 20, body: 'Crescimento % = (atual − anterior) / anterior × 100. Vale para o mês isolado e para o acumulado.' },
    { title: 'Ano fiscal', cost: 30, body: 'O terceiro argumento de TOTALYTD é a data de FIM do ano fiscal, no formato "mm-dd".' },
    { title: 'Quase lá', cost: 60, body: 'Some janeiro a junho de cada ano para ter os dois acumulados. Para a média móvel de junho, use abril, maio e junho de 2025.' },
  ],
}

export const theMirage: BossDef = {
  id: 'pbi-the-mirage',
  kind: 'quiz',
  name: 'The Mirage',
  epithet: 'Máscara dos Gráficos Mentirosos',
  theme: 'Visuais e interações',
  artKey: 'mask:powerbi:VIS',
  difficulty: 'medium',
  xpReward: 270,
  coinReward: 105,
  description:
    'Uma máscara flutuante que projeta gráficos lindos e enganosos nos telões da cidade. Pizza com 14 fatias, cores que somem para daltônicos, totais que escondem problemas.',
  lore:
    'The Mirage não mente com números: mente com escolhas. O visual errado, o nível de detalhe errado, a interação esquecida. Só quem escolhe com intenção enxerga através da máscara.',
  problem: `A varejista Lumen tem a tabela abaixo (Vendas e Meta por subcategoria em 2025) e um relatório com: gráfico de barras com hierarquia Categoria > Subcategoria (drill), formatação condicional em vermelho quando Atingimento < 100% (Atingimento = Vendas / Meta), um segmentador de Categoria e um cartão "Vendas da empresa".

Responda às perguntas do caso.`,
  context: {
    table: {
      caption: 'Vendas x Meta 2025',
      columns: ['Categoria', 'Subcategoria', 'Vendas', 'Meta'],
      rows: [
        ['Eletro', 'TV', 500, 450],
        ['Eletro', 'Áudio', 200, 260],
        ['Casa', 'Móveis', 350, 300],
        ['Casa', 'Decoração', 150, 200],
        ['Moda', 'Calçados', 300, 280],
      ],
    },
  },
  objectives: [
    {
      id: 'pbi-the-mirage-pie',
      label: 'A pizza de 14 fatias',
      description: 'Escolher o visual certo para comparar categorias.',
      damage: 20,
      mode: 'choice',
      skill: 'Escolha de visual',
      recoveryStage: 'pbi-visuals',
      question: 'Na versão completa do relatório há 14 subcategorias num gráfico de pizza, e o diretor quer saber "quais vendem mais". Qual troca é melhor?',
      options: [
        'Gráfico de rosca com legenda à direita',
        'Gráfico de barras horizontais ordenado do maior para o menor, com rótulos de dados',
        'Gráfico de linhas com uma linha por subcategoria',
        'Mapa de árvore sem rótulos, ordenado alfabeticamente',
      ],
      correct: 1,
    },
    {
      id: 'pbi-the-mirage-best',
      label: 'Quem bateu a meta',
      description: 'Melhor atingimento no nível Categoria.',
      damage: 20,
      mode: 'answer',
      skill: 'Drill e níveis de hierarquia',
      recoveryStage: 'pbi-visuals',
      question: 'No nível Categoria (antes do drill), qual categoria tem o maior Atingimento? Responda com o nome.',
      answers: ['Moda'],
      format: 'text',
    },
    {
      id: 'pbi-the-mirage-red',
      label: 'O vermelho escondido',
      description: 'Contar subcategorias em vermelho.',
      damage: 20,
      mode: 'answer',
      skill: 'Formatação condicional',
      recoveryStage: 'pbi-visuals',
      question: 'Depois de expandir para o nível Subcategoria (todas as categorias), quantas barras ficam vermelhas?',
      answers: [2],
      format: 'number',
    },
    {
      id: 'pbi-the-mirage-card',
      label: 'O cartão que não deve mudar',
      description: 'Configurar interações.',
      damage: 20,
      mode: 'choice',
      skill: 'Interações e segmentadores',
      recoveryStage: 'pbi-visuals',
      question: 'O cartão "Vendas da empresa" deve mostrar sempre o total geral (1500), mesmo quando alguém escolhe uma categoria no segmentador. Qual é a solução mais simples e transparente?',
      options: [
        'Em Editar Interações, selecionar o segmentador e marcar "Nenhum" no cartão',
        'Duplicar a página sem o segmentador',
        'Trocar o segmentador por um filtro no nível do relatório',
        'Ativar a sincronização de segmentadores',
      ],
      correct: 0,
    },
    {
      id: 'pbi-the-mirage-a11y',
      label: 'Vermelho para quem?',
      description: 'Acessibilidade da formatação condicional.',
      damage: 20,
      mode: 'choice',
      skill: 'Acessibilidade',
      recoveryStage: 'pbi-visuals',
      question: 'Parte da diretoria tem daltonismo vermelho-verde. Qual ajuste mantém a regra de alerta acessível?',
      options: [
        'Trocar o vermelho por laranja e o verde por amarelo',
        'Remover a formatação condicional',
        'Aumentar a saturação das cores',
        'Complementar a cor com ícone ou rótulo (ex.: "abaixo da meta" e o % de atingimento) e usar uma paleta segura para daltonismo, com bom contraste',
      ],
      correct: 3,
    },
  ],
  hints: [
    { title: 'Comparar é alinhar', cost: 10, body: 'Olhos comparam comprimentos em uma mesma base muito melhor que ângulos ou áreas.' },
    { title: 'Some antes de dividir', cost: 20, body: 'No nível Categoria, o atingimento é soma das Vendas da categoria dividida pela soma das Metas, e não a média dos percentuais.' },
    { title: 'O total esconde', cost: 30, body: 'Uma categoria pode bater 100% no agregado e ainda ter uma subcategoria muito abaixo. Calcule Vendas / Meta linha a linha.' },
    { title: 'Quase lá', cost: 60, body: 'Eletro: 700/710. Casa: 500/500. Moda: 300/280. No nível de subcategoria, procure quem tem Vendas menor que a Meta.' },
  ],
}

export const theHerald: BossDef = {
  id: 'pbi-the-herald',
  kind: 'quiz',
  name: 'The Herald',
  epithet: 'Dragão do Conselho',
  theme: 'Storytelling, performance e RLS',
  artKey: 'dragon:powerbi:RLS',
  difficulty: 'hard',
  xpReward: 290,
  coinReward: 115,
  description:
    'Um dragão que guarda a sala do conselho no topo da cidade. Ele só deixa passar dashboards que contam uma história clara, carregam rápido e mostram a cada um só o que lhe cabe.',
  lore:
    'The Herald já queimou relatórios com 40 colunas, títulos genéricos e gerentes vendo dados de outras regiões. Ele exige três coisas: mensagem, velocidade e sigilo.',
  problem: `A rede Farol vai publicar o painel de vendas no serviço do Power BI. Cada gerente regional deve ver apenas a sua região, via RLS dinâmica.

• A tabela abaixo resume as vendas por loja (dLoja ligada a fVendas, 1:*, filtro único).
• dAcesso (bloco de código) diz quais regiões cada e-mail pode ver. Ela não se relaciona com o modelo: é usada só pela regra de RLS.
• A regra da função "Gerentes" está aplicada em dLoja.

Responda às perguntas; percentuais em % com 2 casas.`,
  context: {
    table: {
      caption: 'Vendas por loja',
      columns: ['Loja', 'Regiao', 'Vendas'],
      rows: [
        ['L1', 'Sul', 400],
        ['L2', 'Sul', 250],
        ['L3', 'Norte', 300],
        ['L4', 'Norte', 150],
        ['L5', 'Leste', 500],
      ],
    },
    code: {
      language: 'dax',
      source: `-- dAcesso
-- Email             | Regiao
-- ana@farol.com     | Sul
-- bia@farol.com     | Norte
-- caio@farol.com    | Leste
-- dani@farol.com    | Sul
-- dani@farol.com    | Norte

-- Regra da função "Gerentes" na tabela dLoja
dLoja[Regiao]
    IN CALCULATETABLE (
        VALUES ( dAcesso[Regiao] ),
        dAcesso[Email] = USERPRINCIPALNAME ()
    )

-- Medidas
Vendas = SUM ( fVendas[Valor] )
% da Rede = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja ) ) )`,
    },
  },
  objectives: [
    {
      id: 'pbi-the-herald-dani',
      label: 'Duas coroas',
      description: 'O que a gerente de duas regiões enxerga.',
      damage: 20,
      mode: 'answer',
      skill: 'RLS dinâmica',
      recoveryStage: 'pbi-storytelling',
      question: 'Quando dani@farol.com abre o relatório, qual valor o cartão de [Vendas] (sem outros filtros) mostra?',
      answers: [1100],
      format: 'number',
    },
    {
      id: 'pbi-the-herald-share',
      label: 'O todo que ela vê',
      description: '% da Rede sob RLS.',
      damage: 20,
      mode: 'answer',
      skill: 'RLS x ALL',
      recoveryStage: 'pbi-storytelling',
      question: 'Para ana@farol.com, qual valor [% da Rede] mostra na linha da loja L1, em %?',
      answers: [61.54],
      format: 'number',
    },
    {
      id: 'pbi-the-herald-director',
      label: 'A diretora',
      description: 'Dar visão completa a quem precisa.',
      damage: 20,
      mode: 'choice',
      skill: 'Publicação e funções de RLS',
      recoveryStage: 'pbi-storytelling',
      question: 'A diretora comercial, que é Visualizador no workspace, precisa ver todas as regiões, sem ganhar permissão de edição no workspace. Qual é a abordagem correta?',
      options: [
        'Adicionar o e-mail dela em dAcesso com Regiao = "Todas"',
        'Torná-la Administradora do workspace para não ser filtrada',
        'Enviar a ela o arquivo .pbix por e-mail',
        'Criar a função "Diretoria" sem regra de filtro (vê tudo) e atribuir a diretora a essa função no conjunto de dados publicado',
      ],
      correct: 3,
    },
    {
      id: 'pbi-the-herald-story',
      label: 'A mensagem do conselho',
      description: 'Montar a página executiva.',
      damage: 20,
      mode: 'choice',
      skill: 'Storytelling com dados',
      recoveryStage: 'pbi-storytelling',
      question: 'Qual estrutura de página executiva tem mais chance de ser entendida em 10 segundos pelo conselho?',
      options: [
        'Uma tabela com todas as lojas e 20 colunas, para o conselho tirar as próprias conclusões',
        'Título com a conclusão ("Sul responde por 41% das vendas; Norte abaixo da meta"), KPIs com comparação à meta no topo, tendência no meio e detalhe por loja embaixo',
        'Seis gráficos de pizza do mesmo tamanho, um por indicador',
        'Um mapa grande com bolhas e o título "Dashboard de Vendas"',
      ],
      correct: 1,
    },
    {
      id: 'pbi-the-herald-speed',
      label: 'O sopro lento',
      description: 'Diagnosticar lentidão.',
      damage: 20,
      mode: 'choice',
      skill: 'Performance do modelo',
      recoveryStage: 'pbi-storytelling',
      question: 'O Performance Analyzer mostra que a página leva 9 s. O modelo tem a coluna DataHora (com segundos) em fVendas, 60 colunas não usadas e "Data/hora automática" ativada. Qual pacote de ações mais ajuda?',
      options: [
        'Trocar todos os visuais por tabelas',
        'Ativar relacionamentos bidirecionais para acelerar os filtros',
        'Remover colunas não usadas, separar DataHora em Data e Hora (ou descartar a hora), desativar Data/hora automática e usar uma dCalendario',
        'Converter todas as medidas em colunas calculadas',
      ],
      correct: 2,
    },
  ],
  hints: [
    { title: 'Quem vê o quê', cost: 10, body: 'A regra devolve todas as regiões ligadas ao e-mail de quem está logado. Um e-mail pode ter mais de uma linha em dAcesso.' },
    { title: 'RLS vem antes de tudo', cost: 20, body: 'ALL remove filtros do relatório, mas não remove a segurança em nível de linha: para o usuário, as linhas bloqueadas simplesmente não existem.' },
    { title: 'Visualizador x funções', cost: 30, body: 'RLS se aplica a quem tem permissão de leitura (Visualizador). A saída limpa é uma função própria para quem precisa ver tudo.' },
    { title: 'Quase lá', cost: 60, body: 'dani vê Sul (L1, L2) e Norte (L3, L4). ana vê só o Sul: para ela, o "total da rede" é a soma de L1 e L2.' },
  ],
}

export const powerbiFinalBoss: BossDef = {
  id: 'powerbi-final-boss',
  kind: 'quiz',
  name: 'The Mayor',
  epithet: 'Prefeito Eterno de Power BI City',
  theme: 'Caso integrado: modelo, DAX, tempo e RLS',
  artKey: 'serpent:final:DAX',
  difficulty: 'hard',
  xpReward: 500,
  coinReward: 200,
  description:
    'Uma serpente de luz que se enrola em todos os prédios da cidade. Ela governa o modelo, as medidas, o calendário e as permissões, e cobra de quem chega ao topo tudo o que foi aprendido no caminho.',
  lore:
    'The Mayor nunca perdeu uma reunião de resultados. Ele sabe onde cada número nasce e para onde cada filtro corre. Para tomar a cidade, você terá de explicar o painel inteiro dele: do relacionamento quebrado ao último percentual.',
  problem: `A rede de cafeterias Aurora pediu a revisão completa do painel antes da reunião anual.

Modelo:
• fVendas (resumo abaixo, uma linha por loja e mês) ligada a dLoja por ID_Loja (1:*, filtro único) e a dCalendario por Data (dCalendario contínua, marcada como tabela de datas, cobre 2024 e 2025).
• dLoja tem apenas L1 (Sul), L2 (Norte) e L3 (Norte). A loja L4 abriu em fevereiro de 2025 e ainda não foi cadastrada.
• Existe a função de RLS "Norte" com a regra dLoja[Regiao] = "Norte".

As medidas estão no bloco de código. Responda às perguntas; percentuais em % com 2 casas.`,
  context: {
    table: {
      caption: 'fVendas (resumo por loja e mês)',
      columns: ['Ano', 'Mes', 'ID_Loja', 'Vendas'],
      rows: [
        [2024, 'Jan', 'L1', 100],
        [2024, 'Jan', 'L2', 80],
        [2024, 'Fev', 'L1', 120],
        [2024, 'Fev', 'L2', 90],
        [2024, 'Fev', 'L3', 50],
        [2025, 'Jan', 'L1', 130],
        [2025, 'Jan', 'L2', 70],
        [2025, 'Jan', 'L3', 40],
        [2025, 'Fev', 'L1', 150],
        [2025, 'Fev', 'L2', 100],
        [2025, 'Fev', 'L3', 60],
        [2025, 'Fev', 'L4', 30],
      ],
    },
    code: {
      language: 'dax',
      source: `Vendas = SUM ( fVendas[Vendas] )

Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )

Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )

YoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )

% da Regiao =
DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Regiao] ) ) )`,
    },
  },
  objectives: [
    {
      id: 'powerbi-final-boss-ytd',
      label: 'O acumulado da coroa',
      description: 'Vendas YTD da rede em fevereiro de 2025.',
      damage: 20,
      mode: 'answer',
      skill: 'TOTALYTD e integridade do modelo',
      recoveryStage: 'pbi-time',
      question: 'Um cartão filtrado apenas por dCalendario em fevereiro de 2025, sem RLS, mostra [Vendas YTD]. Qual é o valor?',
      answers: [580],
      format: 'number',
    },
    {
      id: 'powerbi-final-boss-yoy',
      label: 'O Norte contra o passado',
      description: 'YoY % do Norte em fevereiro de 2025.',
      damage: 20,
      mode: 'answer',
      skill: 'SAMEPERIODLASTYEAR com filtro de dimensão',
      recoveryStage: 'pbi-time',
      question: 'Numa matriz por dLoja[Regiao] e mês, qual é o [YoY %] da região Norte em fevereiro de 2025, em %?',
      answers: [14.29],
      format: 'number',
    },
    {
      id: 'powerbi-final-boss-blank',
      label: 'A loja fantasma',
      description: 'Diagnosticar a linha em branco.',
      damage: 20,
      mode: 'choice',
      skill: 'Integridade referencial',
      recoveryStage: 'pbi-model',
      question: 'A matriz por Regiao mostra, em fevereiro de 2025, uma linha "(Em branco)" com 30. Qual é o diagnóstico e a correção certa?',
      options: [
        'Erro de SAMEPERIODLASTYEAR, que cria linhas vazias quando o ano anterior não tem dados; trocar por DATEADD',
        'L4 existe em fVendas mas não em dLoja; cadastrar L4 (com sua região) na origem de dLoja e atualizar o modelo',
        'O relacionamento deveria ser bidirecional para a fato preencher a dimensão',
        'É um subtotal da matriz; basta desligar os subtotais',
      ],
      correct: 1,
    },
    {
      id: 'powerbi-final-boss-share',
      label: 'A fatia do Sul',
      description: '% da Regiao do Sul em fevereiro de 2025.',
      damage: 20,
      mode: 'answer',
      skill: 'ALL e linhas sem correspondência',
      recoveryStage: 'pbi-calculate',
      question: 'Na mesma matriz (Regiao × mês, sem RLS e ainda sem corrigir L4), qual é o [% da Regiao] do Sul em fevereiro de 2025, em %?',
      answers: [44.12],
      format: 'number',
    },
    {
      id: 'powerbi-final-boss-rls',
      label: 'O olhar do Norte',
      description: 'O que a função Norte enxerga.',
      damage: 20,
      mode: 'choice',
      skill: 'RLS e propagação de filtro',
      recoveryStage: 'pbi-storytelling',
      question: 'Um gerente na função "Norte" abre um cartão de [Vendas] filtrado para o ano de 2025. Que valor ele vê?',
      options: ['300', '310', '270', '580'],
      correct: 2,
    },
  ],
  hints: [
    { title: 'Siga cada filtro', cost: 10, body: 'Filtros de dCalendario chegam a todas as linhas da fato. Filtros de dLoja só alcançam linhas cujo ID_Loja existe em dLoja.' },
    { title: 'O fantasma no total', cost: 20, body: 'Quando nenhum filtro está ativo em dLoja (ou quando ALL o remove), as linhas sem correspondência também entram na soma. Quando um filtro de região está ativo, elas ficam de fora.' },
    { title: 'Organize os números', cost: 30, body: 'Monte quatro somas: 2025 inteiro (jan + fev), Norte em fev/2024, Norte em fev/2025 e o total de fev/2025 com e sem L4.' },
    { title: 'Quase lá', cost: 60, body: 'Norte = L2 + L3. O Sul em fev/2025 vale 150; o denominador do % da Regiao inclui todas as linhas de fev/2025, inclusive a de L4. A RLS do Norte nunca mostra L4.' },
  ],
}
