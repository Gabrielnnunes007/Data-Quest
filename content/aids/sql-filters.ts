import type { AidMap } from '../types.ts'

export default {
  'sql-filters-m1-e1': {
    skills: ['sql.where', 'sql.logic'],
    hints: [
      'Duas condições precisam valer ao mesmo tempo: uma sobre a categoria e outra sobre o preço.',
      'O WHERE filtra as linhas, e o AND exige que as duas condições sejam verdadeiras na mesma linha.',
      "Compare category com o texto 'Poções' (entre aspas simples) e use unit_price < 50, unindo as duas com AND.",
    ],
    explanation: "SELECT name, unit_price FROM products WHERE category = 'Poções' AND unit_price < 50\n\nO WHERE mantém só as linhas em que as duas condições são verdadeiras. Textos são comparados entre aspas simples, com acentos e maiúsculas exatamente como estão na tabela.",
    commonErrors: [
      { solution: "SELECT name, unit_price FROM products WHERE category = 'Poções' OR unit_price < 50", message: 'Com OR basta uma condição ser verdadeira, então entram poções caras e produtos baratos de outras categorias. Use AND.' },
      { solution: "SELECT name, unit_price FROM products WHERE category = 'Poções'", message: 'Falta o limite de preço: o alquimista só aceita poções abaixo de 50.' },
    ],
  },
  'sql-filters-m1-e2': {
    skills: ['sql.in-between', 'sql.logic'],
    hints: [
      'O filtro tem duas partes: um conjunto de categorias aceitas e uma faixa de preço com os dois limites incluídos.',
      'IN testa se o valor está numa lista, e BETWEEN a AND b testa uma faixa incluindo as pontas.',
      "Combine category IN ('Armas', 'Armaduras') com unit_price BETWEEN 90 AND 150 usando AND.",
    ],
    explanation: "SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras') AND unit_price BETWEEN 90 AND 150\n\nIN substitui uma sequência de OR sobre a mesma coluna, e BETWEEN inclui os dois limites. O AND entre eles exige as duas condições.",
    commonErrors: [
      { solution: "SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras')", message: 'Faltou a faixa de preço: só entram os itens entre 90 e 150, inclusive.' },
    ],
  },
  'sql-filters-m1-e3': {
    skills: ['sql.in-between', 'sql.logic'],
    hints: [
      'Agora as categorias aceitas são duas, e o teto de preço vale para ambas.',
      'Use IN para a lista de categorias e uma comparação simples para o preço, ligadas por AND.',
      "A forma é WHERE category IN ('Pergaminhos', 'Poções') AND unit_price ... 30, com o operador de menor que.",
    ],
    explanation: "SELECT name, category, unit_price FROM products WHERE category IN ('Pergaminhos', 'Poções') AND unit_price < 30\n\nO IN resolve as duas categorias de uma vez, sem a armadilha de precedência que um OR solto criaria com o AND.",
    commonErrors: [
      { solution: "SELECT name, category, unit_price FROM products WHERE category = 'Pergaminhos' OR category = 'Poções' AND unit_price < 30", message: 'AND é avaliado antes de OR, então o limite de 30 só vale para as poções e entram pergaminhos caros. Use IN ou parênteses.' },
    ],
  },
  'sql-filters-m1-e4': {
    skills: ['sql.in-between', 'sql.logic'],
    hints: [
      'Você precisa excluir duas categorias e, entre o que sobra, manter só o que custa mais de 100.',
      'NOT IN é o contrário de IN: mantém as linhas cujo valor não está na lista.',
      "Use category NOT IN ('Armas', 'Armaduras') AND unit_price > 100.",
    ],
    explanation: "SELECT name, category, unit_price FROM products WHERE category NOT IN ('Armas', 'Armaduras') AND unit_price > 100\n\nNOT IN descarta as categorias da lista. Como category não tem valores nulos aqui, ele funciona sem surpresas.",
    commonErrors: [
      { solution: "SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras') AND unit_price > 100", message: 'Isso traz justamente o equipamento de guerra. O tesoureiro quer o contrário: use NOT IN para excluir essas categorias.' },
    ],
  },
  'sql-filters-m1-e5': {
    skills: ['sql.logic', 'sql.where'],
    hints: [
      'Cada kit tem sua própria regra de categoria e preço. Um produto entra se cumprir a regra de pelo menos um kit.',
      'Agrupe cada regra entre parênteses com AND dentro, e ligue as duas regras com OR.',
      "O formato é WHERE (category = 'Poções' AND unit_price < 30) OR (category = 'Artefatos' AND ...).",
    ],
    explanation: "SELECT name, category, unit_price FROM products WHERE (category = 'Poções' AND unit_price < 30) OR (category = 'Artefatos' AND unit_price < 250)\n\nCada par entre parênteses descreve um kit, e o OR aceita o produto que satisfaz qualquer um deles. Misturar os limites numa condição só misturaria as regras dos dois kits.",
    commonErrors: [
      { solution: "SELECT name, category, unit_price FROM products WHERE category IN ('Poções', 'Artefatos') AND unit_price < 250", message: 'O limite de 250 é só para artefatos: as poções precisam custar menos de 30. Escreva uma condição para cada kit e ligue-as com OR.' },
    ],
  },
  'sql-filters-m2-e1': {
    skills: ['sql.where', 'sql.in-between'],
    hints: [
      'O filtro combina a loja investigada com um intervalo de datas: o mês de março de 2026 inteiro.',
      'Compare store_id com um número e use BETWEEN com duas datas para o período, unindo tudo com AND.',
      "Datas vão entre aspas no formato 'AAAA-MM-DD': sale_date BETWEEN '2026-03-01' AND o último dia de março.",
    ],
    explanation: "SELECT sale_id, total FROM sales WHERE store_id = 2 AND sale_date BETWEEN '2026-03-01' AND '2026-03-31'\n\nComo sale_date é do tipo date (sem horário), BETWEEN do dia 1 ao dia 31 cobre o mês inteiro, incluindo as duas pontas.",
    commonErrors: [
      { solution: "SELECT sale_id, total FROM sales WHERE store_id = 2", message: 'Faltou restringir o período: o auditor só quer as vendas de março de 2026.' },
      { solution: "SELECT sale_id, total FROM sales WHERE sale_date BETWEEN '2026-03-01' AND '2026-03-31'", message: 'Faltou filtrar a loja: a investigação é só sobre a Forja de Valdris (store_id 2).' },
    ],
  },
  'sql-filters-m2-e2': {
    skills: ['sql.in-between', 'sql.where'],
    hints: [
      'O auditor quer dois critérios ao mesmo tempo: o valor da venda e quem a fez.',
      'Para testar vários vendedores numa coluna só, use IN com a lista de ids.',
      'Combine total > 500 com seller_id IN (...) usando AND, listando os três ids pedidos.',
    ],
    explanation: 'SELECT sale_id, sale_date, total FROM sales WHERE total > 500 AND seller_id IN (1, 5, 9)\n\nIN (1, 5, 9) equivale a três comparações ligadas por OR, mas já fica isolado, então o AND com o total vale para todos os vendedores.',
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date, total FROM sales WHERE total > 500 AND seller_id = 1 OR seller_id = 5 OR seller_id = 9', message: 'AND vem antes de OR: o limite de 500 só vale para o vendedor 1. Use IN (1, 5, 9) ou parênteses em volta dos OR.' },
    ],
  },
  'sql-filters-m2-e3': {
    skills: ['sql.where', 'sql.logic'],
    hints: [
      'Duas condições: a loja investigada e um mínimo de unidades vendidas, com o 4 incluído.',
      '"4 ou mais" pede o operador maior ou igual, combinado por AND com a loja.',
      'Escreva WHERE store_id = 2 AND quantity >= 4.',
    ],
    explanation: 'SELECT sale_id, sale_date, quantity FROM sales WHERE store_id = 2 AND quantity >= 4\n\n">=" inclui o próprio 4. Com ">" as vendas de exatamente 4 unidades ficariam de fora.',
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date, quantity FROM sales WHERE store_id = 2 AND quantity > 4', message: 'Com > 4 ficam de fora as vendas de exatamente 4 unidades. "4 ou mais" pede >=.' },
    ],
  },
  'sql-filters-m2-e4': {
    skills: ['sql.in-between', 'sql.logic'],
    hints: [
      'São três restrições: duas lojas, um período de 14 dias e as três colunas pedidas.',
      'Use IN para as lojas e BETWEEN para o período, lembrando que BETWEEN inclui as duas datas.',
      "store_id IN (1, 2) AND sale_date BETWEEN '2026-02-01' AND ..., com o dia 14 como limite final.",
    ],
    explanation: "SELECT sale_id, store_id, total FROM sales WHERE store_id IN (1, 2) AND sale_date BETWEEN '2026-02-01' AND '2026-02-14'\n\nBETWEEN inclui as pontas, então do dia 1 ao dia 14 cobre exatamente a quinzena pedida.",
    commonErrors: [
      { solution: "SELECT sale_id, store_id, total FROM sales WHERE store_id = 1 OR store_id = 2 AND sale_date BETWEEN '2026-02-01' AND '2026-02-14'", message: 'AND vem antes de OR: o período só vale para a loja 2 e entram todas as vendas da loja 1. Use IN (1, 2) ou parênteses.' },
    ],
  },
  'sql-filters-m2-e5': {
    skills: ['sql.in-between', 'sql.logic'],
    hints: [
      'Três filtros juntos: o mês, as lojas e um total fora de uma faixa.',
      'NOT BETWEEN mantém os valores abaixo do limite inferior ou acima do superior.',
      "Combine sale_date BETWEEN de março, store_id IN (2, 4) e total NOT BETWEEN 100 AND 500, tudo com AND.",
    ],
    explanation: "SELECT sale_id, store_id, total FROM sales WHERE sale_date BETWEEN '2026-03-01' AND '2026-03-31' AND store_id IN (2, 4) AND total NOT BETWEEN 100 AND 500\n\nNOT BETWEEN 100 AND 500 equivale a total < 100 OR total > 500, mas sem o risco de precedência que esse OR solto traria junto dos outros AND.",
    commonErrors: [
      { solution: "SELECT sale_id, store_id, total FROM sales WHERE sale_date BETWEEN '2026-03-01' AND '2026-03-31' AND store_id IN (2, 4) AND total BETWEEN 100 AND 500", message: 'Essas são as vendas dentro do padrão. O auditor quer as que estão fora da faixa: use NOT BETWEEN.' },
      { solution: "SELECT sale_id, store_id, total FROM sales WHERE sale_date BETWEEN '2026-03-01' AND '2026-03-31' AND store_id IN (2, 4) AND total < 100 OR total > 500", message: 'Sem parênteses, o OR solta o filtro: entram vendas acima de 500 de qualquer loja e data. Agrupe o OR ou use NOT BETWEEN.' },
    ],
  },
  'sql-filters-m3-e1': {
    skills: ['sql.null-filter'],
    hints: [
      'Cliente sem cidade registrada tem a coluna city vazia, ou seja, NULL.',
      'NULL não é igual a nada, nem a outro NULL. Para testá-lo existe um operador próprio: IS NULL.',
      'Use WHERE city IS NULL, e não city = NULL.',
    ],
    explanation: 'SELECT customer_id, name FROM customers WHERE city IS NULL\n\nQualquer comparação com = NULL resulta em desconhecido, e o WHERE descarta a linha. IS NULL é a forma correta de encontrar valores ausentes.',
    commonErrors: [
      { solution: 'SELECT customer_id, name FROM customers WHERE city = NULL', message: 'city = NULL nunca é verdadeiro, então nada volta. Para testar valores ausentes, use IS NULL.' },
    ],
  },
  'sql-filters-m3-e2': {
    skills: ['sql.like'],
    hints: [
      'O sobrenome não está numa coluna própria: ele vem depois do espaço dentro de name.',
      'LIKE compara com um padrão: % representa qualquer sequência de caracteres. O espaço também pode fazer parte do padrão.',
      "Monte um padrão em que o 'V' venha logo após um espaço, com % antes do espaço e depois da letra.",
    ],
    explanation: "SELECT customer_id, name FROM customers WHERE name LIKE '% V%'\n\nO padrão '% V%' exige um espaço seguido de V, ou seja, uma palavra que não é a primeira começando com V. Com 'V%' você testaria o começo do nome inteiro, que é o primeiro nome.",
    commonErrors: [
      { solution: "SELECT customer_id, name FROM customers WHERE name LIKE 'V%'", message: "'V%' testa a primeira letra do nome completo, que é o primeiro nome. O sobrenome vem depois do espaço: inclua o espaço no padrão." },
    ],
  },
  'sql-filters-m3-e3': {
    skills: ['sql.null-filter', 'sql.where'],
    hints: [
      'Duas condições: o nível do cliente e o fato de a cidade estar preenchida.',
      'O contrário de IS NULL é IS NOT NULL. Junte com a condição de tier usando AND.',
      "WHERE tier = 'ouro' AND city IS NOT NULL.",
    ],
    explanation: "SELECT customer_id, name, city FROM customers WHERE tier = 'ouro' AND city IS NOT NULL\n\nIS NOT NULL mantém só quem tem cidade. Comparações como city <> NULL nunca são verdadeiras e descartariam todo mundo.",
    commonErrors: [
      { solution: "SELECT customer_id, name, city FROM customers WHERE tier = 'ouro' OR city IS NOT NULL", message: 'Com OR entra qualquer cliente com cidade, de qualquer nível. As duas condições precisam valer juntas: use AND.' },
    ],
  },
  'sql-filters-m3-e4': {
    skills: ['sql.null-filter'],
    hints: [
      'A informação está em outra tabela: a das devoluções, em que reason pode estar vazio.',
      'Motivo ausente é NULL, e NULL se testa com IS NULL.',
      'Selecione return_id, sale_id e refund FROM returns WHERE reason IS NULL.',
    ],
    explanation: 'SELECT return_id, sale_id, refund FROM returns WHERE reason IS NULL\n\nMesmo padrão dos clientes sem cidade, agora na tabela returns: IS NULL encontra as devoluções sem motivo registrado.',
    commonErrors: [
      { solution: 'SELECT return_id, sale_id, refund FROM returns WHERE reason IS NOT NULL', message: 'IS NOT NULL traz as devoluções que têm motivo. O pedido é o contrário: as sem motivo, com IS NULL.' },
    ],
  },
  'sql-filters-m3-e5': {
    skills: ['sql.like', 'sql.logic', 'sql.null-filter'],
    hints: [
      'O primeiro nome acaba onde aparece o primeiro espaço. As outras duas condições são alternativas entre si.',
      "Com LIKE, um padrão como '%a %' pega um 'a' seguido de espaço. Coloque o OR entre parênteses, porque AND vem antes de OR.",
      "WHERE name LIKE '%a %' AND (city IS NULL OR ...), completando com a condição de nível.",
    ],
    explanation: "SELECT customer_id, name, city, tier FROM customers WHERE name LIKE '%a %' AND (city IS NULL OR tier = 'ouro')\n\nO 'a' seguido de espaço marca o fim do primeiro nome. Sem os parênteses, o AND se ligaria só a city IS NULL e qualquer cliente ouro entraria, terminasse o nome com 'a' ou não.",
    commonErrors: [
      { solution: "SELECT customer_id, name, city, tier FROM customers WHERE name LIKE '%a %' AND city IS NULL OR tier = 'ouro'", message: "AND é avaliado antes de OR, então todo cliente ouro entra, mesmo sem nome terminado em 'a'. Coloque o OR entre parênteses." },
      { solution: "SELECT customer_id, name, city, tier FROM customers WHERE name LIKE '%a' AND (city IS NULL OR tier = 'ouro')", message: "'%a' testa o fim do nome completo, que é o sobrenome. O primeiro nome termina antes do espaço: inclua o espaço no padrão." },
    ],
  },
  'sql-filters-m4-e1': {
    skills: ['sql.like', 'sql.logic'],
    hints: [
      'O recall vale só para poções, e o nome precisa começar com uma de duas palavras.',
      "Padrão 'Palavra%' testa o começo do texto. Junte os dois LIKE com OR e coloque-os entre parênteses.",
      "WHERE category = 'Poções' AND (name LIKE 'Frasco%' OR name LIKE ...).",
    ],
    explanation: "SELECT product_id, name FROM products WHERE category = 'Poções' AND (name LIKE 'Frasco%' OR name LIKE 'Tônico%')\n\nO % no fim deixa qualquer coisa depois da palavra inicial. Os parênteses garantem que a condição de categoria valha para os dois padrões.",
    commonErrors: [
      { solution: "SELECT product_id, name FROM products WHERE category = 'Poções' AND name LIKE 'Frasco%'", message: "Faltou o segundo padrão: os nomes que começam com 'Tônico' também fazem parte do lote." },
    ],
  },
  'sql-filters-m4-e2': {
    skills: ['sql.in-between'],
    hints: [
      'O lote é definido por dois produtos e por um período com início e fim incluídos.',
      'Use IN para os produtos e BETWEEN para as datas. Converta 10/02/2026 para o formato ISO.',
      "product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND ..., com 10 de abril como fim.",
    ],
    explanation: "SELECT sale_id, sale_date, store_id, customer_id, quantity FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10'\n\nAs datas do enunciado estão no formato dia/mês; no SQL elas viram 'AAAA-MM-DD'. BETWEEN inclui os dois extremos, como pedido.",
    commonErrors: [
      { solution: "SELECT sale_id, sale_date, store_id, customer_id, quantity FROM sales WHERE product_id = 6 OR product_id = 7 AND sale_date BETWEEN '2026-02-10' AND '2026-04-10'", message: 'AND vem antes de OR: o período só vale para o produto 7 e entram todas as vendas do produto 6. Use IN (6, 7) ou parênteses.' },
    ],
  },
  'sql-filters-m4-e3': {
    skills: ['sql.in-between', 'sql.expressions'],
    hints: [
      'É o mesmo lote do exercício anterior, agora excluindo duas lojas e com uma coluna calculada.',
      'NOT IN exclui as lojas que já recolheram os frascos. O vale é uma expressão sobre o total, com ROUND.',
      'Acrescente store_id NOT IN (2, 4) ao filtro do lote e calcule ROUND(total * 0.20, 2) AS vale.',
    ],
    explanation: "SELECT sale_id, store_id, quantity, ROUND(total * 0.20, 2) AS vale FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10' AND store_id NOT IN (2, 4)\n\nO WHERE filtra as linhas do lote fora das lojas 2 e 4, e o SELECT calcula o vale para cada uma delas.",
    commonErrors: [
      { solution: "SELECT sale_id, store_id, quantity, ROUND(total * 0.20, 2) AS vale FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10' AND store_id IN (2, 4)", message: 'Essas são justamente as lojas que já resolveram o problema. O vale é para as outras: use NOT IN.' },
    ],
  },
  'sql-filters-m4-e4': {
    skills: ['sql.distinct', 'sql.in-between'],
    hints: [
      'Um mesmo cliente pode aparecer em várias vendas do lote, mas o mensageiro só precisa de cada um uma vez.',
      'Aplique o mesmo filtro do lote e use DISTINCT para eliminar ids repetidos.',
      'SELECT DISTINCT customer_id FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN ...',
    ],
    explanation: "SELECT DISTINCT customer_id FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10'\n\nO WHERE escolhe as vendas do lote e o DISTINCT reduz o resultado a um customer_id por cliente.",
    commonErrors: [
      { solution: "SELECT customer_id FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10'", message: 'Clientes que compraram mais de uma vez aparecem repetidos. Use DISTINCT para listar cada um uma única vez.' },
    ],
  },
  'sql-filters-m4-e5': {
    skills: ['sql.logic', 'sql.in-between'],
    hints: [
      'Primeiro restrinja aos seis clientes atingidos; depois aplique a regra da visita.',
      'A regra da visita é um OR (ouro ou mora em uma das cidades). Coloque-a entre parênteses antes de juntar com AND.',
      "A estrutura fica WHERE customer_id IN (...) AND (teste_de_tier OR city IN (...)), preenchendo cada parte com os valores do enunciado.",
    ],
    explanation: "SELECT customer_id, name, city, tier FROM customers WHERE customer_id IN (1, 2, 9, 10, 15, 16) AND (tier = 'ouro' OR city IN ('Myrr', 'Thornwall'))\n\nOs parênteses mantêm a lista de clientes atingidos valendo para as duas alternativas da visita. Sem eles, qualquer cliente ouro do reino entraria.",
    commonErrors: [
      { solution: "SELECT customer_id, name, city, tier FROM customers WHERE customer_id IN (1, 2, 9, 10, 15, 16) AND tier = 'ouro' OR city IN ('Myrr', 'Thornwall')", message: 'AND vem antes de OR: entram moradores de Myrr e Thornwall que não foram atingidos. Coloque a regra da visita entre parênteses.' },
    ],
  },
  'sql-filters-m5-e1': {
    skills: ['sql.null-filter', 'sql.logic'],
    hints: [
      'Alguns clientes têm city NULL, e o enunciado quer que eles entrem na lista.',
      "city <> 'Eldoria' é desconhecido quando city é NULL, e o WHERE descarta essas linhas. Acrescente um teste específico para NULL.",
      "Use city <> 'Eldoria' OR city IS NULL.",
    ],
    explanation: "SELECT customer_id, name, city FROM customers WHERE city <> 'Eldoria' OR city IS NULL\n\nComparar NULL com qualquer valor dá desconhecido, nunca verdadeiro. Por isso os clientes sem cidade precisam de um IS NULL explícito para entrar.",
    commonErrors: [
      { solution: "SELECT customer_id, name, city FROM customers WHERE city <> 'Eldoria'", message: "Os clientes sem cidade sumiram: city <> 'Eldoria' não é verdadeiro quando city é NULL. Inclua OR city IS NULL." },
    ],
  },
  'sql-filters-m5-e2': {
    skills: ['sql.logic', 'sql.in-between'],
    hints: [
      'Repare em como o SQL agrupa as condições quando você mistura dois tipos de conectivo na mesma linha.',
      'Como AND tem prioridade sobre OR, as duas categorias precisam estar agrupadas: com parênteses ou com IN.',
      "category IN ('Poções', 'Pergaminhos') AND unit_price ... 30, com o operador de maior que.",
    ],
    explanation: "SELECT name, category, unit_price FROM products WHERE category IN ('Poções', 'Pergaminhos') AND unit_price > 30\n\nEscrito como category = 'Poções' OR category = 'Pergaminhos' AND unit_price > 30, o SQL leria o preço como parte só da condição dos pergaminhos. O IN agrupa as categorias e o filtro de preço vale para todas.",
    commonErrors: [
      { solution: "SELECT name, category, unit_price FROM products WHERE category = 'Poções' OR category = 'Pergaminhos' AND unit_price > 30", message: 'AND é avaliado antes de OR, então o limite de 30 só se aplica aos pergaminhos e entram poções baratas. Agrupe as categorias com parênteses ou IN.' },
    ],
  },
  'sql-filters-m5-e3': {
    skills: ['sql.in-between', 'sql.where'],
    hints: [
      'Os limites 490 e 1050 existem na tabela e não podem entrar no resultado.',
      'BETWEEN inclui as pontas. Para um intervalo aberto, use duas comparações estritas.',
      'Combine total > 490 com total < 1050 usando AND.',
    ],
    explanation: 'SELECT sale_id, total FROM sales WHERE total > 490 AND total < 1050\n\nBETWEEN 490 AND 1050 é o mesmo que >= 490 AND <= 1050, e traria as vendas de exatamente 490 e 1050. Com > e < os extremos ficam de fora.',
    commonErrors: [
      { solution: 'SELECT sale_id, total FROM sales WHERE total BETWEEN 490 AND 1050', message: 'BETWEEN inclui os limites, então as vendas de exatamente 490 e 1050 entram. Use > e < para excluir as pontas.' },
    ],
  },
  'sql-filters-m5-e4': {
    skills: ['sql.like', 'sql.logic'],
    hints: [
      'As palavras procuradas estão em minúsculas, mas nos nomes dos produtos elas começam com maiúscula.',
      'LIKE diferencia maiúsculas de minúsculas; ILIKE não. As palavras podem estar em qualquer posição do nome.',
      "Use name ILIKE '%cache%' e repita para a outra palavra, ligando as duas condições com OR.",
    ],
    explanation: "SELECT product_id, name FROM products WHERE name ILIKE '%cache%' OR name ILIKE '%janela%'\n\nILIKE ignora a caixa das letras, então 'cache' encontra 'Cache'. Os % dos dois lados permitem que a palavra esteja em qualquer parte do nome.",
    commonErrors: [
      { solution: "SELECT product_id, name FROM products WHERE name LIKE '%cache%' OR name LIKE '%janela%'", message: "LIKE diferencia maiúsculas: 'cache' não casa com 'Cache'. Use ILIKE para ignorar essa diferença." },
    ],
  },
  'sql-filters-m5-e5': {
    skills: ['sql.logic', 'sql.where'],
    hints: [
      'Um produto sai da lista se for poção, e também sai se custar acima de 100. Fica só quem escapa das duas regras.',
      'Negar "A ou B" é "não A e não B" (lei de De Morgan). Cada condição negada vira o seu contrário, ligadas por AND.',
      "Os contrários são category <> 'Poções' e unit_price <= 100. Junte-os do jeito certo.",
    ],
    explanation: "SELECT name, category, unit_price FROM products WHERE category <> 'Poções' AND unit_price <= 100\n\nEquivale a NOT (category = 'Poções' OR unit_price > 100). Ao negar um OR, ele vira AND e cada condição é invertida; trocar só os operadores e manter o OR deixaria passar quase tudo.",
    commonErrors: [
      { solution: "SELECT name, category, unit_price FROM products WHERE category <> 'Poções' OR unit_price <= 100", message: 'Com OR, basta escapar de uma das regras: entram poções baratas e produtos caros. Negar "A ou B" exige AND entre as negações.' },
    ],
  },
} satisfies AidMap
