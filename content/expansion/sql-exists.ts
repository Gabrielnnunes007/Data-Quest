import type { NewStage } from './helpers.ts'

const K = 'kingdom'

const stage: NewStage = {
  id: 'sql-exists',
  name: 'EXISTS',
  subtitle: 'As Sentinelas da Presença',
  description: 'Pergunte se algo existe sem multiplicar linhas: EXISTS, NOT EXISTS, subconsultas correlacionadas e a armadilha do NOT IN com NULL.',
  narrative: 'Nas muralhas de Eldoria, as sentinelas não contam quantos viajantes passaram: só respondem se alguém passou. Quem aprende a perguntar assim encontra ausências, recompras e clientes esquecidos sem inflar nenhum relatório.',
  artKey: 'lens',
  published: true,
  xpReward: 110,
  coinReward: 40,
  missions: [
    {
      title: 'Do IN ao EXISTS',
      briefing: 'As sentinelas herdaram as perguntas das Cavernas Aninhadas. Agora cada pergunta vira um teste de presença, linha a linha, ligado à consulta de fora.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: 'O setor de qualidade quer conversar com quem já devolveu alguma compra. Liste customer_id e name dos clientes que têm pelo menos uma venda com devolução registrada em returns. Cada cliente deve aparecer uma única vez.',
          expectedColumns: ['customer_id', 'name'],
          solution: 'SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.customer_id = c.customer_id)',
          skills: ['sql.exists', 'sql.correlated', 'sql.fan-out'],
          hints: [
            'A devolução não aponta para o cliente: returns liga-se a sales pelo sale_id, e só sales conhece o customer_id.',
            'Parta de customers e teste, para cada cliente, se existe alguma linha em sales com devolução. EXISTS responde sim ou não sem repetir o cliente.',
            'Dentro do EXISTS, junte sales e returns e amarre a subconsulta ao cliente de fora com s.customer_id = c.customer_id.',
          ],
          explanation: 'SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id\n  WHERE s.customer_id = c.customer_id\n)\n\nEXISTS só pergunta se a subconsulta devolve alguma linha, então cada cliente aparece uma vez, tenha uma ou várias devoluções. Um JOIN direto entre as três tabelas repetiria o cliente a cada venda devolvida.',
          commonErrors: [
            { solution: 'SELECT c.customer_id, c.name FROM customers c JOIN sales s ON s.customer_id = c.customer_id JOIN returns r ON r.sale_id = s.sale_id', message: 'O JOIN repete o cliente uma vez para cada venda devolvida: Cira, Olga e Quira aparecem duas vezes. Use EXISTS para testar a presença sem multiplicar linhas.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Complete a consulta do contexto: o comprador real quer as lojas (store_id e name) que venderam pelo menos um produto da categoria Armaduras em maio de 2026.',
          context: {
            text: 'Falta escrever a condição dentro do EXISTS.',
            code: { language: 'sql', source: "SELECT st.store_id, st.name\nFROM stores st\nWHERE EXISTS (\n  SELECT 1\n  FROM sales s\n  JOIN products p ON p.product_id = s.product_id\n  WHERE /* complete aqui */\n)" },
          },
          expectedColumns: ['store_id', 'name'],
          solution: "SELECT st.store_id, st.name FROM stores st WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = st.store_id AND p.category = 'Armaduras' AND s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01')",
          skills: ['sql.exists', 'sql.correlated', 'sql.dates'],
          hints: [
            'São três condições dentro da subconsulta: qual loja, qual categoria e qual período.',
            'A condição que liga a subconsulta à loja de fora é a correlação. Sem ela, o EXISTS dá a mesma resposta para todas as lojas.',
            "Escreva s.store_id = st.store_id AND p.category = 'Armaduras' e um intervalo de maio com >= '2026-05-01' e < '2026-06-01'.",
          ],
          explanation: "SELECT st.store_id, st.name\nFROM stores st\nWHERE EXISTS (\n  SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id\n  WHERE s.store_id = st.store_id\n    AND p.category = 'Armaduras'\n    AND s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01'\n)\n\nA correlação s.store_id = st.store_id faz a subconsulta ser avaliada para cada loja. Só as lojas 1, 3 e 5 venderam Armaduras em maio.",
          commonErrors: [
            { solution: "SELECT st.store_id, st.name FROM stores st WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Armaduras' AND s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01')", message: 'Sem s.store_id = st.store_id a subconsulta não depende da loja: como alguma Armadura foi vendida em maio, o EXISTS fica verdadeiro para todas as seis lojas.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'As duas consultas do contexto procuram quem comprou o Orbe de Agregação (product_id 14). A consulta A devolveu 6 linhas e a B devolveu 4. O que explica a diferença?',
          context: {
            code: { language: 'sql', source: '-- A\nSELECT c.name\nFROM customers c\nJOIN sales s ON s.customer_id = c.customer_id\nWHERE s.product_id = 14;\n\n-- B\nSELECT c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM sales s\n  WHERE s.customer_id = c.customer_id AND s.product_id = 14\n);' },
          },
          options: [
            'A repete o cliente uma vez para cada compra do Orbe; B só testa se existe ao menos uma compra e devolve cada cliente uma vez.',
            'B descarta os clientes que compraram o Orbe mais de uma vez, por isso tem menos linhas.',
            'A inclui clientes que nunca compraram o Orbe, porque o JOIN preserva todas as linhas de customers.',
            'EXISTS conta as compras e só devolve clientes com exatamente uma compra do Orbe.',
          ],
          correct: 0,
          explanation: 'O JOIN produz uma linha por par cliente e venda: dois clientes compraram o Orbe duas vezes e aparecem duplicados em A. EXISTS para na primeira linha encontrada e não multiplica nada, então B lista cada comprador uma vez.',
          skills: ['sql.exists', 'sql.fan-out', 'sql.interpretation'],
          hints: [
            'Pense em quantas linhas o JOIN gera para um cliente que comprou o mesmo produto em duas datas.',
            'EXISTS devolve apenas verdadeiro ou falso para cada cliente de fora. Ele não traz as linhas da subconsulta para o resultado.',
            'A diferença de 2 linhas corresponde a clientes repetidos em A, não a clientes perdidos em B.',
          ],
          commonErrors: [
            { option: 1, message: 'B não descarta ninguém: um cliente com duas compras torna o EXISTS verdadeiro do mesmo jeito. A diferença vem das duplicatas criadas pelo JOIN em A.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Quantos clientes de cada nível (tier) compraram pelo menos um produto da categoria Armas? Mostre tier e clientes. Conte pessoas, não vendas.',
          expectedColumns: ['tier', 'clientes'],
          solution: "SELECT c.tier, COUNT(*) AS clientes FROM customers c WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category = 'Armas') GROUP BY c.tier",
          skills: ['sql.exists', 'sql.group-by', 'sql.fan-out'],
          hints: [
            'O que se conta é cliente. Se a contagem partir das vendas, um cliente que comprou três Armas conta três vezes.',
            'Filtre customers com um EXISTS que procura uma venda de Armas daquele cliente e só depois agrupe por tier.',
            "Use WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON ... WHERE s.customer_id = c.customer_id AND p.category = 'Armas') e COUNT(*) com GROUP BY c.tier.",
          ],
          explanation: "SELECT c.tier, COUNT(*) AS clientes\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id\n  WHERE s.customer_id = c.customer_id AND p.category = 'Armas'\n)\nGROUP BY c.tier\n\nO EXISTS mantém cada cliente uma única vez antes do GROUP BY, então COUNT(*) conta pessoas. Com JOIN e COUNT(*), cada venda de Armas viraria uma linha a mais na contagem.",
          commonErrors: [
            { solution: "SELECT c.tier, COUNT(*) AS clientes FROM customers c JOIN sales s ON s.customer_id = c.customer_id JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Armas' GROUP BY c.tier", message: 'Esse COUNT(*) conta vendas de Armas, não clientes: quem comprou várias vezes é contado várias vezes. Filtre os clientes com EXISTS (ou conte customer_id distintos).' },
          ],
        },
        {
          dataset: K,
          prompt: 'Uma recompra acontece quando o mesmo cliente volta a comprar o mesmo produto em uma data posterior. Liste sale_id, customer_id e product_id das vendas que foram seguidas por uma recompra.',
          expectedColumns: ['sale_id', 'customer_id', 'product_id'],
          solution: 'SELECT s.sale_id, s.customer_id, s.product_id FROM sales s WHERE EXISTS (SELECT 1 FROM sales s2 WHERE s2.customer_id = s.customer_id AND s2.product_id = s.product_id AND s2.sale_date > s.sale_date)',
          difficulty: 'hard',
          skills: ['sql.exists', 'sql.correlated', 'sql.self-join'],
          hints: [
            'A tabela sales é comparada com ela mesma: uma linha de fora (a venda) e uma linha de dentro (a recompra).',
            'Use aliases diferentes, como s e s2, e correlacione cliente e produto. A ordem no tempo vem de uma terceira condição.',
            'No EXISTS: s2.customer_id = s.customer_id AND s2.product_id = s.product_id AND s2.sale_date > s.sale_date.',
          ],
          explanation: 'SELECT s.sale_id, s.customer_id, s.product_id\nFROM sales s\nWHERE EXISTS (\n  SELECT 1 FROM sales s2\n  WHERE s2.customer_id = s.customer_id\n    AND s2.product_id = s.product_id\n    AND s2.sale_date > s.sale_date\n)\n\nA subconsulta procura, para cada venda, outra venda do mesmo cliente e produto em data posterior. A condição de tempo estrita evita que a venda case com ela mesma e deixa de fora a última compra da sequência.',
          commonErrors: [
            { solution: 'SELECT s.sale_id, s.customer_id, s.product_id FROM sales s WHERE EXISTS (SELECT 1 FROM sales s2 WHERE s2.customer_id = s.customer_id AND s2.product_id = s.product_id AND s2.sale_id <> s.sale_id)', message: 'Com s2.sale_id <> s.sale_id você aceita qualquer outra compra, inclusive anteriores, e a última compra da sequência também entra. A recompra precisa ser posterior: compare as datas.' },
          ],
        },
        {
          dataset: K,
          prompt: "Para cada produto do catálogo, mostre name e uma coluna devolvido com o texto 'sim' quando o produto tem pelo menos uma venda devolvida e 'não' caso contrário.",
          expectedColumns: ['name', 'devolvido'],
          solution: "SELECT p.name, CASE WHEN EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.product_id = p.product_id) THEN 'sim' ELSE 'não' END AS devolvido FROM products p",
          skills: ['sql.exists', 'sql.case', 'sql.correlated'],
          hints: [
            'Todos os 15 produtos precisam aparecer, então o EXISTS não pode ficar no WHERE.',
            'EXISTS é uma expressão booleana: ela pode ser a condição de um CASE WHEN dentro do SELECT.',
            "Escreva CASE WHEN EXISTS (SELECT 1 FROM sales s JOIN returns r ON ... WHERE s.product_id = p.product_id) THEN 'sim' ELSE 'não' END.",
          ],
          explanation: "SELECT p.name,\n       CASE WHEN EXISTS (\n         SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id\n         WHERE s.product_id = p.product_id\n       ) THEN 'sim' ELSE 'não' END AS devolvido\nFROM products p\n\nNo SELECT, o EXISTS vira um sinalizador por linha e nenhum produto é descartado. Colocá-lo no WHERE listaria só os produtos devolvidos.",
          commonErrors: [
            { solution: "SELECT p.name, 'sim' AS devolvido FROM products p WHERE EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.product_id = p.product_id)", message: 'Com o EXISTS no WHERE, os produtos sem devolução somem do resultado. O pedido é para todos os produtos, com o sinalizador calculado no SELECT por um CASE.' },
          ],
        },
      ],
    },
    {
      title: 'Pedidos do Tesoureiro',
      briefing: 'O tesoureiro de Eldoria fala a língua dos negócios: "quem nunca", "em todas", "sem nenhuma". Cabe a você traduzir cada pedido em um teste de presença ou de ausência.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: 'O tesoureiro quer saber quanto cada loja faturou só com vendas que não tiveram devolução. Mostre store_id e faturamento_sem_devolucao.',
          expectedColumns: ['store_id', 'faturamento_sem_devolucao'],
          solution: 'SELECT s.store_id, SUM(s.total) AS faturamento_sem_devolucao FROM sales s WHERE NOT EXISTS (SELECT 1 FROM returns r WHERE r.sale_id = s.sale_id) GROUP BY s.store_id',
          skills: ['sql.exists', 'sql.group-by', 'sql.business-metric'],
          hints: [
            'Primeiro decida quais vendas entram na soma; depois some por loja.',
            'Uma venda sem devolução é uma venda para a qual não existe linha em returns com o mesmo sale_id.',
            'Filtre sales com NOT EXISTS (SELECT 1 FROM returns r WHERE r.sale_id = s.sale_id) e agrupe por store_id somando total.',
          ],
          explanation: 'SELECT s.store_id, SUM(s.total) AS faturamento_sem_devolucao\nFROM sales s\nWHERE NOT EXISTS (SELECT 1 FROM returns r WHERE r.sale_id = s.sale_id)\nGROUP BY s.store_id\n\nO NOT EXISTS remove as vendas devolvidas antes da agregação. Subtrair o refund não serve aqui: algumas devoluções foram parciais e o pedido é excluir a venda inteira.',
          commonErrors: [
            { solution: 'SELECT s.store_id, SUM(s.total) AS faturamento_sem_devolucao FROM sales s JOIN returns r ON r.sale_id = s.sale_id GROUP BY s.store_id', message: 'O JOIN com returns faz o oposto do pedido: soma apenas as vendas devolvidas. Para manter só as vendas sem devolução, use NOT EXISTS.' },
          ],
        },
        {
          dataset: K,
          prompt: 'A região Sul quer premiar clientes que circulam por ela inteira. Liste customer_id e name dos clientes que compraram em todas as lojas da região Sul. A consulta deve continuar correta se o reino abrir outra loja no Sul.',
          expectedColumns: ['customer_id', 'name'],
          solution: "SELECT c.customer_id, c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM stores st WHERE st.region = 'Sul' AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id AND s.store_id = st.store_id))",
          difficulty: 'hard',
          skills: ['sql.exists', 'sql.correlated', 'sql.logic'],
          hints: [
            '"Comprou em todas" é o mesmo que "não existe loja do Sul em que ele não comprou".',
            'São dois NOT EXISTS aninhados: o de fora percorre as lojas do Sul, o de dentro procura uma venda do cliente naquela loja.',
            "WHERE NOT EXISTS (SELECT 1 FROM stores st WHERE st.region = 'Sul' AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id AND s.store_id = st.store_id)).",
          ],
          explanation: "SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM stores st\n  WHERE st.region = 'Sul'\n    AND NOT EXISTS (\n      SELECT 1 FROM sales s\n      WHERE s.customer_id = c.customer_id AND s.store_id = st.store_id\n    )\n)\n\nÉ a divisão relacional: o cliente entra quando não sobra nenhuma loja do Sul sem compra dele. Como as lojas vêm de stores, uma nova loja no Sul passa a ser exigida automaticamente, sem mexer na consulta.",
          commonErrors: [
            { solution: "SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s JOIN stores st ON st.store_id = s.store_id WHERE s.customer_id = c.customer_id AND st.region = 'Sul')", message: 'Esse EXISTS aceita quem comprou em qualquer loja do Sul, mesmo que só em uma. "Em todas" pede a dupla negação: não pode existir loja do Sul sem compra do cliente.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O gerente comercial quer saber quais vendedores já atenderam algum cliente que mora na mesma cidade da loja onde o vendedor trabalha. Liste seller_id e name desses vendedores.',
          expectedColumns: ['seller_id', 'name'],
          solution: 'SELECT se.seller_id, se.name FROM sellers se JOIN stores st ON st.store_id = se.store_id WHERE EXISTS (SELECT 1 FROM sales s JOIN customers c ON c.customer_id = s.customer_id WHERE s.seller_id = se.seller_id AND c.city = st.city)',
          skills: ['sql.exists', 'sql.correlated', 'sql.multi-join'],
          hints: [
            'A cidade da loja está em stores e a cidade do cliente está em customers. A venda em sales liga o vendedor ao cliente.',
            'Junte sellers com stores na consulta de fora. A subconsulta pode usar colunas de qualquer tabela de fora, inclusive st.city.',
            'No EXISTS: s.seller_id = se.seller_id AND c.city = st.city, com sales unida a customers.',
          ],
          explanation: 'SELECT se.seller_id, se.name\nFROM sellers se\nJOIN stores st ON st.store_id = se.store_id\nWHERE EXISTS (\n  SELECT 1 FROM sales s JOIN customers c ON c.customer_id = s.customer_id\n  WHERE s.seller_id = se.seller_id AND c.city = st.city\n)\n\nA subconsulta se correlaciona com duas tabelas de fora: o vendedor (se) e a loja dele (st). Clientes sem cidade nunca satisfazem c.city = st.city, o que está correto aqui.',
          commonErrors: [
            { solution: 'SELECT se.seller_id, se.name FROM sellers se WHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id)', message: 'Esse filtro só confirma que o vendedor fez alguma venda. Falta exigir que o cliente daquela venda more na cidade da loja do vendedor.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O antiquário quer reforçar o estoque de Artefatos onde eles não giraram. Liste store_id e name das lojas que não venderam nenhum produto da categoria Artefatos no 2º trimestre de 2026 (abril a junho).',
          expectedColumns: ['store_id', 'name'],
          solution: "SELECT st.store_id, st.name FROM stores st WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = st.store_id AND p.category = 'Artefatos' AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-07-01')",
          skills: ['sql.exists', 'sql.anti-join', 'sql.dates'],
          hints: [
            'O resultado são lojas, então a consulta de fora é stores. A ausência é de vendas com duas características: categoria e período.',
            'Use NOT EXISTS com as duas condições dentro da subconsulta. Se o filtro de data ficar fora, ele não terá onde agir.',
            "Dentro: s.store_id = st.store_id AND p.category = 'Artefatos' AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-07-01'.",
          ],
          explanation: "SELECT st.store_id, st.name\nFROM stores st\nWHERE NOT EXISTS (\n  SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id\n  WHERE s.store_id = st.store_id AND p.category = 'Artefatos'\n    AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-07-01'\n)\n\nTodas as condições que definem a venda procurada ficam dentro do NOT EXISTS. Só as lojas 3 e 4 venderam Artefatos no trimestre, então as outras quatro aparecem.",
          commonErrors: [
            { solution: "SELECT st.store_id, st.name FROM stores st WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = st.store_id AND p.category = 'Artefatos')", message: 'Sem o filtro do 2º trimestre, você procurou lojas que nunca venderam Artefatos no semestre. O período faz parte da definição da venda que não pode existir.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Quais produtos venderam em todos os meses do 2º trimestre de 2026 (abril, maio e junho)? Liste product_id e name.',
          expectedColumns: ['product_id', 'name'],
          solution: "SELECT p.product_id, p.name FROM products p WHERE EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01') AND EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01') AND EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')",
          skills: ['sql.exists', 'sql.logic', 'sql.dates'],
          hints: [
            'Uma única subconsulta com o trimestre inteiro diria só se o produto vendeu em algum momento de abril a junho.',
            'Cada mês é uma exigência separada. Vários EXISTS ligados por AND exigem presença em cada período.',
            'Escreva três EXISTS correlacionados por s.product_id = p.product_id, cada um com o intervalo de um mês (>= início e < início do mês seguinte).',
          ],
          explanation: "SELECT p.product_id, p.name\nFROM products p\nWHERE EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01')\n  AND EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01')\n  AND EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')\n\nCada EXISTS confirma um mês, e o AND exige os três. Uma alternativa equivalente é contar meses distintos por produto com HAVING COUNT(DISTINCT ...) = 3.",
          commonErrors: [
            { solution: "SELECT p.product_id, p.name FROM products p WHERE EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-07-01')", message: 'Um EXISTS com o trimestre inteiro aceita produtos que venderam em apenas um dos meses. O pedido é presença em abril, em maio e em junho, cada mês testado separadamente.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O tesoureiro pede: "quero os clientes que não compraram Poções, inclusive os cadastrados que nunca compraram nada". Qual consulta atende exatamente a esse pedido?',
          options: [
            "SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category = 'Poções')",
            "SELECT DISTINCT c.name FROM customers c JOIN sales s ON s.customer_id = c.customer_id JOIN products p ON p.product_id = s.product_id WHERE p.category <> 'Poções'",
            "SELECT c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category <> 'Poções')",
            "SELECT c.name FROM customers c WHERE c.customer_id NOT IN (SELECT s.customer_id FROM sales s)",
          ],
          correct: 0,
          explanation: 'Só o NOT EXISTS expressa "não existe compra de Poção deste cliente" e mantém quem nunca comprou. As versões com <> aceitam qualquer cliente que comprou outra coisa, mesmo que também tenha comprado Poções, e a última lista apenas quem nunca comprou nada.',
          skills: ['sql.exists', 'sql.anti-join', 'sql.business-metric'],
          hints: [
            'Teste cada opção mentalmente com um cliente que comprou uma Poção e uma Arma. Ele deve ficar de fora.',
            'Filtrar category <> \'Poções\' olha cada venda isoladamente; a pergunta é sobre a ausência de qualquer venda de Poção do cliente.',
            'A ausência total, que também inclui quem nunca comprou, é escrita com NOT EXISTS sobre as vendas de Poções daquele cliente.',
          ],
          commonErrors: [
            { option: 1, message: 'Com <> \'Poções\', um cliente que comprou uma Poção e uma Arma entra pela venda da Arma. Além disso, o JOIN elimina os clientes sem compras, que o pedido quer incluir.' },
          ],
        },
      ],
    },
    {
      title: 'Ecos Falsos',
      briefing: 'Algumas sentinelas respondem "sim" para todo mundo, outras ficam mudas diante de um vazio. Investigue cada consulta suspeita e conserte o teste de presença.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: "A auditoria pediu as lojas (store_id e name) que tiveram pelo menos uma devolução com motivo 'Defeito'. A consulta do contexto devolveu todas as seis lojas. Corrija-a.",
          context: {
            code: { language: 'sql', source: "SELECT st.store_id, st.name\nFROM stores st\nWHERE EXISTS (\n  SELECT 1\n  FROM sales s\n  JOIN returns r ON r.sale_id = s.sale_id\n  WHERE r.reason = 'Defeito'\n)" },
          },
          expectedColumns: ['store_id', 'name'],
          solution: "SELECT st.store_id, st.name FROM stores st WHERE EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.store_id = st.store_id AND r.reason = 'Defeito')",
          skills: ['sql.debug', 'sql.correlated', 'sql.exists'],
          hints: [
            'Se o resultado é igual para todas as lojas, a subconsulta não está olhando para a loja de cada linha.',
            'Uma subconsulta sem referência à consulta de fora é avaliada uma vez só, e o mesmo verdadeiro vale para todas as linhas.',
            "Acrescente a correlação s.store_id = st.store_id ao WHERE da subconsulta, junto com r.reason = 'Defeito'.",
          ],
          explanation: "SELECT st.store_id, st.name\nFROM stores st\nWHERE EXISTS (\n  SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id\n  WHERE s.store_id = st.store_id AND r.reason = 'Defeito'\n)\n\nSem correlação, o EXISTS pergunta apenas se existe alguma devolução por defeito no reino, e a resposta é sim para qualquer loja. Com s.store_id = st.store_id sobram as lojas 1, 3 e 4.",
          commonErrors: [
            { solution: "SELECT st.store_id, st.name FROM stores st WHERE EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.store_id = st.store_id)", message: 'Agora a subconsulta está correlacionada, mas o filtro do motivo sumiu: entram lojas com qualquer devolução. Mantenha as duas condições dentro do EXISTS.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O colecionador pediu os clientes (customer_id e name) que compraram o Orbe de Agregação (product_id 14) ou o Cristal de Janela (product_id 15). A consulta do contexto devolveu os 20 clientes cadastrados. Encontre o erro e corrija.',
          context: {
            code: { language: 'sql', source: 'SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM sales s\n  WHERE s.customer_id = c.customer_id\n    AND s.product_id = 14 OR s.product_id = 15\n)' },
          },
          expectedColumns: ['customer_id', 'name'],
          solution: 'SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id AND s.product_id IN (14, 15))',
          skills: ['sql.debug', 'sql.logic', 'sql.exists'],
          hints: [
            'A correlação está escrita, então o problema não é a falta dela. Olhe como AND e OR se combinam no WHERE da subconsulta.',
            'AND tem precedência sobre OR: a condição vira (cliente E produto 14) OU (produto 15), e o segundo ramo ignora o cliente.',
            'Agrupe os produtos com parênteses, (s.product_id = 14 OR s.product_id = 15), ou use s.product_id IN (14, 15).',
          ],
          explanation: 'SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM sales s\n  WHERE s.customer_id = c.customer_id AND s.product_id IN (14, 15)\n)\n\nSem parênteses, o ramo "OR s.product_id = 15" encontra qualquer venda do Cristal e torna o EXISTS verdadeiro para todo cliente. Com IN, a correlação vale para os dois produtos.',
          commonErrors: [
            { solution: 'SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id AND s.product_id = 14)', message: 'Você removeu o OR e perdeu os compradores do Cristal de Janela. O pedido inclui os dois produtos: agrupe-os com parênteses ou IN.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O estoquista quer as vendas recordistas de cada produto: liste sale_id, product_id e quantity das vendas cuja quantidade é a maior já vendida daquele mesmo produto. A consulta do contexto não respeita o "daquele mesmo produto". Corrija-a.',
          context: {
            code: { language: 'sql', source: 'SELECT sale_id, product_id, quantity\nFROM sales\nWHERE quantity = (\n  SELECT MAX(quantity)\n  FROM sales\n  WHERE product_id = product_id\n)' },
          },
          expectedColumns: ['sale_id', 'product_id', 'quantity'],
          solution: 'SELECT s.sale_id, s.product_id, s.quantity FROM sales s WHERE s.quantity = (SELECT MAX(s2.quantity) FROM sales s2 WHERE s2.product_id = s.product_id)',
          difficulty: 'hard',
          skills: ['sql.debug', 'sql.correlated', 'sql.alias'],
          hints: [
            'Dentro da subconsulta, a qual tabela product_id se refere? O nome mais próximo vence.',
            'Sem aliases, product_id = product_id compara a linha interna com ela mesma, sempre verdadeiro. O MAX vira o máximo do reino inteiro.',
            'Dê aliases diferentes (s fora, s2 dentro) e escreva s2.product_id = s.product_id para correlacionar.',
          ],
          explanation: 'SELECT s.sale_id, s.product_id, s.quantity\nFROM sales s\nWHERE s.quantity = (\n  SELECT MAX(s2.quantity) FROM sales s2\n  WHERE s2.product_id = s.product_id\n)\n\nNa versão quebrada, as duas referências apontavam para a tabela da subconsulta e o filtro não fazia nada, então só apareciam vendas com quantidade 5. Com aliases, produtos cujo recorde é 3 (como a Lâmina de Filtro) também entram.',
          commonErrors: [
            { solution: 'SELECT sale_id, product_id, quantity FROM sales WHERE quantity = (SELECT MAX(quantity) FROM sales)', message: 'Essa é a comparação com o máximo do reino inteiro, que é o que a consulta quebrada fazia. Produtos cujo recorde é menor que 5 ficam de fora: correlacione pelo produto.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O time de expansão quer os clientes que não podem ser atribuídos a uma loja da própria cidade, incluindo quem não tem cidade cadastrada. Liste customer_id e name. A consulta do contexto voltou vazia. Corrija-a.',
          context: {
            code: { language: 'sql', source: 'SELECT c.customer_id, c.name\nFROM customers c\nWHERE c.city NOT IN (SELECT st.city FROM stores st)' },
          },
          expectedColumns: ['customer_id', 'name'],
          solution: 'SELECT c.customer_id, c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM stores st WHERE st.city = c.city)',
          skills: ['sql.debug', 'sql.null-logic', 'sql.exists'],
          hints: [
            'Todos os clientes com cidade moram em cidades que têm loja. Então quem deveria sobrar? Olhe os clientes com city nula.',
            'Para um cliente com city NULL, NULL NOT IN (...) não é verdadeiro nem falso: é desconhecido, e o WHERE descarta a linha.',
            'NOT EXISTS (SELECT 1 FROM stores st WHERE st.city = c.city) é verdadeiro quando nenhuma loja casa, e NULL nunca casa com nada.',
          ],
          explanation: 'SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM stores st WHERE st.city = c.city)\n\nAqui o NULL está do lado de fora: city NOT IN (...) com city nula dá desconhecido e a linha cai. NOT EXISTS só pergunta se alguma loja casa, e como NULL não casa com nenhuma, os três clientes sem cidade aparecem.',
          commonErrors: [
            { solution: 'SELECT c.customer_id, c.name FROM customers c WHERE c.city NOT IN (SELECT st.city FROM stores st)', message: 'Essa é a consulta original: NOT IN com o valor de fora nulo nunca é verdadeiro, então os clientes sem cidade somem e o resultado fica vazio. Troque por NOT EXISTS.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O marketing rodou a consulta do contexto para achar lojas em cidades sem nenhum cliente de nível prata. Ela voltou vazia, embora nenhum cliente prata more em Myrr. Qual é a causa?',
          context: {
            code: { language: 'sql', source: "SELECT st.name\nFROM stores st\nWHERE st.city NOT IN (\n  SELECT c.city FROM customers c WHERE c.tier = 'prata'\n);\n-- 0 linhas" },
            table: { caption: 'Cidades dos clientes prata', columns: ['name', 'city'], rows: [['Bram Pedrafria', 'Valdris'], ['Elsa Brumal', 'Lunaris'], ['Hugo Sombral', 'Valdris'], ['Kira Solano', null], ['Nilo Escarpa', 'Valdris'], ['Quira Lume', 'Lunaris'], ['Tomas Ermo', 'Valdris']] },
          },
          options: [
            'A subconsulta devolve um NULL (Kira Solano). Para Myrr, "Myrr <> NULL" é desconhecido, então NOT IN nunca fica verdadeiro e nenhuma loja passa.',
            'Valdris aparece repetida na subconsulta, e NOT IN exige que a lista não tenha duplicatas.',
            'NOT IN só funciona com números; para texto seria preciso usar NOT LIKE.',
            'Faltou correlacionar a subconsulta com st.city, por isso ela é avaliada uma vez só e descarta todas as lojas.',
          ],
          correct: 0,
          explanation: 'x NOT IN (a, b, NULL) equivale a x <> a AND x <> b AND x <> NULL. A última comparação é desconhecida, então o resultado nunca é verdadeiro. Use NOT EXISTS ou filtre c.city IS NOT NULL dentro da subconsulta.',
          skills: ['sql.null-logic', 'sql.in-subquery', 'sql.interpretation'],
          hints: [
            'Olhe a tabela do contexto com atenção: existe algum valor diferente dos outros na coluna city?',
            'NOT IN é uma série de comparações <> ligadas por AND. Pense no que acontece com uma comparação contra NULL.',
            'Uma única comparação desconhecida em um AND impede que o resultado seja verdadeiro, para qualquer cidade.',
          ],
          commonErrors: [
            { option: 3, message: 'NOT IN não precisa de correlação: a lista é a mesma para todas as lojas e isso está certo. O problema é o NULL dentro da lista, que torna o NOT IN desconhecido.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'Um colega quis listar os clientes que já compraram alguma coisa e escreveu a consulta do contexto. A tabela customers tem 20 clientes, e 3 deles nunca compraram. Quantas linhas essa consulta devolve?',
          context: {
            code: { language: 'sql', source: 'SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT MAX(s.total)\n  FROM sales s\n  WHERE s.customer_id = c.customer_id\n)' },
          },
          answers: [20],
          format: 'number',
          explanation: 'Uma agregação sem GROUP BY sempre devolve exatamente uma linha, mesmo sem vendas (com MAX nulo). EXISTS só verifica se há linha, não o valor, então fica verdadeiro para os 20 clientes. Para testar compras, use SELECT 1 sem agregação.',
          skills: ['sql.exists', 'sql.aggregate', 'sql.debug'],
          hints: [
            'EXISTS não olha o valor da linha devolvida, só se alguma linha existe.',
            'Quantas linhas um SELECT MAX(...) sem GROUP BY devolve quando o WHERE não encontra nada?',
            'Mesmo sem vendas, a agregação devolve uma linha com MAX nulo. Isso basta para o EXISTS.',
          ],
          commonErrors: [
            { answer: 17, message: 'Seria 17 se a subconsulta não tivesse agregação. Com MAX sem GROUP BY, ela sempre devolve uma linha (com NULL quando não há vendas) e o EXISTS fica verdadeiro para todos.' },
          ],
        },
      ],
    },
    {
      title: 'Caminhos Paralelos',
      briefing: 'Entre os sábios do reino, cada pergunta tem mais de um caminho: JOIN, IN, EXISTS, agregação. Escolha o que responde ao pedido sem efeitos colaterais.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'choice',
          prompt: 'O relatório precisa mostrar o nome do cliente e a data de cada compra de Artefatos que ele fez. Qual abordagem é a adequada?',
          options: [
            'JOIN entre customers, sales e products filtrando a categoria: as colunas da venda precisam aparecer no resultado.',
            'WHERE EXISTS em customers, porque EXISTS evita duplicatas.',
            'WHERE customer_id IN (subconsulta das vendas de Artefatos), que traz a data junto.',
            'NOT EXISTS, para excluir os clientes que compraram outras categorias.',
          ],
          correct: 0,
          explanation: 'EXISTS e IN apenas filtram linhas da tabela de fora; nenhuma coluna da subconsulta chega ao resultado. Quando a data de cada compra é pedida, o resultado tem uma linha por compra, e isso é JOIN. Aqui a "duplicação" é exatamente o que se quer.',
          skills: ['sql.exists', 'sql.inner-join', 'sql.interpretation'],
          hints: [
            'Pergunte primeiro: o resultado tem uma linha por cliente ou uma linha por compra?',
            'Colunas de uma subconsulta em EXISTS ou IN não podem ser exibidas no SELECT de fora.',
            'Quando o detalhe da tabela relacionada precisa aparecer, a ferramenta é o JOIN, e as linhas repetidas por cliente são o resultado esperado.',
          ],
          commonErrors: [
            { option: 1, message: 'EXISTS evita duplicatas porque não traz nada da subconsulta, e é justamente por isso que a data da compra não pode aparecer. Aqui você precisa de uma linha por compra: JOIN.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Para o quadro de pessoal, mostre store_id, name, a quantidade de vendedores da loja (vendedores) e a quantidade de vendas da loja (vendas). Cuidado: as duas contagens vêm de tabelas diferentes.',
          expectedColumns: ['store_id', 'name', 'vendedores', 'vendas'],
          solution: 'SELECT st.store_id, st.name, (SELECT COUNT(*) FROM sellers se WHERE se.store_id = st.store_id) AS vendedores, (SELECT COUNT(*) FROM sales s WHERE s.store_id = st.store_id) AS vendas FROM stores st',
          skills: ['sql.correlated', 'sql.fan-out', 'sql.scalar-subquery'],
          hints: [
            'Se você juntar stores com sellers e com sales ao mesmo tempo, cada venda se combina com cada vendedor da loja.',
            'Uma subconsulta correlacionada no SELECT calcula uma contagem por loja sem multiplicar as linhas da outra tabela.',
            'Escreva duas colunas assim: (SELECT COUNT(*) FROM sellers se WHERE se.store_id = st.store_id) e o equivalente para sales.',
          ],
          explanation: 'SELECT st.store_id, st.name,\n       (SELECT COUNT(*) FROM sellers se WHERE se.store_id = st.store_id) AS vendedores,\n       (SELECT COUNT(*) FROM sales s WHERE s.store_id = st.store_id) AS vendas\nFROM stores st\n\nCada subconsulta conta em sua própria tabela, uma vez por loja. Juntar as duas tabelas no FROM gera vendedores x vendas linhas por loja e dobra as contagens, já que cada loja tem dois vendedores.',
          commonErrors: [
            { solution: 'SELECT st.store_id, st.name, COUNT(se.seller_id) AS vendedores, COUNT(s.sale_id) AS vendas FROM stores st JOIN sellers se ON se.store_id = st.store_id JOIN sales s ON s.store_id = st.store_id GROUP BY st.store_id, st.name', message: 'Os dois JOINs combinam cada vendedor com cada venda da loja, e as duas contagens ficam iguais e infladas. Conte cada tabela separadamente, com subconsultas correlacionadas.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O mestre da guilda quer os vendedores consistentes: aqueles cujas vendas foram todas acima de 50. Liste seller_id e name. Resolva como preferir (NOT EXISTS ou agregação), mas confira se a regra vale para todas as vendas.',
          expectedColumns: ['seller_id', 'name'],
          solution: 'SELECT se.seller_id, se.name FROM sellers se WHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id) AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.total <= 50)',
          skills: ['sql.exists', 'sql.logic', 'sql.having'],
          hints: [
            '"Todas acima de 50" é o mesmo que "nenhuma venda de 50 ou menos".',
            'Uma forma é NOT EXISTS procurando uma venda com total <= 50. Outra é agrupar por vendedor e exigir MIN(total) > 50.',
            'Com NOT EXISTS, some também um EXISTS de qualquer venda: assim um vendedor sem vendas não passa por "nenhuma venda ruim".',
          ],
          explanation: 'SELECT se.seller_id, se.name\nFROM sellers se\nWHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id)\n  AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.total <= 50)\n\nA regra "para todas" vira a ausência de um contraexemplo. O EXISTS extra protege contra a verdade vazia: sem vendas, nenhuma venda seria ruim. A versão com GROUP BY e HAVING MIN(total) > 50 dá o mesmo resultado.',
          commonErrors: [
            { solution: 'SELECT se.seller_id, se.name FROM sellers se WHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.total > 50)', message: 'Esse EXISTS aceita quem tem pelo menos uma venda acima de 50, o que vale para quase todos. "Todas acima" pede que não exista nenhuma venda de 50 ou menos.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Duas consultas tentam listar os clientes sem nenhuma compra em junho de 2026. Qual delas está correta?',
          context: {
            code: { language: 'sql', source: "-- A\nSELECT c.customer_id\nFROM customers c\nLEFT JOIN sales s ON s.customer_id = c.customer_id\nWHERE s.sale_date >= '2026-06-01'\n  AND s.sale_id IS NULL;\n\n-- B\nSELECT c.customer_id\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM sales s\n  WHERE s.customer_id = c.customer_id\n    AND s.sale_date >= '2026-06-01'\n);" },
          },
          options: [
            'B. Em A, o filtro de data no WHERE exige uma venda real, e s.sale_id IS NULL nunca é verdadeiro ao mesmo tempo: A volta vazia.',
            'A. LEFT JOIN com IS NULL é sempre a forma correta de anti-join, e B ignora quem nunca comprou.',
            'As duas são equivalentes: o LEFT JOIN preserva todos os clientes.',
            'Nenhuma: as duas listam apenas os clientes que compraram em junho.',
          ],
          correct: 0,
          explanation: 'No LEFT JOIN, a data deveria estar no ON (LEFT JOIN sales s ON ... AND s.sale_date >= \'2026-06-01\'). No WHERE, ela descarta as linhas sem venda, e as que sobram têm sale_id preenchido. O NOT EXISTS deixa as condições da venda procurada juntas dentro da subconsulta e não tem essa armadilha.',
          skills: ['sql.anti-join', 'sql.left-join', 'sql.exists'],
          hints: [
            'Em A, pense em uma linha de cliente sem vendas em junho: que valor s.sale_date tem nela?',
            'Uma condição sobre a tabela da direita no WHERE remove as linhas em que ela veio nula, e o LEFT JOIN vira um INNER JOIN.',
            'Para A funcionar, a condição de data teria de ir para o ON. B já põe todas as condições dentro do NOT EXISTS.',
          ],
          commonErrors: [
            { option: 2, message: 'O LEFT JOIN preserva os clientes, mas o WHERE com s.sale_date >= ... descarta as linhas sem venda logo depois. A e B não são equivalentes: A volta vazia.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Para cada vendedor, mostre a venda mais recente: seller_id, sale_id, sale_date e total. Nenhum vendedor tem duas vendas na mesma data. Use NOT EXISTS ou uma subconsulta com MAX, como achar melhor.',
          expectedColumns: ['seller_id', 'sale_id', 'sale_date', 'total'],
          solution: 'SELECT s.seller_id, s.sale_id, s.sale_date, s.total FROM sales s WHERE NOT EXISTS (SELECT 1 FROM sales s2 WHERE s2.seller_id = s.seller_id AND s2.sale_date > s.sale_date)',
          skills: ['sql.exists', 'sql.correlated', 'sql.top-n-group'],
          hints: [
            'A venda mais recente de um vendedor é aquela depois da qual ele não vendeu mais nada.',
            'Isso é um NOT EXISTS: não existe outra venda do mesmo vendedor com data maior. A alternativa é comparar sale_date com o MAX correlacionado.',
            'NOT EXISTS (SELECT 1 FROM sales s2 WHERE s2.seller_id = s.seller_id AND s2.sale_date > s.sale_date).',
          ],
          explanation: 'SELECT s.seller_id, s.sale_id, s.sale_date, s.total\nFROM sales s\nWHERE NOT EXISTS (\n  SELECT 1 FROM sales s2\n  WHERE s2.seller_id = s.seller_id AND s2.sale_date > s.sale_date\n)\n\nUma venda sobrevive quando nenhuma outra do mesmo vendedor é posterior. É equivalente a s.sale_date = (SELECT MAX(sale_date) ... do mesmo vendedor); se houvesse duas vendas na mesma data, as duas formas trariam as duas.',
          commonErrors: [
            { solution: 'SELECT s.seller_id, s.sale_id, s.sale_date, s.total FROM sales s WHERE s.sale_date = (SELECT MAX(sale_date) FROM sales)', message: 'Esse MAX é do reino inteiro, não do vendedor: só aparecem as vendas do último dia com movimento. Correlacione a comparação pelo seller_id.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Para a revisão de catálogo, liste product_id e name dos produtos que já foram vendidos, mas nunca para um cliente de nível ouro.',
          expectedColumns: ['product_id', 'name'],
          solution: "SELECT p.product_id, p.name FROM products p WHERE EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id) AND NOT EXISTS (SELECT 1 FROM sales s JOIN customers c ON c.customer_id = s.customer_id WHERE s.product_id = p.product_id AND c.tier = 'ouro')",
          skills: ['sql.exists', 'sql.anti-join', 'sql.logic'],
          hints: [
            'São duas exigências sobre o mesmo produto: uma de presença (vendido) e uma de ausência (nenhuma venda para ouro).',
            'Combine EXISTS e NOT EXISTS com AND, cada um com sua subconsulta correlacionada pelo product_id.',
            "A subconsulta do NOT EXISTS junta sales e customers e filtra c.tier = 'ouro'. A do EXISTS só procura qualquer venda do produto.",
          ],
          explanation: "SELECT p.product_id, p.name\nFROM products p\nWHERE EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id)\n  AND NOT EXISTS (\n    SELECT 1 FROM sales s JOIN customers c ON c.customer_id = s.customer_id\n    WHERE s.product_id = p.product_id AND c.tier = 'ouro'\n  )\n\nO NOT EXISTS afasta qualquer produto com ao menos uma venda para ouro. Filtrar c.tier <> 'ouro' em um JOIN faria o contrário: aceitaria produtos que também venderam para ouro, desde que tivessem outra venda.",
          commonErrors: [
            { solution: "SELECT DISTINCT p.product_id, p.name FROM products p JOIN sales s ON s.product_id = p.product_id JOIN customers c ON c.customer_id = s.customer_id WHERE c.tier <> 'ouro'", message: "c.tier <> 'ouro' olha venda por venda: um produto vendido para ouro e também para prata entra pela venda da prata. A exigência é que não exista nenhuma venda para ouro: NOT EXISTS." },
          ],
        },
      ],
    },
    {
      title: 'O Dossiê de Fidelidade',
      briefing: 'O conselho vai lançar a Ordem dos Fiéis. Antes, quer um dossiê completo: quem volta rápido, quem devolveu e voltou, como cada nível se comporta e quem deve receber o primeiro convite.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: K,
          prompt: 'Primeiro passo do dossiê: liste customer_id e name dos clientes que, em algum momento, voltaram a comprar no máximo 7 dias depois de uma compra anterior (data posterior, até 7 dias de diferença).',
          expectedColumns: ['customer_id', 'name'],
          solution: 'SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales a JOIN sales b ON b.customer_id = a.customer_id AND b.sale_date > a.sale_date AND b.sale_date <= a.sale_date + 7 WHERE a.customer_id = c.customer_id)',
          difficulty: 'hard',
          skills: ['sql.exists', 'sql.self-join', 'sql.date-math'],
          hints: [
            'Você precisa de um par de compras do mesmo cliente: uma anterior e uma posterior, próximas no tempo.',
            'Dentro do EXISTS, junte sales com ela mesma (a e b) pelo cliente e limite a diferença de datas. Somar um inteiro a uma date soma dias.',
            'Condições do par: b.customer_id = a.customer_id AND b.sale_date > a.sale_date AND b.sale_date <= a.sale_date + 7, e a correlação a.customer_id = c.customer_id.',
          ],
          explanation: 'SELECT c.customer_id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1\n  FROM sales a\n  JOIN sales b ON b.customer_id = a.customer_id\n              AND b.sale_date > a.sale_date\n              AND b.sale_date <= a.sale_date + 7\n  WHERE a.customer_id = c.customer_id\n)\n\nO EXISTS procura qualquer par de compras próximas e devolve cada cliente uma vez, por mais pares que ele tenha. Com >= no lugar de >, duas compras no mesmo dia também contariam como "voltar".',
          commonErrors: [
            { solution: 'SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales a JOIN sales b ON b.customer_id = a.customer_id AND b.sale_date > a.sale_date AND b.sale_date <= a.sale_date + 30 WHERE a.customer_id = c.customer_id)', message: 'A janela usada foi de 30 dias, e quase todos os clientes passam. O critério do dossiê é voltar em até 7 dias.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Segundo passo: quais devoluções não afastaram o cliente? Liste sale_id, customer_id e product_id das vendas devolvidas em que o mesmo cliente comprou o mesmo produto de novo depois da data da devolução.',
          expectedColumns: ['sale_id', 'customer_id', 'product_id'],
          solution: 'SELECT s.sale_id, s.customer_id, s.product_id FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE EXISTS (SELECT 1 FROM sales s2 WHERE s2.customer_id = s.customer_id AND s2.product_id = s.product_id AND s2.sale_date > r.returned_on)',
          difficulty: 'hard',
          skills: ['sql.exists', 'sql.correlated', 'sql.inner-join'],
          hints: [
            'A referência de tempo não é a data da venda, é a data da devolução, que está em returns.',
            'Junte sales com returns na consulta de fora. A subconsulta pode comparar com r.returned_on porque r é uma tabela de fora.',
            'No EXISTS: mesmo cliente, mesmo produto e s2.sale_date > r.returned_on.',
          ],
          explanation: 'SELECT s.sale_id, s.customer_id, s.product_id\nFROM sales s\nJOIN returns r ON r.sale_id = s.sale_id\nWHERE EXISTS (\n  SELECT 1 FROM sales s2\n  WHERE s2.customer_id = s.customer_id\n    AND s2.product_id = s.product_id\n    AND s2.sale_date > r.returned_on\n)\n\nO JOIN de fora fica no grão da venda devolvida (cada venda tem no máximo uma devolução), e o EXISTS procura uma nova compra depois da devolução. Comparar com s.sale_date contaria recompras feitas antes de o cliente devolver.',
          commonErrors: [
            { solution: 'SELECT s.sale_id, s.customer_id, s.product_id FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE EXISTS (SELECT 1 FROM sales s2 WHERE s2.customer_id = s.customer_id AND s2.product_id = s.product_id AND s2.sale_id <> s.sale_id)', message: 'Com s2.sale_id <> s.sale_id entra qualquer outra compra do produto, inclusive as feitas antes da devolução. O dossiê quer saber se o cliente voltou depois de devolver: compare com r.returned_on.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Terceiro passo: o retrato de cada nível. Para cada tier, mostre clientes (cadastrados), compradores (com pelo menos uma compra) e com_devolucao (com pelo menos uma venda devolvida).',
          expectedColumns: ['tier', 'clientes', 'compradores', 'com_devolucao'],
          solution: 'SELECT c.tier, COUNT(*) AS clientes, COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS compradores, COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.customer_id = c.customer_id)) AS com_devolucao FROM customers c GROUP BY c.tier',
          skills: ['sql.exists', 'sql.conditional-agg', 'sql.group-by'],
          hints: [
            'As três contagens são de clientes, no grão de customers. Juntar sales mudaria o grão para vendas.',
            'Agregação condicional aceita qualquer condição booleana, inclusive EXISTS: COUNT(*) FILTER (WHERE EXISTS (...)).',
            'Agrupe customers por tier e escreva duas colunas com FILTER: uma com EXISTS de qualquer venda e outra com EXISTS de venda com devolução.',
          ],
          explanation: 'SELECT c.tier,\n       COUNT(*) AS clientes,\n       COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS compradores,\n       COUNT(*) FILTER (WHERE EXISTS (\n         SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id\n         WHERE s.customer_id = c.customer_id)) AS com_devolucao\nFROM customers c\nGROUP BY c.tier\n\nA consulta fica no grão de clientes e cada EXISTS vira um sinalizador contado pelo FILTER. Com JOINs, clientes, compradores e devoluções seriam contados em linhas de venda.',
          commonErrors: [
            { solution: 'SELECT c.tier, COUNT(*) AS clientes, COUNT(s.sale_id) AS compradores, COUNT(r.return_id) AS com_devolucao FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY c.tier', message: 'Os LEFT JOINs levam a consulta para o grão de vendas: clientes vira número de linhas e compradores vira número de vendas. Fique em customers e use EXISTS dentro de FILTER.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Quarto passo: a primeira impressão. Liste sale_id, customer_id e sale_date das vendas que foram a primeira compra do cliente no reino (não existe venda do mesmo cliente em data anterior) e que eram de produtos da categoria Artefatos.',
          expectedColumns: ['sale_id', 'customer_id', 'sale_date'],
          solution: "SELECT s.sale_id, s.customer_id, s.sale_date FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos' AND NOT EXISTS (SELECT 1 FROM sales e WHERE e.customer_id = s.customer_id AND e.sale_date < s.sale_date)",
          skills: ['sql.exists', 'sql.correlated', 'sql.inner-join'],
          hints: [
            'Há duas condições: a venda é de Artefato e é a primeira do cliente. A segunda depende das outras vendas do mesmo cliente.',
            'A primeira compra é aquela para a qual não existe compra anterior do mesmo cliente. A categoria não entra nesse teste.',
            "Junte sales e products, filtre p.category = 'Artefatos' e acrescente NOT EXISTS (SELECT 1 FROM sales e WHERE e.customer_id = s.customer_id AND e.sale_date < s.sale_date).",
          ],
          explanation: "SELECT s.sale_id, s.customer_id, s.sale_date\nFROM sales s\nJOIN products p ON p.product_id = s.product_id\nWHERE p.category = 'Artefatos'\n  AND NOT EXISTS (\n    SELECT 1 FROM sales e\n    WHERE e.customer_id = s.customer_id AND e.sale_date < s.sale_date\n  )\n\nO NOT EXISTS olha todas as vendas do cliente, de qualquer categoria. Se a subconsulta também filtrasse Artefatos, ela acharia a primeira compra de Artefato, que não é a mesma coisa que a primeira compra.",
          commonErrors: [
            { solution: "SELECT s.sale_id, s.customer_id, s.sale_date FROM sales s JOIN products p ON p.product_id = s.product_id WHERE p.category = 'Artefatos' AND NOT EXISTS (SELECT 1 FROM sales e JOIN products pe ON pe.product_id = e.product_id WHERE e.customer_id = s.customer_id AND pe.category = 'Artefatos' AND e.sale_date < s.sale_date)", message: 'Você restringiu a subconsulta a Artefatos, então encontrou a primeira compra de Artefato de cada cliente, mesmo que ele já tivesse comprado outras coisas antes. A primeira compra considera todas as categorias.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Último passo: a lista do primeiro convite. Liste customer_id e name dos clientes que (1) nunca tiveram uma venda devolvida, (2) compraram pelo menos um produto das categorias Armas ou Armaduras e (3) não fizeram nenhuma compra em junho de 2026.',
          expectedColumns: ['customer_id', 'name'],
          solution: "SELECT c.customer_id, c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.customer_id = c.customer_id) AND EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category IN ('Armas', 'Armaduras')) AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')",
          difficulty: 'hard',
          skills: ['sql.exists', 'sql.anti-join', 'sql.business-metric'],
          hints: [
            'Cada critério é independente e fala de um conjunto diferente de vendas do cliente. Trate um de cada vez.',
            'Dois critérios são de ausência (NOT EXISTS) e um é de presença (EXISTS), todos correlacionados pelo customer_id e ligados por AND.',
            "Monte: NOT EXISTS (venda com devolução) AND EXISTS (venda de Armas ou Armaduras) AND NOT EXISTS (venda com sale_date em junho).",
          ],
          explanation: "SELECT c.customer_id, c.name\nFROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.customer_id = c.customer_id)\n  AND EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id\n              WHERE s.customer_id = c.customer_id AND p.category IN ('Armas', 'Armaduras'))\n  AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id\n                  AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')\n\nCada subconsulta responde a um critério sobre um recorte diferente das vendas. Tentar resolver tudo com um único JOIN misturaria as linhas: a venda de Arma e a ausência de junho não podem ser testadas na mesma linha.",
          commonErrors: [
            { solution: "SELECT c.customer_id, c.name FROM customers c WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category IN ('Armas', 'Armaduras')) AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')", message: 'Faltou o critério 1: clientes com devolução também entraram. Acrescente um NOT EXISTS sobre as vendas devolvidas do cliente.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'O retrato por nível do terceiro passo saiu como no contexto. Somando os três níveis, quantos clientes compradores nunca tiveram uma venda devolvida?',
          context: {
            table: { caption: 'Retrato por nível', columns: ['tier', 'clientes', 'compradores', 'com_devolucao'], rows: [['bronze', 7, 6, 2], ['ouro', 6, 5, 3], ['prata', 7, 6, 3]] },
          },
          answers: [9],
          format: 'number',
          explanation: 'Quem tem devolução necessariamente comprou, então com_devolucao está contido em compradores. Compradores sem devolução = (6 - 2) + (5 - 3) + (6 - 3) = 4 + 2 + 3 = 9.',
          skills: ['sql.interpretation', 'sql.exists'],
          hints: [
            'Use só a tabela do contexto. Qual coluna está contida em qual?',
            'Todo cliente com devolução comprou alguma coisa. Então, dentro de cada nível, compradores sem devolução = compradores menos com_devolucao.',
            'Faça a subtração em cada linha e some os três resultados. A coluna clientes não entra na conta.',
          ],
          commonErrors: [
            { answer: 12, message: 'Você partiu da coluna clientes (20 cadastrados menos 8 com devolução). Quem nunca comprou também nunca devolveu, mas não é comprador: parta de compradores.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: 'O que EXISTS (subconsulta) verifica?', options: ['Se a subconsulta devolve pelo menos uma linha', 'Se a subconsulta devolve um valor diferente de NULL', 'Quantas linhas a subconsulta devolve', 'Se a primeira coluna da subconsulta é verdadeira'], correct: 0, skill: 'EXISTS', explanation: 'EXISTS é verdadeiro quando há ao menos uma linha, qualquer que seja o conteúdo. Por isso SELECT 1, SELECT * e até SELECT NULL funcionam igual dentro dele.' },
    { prompt: 'Uma subconsulta dentro de EXISTS não referencia nenhuma coluna da consulta de fora. O que acontece?', options: ['O resultado é o mesmo para todas as linhas de fora: todas passam ou nenhuma passa', 'O PostgreSQL correlaciona automaticamente pela chave primária', 'A consulta dá erro de sintaxe', 'Ela é avaliada só para a primeira linha e as demais são descartadas'], correct: 0, skill: 'Correlação', explanation: 'Sem correlação, a resposta do EXISTS não depende da linha de fora. Quase sempre isso indica uma condição esquecida.' },
    { prompt: 'Por que listar clientes que compraram algo com EXISTS evita duplicatas, e com JOIN não?', options: ['EXISTS só filtra as linhas de fora; o JOIN gera uma linha para cada venda correspondente', 'EXISTS aplica DISTINCT automaticamente no resultado final', 'O JOIN repete linhas apenas quando há NULL', 'Não há diferença: os dois devolvem o mesmo número de linhas'], correct: 0, skill: 'Semi-join', explanation: 'EXISTS é um semi-join: cada linha de fora aparece no máximo uma vez. O JOIN combina linhas e multiplica o cliente pelo número de vendas.' },
    { prompt: 'x NOT IN (SELECT y FROM t) e um dos y é NULL. Para um x que não está na lista, o resultado é:', options: ['Desconhecido (NULL), e o WHERE descarta a linha', 'Verdadeiro, porque x não está na lista', 'Falso, porque NULL é igual a qualquer valor', 'Erro de execução'], correct: 0, skill: 'NOT IN e NULL', explanation: 'x <> NULL é desconhecido, e um AND com um desconhecido nunca vira verdadeiro. NOT EXISTS não tem esse problema.' },
    { prompt: 'Um cliente tem city nula. Como ele se comporta em city NOT IN (SELECT city FROM stores) e em NOT EXISTS (SELECT 1 FROM stores st WHERE st.city = c.city)?', options: ['Some no NOT IN (resultado desconhecido) e aparece no NOT EXISTS (nenhuma loja casa com NULL)', 'Aparece nos dois', 'Some nos dois', 'Aparece no NOT IN e some no NOT EXISTS'], correct: 0, skill: 'NULL do lado de fora', explanation: 'NULL NOT IN (...) é desconhecido. Já st.city = NULL nunca é verdadeiro, então nenhuma linha é encontrada e o NOT EXISTS fica verdadeiro.' },
    { prompt: 'Como expressar "clientes que compraram em todas as lojas da região Sul"?', options: ['NOT EXISTS de uma loja do Sul para a qual NOT EXISTS uma venda do cliente', 'EXISTS de uma venda do cliente em loja do Sul', 'IN (SELECT store_id FROM stores WHERE region = \'Sul\')', 'Um LEFT JOIN com stores filtrando region IS NULL'], correct: 0, skill: 'Divisão relacional', explanation: '"Para todas" vira "não existe nenhuma sem". As outras opções aceitam quem comprou em pelo menos uma loja do Sul.' },
    { prompt: 'WHERE EXISTS (SELECT MAX(total) FROM sales s WHERE s.customer_id = c.customer_id) é verdadeiro para:', options: ['Todos os clientes, porque a agregação sem GROUP BY sempre devolve uma linha', 'Apenas os clientes com vendas', 'Apenas os clientes cuja maior venda não é nula', 'Nenhum cliente, porque MAX não pode ficar dentro de EXISTS'], correct: 0, skill: 'EXISTS com agregação', explanation: 'Sem vendas, MAX devolve uma linha com NULL. EXISTS enxerga a linha e não olha o valor.' },
    { prompt: 'Para listar cada compra de Artefato com o nome do cliente e a data, qual técnica é a certa?', options: ['JOIN, porque colunas da venda precisam aparecer no resultado', 'EXISTS, porque evita duplicatas', 'IN com subconsulta, que traz a data junto', 'NOT EXISTS, para excluir as outras categorias'], correct: 0, skill: 'Escolher entre JOIN e EXISTS', explanation: 'EXISTS e IN só filtram; nada da subconsulta chega ao SELECT. Quando o detalhe da outra tabela é pedido, use JOIN.' },
    { prompt: 'Em um anti-join com LEFT JOIN ... WHERE direita.id IS NULL, onde deve ficar um filtro sobre a tabela da direita (por exemplo, a data da venda)?', options: ['No ON do LEFT JOIN', 'No WHERE, junto do IS NULL', 'No GROUP BY', 'Em um HAVING'], correct: 0, skill: 'Anti-join com LEFT JOIN', explanation: 'No WHERE, o filtro elimina as linhas em que a direita veio nula e o anti-join volta vazio. No ON, ele define quais linhas da direita contam como correspondência.' },
    { prompt: 'Qual consulta lista os vendedores com todas as vendas acima de 50, sem incluir vendedores sem nenhuma venda?', options: ['EXISTS (alguma venda do vendedor) AND NOT EXISTS (venda do vendedor com total <= 50)', 'NOT EXISTS (venda do vendedor com total <= 50) sozinho', 'EXISTS (venda do vendedor com total > 50)', 'NOT EXISTS (venda do vendedor com total > 50)'], correct: 0, skill: 'Para todos com NOT EXISTS', explanation: 'O NOT EXISTS sozinho também aceita quem não tem vendas (verdade vazia). O EXISTS extra garante pelo menos uma venda.' },
  ],
  boss: {
    id: 'sql-exists-boss',
    name: 'A Sentinela Velada',
    epithet: 'Guardiã do Sim e do Não',
    theme: 'EXISTS / NOT EXISTS / subconsultas correlacionadas',
    artKey: 'knight:sql:EX',
    dataset: K,
    difficulty: 'medium',
    xpReward: 260,
    coinReward: 100,
    description: 'Uma armadura vazia que responde apenas sim ou não. Ela não conta ninguém duas vezes e não perdoa quem confunde ausência com vazio.',
    lore: 'A Sentinela Velada guardava os portões de Eldoria antes dos censos. Ela não sabe quantos passaram, só se alguém passou. Diz a lenda que caiu uma única vez, diante de um escriba que percebeu um NULL escondido na lista de nomes.',
    problem: `A Sentinela só deixa passar quem prova saber perguntar pela presença e pela ausência.

Ela quer:
• a lista de customer_id dos clientes que compraram e nunca tiveram uma venda devolvida (uma coluna);
• por loja (store_id): quantos vendedores da loja têm pelo menos uma venda devolvida (lojas sem nenhum também devem aparecer, com 0);
• a lista de product_id dos produtos vendidos em todas as regiões do reino (uma coluna);
• a lista de sale_id das vendas que foram a última compra do cliente, ou seja, sem venda do mesmo cliente em data posterior (uma coluna);
• por nível (tier): quantos clientes cadastrados nunca compraram um produto da categoria Poções.

Cada informação correta causa dano.`,
    objectives: [
      { id: 'sql-exists-boss-clean-buyers', label: 'Compradores sem devolução', description: 'customer_id dos compradores sem nenhuma venda devolvida.', damage: 20, mode: 'resultset', skill: 'EXISTS e NOT EXISTS juntos', recoveryStage: 'sql-exists', solution: 'SELECT c.customer_id FROM customers c WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id) AND NOT EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.customer_id = c.customer_id)' },
      { id: 'sql-exists-boss-sellers-returns', label: 'Vendedores com devolução', description: 'Vendedores com alguma venda devolvida, por loja.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Subconsulta correlacionada', recoveryStage: 'sql-exists', solution: 'SELECT st.store_id, (SELECT COUNT(*) FROM sellers se WHERE se.store_id = st.store_id AND EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.seller_id = se.seller_id)) AS v FROM stores st', solutionColumn: 'v' },
      { id: 'sql-exists-boss-all-regions', label: 'Presença em todas as regiões', description: 'product_id dos produtos vendidos em todas as regiões.', damage: 20, mode: 'resultset', skill: 'Divisão com NOT EXISTS duplo', recoveryStage: 'sql-exists', solution: 'SELECT p.product_id FROM products p WHERE NOT EXISTS (SELECT 1 FROM stores rg WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN stores st ON st.store_id = s.store_id WHERE s.product_id = p.product_id AND st.region = rg.region))' },
      { id: 'sql-exists-boss-last-purchase', label: 'A última compra', description: 'sale_id das vendas sem compra posterior do mesmo cliente.', damage: 20, mode: 'resultset', skill: 'NOT EXISTS temporal', recoveryStage: 'sql-exists', solution: 'SELECT s.sale_id FROM sales s WHERE NOT EXISTS (SELECT 1 FROM sales s2 WHERE s2.customer_id = s.customer_id AND s2.sale_date > s.sale_date)' },
      { id: 'sql-exists-boss-no-potions', label: 'Nunca tocaram em Poções', description: 'Clientes cadastrados sem compra de Poções, por tier.', damage: 20, mode: 'column', keyColumns: ['tier'], skill: 'NOT EXISTS com agregação', recoveryStage: 'sql-exists', solution: "SELECT c.tier, COUNT(*) AS v FROM customers c WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.customer_id = c.customer_id AND p.category = 'Poções') GROUP BY c.tier", solutionColumn: 'v' },
    ],
    hints: [
      { title: 'Presença, não contagem', cost: 10, body: 'Quase todos os pedidos falam de "pelo menos um" ou "nenhum". Isso é EXISTS ou NOT EXISTS correlacionado, não JOIN com COUNT.' },
      { title: 'Zero também é resposta', cost: 20, body: 'Para as contagens por loja e por nível, parta da tabela que tem todas as chaves (stores, customers) e conte com subconsultas ou FILTER, para que grupos sem ocorrência não sumam.' },
      { title: 'Todas as regiões', cost: 30, body: '"Vendido em todas as regiões" é "não existe região onde ele não foi vendido": um NOT EXISTS percorrendo as regiões, com outro NOT EXISTS procurando a venda do produto naquela região.' },
      { title: 'Solução parcial', cost: 60, body: 'SELECT s.sale_id\nFROM sales s\nWHERE NOT EXISTS (\n  SELECT 1 FROM sales s2\n  WHERE s2.customer_id = s.customer_id\n    AND s2.sale_date > s.sale_date\n);\n\nFaltam os compradores sem devolução, os vendedores por loja, os produtos de todas as regiões e as Poções por nível.' },
    ],
  },
}

export default stage
