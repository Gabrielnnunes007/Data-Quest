import type { BossDef } from './types.ts'

export const theMerchant: BossDef = {
  id: 'the-merchant',
  name: 'The Merchant',
  epithet: 'Senhor das Caravanas',
  theme: 'GROUP BY / agregações',
  artKey: 'merchant',
  dataset: 'kingdom',
  difficulty: 'medium',
  xpReward: 250,
  coinReward: 100,
  description:
    'Um mercador ancestral que pesa cada moeda do reino. Ele só respeita quem consegue transformar milhares de transações em decisões.',
  lore:
    'Dizem que The Merchant nunca leu uma venda individual. Ele enxerga o reino em totais, médias e tendências, e devora aventureiros que se perdem nos detalhes.',
  problem: `O Mestre Comerciante precisa decidir quais lojas recebem a próxima caravana de mercadorias.

Para cada loja (identificada por store_id), ele quer entender:
• quanto a loja faturou no total;
• quanto vale, em média, uma compra típica nessa loja;
• quantos clientes diferentes ela atendeu;
• quanto ela faturou a partir de 1º de abril de 2026, quando a nova rota comercial foi aberta.

Ele também quer um segundo relatório, por produto (product_id), dizendo quantas unidades de cada produto saíram das prateleiras.

Você pode enviar mais de uma consulta. Cada informação correta causa dano ao boss. Valores monetários podem ter qualquer número de casas decimais: o reino arredonda para 2.`,
  objectives: [
    {
      id: 'merchant-revenue',
      label: 'Faturamento por loja',
      description: 'Quanto cada loja faturou no total.',
      damage: 20,
      mode: 'column',
      keyColumns: ['store_id'],
      skill: 'SUM com GROUP BY',
      recoveryStage: 'sql-group-by',
      solution: 'SELECT store_id, SUM(total) AS v FROM sales GROUP BY store_id',
      solutionColumn: 'v',
    },
    {
      id: 'merchant-ticket',
      label: 'Ticket médio',
      description: 'O valor de uma compra típica em cada loja.',
      damage: 20,
      mode: 'column',
      keyColumns: ['store_id'],
      skill: 'AVG / razão entre agregações',
      recoveryStage: 'sql-group-by',
      solution: 'SELECT store_id, AVG(total) AS v FROM sales GROUP BY store_id',
      solutionColumn: 'v',
    },
    {
      id: 'merchant-customers',
      label: 'Clientes atendidos',
      description: 'Quantos clientes diferentes cada loja atendeu.',
      damage: 20,
      mode: 'column',
      keyColumns: ['store_id'],
      skill: 'COUNT(DISTINCT ...)',
      recoveryStage: 'sql-group-by',
      solution: 'SELECT store_id, COUNT(DISTINCT customer_id) AS v FROM sales GROUP BY store_id',
      solutionColumn: 'v',
    },
    {
      id: 'merchant-new-route',
      label: 'Efeito da nova rota',
      description: 'Faturamento de cada loja a partir de 01/04/2026.',
      damage: 20,
      mode: 'column',
      keyColumns: ['store_id'],
      skill: 'Agregação condicional',
      recoveryStage: 'sql-filters',
      solution:
        "SELECT store_id, SUM(total) FILTER (WHERE sale_date >= DATE '2026-04-01') AS v FROM sales GROUP BY store_id",
      solutionColumn: 'v',
    },
    {
      id: 'merchant-units',
      label: 'Giro de produtos',
      description: 'Unidades vendidas de cada produto.',
      damage: 20,
      mode: 'column',
      keyColumns: ['product_id'],
      skill: 'Escolher o nível de agregação',
      recoveryStage: 'sql-group-by',
      solution: 'SELECT product_id, SUM(quantity) AS v FROM sales GROUP BY product_id',
      solutionColumn: 'v',
    },
  ],
  hints: [
    {
      title: 'Pense no formato do relatório',
      cost: 10,
      body: 'Cada linha de sales é uma transação, mas o comerciante quer uma linha por loja. Pense em como resumir várias linhas em uma só.',
    },
    {
      title: 'Ferramentas de resumo',
      cost: 20,
      body: 'Funções como SUM, COUNT e AVG trabalham junto com GROUP BY. Contar clientes diferentes exige um cuidado extra dentro do COUNT.',
    },
    {
      title: 'Somar só uma parte',
      cost: 30,
      body: 'Para somar apenas algumas linhas sem criar outra consulta, pesquise SUM(CASE WHEN ... THEN ... END) ou a cláusula FILTER (WHERE ...).',
    },
    {
      title: 'Solução parcial',
      cost: 60,
      body: 'SELECT store_id,\n       SUM(total) AS faturamento,\n       COUNT(DISTINCT customer_id) AS clientes\nFROM sales\nGROUP BY store_id;\n\nAinda faltam o ticket médio, o faturamento desde abril e o relatório por produto.',
    },
  ],
}

export const theGatekeeper: BossDef = {
  id: 'the-gatekeeper',
  name: 'The Gatekeeper',
  epithet: 'Guardião dos Arquivos Partidos',
  theme: 'JOIN',
  artKey: 'gatekeeper',
  dataset: 'gatekeeper',
  difficulty: 'hard',
  xpReward: 250,
  coinReward: 100,
  description:
    'Uma sentinela de pedra que guarda a ponte entre os arquivos do Norte e do Sul. Ela só abre o portão para quem reconstrói as relações perdidas.',
  lore:
    'Quando a Grande Corrupção partiu os registros do reino, o Norte guardou os ids dos clientes e o Sul guardou apenas códigos antigos. The Gatekeeper nasceu dessa ruptura e se alimenta de relações quebradas.',
  problem: `Duas regiões do reino perderam a ligação entre clientes e pedidos.

• O arquivo do Norte (north_orders) ainda sabe o customer_id de cada pedido.
• O arquivo do Sul (south_orders) só guardou um código antigo do cliente (client_code).
• O cadastro (customers) liga cada cliente à sua cidade, e cada cidade pertence a uma região.

O conselho do reino precisa de uma visão única por cliente (customer_id):
• a região onde o cliente mora (nome da região);
• quanto ele gastou nos pedidos do Norte;
• quanto ele gastou nos pedidos do Sul;
• quanto ele gastou no total, somando as duas regiões.
Todo cliente do cadastro deve aparecer, mesmo quem não comprou em alguma região (use 0 ou vazio).

Além disso, o tesoureiro desconfia que existem pedidos do Sul cujo código de cliente não existe mais no cadastro. Liste order_id e client_code desses pedidos.`,
  objectives: [
    {
      id: 'gatekeeper-region',
      label: 'Região de cada cliente',
      description: 'O nome da região onde cada cliente mora.',
      damage: 20,
      mode: 'column',
      keyColumns: ['customer_id'],
      skill: 'JOIN em cadeia (várias tabelas)',
      recoveryStage: 'sql-join',
      solution:
        'SELECT c.customer_id, r.name AS v FROM customers c JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id',
      solutionColumn: 'v',
    },
    {
      id: 'gatekeeper-north',
      label: 'Gasto no Norte',
      description: 'Total gasto por cliente nos pedidos do Norte.',
      damage: 20,
      mode: 'column',
      keyColumns: ['customer_id'],
      skill: 'LEFT JOIN preservando linhas',
      recoveryStage: 'sql-join',
      solution:
        'SELECT c.customer_id, COALESCE(SUM(n.amount), 0) AS v FROM customers c LEFT JOIN north_orders n ON n.customer_id = c.customer_id GROUP BY c.customer_id',
      solutionColumn: 'v',
    },
    {
      id: 'gatekeeper-south',
      label: 'Gasto no Sul',
      description: 'Total gasto por cliente nos pedidos do Sul.',
      damage: 20,
      mode: 'column',
      keyColumns: ['customer_id'],
      skill: 'JOIN por chave alternativa',
      recoveryStage: 'sql-join',
      solution:
        'SELECT c.customer_id, COALESCE(SUM(s.amount), 0) AS v FROM customers c LEFT JOIN south_orders s ON s.client_code = c.legacy_code GROUP BY c.customer_id',
      solutionColumn: 'v',
    },
    {
      id: 'gatekeeper-total',
      label: 'Visão consolidada',
      description: 'Total gasto por cliente somando Norte e Sul.',
      damage: 20,
      mode: 'column',
      keyColumns: ['customer_id'],
      skill: 'Evitar duplicação de linhas em JOINs',
      recoveryStage: 'sql-subqueries',
      solution: `SELECT c.customer_id,
  COALESCE((SELECT SUM(amount) FROM north_orders n WHERE n.customer_id = c.customer_id), 0)
+ COALESCE((SELECT SUM(amount) FROM south_orders s WHERE s.client_code = c.legacy_code), 0) AS v
FROM customers c`,
      solutionColumn: 'v',
    },
    {
      id: 'gatekeeper-orphans',
      label: 'Pedidos órfãos',
      description: 'Pedidos do Sul cujo cliente não existe no cadastro (order_id, client_code).',
      damage: 20,
      mode: 'resultset',
      skill: 'Anti-join (LEFT JOIN ... IS NULL / NOT EXISTS)',
      recoveryStage: 'sql-join',
      solution:
        'SELECT s.order_id, s.client_code FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code WHERE c.customer_id IS NULL',
    },
  ],
  hints: [
    {
      title: 'Encontre a ponte',
      cost: 10,
      body: 'Os dois arquivos não falam a mesma língua: o Norte guarda o id do cliente, o Sul guarda outro identificador. Procure no cadastro de clientes a coluna que faz a ponte.',
    },
    {
      title: 'Ninguém fica de fora',
      cost: 20,
      body: 'Clientes sem pedidos em uma região também precisam aparecer. Nem todo tipo de JOIN preserva as linhas da tabela da esquerda.',
    },
    {
      title: 'Cuidado com a multiplicação',
      cost: 30,
      body: 'Juntar as duas tabelas de pedidos na mesma consulta multiplica linhas e infla os totais. Agregue cada região separadamente (subquery ou CTE) antes de juntar.',
    },
    {
      title: 'Solução parcial',
      cost: 60,
      body: 'Pedidos órfãos:\nSELECT s.order_id, s.client_code\nFROM south_orders s\nLEFT JOIN customers c ON c.legacy_code = s.client_code\nWHERE c.customer_id IS NULL;\n\nAgora reconstrua a visão por cliente.',
    },
  ],
}

export const theOracle: BossDef = {
  id: 'the-oracle',
  name: 'The Oracle',
  epithet: 'Vidente das Linhas do Tempo',
  theme: 'WINDOW FUNCTIONS',
  artKey: 'oracle',
  dataset: 'kingdom',
  difficulty: 'hard',
  xpReward: 300,
  coinReward: 120,
  description:
    'Uma figura encapuzada que observa todas as linhas do tempo ao mesmo tempo. Ela vê cada venda e, ao mesmo tempo, o todo ao qual ela pertence.',
  lore:
    'The Oracle nunca agrupa. Ela enxerga cada registro sem perder de vista a janela que o cerca: o que veio antes, o que vem depois e o peso de cada momento no destino de quem o viveu.',
  problem: `O gerente do reino quer analisar o desempenho dos vendedores sem perder o detalhe de cada venda.

Para cada venda (sale_id), ele quer ver:
• o valor da venda (total);
• o total vendido pelo vendedor dessa venda, considerando todas as vendas dele;
• a posição da venda entre as vendas do mesmo vendedor (1 = venda de maior valor);
• o valor da venda anterior do mesmo vendedor, em ordem cronológica;
• a diferença entre a venda atual e a anterior;
• o percentual que a venda representa no total do vendedor (de 0 a 100).

Na primeira venda de cada vendedor não existe venda anterior: deixe vazio (NULL) ou 0 na venda anterior e na diferença.
O resultado deve ter uma linha por venda.`,
  objectives: [
    {
      id: 'oracle-seller-total',
      label: 'Total do vendedor',
      description: 'Total vendido pelo vendedor, em cada linha de venda.',
      damage: 20,
      mode: 'column',
      keyColumns: ['sale_id'],
      skill: 'SUM() OVER (PARTITION BY ...)',
      recoveryStage: 'sql-window-functions',
      solution: 'SELECT sale_id, SUM(total) OVER (PARTITION BY seller_id) AS v FROM sales',
      solutionColumn: 'v',
    },
    {
      id: 'oracle-rank',
      label: 'Ranking da venda',
      description: 'Posição da venda entre as vendas do vendedor.',
      damage: 20,
      mode: 'column',
      keyColumns: ['sale_id'],
      skill: 'RANK / ROW_NUMBER',
      recoveryStage: 'sql-window-functions',
      solution: 'SELECT sale_id, RANK() OVER (PARTITION BY seller_id ORDER BY total DESC) AS v FROM sales',
      solutionColumn: 'v',
    },
    {
      id: 'oracle-previous',
      label: 'Venda anterior',
      description: 'Valor da venda anterior do mesmo vendedor.',
      damage: 20,
      mode: 'column',
      keyColumns: ['sale_id'],
      skill: 'LAG()',
      recoveryStage: 'sql-window-functions',
      solution: 'SELECT sale_id, LAG(total) OVER (PARTITION BY seller_id ORDER BY sale_date) AS v FROM sales',
      solutionColumn: 'v',
    },
    {
      id: 'oracle-diff',
      label: 'Diferença',
      description: 'Diferença entre a venda atual e a anterior.',
      damage: 20,
      mode: 'column',
      keyColumns: ['sale_id'],
      skill: 'Expressões com window functions',
      recoveryStage: 'sql-window-functions',
      solution:
        'SELECT sale_id, total - LAG(total) OVER (PARTITION BY seller_id ORDER BY sale_date) AS v FROM sales',
      solutionColumn: 'v',
    },
    {
      id: 'oracle-share',
      label: 'Percentual do total',
      description: 'Quanto a venda representa no total do vendedor (0 a 100).',
      damage: 20,
      mode: 'column',
      keyColumns: ['sale_id'],
      skill: 'Razão com agregação em janela',
      recoveryStage: 'sql-window-functions',
      solution: 'SELECT sale_id, 100.0 * total / SUM(total) OVER (PARTITION BY seller_id) AS v FROM sales',
      solutionColumn: 'v',
    },
  ],
  hints: [
    {
      title: 'Olhe para trás',
      cost: 10,
      body: 'Pense em uma forma de acessar o registro anterior sem perder o detalhe de cada venda. GROUP BY resume demais.',
    },
    {
      title: 'Uma janela sobre os dados',
      cost: 20,
      body: 'Existe uma família de funções que calcula sobre um conjunto de linhas relacionadas sem agrupá-las. Uma delas acessa a linha anterior.',
    },
    {
      title: 'O nome do feitiço',
      cost: 30,
      body: 'Pesquise sobre LAG(), RANK() e SUM(...) OVER (PARTITION BY ... ORDER BY ...).',
    },
    {
      title: 'Solução parcial',
      cost: 60,
      body: 'SELECT sale_id, total,\n  SUM(total) OVER (PARTITION BY seller_id) AS total_vendedor,\n  LAG(total) OVER (PARTITION BY seller_id ORDER BY sale_date) AS anterior\nFROM sales;\n\nAinda faltam o ranking, a diferença e o percentual.',
    },
  ],
}
