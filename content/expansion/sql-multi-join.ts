import type { NewStage } from './helpers.ts'

const K = 'kingdom'
const G = 'gatekeeper'

const stage: NewStage = {
  id: 'sql-multi-join',
  name: 'VÁRIOS JOINS',
  subtitle: 'O Labirinto das Pontes',
  description: 'Atravesse três ou mais tabelas, junte uma tabela com ela mesma e encontre o que falta com anti-joins, sem multiplicar nem perder linhas.',
  narrative: 'Além da Ponte dos Arquivos começa o Labirinto das Pontes: corredores que ligam salas a outras salas, espelhos que refletem a própria tabela e passagens que só existem para mostrar o que não está lá. Cada ponte mal escolhida apaga registros ou os multiplica.',
  artKey: 'link',
  published: true,
  xpReward: 120,
  coinReward: 40,
  missions: [
    {
      title: 'A Ponte Estendida',
      briefing: 'O conselho quer relatórios que atravessam o reino inteiro: da devolução ao cliente, do pedido à região, do vendedor à loja e às categorias. Use o que aprendeu na Ponte dos Arquivos, agora com mais tabelas em cadeia.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: 'O setor de qualidade quer o perfil de cada devolução. Para cada devolução, mostre return_id, o nível do cliente que comprou (tier), a categoria do produto (category) e a região da loja onde a venda foi feita (region).',
          expectedColumns: ['return_id', 'tier', 'category', 'region'],
          solution: 'SELECT r.return_id, c.tier, p.category, st.region FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN customers c ON c.customer_id = s.customer_id JOIN products p ON p.product_id = s.product_id JOIN stores st ON st.store_id = s.store_id',
          skills: ['sql.multi-join', 'sql.join-condition'],
          hints: [
            'A devolução só conhece o sale_id. Cliente, produto e loja estão pendurados na venda.',
            'A venda é o centro da cadeia: primeiro ligue returns a sales, depois saia de sales para cada uma das outras três tabelas.',
            'returns r JOIN sales s ON s.sale_id = r.sale_id, depois JOIN customers, products e stores, cada um pela sua chave em s.',
          ],
          explanation: 'SELECT r.return_id, c.tier, p.category, st.region\nFROM returns r\nJOIN sales s      ON s.sale_id = r.sale_id\nJOIN customers c  ON c.customer_id = s.customer_id\nJOIN products p   ON p.product_id = s.product_id\nJOIN stores st    ON st.store_id = s.store_id\n\nCada devolução encontra uma única venda, e cada venda encontra um único cliente, produto e loja, então o resultado mantém uma linha por devolução. Cinco tabelas, quatro condições de junção: cada JOIN precisa da sua própria chave.',
          commonErrors: [
            { solution: 'SELECT r.return_id, c.tier, p.category, st.region FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN customers c ON c.customer_id = s.customer_id JOIN products p ON p.product_id = s.product_id JOIN stores st ON st.store_id = s.seller_id', message: 'A loja foi ligada pelo seller_id da venda. Ids de vendedor e de loja são números diferentes: a venda aponta para a loja por s.store_id.' },
          ],
        },
        {
          dataset: G,
          prompt: 'No Arquivo do Norte, cada pedido só guarda o customer_id. Para cada pedido de north_orders, mostre order_id, o nome do cliente (customer_name), o nome da cidade (city_name) e o nome da região (region_name).',
          expectedColumns: ['order_id', 'customer_name', 'city_name', 'region_name'],
          solution: 'SELECT n.order_id, c.name AS customer_name, ci.name AS city_name, r.name AS region_name FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id',
          skills: ['sql.multi-join', 'sql.alias'],
          hints: [
            'A região não está ligada ao pedido nem ao cliente diretamente. Siga o caminho: pedido, cliente, cidade, região.',
            'Aqui a cadeia é em fila: cada JOIN usa uma coluna da tabela anterior, não da primeira. E três tabelas têm uma coluna chamada name.',
            'north_orders n JOIN customers c ON c.customer_id = n.customer_id JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id.',
          ],
          explanation: 'SELECT n.order_id, c.name AS customer_name, ci.name AS city_name, r.name AS region_name\nFROM north_orders n\nJOIN customers c ON c.customer_id = n.customer_id\nJOIN cities ci   ON ci.city_id = c.city_id\nJOIN regions r   ON r.region_id = ci.region_id\n\nDiferente de uma estrela em volta da venda, aqui a cadeia anda em fila: a cidade só se liga ao cliente e a região só à cidade. Os aliases de coluna resolvem os três name do resultado.',
          commonErrors: [
            { solution: 'SELECT n.order_id, c.name AS customer_name, ci.name AS city_name, r.name AS region_name FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.city_id', message: 'A região foi ligada ao id da cidade. A cidade aponta para a sua região pela coluna region_id: use r.region_id = ci.region_id.' },
          ],
        },
        {
          dataset: G,
          prompt: 'O tesoureiro quer o faturamento do Arquivo do Sul por região, considerando só os pedidos cujo cliente existe no cadastro. Lembre que south_orders guarda apenas o código antigo do cliente (client_code). Mostre region_name e o faturamento (faturamento_sul).',
          expectedColumns: ['region_name', 'faturamento_sul'],
          solution: 'SELECT r.name AS region_name, SUM(s.amount) AS faturamento_sul FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id GROUP BY r.name',
          skills: ['sql.multi-join', 'sql.join-condition', 'sql.group-by'],
          hints: [
            'O primeiro elo é diferente do Norte: o pedido do Sul não tem customer_id. Procure em customers a coluna que guarda o mesmo código.',
            'A condição de junção pode usar qualquer par de colunas com o mesmo significado, não só ids. Um INNER JOIN já descarta os pedidos cujo código não existe.',
            'south_orders s JOIN customers c ON c.legacy_code = s.client_code, depois cities e regions, e SUM(s.amount) agrupado por r.name.',
          ],
          explanation: 'SELECT r.name AS region_name, SUM(s.amount) AS faturamento_sul\nFROM south_orders s\nJOIN customers c ON c.legacy_code = s.client_code\nJOIN cities ci   ON ci.city_id = c.city_id\nJOIN regions r   ON r.region_id = ci.region_id\nGROUP BY r.name\n\nA ponte entre os arquivos é o código antigo, guardado em customers.legacy_code. O INNER JOIN descarta os pedidos órfãos, e é exatamente isso que o tesoureiro pediu: só clientes do cadastro.',
          commonErrors: [
            { solution: 'SELECT r.name AS region_name, SUM(s.amount) AS faturamento_sul FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id GROUP BY r.name, c.name', message: 'Agrupar também por cliente quebra cada região em várias linhas. O pedido é uma linha por região: agrupe só por r.name.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O marketing quer saber o alcance de cada região do reino em cada nível de cliente. Para cada combinação de região da loja (region) e nível do cliente (tier), mostre quantos clientes diferentes compraram (clientes).',
          expectedColumns: ['region', 'tier', 'clientes'],
          solution: 'SELECT st.region, c.tier, COUNT(DISTINCT s.customer_id) AS clientes FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN customers c ON c.customer_id = s.customer_id GROUP BY st.region, c.tier',
          skills: ['sql.multi-join', 'sql.count-distinct', 'sql.group-by'],
          hints: [
            'A região vem da loja e o nível vem do cliente. A venda liga os dois.',
            'Depois dos JOINs há uma linha por venda, e um cliente que comprou várias vezes na região aparece várias vezes.',
            'Junte sales com stores e customers, agrupe por st.region e c.tier e conte COUNT(DISTINCT s.customer_id).',
          ],
          explanation: 'SELECT st.region, c.tier, COUNT(DISTINCT s.customer_id) AS clientes\nFROM sales s\nJOIN stores st   ON st.store_id = s.store_id\nJOIN customers c ON c.customer_id = s.customer_id\nGROUP BY st.region, c.tier\n\nO grão depois dos JOINs é a venda. Para contar pessoas, e não compras, o DISTINCT é obrigatório: COUNT(*) contaria cada compra do mesmo cliente.',
          commonErrors: [
            { solution: 'SELECT st.region, c.tier, COUNT(*) AS clientes FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN customers c ON c.customer_id = s.customer_id GROUP BY st.region, c.tier', message: 'COUNT(*) conta vendas, não clientes: quem comprou 3 vezes na região conta 3. Use COUNT(DISTINCT s.customer_id).' },
          ],
        },
        {
          dataset: K,
          prompt: 'A guilda quer premiar os vendedores mais versáteis: os que venderam produtos de todas as 5 categorias do catálogo. Mostre o nome do vendedor (seller_name), a cidade da loja onde ele trabalha (store_city) e o número de categorias diferentes que vendeu (categorias).',
          expectedColumns: ['seller_name', 'store_city', 'categorias'],
          solution: 'SELECT se.name AS seller_name, st.city AS store_city, COUNT(DISTINCT p.category) AS categorias FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN sales s ON s.seller_id = se.seller_id JOIN products p ON p.product_id = s.product_id GROUP BY se.name, st.city HAVING COUNT(DISTINCT p.category) = 5',
          skills: ['sql.multi-join', 'sql.having', 'sql.count-distinct'],
          hints: [
            'São quatro tabelas: o vendedor, a loja dele, as vendas dele e os produtos dessas vendas.',
            'Depois de agrupar por vendedor, o filtro "todas as 5 categorias" é uma condição sobre um agregado, então vai no HAVING.',
            'GROUP BY se.name, st.city HAVING COUNT(DISTINCT p.category) = 5.',
          ],
          explanation: 'SELECT se.name AS seller_name, st.city AS store_city,\n       COUNT(DISTINCT p.category) AS categorias\nFROM sellers se\nJOIN stores st  ON st.store_id = se.store_id\nJOIN sales s    ON s.seller_id = se.seller_id\nJOIN products p ON p.product_id = s.product_id\nGROUP BY se.name, st.city\nHAVING COUNT(DISTINCT p.category) = 5\n\nA cidade entra no GROUP BY porque cada vendedor trabalha em uma só loja, então isso não divide os grupos. Sem o DISTINCT, o COUNT contaria vendas e quase todo vendedor passaria do 5.',
          commonErrors: [
            { solution: 'SELECT se.name AS seller_name, st.city AS store_city, COUNT(p.category) AS categorias FROM sellers se JOIN stores st ON st.store_id = se.store_id JOIN sales s ON s.seller_id = se.seller_id JOIN products p ON p.product_id = s.product_id GROUP BY se.name, st.city HAVING COUNT(p.category) >= 5', message: 'Sem DISTINCT você conta vendas, e não categorias: quem fez 5 vendas de poção já passa. Conte COUNT(DISTINCT p.category) e exija exatamente 5.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Um analista queria todos os 20 clientes, inclusive os 3 que nunca compraram, com a categoria de cada compra. A consulta do contexto devolveu só os 17 compradores. Por quê?',
          context: { code: { language: 'sql', source: 'SELECT c.name, p.category\nFROM customers c\nLEFT JOIN sales s ON s.customer_id = c.customer_id\nJOIN products p   ON p.product_id = s.product_id;' } },
          options: [
            'O segundo JOIN é INNER: nos clientes sem compra, s.product_id é NULL e não encontra produto, então a linha é descartada; ele também precisa ser LEFT JOIN',
            'O LEFT JOIN só preserva clientes quando há um WHERE depois dele',
            'Falta um GROUP BY c.name para os clientes sem compra aparecerem',
            'A ordem das tabelas não importa; o problema é que products deveria vir antes de customers',
          ],
          correct: 0,
          skills: ['sql.left-join', 'sql.multi-join', 'sql.interpretation'],
          hints: [
            'Pense na linha de um cliente que nunca comprou logo depois do LEFT JOIN: o que fica nas colunas de sales?',
            'O JOIN seguinte compara p.product_id = s.product_id. Com s.product_id NULL, essa comparação nunca é verdadeira.',
            'Um INNER JOIN depois de um LEFT JOIN descarta as linhas sem correspondência que o LEFT tinha preservado.',
          ],
          explanation: 'Depois do LEFT JOIN, os 3 clientes sem compra ficam com NULL em todas as colunas de sales. O JOIN (INNER) com products exige p.product_id = s.product_id, que com NULL nunca é verdadeiro, e as 3 linhas somem. Para preservar quem está à esquerda, todos os JOINs que dependem do lado opcional precisam ser LEFT JOIN.',
          commonErrors: [
            { option: 3, message: 'A ordem das tabelas importa, sim, mas trocá-la não resolve: o que descarta os clientes sem compra é o INNER JOIN aplicado depois do LEFT JOIN.' },
          ],
        },
      ],
    },
    {
      title: 'Espelhos e Ausências',
      briefing: 'Nas salas espelhadas do labirinto, uma tabela encontra a si mesma: colegas da mesma loja, vizinhos da mesma cidade. Nas salas vazias, o que importa é quem não aparece. O conselho tem pedidos para os dois tipos de sala.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: 'Cada vendedor novo terá como mentor o colega da mesma loja que foi contratado antes dele. Mostre o nome do vendedor (novato) e o nome do mentor (mentor). Vendedores sem colega mais antigo na loja não aparecem.',
          expectedColumns: ['novato', 'mentor'],
          solution: 'SELECT n.name AS novato, m.name AS mentor FROM sellers n JOIN sellers m ON m.store_id = n.store_id AND m.hired_on < n.hired_on',
          skills: ['sql.self-join', 'sql.join-condition'],
          hints: [
            'Novato e mentor estão na mesma tabela, sellers. Você precisa de duas cópias dela lado a lado.',
            'Um auto-join usa a mesma tabela duas vezes com aliases diferentes. A condição pode ter mais de uma parte: mesma loja e uma comparação de datas.',
            'FROM sellers n JOIN sellers m ON m.store_id = n.store_id AND m.hired_on < n.hired_on.',
          ],
          explanation: 'SELECT n.name AS novato, m.name AS mentor\nFROM sellers n\nJOIN sellers m ON m.store_id = n.store_id\n              AND m.hired_on < n.hired_on\n\nOs aliases n e m transformam a mesma tabela em dois papéis. A igualdade de loja forma os pares e o < nas datas escolhe a direção: só o colega contratado antes vira mentor, e ninguém é mentor de si mesmo.',
          commonErrors: [
            { solution: 'SELECT n.name AS novato, m.name AS mentor FROM sellers n JOIN sellers m ON m.store_id = n.store_id AND m.seller_id <> n.seller_id', message: 'Com <> cada par aparece nos dois sentidos e o veterano vira "novato" do próprio novato. A regra é por data de contratação: m.hired_on < n.hired_on.' },
          ],
        },
        {
          dataset: K,
          prompt: 'A caravana de inverno vai juntar clientes que moram na mesma cidade para dividir o transporte. Liste cada par de clientes da mesma cidade uma única vez: mostre a cidade (cidade), o nome de um cliente (cliente_a) e o do outro (cliente_b), com cliente_a sendo o de menor customer_id do par.',
          expectedColumns: ['cidade', 'cliente_a', 'cliente_b'],
          solution: 'SELECT a.city AS cidade, a.name AS cliente_a, b.name AS cliente_b FROM customers a JOIN customers b ON b.city = a.city AND a.customer_id < b.customer_id',
          skills: ['sql.self-join', 'sql.join-condition'],
          hints: [
            'Os dois lados do par vêm de customers. A ligação entre eles é a cidade, não um id.',
            'Para não ter o par repetido (A com B e B com A) nem o cliente com ele mesmo, compare os ids com um operador de ordem.',
            'customers a JOIN customers b ON b.city = a.city AND a.customer_id < b.customer_id.',
          ],
          explanation: 'SELECT a.city AS cidade, a.name AS cliente_a, b.name AS cliente_b\nFROM customers a\nJOIN customers b ON b.city = a.city\n                AND a.customer_id < b.customer_id\n\nO < mata dois problemas de uma vez: o cliente pareado consigo mesmo e o par espelhado. Os clientes sem cidade ficam de fora sozinhos, porque NULL = NULL não é verdadeiro.',
          commonErrors: [
            { solution: 'SELECT a.city AS cidade, a.name AS cliente_a, b.name AS cliente_b FROM customers a JOIN customers b ON b.city = a.city AND a.customer_id <> b.customer_id', message: 'Com <> cada par aparece duas vezes, uma em cada ordem. Use a.customer_id < b.customer_id para manter só uma.' },
            { solution: 'SELECT a.city AS cidade, a.name AS cliente_a, b.name AS cliente_b FROM customers a JOIN customers b ON b.city = a.city', message: 'Sem comparar os ids, cada cliente forma par consigo mesmo e cada par aparece nas duas ordens.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O mestre da guilda quer conversar com quem não vendeu nada em junho de 2026. Mostre o nome desses vendedores (seller_name) e o nome da loja em que trabalham (store_name).',
          expectedColumns: ['seller_name', 'store_name'],
          solution: "SELECT se.name AS seller_name, st.name AS store_name FROM sellers se JOIN stores st ON st.store_id = se.store_id LEFT JOIN sales s ON s.seller_id = se.seller_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01' WHERE s.sale_id IS NULL",
          skills: ['sql.anti-join', 'sql.left-join', 'sql.multi-join'],
          hints: [
            'Você procura a ausência de vendas num período, não a ausência total de vendas. A loja é só um JOIN comum para mostrar o nome.',
            'Num anti-join, a condição sobre a tabela da direita (o período) precisa ir no ON do LEFT JOIN, e o WHERE só testa se nada foi encontrado.',
            "LEFT JOIN sales s ON s.seller_id = se.seller_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01' WHERE s.sale_id IS NULL.",
          ],
          explanation: "SELECT se.name AS seller_name, st.name AS store_name\nFROM sellers se\nJOIN stores st ON st.store_id = se.store_id\nLEFT JOIN sales s ON s.seller_id = se.seller_id\n                 AND s.sale_date >= '2026-06-01'\n                 AND s.sale_date < '2026-07-01'\nWHERE s.sale_id IS NULL\n\nCom o período no ON, o LEFT JOIN só procura vendas de junho; quem não tem nenhuma fica com NULL e o WHERE o seleciona. Se o período fosse para o WHERE, as linhas com NULL seriam descartadas e o resultado ficaria vazio.",
          commonErrors: [
            { solution: 'SELECT se.name AS seller_name, st.name AS store_name FROM sellers se JOIN stores st ON st.store_id = se.store_id LEFT JOIN sales s ON s.seller_id = se.seller_id WHERE s.sale_id IS NULL', message: 'Sem o período no ON, a consulta procura vendedores que nunca venderam nada no semestre, e todos venderam. O filtro de junho precisa entrar na condição do LEFT JOIN.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O bônus de junho é pago só sobre vendas que não foram devolvidas. Para cada venda de junho de 2026 sem devolução, mostre sale_id, o nome do vendedor (seller_name) e o nome do produto (product_name).',
          expectedColumns: ['sale_id', 'seller_name', 'product_name'],
          solution: "SELECT s.sale_id, se.name AS seller_name, p.name AS product_name FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN products p ON p.product_id = s.product_id LEFT JOIN returns r ON r.sale_id = s.sale_id WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01' AND r.return_id IS NULL",
          skills: ['sql.anti-join', 'sql.multi-join'],
          hints: [
            'Três coisas se combinam: nomes vindos de duas tabelas, um filtro de período nas vendas e a ausência de devolução.',
            'Vendedor e produto sempre existem, então podem ser JOIN comum. Só a devolução é opcional e pede LEFT JOIN com teste de NULL.',
            "Junte sellers e products, faça LEFT JOIN returns r ON r.sale_id = s.sale_id e no WHERE filtre junho e r.return_id IS NULL.",
          ],
          explanation: "SELECT s.sale_id, se.name AS seller_name, p.name AS product_name\nFROM sales s\nJOIN sellers se  ON se.seller_id = s.seller_id\nJOIN products p  ON p.product_id = s.product_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nWHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01'\n  AND r.return_id IS NULL\n\nAqui o filtro de data pode ficar no WHERE porque é sobre a tabela da esquerda (sales), não sobre a tabela opcional. O teste usa r.return_id, a chave de returns, que só é NULL quando não houve devolução.",
          commonErrors: [
            { solution: "SELECT s.sale_id, se.name AS seller_name, p.name AS product_name FROM sales s JOIN sellers se ON se.seller_id = s.seller_id JOIN products p ON p.product_id = s.product_id JOIN returns r ON r.sale_id = s.sale_id WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01'", message: 'O INNER JOIN com returns traz justamente as vendas devolvidas, o oposto do pedido. Use LEFT JOIN e mantenha só as linhas com r.return_id IS NULL.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O conselho quer medir as compras locais: quando o cliente compra na loja da cidade onde mora. Para cada combinação de cliente e loja da mesma cidade, mostre o nome do cliente (customer_name), o nome da loja (store_name) e quantas compras ele fez ali (compras).',
          expectedColumns: ['customer_name', 'store_name', 'compras'],
          solution: 'SELECT c.name AS customer_name, st.name AS store_name, COUNT(*) AS compras FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN stores st ON st.store_id = s.store_id AND st.city = c.city GROUP BY c.name, st.name',
          skills: ['sql.multi-join', 'sql.join-condition', 'sql.group-by'],
          hints: [
            'Uma compra é local quando a cidade do cliente é igual à cidade da loja da venda. As duas cidades estão em tabelas diferentes.',
            'A condição de junção da loja pode ter duas partes: a chave da venda e uma comparação extra entre colunas de tabelas diferentes.',
            'JOIN stores st ON st.store_id = s.store_id AND st.city = c.city, depois agrupe por c.name e st.name.',
          ],
          explanation: 'SELECT c.name AS customer_name, st.name AS store_name, COUNT(*) AS compras\nFROM sales s\nJOIN customers c ON c.customer_id = s.customer_id\nJOIN stores st   ON st.store_id = s.store_id\n                AND st.city = c.city\nGROUP BY c.name, st.name\n\nA comparação de cidades poderia ir no WHERE com o mesmo resultado, porque os dois JOINs são INNER. Clientes sem cidade nunca entram: NULL não é igual a nenhuma cidade.',
          commonErrors: [
            { solution: 'SELECT c.name AS customer_name, st.name AS store_name, COUNT(*) AS compras FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN stores st ON st.store_id = s.store_id GROUP BY c.name, st.name', message: 'Sem comparar as cidades, a consulta conta as compras em qualquer loja, não só as locais. Exija também st.city = c.city.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'A tabela sellers tem 12 vendedores, exatamente 2 em cada uma das 6 lojas. Quantas linhas a consulta do contexto devolve?',
          context: { code: { language: 'sql', source: 'SELECT a.name, b.name\nFROM sellers a\nJOIN sellers b ON b.store_id = a.store_id;' } },
          answers: [24],
          skills: ['sql.self-join', 'sql.interpretation'],
          hints: [
            'Pense em uma loja só, com os vendedores X e Y. Quais pares (a, b) satisfazem a mesma loja?',
            'A condição não exclui o vendedor pareado consigo mesmo nem impede a ordem invertida.',
            'Cada loja gera 2 × 2 pares: (X, X), (X, Y), (Y, X) e (Y, Y). Multiplique pelo número de lojas.',
          ],
          explanation: 'Sem nenhuma comparação entre os ids, cada vendedor casa com todos os vendedores da sua loja, inclusive ele mesmo. Com 2 por loja, são 2 × 2 = 4 linhas por loja, e 6 lojas dão 24. Com a.seller_id < b.seller_id sobraria 1 par por loja, 6 linhas.',
          commonErrors: [
            { answer: 6, message: 'Seriam 6 linhas só com a.seller_id < b.seller_id. Sem essa condição, cada vendedor casa também consigo mesmo e os pares aparecem nas duas ordens.' },
            { answer: 12, message: 'Ainda faltam linhas: além do par consigo mesmo, cada par de colegas aparece nas duas ordens. São 4 linhas por loja.' },
          ],
        },
      ],
    },
    {
      title: 'Pontes Rachadas',
      briefing: 'Alguns relatórios do labirinto estão chegando ao conselho com pares repetidos, listas vazias, totais estranhos e clientes sumidos. Encontre a ponte rachada de cada consulta e conserte-a.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: 'O conselho pediu os pares de lojas da mesma região, cada par uma vez só, mas a consulta do contexto mostra cada par duas vezes, em ordem invertida. Corrija-a e mostre region, loja_a e loja_b, com loja_a sendo a de menor store_id.',
          context: { code: { language: 'sql', source: 'SELECT a.region, a.name AS loja_a, b.name AS loja_b\nFROM stores a\nJOIN stores b ON b.region = a.region\n             AND a.store_id <> b.store_id;' } },
          expectedColumns: ['region', 'loja_a', 'loja_b'],
          solution: 'SELECT a.region, a.name AS loja_a, b.name AS loja_b FROM stores a JOIN stores b ON b.region = a.region AND a.store_id < b.store_id',
          skills: ['sql.self-join', 'sql.debug'],
          hints: [
            'O <> já evita a loja pareada consigo mesma. O problema está nos pares (A, B) e (B, A).',
            'Dos dois sentidos de cada par, só um tem o id da esquerda menor que o da direita.',
            'Troque a.store_id <> b.store_id por a.store_id < b.store_id.',
          ],
          explanation: 'SELECT a.region, a.name AS loja_a, b.name AS loja_b\nFROM stores a\nJOIN stores b ON b.region = a.region\n             AND a.store_id < b.store_id\n\n<> aceita os dois sentidos de cada par. Com <, só o sentido em que o id da esquerda é menor sobrevive, e o enunciado ainda fica atendido: loja_a é a de menor id.',
          commonErrors: [
            { solution: 'SELECT a.region, a.name AS loja_a, b.name AS loja_b FROM stores a JOIN stores b ON b.region = a.region AND a.store_id <> b.store_id', message: 'Esta é a consulta original: com <>, o par aparece nas duas ordens. Use < para manter uma só.' },
            { solution: 'SELECT a.region, a.name AS loja_a, b.name AS loja_b FROM stores a JOIN stores b ON a.store_id < b.store_id', message: 'Com < o par aparece uma vez, mas sem a condição b.region = a.region o JOIN junta lojas de qualquer região. Mantenha a igualdade de região no ON.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O estoquista quer os produtos que não tiveram nenhuma venda em abril de 2026. A consulta do contexto devolve uma lista vazia. Corrija-a e mostre o nome desses produtos (product_name).',
          context: { code: { language: 'sql', source: "SELECT p.name AS product_name\nFROM products p\nLEFT JOIN sales s ON s.product_id = p.product_id\nWHERE s.sale_date >= '2026-04-01'\n  AND s.sale_date < '2026-05-01'\n  AND s.sale_id IS NULL;" } },
          expectedColumns: ['product_name'],
          solution: "SELECT p.name AS product_name FROM products p LEFT JOIN sales s ON s.product_id = p.product_id AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01' WHERE s.sale_id IS NULL",
          skills: ['sql.anti-join', 'sql.debug'],
          hints: [
            'Pense na linha de um produto sem venda em abril depois do LEFT JOIN: sale_date é NULL. O WHERE de datas deixa essa linha passar?',
            'Uma comparação com NULL nunca é verdadeira, então o filtro de datas no WHERE descarta justamente as linhas que você procura.',
            'Leve as duas condições de data para o ON do LEFT JOIN e deixe no WHERE só s.sale_id IS NULL.',
          ],
          explanation: "SELECT p.name AS product_name\nFROM products p\nLEFT JOIN sales s ON s.product_id = p.product_id\n                 AND s.sale_date >= '2026-04-01'\n                 AND s.sale_date < '2026-05-01'\nWHERE s.sale_id IS NULL\n\nNo WHERE, o filtro exige uma data de abril e o IS NULL exige que não haja venda: as duas coisas nunca valem juntas. No ON, o período define quais vendas contam como correspondência, e o WHERE fica só com quem não teve nenhuma.",
          commonErrors: [
            { solution: 'SELECT p.name AS product_name FROM products p LEFT JOIN sales s ON s.product_id = p.product_id WHERE s.sale_id IS NULL', message: 'Tirar as datas resolve a lista vazia, mas muda a pergunta: agora são os produtos que nunca venderam no semestre (nenhum). O período precisa ir para o ON.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O tesoureiro quer o faturamento das vendas para clientes de nível ouro em cada região. A consulta do contexto roda, mas os números não batem com o livro-caixa e uma região sumiu. Encontre o erro e mostre region e faturamento_ouro.',
          context: { code: { language: 'sql', source: "SELECT st.region, SUM(s.total) AS faturamento_ouro\nFROM sales s\nJOIN customers c ON c.customer_id = s.seller_id\nJOIN stores st   ON st.store_id = s.store_id\nWHERE c.tier = 'ouro'\nGROUP BY st.region;" } },
          expectedColumns: ['region', 'faturamento_ouro'],
          solution: "SELECT st.region, SUM(s.total) AS faturamento_ouro FROM sales s JOIN customers c ON c.customer_id = s.customer_id JOIN stores st ON st.store_id = s.store_id WHERE c.tier = 'ouro' GROUP BY st.region",
          skills: ['sql.join-condition', 'sql.debug', 'sql.multi-join'],
          hints: [
            'Confira cada condição ON: as duas colunas comparadas representam a mesma coisa?',
            'O cliente está sendo ligado a um id de outra entidade. A consulta roda porque os dois são números, mas o significado está errado.',
            'Troque c.customer_id = s.seller_id por c.customer_id = s.customer_id.',
          ],
          explanation: "SELECT st.region, SUM(s.total) AS faturamento_ouro\nFROM sales s\nJOIN customers c ON c.customer_id = s.customer_id\nJOIN stores st   ON st.store_id = s.store_id\nWHERE c.tier = 'ouro'\nGROUP BY st.region\n\nO banco não sabe o significado das colunas: ligar o cliente ao seller_id funciona porque os dois são inteiros, mas casa cada venda com o cliente que por acaso tem o mesmo número do vendedor. Ao revisar um JOIN, leia cada ON em voz alta: o id de quem com o id de quem.",
          commonErrors: [
            { solution: "SELECT st.region, SUM(s.total) AS faturamento_ouro FROM sales s JOIN customers c ON c.customer_id = s.seller_id JOIN stores st ON st.store_id = s.store_id WHERE c.tier = 'ouro' GROUP BY st.region", message: 'Esta é a consulta original: ela liga o cliente pelo seller_id da venda. A venda aponta para o comprador por s.customer_id.' },
          ],
        },
        {
          dataset: K,
          prompt: 'O setor de qualidade quer todos os 20 clientes com o número de devoluções de cada um, com 0 para quem nunca devolveu ou nunca comprou. A consulta do contexto mostra só quem teve devolução. Corrija-a e mostre o nome do cliente (customer_name) e devolucoes.',
          context: { code: { language: 'sql', source: 'SELECT c.name AS customer_name, COUNT(r.return_id) AS devolucoes\nFROM customers c\nLEFT JOIN sales s ON s.customer_id = c.customer_id\nJOIN returns r    ON r.sale_id = s.sale_id\nGROUP BY c.customer_id, c.name;' } },
          expectedColumns: ['customer_name', 'devolucoes'],
          solution: 'SELECT c.name AS customer_name, COUNT(r.return_id) AS devolucoes FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY c.customer_id, c.name',
          skills: ['sql.left-join', 'sql.multi-join', 'sql.debug'],
          hints: [
            'O primeiro JOIN já preserva todos os clientes. Olhe o que o segundo JOIN faz com as linhas que não têm devolução.',
            'Um INNER JOIN no fim da cadeia exige correspondência em returns e descarta o que o LEFT JOIN anterior havia preservado.',
            'Troque o JOIN returns por LEFT JOIN returns e continue contando COUNT(r.return_id), que ignora os NULL.',
          ],
          explanation: 'SELECT c.name AS customer_name, COUNT(r.return_id) AS devolucoes\nFROM customers c\nLEFT JOIN sales s   ON s.customer_id = c.customer_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nGROUP BY c.customer_id, c.name\n\nNuma cadeia que parte de customers, todo JOIN depois do primeiro LEFT precisa ser LEFT para não perder ninguém. COUNT(r.return_id) conta só as devoluções reais; COUNT(*) contaria as linhas de venda e daria 1 para quem nunca comprou.',
          commonErrors: [
            { solution: 'SELECT c.name AS customer_name, COUNT(*) AS devolucoes FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY c.customer_id, c.name', message: 'Os JOINs agora preservam todos, mas COUNT(*) conta linhas, ou seja, vendas. Conte COUNT(r.return_id), que ignora os NULL de quem não devolveu.' },
          ],
        },
        {
          dataset: G,
          prompt: 'O relatório de pedidos por cliente junta os dois arquivos de uma vez, e Brenna Vale aparece com 3 pedidos no Sul, mas ela tem só 1. Corrija a consulta do contexto para que cada contagem conte pedidos de verdade. Mostre customer_name, pedidos_norte e pedidos_sul de todos os clientes.',
          context: { code: { language: 'sql', source: 'SELECT c.name AS customer_name,\n       COUNT(n.order_id) AS pedidos_norte,\n       COUNT(s.order_id) AS pedidos_sul\nFROM customers c\nLEFT JOIN north_orders n ON n.customer_id = c.customer_id\nLEFT JOIN south_orders s ON s.client_code = c.legacy_code\nGROUP BY c.name;' } },
          expectedColumns: ['customer_name', 'pedidos_norte', 'pedidos_sul'],
          solution: 'SELECT c.name AS customer_name, COUNT(DISTINCT n.order_id) AS pedidos_norte, COUNT(DISTINCT s.order_id) AS pedidos_sul FROM customers c LEFT JOIN north_orders n ON n.customer_id = c.customer_id LEFT JOIN south_orders s ON s.client_code = c.legacy_code GROUP BY c.name',
          skills: ['sql.fan-out', 'sql.count-distinct', 'sql.debug'],
          hints: [
            'Brenna tem 3 pedidos no Norte e 1 no Sul. Quantas linhas os dois LEFT JOINs geram para ela antes do GROUP BY?',
            'Duas relações 1:N partindo do mesmo cliente se multiplicam: cada pedido do Norte é combinado com cada pedido do Sul.',
            'As linhas repetidas têm o mesmo order_id. Conte com COUNT(DISTINCT n.order_id) e COUNT(DISTINCT s.order_id).',
          ],
          explanation: 'SELECT c.name AS customer_name,\n       COUNT(DISTINCT n.order_id) AS pedidos_norte,\n       COUNT(DISTINCT s.order_id) AS pedidos_sul\nFROM customers c\nLEFT JOIN north_orders n ON n.customer_id = c.customer_id\nLEFT JOIN south_orders s ON s.client_code = c.legacy_code\nGROUP BY c.name\n\nPara Brenna, 3 pedidos do Norte × 1 do Sul geram 3 linhas, e o pedido do Sul se repete em todas. O DISTINCT conta cada pedido uma vez. Atenção: isso só salva contagens; somas de valores continuariam infladas e precisariam ser agregadas separadamente antes do JOIN.',
          commonErrors: [
            { solution: 'SELECT c.name AS customer_name, COUNT(n.order_id) AS pedidos_norte, COUNT(s.order_id) AS pedidos_sul FROM customers c LEFT JOIN north_orders n ON n.customer_id = c.customer_id LEFT JOIN south_orders s ON s.client_code = c.legacy_code GROUP BY c.name', message: 'Esta é a consulta original: os dois LEFT JOINs multiplicam as linhas de quem tem pedidos nos dois arquivos. Conte com DISTINCT.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Para listar as vendas que nunca foram devolvidas, um analista escreveu a consulta do contexto. Ela devolveu 112 vendas, mas o livro-caixa diz que são 109 (120 vendas, 11 devoluções). Qual é o diagnóstico?',
          context: { code: { language: 'sql', source: 'SELECT s.sale_id\nFROM sales s\nLEFT JOIN returns r ON r.sale_id = s.sale_id\nWHERE r.reason IS NULL;' } },
          options: [
            'reason também é NULL em devoluções reais sem motivo registrado; o teste precisa usar uma coluna que só é NULL quando não houve correspondência, como r.return_id',
            'O LEFT JOIN deveria ser INNER JOIN, porque um anti-join exige correspondência nas duas tabelas',
            'Há vendas com mais de uma devolução, e o LEFT JOIN as duplicou',
            'O WHERE deveria ser r.reason IS NOT NULL para excluir as devoluções',
          ],
          correct: 0,
          skills: ['sql.anti-join', 'sql.null-filter', 'sql.debug'],
          hints: [
            'A diferença é de 3 vendas. Existe alguma devolução que também deixaria reason vazio?',
            'Depois do LEFT JOIN, um NULL em r.reason pode significar duas coisas: não houve devolução, ou houve e o motivo não foi registrado.',
            'No teste do anti-join, use uma coluna de returns que nunca é NULL numa devolução real, como a chave.',
          ],
          explanation: 'Três devoluções têm reason NULL, então essas vendas devolvidas passam no filtro como se não tivessem devolução: 109 + 3 = 112. O teste do anti-join deve usar uma coluna que nunca é NULL numa linha real da tabela da direita, como r.return_id ou r.sale_id.',
          commonErrors: [
            { option: 2, message: 'Mais linhas que o esperado sugere duplicação, mas aqui cada venda tem no máximo uma devolução. O excesso vem das devoluções reais com reason NULL.' },
          ],
        },
      ],
    },
    {
      title: 'A Escolha da Travessia',
      briefing: 'Para cada pergunta existe mais de uma ponte possível, e nem todas levam ao mesmo lugar. Compare as abordagens, escolha a que responde ao que foi pedido e prove a escolha com dados.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'choice',
          prompt: 'O marketing quer os clientes que nunca compraram no Mercado de Eldoria (store_id 1), incluindo quem nunca comprou em lugar nenhum. Qual consulta responde a isso?',
          options: [
            'customers c LEFT JOIN sales s ON s.customer_id = c.customer_id AND s.store_id = 1 WHERE s.sale_id IS NULL',
            'customers c JOIN sales s ON s.customer_id = c.customer_id WHERE s.store_id <> 1',
            'customers c LEFT JOIN sales s ON s.customer_id = c.customer_id WHERE s.store_id = 1 AND s.sale_id IS NULL',
            'customers c LEFT JOIN sales s ON s.customer_id = c.customer_id WHERE s.store_id <> 1 OR s.sale_id IS NULL',
          ],
          correct: 0,
          skills: ['sql.anti-join', 'sql.left-join'],
          hints: [
            'A pergunta é sobre ausência. Desconfie de qualquer opção que liste clientes por terem comprado em outra loja.',
            'Num anti-join, a condição que define "o que conta como correspondência" vai no ON; o WHERE só testa a falta de correspondência.',
            'Pense num cliente que comprou na loja 1 e também na loja 3. Em quais opções ele apareceria indevidamente?',
          ],
          explanation: 'Com store_id = 1 no ON, o LEFT JOIN só procura compras na loja 1; quem não tem nenhuma fica com NULL e é selecionado, inclusive quem nunca comprou. A opção com <> lista quem comprou em outra loja, mesmo que também tenha comprado na 1. Colocar store_id = 1 no WHERE junto de IS NULL nunca é verdadeiro. A opção com OR também deixa passar clientes que compraram na loja 1 e em outra.',
          commonErrors: [
            { option: 1, message: 'Comprar em outra loja não prova que o cliente nunca comprou na loja 1: quem comprou nas duas aparece. E quem nunca comprou some, por causa do INNER JOIN.' },
          ],
        },
        {
          dataset: K,
          prompt: "Agora aplique a mesma ideia a uma pergunta de catálogo: quais produtos nunca foram vendidos em lojas da região 'Leste'? A região está em stores, não em sales. Mostre o nome desses produtos (product_name).",
          expectedColumns: ['product_name'],
          solution: "SELECT p.name AS product_name FROM products p LEFT JOIN sales s ON s.product_id = p.product_id LEFT JOIN stores st ON st.store_id = s.store_id AND st.region = 'Leste' GROUP BY p.name HAVING COUNT(st.store_id) = 0",
          skills: ['sql.anti-join', 'sql.multi-join', 'sql.having'],
          hints: [
            'A condição de ausência envolve duas tabelas além de products: a venda e a loja da venda. Um produto pode ter vendas em outras regiões e ainda assim nenhuma no Leste.',
            'Mantenha todos os produtos e vendas com LEFT JOIN, e coloque a região no ON do JOIN com stores. Depois verifique, por produto, se alguma loja do Leste foi encontrada.',
            "LEFT JOIN stores st ON st.store_id = s.store_id AND st.region = 'Leste', GROUP BY p.name e HAVING COUNT(st.store_id) = 0.",
          ],
          explanation: "SELECT p.name AS product_name\nFROM products p\nLEFT JOIN sales s   ON s.product_id = p.product_id\nLEFT JOIN stores st ON st.store_id = s.store_id\n                   AND st.region = 'Leste'\nGROUP BY p.name\nHAVING COUNT(st.store_id) = 0\n\nCom a região no ON, st só é preenchida nas vendas feitas no Leste. Agrupando por produto, COUNT(st.store_id) conta essas vendas e o HAVING fica com quem teve zero. Testar st.store_id IS NULL linha a linha não serve: o produto teria linhas NULL vindas das vendas em outras regiões.",
          commonErrors: [
            { solution: "SELECT p.name AS product_name FROM products p LEFT JOIN sales s ON s.product_id = p.product_id LEFT JOIN stores st ON st.store_id = s.store_id AND st.region = 'Leste' WHERE st.store_id IS NULL GROUP BY p.name", message: 'O teste linha a linha pega qualquer produto com ao menos uma venda fora do Leste. A pergunta é sobre o produto inteiro: agrupe e exija COUNT(st.store_id) = 0.' },
            { solution: "SELECT p.name AS product_name FROM products p JOIN sales s ON s.product_id = p.product_id JOIN stores st ON st.store_id = s.store_id WHERE st.region = 'Leste' GROUP BY p.name", message: 'Isto lista os produtos que foram vendidos no Leste, o contrário do pedido. Para achar a ausência é preciso preservar os produtos sem venda lá com LEFT JOIN.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Para planejar entregas, o carteiro quer saber, para cada cliente, quantos outros clientes moram na mesma cidade. Mostre o name de todos os 20 clientes e a quantidade de vizinhos (vizinhos), com 0 para quem não tem cidade registrada.',
          expectedColumns: ['name', 'vizinhos'],
          solution: 'SELECT a.name, COUNT(b.customer_id) AS vizinhos FROM customers a LEFT JOIN customers b ON b.city = a.city AND b.customer_id <> a.customer_id GROUP BY a.customer_id, a.name',
          skills: ['sql.self-join', 'sql.left-join', 'sql.null-logic'],
          hints: [
            'É um auto-join em customers, mas todos os clientes devem aparecer, inclusive os que não encontram ninguém.',
            'Use LEFT JOIN da tabela com ela mesma e exclua o próprio cliente na condição. Depois conte só os vizinhos encontrados.',
            'customers a LEFT JOIN customers b ON b.city = a.city AND b.customer_id <> a.customer_id, GROUP BY a.customer_id, a.name e COUNT(b.customer_id).',
          ],
          explanation: 'SELECT a.name, COUNT(b.customer_id) AS vizinhos\nFROM customers a\nLEFT JOIN customers b ON b.city = a.city\n                     AND b.customer_id <> a.customer_id\nGROUP BY a.customer_id, a.name\n\nAqui o <> é o certo, e não o <: cada cliente precisa contar todos os vizinhos, não só os de id maior. Os clientes sem cidade não casam com ninguém (NULL = NULL não é verdadeiro), e o LEFT JOIN os mantém com contagem 0.',
          commonErrors: [
            { solution: 'SELECT a.name, COUNT(b.customer_id) AS vizinhos FROM customers a LEFT JOIN customers b ON b.city = a.city AND b.customer_id < a.customer_id GROUP BY a.customer_id, a.name', message: 'Com < cada cliente só conta os vizinhos de id menor, e o primeiro de cada cidade fica com 0. Para contar todos os outros, use <>.' },
            { solution: 'SELECT a.name, COUNT(b.customer_id) AS vizinhos FROM customers a LEFT JOIN customers b ON b.city = a.city GROUP BY a.customer_id, a.name', message: 'Sem excluir o próprio cliente, ele conta como vizinho de si mesmo e todos ficam com 1 a mais.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Para listar os produtos que nunca foram vendidos, a consulta começa com products p LEFT JOIN sales s ON s.product_id = p.product_id. Qual WHERE completa o anti-join corretamente?',
          options: [
            'WHERE s.product_id IS NULL',
            'WHERE p.product_id IS NULL',
            'WHERE s.total = 0',
            'WHERE s.product_id <> p.product_id',
          ],
          correct: 0,
          skills: ['sql.anti-join', 'sql.null-filter'],
          hints: [
            'Depois do LEFT JOIN, de qual tabela vêm as colunas que ficam NULL quando o produto não tem venda?',
            'As colunas de products estão sempre preenchidas. As de sales só são NULL quando não houve correspondência.',
            'Teste uma coluna da tabela da direita que nunca é NULL numa venda real, como a própria chave de junção.',
          ],
          explanation: 'Num produto sem venda, todas as colunas de sales viram NULL; num produto com venda, s.product_id é sempre preenchido. Por isso s.product_id IS NULL (ou s.sale_id IS NULL) marca a ausência. p.product_id nunca é NULL, uma venda não tem total 0, e a comparação <> com NULL nunca é verdadeira.',
          commonErrors: [
            { option: 1, message: 'p.product_id vem da tabela da esquerda, que o LEFT JOIN preserva inteira: nunca é NULL. O NULL aparece nas colunas da tabela da direita, sales.' },
          ],
        },
        {
          dataset: K,
          prompt: 'Sem funções de ranking, o catálogo quer a posição de preço de cada produto dentro da categoria: quantos produtos da mesma categoria são mais caros que ele. Mostre name, category e essa contagem (mais_caros), com 0 para o mais caro de cada categoria.',
          expectedColumns: ['name', 'category', 'mais_caros'],
          solution: 'SELECT a.name, a.category, COUNT(b.product_id) AS mais_caros FROM products a LEFT JOIN products b ON b.category = a.category AND b.unit_price > a.unit_price GROUP BY a.product_id, a.name, a.category',
          skills: ['sql.self-join', 'sql.join-condition', 'sql.left-join'],
          hints: [
            'Compare cada produto com os outros da mesma tabela: é um auto-join em products.',
            'A condição tem uma igualdade (mesma categoria) e uma desigualdade de preço. O mais caro não encontra ninguém, então o JOIN precisa preservá-lo.',
            'products a LEFT JOIN products b ON b.category = a.category AND b.unit_price > a.unit_price, contando COUNT(b.product_id) por produto.',
          ],
          explanation: 'SELECT a.name, a.category, COUNT(b.product_id) AS mais_caros\nFROM products a\nLEFT JOIN products b ON b.category = a.category\n                    AND b.unit_price > a.unit_price\nGROUP BY a.product_id, a.name, a.category\n\nPara cada produto a, o JOIN traz os produtos b da mesma categoria com preço maior, e a contagem é a posição dele (0 = o mais caro). Com INNER JOIN o mais caro de cada categoria sumiria, por não ter nenhum b.',
          commonErrors: [
            { solution: 'SELECT a.name, a.category, COUNT(b.product_id) AS mais_caros FROM products a JOIN products b ON b.category = a.category AND b.unit_price > a.unit_price GROUP BY a.product_id, a.name, a.category', message: 'Com INNER JOIN, o produto mais caro de cada categoria não encontra ninguém e desaparece. Use LEFT JOIN para mantê-lo com 0.' },
            { solution: 'SELECT a.name, a.category, COUNT(b.product_id) AS mais_caros FROM products a LEFT JOIN products b ON b.unit_price > a.unit_price GROUP BY a.product_id, a.name, a.category', message: 'Sem a.category = b.category, a contagem compara com o catálogo inteiro. A posição pedida é dentro da categoria.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'O reino tem 20 clientes (3 nunca compraram), 120 vendas e 11 devoluções, e cada venda tem no máximo uma devolução. Quantas linhas a consulta do contexto devolve?',
          context: { code: { language: 'sql', source: 'SELECT c.customer_id, s.sale_id, r.return_id\nFROM customers c\nLEFT JOIN sales s   ON s.customer_id = c.customer_id\nLEFT JOIN returns r ON r.sale_id = s.sale_id;' } },
          answers: [123],
          skills: ['sql.left-join', 'sql.multi-join', 'sql.interpretation'],
          hints: [
            'Resolva um JOIN de cada vez e conte as linhas depois de cada etapa.',
            'Clientes com compras viram uma linha por venda. Clientes sem compra continuam com uma linha só, preenchida com NULL.',
            'Como cada venda tem no máximo uma devolução, o segundo LEFT JOIN não multiplica nem remove linhas. Some as vendas e os clientes sem compra.',
          ],
          explanation: 'O primeiro LEFT JOIN gera uma linha por venda para os 17 compradores (120 linhas) e mantém os 3 clientes sem compra com uma linha cada: 123. O segundo LEFT JOIN casa cada venda com no máximo uma devolução, então não muda a contagem. Prever o número de linhas é um jeito rápido de validar uma cadeia de JOINs.',
          commonErrors: [
            { answer: 120, message: 'Faltam os 3 clientes sem compra: o LEFT JOIN os mantém, cada um em uma linha com NULL nas colunas de vendas.' },
            { answer: 11, message: 'Só seriam 11 linhas com INNER JOIN em returns. Os LEFT JOINs preservam todas as vendas e todos os clientes.' },
          ],
        },
      ],
    },
    {
      title: 'O Grande Mapa dos Arquivos',
      briefing: 'O Guardião da ponte devolveu ao conselho os Arquivos Partidos: regiões, cidades, clientes e os pedidos separados do Norte e do Sul. Monte o mapa completo, etapa por etapa, sem perder cidades, sem inflar contagens e sem esquecer os pedidos órfãos.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: G,
          prompt: 'Primeiro, o tamanho de cada região. Para cada uma das 3 regiões, mostre region_name, quantos clientes moram nela (clientes) e quantos pedidos esses clientes fizeram no Arquivo do Norte (pedidos_norte), com 0 quando não houver nenhum.',
          expectedColumns: ['region_name', 'clientes', 'pedidos_norte'],
          solution: 'SELECT r.name AS region_name, COUNT(DISTINCT c.customer_id) AS clientes, COUNT(n.order_id) AS pedidos_norte FROM regions r LEFT JOIN cities ci ON ci.region_id = r.region_id LEFT JOIN customers c ON c.city_id = ci.city_id LEFT JOIN north_orders n ON n.customer_id = c.customer_id GROUP BY r.name',
          skills: ['sql.multi-join', 'sql.left-join', 'sql.count-distinct'],
          hints: [
            'Comece pela tabela que precisa aparecer inteira (regions) e desça a cadeia: cidades, clientes, pedidos.',
            'Uma região sem pedidos no Norte só sobrevive se o JOIN com north_orders for LEFT. E depois desse JOIN há uma linha por pedido, não por cliente.',
            'Encadeie LEFT JOINs a partir de regions, conte COUNT(DISTINCT c.customer_id) e COUNT(n.order_id), agrupando por r.name.',
          ],
          explanation: 'SELECT r.name AS region_name,\n       COUNT(DISTINCT c.customer_id) AS clientes,\n       COUNT(n.order_id) AS pedidos_norte\nFROM regions r\nLEFT JOIN cities ci       ON ci.region_id = r.region_id\nLEFT JOIN customers c     ON c.city_id = ci.city_id\nLEFT JOIN north_orders n  ON n.customer_id = c.customer_id\nGROUP BY r.name\n\nO Sul Ardente não tem pedidos no Norte e só aparece graças ao LEFT JOIN. Os clientes precisam de DISTINCT porque cada pedido repete o cliente; os pedidos não, porque cada linha tem no máximo um pedido.',
          commonErrors: [
            { solution: 'SELECT r.name AS region_name, COUNT(DISTINCT c.customer_id) AS clientes, COUNT(n.order_id) AS pedidos_norte FROM regions r JOIN cities ci ON ci.region_id = r.region_id JOIN customers c ON c.city_id = ci.city_id JOIN north_orders n ON n.customer_id = c.customer_id GROUP BY r.name', message: 'Com INNER JOIN em north_orders, a região sem pedidos no Norte desaparece e os clientes sem pedido deixam de ser contados. Use LEFT JOIN na cadeia.' },
            { solution: 'SELECT r.name AS region_name, COUNT(c.customer_id) AS clientes, COUNT(n.order_id) AS pedidos_norte FROM regions r LEFT JOIN cities ci ON ci.region_id = r.region_id LEFT JOIN customers c ON c.city_id = ci.city_id LEFT JOIN north_orders n ON n.customer_id = c.customer_id GROUP BY r.name', message: 'Depois do JOIN com os pedidos, cada cliente se repete uma vez por pedido. Para contar clientes, use COUNT(DISTINCT c.customer_id).' },
          ],
        },
        {
          dataset: G,
          prompt: 'Agora os pedidos órfãos: pedidos do Arquivo do Sul cujo código de cliente não existe no cadastro. Para cada código órfão, mostre client_code, quantos pedidos ele tem (pedidos) e o valor total desses pedidos (valor).',
          expectedColumns: ['client_code', 'pedidos', 'valor'],
          solution: 'SELECT s.client_code, COUNT(*) AS pedidos, SUM(s.amount) AS valor FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code WHERE c.customer_id IS NULL GROUP BY s.client_code',
          skills: ['sql.anti-join', 'sql.join-condition', 'sql.group-by'],
          hints: [
            'Desta vez a tabela que precisa aparecer inteira é a de pedidos. Você procura pedidos sem cliente, e não clientes sem pedido.',
            'Faça o anti-join a partir de south_orders pelo código antigo e, só depois de filtrar os órfãos, agrupe.',
            'south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code WHERE c.customer_id IS NULL GROUP BY s.client_code.',
          ],
          explanation: 'SELECT s.client_code, COUNT(*) AS pedidos, SUM(s.amount) AS valor\nFROM south_orders s\nLEFT JOIN customers c ON c.legacy_code = s.client_code\nWHERE c.customer_id IS NULL\nGROUP BY s.client_code\n\nA direção do LEFT JOIN define a pergunta: partindo dos pedidos, o NULL em customers marca o pedido sem cliente. O WHERE roda antes do GROUP BY, então só os órfãos são agrupados.',
          commonErrors: [
            { solution: 'SELECT s.client_code, COUNT(*) AS pedidos, SUM(s.amount) AS valor FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code GROUP BY s.client_code', message: 'O INNER JOIN fica só com os pedidos que encontraram cliente, o oposto dos órfãos. Use LEFT JOIN e filtre c.customer_id IS NULL.' },
          ],
        },
        {
          dataset: G,
          prompt: 'Quais clientes compraram nos dois arquivos, no Norte e no Sul? Mostre o nome do cliente (customer_name) e a região onde ele mora (region_name), uma linha por cliente.',
          expectedColumns: ['customer_name', 'region_name'],
          solution: 'SELECT DISTINCT c.name AS customer_name, r.name AS region_name FROM customers c JOIN north_orders n ON n.customer_id = c.customer_id JOIN south_orders s ON s.client_code = c.legacy_code JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id',
          skills: ['sql.multi-join', 'sql.inner-join', 'sql.fan-out'],
          hints: [
            'Estar nos dois arquivos significa ter correspondência nas duas tabelas de pedidos. Que tipo de JOIN exige correspondência?',
            'Dois INNER JOINs com as tabelas de pedidos deixam só quem aparece nas duas. Mas um cliente com vários pedidos vira várias linhas.',
            'Junte customers com north_orders (por customer_id) e south_orders (por legacy_code), depois cities e regions, e use SELECT DISTINCT.',
          ],
          explanation: 'SELECT DISTINCT c.name AS customer_name, r.name AS region_name\nFROM customers c\nJOIN north_orders n ON n.customer_id = c.customer_id\nJOIN south_orders s ON s.client_code = c.legacy_code\nJOIN cities ci      ON ci.city_id = c.city_id\nJOIN regions r      ON r.region_id = ci.region_id\n\nCada INNER JOIN funciona como um filtro de existência, então só sobra quem tem pedido nos dois arquivos. O DISTINCT desfaz a multiplicação: Brenna tem 3 pedidos no Norte e 1 no Sul, e geraria 3 linhas iguais. GROUP BY c.name, r.name chegaria ao mesmo resultado.',
          commonErrors: [
            { solution: 'SELECT c.name AS customer_name, r.name AS region_name FROM customers c JOIN north_orders n ON n.customer_id = c.customer_id JOIN south_orders s ON s.client_code = c.legacy_code JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id', message: 'Os clientes certos aparecem, mas repetidos: cada combinação de pedido do Norte com pedido do Sul vira uma linha. Use DISTINCT para ter uma linha por cliente.' },
          ],
        },
        {
          dataset: G,
          prompt: 'O Arquivo do Norte quer reconquistar quem nunca comprou com ele. Liste os clientes sem nenhum pedido em north_orders: mostre o nome (customer_name), a cidade (city_name) e a região (region_name).',
          expectedColumns: ['customer_name', 'city_name', 'region_name'],
          solution: 'SELECT c.name AS customer_name, ci.name AS city_name, r.name AS region_name FROM customers c JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id LEFT JOIN north_orders n ON n.customer_id = c.customer_id WHERE n.order_id IS NULL',
          skills: ['sql.anti-join', 'sql.multi-join'],
          hints: [
            'Cidade e região sempre existem para um cliente; só os pedidos do Norte podem faltar.',
            'Combine JOINs comuns para os atributos do cliente com um único LEFT JOIN para a tabela cuja ausência você procura.',
            'Depois de juntar cities e regions, faça LEFT JOIN north_orders n ON n.customer_id = c.customer_id e filtre n.order_id IS NULL.',
          ],
          explanation: 'SELECT c.name AS customer_name, ci.name AS city_name, r.name AS region_name\nFROM customers c\nJOIN cities ci  ON ci.city_id = c.city_id\nJOIN regions r  ON r.region_id = ci.region_id\nLEFT JOIN north_orders n ON n.customer_id = c.customer_id\nWHERE n.order_id IS NULL\n\nINNER e LEFT convivem na mesma consulta: os INNER trazem atributos obrigatórios, e o LEFT com IS NULL faz o anti-join. Todos os clientes encontrados moram no Sul Ardente, uma pista para o Norte planejar a campanha.',
          commonErrors: [
            { solution: 'SELECT c.name AS customer_name, ci.name AS city_name, r.name AS region_name FROM customers c JOIN cities ci ON ci.city_id = c.city_id JOIN regions r ON r.region_id = ci.region_id LEFT JOIN north_orders n ON n.customer_id = c.customer_id WHERE n.order_id IS NOT NULL', message: 'IS NOT NULL mantém quem tem pedidos no Norte (e repetido por pedido). O anti-join procura a ausência: n.order_id IS NULL.' },
          ],
        },
        {
          dataset: G,
          prompt: 'Para o mapa final, o conselho quer o gasto no Arquivo do Norte por cidade, incluindo as cidades cujos clientes nunca compraram lá (com o valor vazio, NULL). Mostre city_name, region_name e gasto_norte das 5 cidades.',
          expectedColumns: ['city_name', 'region_name', 'gasto_norte'],
          solution: 'SELECT ci.name AS city_name, r.name AS region_name, SUM(n.amount) AS gasto_norte FROM cities ci JOIN regions r ON r.region_id = ci.region_id LEFT JOIN customers c ON c.city_id = ci.city_id LEFT JOIN north_orders n ON n.customer_id = c.customer_id GROUP BY ci.name, r.name',
          skills: ['sql.multi-join', 'sql.left-join', 'sql.group-by'],
          hints: [
            'O resultado tem uma linha por cidade. A região é obrigatória, mas clientes e pedidos do Norte podem faltar.',
            'Parta de cities, junte regions com JOIN comum e use LEFT JOIN para customers e north_orders. SUM de nenhum valor resulta em NULL.',
            'cities ci JOIN regions r ... LEFT JOIN customers c ON c.city_id = ci.city_id LEFT JOIN north_orders n ON n.customer_id = c.customer_id, SUM(n.amount) agrupado por cidade e região.',
          ],
          explanation: 'SELECT ci.name AS city_name, r.name AS region_name, SUM(n.amount) AS gasto_norte\nFROM cities ci\nJOIN regions r           ON r.region_id = ci.region_id\nLEFT JOIN customers c    ON c.city_id = ci.city_id\nLEFT JOIN north_orders n ON n.customer_id = c.customer_id\nGROUP BY ci.name, r.name\n\nValdris e Ashford aparecem com NULL: seus clientes existem, mas nenhum comprou no Norte, e SUM sem nenhum valor devolve NULL. Um JOIN comum com north_orders faria essas duas cidades sumirem do mapa.',
          commonErrors: [
            { solution: 'SELECT ci.name AS city_name, r.name AS region_name, SUM(n.amount) AS gasto_norte FROM cities ci JOIN regions r ON r.region_id = ci.region_id JOIN customers c ON c.city_id = ci.city_id JOIN north_orders n ON n.customer_id = c.customer_id GROUP BY ci.name, r.name', message: 'Com INNER JOIN nos pedidos, Valdris e Ashford somem do mapa. O conselho quer as 5 cidades: use LEFT JOIN para clientes e pedidos.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Para fechar o relatório, o tesoureiro comparou dois números do Arquivo do Sul. Qual conclusão os dados sustentam?',
          context: { table: { caption: 'Conferência do Arquivo do Sul', columns: ['medida', 'valor'], rows: [['Soma de amount em south_orders (16 pedidos)', '2475.10'], ['Soma do faturamento por região após o JOIN com customers por legacy_code', '1877.20']] } },
          options: [
            'A diferença de 597.90 é o valor dos pedidos cujo client_code não existe no cadastro: o INNER JOIN os descartou ao agrupar por região',
            'O JOIN multiplicou linhas e o número correto é o menor, 1877.20',
            'A diferença vem de clientes que compraram nos dois arquivos e foram contados no Norte',
            'Os dois números deveriam ser iguais, então a consulta por região está errada e deve ser descartada',
          ],
          correct: 0,
          skills: ['sql.anti-join', 'sql.interpretation', 'sql.validation'],
          hints: [
            'O número depois do JOIN é menor que o total da tabela. Multiplicação de linhas aumentaria o valor, não diminuiria.',
            'Um INNER JOIN remove as linhas sem correspondência. Que pedidos do Sul não encontram cliente?',
            'Some o valor dos pedidos órfãos encontrados no anti-join e compare com a diferença entre os dois números.',
          ],
          explanation: 'Os pedidos órfãos (S-150, S-177 e S-199) somam 128.00 + 59.90 + 410.00 = 597.90, exatamente a diferença. O INNER JOIN por legacy_code descartou esses pedidos, como o relatório por região pedia. Os dois números estão corretos para perguntas diferentes, e a diferença deve ser reportada como valor sem cliente identificado.',
          commonErrors: [
            { option: 1, message: 'Fan-out faria o total depois do JOIN ser maior, não menor. Aqui linhas foram removidas: os pedidos sem cliente no cadastro.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: 'Num auto-join para listar pares de colegas da mesma loja uma única vez, qual condição completa a.store_id = b.store_id?', options: ['AND a.seller_id < b.seller_id', 'AND a.seller_id <> b.seller_id', 'AND a.seller_id = b.seller_id', 'Nenhuma, a igualdade de loja basta'], correct: 0, skill: 'Auto-join', explanation: 'O < elimina o par consigo mesmo e o par espelhado. Com <> cada par aparece duas vezes; sem nada, aparece também o vendedor com ele mesmo.' },
    { prompt: 'Para que serve usar aliases diferentes (como a e b) num auto-join?', options: ['Para tratar a mesma tabela como duas fontes com papéis diferentes', 'Para deixar a consulta mais rápida', 'Para evitar o GROUP BY', 'Para criar uma cópia física da tabela'], correct: 0, skill: 'Auto-join', explanation: 'Sem aliases, o banco não sabe de qual "cópia" vem cada coluna. Os aliases dão um papel a cada lado (novato e mentor, cliente A e cliente B).' },
    { prompt: "Num anti-join, onde deve ficar a condição de período sobre a tabela da direita (por exemplo, vendas de junho)?", options: ['No ON do LEFT JOIN', 'No WHERE, junto do IS NULL', 'No HAVING', 'No ORDER BY'], correct: 0, skill: 'Anti-join', explanation: 'No ON, o período define o que conta como correspondência. No WHERE, ele descarta as linhas com NULL, que são justamente as que o anti-join procura.' },
    { prompt: 'customers c LEFT JOIN sales s ... JOIN products p ON p.product_id = s.product_id. O que acontece com os clientes sem compra?', options: ['Somem, porque o INNER JOIN seguinte não encontra produto para s.product_id NULL', 'Aparecem com NULL nas colunas de produto', 'Aparecem duplicados', 'A consulta dá erro de sintaxe'], correct: 0, skill: 'Ordem dos JOINs', explanation: 'Um INNER JOIN depois de um LEFT JOIN descarta as linhas sem correspondência que o LEFT preservou. Os JOINs seguintes também precisam ser LEFT.' },
    { prompt: 'Depois de products p LEFT JOIN sales s, qual coluna é a mais segura para testar o anti-join com IS NULL?', options: ['s.product_id, a chave da junção na tabela da direita', 'p.product_id', 'p.name', 'Qualquer coluna de products'], correct: 0, skill: 'Anti-join', explanation: 'As colunas da tabela da esquerda nunca são NULL depois do LEFT JOIN. Teste uma coluna da direita que nunca é NULL numa linha real, como a chave.' },
    { prompt: 'Um cliente tem 3 pedidos no Norte e 2 no Sul. Quantas linhas ele gera em customers LEFT JOIN north_orders LEFT JOIN south_orders?', options: ['6', '5', '3', '1'], correct: 0, skill: 'Fan-out', explanation: 'Cada pedido do Norte é combinado com cada pedido do Sul: 3 × 2 = 6 linhas. Somas feitas nesse resultado ficam infladas.' },
    { prompt: 'Para contar os pedidos do Norte de cada cliente numa consulta que também junta os pedidos do Sul, qual expressão evita a contagem inflada?', options: ['COUNT(DISTINCT n.order_id)', 'COUNT(n.order_id)', 'COUNT(*)', 'SUM(n.amount)'], correct: 0, skill: 'Fan-out', explanation: 'As linhas repetidas pelo fan-out trazem o mesmo order_id, que o DISTINCT conta uma vez. Para somas de valores isso não basta: agregue cada tabela separadamente.' },
    { prompt: 'Qual é a diferença entre JOIN stores st ON st.store_id = s.store_id AND st.city = c.city e colocar st.city = c.city no WHERE, quando todos os JOINs são INNER?', options: ['Nenhuma no resultado: com INNER JOIN, condição no ON ou no WHERE filtra igual', 'O ON é ignorado quando há duas condições', 'No WHERE a consulta dá erro', 'No ON, os clientes sem cidade são preservados'], correct: 0, skill: 'Condição de junção', explanation: 'Com INNER JOIN as duas posições são equivalentes. A diferença só aparece no LEFT JOIN, em que a condição no ON não remove linhas da esquerda.' },
    { prompt: 'No auto-join customers a JOIN customers b ON b.city = a.city, o que acontece com os clientes sem cidade (NULL)?', options: ['Não formam par com ninguém, nem entre si, porque NULL = NULL não é verdadeiro', 'Formam pares entre si', 'Formam pares com todos os clientes', 'Causam erro'], correct: 0, skill: 'NULL em junções', explanation: 'Qualquer comparação com NULL resulta em desconhecido, que o JOIN trata como falso. Para mantê-los no resultado, seria preciso um LEFT JOIN.' },
    { prompt: 'O total de uma tabela de pedidos é maior que a soma por região obtida com INNER JOIN no cadastro. A explicação mais provável é:', options: ['Há pedidos sem cliente correspondente, descartados pelo INNER JOIN', 'O JOIN multiplicou as linhas', 'O GROUP BY perdeu casas decimais', 'O SUM ignora valores positivos'], correct: 0, skill: 'Validação de JOINs', explanation: 'Um INNER JOIN só remove linhas; se o total caiu, existem chaves sem correspondência. Um anti-join mostra quais são e quanto valem.' },
  ],
  boss: {
    id: 'sql-multi-join-boss',
    name: 'A Tecelã de Pontes',
    epithet: 'Senhora do Labirinto',
    theme: 'Várias tabelas / auto-join / anti-join',
    artKey: 'serpent:sql:ABC',
    dataset: K,
    difficulty: 'medium',
    xpReward: 255,
    coinReward: 100,
    description: 'Uma serpente feita de cordas e tábuas que se enrola em cada corredor do labirinto. Ela muda as pontes de lugar e espera alguém atravessar errado.',
    lore: 'A Tecelã de Pontes ergueu o labirinto para guardar os laços do reino: quem trabalha com quem, quem comprou onde e quem nunca apareceu. Ela não teme quem conhece uma ponte só; teme quem sabe quais pontes ligam e quais apagam.',
    problem: `A Tecelã exige cinco travessias pelo labirinto.

• Por vendedor (seller_id): o nome do colega que trabalha na mesma loja.
• Os seller_id dos vendedores que não fizeram nenhuma venda em junho de 2026 (uma coluna).
• Por devolução (return_id): o nível (tier) do cliente que fez a compra devolvida.
• Por loja (store_id): quantos clientes diferentes que moram na cidade da loja compraram nela.
• Os customer_id dos clientes que nunca tiveram uma devolução, incluindo os que nunca compraram (uma coluna).`,
    objectives: [
      { id: 'sql-multi-join-boss-colleague', label: 'Colegas de balcão', description: 'Nome do outro vendedor da mesma loja, por seller_id.', damage: 20, mode: 'column', keyColumns: ['seller_id'], skill: 'Auto-join', recoveryStage: 'sql-multi-join', solution: 'SELECT a.seller_id, b.name AS v FROM sellers a JOIN sellers b ON b.store_id = a.store_id AND b.seller_id <> a.seller_id', solutionColumn: 'v' },
      { id: 'sql-multi-join-boss-june', label: 'Ausentes de junho', description: 'seller_id dos vendedores sem venda em junho/2026.', damage: 20, mode: 'resultset', skill: 'Anti-join com condição no ON', recoveryStage: 'sql-multi-join', solution: "SELECT se.seller_id FROM sellers se LEFT JOIN sales s ON s.seller_id = se.seller_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01' WHERE s.sale_id IS NULL" },
      { id: 'sql-multi-join-boss-tier', label: 'Perfil das devoluções', description: 'Nível do cliente, por return_id.', damage: 20, mode: 'column', keyColumns: ['return_id'], skill: 'JOIN em cadeia', recoveryStage: 'sql-multi-join', solution: 'SELECT r.return_id, c.tier AS v FROM returns r JOIN sales s ON s.sale_id = r.sale_id JOIN customers c ON c.customer_id = s.customer_id', solutionColumn: 'v' },
      { id: 'sql-multi-join-boss-local', label: 'Clientes da casa', description: 'Clientes distintos da cidade da loja que compraram nela, por store_id.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'Condição de junção composta', recoveryStage: 'sql-multi-join', solution: 'SELECT st.store_id, COUNT(DISTINCT c.customer_id) AS v FROM sales s JOIN stores st ON st.store_id = s.store_id JOIN customers c ON c.customer_id = s.customer_id AND c.city = st.city GROUP BY st.store_id', solutionColumn: 'v' },
      { id: 'sql-multi-join-boss-clean', label: 'Fichas limpas', description: 'customer_id dos clientes sem nenhuma devolução.', damage: 20, mode: 'resultset', skill: 'Anti-join em várias tabelas', recoveryStage: 'sql-multi-join', solution: 'SELECT c.customer_id FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY c.customer_id HAVING COUNT(r.return_id) = 0' },
    ],
    hints: [
      { title: 'Dois papéis, uma tabela', cost: 10, body: 'Para achar o colega, use sellers duas vezes com aliases diferentes e exclua o próprio vendedor na condição.' },
      { title: 'O lugar do filtro', cost: 20, body: 'Num anti-join, o período de junho vai no ON do LEFT JOIN. No WHERE fica só o teste de NULL na chave da tabela da direita.' },
      { title: 'Ausência em várias tabelas', cost: 30, body: 'Quando a ausência atravessa mais de uma tabela (cliente, vendas, devoluções), mantenha tudo com LEFT JOIN, agrupe por cliente e exija COUNT(r.return_id) = 0.' },
      { title: 'Solução parcial', cost: 60, body: "SELECT se.seller_id\nFROM sellers se\nLEFT JOIN sales s ON s.seller_id = se.seller_id\n                 AND s.sale_date >= '2026-06-01'\n                 AND s.sale_date < '2026-07-01'\nWHERE s.sale_id IS NULL;\n\nPara os clientes da casa, a junção com customers tem duas condições: a chave e c.city = st.city." },
    ],
  },
}

export default stage
