import type { AidMap } from '../types.ts'

export default {
  'sql-group-by-m1-e1': {
    skills: ['sql.group-by', 'sql.aggregate'],
    hints: [
      'Cada linha de sales é uma venda. O resultado precisa de uma linha por loja, não por venda.',
      'GROUP BY junta as linhas com o mesmo valor numa coluna, e COUNT(*) conta quantas linhas cada grupo tem.',
      'SELECT store_id, COUNT(*) AS qtd_vendas FROM sales GROUP BY ...',
    ],
    explanation: 'SELECT store_id, COUNT(*) AS qtd_vendas FROM sales GROUP BY store_id\n\nO GROUP BY forma um grupo por loja e o COUNT(*) conta as linhas (vendas) de cada grupo. Toda coluna do SELECT que não é agregada precisa estar no GROUP BY.',
    commonErrors: [
      { solution: 'SELECT store_id, COUNT(DISTINCT customer_id) AS qtd_vendas FROM sales GROUP BY store_id', message: 'Isso conta clientes diferentes, não vendas. Cada linha é uma venda: use COUNT(*).' },
      { solution: 'SELECT store_id, SUM(quantity) AS qtd_vendas FROM sales GROUP BY store_id', message: 'SUM(quantity) soma as unidades vendidas. A quantidade de vendas é o número de linhas do grupo: COUNT(*).' },
    ],
  },
  'sql-group-by-m1-e2': {
    skills: ['sql.aggregate', 'sql.group-by'],
    hints: [
      'O resumo tem uma linha por categoria, com duas medidas calculadas sobre os produtos dela.',
      'Agrupe por category e use duas funções de agregação: uma que conta e uma que tira a média.',
      'SELECT category, COUNT(*) AS qtd_produtos, AVG(unit_price) AS preco_medio FROM products GROUP BY category.',
    ],
    explanation: 'SELECT category, COUNT(*) AS qtd_produtos, AVG(unit_price) AS preco_medio FROM products GROUP BY category\n\nUm mesmo GROUP BY pode alimentar várias agregações: o COUNT conta os produtos e o AVG tira a média de preço dentro de cada categoria.',
    commonErrors: [
      { solution: 'SELECT category, COUNT(*) AS qtd_produtos, SUM(unit_price) AS preco_medio FROM products GROUP BY category', message: 'SUM soma os preços da categoria. O preço médio é calculado com AVG.' },
    ],
  },
  'sql-group-by-m1-e3': {
    skills: ['sql.aggregate', 'sql.group-by'],
    hints: [
      'O volume de mercadoria está nas unidades de cada venda, não no número de vendas.',
      'Some a coluna de unidades dentro de cada grupo de loja com SUM.',
      'SELECT store_id, SUM(quantity) AS itens_vendidos FROM sales GROUP BY store_id.',
    ],
    explanation: 'SELECT store_id, SUM(quantity) AS itens_vendidos FROM sales GROUP BY store_id\n\nCOUNT(*) contaria vendas; SUM(quantity) soma as unidades de todas as vendas da loja, que é o volume de mercadoria.',
    commonErrors: [
      { solution: 'SELECT store_id, COUNT(quantity) AS itens_vendidos FROM sales GROUP BY store_id', message: 'COUNT(quantity) conta quantas vendas existem, não quantas unidades saíram. Some as quantidades com SUM.' },
    ],
  },
  'sql-group-by-m1-e4': {
    skills: ['sql.aggregate', 'sql.group-by', 'sql.cast'],
    hints: [
      'Duas medidas por loja, ambas a partir do total de cada venda: a soma e a média.',
      'SUM(total) dá o faturamento e AVG(total) dá o ticket médio. Arredonde a média com ROUND(..., 2).',
      'SELECT store_id, SUM(total) AS faturamento, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY store_id.',
    ],
    explanation: 'SELECT store_id, SUM(total) AS faturamento, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY store_id\n\nO ticket médio é a média do valor por venda. O ROUND envolve a agregação, porque arredonda o resultado final de cada grupo.',
    commonErrors: [
      { solution: 'SELECT store_id, SUM(total) AS faturamento, ROUND(AVG(unit_price), 2) AS ticket_medio FROM sales GROUP BY store_id', message: 'AVG(unit_price) é o preço médio por unidade. O ticket médio é a média do valor de cada venda, a coluna total.' },
    ],
  },
  'sql-group-by-m1-e5': {
    skills: ['sql.count-distinct', 'sql.group-by'],
    hints: [
      'Um mesmo cliente pode comprar várias vezes na mesma loja, e um produto pode ser vendido várias vezes.',
      'COUNT(DISTINCT coluna) conta só os valores diferentes dentro de cada grupo.',
      'Use COUNT(DISTINCT customer_id) e COUNT(DISTINCT product_id), agrupando por store_id.',
    ],
    explanation: 'SELECT store_id, COUNT(DISTINCT customer_id) AS clientes_distintos, COUNT(DISTINCT product_id) AS produtos_distintos FROM sales GROUP BY store_id\n\nCOUNT(customer_id) contaria uma vez por venda, repetindo clientes. O DISTINCT dentro do COUNT elimina as repetições antes de contar.',
    commonErrors: [
      { solution: 'SELECT store_id, COUNT(customer_id) AS clientes_distintos, COUNT(product_id) AS produtos_distintos FROM sales GROUP BY store_id', message: 'Sem DISTINCT, cada venda conta de novo o mesmo cliente e o mesmo produto. Use COUNT(DISTINCT ...).' },
    ],
  },
  'sql-group-by-m2-e1': {
    skills: ['sql.aggregate', 'sql.group-by'],
    hints: [
      'O mural tem uma linha por vendedor, com duas informações sobre as vendas dele.',
      'Agrupe por seller_id e use COUNT(*) para a quantidade e MAX para o maior valor.',
      'SELECT seller_id, COUNT(*) AS qtd, MAX(total) AS maior_venda FROM sales GROUP BY seller_id.',
    ],
    explanation: 'SELECT seller_id, COUNT(*) AS qtd, MAX(total) AS maior_venda FROM sales GROUP BY seller_id\n\nCOUNT(*) conta as vendas do grupo e MAX(total) devolve o maior valor dele, tudo numa linha por vendedor.',
    commonErrors: [
      { solution: 'SELECT seller_id, COUNT(*) AS qtd, MAX(quantity) AS maior_venda FROM sales GROUP BY seller_id', message: 'MAX(quantity) é a maior quantidade de unidades. A maior venda é a de maior valor: use a coluna total.' },
    ],
  },
  'sql-group-by-m2-e2': {
    skills: ['sql.aggregate', 'sql.group-by'],
    hints: [
      'Pense em duas pontas: a venda mais barata e a mais cara registradas em cada ponto de comércio.',
      'MIN e MAX funcionam como COUNT e SUM: calculam um valor por grupo.',
      'SELECT store_id, MIN(total) AS menor, MAX(total) AS maior FROM sales GROUP BY store_id.',
    ],
    explanation: 'SELECT store_id, MIN(total) AS menor, MAX(total) AS maior FROM sales GROUP BY store_id\n\nMIN e MAX percorrem as vendas de cada grupo e devolvem o menor e o maior total da loja.',
    commonErrors: [
      { solution: 'SELECT store_id, MIN(unit_price) AS menor, MAX(unit_price) AS maior FROM sales GROUP BY store_id', message: 'unit_price é o preço por unidade. Os extremos pedidos são do valor total de cada venda: use a coluna total.' },
    ],
  },
  'sql-group-by-m2-e3': {
    skills: ['sql.aggregate', 'sql.group-by'],
    hints: [
      'O faturamento de um vendedor é a soma do valor de todas as vendas dele.',
      'Agrupe por seller_id e some a coluna total.',
      'SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id.',
    ],
    explanation: 'SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id\n\nSUM soma os totais dentro de cada grupo, resultando no faturamento de cada vendedor.',
    commonErrors: [
      { solution: 'SELECT seller_id, SUM(unit_price) AS faturamento FROM sales GROUP BY seller_id', message: 'Somar unit_price ignora a quantidade de cada venda. O faturamento é a soma da coluna total.' },
    ],
  },
  'sql-group-by-m2-e4': {
    skills: ['sql.aggregate', 'sql.group-by', 'sql.cast'],
    hints: [
      'Duas medidas por vendedor: unidades vendidas (uma soma) e valor médio das vendas (uma média).',
      'Use SUM sobre quantity e AVG sobre total, arredondando a média com ROUND(..., 2).',
      'SELECT seller_id, SUM(quantity) AS unidades, ROUND(AVG(total), 2) AS media_venda FROM sales GROUP BY seller_id.',
    ],
    explanation: 'SELECT seller_id, SUM(quantity) AS unidades, ROUND(AVG(total), 2) AS media_venda FROM sales GROUP BY seller_id\n\nCada agregação usa a coluna certa: quantity para unidades, total para o valor médio por venda.',
    commonErrors: [
      { solution: 'SELECT seller_id, COUNT(*) AS unidades, ROUND(AVG(total), 2) AS media_venda FROM sales GROUP BY seller_id', message: 'COUNT(*) conta as vendas, não as unidades. Some a coluna quantity.' },
    ],
  },
  'sql-group-by-m2-e5': {
    skills: ['sql.where', 'sql.group-by', 'sql.aggregate'],
    hints: [
      'Antes de agrupar, as vendas de antes de abril precisam sair da conta.',
      'O WHERE filtra linhas antes do GROUP BY, então as agregações só enxergam o período pedido.',
      "Coloque WHERE sale_date >= '2026-04-01' entre o FROM e o GROUP BY seller_id.",
    ],
    explanation: "SELECT seller_id, COUNT(*) AS qtd, SUM(total) AS faturamento FROM sales WHERE sale_date >= '2026-04-01' GROUP BY seller_id\n\nO WHERE roda antes do agrupamento: só as vendas a partir de abril formam os grupos, e o COUNT e o SUM refletem esse período.",
    commonErrors: [
      { solution: 'SELECT seller_id, COUNT(*) AS qtd, SUM(total) AS faturamento FROM sales GROUP BY seller_id', message: 'Faltou o filtro de período: o mural do segundo trimestre só considera vendas a partir de 1º de abril de 2026.' },
    ],
  },
  'sql-group-by-m3-e1': {
    skills: ['sql.having', 'sql.group-by'],
    hints: [
      'A condição de 8 compras só pode ser verificada depois de contar as compras de cada cliente.',
      'Filtros sobre agregações vão no HAVING, que é avaliado depois do GROUP BY. O WHERE não aceita COUNT.',
      'Agrupe por customer_id e acrescente HAVING COUNT(*) >= 8.',
    ],
    explanation: 'SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id HAVING COUNT(*) >= 8\n\nO WHERE filtra linhas antes do agrupamento e não enxerga contagens. O HAVING filtra os grupos já formados, por isso é ele que testa o número de compras.',
    commonErrors: [
      { solution: 'SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id HAVING COUNT(*) > 8', message: 'Com > 8 ficam de fora os clientes com exatamente 8 compras. "Pelo menos 8" pede >=.' },
      { solution: 'SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id', message: 'Faltou filtrar os grupos: só entram clientes com 8 compras ou mais. Use HAVING.' },
    ],
  },
  'sql-group-by-m3-e2': {
    skills: ['sql.having', 'sql.group-by'],
    hints: [
      'O bônus depende do faturamento total de cada vendedor, que só existe depois de agrupar.',
      'Use HAVING para filtrar os grupos pelo resultado de uma agregação.',
      'GROUP BY seller_id HAVING SUM(total) > 3500.',
    ],
    explanation: 'SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id HAVING SUM(total) > 3500\n\nO HAVING repete a agregação (SUM(total)) porque o filtro é sobre o faturamento do grupo, não sobre uma venda isolada.',
    commonErrors: [
      { solution: 'SELECT seller_id, SUM(total) AS faturamento FROM sales WHERE total > 3500 GROUP BY seller_id', message: 'O WHERE filtrou vendas individuais acima de 3500, e nenhuma venda chega a isso. O limite é sobre a soma do vendedor: use HAVING.' },
    ],
  },
  'sql-group-by-m3-e3': {
    skills: ['sql.having', 'sql.group-by'],
    hints: [
      'O gasto de um cliente é a soma dos totais das compras dele no semestre.',
      'Agrupe por cliente e filtre os grupos com HAVING sobre essa soma.',
      'GROUP BY customer_id HAVING SUM(total) > 3000.',
    ],
    explanation: 'SELECT customer_id, SUM(total) AS gasto_total FROM sales GROUP BY customer_id HAVING SUM(total) > 3000\n\nA condição é sobre o gasto acumulado do cliente, por isso fica no HAVING, depois do agrupamento.',
    commonErrors: [
      { solution: 'SELECT customer_id, SUM(total) AS gasto_total FROM sales GROUP BY customer_id', message: 'Faltou filtrar os grupos: só entram clientes que gastaram mais de 3000. Use HAVING sobre a soma.' },
    ],
  },
  'sql-group-by-m3-e4': {
    skills: ['sql.having', 'sql.group-by', 'sql.aggregate'],
    hints: [
      'O critério é o total de unidades de cada produto, somando todas as vendas dele.',
      'Some quantity por product_id e filtre os grupos com HAVING, incluindo o limite.',
      'GROUP BY product_id HAVING SUM(quantity) >= 25.',
    ],
    explanation: 'SELECT product_id, SUM(quantity) AS unidades FROM sales GROUP BY product_id HAVING SUM(quantity) >= 25\n\nO HAVING com >= inclui os produtos que chegaram exatamente a 25 unidades.',
    commonErrors: [
      { solution: 'SELECT product_id, SUM(quantity) AS unidades FROM sales GROUP BY product_id HAVING SUM(quantity) > 25', message: 'Com > 25 sai o produto que vendeu exatamente 25 unidades. "25 ou mais" pede >=.' },
      { solution: 'SELECT product_id, COUNT(*) AS unidades FROM sales GROUP BY product_id HAVING COUNT(*) >= 25', message: 'COUNT(*) conta vendas, não unidades. Some a coluna quantity.' },
    ],
  },
  'sql-group-by-m3-e5': {
    skills: ['sql.having', 'sql.aggregate', 'sql.logic'],
    hints: [
      'São duas condições sobre cada cliente: a frequência de compras e o valor médio delas.',
      'O HAVING aceita várias condições ligadas com AND, cada uma com sua agregação.',
      'HAVING COUNT(*) >= 5 AND AVG(total) > 350, agrupando por customer_id.',
    ],
    explanation: 'SELECT customer_id, COUNT(*) AS compras, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY customer_id HAVING COUNT(*) >= 5 AND AVG(total) > 350\n\nAs duas condições são sobre o grupo, então ambas ficam no HAVING. O filtro usa a média sem arredondar; o ROUND serve só para a exibição.',
    commonErrors: [
      { solution: 'SELECT customer_id, COUNT(*) AS compras, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY customer_id HAVING COUNT(*) >= 5 OR AVG(total) > 350', message: 'Com OR basta uma das condições. O prêmio exige as duas: frequência e ticket alto, ligadas com AND.' },
      { solution: 'SELECT customer_id, COUNT(*) AS compras, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY customer_id HAVING COUNT(*) >= 5', message: 'Faltou o critério de ticket médio acima de 350. Acrescente-o ao HAVING com AND.' },
    ],
  },
  'sql-group-by-m4-e1': {
    skills: ['sql.group-by', 'sql.order-by', 'sql.limit'],
    hints: [
      'O ranking é por produto, com o faturamento somado de todas as vendas dele.',
      'Depois do GROUP BY, o ORDER BY pode usar o alias da agregação; o LIMIT corta o topo.',
      'GROUP BY product_id ORDER BY faturamento DESC LIMIT 5, com SUM(quantity) e SUM(total) no SELECT.',
    ],
    explanation: 'SELECT product_id, SUM(quantity) AS unidades, SUM(total) AS faturamento FROM sales GROUP BY product_id ORDER BY faturamento DESC LIMIT 5\n\nO ORDER BY roda depois do agrupamento, então ordena os produtos pelo faturamento já somado. O LIMIT fica com os 5 primeiros.',
    commonErrors: [
      { solution: 'SELECT product_id, SUM(quantity) AS unidades, SUM(total) AS faturamento FROM sales GROUP BY product_id ORDER BY unidades DESC LIMIT 5', message: 'O ranking ficou por unidades vendidas. Os campeões são os de maior faturamento: ordene por faturamento.' },
    ],
  },
  'sql-group-by-m4-e2': {
    skills: ['sql.having', 'sql.where', 'sql.group-by'],
    hints: [
      'Há um filtro sobre as vendas (período) e outro sobre as lojas (faturamento do período).',
      'O período vai no WHERE, antes de agrupar; o limite de faturamento vai no HAVING, depois. Termine com ORDER BY.',
      "WHERE sale_date >= '2026-04-01' GROUP BY store_id HAVING SUM(total) > 2500 ORDER BY faturamento DESC.",
    ],
    explanation: "SELECT store_id, COUNT(*) AS qtd, SUM(total) AS faturamento FROM sales WHERE sale_date >= '2026-04-01' GROUP BY store_id HAVING SUM(total) > 2500 ORDER BY faturamento DESC\n\nA ordem lógica é WHERE, GROUP BY, HAVING, ORDER BY. O faturamento testado no HAVING já considera só as vendas do período.",
    commonErrors: [
      { solution: 'SELECT store_id, COUNT(*) AS qtd, SUM(total) AS faturamento FROM sales GROUP BY store_id HAVING SUM(total) > 2500 ORDER BY faturamento DESC', message: 'Faltou o filtro de período: o faturamento somou o semestre inteiro. Filtre as vendas a partir de abril com WHERE.' },
    ],
  },
  'sql-group-by-m4-e3': {
    skills: ['sql.having', 'sql.where', 'sql.aggregate'],
    hints: [
      '"Premium" é uma característica de cada produto; "pelo menos 2" é uma característica da categoria.',
      'O filtro de preço vai no WHERE (linha a linha) e a contagem mínima vai no HAVING (por grupo).',
      'WHERE unit_price > 50 GROUP BY category HAVING COUNT(*) >= 2.',
    ],
    explanation: 'SELECT category, COUNT(*) AS qtd_premium, ROUND(AVG(unit_price), 2) AS preco_medio FROM products WHERE unit_price > 50 GROUP BY category HAVING COUNT(*) >= 2\n\nO WHERE deixa só os produtos premium, então tanto a contagem quanto a média do grupo são só deles. O HAVING descarta as categorias com menos de 2.',
    commonErrors: [
      { solution: 'SELECT category, COUNT(*) AS qtd_premium, ROUND(AVG(unit_price), 2) AS preco_medio FROM products GROUP BY category HAVING COUNT(*) >= 2', message: 'Sem o WHERE, a contagem e a média incluem os produtos baratos. Filtre unit_price > 50 antes de agrupar.' },
    ],
  },
  'sql-group-by-m4-e4': {
    skills: ['sql.having', 'sql.count-distinct', 'sql.limit'],
    hints: [
      'Primeiro descubra quem cumpre os dois critérios; só depois monte o top 5 por gasto.',
      'Os dois critérios vão no HAVING, um com COUNT(DISTINCT product_id) e outro com SUM(total). O ranking usa ORDER BY e LIMIT.',
      'HAVING COUNT(DISTINCT product_id) >= 6 AND SUM(total) > 2000 ORDER BY gasto_total DESC LIMIT 5.',
    ],
    explanation: 'SELECT customer_id, COUNT(*) AS compras, COUNT(DISTINCT product_id) AS produtos_distintos, SUM(total) AS gasto_total FROM sales GROUP BY customer_id HAVING COUNT(DISTINCT product_id) >= 6 AND SUM(total) > 2000 ORDER BY gasto_total DESC LIMIT 5\n\nProdutos diferentes exige COUNT(DISTINCT), porque COUNT(*) contaria compras repetidas do mesmo produto. O HAVING filtra antes do ORDER BY e do LIMIT, então o top 5 é só entre os qualificados.',
    commonErrors: [
      { solution: 'SELECT customer_id, COUNT(*) AS compras, COUNT(DISTINCT product_id) AS produtos_distintos, SUM(total) AS gasto_total FROM sales GROUP BY customer_id HAVING COUNT(DISTINCT product_id) >= 6 AND SUM(total) > 2000 ORDER BY compras DESC LIMIT 5', message: 'O ranking ficou pela quantidade de compras. O marketing quer os 5 de maior gasto: ordene por gasto_total.' },
    ],
  },
  'sql-group-by-m4-e5': {
    skills: ['sql.having', 'sql.aggregate', 'sql.order-by'],
    hints: [
      'Primeiro elimine os vendedores com poucas vendas; depois ordene os restantes pelo ticket médio.',
      'O mínimo de vendas vai no HAVING com COUNT(*). O ORDER BY pode usar o alias do ticket médio.',
      'GROUP BY seller_id HAVING COUNT(*) >= 10 ORDER BY ticket_medio DESC.',
    ],
    explanation: 'SELECT seller_id, COUNT(*) AS vendas, ROUND(AVG(total), 2) AS ticket_medio, SUM(quantity) AS unidades FROM sales GROUP BY seller_id HAVING COUNT(*) >= 10 ORDER BY ticket_medio DESC\n\nO HAVING descarta quem tem menos de 10 vendas, e só então o ORDER BY monta o ranking. Sem o HAVING, vendedores com poucas vendas e ticket alto distorceriam o ranking.',
    commonErrors: [
      { solution: 'SELECT seller_id, COUNT(*) AS vendas, ROUND(AVG(total), 2) AS ticket_medio, SUM(quantity) AS unidades FROM sales GROUP BY seller_id ORDER BY ticket_medio DESC', message: 'Faltou a condição de pelo menos 10 vendas. Filtre os grupos com HAVING COUNT(*) >= 10.' },
    ],
  },
  'sql-group-by-m5-e1': {
    skills: ['sql.null-logic', 'sql.aggregate', 'sql.group-by'],
    hints: [
      'Três contagens por tier: todos os clientes, os com cidade e os sem cidade.',
      'COUNT(*) conta todas as linhas; COUNT(city) ignora os NULL. A diferença entre os dois é quem não tem cidade.',
      'Use COUNT(*) AS clientes, COUNT(city) AS com_cidade e COUNT(*) - COUNT(city) AS sem_cidade.',
    ],
    explanation: 'SELECT tier, COUNT(*) AS clientes, COUNT(city) AS com_cidade, COUNT(*) - COUNT(city) AS sem_cidade FROM customers GROUP BY tier\n\nCOUNT(coluna) pula os NULL, então COUNT(city) conta só quem tem cidade. Subtraindo do total, sobram os sem cidade.',
    commonErrors: [
      { solution: 'SELECT tier, COUNT(*) AS clientes, COUNT(*) AS com_cidade, COUNT(*) - COUNT(*) AS sem_cidade FROM customers GROUP BY tier', message: 'COUNT(*) conta todas as linhas, mesmo as sem cidade, e a diferença sempre dá zero. Para ignorar os NULL, use COUNT(city).' },
      { solution: 'SELECT tier, COUNT(*) AS clientes, COUNT(city) AS com_cidade, COUNT(city) - COUNT(*) AS sem_cidade FROM customers GROUP BY tier', message: 'A subtração ficou invertida e o resultado é negativo. Os sem cidade são o total menos os com cidade.' },
    ],
  },
  'sql-group-by-m5-e2': {
    skills: ['sql.count-distinct', 'sql.having'],
    hints: [
      'Se um produto teve mais vendas do que compradores diferentes, alguém o comprou mais de uma vez.',
      'Compare dentro do HAVING duas contagens do mesmo grupo: COUNT(*) e COUNT(DISTINCT customer_id).',
      'GROUP BY product_id HAVING COUNT(DISTINCT customer_id) < COUNT(*).',
    ],
    explanation: 'SELECT product_id, COUNT(*) AS vendas, COUNT(DISTINCT customer_id) AS clientes FROM sales GROUP BY product_id HAVING COUNT(DISTINCT customer_id) < COUNT(*)\n\nSe cada venda fosse de um cliente diferente, as duas contagens seriam iguais. Quando há menos clientes do que vendas, pelo menos um cliente repetiu a compra.',
    commonErrors: [
      { solution: 'SELECT product_id, COUNT(*) AS vendas, COUNT(DISTINCT customer_id) AS clientes FROM sales GROUP BY product_id HAVING COUNT(*) > 1', message: 'Mais de uma venda não significa recompra: as vendas podem ser de clientes diferentes. Compare as vendas com os clientes distintos.' },
    ],
  },
  'sql-group-by-m5-e3': {
    skills: ['sql.having', 'sql.where', 'sql.group-by'],
    hints: [
      'Há um corte para cada venda (300 ou mais) e outro para a soma de cada loja (mais de 4200).',
      'O WHERE filtra as linhas antes de somar; o HAVING filtra os grupos depois da soma.',
      'WHERE total >= 300 GROUP BY store_id HAVING SUM(total) > 4200.',
    ],
    explanation: 'SELECT store_id, SUM(total) AS faturamento FROM sales WHERE total >= 300 GROUP BY store_id HAVING SUM(total) > 4200\n\nO WHERE tira as vendas pequenas antes do agrupamento, então a soma já considera só as de 300 ou mais. O HAVING testa essa soma.',
    commonErrors: [
      { solution: 'SELECT store_id, SUM(total) AS faturamento FROM sales GROUP BY store_id HAVING SUM(total) > 4200', message: 'A soma incluiu as vendas abaixo de 300. Filtre as vendas com WHERE antes de agrupar.' },
      { solution: 'SELECT store_id, SUM(total) AS faturamento FROM sales WHERE total >= 300 GROUP BY store_id', message: 'Faltou o corte por loja: só aparecem as lojas em que a soma passa de 4200. Use HAVING.' },
    ],
  },
  'sql-group-by-m5-e4': {
    skills: ['sql.aggregate', 'sql.business-metric', 'sql.group-by'],
    hints: [
      'Uma venda de 5 unidades deve pesar mais do que uma de 1 unidade no preço médio.',
      'Em vez de tirar a média dos preços, divida o faturamento da loja pelas unidades que ela vendeu.',
      'Use ROUND(SUM(total) / SUM(quantity), 2) agrupando por store_id.',
    ],
    explanation: 'SELECT store_id, ROUND(SUM(total) / SUM(quantity), 2) AS preco_medio_unidade FROM sales GROUP BY store_id\n\nSUM(total) / SUM(quantity) é uma média ponderada pela quantidade. AVG(unit_price) dá o mesmo peso a cada venda, por menor que seja. Como total é numeric, a divisão já mantém as casas decimais.',
    commonErrors: [
      { solution: 'SELECT store_id, ROUND(AVG(unit_price), 2) AS preco_medio_unidade FROM sales GROUP BY store_id', message: 'AVG(unit_price) é a média simples por venda e ignora quantas unidades cada uma teve. Divida o faturamento total pelas unidades totais.' },
    ],
  },
  'sql-group-by-m5-e5': {
    skills: ['sql.cast', 'sql.aggregate', 'sql.group-by'],
    hints: [
      'A divisão é entre duas agregações inteiras, e o resultado precisa manter as casas decimais.',
      'Inteiro dividido por inteiro descarta a parte decimal. Transforme um dos lados em decimal antes de dividir.',
      'Multiplique SUM(quantity) por 1.0 antes de dividir por COUNT(*), e envolva tudo em ROUND(..., 2).',
    ],
    explanation: 'SELECT seller_id, ROUND(SUM(quantity) * 1.0 / COUNT(*), 2) AS itens_por_venda FROM sales GROUP BY seller_id\n\nO * 1.0 converte o numerador para decimal, então a divisão mantém as casas. Sem ele, SUM(quantity) / COUNT(*) seria divisão inteira e o ROUND chegaria tarde, com os decimais já perdidos.',
    commonErrors: [
      { solution: 'SELECT seller_id, ROUND(SUM(quantity) / COUNT(*), 2) AS itens_por_venda FROM sales GROUP BY seller_id', message: 'SUM(quantity) / COUNT(*) é divisão entre inteiros e descarta os decimais antes do ROUND. Converta um dos lados, por exemplo multiplicando por 1.0.' },
    ],
  },
} satisfies AidMap
