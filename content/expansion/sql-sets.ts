import type { NewStage } from './helpers.ts'

const G = 'gatekeeper'
const K = 'kingdom'

/** North orders plus South orders mapped to the customer id through the legacy code (orphans dropped). */
const BOTH = 'SELECT customer_id, order_id, order_date, amount FROM north_orders UNION ALL SELECT c.customer_id, s.order_id, s.order_date, s.amount FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code'

const stage: NewStage = {
  id: 'sql-sets',
  name: 'UNION E CONJUNTOS',
  subtitle: 'A Ponte dos Dois Arquivos',
  description: 'Empilhe, cruze e subtraia resultados com UNION, UNION ALL, INTERSECT e EXCEPT, e escolha uma linha por chave com DISTINCT ON.',
  narrative: 'Depois da Grande Cisão, os pedidos do reino ficaram em dois arquivos: o do Norte guarda clientes pelo número, o do Sul pelo código antigo. Sobre o abismo entre eles existe uma ponte que só se atravessa pensando em conjuntos.',
  artKey: 'bridge',
  published: true,
  xpReward: 110,
  coinReward: 40,
  missions: [
    {
      title: 'Dois Arquivos, Uma Pergunta',
      briefing: 'Nos Arquivos Partidos, north_orders identifica o cliente pelo customer_id e south_orders pelo client_code, que corresponde ao legacy_code de customers. Responda primeiro com o que você já sabe e depois com operações de conjunto.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: G,
          prompt: 'Quais clientes fizeram pedidos nos dois arquivos? Liste o customer_id deles. No Sul, traduza o client_code para customer_id pelo legacy_code do cadastro.',
          expectedColumns: ['customer_id'],
          solution: 'SELECT customer_id FROM north_orders INTERSECT SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code',
          skills: ['sql.set-ops', 'sql.inner-join'],
          hints: [
            'Monte duas listas de customer_id: uma a partir de north_orders e outra a partir de south_orders já traduzida pelo cadastro.',
            'Ficar só com o que aparece nas duas listas é a interseção de conjuntos: INTERSECT, que também remove repetições.',
            'SELECT customer_id FROM north_orders INTERSECT SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code.',
          ],
          explanation: 'SELECT customer_id FROM north_orders\nINTERSECT\nSELECT c.customer_id\nFROM south_orders s\nJOIN customers c ON c.legacy_code = s.client_code\n\nINTERSECT devolve as linhas presentes nos dois resultados, sem repetição. As colunas precisam estar na mesma posição e ter tipos compatíveis, por isso o Sul é traduzido para customer_id antes.',
          commonErrors: [
            { solution: 'SELECT customer_id FROM north_orders UNION SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code', message: 'UNION junta as duas listas: são os clientes que compraram em pelo menos um arquivo. O pedido é estar nos dois, ou seja, INTERSECT.' },
          ],
        },
        {
          dataset: G,
          prompt: 'O time do Sul quer conquistar quem só compra no Norte. Liste o customer_id dos clientes que fizeram pedido no Norte e nunca fizeram no Sul.',
          expectedColumns: ['customer_id'],
          solution: 'SELECT customer_id FROM north_orders EXCEPT SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code',
          skills: ['sql.set-ops', 'sql.anti-join'],
          hints: [
            'É uma subtração de conjuntos: quem está na lista do Norte menos quem está na lista do Sul.',
            'EXCEPT devolve as linhas da primeira consulta que não aparecem na segunda. A ordem das consultas muda a resposta.',
            'Coloque a lista do Norte primeiro, EXCEPT, e depois a lista do Sul traduzida para customer_id pelo legacy_code.',
          ],
          explanation: 'SELECT customer_id FROM north_orders\nEXCEPT\nSELECT c.customer_id\nFROM south_orders s\nJOIN customers c ON c.legacy_code = s.client_code\n\nEXCEPT não é simétrico: A EXCEPT B é o que está em A e não em B. É o equivalente em conjuntos a um NOT EXISTS, e também elimina repetições do resultado.',
          commonErrors: [
            { solution: 'SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code EXCEPT SELECT customer_id FROM north_orders', message: 'A ordem está invertida: isso lista quem compra só no Sul. Em A EXCEPT B, A é o conjunto de onde você parte; aqui, o Norte.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'As duas consultas do contexto procuram clientes com pedidos nos dois arquivos. O que é verdade sobre elas?',
          context: {
            code: { language: 'sql', source: '-- A\nSELECT customer_id FROM north_orders\nINTERSECT\nSELECT c.customer_id FROM south_orders s\nJOIN customers c ON c.legacy_code = s.client_code;\n\n-- B\nSELECT c.customer_id FROM customers c\nWHERE EXISTS (SELECT 1 FROM north_orders n WHERE n.customer_id = c.customer_id)\n  AND EXISTS (SELECT 1 FROM south_orders s WHERE s.client_code = c.legacy_code);' },
          },
          options: [
            'Dão o mesmo resultado aqui. A compara linhas inteiras de dois resultados; B filtra customers e permite trazer outras colunas do cliente sem mudar a lógica.',
            'A pode repetir o mesmo cliente várias vezes, uma por pedido, e B não.',
            'B está errada, porque não é possível usar dois EXISTS na mesma consulta.',
            'A está errada, porque INTERSECT exige que as duas consultas leiam a mesma tabela.',
          ],
          correct: 0,
          explanation: 'INTERSECT já devolve linhas distintas, e B devolve cada cliente uma vez porque parte de customers. A diferença prática: em B é fácil exibir name ou city; em A, acrescentar uma coluna muda o que está sendo comparado, pois INTERSECT compara a linha inteira.',
          skills: ['sql.set-ops', 'sql.exists', 'sql.interpretation'],
          hints: [
            'Pense em um cliente com três pedidos no Norte e um no Sul. Quantas vezes ele aparece em cada versão?',
            'INTERSECT, assim como UNION e EXCEPT sem ALL, devolve linhas distintas. As tabelas das duas consultas podem ser diferentes.',
            'Pergunte também: o que acontece em A se você acrescentar a coluna order_date às duas consultas?',
          ],
          commonErrors: [
            { option: 1, message: 'INTERSECT sem ALL remove repetições: cada cliente aparece uma vez. Só INTERSECT ALL preservaria repetições.' },
          ],
        },
        {
          dataset: G,
          prompt: "Monte a lista unificada de pedidos para o conselho: order_id, order_date, amount e origem ('Norte' ou 'Sul'), com todos os pedidos dos dois arquivos, inclusive os do Sul cujo código não está no cadastro.",
          expectedColumns: ['order_id', 'order_date', 'amount', 'origem'],
          solution: "SELECT order_id, order_date, amount, 'Norte' AS origem FROM north_orders UNION ALL SELECT order_id, order_date, amount, 'Sul' AS origem FROM south_orders",
          skills: ['sql.set-ops', 'sql.expressions'],
          hints: [
            'As duas tabelas têm order_id, order_date e amount. Falta uma coluna que diga de onde veio cada linha.',
            'Uma constante de texto no SELECT de cada lado cria a coluna origem. Para empilhar sem descartar nada, use UNION ALL.',
            "SELECT order_id, order_date, amount, 'Norte' AS origem FROM north_orders UNION ALL o mesmo com 'Sul' a partir de south_orders.",
          ],
          explanation: "SELECT order_id, order_date, amount, 'Norte' AS origem FROM north_orders\nUNION ALL\nSELECT order_id, order_date, amount, 'Sul' AS origem FROM south_orders\n\nUNION ALL empilha os 15 pedidos do Norte e os 16 do Sul sem comparar linhas. Como não há JOIN com o cadastro, os pedidos de código órfão continuam na lista. Os nomes das colunas do resultado vêm da primeira consulta.",
          commonErrors: [
            { solution: "SELECT n.order_id, n.order_date, n.amount, 'Norte' AS origem FROM north_orders n UNION ALL SELECT s.order_id, s.order_date, s.amount, 'Sul' AS origem FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code", message: 'O JOIN com customers no lado do Sul descartou os 3 pedidos de código órfão. A lista unificada deve ter todos os pedidos; não junte com o cadastro aqui.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'north_orders tem 15 pedidos e south_orders tem 16, dos quais 3 têm client_code fora do cadastro. A consulta do contexto, com UNION, devolveu 12 linhas. Quantas linhas ela devolveria trocando UNION por UNION ALL?',
          context: {
            code: { language: 'sql', source: 'SELECT customer_id FROM north_orders\nUNION\nSELECT c.customer_id\nFROM south_orders s\nJOIN customers c ON c.legacy_code = s.client_code;' },
          },
          answers: [28],
          format: 'number',
          explanation: 'UNION ALL não remove repetições: devolve uma linha por pedido que chega a cada lado. O Norte contribui com 15 linhas; o Sul, depois do JOIN, com 16 - 3 = 13. Total: 28. As 12 linhas do UNION são os clientes distintos.',
          skills: ['sql.set-ops', 'sql.interpretation', 'sql.inner-join'],
          hints: [
            'UNION ALL não elimina nada: conte quantas linhas cada lado produz.',
            'O lado do Sul passa por um INNER JOIN com o cadastro. O que acontece com os pedidos de código órfão?',
            'Some as linhas do Norte com as linhas do Sul que sobrevivem ao JOIN.',
          ],
          commonErrors: [
            { answer: 31, message: 'Você somou todos os pedidos dos dois arquivos. No lado do Sul há um INNER JOIN com customers, que descarta os 3 pedidos de código órfão.' },
          ],
        },
        {
          dataset: K,
          prompt: 'De volta aos Registros de Eldoria: o comprador real quer as combinações de loja e categoria que nunca aconteceram no semestre. Liste store_id e category de cada par (loja, categoria do catálogo) sem nenhuma venda.',
          expectedColumns: ['store_id', 'category'],
          solution: 'SELECT st.store_id, p.category FROM stores st CROSS JOIN (SELECT DISTINCT category FROM products) p EXCEPT SELECT s.store_id, pr.category FROM sales s JOIN products pr ON pr.product_id = s.product_id',
          difficulty: 'hard',
          skills: ['sql.set-ops', 'sql.distinct', 'sql.anti-join'],
          hints: [
            'Primeiro produza todos os pares possíveis de loja e categoria; depois retire os pares que aparecem nas vendas.',
            'CROSS JOIN entre stores e as categorias distintas gera todas as combinações. EXCEPT compara a linha inteira, os dois valores juntos.',
            'SELECT st.store_id, p.category FROM stores st CROSS JOIN (SELECT DISTINCT category FROM products) p EXCEPT SELECT s.store_id, pr.category FROM sales s JOIN products pr ON ...',
          ],
          explanation: 'SELECT st.store_id, p.category\nFROM stores st\nCROSS JOIN (SELECT DISTINCT category FROM products) p\nEXCEPT\nSELECT s.store_id, pr.category\nFROM sales s JOIN products pr ON pr.product_id = s.product_id\n\nEXCEPT com duas colunas subtrai pares, não valores isolados. Um par só sai do resultado quando aquela loja vendeu aquela categoria.',
          commonErrors: [
            { solution: 'SELECT st.store_id, p.category FROM stores st CROSS JOIN (SELECT DISTINCT category FROM products) p WHERE p.category NOT IN (SELECT pr.category FROM sales s JOIN products pr ON pr.product_id = s.product_id)', message: 'Testar a categoria sozinha pergunta se ela vendeu em alguma loja, e todas venderam: o resultado fica vazio. A ausência é do par loja e categoria, então subtraia pares com EXCEPT.' },
          ],
        },
      ],
    },
    {
      title: 'O Livro Consolidado',
      briefing: 'O conselho não quer saber de dois arquivos: quer um livro só. Cada pedido de negócio abaixo começa empilhando os pedidos do Norte e do Sul e termina em um número que o tesoureiro possa assinar.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: G,
          prompt: "O tesoureiro quer o movimento consolidado por mês: mes (no formato 'YYYY-MM'), pedidos e faturamento, somando os dois arquivos com todos os pedidos, inclusive os órfãos.",
          expectedColumns: ['mes', 'pedidos', 'faturamento'],
          solution: "SELECT mes, COUNT(*) AS pedidos, SUM(amount) AS faturamento FROM (SELECT to_char(order_date, 'YYYY-MM') AS mes, amount FROM north_orders UNION ALL SELECT to_char(order_date, 'YYYY-MM') AS mes, amount FROM south_orders) t GROUP BY mes",
          skills: ['sql.set-ops', 'sql.derived-table', 'sql.date-trunc'],
          hints: [
            'Primeiro junte os pedidos dos dois arquivos em uma única lista; só depois agrupe por mês.',
            'Coloque o UNION ALL dentro de uma tabela derivada (subconsulta no FROM, com alias) e faça o GROUP BY na consulta de fora.',
            "SELECT mes, COUNT(*), SUM(amount) FROM (SELECT to_char(order_date, 'YYYY-MM') AS mes, amount FROM north_orders UNION ALL ... south_orders) t GROUP BY mes.",
          ],
          explanation: "SELECT mes, COUNT(*) AS pedidos, SUM(amount) AS faturamento\nFROM (\n  SELECT to_char(order_date, 'YYYY-MM') AS mes, amount FROM north_orders\n  UNION ALL\n  SELECT to_char(order_date, 'YYYY-MM') AS mes, amount FROM south_orders\n) t\nGROUP BY mes\n\nEmpilhar antes de agregar garante que cada pedido conte uma vez no mês certo. Com UNION, dois pedidos de mesmo mês e mesmo valor virariam um só, e a soma ficaria menor.",
          commonErrors: [
            { solution: "SELECT mes, COUNT(*) AS pedidos, SUM(amount) AS faturamento FROM (SELECT to_char(order_date, 'YYYY-MM') AS mes, amount FROM north_orders) t GROUP BY mes", message: 'Só o arquivo do Norte entrou na conta. O movimento consolidado empilha os dois arquivos com UNION ALL antes de agrupar.' },
          ],
        },
        {
          dataset: G,
          prompt: "Faturamento consolidado por região: mostre regiao (o name da tabela regions) e faturamento, somando os pedidos dos dois arquivos. Os pedidos do Sul com código fora do cadastro devem aparecer agrupados como 'Sem cadastro', para o total bater com os arquivos.",
          expectedColumns: ['regiao', 'faturamento'],
          solution: "SELECT COALESCE(r.name, 'Sem cadastro') AS regiao, SUM(t.amount) AS faturamento FROM (SELECT customer_id, amount FROM north_orders UNION ALL SELECT c.customer_id, s.amount FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code) t LEFT JOIN customers cu ON cu.customer_id = t.customer_id LEFT JOIN cities ci ON ci.city_id = cu.city_id LEFT JOIN regions r ON r.region_id = ci.region_id GROUP BY COALESCE(r.name, 'Sem cadastro')",
          difficulty: 'hard',
          skills: ['sql.set-ops', 'sql.left-join', 'sql.coalesce'],
          hints: [
            'Leve os dois arquivos ao mesmo formato (customer_id, amount). No Sul, o customer_id sai do cadastro, e os órfãos não podem sumir nessa tradução.',
            'Use LEFT JOIN para traduzir o Sul e também para descer de cliente para cidade e região. Órfãos chegam ao fim com região nula.',
            "Depois do UNION ALL em uma tabela derivada, faça LEFT JOIN com customers, cities e regions e agrupe por COALESCE(r.name, 'Sem cadastro').",
          ],
          explanation: "SELECT COALESCE(r.name, 'Sem cadastro') AS regiao, SUM(t.amount) AS faturamento\nFROM (\n  SELECT customer_id, amount FROM north_orders\n  UNION ALL\n  SELECT c.customer_id, s.amount\n  FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code\n) t\nLEFT JOIN customers cu ON cu.customer_id = t.customer_id\nLEFT JOIN cities ci ON ci.city_id = cu.city_id\nLEFT JOIN regions r ON r.region_id = ci.region_id\nGROUP BY COALESCE(r.name, 'Sem cadastro')\n\nCom LEFT JOIN em todas as etapas, nenhum pedido se perde e a soma das regiões bate com os 4.355,60 dos dois arquivos. Com INNER JOIN, os 597,90 dos pedidos órfãos desapareceriam sem aviso.",
          commonErrors: [
            { solution: "SELECT r.name AS regiao, SUM(t.amount) AS faturamento FROM (SELECT customer_id, amount FROM north_orders UNION ALL SELECT c.customer_id, s.amount FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code) t JOIN customers cu ON cu.customer_id = t.customer_id JOIN cities ci ON ci.city_id = cu.city_id JOIN regions r ON r.region_id = ci.region_id GROUP BY r.name", message: "Com INNER JOIN, os pedidos de código órfão somem e o total fica 597,90 menor que o dos arquivos. Use LEFT JOIN e agrupe os nulos como 'Sem cadastro'." },
          ],
        },
        {
          dataset: G,
          prompt: 'O mensageiro vai levar um convite a cada cliente que comprou em maio de 2026, em qualquer arquivo. Liste o name de cada um, uma vez só.',
          expectedColumns: ['name'],
          solution: "SELECT c.name FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id WHERE n.order_date >= '2026-05-01' AND n.order_date < '2026-06-01' UNION SELECT c.name FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code WHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01'",
          skills: ['sql.set-ops', 'sql.inner-join', 'sql.dates'],
          hints: [
            'Cada arquivo dá uma lista de nomes de maio. Um mesmo cliente pode estar nas duas listas.',
            'UNION (sem ALL) junta as duas listas e remove repetições. Cada lado precisa do seu próprio JOIN e do seu próprio filtro de data.',
            "Lado Norte: JOIN customers por customer_id; lado Sul: JOIN customers por legacy_code = client_code; os dois com order_date >= '2026-05-01' AND < '2026-06-01'.",
          ],
          explanation: "SELECT c.name FROM north_orders n\nJOIN customers c ON c.customer_id = n.customer_id\nWHERE n.order_date >= '2026-05-01' AND n.order_date < '2026-06-01'\nUNION\nSELECT c.name FROM south_orders s\nJOIN customers c ON c.legacy_code = s.client_code\nWHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01'\n\nBrenna Vale comprou em maio nos dois arquivos: UNION a mantém uma vez só. Cada WHERE vale apenas para a consulta em que está escrito, então o filtro de data precisa aparecer nos dois lados.",
          commonErrors: [
            { solution: "SELECT c.name FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id WHERE n.order_date >= '2026-05-01' AND n.order_date < '2026-06-01' UNION ALL SELECT c.name FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code WHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01'", message: 'Com UNION ALL, Brenna Vale aparece duas vezes, uma por arquivo. Para um convite por pessoa, use UNION, que remove as repetições.' },
          ],
        },
        {
          dataset: G,
          prompt: "Monte o quadro de fechamento com uma linha por arquivo e uma linha final de total: origem ('Norte', 'Sul' e 'Total'), pedidos e faturamento. As linhas devem sair nessa ordem: Norte, Sul, Total.",
          expectedColumns: ['origem', 'pedidos', 'faturamento'],
          ordered: true,
          solution: "SELECT origem, pedidos, faturamento FROM (SELECT 1 AS ordem, 'Norte' AS origem, COUNT(*) AS pedidos, SUM(amount) AS faturamento FROM north_orders UNION ALL SELECT 2, 'Sul', COUNT(*), SUM(amount) FROM south_orders UNION ALL SELECT 3, 'Total', COUNT(*), SUM(amount) FROM (SELECT amount FROM north_orders UNION ALL SELECT amount FROM south_orders) t) q ORDER BY ordem",
          difficulty: 'hard',
          skills: ['sql.set-ops', 'sql.order-by', 'sql.aggregate'],
          hints: [
            'São três consultas agregadas empilhadas: uma por arquivo e uma sobre os dois arquivos juntos.',
            'Em operações de conjunto, ORDER BY só pode aparecer uma vez, no fim, e vale para o resultado inteiro. Para forçar a ordem Norte, Sul, Total, crie uma coluna auxiliar de ordenação.',
            'Empilhe as três com UNION ALL e uma coluna ordem (1, 2, 3), coloque tudo em uma tabela derivada e selecione só origem, pedidos e faturamento com ORDER BY ordem.',
          ],
          explanation: "SELECT origem, pedidos, faturamento\nFROM (\n  SELECT 1 AS ordem, 'Norte' AS origem, COUNT(*) AS pedidos, SUM(amount) AS faturamento FROM north_orders\n  UNION ALL\n  SELECT 2, 'Sul', COUNT(*), SUM(amount) FROM south_orders\n  UNION ALL\n  SELECT 3, 'Total', COUNT(*), SUM(amount)\n  FROM (SELECT amount FROM north_orders UNION ALL SELECT amount FROM south_orders) t\n) q\nORDER BY ordem\n\nA linha de total é uma terceira consulta, e a coluna ordem garante a sequência sem depender da ordem alfabética. Ordenar por origem também daria Norte, Sul, Total por coincidência, mas quebraria com outros rótulos.",
          commonErrors: [
            { solution: "SELECT 'Norte' AS origem, COUNT(*) AS pedidos, SUM(amount) AS faturamento FROM north_orders UNION ALL SELECT 'Sul', COUNT(*), SUM(amount) FROM south_orders", message: 'Faltou a linha de Total. Acrescente uma terceira consulta que agrega os dois arquivos juntos e garanta a ordem Norte, Sul, Total.' },
          ],
        },
        {
          dataset: G,
          prompt: 'O conselho quer o gasto total de cada cliente cadastrado somando os dois arquivos. Mostre customer_id, name e gasto. Pedidos de código órfão ficam de fora, pois não têm cliente.',
          expectedColumns: ['customer_id', 'name', 'gasto'],
          solution: 'SELECT cu.customer_id, cu.name, SUM(t.amount) AS gasto FROM (SELECT customer_id, amount FROM north_orders UNION ALL SELECT c.customer_id, s.amount FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code) t JOIN customers cu ON cu.customer_id = t.customer_id GROUP BY cu.customer_id, cu.name',
          skills: ['sql.set-ops', 'sql.derived-table', 'sql.group-by'],
          hints: [
            'Leve os dois arquivos para o mesmo formato (customer_id, amount) antes de somar.',
            'Empilhe com UNION ALL em uma tabela derivada, junte com customers para pegar o nome e agrupe por cliente.',
            'Lado Sul: SELECT c.customer_id, s.amount FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code. Depois GROUP BY customer_id, name com SUM(amount).',
          ],
          explanation: 'SELECT cu.customer_id, cu.name, SUM(t.amount) AS gasto\nFROM (\n  SELECT customer_id, amount FROM north_orders\n  UNION ALL\n  SELECT c.customer_id, s.amount\n  FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code\n) t\nJOIN customers cu ON cu.customer_id = t.customer_id\nGROUP BY cu.customer_id, cu.name\n\nA soma acontece depois do empilhamento, então quem comprou nos dois arquivos tem os dois gastos somados. Com UNION, dois pedidos de mesmo cliente e mesmo valor seriam fundidos antes da soma.',
          commonErrors: [
            { solution: 'SELECT cu.customer_id, cu.name, SUM(n.amount) AS gasto FROM north_orders n JOIN customers cu ON cu.customer_id = n.customer_id GROUP BY cu.customer_id, cu.name', message: 'Só o arquivo do Norte foi somado, e os clientes que compram apenas no Sul nem aparecem. Empilhe os dois arquivos antes de agrupar.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O conselho pergunta: "quantos clientes diferentes compraram no 1º trimestre, em qualquer arquivo?". Qual montagem responde a isso?',
          options: [
            'COUNT(*) sobre a lista de customer_id do Norte UNION a lista do Sul traduzida, ambas filtradas para o trimestre.',
            'COUNT(*) sobre a lista de customer_id do Norte UNION ALL a lista do Sul traduzida, ambas filtradas para o trimestre.',
            'COUNT(*) sobre a lista do Norte INTERSECT a lista do Sul, ambas filtradas para o trimestre.',
            'A soma de COUNT(DISTINCT customer_id) de cada arquivo, calculada separadamente.',
          ],
          correct: 0,
          explanation: 'UNION remove as repetições, então quem comprou nos dois arquivos ou várias vezes conta uma vez. UNION ALL contaria pedidos, INTERSECT só os clientes dos dois arquivos, e somar os distintos de cada arquivo conta duas vezes quem comprou nos dois.',
          skills: ['sql.set-ops', 'sql.count-distinct', 'sql.business-metric'],
          hints: [
            'A pergunta é sobre clientes diferentes, não sobre pedidos.',
            'Pense em um cliente que comprou nos dois arquivos: em quais montagens ele seria contado duas vezes?',
            'Só uma das operações junta as duas listas e remove repetições ao mesmo tempo.',
          ],
          commonErrors: [
            { option: 3, message: 'Somar os distintos de cada arquivo conta duas vezes quem comprou nos dois. A deduplicação precisa acontecer depois de juntar as listas, com UNION.' },
          ],
        },
      ],
    },
    {
      title: 'Arquivos Embaralhados',
      briefing: 'Escribas apressados deixaram consultas que rodam sem erro e entregam números errados. Encontre o que cada uma empilhou, cruzou ou subtraiu de forma indevida.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: 'A consulta do contexto deveria dar o faturamento do semestre de cada Artefato (product_id 14 e 15) juntando os dois trimestres, mas o total não bate com o livro-caixa. Corrija-a e mostre product_id e faturamento.',
          context: {
            code: { language: 'sql', source: "SELECT product_id, SUM(total) AS faturamento\nFROM (\n  SELECT product_id, total FROM sales\n  WHERE sale_date < '2026-04-01' AND product_id IN (14, 15)\n  UNION\n  SELECT product_id, total FROM sales\n  WHERE sale_date >= '2026-04-01' AND product_id IN (14, 15)\n) t\nGROUP BY product_id" },
          },
          expectedColumns: ['product_id', 'faturamento'],
          solution: "SELECT product_id, SUM(total) AS faturamento FROM (SELECT product_id, total FROM sales WHERE sale_date < '2026-04-01' AND product_id IN (14, 15) UNION ALL SELECT product_id, total FROM sales WHERE sale_date >= '2026-04-01' AND product_id IN (14, 15)) t GROUP BY product_id",
          skills: ['sql.debug', 'sql.set-ops', 'sql.validation'],
          hints: [
            'O total = quantidade x preço. Duas vendas do mesmo produto com a mesma quantidade têm exatamente o mesmo (product_id, total).',
            'UNION remove linhas repetidas, inclusive dentro de um mesmo lado. Antes de somar, nenhuma venda pode ser descartada.',
            'Troque UNION por UNION ALL. Confira depois: a soma precisa bater com SUM(total) das vendas de 14 e 15 direto em sales.',
          ],
          explanation: "SELECT product_id, SUM(total) AS faturamento\nFROM (\n  SELECT product_id, total FROM sales WHERE sale_date < '2026-04-01' AND product_id IN (14, 15)\n  UNION ALL\n  SELECT product_id, total FROM sales WHERE sale_date >= '2026-04-01' AND product_id IN (14, 15)\n) t\nGROUP BY product_id\n\nO Orbe teve duas vendas de 600 e duas de 1500, e UNION guardou só uma de cada: o faturamento caiu de 6300 para 4200. Para somar, empilhe sempre com UNION ALL.",
          commonErrors: [
            { solution: "SELECT product_id, SUM(DISTINCT total) AS faturamento FROM sales WHERE product_id IN (14, 15) GROUP BY product_id", message: 'SUM(DISTINCT total) comete o mesmo erro do UNION: vendas de mesmo valor são somadas uma vez só. Cada venda é um fato e precisa entrar na soma.' },
          ],
        },
        {
          dataset: G,
          prompt: 'A lista de pedidos de abril (order_id, customer_id, amount) dos dois arquivos saiu com números de cliente estranhos e sem um pedido do Sul cujo código antigo não está cadastrado. Corrija a consulta do contexto: todos os pedidos de abril devem entrar, e o pedido órfão fica com customer_id vazio.',
          context: {
            code: { language: 'sql', source: "SELECT order_id, customer_id, amount\nFROM north_orders\nWHERE order_date >= '2026-04-01' AND order_date < '2026-05-01'\nUNION ALL\nSELECT c.customer_id, s.order_id, s.amount\nFROM south_orders s\nJOIN customers c ON c.legacy_code = s.client_code\nWHERE s.order_date >= '2026-04-01' AND s.order_date < '2026-05-01'" },
          },
          expectedColumns: ['order_id', 'customer_id', 'amount'],
          solution: "SELECT order_id, customer_id, amount FROM north_orders WHERE order_date >= '2026-04-01' AND order_date < '2026-05-01' UNION ALL SELECT s.order_id, c.customer_id, s.amount FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code WHERE s.order_date >= '2026-04-01' AND s.order_date < '2026-05-01'",
          skills: ['sql.debug', 'sql.set-ops', 'sql.left-join'],
          hints: [
            'Compare, posição por posição, as colunas do primeiro SELECT com as do segundo. Depois pergunte: o JOIN do Sul pode perder alguma linha?',
            'UNION ALL casa colunas pela posição, não pelo nome. E um JOIN comum descarta o pedido cujo client_code não existe em customers.',
            'No segundo SELECT, coloque s.order_id antes de c.customer_id e troque JOIN por LEFT JOIN a partir de south_orders.',
          ],
          explanation: "SELECT order_id, customer_id, amount FROM north_orders\nWHERE order_date >= '2026-04-01' AND order_date < '2026-05-01'\nUNION ALL\nSELECT s.order_id, c.customer_id, s.amount\nFROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code\nWHERE s.order_date >= '2026-04-01' AND s.order_date < '2026-05-01'\n\nOs nomes do resultado vêm da primeira consulta, e as demais só são encaixadas por posição: com tipos compatíveis, uma troca de colunas não gera erro, só dados embaralhados. Além disso, o JOIN comum descartava o pedido 2009, de um código sem cadastro; o LEFT JOIN o mantém com customer_id NULL.",
          commonErrors: [
            { solution: "SELECT order_id, customer_id, amount FROM north_orders WHERE order_date >= '2026-04-01' AND order_date < '2026-05-01' UNION ALL SELECT s.order_id, c.customer_id, s.amount FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code WHERE s.order_date >= '2026-04-01' AND s.order_date < '2026-05-01'", message: 'As colunas agora estão na ordem certa, mas o JOIN comum ainda descarta o pedido do Sul com código sem cadastro. Preserve-o com LEFT JOIN a partir de south_orders.' },
          ],
        },
        {
          dataset: G,
          prompt: 'O conselho quer os clientes cadastrados (customer_id) que não fizeram nenhum pedido em maio de 2026, em nenhum dos dois arquivos. A consulta do contexto voltou vazia. Corrija-a.',
          context: {
            code: { language: 'sql', source: "SELECT customer_id FROM north_orders\nWHERE order_date >= '2026-05-01' AND order_date < '2026-06-01'\nUNION\nSELECT c.customer_id FROM south_orders s\nJOIN customers c ON c.legacy_code = s.client_code\nWHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01'\nEXCEPT\nSELECT customer_id FROM customers" },
          },
          expectedColumns: ['customer_id'],
          solution: "SELECT customer_id FROM customers EXCEPT (SELECT customer_id FROM north_orders WHERE order_date >= '2026-05-01' AND order_date < '2026-06-01' UNION SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code WHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01')",
          difficulty: 'hard',
          skills: ['sql.debug', 'sql.set-ops'],
          hints: [
            'Se você parte dos compradores de maio e tira todos os clientes cadastrados, não sobra ninguém. A subtração está ao contrário.',
            'O ponto de partida é customers. Mas cuidado: UNION e EXCEPT têm a mesma precedência e são avaliados da esquerda para a direita.',
            'Escreva customers EXCEPT ( compradores do Norte em maio UNION compradores do Sul em maio ), com os parênteses em volta do UNION.',
          ],
          explanation: "SELECT customer_id FROM customers\nEXCEPT (\n  SELECT customer_id FROM north_orders\n  WHERE order_date >= '2026-05-01' AND order_date < '2026-06-01'\n  UNION\n  SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code\n  WHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01'\n)\n\nSem parênteses, A EXCEPT B UNION C vira (A EXCEPT B) UNION C e os compradores do Sul voltariam para a lista. Os parênteses fazem a subtração tirar os compradores dos dois arquivos de uma vez.",
          commonErrors: [
            { solution: "SELECT customer_id FROM customers EXCEPT SELECT customer_id FROM north_orders WHERE order_date >= '2026-05-01' AND order_date < '2026-06-01' UNION SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code WHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01'", message: 'Sem parênteses, a consulta é lida como (customers EXCEPT Norte) UNION Sul: os compradores do Sul em maio voltam para a lista. Agrupe o UNION entre parênteses.' },
          ],
        },
        {
          dataset: G,
          prompt: 'Para cada cliente do arquivo do Norte, o atendimento quer o pedido mais recente: customer_id, order_id, order_date e amount. A consulta do contexto está trazendo o pedido errado. Corrija-a.',
          context: {
            code: { language: 'sql', source: 'SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount\nFROM north_orders\nORDER BY customer_id, order_date' },
          },
          expectedColumns: ['customer_id', 'order_id', 'order_date', 'amount'],
          solution: 'SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount FROM north_orders ORDER BY customer_id, order_date DESC',
          skills: ['sql.debug', 'sql.distinct-on', 'sql.order-by'],
          hints: [
            'DISTINCT ON fica com a primeira linha de cada grupo. Qual linha é a primeira com a ordenação atual?',
            'O ORDER BY começa pelas colunas do DISTINCT ON e, em seguida, decide qual linha do grupo vem primeiro.',
            'Para o pedido mais recente vir primeiro, ordene por customer_id e depois por order_date DESC.',
          ],
          explanation: 'SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount\nFROM north_orders\nORDER BY customer_id, order_date DESC\n\nDISTINCT ON guarda a primeira linha de cada customer_id segundo o ORDER BY. Em ordem crescente, a primeira é o pedido mais antigo; com DESC, é o mais recente.',
          commonErrors: [
            { solution: 'SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount FROM north_orders ORDER BY customer_id, amount DESC', message: 'Ordenar por amount DESC traz o maior pedido de cada cliente, não o mais recente. O critério de "primeiro" deve ser a data, decrescente.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Considere os conjuntos A = {1, 2, 3}, B = {2, 3, 4} e C = {3, 4, 5}, cada um em uma tabela de uma coluna. O que devolve SELECT x FROM a UNION SELECT x FROM b INTERSECT SELECT x FROM c no PostgreSQL?',
          options: ['{1, 2, 3, 4}', '{3, 4}', '{3}', '{1, 2, 3, 4, 5}'],
          correct: 0,
          explanation: 'INTERSECT tem precedência maior que UNION e EXCEPT. A consulta é lida como A UNION (B INTERSECT C) = {1, 2, 3} UNION {3, 4} = {1, 2, 3, 4}. Lendo da esquerda para a direita, (A UNION B) INTERSECT C daria {3, 4}. Use parênteses para não depender da regra.',
          skills: ['sql.set-ops', 'sql.logic', 'sql.interpretation'],
          hints: [
            'Assim como AND vem antes de OR, há uma operação de conjunto que é avaliada antes das outras.',
            'No padrão SQL e no PostgreSQL, INTERSECT liga mais forte que UNION e EXCEPT.',
            'Calcule primeiro B INTERSECT C e depois faça a união com A.',
          ],
          commonErrors: [
            { option: 1, message: '{3, 4} seria (A UNION B) INTERSECT C, lendo da esquerda para a direita. INTERSECT tem precedência: a consulta é A UNION (B INTERSECT C).' },
          ],
        },
        {
          dataset: G,
          prompt: 'O cartório quer a lista única de códigos legados de todos que compraram em qualquer arquivo, incluindo os códigos do Sul que não estão no cadastro. A consulta do contexto falha com "UNION types integer and text cannot be matched". Corrija-a e devolva uma coluna, codigo.',
          context: {
            code: { language: 'sql', source: 'SELECT customer_id AS codigo FROM north_orders\nUNION\nSELECT client_code FROM south_orders' },
          },
          expectedColumns: ['codigo'],
          solution: 'SELECT c.legacy_code AS codigo FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id UNION SELECT client_code FROM south_orders',
          skills: ['sql.debug', 'sql.set-ops', 'sql.cast'],
          hints: [
            'As colunas empilhadas precisam ter tipos compatíveis. Mas, além do tipo, o conteúdo precisa ser da mesma natureza.',
            'Converter customer_id para texto faria o erro sumir e empilharia "1" ao lado de "S-103": não é o mesmo código. O Norte precisa ser traduzido para legacy_code.',
            'No lado do Norte, junte north_orders com customers e selecione c.legacy_code; mantenha o UNION com client_code do Sul.',
          ],
          explanation: 'SELECT c.legacy_code AS codigo\nFROM north_orders n\nJOIN customers c ON c.customer_id = n.customer_id\nUNION\nSELECT client_code FROM south_orders\n\nO erro de tipo era um aviso de que os dois lados falavam línguas diferentes. Traduzindo o Norte para o código legado, a lista fica comparável e o UNION remove quem aparece nos dois arquivos.',
          commonErrors: [
            { solution: 'SELECT customer_id::text AS codigo FROM north_orders UNION SELECT client_code FROM south_orders', message: 'O CAST faz a consulta rodar, mas mistura identificadores ("1", "2") com códigos legados ("S-102"). Ninguém é deduplicado entre arquivos: traduza o Norte pelo cadastro.' },
          ],
        },
      ],
    },
    {
      title: 'Uma Linha por Chave',
      briefing: 'Deduplicar não é apagar à toa: é decidir, com regra clara, qual linha representa cada chave. Compare DISTINCT, DISTINCT ON e as operações de conjunto e saiba onde cada um tropeça.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: 'O conselho quer a maior venda de cada loja: store_id, sale_id e total. Se duas vendas de uma loja empatarem no maior total, mostre a de menor sale_id. Use DISTINCT ON.',
          expectedColumns: ['store_id', 'sale_id', 'total'],
          solution: 'SELECT DISTINCT ON (store_id) store_id, sale_id, total FROM sales ORDER BY store_id, total DESC, sale_id',
          skills: ['sql.distinct-on', 'sql.ties', 'sql.top-n-group'],
          hints: [
            'Uma linha por loja, escolhida por uma regra: maior total e, em empate, menor sale_id.',
            'DISTINCT ON (store_id) mantém a primeira linha de cada loja segundo o ORDER BY. A regra de escolha inteira vai no ORDER BY.',
            'ORDER BY store_id, total DESC, sale_id. Sem o sale_id no fim, a loja com empate pode devolver qualquer uma das duas vendas.',
          ],
          explanation: 'SELECT DISTINCT ON (store_id) store_id, sale_id, total\nFROM sales\nORDER BY store_id, total DESC, sale_id\n\nA loja 3 tem duas vendas de 1500. Sem o desempate por sale_id, o PostgreSQL pode escolher qualquer uma e o resultado deixa de ser reprodutível. Uma subconsulta com MAX(total) traria as duas.',
          commonErrors: [
            { solution: 'SELECT s.store_id, s.sale_id, s.total FROM sales s WHERE s.total = (SELECT MAX(s2.total) FROM sales s2 WHERE s2.store_id = s.store_id)', message: 'A comparação com o MAX correlacionado devolve as duas vendas empatadas da loja 3. O pedido é uma linha por loja, com desempate pelo menor sale_id.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O marketing quer saber por qual loja cada cliente entrou no reino: para cada cliente comprador, mostre customer_id, store_id e sale_date da primeira compra. Em empate de data, use a venda de menor sale_id.',
          expectedColumns: ['customer_id', 'store_id', 'sale_date'],
          solution: 'SELECT DISTINCT ON (customer_id) customer_id, store_id, sale_date FROM sales ORDER BY customer_id, sale_date, sale_id',
          skills: ['sql.distinct-on', 'sql.order-by'],
          hints: [
            'A chave é o cliente; a linha escolhida é a de menor data.',
            'MIN(sale_date) com GROUP BY dá a data, mas não diz em qual loja ela aconteceu. DISTINCT ON devolve a linha inteira.',
            'DISTINCT ON (customer_id) com ORDER BY customer_id, sale_date, sale_id.',
          ],
          explanation: 'SELECT DISTINCT ON (customer_id) customer_id, store_id, sale_date\nFROM sales\nORDER BY customer_id, sale_date, sale_id\n\nDISTINCT ON é útil quando você precisa de colunas da linha vencedora, e não só do valor agregado. Um GROUP BY customer_id, store_id com MIN(sale_date) daria a primeira compra em cada loja, não a primeira loja.',
          commonErrors: [
            { solution: 'SELECT customer_id, store_id, MIN(sale_date) AS sale_date FROM sales GROUP BY customer_id, store_id', message: 'Agrupar por cliente e loja devolve a primeira compra do cliente em cada loja, várias linhas por cliente. Você precisa da linha da primeira compra: DISTINCT ON (customer_id).' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Você precisa de uma linha por cliente com o order_id, a data e o valor do pedido mais recente dele. Qual abordagem resolve em uma consulta só?',
          options: [
            'SELECT DISTINCT ON (customer_id) ... ORDER BY customer_id, order_date DESC',
            'SELECT DISTINCT customer_id, order_id, order_date, amount ... ORDER BY order_date DESC',
            'SELECT customer_id, MAX(order_date), MAX(order_id), MAX(amount) ... GROUP BY customer_id',
            'SELECT customer_id, order_id, order_date, amount ... UNION SELECT customer_id, order_id, order_date, amount ...',
          ],
          correct: 0,
          explanation: 'DISTINCT remove só linhas inteiramente iguais, e pedidos diferentes nunca são iguais. Os vários MAX são calculados de forma independente e podem misturar valores de pedidos diferentes. UNION apenas deduplica linhas idênticas. DISTINCT ON escolhe uma linha inteira por chave.',
          skills: ['sql.distinct-on', 'sql.distinct', 'sql.dedup'],
          hints: [
            'O resultado precisa vir de uma única linha real: order_id, data e valor do mesmo pedido.',
            'DISTINCT olha a linha inteira. Funções MAX em colunas diferentes não sabem umas das outras.',
            'Procure a opção que define a chave da deduplicação e uma regra de qual linha vence.',
          ],
          commonErrors: [
            { option: 2, message: 'Cada MAX é calculado sozinho: o maior order_id e o maior amount podem ser de pedidos diferentes da data mais recente. O resultado vira uma linha que nunca existiu.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Na tabela customers, os clientes prata moram em Valdris, Lunaris e um não tem cidade (NULL); os bronze moram em Eldoria, Thornwall e dois não têm cidade. O que devolve a consulta do contexto?',
          context: {
            code: { language: 'sql', source: "SELECT city FROM customers WHERE tier = 'prata'\nEXCEPT\nSELECT city FROM customers WHERE tier = 'bronze';" },
          },
          options: [
            'Valdris e Lunaris, uma vez cada.',
            'Valdris, Lunaris e NULL.',
            'Nenhuma linha, porque a segunda consulta tem NULL.',
            'Valdris e Lunaris, repetidas tantas vezes quantos clientes prata moram em cada uma.',
          ],
          correct: 0,
          explanation: 'Operações de conjunto tratam NULL como igual a NULL ao comparar linhas, então o NULL do lado prata é removido pelo NULL do lado bronze. EXCEPT sem ALL também elimina repetições. É diferente do NOT IN, que voltaria vazio por causa do NULL.',
          skills: ['sql.set-ops', 'sql.null-logic', 'sql.interpretation'],
          hints: [
            'Duas perguntas: o NULL do lado prata é removido? E as cidades repetidas aparecem uma ou várias vezes?',
            'Ao comparar linhas, UNION, INTERSECT e EXCEPT tratam dois NULLs como iguais, ao contrário do operador =.',
            'Sem ALL, o resultado de EXCEPT não tem duplicatas.',
          ],
          commonErrors: [
            { option: 2, message: 'Esse é o comportamento do NOT IN, não do EXCEPT. Operações de conjunto tratam NULL como igual a NULL e não são contaminadas por ele.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O mestre de logística quer padronizar o estoque das lojas 1 e 6. Liste product_id e name dos produtos vendidos tanto na loja 1 quanto na loja 6.',
          expectedColumns: ['product_id', 'name'],
          solution: 'SELECT p.product_id, p.name FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = 1 INTERSECT SELECT p.product_id, p.name FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = 6',
          skills: ['sql.set-ops', 'sql.inner-join'],
          hints: [
            'Construa duas listas de produtos, uma por loja, com as mesmas colunas.',
            'O que está nas duas listas é a interseção. Filtrar store_id = 1 AND store_id = 6 na mesma linha nunca é verdadeiro.',
            'SELECT p.product_id, p.name ... WHERE s.store_id = 1 INTERSECT o mesmo SELECT com s.store_id = 6.',
          ],
          explanation: 'SELECT p.product_id, p.name FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = 1\nINTERSECT\nSELECT p.product_id, p.name FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = 6\n\nCada lado tem uma linha por venda, mas INTERSECT compara conjuntos e devolve cada produto uma vez. A versão com EXISTS dupla daria o mesmo resultado partindo de products.',
          commonErrors: [
            { solution: 'SELECT DISTINCT p.product_id, p.name FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id IN (1, 6)', message: 'IN (1, 6) aceita produtos vendidos em qualquer uma das duas lojas, isto é, a união. O pedido é estar nas duas: INTERSECT.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'Com os pedidos do contexto, qual é a soma da coluna valor no resultado da consulta abaixo?',
          context: {
            code: { language: 'sql', source: 'SELECT DISTINCT ON (cliente) cliente, data, valor\nFROM pedidos\nORDER BY cliente, data DESC;' },
            table: { caption: 'pedidos', columns: ['cliente', 'data', 'valor'], rows: [['A', '2026-03-01', 50], ['A', '2026-03-09', 80], ['A', '2026-03-15', 30], ['B', '2026-03-02', 120], ['B', '2026-03-20', 40], ['C', '2026-03-05', 70]] },
          },
          answers: [140],
          format: 'number',
          explanation: 'DISTINCT ON fica com a primeira linha de cada cliente na ordem de data decrescente, ou seja, o pedido mais recente: A 30 (15/03), B 40 (20/03) e C 70. A soma é 140. Não é o maior valor de cada cliente.',
          skills: ['sql.distinct-on', 'sql.interpretation'],
          hints: [
            'Para cada cliente, descubra qual linha fica em primeiro lugar segundo o ORDER BY.',
            'A ordem é por data decrescente: a linha mantida é a do pedido mais recente, qualquer que seja o valor.',
            'Escolha o pedido mais recente de A, de B e de C e some os três valores.',
          ],
          commonErrors: [
            { answer: 270, message: '270 é a soma do maior valor de cada cliente. DISTINCT ON segue o ORDER BY, que aqui é por data decrescente: ficam os pedidos mais recentes.' },
          ],
        },
      ],
    },
    {
      title: 'A Grande Unificação',
      briefing: 'O conselho decidiu: os Arquivos Partidos viram um só livro até o fim da lua. Você conduz a unificação do começo ao fim, da lista completa ao relatório que mostra o que ficou sem dono.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: G,
          prompt: "Etapa 1: o livro unificado. Liste order_id, origem ('Norte' ou 'Sul'), cliente (o name do cadastro, ou 'Sem cadastro' quando o código do Sul não existe) e amount de todos os pedidos dos dois arquivos.",
          expectedColumns: ['order_id', 'origem', 'cliente', 'amount'],
          solution: "SELECT n.order_id, 'Norte' AS origem, c.name AS cliente, n.amount FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id UNION ALL SELECT s.order_id, 'Sul' AS origem, COALESCE(c.name, 'Sem cadastro') AS cliente, s.amount FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code",
          skills: ['sql.set-ops', 'sql.left-join', 'sql.coalesce'],
          hints: [
            'Cada arquivo chega ao nome do cliente por um caminho diferente: o Norte pelo customer_id e o Sul pelo legacy_code.',
            'No Norte todo pedido tem cliente, então JOIN serve. No Sul, use LEFT JOIN para manter os órfãos e COALESCE para o rótulo.',
            "Empilhe as duas consultas com UNION ALL; no lado Sul, COALESCE(c.name, 'Sem cadastro') AS cliente.",
          ],
          explanation: "SELECT n.order_id, 'Norte' AS origem, c.name AS cliente, n.amount\nFROM north_orders n JOIN customers c ON c.customer_id = n.customer_id\nUNION ALL\nSELECT s.order_id, 'Sul' AS origem, COALESCE(c.name, 'Sem cadastro') AS cliente, s.amount\nFROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code\n\nCada lado resolve o próprio JOIN antes do empilhamento. O resultado tem 31 linhas, exatamente a soma dos dois arquivos: é o primeiro controle de que nada se perdeu.",
          commonErrors: [
            { solution: "SELECT n.order_id, 'Norte' AS origem, c.name AS cliente, n.amount FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id UNION ALL SELECT s.order_id, 'Sul' AS origem, c.name AS cliente, s.amount FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code", message: 'O INNER JOIN no lado Sul descartou os 3 pedidos órfãos: o livro fica com 28 linhas em vez de 31. Use LEFT JOIN e rotule com COALESCE.' },
          ],
        },
        {
          dataset: G,
          prompt: 'Etapa 2: os códigos sem dono. Para cada client_code do Sul que não existe no cadastro, mostre client_code, pedidos e valor (soma de amount). Descubra os códigos com EXCEPT.',
          expectedColumns: ['client_code', 'pedidos', 'valor'],
          solution: 'SELECT client_code, COUNT(*) AS pedidos, SUM(amount) AS valor FROM south_orders WHERE client_code IN (SELECT client_code FROM south_orders EXCEPT SELECT legacy_code FROM customers) GROUP BY client_code',
          skills: ['sql.set-ops', 'sql.orphan-keys', 'sql.in-subquery'],
          hints: [
            'Dois passos: achar os códigos órfãos e depois resumir os pedidos desses códigos.',
            'client_code EXCEPT legacy_code dá os códigos sem cadastro. Esse resultado pode servir de lista para um IN.',
            'SELECT client_code, COUNT(*), SUM(amount) FROM south_orders WHERE client_code IN (SELECT client_code FROM south_orders EXCEPT SELECT legacy_code FROM customers) GROUP BY client_code.',
          ],
          explanation: 'SELECT client_code, COUNT(*) AS pedidos, SUM(amount) AS valor\nFROM south_orders\nWHERE client_code IN (\n  SELECT client_code FROM south_orders\n  EXCEPT\n  SELECT legacy_code FROM customers\n)\nGROUP BY client_code\n\nO EXCEPT identifica as chaves órfãs (S-150, S-177 e S-199), e a consulta de fora mede o impacto delas. Os nomes das colunas do EXCEPT não precisam coincidir, só a posição e o tipo.',
          commonErrors: [
            { solution: 'SELECT client_code, COUNT(*) AS pedidos, SUM(amount) AS valor FROM south_orders WHERE client_code IN (SELECT legacy_code FROM customers EXCEPT SELECT client_code FROM south_orders) GROUP BY client_code', message: 'O EXCEPT está invertido: legacy_code EXCEPT client_code são clientes cadastrados sem pedido no Sul, e nenhum deles está em south_orders. Parta dos códigos do Sul.' },
          ],
        },
        {
          dataset: G,
          prompt: "Etapa 3: o elo entre os arquivos. Liste name e mes (no formato 'YYYY-MM') dos clientes que fizeram pedido no Norte e no Sul no mesmo mês.",
          expectedColumns: ['name', 'mes'],
          solution: "SELECT c.name, to_char(n.order_date, 'YYYY-MM') AS mes FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id INTERSECT SELECT c.name, to_char(s.order_date, 'YYYY-MM') AS mes FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code",
          skills: ['sql.set-ops', 'sql.date-trunc', 'sql.inner-join'],
          hints: [
            'A coincidência é de um par: o mesmo cliente e o mesmo mês. As datas exatas podem ser diferentes.',
            'Monte de cada lado pares (nome, mês) e faça a interseção. INTERSECT compara a linha inteira.',
            "Lado Norte: c.name, to_char(n.order_date, 'YYYY-MM'); lado Sul: c.name, to_char(s.order_date, 'YYYY-MM') via legacy_code. Entre eles, INTERSECT.",
          ],
          explanation: "SELECT c.name, to_char(n.order_date, 'YYYY-MM') AS mes\nFROM north_orders n JOIN customers c ON c.customer_id = n.customer_id\nINTERSECT\nSELECT c.name, to_char(s.order_date, 'YYYY-MM') AS mes\nFROM south_orders s JOIN customers c ON c.legacy_code = s.client_code\n\nReduzir a data ao mês antes da interseção é o que define o critério. Interseccionar só os nomes responderia outra pergunta: quem comprou nos dois arquivos em qualquer momento.",
          commonErrors: [
            { solution: "SELECT c.name, to_char(n.order_date, 'YYYY-MM') AS mes FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id WHERE c.name IN (SELECT c2.name FROM south_orders s JOIN customers c2 ON c2.legacy_code = s.client_code)", message: 'Você exigiu só que o cliente tenha comprado no Sul em algum momento, sem casar o mês. A coincidência é do par cliente e mês: use INTERSECT sobre os dois valores.' },
          ],
        },
        {
          dataset: G,
          prompt: "Etapa 4: a ficha de cada cliente. Considerando os dois arquivos, mostre para cada cliente cadastrado com pedido o último pedido: customer_id, order_id, order_date, amount e origem ('Norte' ou 'Sul').",
          expectedColumns: ['customer_id', 'order_id', 'order_date', 'amount', 'origem'],
          solution: "SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount, origem FROM (SELECT customer_id, order_id, order_date, amount, 'Norte' AS origem FROM north_orders UNION ALL SELECT c.customer_id, s.order_id, s.order_date, s.amount, 'Sul' AS origem FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code) t ORDER BY customer_id, order_date DESC, order_id DESC",
          difficulty: 'hard',
          skills: ['sql.distinct-on', 'sql.set-ops', 'sql.derived-table'],
          hints: [
            'O último pedido pode estar em qualquer arquivo. Primeiro junte tudo em um mesmo formato; depois escolha.',
            'UNION ALL em uma tabela derivada com customer_id, order_id, order_date, amount e origem. Por fora, DISTINCT ON (customer_id).',
            'ORDER BY customer_id, order_date DESC e, para garantir uma escolha estável, order_id DESC no fim.',
          ],
          explanation: "SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount, origem\nFROM (\n  SELECT customer_id, order_id, order_date, amount, 'Norte' AS origem FROM north_orders\n  UNION ALL\n  SELECT c.customer_id, s.order_id, s.order_date, s.amount, 'Sul' AS origem\n  FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code\n) t\nORDER BY customer_id, order_date DESC, order_id DESC\n\nEscolher o último pedido em cada arquivo e só depois juntar daria até duas linhas por cliente. Empilhar primeiro faz o DISTINCT ON comparar todos os pedidos do cliente.",
          commonErrors: [
            { solution: "SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount, 'Norte' AS origem FROM north_orders ORDER BY customer_id, order_date DESC", message: 'Só o arquivo do Norte foi considerado: clientes do Sul somem e quem comprou depois no Sul recebe o pedido errado. Empilhe os dois arquivos antes do DISTINCT ON.' },
          ],
        },
        {
          dataset: G,
          prompt: "Etapa 5: o risco por mês. Para cada mes ('YYYY-MM'), mostre faturamento_total (todos os pedidos dos dois arquivos) e faturamento_orfao (só pedidos do Sul cujo código não existe no cadastro; 0 quando não houver).",
          expectedColumns: ['mes', 'faturamento_total', 'faturamento_orfao'],
          solution: "SELECT to_char(t.order_date, 'YYYY-MM') AS mes, SUM(t.amount) AS faturamento_total, COALESCE(SUM(t.amount) FILTER (WHERE t.orfao), 0) AS faturamento_orfao FROM (SELECT order_date, amount, false AS orfao FROM north_orders UNION ALL SELECT s.order_date, s.amount, c.customer_id IS NULL AS orfao FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code) t GROUP BY to_char(t.order_date, 'YYYY-MM')",
          difficulty: 'hard',
          skills: ['sql.set-ops', 'sql.conditional-agg', 'sql.orphan-keys'],
          hints: [
            'Ao empilhar, carregue junto um sinal de órfão em cada linha. Depois a agregação decide o que somar.',
            'No Norte o sinal é sempre falso; no Sul, LEFT JOIN com customers e o sinal é c.customer_id IS NULL. Então SUM com FILTER.',
            "SUM(amount) para o total e COALESCE(SUM(amount) FILTER (WHERE orfao), 0) para os órfãos, agrupando por to_char(order_date, 'YYYY-MM').",
          ],
          explanation: "SELECT to_char(t.order_date, 'YYYY-MM') AS mes,\n       SUM(t.amount) AS faturamento_total,\n       COALESCE(SUM(t.amount) FILTER (WHERE t.orfao), 0) AS faturamento_orfao\nFROM (\n  SELECT order_date, amount, false AS orfao FROM north_orders\n  UNION ALL\n  SELECT s.order_date, s.amount, c.customer_id IS NULL AS orfao\n  FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code\n) t\nGROUP BY to_char(t.order_date, 'YYYY-MM')\n\nO sinal calculado antes do empilhamento permite medir total e risco na mesma passada. Sem o COALESCE, março apareceria com NULL em vez de 0.",
          commonErrors: [
            { solution: "SELECT to_char(t.order_date, 'YYYY-MM') AS mes, SUM(t.amount) AS faturamento_total, COALESCE(SUM(t.amount) FILTER (WHERE t.orfao), 0) AS faturamento_orfao FROM (SELECT order_date, amount, false AS orfao FROM north_orders UNION ALL SELECT s.order_date, s.amount, false AS orfao FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code) t GROUP BY to_char(t.order_date, 'YYYY-MM')", message: 'O INNER JOIN no Sul tirou os órfãos antes da soma: o total fica menor e o faturamento órfão zera em todos os meses. Use LEFT JOIN e marque o órfão pelo customer_id nulo.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'A etapa 2 produziu a tabela do contexto. Um relatório regional feito só com INNER JOIN entre south_orders e customers deixa de mostrar quanto faturamento do Sul? Responda com duas casas decimais.',
          context: {
            table: { caption: 'Códigos sem dono', columns: ['client_code', 'pedidos', 'valor'], rows: [['S-150', 1, 128.0], ['S-177', 1, 59.9], ['S-199', 1, 410.0]] },
          },
          answers: [597.9],
          format: 'number',
          explanation: 'O INNER JOIN descarta todo pedido cujo código não encontra par no cadastro, exatamente os da tabela. Valor perdido: 128,00 + 59,90 + 410,00 = 597,90. É por isso que a reconciliação com o total do arquivo importa.',
          skills: ['sql.orphan-keys', 'sql.interpretation'],
          hints: [
            'Quais pedidos o INNER JOIN deixa para trás?',
            'São os pedidos cujo client_code não tem par em legacy_code, ou seja, as linhas da tabela do contexto.',
            'Some a coluna valor das três linhas.',
          ],
          commonErrors: [
            { answer: 410, message: '410 é só o maior código órfão. O INNER JOIN descarta todos os pedidos sem par: some os três valores.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: 'Qual a diferença entre UNION e UNION ALL?', options: ['UNION remove linhas duplicadas do resultado; UNION ALL mantém todas', 'UNION ALL remove duplicatas; UNION mantém todas', 'UNION exige as mesmas tabelas; UNION ALL não', 'Não há diferença no PostgreSQL'], correct: 0, skill: 'UNION e UNION ALL', explanation: 'UNION faz uma deduplicação sobre o resultado inteiro. Para empilhar fatos que serão somados, use UNION ALL.' },
    { prompt: 'Para somar o faturamento de dois períodos empilhados, por que UNION ALL é obrigatório?', options: ['Porque UNION funde vendas diferentes que têm os mesmos valores nas colunas selecionadas', 'Porque UNION não aceita colunas numéricas', 'Porque UNION ALL é sempre mais preciso em decimais', 'Porque UNION ordena as linhas e a soma muda'], correct: 0, skill: 'Somar após empilhar', explanation: 'Duas vendas com o mesmo produto e o mesmo total são fatos distintos. UNION as transformaria em uma.' },
    { prompt: 'Em uma consulta com UNION, de onde vêm os nomes das colunas do resultado?', options: ['Da primeira consulta', 'Da última consulta', 'Das colunas com o mesmo nome em todas as consultas', 'São gerados automaticamente (column1, column2...)'], correct: 0, skill: 'Regras de compatibilidade', explanation: 'As demais consultas são encaixadas por posição. Por isso trocar a ordem de duas colunas de mesmo tipo passa sem erro.' },
    { prompt: 'A EXCEPT B devolve:', options: ['As linhas distintas de A que não aparecem em B', 'As linhas de B que não aparecem em A', 'As linhas que aparecem em apenas um dos dois', 'As linhas comuns a A e B'], correct: 0, skill: 'EXCEPT', explanation: 'EXCEPT não é simétrico: a primeira consulta é o ponto de partida.' },
    { prompt: 'Como o PostgreSQL avalia A UNION B INTERSECT C?', options: ['A UNION (B INTERSECT C)', '(A UNION B) INTERSECT C', 'Dá erro sem parênteses', 'Depende da ordem das tabelas no disco'], correct: 0, skill: 'Precedência', explanation: 'INTERSECT tem precedência sobre UNION e EXCEPT, que são avaliados da esquerda para a direita. Use parênteses para deixar a intenção explícita.' },
    { prompt: 'Onde pode ficar o ORDER BY em uma consulta com UNION ALL?', options: ['Uma vez, no final, ordenando o resultado inteiro', 'Em cada consulta, antes do UNION ALL', 'Somente na primeira consulta', 'Não é permitido ordenar resultados de UNION ALL'], correct: 0, skill: 'Ordenação de conjuntos', explanation: 'O ORDER BY final vale para o conjunto empilhado. Para ordenar dentro de uma parte, ela precisa ser uma subconsulta entre parênteses.' },
    { prompt: 'Em EXCEPT, INTERSECT e UNION, como dois NULLs na mesma coluna são tratados ao comparar linhas?', options: ['Como iguais', 'Como diferentes, igual ao operador =', 'A linha com NULL é sempre descartada', 'A consulta dá erro'], correct: 0, skill: 'NULL em operações de conjunto', explanation: 'Operações de conjunto usam a noção de "não distinto": NULL casa com NULL. Por isso EXCEPT não sofre o problema do NOT IN.' },
    { prompt: 'O que SELECT DISTINCT ON (customer_id) ... ORDER BY customer_id, order_date DESC devolve?', options: ['Uma linha por cliente: a do pedido mais recente', 'Todos os pedidos, sem linhas duplicadas', 'O pedido mais recente da tabela inteira', 'Uma linha por data'], correct: 0, skill: 'DISTINCT ON', explanation: 'DISTINCT ON mantém a primeira linha de cada valor da chave, segundo o ORDER BY.' },
    { prompt: 'Por que acrescentar uma coluna de desempate (como sale_id) ao ORDER BY de um DISTINCT ON?', options: ['Para o resultado ser determinístico quando duas linhas empatam no critério principal', 'Porque o DISTINCT ON exige pelo menos três colunas no ORDER BY', 'Para remover duplicatas da coluna sale_id', 'Para deixar a consulta mais rápida'], correct: 0, skill: 'Desempate', explanation: 'Sem desempate, entre linhas empatadas o PostgreSQL pode devolver qualquer uma, e o resultado pode mudar entre execuções.' },
    { prompt: 'Para listar cada cliente uma vez com o nome e a cidade, sabendo que ele comprou nos dois arquivos, qual abordagem permite trazer colunas do cadastro com mais facilidade?', options: ['Partir de customers e filtrar com dois EXISTS', 'INTERSECT de duas consultas só com customer_id', 'UNION ALL dos dois arquivos', 'EXCEPT entre os dois arquivos'], correct: 0, skill: 'Conjuntos x EXISTS', explanation: 'INTERSECT compara a linha inteira, então cada coluna extra entra na comparação. Partindo de customers com EXISTS, as colunas do cliente vêm de graça.' },
  ],
  boss: {
    id: 'sql-sets-boss',
    name: 'O Escrivão Bifronte',
    epithet: 'Guardião dos Arquivos Partidos',
    theme: 'UNION / INTERSECT / EXCEPT / DISTINCT ON',
    artKey: 'mask:sql:U',
    dataset: G,
    difficulty: 'medium',
    xpReward: 265,
    coinReward: 100,
    description: 'Uma máscara de duas faces: uma lê o arquivo do Norte, a outra o do Sul. Nenhuma das duas fala com a outra.',
    lore: 'Na Grande Cisão, o Escrivão Bifronte jurou proteger os dois arquivos e acabou preso entre eles. Ele só descansa quando alguém une os registros sem perder um pedido e sem contar ninguém duas vezes.',
    problem: `O Escrivão exige provas de que você une e separa os dois arquivos com precisão. No Sul, o cliente é o customer cujo legacy_code é o client_code.

Ele quer:
• a lista de customer_id dos clientes que compraram no Sul e nunca no Norte (uma coluna);
• por região (name de regions): o faturamento somando os dois arquivos, apenas pedidos de clientes cadastrados;
• por cliente (customer_id): a data do último pedido em qualquer arquivo;
• por mês (mes, 'YYYY-MM'): o número de pedidos somando os dois arquivos, incluindo os de código órfão;
• por cliente (customer_id): em quantos meses diferentes ele fez pedido, em qualquer arquivo.

Cada informação correta causa dano.`,
    objectives: [
      { id: 'sql-sets-boss-south-only', label: 'Só no Sul', description: 'customer_id de quem comprou no Sul e nunca no Norte.', damage: 20, mode: 'resultset', skill: 'EXCEPT', recoveryStage: 'sql-sets', solution: 'SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code EXCEPT SELECT customer_id FROM north_orders' },
      { id: 'sql-sets-boss-region', label: 'Livro das regiões', description: 'Faturamento consolidado por região.', damage: 20, mode: 'column', keyColumns: ['regiao'], skill: 'UNION ALL e agregação', recoveryStage: 'sql-sets', solution: `SELECT r.name AS regiao, SUM(t.amount) AS v FROM (${BOTH}) t JOIN customers cu ON cu.customer_id = t.customer_id JOIN cities ci ON ci.city_id = cu.city_id JOIN regions r ON r.region_id = ci.region_id GROUP BY r.name`, solutionColumn: 'v' },
      { id: 'sql-sets-boss-last-order', label: 'Último pedido', description: 'Data do último pedido de cada cliente.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'Empilhar e escolher', recoveryStage: 'sql-sets', solution: `SELECT customer_id, MAX(order_date) AS v FROM (${BOTH}) t GROUP BY customer_id`, solutionColumn: 'v' },
      { id: 'sql-sets-boss-monthly', label: 'Pedidos por mês', description: 'Pedidos por mês nos dois arquivos, com órfãos.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'UNION ALL', recoveryStage: 'sql-sets', solution: "SELECT mes, COUNT(*) AS v FROM (SELECT to_char(order_date, 'YYYY-MM') AS mes FROM north_orders UNION ALL SELECT to_char(order_date, 'YYYY-MM') FROM south_orders) t GROUP BY mes", solutionColumn: 'v' },
      { id: 'sql-sets-boss-active-months', label: 'Meses de atividade', description: 'Meses distintos com pedido, por cliente.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'Deduplicação depois de empilhar', recoveryStage: 'sql-sets', solution: `SELECT customer_id, COUNT(DISTINCT to_char(order_date, 'YYYY-MM')) AS v FROM (${BOTH}) t GROUP BY customer_id`, solutionColumn: 'v' },
    ],
    hints: [
      { title: 'Uma língua só', cost: 10, body: 'Antes de qualquer operação, leve os dois arquivos ao mesmo formato: no Sul, troque client_code por customer_id juntando south_orders com customers pelo legacy_code.' },
      { title: 'Empilhar ou deduplicar', cost: 20, body: 'Para contar e somar pedidos, empilhe com UNION ALL. Para listas de clientes, UNION, INTERSECT e EXCEPT já removem repetições.' },
      { title: 'Órfãos contam na contagem mensal', cost: 30, body: 'A contagem por mês inclui os pedidos de código sem cadastro, então ela não passa pelo JOIN: empilhe as datas direto das duas tabelas.' },
      { title: 'Solução parcial', cost: 60, body: "SELECT customer_id, MAX(order_date) AS ultimo\nFROM (\n  SELECT customer_id, order_date FROM north_orders\n  UNION ALL\n  SELECT c.customer_id, s.order_date\n  FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code\n) t\nGROUP BY customer_id;\n\nFaltam os clientes só do Sul, as regiões, os pedidos por mês e os meses de atividade." },
    ],
  },
}

export default stage
