-- DATA QUEST seed, parte 15 de 30. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
delete from private.exercise_explanations;
insert into private.exercise_explanations (exercise_id, body) values
  ($q$sql-select-m1-e1$q$, $q$SELECT name, unit_price FROM products

O SELECT escolhe as colunas e o FROM indica a tabela. Sem WHERE, todas as linhas de products aparecem, que é o que o tesoureiro pediu: a lista completa.$q$),
  ($q$sql-select-m1-e2$q$, $q$SELECT name, hired_on FROM sellers

Mesmo padrão do inventário, em outra tabela: projetar só as colunas pedidas, na ordem pedida.$q$),
  ($q$sql-select-m1-e3$q$, $q$SELECT sale_id, sale_date, quantity, total FROM sales

Quatro colunas, na ordem do enunciado, de todas as linhas da tabela sales.$q$),
  ($q$sql-select-m1-e4$q$, $q$SELECT name AS produto, category AS categoria, unit_price AS preco FROM products

O AS dá um apelido à coluna no resultado. Os apelidos ajudam quem lê o relatório, e a tabela original continua com os nomes em inglês.$q$),
  ($q$sql-select-m1-e5$q$, $q$SELECT product_id, name || ' (' || category || ')' AS etiqueta FROM products

Cada || cola o próximo pedaço. Os parênteses e o espaço entram como textos literais entre aspas simples. Sem o alias, a coluna sairia com um nome automático.$q$),
  ($q$sql-select-m2-e1$q$, $q$SELECT name, city, region FROM stores

Um SELECT simples com as três colunas, na ordem do enunciado, de todas as linhas de stores.$q$),
  ($q$sql-select-m2-e2$q$, $q$SELECT DISTINCT category FROM products

O DISTINCT elimina linhas duplicadas do resultado. Sem ele, cada categoria apareceria uma vez para cada produto que pertence a ela.$q$),
  ($q$sql-select-m2-e3$q$, $q$SELECT DISTINCT region FROM stores

Como há regiões com mais de uma loja, o DISTINCT é o que garante que cada região apareça só uma vez.$q$),
  ($q$sql-select-m2-e4$q$, $q$SELECT DISTINCT store_id, seller_id FROM sales

Com várias colunas, o DISTINCT compara a combinação completa: um par só some se loja e vendedor forem iguais aos de outra linha.$q$),
  ($q$sql-select-m2-e5$q$, $q$SELECT DISTINCT city, tier FROM customers

O DISTINCT considera o par (city, tier). Para ele, dois NULL contam como o mesmo valor, então cada combinação com cidade vazia aparece uma vez, como o enunciado pede.$q$),
  ($q$sql-select-m3-e1$q$, $q$SELECT product_id, name, unit_price * 1.10 AS preco_com_imposto FROM products

Uma expressão no SELECT cria uma coluna calculada linha a linha. Multiplicar por 1.10 soma os 10% ao preço original.$q$),
  ($q$sql-select-m3-e2$q$, $q$SELECT sale_id, total, quantity * unit_price AS valor_calculado FROM sales

A conta é feita em cada linha com os valores daquela venda, o que permite comparar lado a lado o total registrado e o recalculado.$q$),
  ($q$sql-select-m3-e3$q$, $q$SELECT name, unit_price, ROUND(unit_price * 0.80, 2) AS preco_promocional FROM products

Tirar 20% é o mesmo que ficar com 80% do preço. O ROUND com segundo argumento 2 limita o resultado a duas casas decimais.$q$),
  ($q$sql-select-m3-e4$q$, $q$SELECT sale_id, seller_id, ROUND(total * 0.07, 2) AS comissao FROM sales

7% é 0.07. A conta é feita por venda e o ROUND garante centavos, sem casas decimais sobrando.$q$),
  ($q$sql-select-m3-e5$q$, $q$SELECT sale_id, total, ROUND(total * 0.10, 2) AS imposto, ROUND(total * 1.10, 2) AS total_com_imposto FROM sales

O imposto é só a parcela de 10%; o total com imposto é o original mais essa parcela, ou seja, 110%. Cada coluna calculada precisa do seu próprio arredondamento e alias.$q$),
  ($q$sql-select-m4-e1$q$, $q$SELECT name, unit_price, unit_price * 6 AS preco_caixa FROM products

Multiplicar uma coluna por uma constante cria uma coluna calculada para cada produto. O alias deixa claro o que ela representa.$q$),
  ($q$sql-select-m4-e2$q$, $q$SELECT name, unit_price, ROUND(unit_price * 0.60, 2) AS custo, ROUND(unit_price - unit_price * 0.60, 2) AS margem FROM products

O alias custo não pode ser reutilizado no mesmo SELECT, por isso a margem repete a conta do custo. Se o custo é 60%, a margem corresponde aos 40% restantes.$q$),
  ($q$sql-select-m4-e3$q$, $q$SELECT sale_id, quantity, total, ROUND(quantity * 2.50 + total * 0.05, 2) AS frete FROM sales

As multiplicações são feitas antes da soma, então a expressão já soma as duas parcelas do frete sem precisar de parênteses extras.$q$),
  ($q$sql-select-m4-e4$q$, $q$SELECT sale_id, ROUND(total + quantity * 2.50 + total * 0.05, 2) AS total_com_frete, ROUND((total + quantity * 2.50 + total * 0.05) / quantity, 2) AS custo_por_unidade FROM sales

A divisão tem precedência sobre a soma. Sem os parênteses, só a última parcela seria dividida pela quantidade, e o custo por unidade sairia errado.$q$),
  ($q$sql-select-m4-e5$q$, $q$SELECT sale_id, 'Venda ' || sale_id || ': ' || quantity || ' un. do produto ' || product_id AS etiqueta FROM sales

O || converte os números em texto e cola os pedaços na ordem. Os espaços dentro dos textos fixos são parte do formato, então precisam estar dentro das aspas.$q$),
  ($q$sql-select-m5-e1$q$, $q$SELECT sale_id, quantity, quantity / 4.0 AS caixas FROM sales

Com 4.0 o divisor é decimal, então a divisão também é decimal: 3 / 4.0 = 0.75. Com 4, a divisão inteira jogaria fora a parte decimal e 3 / 4 daria 0.$q$),
  ($q$sql-select-m5-e2$q$, $q$SELECT name, unit_price, ROUND((unit_price - 5) * 1.10, 2) AS preco_final FROM products

Os parênteses fazem o desconto acontecer antes do imposto. Sem eles, o SQL calcularia 5 * 1.10 primeiro e subtrairia 5.50 do preço cheio.$q$),
  ($q$sql-select-m5-e3$q$, $q$SELECT name, unit_price, ROUND(unit_price / 1.10, 2) AS preco_sem_imposto FROM products

Se preço_final = base * 1.10, então base = preço_final / 1.10. Multiplicar por 0.90 tira 10% do preço final, que é mais do que o imposto somado sobre a base.$q$),
  ($q$sql-select-m5-e4$q$, $q$SELECT customer_id, CONCAT_WS(' - ', name, city) AS etiqueta FROM customers

CONCAT_WS ignora argumentos NULL e também não coloca o separador para eles, então quem não tem cidade recebe só o nome. Com name || ' - ' || city, essas etiquetas ficariam NULL.$q$),
  ($q$sql-select-m5-e5$q$, $q$SELECT sale_id, total, ROUND(total - total * 0.10 - total * 0.07, 2) AS valor_liquido FROM sales

As duas parcelas usam o total original, o que equivale a ficar com 83% do total. Aplicar um percentual sobre o resultado do outro (total * 0.90 * 0.93) daria um líquido maior que o correto.$q$),
  ($q$sql-filters-m1-e1$q$, $q$SELECT name, unit_price FROM products WHERE category = 'Poções' AND unit_price < 50

O WHERE mantém só as linhas em que as duas condições são verdadeiras. Textos são comparados entre aspas simples, com acentos e maiúsculas exatamente como estão na tabela.$q$),
  ($q$sql-filters-m1-e2$q$, $q$SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras') AND unit_price BETWEEN 90 AND 150

IN substitui uma sequência de OR sobre a mesma coluna, e BETWEEN inclui os dois limites. O AND entre eles exige as duas condições.$q$),
  ($q$sql-filters-m1-e3$q$, $q$SELECT name, category, unit_price FROM products WHERE category IN ('Pergaminhos', 'Poções') AND unit_price < 30

O IN resolve as duas categorias de uma vez, sem a armadilha de precedência que um OR solto criaria com o AND.$q$),
  ($q$sql-filters-m1-e4$q$, $q$SELECT name, category, unit_price FROM products WHERE category NOT IN ('Armas', 'Armaduras') AND unit_price > 100

NOT IN descarta as categorias da lista. Como category não tem valores nulos aqui, ele funciona sem surpresas.$q$),
  ($q$sql-filters-m1-e5$q$, $q$SELECT name, category, unit_price FROM products WHERE (category = 'Poções' AND unit_price < 30) OR (category = 'Artefatos' AND unit_price < 250)

Cada par entre parênteses descreve um kit, e o OR aceita o produto que satisfaz qualquer um deles. Misturar os limites numa condição só misturaria as regras dos dois kits.$q$),
  ($q$sql-filters-m2-e1$q$, $q$SELECT sale_id, total FROM sales WHERE store_id = 2 AND sale_date BETWEEN '2026-03-01' AND '2026-03-31'

Como sale_date é do tipo date (sem horário), BETWEEN do dia 1 ao dia 31 cobre o mês inteiro, incluindo as duas pontas.$q$),
  ($q$sql-filters-m2-e2$q$, $q$SELECT sale_id, sale_date, total FROM sales WHERE total > 500 AND seller_id IN (1, 5, 9)

IN (1, 5, 9) equivale a três comparações ligadas por OR, mas já fica isolado, então o AND com o total vale para todos os vendedores.$q$),
  ($q$sql-filters-m2-e3$q$, $q$SELECT sale_id, sale_date, quantity FROM sales WHERE store_id = 2 AND quantity >= 4

">=" inclui o próprio 4. Com ">" as vendas de exatamente 4 unidades ficariam de fora.$q$),
  ($q$sql-filters-m2-e4$q$, $q$SELECT sale_id, store_id, total FROM sales WHERE store_id IN (1, 2) AND sale_date BETWEEN '2026-02-01' AND '2026-02-14'

BETWEEN inclui as pontas, então do dia 1 ao dia 14 cobre exatamente a quinzena pedida.$q$),
  ($q$sql-filters-m2-e5$q$, $q$SELECT sale_id, store_id, total FROM sales WHERE sale_date BETWEEN '2026-03-01' AND '2026-03-31' AND store_id IN (2, 4) AND total NOT BETWEEN 100 AND 500

NOT BETWEEN 100 AND 500 equivale a total < 100 OR total > 500, mas sem o risco de precedência que esse OR solto traria junto dos outros AND.$q$),
  ($q$sql-filters-m3-e1$q$, $q$SELECT customer_id, name FROM customers WHERE city IS NULL

Qualquer comparação com = NULL resulta em desconhecido, e o WHERE descarta a linha. IS NULL é a forma correta de encontrar valores ausentes.$q$),
  ($q$sql-filters-m3-e2$q$, $q$SELECT customer_id, name FROM customers WHERE name LIKE '% V%'

O padrão '% V%' exige um espaço seguido de V, ou seja, uma palavra que não é a primeira começando com V. Com 'V%' você testaria o começo do nome inteiro, que é o primeiro nome.$q$),
  ($q$sql-filters-m3-e3$q$, $q$SELECT customer_id, name, city FROM customers WHERE tier = 'ouro' AND city IS NOT NULL

IS NOT NULL mantém só quem tem cidade. Comparações como city <> NULL nunca são verdadeiras e descartariam todo mundo.$q$),
  ($q$sql-filters-m3-e4$q$, $q$SELECT return_id, sale_id, refund FROM returns WHERE reason IS NULL

Mesmo padrão dos clientes sem cidade, agora na tabela returns: IS NULL encontra as devoluções sem motivo registrado.$q$),
  ($q$sql-filters-m3-e5$q$, $q$SELECT customer_id, name, city, tier FROM customers WHERE name LIKE '%a %' AND (city IS NULL OR tier = 'ouro')

O 'a' seguido de espaço marca o fim do primeiro nome. Sem os parênteses, o AND se ligaria só a city IS NULL e qualquer cliente ouro entraria, terminasse o nome com 'a' ou não.$q$),
  ($q$sql-filters-m4-e1$q$, $q$SELECT product_id, name FROM products WHERE category = 'Poções' AND (name LIKE 'Frasco%' OR name LIKE 'Tônico%')

O % no fim deixa qualquer coisa depois da palavra inicial. Os parênteses garantem que a condição de categoria valha para os dois padrões.$q$),
  ($q$sql-filters-m4-e2$q$, $q$SELECT sale_id, sale_date, store_id, customer_id, quantity FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10'

As datas do enunciado estão no formato dia/mês; no SQL elas viram 'AAAA-MM-DD'. BETWEEN inclui os dois extremos, como pedido.$q$),
  ($q$sql-filters-m4-e3$q$, $q$SELECT sale_id, store_id, quantity, ROUND(total * 0.20, 2) AS vale FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10' AND store_id NOT IN (2, 4)

O WHERE filtra as linhas do lote fora das lojas 2 e 4, e o SELECT calcula o vale para cada uma delas.$q$),
  ($q$sql-filters-m4-e4$q$, $q$SELECT DISTINCT customer_id FROM sales WHERE product_id IN (6, 7) AND sale_date BETWEEN '2026-02-10' AND '2026-04-10'

O WHERE escolhe as vendas do lote e o DISTINCT reduz o resultado a um customer_id por cliente.$q$),
  ($q$sql-filters-m4-e5$q$, $q$SELECT customer_id, name, city, tier FROM customers WHERE customer_id IN (1, 2, 9, 10, 15, 16) AND (tier = 'ouro' OR city IN ('Myrr', 'Thornwall'))

Os parênteses mantêm a lista de clientes atingidos valendo para as duas alternativas da visita. Sem eles, qualquer cliente ouro do reino entraria.$q$),
  ($q$sql-filters-m5-e1$q$, $q$SELECT customer_id, name, city FROM customers WHERE city <> 'Eldoria' OR city IS NULL

Comparar NULL com qualquer valor dá desconhecido, nunca verdadeiro. Por isso os clientes sem cidade precisam de um IS NULL explícito para entrar.$q$),
  ($q$sql-filters-m5-e2$q$, $q$SELECT name, category, unit_price FROM products WHERE category IN ('Poções', 'Pergaminhos') AND unit_price > 30

Escrito como category = 'Poções' OR category = 'Pergaminhos' AND unit_price > 30, o SQL leria o preço como parte só da condição dos pergaminhos. O IN agrupa as categorias e o filtro de preço vale para todas.$q$),
  ($q$sql-filters-m5-e3$q$, $q$SELECT sale_id, total FROM sales WHERE total > 490 AND total < 1050

BETWEEN 490 AND 1050 é o mesmo que >= 490 AND <= 1050, e traria as vendas de exatamente 490 e 1050. Com > e < os extremos ficam de fora.$q$),
  ($q$sql-filters-m5-e4$q$, $q$SELECT product_id, name FROM products WHERE name ILIKE '%cache%' OR name ILIKE '%janela%'

ILIKE ignora a caixa das letras, então 'cache' encontra 'Cache'. Os % dos dois lados permitem que a palavra esteja em qualquer parte do nome.$q$),
  ($q$sql-filters-m5-e5$q$, $q$SELECT name, category, unit_price FROM products WHERE category <> 'Poções' AND unit_price <= 100

Equivale a NOT (category = 'Poções' OR unit_price > 100). Ao negar um OR, ele vira AND e cada condição é invertida; trocar só os operadores e manter o OR deixaria passar quase tudo.$q$),
  ($q$sql-order-by-m1-e1$q$, $q$SELECT name, unit_price FROM products ORDER BY unit_price DESC LIMIT 5

O ORDER BY roda antes do LIMIT: primeiro os produtos são ordenados do mais caro ao mais barato, depois só as 5 primeiras linhas ficam. Sem DESC, a ordem seria crescente e você pegaria os mais baratos.$q$),
  ($q$sql-order-by-m1-e2$q$, $q$SELECT name, unit_price FROM products WHERE category = 'Poções' ORDER BY unit_price LIMIT 3

O WHERE deixa só as poções, o ORDER BY sem DESC coloca as mais baratas no topo e o LIMIT 3 fica com elas.$q$),
  ($q$sql-order-by-m1-e3$q$, $q$SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras') ORDER BY unit_price

O ORDER BY ordena todas as linhas que passaram pelo WHERE. Como é do mais barato para o mais caro, a ordem crescente padrão basta.$q$),
  ($q$sql-order-by-m1-e4$q$, $q$SELECT category, name, unit_price FROM products ORDER BY category, unit_price DESC

A segunda coluna do ORDER BY só desempata linhas com o mesmo valor na primeira. O DESC vale apenas para unit_price; category continua em ordem alfabética.$q$),
  ($q$sql-order-by-m1-e5$q$, $q$SELECT name, unit_price FROM products ORDER BY unit_price DESC LIMIT 3 OFFSET 3

OFFSET 3 descarta as posições 1 a 3, e LIMIT 3 pega as posições 4, 5 e 6. Um OFFSET 4 pularia também o 4º colocado.$q$),
  ($q$sql-order-by-m2-e1$q$, $q$SELECT name, hired_on FROM sellers ORDER BY hired_on

Datas são comparadas cronologicamente: a ordem crescente vai da mais antiga para a mais recente, que é exatamente a ordem de antiguidade.$q$),
  ($q$sql-order-by-m2-e2$q$, $q$SELECT name, tier, joined_on FROM customers ORDER BY tier, joined_on DESC

tier ordena os grupos em ordem alfabética, e joined_on DESC ordena cada grupo do cadastro mais recente para o mais antigo.$q$),
  ($q$sql-order-by-m2-e3$q$, $q$SELECT name, opened_on FROM stores ORDER BY opened_on

A loja mais antiga é a que abriu primeiro, ou seja, a de menor opened_on. A ordem crescente padrão resolve.$q$),
  ($q$sql-order-by-m2-e4$q$, $q$SELECT store_id, name, hired_on FROM sellers ORDER BY store_id, hired_on DESC

store_id cria os blocos por loja, e hired_on DESC põe o contratado mais recente no topo de cada bloco.$q$),
  ($q$sql-order-by-m2-e5$q$, $q$SELECT name, city, joined_on FROM customers WHERE city IS NOT NULL ORDER BY city, joined_on

O WHERE descarta os cadastros sem cidade e o ORDER BY organiza por cidade e, dentro dela, por data de cadastro. Sem o filtro, os NULL apareceriam no fim da lista.$q$),
  ($q$sql-order-by-m3-e1$q$, $q$SELECT sale_id, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total DESC LIMIT 3

O intervalo fechado no início e aberto no fim cobre o mês inteiro sem depender do último dia. O ORDER BY DESC com LIMIT 3 pega as maiores vendas.$q$),
  ($q$sql-order-by-m3-e2$q$, $q$SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date, sale_id LIMIT 5

Quando duas vendas têm a mesma data, só o desempate por sale_id garante uma ordem fixa. Sem ele, o banco pode devolver as vendas do mesmo dia em qualquer ordem.$q$),
  ($q$sql-order-by-m3-e3$q$, $q$SELECT sale_id, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total LIMIT 3

A ordem crescente coloca as menores vendas no topo, e o LIMIT 3 fica com elas.$q$),
  ($q$sql-order-by-m3-e4$q$, $q$SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date DESC, sale_id DESC LIMIT 5

DESC precisa ser escrito em cada coluna. ORDER BY sale_date DESC, sale_id deixaria o desempate crescente, contrário ao pedido.$q$),
  ($q$sql-order-by-m3-e5$q$, $q$SELECT sale_id, quantity, total FROM sales WHERE seller_id = 3 ORDER BY quantity DESC, total DESC

O total só é usado para ordenar vendas com a mesma quantidade. Cada critério precisa do seu próprio DESC.$q$),
  ($q$sql-order-by-m4-e1$q$, $q$SELECT sale_id, sale_date, total FROM sales WHERE store_id = 5 ORDER BY total DESC LIMIT 5

WHERE, ORDER BY e LIMIT trabalham em sequência: filtrar a loja, ordenar pelo total e cortar as 5 primeiras.$q$),
  ($q$sql-order-by-m4-e2$q$, $q$SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE category IN ('Armas', 'Armaduras') ORDER BY preco_com_imposto DESC

Diferente do WHERE, o ORDER BY enxerga os aliases do SELECT. Ordenar por unit_price daria a mesma sequência, mas usar o alias deixa claro o critério.$q$),
  ($q$sql-order-by-m4-e3$q$, $q$SELECT name, tier, joined_on FROM customers WHERE tier IN ('prata', 'ouro') AND city IS NOT NULL ORDER BY joined_on DESC LIMIT 3

Os clientes mais novos são os de cadastro mais recente, por isso joined_on DESC. O WHERE garante que só os níveis certos, com cidade, entrem no ranking.$q$),
  ($q$sql-order-by-m4-e4$q$, $q$SELECT sale_id, sale_date, total FROM sales WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01' ORDER BY sale_date, sale_id LIMIT 5 OFFSET 5

A página n começa depois de (n - 1) x 5 linhas, então a 2ª página usa OFFSET 5. O desempate por sale_id garante que nenhuma venda pule de página entre consultas.$q$),
  ($q$sql-order-by-m4-e5$q$, $q$SELECT sale_id, sale_date, quantity, total FROM sales WHERE sale_date >= '2026-04-01' AND quantity >= 3 ORDER BY total DESC, sale_date DESC LIMIT 5

Como há vendas com o mesmo total, só o segundo critério define a ordem entre elas. Venda mais recente é a de data maior, por isso sale_date DESC.$q$),
  ($q$sql-order-by-m5-e1$q$, $q$SELECT name, city FROM customers ORDER BY city NULLS FIRST, name

O PostgreSQL trata NULL como maior que qualquer valor, então na ordem crescente os vazios ficariam no fim. NULLS FIRST inverte só isso, e name desempata dentro de cada cidade e também entre os sem cidade.$q$),
  ($q$sql-order-by-m5-e2$q$, $q$SELECT sale_id, quantity, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY quantity DESC, total DESC LIMIT 3

Sem o desempate, o banco escolheria arbitrariamente 3 das vendas de 5 unidades. Com total DESC, ficam as de maior valor entre elas.$q$),
  ($q$sql-order-by-m5-e3$q$, $q$SELECT category, name, unit_price FROM products ORDER BY category DESC, unit_price DESC

ORDER BY category, unit_price DESC deixaria category em ordem crescente. Cada coluna do ORDER BY tem sua própria direção, e o padrão é ASC.$q$),
  ($q$sql-order-by-m5-e4$q$, $q$SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE unit_price * 1.10 > 100 ORDER BY preco_com_imposto

O WHERE precisa da expressão completa porque o alias ainda não existe nessa etapa. Filtrar por unit_price > 100 deixaria de fora produtos que só passam de 100 com o imposto.$q$),
  ($q$sql-order-by-m5-e5$q$, $q$SELECT sale_id, total FROM sales WHERE store_id = 6 ORDER BY total DESC LIMIT 5 OFFSET 5

OFFSET conta linhas puladas, não a posição inicial: OFFSET 5 pula as posições 1 a 5 e começa na 6. OFFSET 6 pularia a 6ª posição.$q$),
  ($q$sql-text-m1-e1$q$, $q$SELECT name, UPPER(city) AS cidade
FROM stores

UPPER devolve uma cópia do texto em maiúsculas sem alterar o que está gravado na tabela. LOWER faz o caminho inverso, e as duas são úteis para comparar textos sem depender de como foram digitados.$q$),
  ($q$sql-text-m1-e2$q$, $q$SELECT name, LENGTH(name) AS tamanho
FROM products
WHERE category = 'Armas'

LENGTH conta todos os caracteres, incluindo espaços e letras acentuadas (cada uma conta como 1). O filtro do WHERE continua funcionando como antes: a função só é aplicada às linhas que sobraram.$q$),
  ($q$sql-text-m1-e3$q$, $q$SELECT customer_id, legacy_code,
       SUBSTRING(legacy_code FROM 3) AS numero
FROM customers

Sem o FOR, SUBSTRING vai da posição inicial até o fim do texto. Como as posições começam em 1, 'S' é a 1, '-' é a 2 e o número começa na 3. A forma SUBSTRING(texto, 3) é equivalente.$q$),
  ($q$sql-text-m1-e4$q$, $q$SELECT name, unit_price,
       CAST(unit_price AS integer) AS preco_inteiro
FROM products
WHERE category = 'Poções'

No PostgreSQL, converter numeric para integer arredonda para o inteiro mais próximo (45.50 vira 46 e 27.30 vira 27), não apenas corta os centavos. unit_price::integer faz exatamente a mesma conversão.$q$),
  ($q$sql-text-m1-e5$q$, $q$TRIM tira os dois espaços do início e os dois do fim, e sobra 'Mapa das Tabelas'. São 4 + 3 + 7 letras mais 2 espaços internos, total 16. Sem o TRIM, o LENGTH contaria também os 4 espaços das pontas e daria 20.$q$),
  ($q$sql-text-m2-e1$q$, $q$SELECT customer_id, name,
       LOWER(REPLACE(name, ' ', '.')) AS login
FROM customers

As funções se aninham de dentro para fora: REPLACE troca cada espaço por ponto e LOWER passa o resultado para minúsculas. A ordem poderia ser invertida, LOWER por dentro e REPLACE por fora, com o mesmo resultado.$q$),
  ($q$sql-text-m2-e2$q$, $q$SELECT name
FROM sellers
WHERE LENGTH(name) <= 4
ORDER BY name

O WHERE aceita qualquer expressão, inclusive o resultado de uma função. "No máximo 4" inclui o 4, por isso o operador é <=.$q$),
  ($q$sql-text-m2-e3$q$, $q$SELECT sale_id, sale_date,
       LEFT(CAST(sale_date AS text), 7) AS mes
FROM sales
WHERE seller_id = 9

O CAST transforma a data em texto no formato ISO 'AAAA-MM-DD', e os 7 primeiros caracteres são o ano, o hífen e o mês. SUBSTRING(sale_date::text FROM 1 FOR 7) chega ao mesmo resultado.$q$),
  ($q$sql-text-m2-e4$q$, $q$SELECT order_id, client_code,
       CAST(SUBSTRING(client_code FROM 3) AS integer) AS numero
FROM south_orders
WHERE CAST(SUBSTRING(client_code FROM 3) AS integer) > 112
ORDER BY numero

O alias numero não existe ainda quando o WHERE roda, por isso a expressão é repetida no filtro; no ORDER BY o alias já pode ser usado. Converter para integer garante comparação numérica, e não alfabética.$q$),
  ($q$sql-text-m2-e5$q$, $q$SUBSTRING devolve texto, e texto é ordenado como num dicionário: '10' e '100' começam com '1', que vem antes de '9'. Convertendo com CAST(SUBSTRING(codigo FROM 3) AS integer), a ordenação passa a ser numérica: 9, 10, 100. DESC apenas inverteria a ordem alfabética.$q$),
  ($q$sql-text-m3-e1$q$, $q$SELECT store_id, UPPER(SUBSTRING(city FROM 1 FOR 3)) AS sigla
FROM stores

SUBSTRING(city, 0, 3) pede as posições 0, 1 e 2; como a posição 0 não existe, sobram só 2 letras. Começando em 1, as três primeiras letras entram. LEFT(city, 3) é um atalho equivalente.$q$),
  ($q$sql-text-m3-e2$q$, $q$SELECT return_id,
       CONCAT_WS(': ', 'Devolução ' || return_id, reason) AS etiqueta
FROM returns

O || propaga o NULL: basta um pedaço vazio para a etiqueta inteira sumir. CONCAT_WS ignora os argumentos NULL e só coloca o separador entre valores que existem, então sem motivo não sobra o ': ' pendurado.$q$),
  ($q$sql-text-m3-e3$q$, $q$SELECT product_id, name,
       UPPER(LEFT(category, 3)) || '-' || product_id AS codigo
FROM products
WHERE unit_price > 100

O || converte o product_id para texto automaticamente quando o outro lado já é texto. Armas e Armaduras geram o mesmo prefixo 'ARM', e é o id que torna cada código único.$q$),
  ($q$sql-text-m3-e4$q$, $q$TRIM remove o espaço do fim de 'eldoria ' e LOWER iguala a caixa de 'ELDORIA' e 'Eldoria'; juntas, as três grafias viram 'eldoria'. Só LOWER deixa o espaço e falha em 'eldoria '. Só TRIM não resolve a caixa. UPPER(city) nunca será igual a 'Eldoria', que tem minúsculas.$q$),
  ($q$sql-text-m3-e5$q$, $q$SELECT sale_id,
       'PEDIDO ' || sale_id || ' | ' || quantity || ' UN | R$ ' || ROUND(total * 1.05, 2) AS etiqueta
FROM sales
WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01'
  AND quantity >= 4
ORDER BY sale_id

O ROUND precisa acontecer antes da concatenação: depois que o número vira texto, não dá mais para arredondar. Os espaços dentro das aspas fazem parte do formato e precisam estar exatamente iguais.$q$),
  ($q$sql-group-by-m1-e1$q$, $q$SELECT store_id, COUNT(*) AS qtd_vendas FROM sales GROUP BY store_id

O GROUP BY forma um grupo por loja e o COUNT(*) conta as linhas (vendas) de cada grupo. Toda coluna do SELECT que não é agregada precisa estar no GROUP BY.$q$),
  ($q$sql-group-by-m1-e2$q$, $q$SELECT category, COUNT(*) AS qtd_produtos, AVG(unit_price) AS preco_medio FROM products GROUP BY category

Um mesmo GROUP BY pode alimentar várias agregações: o COUNT conta os produtos e o AVG tira a média de preço dentro de cada categoria.$q$),
  ($q$sql-group-by-m1-e3$q$, $q$SELECT store_id, SUM(quantity) AS itens_vendidos FROM sales GROUP BY store_id

COUNT(*) contaria vendas; SUM(quantity) soma as unidades de todas as vendas da loja, que é o volume de mercadoria.$q$),
  ($q$sql-group-by-m1-e4$q$, $q$SELECT store_id, SUM(total) AS faturamento, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY store_id

O ticket médio é a média do valor por venda. O ROUND envolve a agregação, porque arredonda o resultado final de cada grupo.$q$),
  ($q$sql-group-by-m1-e5$q$, $q$SELECT store_id, COUNT(DISTINCT customer_id) AS clientes_distintos, COUNT(DISTINCT product_id) AS produtos_distintos FROM sales GROUP BY store_id

COUNT(customer_id) contaria uma vez por venda, repetindo clientes. O DISTINCT dentro do COUNT elimina as repetições antes de contar.$q$),
  ($q$sql-group-by-m2-e1$q$, $q$SELECT seller_id, COUNT(*) AS qtd, MAX(total) AS maior_venda FROM sales GROUP BY seller_id

COUNT(*) conta as vendas do grupo e MAX(total) devolve o maior valor dele, tudo numa linha por vendedor.$q$),
  ($q$sql-group-by-m2-e2$q$, $q$SELECT store_id, MIN(total) AS menor, MAX(total) AS maior FROM sales GROUP BY store_id

MIN e MAX percorrem as vendas de cada grupo e devolvem o menor e o maior total da loja.$q$),
  ($q$sql-group-by-m2-e3$q$, $q$SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id

SUM soma os totais dentro de cada grupo, resultando no faturamento de cada vendedor.$q$),
  ($q$sql-group-by-m2-e4$q$, $q$SELECT seller_id, SUM(quantity) AS unidades, ROUND(AVG(total), 2) AS media_venda FROM sales GROUP BY seller_id

Cada agregação usa a coluna certa: quantity para unidades, total para o valor médio por venda.$q$),
  ($q$sql-group-by-m2-e5$q$, $q$SELECT seller_id, COUNT(*) AS qtd, SUM(total) AS faturamento FROM sales WHERE sale_date >= '2026-04-01' GROUP BY seller_id

O WHERE roda antes do agrupamento: só as vendas a partir de abril formam os grupos, e o COUNT e o SUM refletem esse período.$q$),
  ($q$sql-group-by-m3-e1$q$, $q$SELECT customer_id, COUNT(*) AS compras FROM sales GROUP BY customer_id HAVING COUNT(*) >= 8

O WHERE filtra linhas antes do agrupamento e não enxerga contagens. O HAVING filtra os grupos já formados, por isso é ele que testa o número de compras.$q$),
  ($q$sql-group-by-m3-e2$q$, $q$SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id HAVING SUM(total) > 3500

O HAVING repete a agregação (SUM(total)) porque o filtro é sobre o faturamento do grupo, não sobre uma venda isolada.$q$),
  ($q$sql-group-by-m3-e3$q$, $q$SELECT customer_id, SUM(total) AS gasto_total FROM sales GROUP BY customer_id HAVING SUM(total) > 3000

A condição é sobre o gasto acumulado do cliente, por isso fica no HAVING, depois do agrupamento.$q$),
  ($q$sql-group-by-m3-e4$q$, $q$SELECT product_id, SUM(quantity) AS unidades FROM sales GROUP BY product_id HAVING SUM(quantity) >= 25

O HAVING com >= inclui os produtos que chegaram exatamente a 25 unidades.$q$),
  ($q$sql-group-by-m3-e5$q$, $q$SELECT customer_id, COUNT(*) AS compras, ROUND(AVG(total), 2) AS ticket_medio FROM sales GROUP BY customer_id HAVING COUNT(*) >= 5 AND AVG(total) > 350

As duas condições são sobre o grupo, então ambas ficam no HAVING. O filtro usa a média sem arredondar; o ROUND serve só para a exibição.$q$),
  ($q$sql-group-by-m4-e1$q$, $q$SELECT product_id, SUM(quantity) AS unidades, SUM(total) AS faturamento FROM sales GROUP BY product_id ORDER BY faturamento DESC LIMIT 5

O ORDER BY roda depois do agrupamento, então ordena os produtos pelo faturamento já somado. O LIMIT fica com os 5 primeiros.$q$),
  ($q$sql-group-by-m4-e2$q$, $q$SELECT store_id, COUNT(*) AS qtd, SUM(total) AS faturamento FROM sales WHERE sale_date >= '2026-04-01' GROUP BY store_id HAVING SUM(total) > 2500 ORDER BY faturamento DESC

A ordem lógica é WHERE, GROUP BY, HAVING, ORDER BY. O faturamento testado no HAVING já considera só as vendas do período.$q$),
  ($q$sql-group-by-m4-e3$q$, $q$SELECT category, COUNT(*) AS qtd_premium, ROUND(AVG(unit_price), 2) AS preco_medio FROM products WHERE unit_price > 50 GROUP BY category HAVING COUNT(*) >= 2

O WHERE deixa só os produtos premium, então tanto a contagem quanto a média do grupo são só deles. O HAVING descarta as categorias com menos de 2.$q$),
  ($q$sql-group-by-m4-e4$q$, $q$SELECT customer_id, COUNT(*) AS compras, COUNT(DISTINCT product_id) AS produtos_distintos, SUM(total) AS gasto_total FROM sales GROUP BY customer_id HAVING COUNT(DISTINCT product_id) >= 6 AND SUM(total) > 2000 ORDER BY gasto_total DESC LIMIT 5

Produtos diferentes exige COUNT(DISTINCT), porque COUNT(*) contaria compras repetidas do mesmo produto. O HAVING filtra antes do ORDER BY e do LIMIT, então o top 5 é só entre os qualificados.$q$),
  ($q$sql-group-by-m4-e5$q$, $q$SELECT seller_id, COUNT(*) AS vendas, ROUND(AVG(total), 2) AS ticket_medio, SUM(quantity) AS unidades FROM sales GROUP BY seller_id HAVING COUNT(*) >= 10 ORDER BY ticket_medio DESC

O HAVING descarta quem tem menos de 10 vendas, e só então o ORDER BY monta o ranking. Sem o HAVING, vendedores com poucas vendas e ticket alto distorceriam o ranking.$q$),
  ($q$sql-group-by-m5-e1$q$, $q$SELECT tier, COUNT(*) AS clientes, COUNT(city) AS com_cidade, COUNT(*) - COUNT(city) AS sem_cidade FROM customers GROUP BY tier

COUNT(coluna) pula os NULL, então COUNT(city) conta só quem tem cidade. Subtraindo do total, sobram os sem cidade.$q$),
  ($q$sql-group-by-m5-e2$q$, $q$SELECT product_id, COUNT(*) AS vendas, COUNT(DISTINCT customer_id) AS clientes FROM sales GROUP BY product_id HAVING COUNT(DISTINCT customer_id) < COUNT(*)

Se cada venda fosse de um cliente diferente, as duas contagens seriam iguais. Quando há menos clientes do que vendas, pelo menos um cliente repetiu a compra.$q$),
  ($q$sql-group-by-m5-e3$q$, $q$SELECT store_id, SUM(total) AS faturamento FROM sales WHERE total >= 300 GROUP BY store_id HAVING SUM(total) > 4200

O WHERE tira as vendas pequenas antes do agrupamento, então a soma já considera só as de 300 ou mais. O HAVING testa essa soma.$q$),
  ($q$sql-group-by-m5-e4$q$, $q$SELECT store_id, ROUND(SUM(total) / SUM(quantity), 2) AS preco_medio_unidade FROM sales GROUP BY store_id

SUM(total) / SUM(quantity) é uma média ponderada pela quantidade. AVG(unit_price) dá o mesmo peso a cada venda, por menor que seja. Como total é numeric, a divisão já mantém as casas decimais.$q$),
  ($q$sql-group-by-m5-e5$q$, $q$SELECT seller_id, ROUND(SUM(quantity) * 1.0 / COUNT(*), 2) AS itens_por_venda FROM sales GROUP BY seller_id

O * 1.0 converte o numerador para decimal, então a divisão mantém as casas. Sem ele, SUM(quantity) / COUNT(*) seria divisão inteira e o ROUND chegaria tarde, com os decimais já perdidos.$q$),
  ($q$sql-join-m1-e1$q$, $q$SELECT s.sale_id, p.name AS product_name
FROM sales s
JOIN products p ON p.product_id = s.product_id

O JOIN casa cada venda com o produto de mesmo product_id, e assim o nome do produto fica disponível ao lado do sale_id. Os apelidos s e p deixam claro de qual tabela vem cada coluna.$q$),
  ($q$sql-join-m1-e2$q$, $q$SELECT se.name AS seller_name, st.name AS store_name
FROM sellers se
JOIN stores st ON st.store_id = se.store_id

O store_id do vendedor aponta para a loja. Como as duas tabelas têm a coluna name, os prefixos se. e st. dizem qual nome é qual, e os aliases deixam o resultado legível.$q$),
  ($q$sql-join-m1-e3$q$, $q$SELECT s.sale_id, se.name AS seller_name, s.total
FROM sales s
JOIN sellers se ON se.seller_id = s.seller_id

Cada venda encontra exatamente um vendedor pelo seller_id, então o resultado continua com uma linha por venda. Cuidado para não ligar pela loja: vários vendedores dividem a mesma loja.$q$),
  ($q$sql-join-m1-e4$q$, $q$SELECT s.sale_id, c.name AS customer_name, p.name AS product_name
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
JOIN products p ON p.product_id = s.product_id

A venda é o centro: ela guarda as duas chaves, então cada JOIN traz um lado. Como cada chave encontra exatamente uma linha, o resultado continua com uma linha por venda.$q$),
  ($q$sql-join-m1-e5$q$, $q$SELECT s.sale_id, s.sale_date, se.name AS seller_name, st.city AS store_city
FROM sales s
JOIN sellers se ON se.seller_id = s.seller_id
JOIN stores st ON st.store_id = s.store_id
WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01'

Os JOINs trazem os nomes e o WHERE corta o período. O intervalo meio aberto (>= dia 1, < dia 1 do mês seguinte) pega o mês inteiro sem depender de quantos dias ele tem.$q$),
  ($q$sql-join-m1-e6$q$, $q$SELECT s.sale_id, c.name AS customer_name, p.name AS product_name, st.name AS store_name
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
JOIN products p ON p.product_id = s.product_id
JOIN stores st ON st.store_id = s.store_id
WHERE s.quantity >= 4

Cada JOIN traduz um id em um nome sem multiplicar linhas, porque cada venda aponta para exatamente um cliente, um produto e uma loja. O filtro fica no WHERE e a fronteira "4 ou mais" pede >=.$q$),
  ($q$sql-join-m2-e1$q$, $q$SELECT p.category, SUM(s.total) AS faturamento
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category

O JOIN leva a categoria até cada venda e o GROUP BY junta as vendas da mesma categoria numa linha só, onde o SUM soma o total.$q$),
  ($q$sql-join-m2-e2$q$, $q$SELECT st.region, SUM(s.total) AS faturamento
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region

Cada venda herda a região da sua loja pelo JOIN. Como uma região tem mais de uma loja, agrupar por região soma as vendas de todas elas.$q$),
  ($q$sql-join-m2-e3$q$, $q$SELECT se.name AS seller_name, SUM(s.total) AS faturamento
FROM sales s
JOIN sellers se ON se.seller_id = s.seller_id
GROUP BY se.name

O JOIN troca o seller_id pelo nome e o GROUP BY junta todas as vendas de cada vendedor numa linha com a soma.$q$),
  ($q$sql-join-m2-e4$q$, $q$SELECT p.name AS product_name, SUM(s.quantity) AS unidades
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.name

Unidades vendidas são a soma de quantity, não a contagem de vendas: uma venda pode levar várias unidades.$q$),
  ($q$sql-join-m2-e5$q$, $q$SELECT st.region, p.category, SUM(s.total) AS faturamento
FROM sales s
JOIN stores st ON st.store_id = s.store_id
JOIN products p ON p.product_id = s.product_id
GROUP BY st.region, p.category

Agrupar por duas colunas cria uma linha para cada combinação que aparece nos dados, e só aparecem as combinações com vendas, como o enunciado pede.$q$),
  ($q$sql-join-m2-e6$q$, $q$SELECT c.tier, SUM(s.total) AS faturamento
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.tier
ORDER BY faturamento DESC

O JOIN leva o nível de cada cliente para a linha da venda; o GROUP BY então soma por nível. Somar a coluna total da venda (e não o preço de tabela do catálogo) mede o que realmente foi pago.$q$),
  ($q$sql-join-m3-e1$q$, $q$SELECT c.customer_id, c.name
FROM customers c
LEFT JOIN sales s ON s.customer_id = c.customer_id
WHERE s.sale_id IS NULL

Esse é o anti-join: o LEFT JOIN preserva os clientes sem venda com NULL no lado de sales, e o IS NULL fica só com eles. Com INNER JOIN esses clientes sumiriam antes do filtro.$q$),
  ($q$sql-join-m3-e2$q$, $q$SELECT r.return_id, p.name AS product_name, c.name AS customer_name
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id
JOIN products p ON p.product_id = s.product_id
JOIN customers c ON c.customer_id = s.customer_id

A venda é a ponte: a devolução chega a ela pelo sale_id e dela saem o produto e o cliente. Sem passar por sales não existe ligação entre returns e as outras tabelas.$q$),
  ($q$sql-join-m3-e3$q$, $q$SELECT c.customer_id, c.name, COUNT(s.sale_id) AS compras
FROM customers c
LEFT JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.customer_id, c.name

O LEFT JOIN mantém quem nunca comprou com uma linha de NULL. COUNT(s.sale_id) não conta esse NULL e dá 0; COUNT(*) contaria a linha e daria 1.$q$),
  ($q$sql-join-m3-e4$q$, $q$SELECT s.sale_id, s.total, r.refund
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
WHERE s.seller_id = 1

O LEFT JOIN preserva cada venda e preenche refund só quando há devolução. Filtrar seller_id no WHERE é seguro porque a coluna é da tabela da esquerda, que nunca vem NULL.$q$),
  ($q$sql-join-m3-e5$q$, $q$SELECT p.name AS product_name, COUNT(r.return_id) AS devolucoes
FROM products p
LEFT JOIN sales s ON s.product_id = p.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.name

Os dois LEFT JOINs mantêm cada produto mesmo sem vendas ou sem devoluções, e COUNT(r.return_id) ignora os NULL, devolvendo 0. Trocar o segundo por INNER JOIN eliminaria os produtos sem devolução.$q$),
  ($q$sql-join-m3-e6$q$, $q$SELECT se.seller_id, se.name AS seller_name, COUNT(r.return_id) AS devolucoes
FROM sellers se
LEFT JOIN sales s ON s.seller_id = se.seller_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY se.seller_id, se.name

Os dois LEFT JOIN mantêm todos os vendedores. Contar a coluna da tabela da direita (r.return_id) dá 0 quando não há par; COUNT(*) contaria a linha única que o LEFT JOIN preserva.$q$),
  ($q$sql-join-m4-e1$q$, $q$SELECT r.return_id, r.returned_on, st.name AS store_name, se.name AS seller_name
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id
JOIN stores st ON st.store_id = s.store_id
JOIN sellers se ON se.seller_id = s.seller_id

A venda é o elo que leva a devolução até a loja e o vendedor. Cada chave casa com uma linha só, então continua uma linha por devolução.$q$),
  ($q$sql-join-m4-e2$q$, $q$SELECT st.region, COUNT(*) AS devolucoes, SUM(r.refund) AS reembolsado
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region

Partindo de returns, cada linha é uma devolução, então COUNT(*) conta devoluções. O valor reembolsado é refund, não o total da venda.$q$),
  ($q$sql-join-m4-e3$q$, $q$SELECT p.category, COUNT(s.sale_id) AS vendas, COUNT(r.return_id) AS devolucoes
FROM sales s
JOIN products p ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.category

O LEFT JOIN mantém as vendas sem devolução. Como COUNT(coluna) ignora NULL, contar r.return_id dá só as devoluções, enquanto s.sale_id conta todas as vendas.$q$),
  ($q$sql-join-m4-e4$q$, $q$SELECT se.name AS seller_name, SUM(s.total) AS faturamento, SUM(r.refund) AS reembolsado
FROM sellers se
JOIN sales s ON s.seller_id = se.seller_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY se.name
HAVING COUNT(r.return_id) >= 1
ORDER BY reembolsado DESC

O LEFT JOIN garante que o faturamento some todas as vendas. Se o filtro de devolução fosse um INNER JOIN, o faturamento somaria só as vendas devolvidas. O HAVING escolhe os vendedores depois da agregação.$q$),
  ($q$sql-join-m4-e5$q$, $q$SELECT c.name AS customer_name, COUNT(DISTINCT st.region) AS regioes
FROM customers c
JOIN sales s ON s.customer_id = c.customer_id
JOIN stores st ON st.store_id = s.store_id
GROUP BY c.name
HAVING COUNT(DISTINCT st.region) = 4

COUNT(DISTINCT) conta cada região uma vez só, não importa quantas compras o cliente fez nela. O HAVING filtra depois de agrupar, que é quando a contagem existe.$q$),
  ($q$sql-join-m4-e6$q$, $q$SELECT st.name AS store_name,
       SUM(s.total) AS faturamento,
       COALESCE(SUM(r.refund), 0) AS reembolsado,
       ROUND(100.0 * COALESCE(SUM(r.refund), 0) / SUM(s.total), 2) AS pct_reembolsado
FROM stores st
JOIN sales s ON s.store_id = st.store_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY st.name
ORDER BY pct_reembolsado DESC

O LEFT JOIN preserva todas as vendas no denominador e só acrescenta o reembolso onde existe. Como cada venda tem no máximo uma devolução, as duas somas convivem na mesma consulta sem fan-out.$q$),
  ($q$sql-join-m5-e1$q$, $q$SELECT se.name AS seller_name, COUNT(s.sale_id) AS vendas_abril
FROM sellers se
LEFT JOIN sales s ON s.seller_id = se.seller_id
  AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01'
GROUP BY se.name

Com o filtro no ON, um vendedor sem vendas em abril continua com uma linha de NULL e COUNT(s.sale_id) dá 0. No WHERE, o teste sobre s.sale_date eliminaria essa linha, e o LEFT JOIN viraria INNER JOIN.$q$),
  ($q$sql-join-m5-e2$q$, $q$SELECT st.name AS store_name, COUNT(DISTINCT se.seller_id) AS vendedores, SUM(s.total) AS faturamento
FROM stores st
JOIN sellers se ON se.store_id = st.store_id
JOIN sales s ON s.seller_id = se.seller_id
GROUP BY st.name

Ligando cada venda ao seu vendedor, cada venda aparece uma única vez e o SUM fica correto. Depois do JOIN há uma linha por venda, por isso os vendedores precisam de COUNT(DISTINCT). Ligar as vendas pelo store_id da loja repetiria cada venda para cada vendedor.$q$),
  ($q$sql-join-m5-e3$q$, $q$SELECT p.name AS product_name
FROM products p
LEFT JOIN sales s ON s.product_id = p.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.name
HAVING COUNT(r.return_id) = 0

O WHERE r.return_id IS NULL ainda deixaria passar o produto que tem uma devolução, por causa das outras vendas dele sem devolução. Agrupando por produto, o HAVING verifica que o produto não tem nenhuma devolução.$q$),
  ($q$sql-join-m5-e4$q$, $q$SELECT c.name AS customer_name, st.name AS store_name
FROM customers c
LEFT JOIN stores st ON st.city = c.city

A condição de junção pode usar qualquer coluna, não só ids. Com INNER JOIN os clientes sem cidade sumiriam, porque NULL = qualquer coisa nunca é verdadeiro; o LEFT JOIN os mantém com store_name NULL.$q$),
  ($q$sql-join-m5-e5$q$, $q$SELECT st.region, COUNT(DISTINCT st.store_id) AS lojas, COUNT(*) AS vendas, SUM(s.total) AS faturamento
FROM stores st
JOIN sales s ON s.store_id = st.store_id
GROUP BY st.region

O JOIN muda a granularidade para uma linha por venda. COUNT(*) passa a contar vendas, e para contar lojas é preciso COUNT(DISTINCT st.store_id).$q$),
  ($q$sql-join-m5-e6$q$, $q$A multiplicação vem de ligar duas relações 1:N (vendedores e vendas) pela mesma loja: cada venda aparece uma vez por vendedor. SUM(DISTINCT) tenta esconder o sintoma deduplicando valores, e por isso apaga vendas legítimas de mesmo total. A correção é pré-agregar cada lado ou não juntar o que não precisa.$q$),
  ($q$sql-multi-join-m1-e1$q$, $q$SELECT r.return_id, c.tier, p.category, st.region
FROM returns r
JOIN sales s      ON s.sale_id = r.sale_id
JOIN customers c  ON c.customer_id = s.customer_id
JOIN products p   ON p.product_id = s.product_id
JOIN stores st    ON st.store_id = s.store_id

Cada devolução encontra uma única venda, e cada venda encontra um único cliente, produto e loja, então o resultado mantém uma linha por devolução. Cinco tabelas, quatro condições de junção: cada JOIN precisa da sua própria chave.$q$),
  ($q$sql-multi-join-m1-e2$q$, $q$SELECT n.order_id, c.name AS customer_name, ci.name AS city_name, r.name AS region_name
FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
JOIN cities ci   ON ci.city_id = c.city_id
JOIN regions r   ON r.region_id = ci.region_id

Diferente de uma estrela em volta da venda, aqui a cadeia anda em fila: a cidade só se liga ao cliente e a região só à cidade. Os aliases de coluna resolvem os três name do resultado.$q$),
  ($q$sql-multi-join-m1-e3$q$, $q$SELECT r.name AS region_name, SUM(s.amount) AS faturamento_sul
FROM south_orders s
JOIN customers c ON c.legacy_code = s.client_code
JOIN cities ci   ON ci.city_id = c.city_id
JOIN regions r   ON r.region_id = ci.region_id
GROUP BY r.name

A ponte entre os arquivos é o código antigo, guardado em customers.legacy_code. O INNER JOIN descarta os pedidos órfãos, e é exatamente isso que o tesoureiro pediu: só clientes do cadastro.$q$),
  ($q$sql-multi-join-m1-e4$q$, $q$SELECT st.region, c.tier, COUNT(DISTINCT s.customer_id) AS clientes
FROM sales s
JOIN stores st   ON st.store_id = s.store_id
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY st.region, c.tier

O grão depois dos JOINs é a venda. Para contar pessoas, e não compras, o DISTINCT é obrigatório: COUNT(*) contaria cada compra do mesmo cliente.$q$),
  ($q$sql-multi-join-m1-e5$q$, $q$SELECT se.name AS seller_name, st.city AS store_city,
       COUNT(DISTINCT p.category) AS categorias
FROM sellers se
JOIN stores st  ON st.store_id = se.store_id
JOIN sales s    ON s.seller_id = se.seller_id
JOIN products p ON p.product_id = s.product_id
GROUP BY se.name, st.city
HAVING COUNT(DISTINCT p.category) = 5

A cidade entra no GROUP BY porque cada vendedor trabalha em uma só loja, então isso não divide os grupos. Sem o DISTINCT, o COUNT contaria vendas e quase todo vendedor passaria do 5.$q$),
  ($q$sql-multi-join-m1-e6$q$, $q$Depois do LEFT JOIN, os 3 clientes sem compra ficam com NULL em todas as colunas de sales. O JOIN (INNER) com products exige p.product_id = s.product_id, que com NULL nunca é verdadeiro, e as 3 linhas somem. Para preservar quem está à esquerda, todos os JOINs que dependem do lado opcional precisam ser LEFT JOIN.$q$),
  ($q$sql-multi-join-m2-e1$q$, $q$SELECT n.name AS novato, m.name AS mentor
FROM sellers n
JOIN sellers m ON m.store_id = n.store_id
              AND m.hired_on < n.hired_on

Os aliases n e m transformam a mesma tabela em dois papéis. A igualdade de loja forma os pares e o < nas datas escolhe a direção: só o colega contratado antes vira mentor, e ninguém é mentor de si mesmo.$q$),
  ($q$sql-multi-join-m2-e2$q$, $q$SELECT a.city AS cidade, a.name AS cliente_a, b.name AS cliente_b
FROM customers a
JOIN customers b ON b.city = a.city
                AND a.customer_id < b.customer_id

O < mata dois problemas de uma vez: o cliente pareado consigo mesmo e o par espelhado. Os clientes sem cidade ficam de fora sozinhos, porque NULL = NULL não é verdadeiro.$q$),
  ($q$sql-multi-join-m2-e3$q$, $q$SELECT se.name AS seller_name, st.name AS store_name
FROM sellers se
JOIN stores st ON st.store_id = se.store_id
LEFT JOIN sales s ON s.seller_id = se.seller_id
                 AND s.sale_date >= '2026-06-01'
                 AND s.sale_date < '2026-07-01'
WHERE s.sale_id IS NULL

Com o período no ON, o LEFT JOIN só procura vendas de junho; quem não tem nenhuma fica com NULL e o WHERE o seleciona. Se o período fosse para o WHERE, as linhas com NULL seriam descartadas e o resultado ficaria vazio.$q$),
  ($q$sql-multi-join-m2-e4$q$, $q$SELECT s.sale_id, se.name AS seller_name, p.name AS product_name
FROM sales s
JOIN sellers se  ON se.seller_id = s.seller_id
JOIN products p  ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
WHERE s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01'
  AND r.return_id IS NULL

Aqui o filtro de data pode ficar no WHERE porque é sobre a tabela da esquerda (sales), não sobre a tabela opcional. O teste usa r.return_id, a chave de returns, que só é NULL quando não houve devolução.$q$),
  ($q$sql-multi-join-m2-e5$q$, $q$SELECT c.name AS customer_name, st.name AS store_name, COUNT(*) AS compras
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
JOIN stores st   ON st.store_id = s.store_id
                AND st.city = c.city
GROUP BY c.name, st.name

A comparação de cidades poderia ir no WHERE com o mesmo resultado, porque os dois JOINs são INNER. Clientes sem cidade nunca entram: NULL não é igual a nenhuma cidade.$q$),
  ($q$sql-multi-join-m2-e6$q$, $q$Sem nenhuma comparação entre os ids, cada vendedor casa com todos os vendedores da sua loja, inclusive ele mesmo. Com 2 por loja, são 2 × 2 = 4 linhas por loja, e 6 lojas dão 24. Com a.seller_id < b.seller_id sobraria 1 par por loja, 6 linhas.$q$),
  ($q$sql-multi-join-m3-e1$q$, $q$SELECT a.region, a.name AS loja_a, b.name AS loja_b
FROM stores a
JOIN stores b ON b.region = a.region
             AND a.store_id < b.store_id

<> aceita os dois sentidos de cada par. Com <, só o sentido em que o id da esquerda é menor sobrevive, e o enunciado ainda fica atendido: loja_a é a de menor id.$q$),
  ($q$sql-multi-join-m3-e2$q$, $q$SELECT p.name AS product_name
FROM products p
LEFT JOIN sales s ON s.product_id = p.product_id
                 AND s.sale_date >= '2026-04-01'
                 AND s.sale_date < '2026-05-01'
WHERE s.sale_id IS NULL

No WHERE, o filtro exige uma data de abril e o IS NULL exige que não haja venda: as duas coisas nunca valem juntas. No ON, o período define quais vendas contam como correspondência, e o WHERE fica só com quem não teve nenhuma.$q$),
  ($q$sql-multi-join-m3-e3$q$, $q$SELECT st.region, SUM(s.total) AS faturamento_ouro
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
JOIN stores st   ON st.store_id = s.store_id
WHERE c.tier = 'ouro'
GROUP BY st.region

O banco não sabe o significado das colunas: ligar o cliente ao seller_id funciona porque os dois são inteiros, mas casa cada venda com o cliente que por acaso tem o mesmo número do vendedor. Ao revisar um JOIN, leia cada ON em voz alta: o id de quem com o id de quem.$q$),
  ($q$sql-multi-join-m3-e4$q$, $q$SELECT c.name AS customer_name, COUNT(r.return_id) AS devolucoes
FROM customers c
LEFT JOIN sales s   ON s.customer_id = c.customer_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY c.customer_id, c.name

Numa cadeia que parte de customers, todo JOIN depois do primeiro LEFT precisa ser LEFT para não perder ninguém. COUNT(r.return_id) conta só as devoluções reais; COUNT(*) contaria as linhas de venda e daria 1 para quem nunca comprou.$q$),
  ($q$sql-multi-join-m3-e5$q$, $q$SELECT c.name AS customer_name,
       COUNT(DISTINCT n.order_id) AS pedidos_norte,
       COUNT(DISTINCT s.order_id) AS pedidos_sul
FROM customers c
LEFT JOIN north_orders n ON n.customer_id = c.customer_id
LEFT JOIN south_orders s ON s.client_code = c.legacy_code
GROUP BY c.name

Para Brenna, 3 pedidos do Norte × 1 do Sul geram 3 linhas, e o pedido do Sul se repete em todas. O DISTINCT conta cada pedido uma vez. Atenção: isso só salva contagens; somas de valores continuariam infladas e precisariam ser agregadas separadamente antes do JOIN.$q$),
  ($q$sql-multi-join-m3-e6$q$, $q$Três devoluções têm reason NULL, então essas vendas devolvidas passam no filtro como se não tivessem devolução: 109 + 3 = 112. O teste do anti-join deve usar uma coluna que nunca é NULL numa linha real da tabela da direita, como r.return_id ou r.sale_id.$q$),
  ($q$sql-multi-join-m4-e1$q$, $q$Com store_id = 1 no ON, o LEFT JOIN só procura compras na loja 1; quem não tem nenhuma fica com NULL e é selecionado, inclusive quem nunca comprou. A opção com <> lista quem comprou em outra loja, mesmo que também tenha comprado na 1. Colocar store_id = 1 no WHERE junto de IS NULL nunca é verdadeiro. A opção com OR também deixa passar clientes que compraram na loja 1 e em outra.$q$),
  ($q$sql-multi-join-m4-e2$q$, $q$SELECT p.name AS product_name
FROM products p
LEFT JOIN sales s   ON s.product_id = p.product_id
LEFT JOIN stores st ON st.store_id = s.store_id
                   AND st.region = 'Leste'
GROUP BY p.name
HAVING COUNT(st.store_id) = 0

Com a região no ON, st só é preenchida nas vendas feitas no Leste. Agrupando por produto, COUNT(st.store_id) conta essas vendas e o HAVING fica com quem teve zero. Testar st.store_id IS NULL linha a linha não serve: o produto teria linhas NULL vindas das vendas em outras regiões.$q$),
  ($q$sql-multi-join-m4-e3$q$, $q$SELECT a.name, COUNT(b.customer_id) AS vizinhos
FROM customers a
LEFT JOIN customers b ON b.city = a.city
                     AND b.customer_id <> a.customer_id
GROUP BY a.customer_id, a.name

Aqui o <> é o certo, e não o <: cada cliente precisa contar todos os vizinhos, não só os de id maior. Os clientes sem cidade não casam com ninguém (NULL = NULL não é verdadeiro), e o LEFT JOIN os mantém com contagem 0.$q$),
  ($q$sql-multi-join-m4-e4$q$, $q$Num produto sem venda, todas as colunas de sales viram NULL; num produto com venda, s.product_id é sempre preenchido. Por isso s.product_id IS NULL (ou s.sale_id IS NULL) marca a ausência. p.product_id nunca é NULL, uma venda não tem total 0, e a comparação <> com NULL nunca é verdadeira.$q$),
  ($q$sql-multi-join-m4-e5$q$, $q$SELECT a.name, a.category, COUNT(b.product_id) AS mais_caros
FROM products a
LEFT JOIN products b ON b.category = a.category
                    AND b.unit_price > a.unit_price
GROUP BY a.product_id, a.name, a.category

Para cada produto a, o JOIN traz os produtos b da mesma categoria com preço maior, e a contagem é a posição dele (0 = o mais caro). Com INNER JOIN o mais caro de cada categoria sumiria, por não ter nenhum b.$q$),
  ($q$sql-multi-join-m4-e6$q$, $q$O primeiro LEFT JOIN gera uma linha por venda para os 17 compradores (120 linhas) e mantém os 3 clientes sem compra com uma linha cada: 123. O segundo LEFT JOIN casa cada venda com no máximo uma devolução, então não muda a contagem. Prever o número de linhas é um jeito rápido de validar uma cadeia de JOINs.$q$),
  ($q$sql-multi-join-m5-e1$q$, $q$SELECT r.name AS region_name,
       COUNT(DISTINCT c.customer_id) AS clientes,
       COUNT(n.order_id) AS pedidos_norte
FROM regions r
LEFT JOIN cities ci       ON ci.region_id = r.region_id
LEFT JOIN customers c     ON c.city_id = ci.city_id
LEFT JOIN north_orders n  ON n.customer_id = c.customer_id
GROUP BY r.name

O Sul Ardente não tem pedidos no Norte e só aparece graças ao LEFT JOIN. Os clientes precisam de DISTINCT porque cada pedido repete o cliente; os pedidos não, porque cada linha tem no máximo um pedido.$q$),
  ($q$sql-multi-join-m5-e2$q$, $q$SELECT s.client_code, COUNT(*) AS pedidos, SUM(s.amount) AS valor
FROM south_orders s
LEFT JOIN customers c ON c.legacy_code = s.client_code
WHERE c.customer_id IS NULL
GROUP BY s.client_code

A direção do LEFT JOIN define a pergunta: partindo dos pedidos, o NULL em customers marca o pedido sem cliente. O WHERE roda antes do GROUP BY, então só os órfãos são agrupados.$q$),
  ($q$sql-multi-join-m5-e3$q$, $q$SELECT DISTINCT c.name AS customer_name, r.name AS region_name
FROM customers c
JOIN north_orders n ON n.customer_id = c.customer_id
JOIN south_orders s ON s.client_code = c.legacy_code
JOIN cities ci      ON ci.city_id = c.city_id
JOIN regions r      ON r.region_id = ci.region_id

Cada INNER JOIN funciona como um filtro de existência, então só sobra quem tem pedido nos dois arquivos. O DISTINCT desfaz a multiplicação: Brenna tem 3 pedidos no Norte e 1 no Sul, e geraria 3 linhas iguais. GROUP BY c.name, r.name chegaria ao mesmo resultado.$q$),
  ($q$sql-multi-join-m5-e4$q$, $q$SELECT c.name AS customer_name, ci.name AS city_name, r.name AS region_name
FROM customers c
JOIN cities ci  ON ci.city_id = c.city_id
JOIN regions r  ON r.region_id = ci.region_id
LEFT JOIN north_orders n ON n.customer_id = c.customer_id
WHERE n.order_id IS NULL

INNER e LEFT convivem na mesma consulta: os INNER trazem atributos obrigatórios, e o LEFT com IS NULL faz o anti-join. Todos os clientes encontrados moram no Sul Ardente, uma pista para o Norte planejar a campanha.$q$),
  ($q$sql-multi-join-m5-e5$q$, $q$SELECT ci.name AS city_name, r.name AS region_name, SUM(n.amount) AS gasto_norte
FROM cities ci
JOIN regions r           ON r.region_id = ci.region_id
LEFT JOIN customers c    ON c.city_id = ci.city_id
LEFT JOIN north_orders n ON n.customer_id = c.customer_id
GROUP BY ci.name, r.name

Valdris e Ashford aparecem com NULL: seus clientes existem, mas nenhum comprou no Norte, e SUM sem nenhum valor devolve NULL. Um JOIN comum com north_orders faria essas duas cidades sumirem do mapa.$q$),
  ($q$sql-multi-join-m5-e6$q$, $q$Os pedidos órfãos (S-150, S-177 e S-199) somam 128.00 + 59.90 + 410.00 = 597.90, exatamente a diferença. O INNER JOIN por legacy_code descartou esses pedidos, como o relatório por região pedia. Os dois números estão corretos para perguntas diferentes, e a diferença deve ser reportada como valor sem cliente identificado.$q$),
  ($q$sql-case-m1-e1$q$, $q$SELECT name,
  CASE WHEN unit_price <= 50 THEN 'barato'
       WHEN unit_price <= 150 THEN 'medio'
       ELSE 'caro' END AS faixa
FROM products

O CASE para na primeira condição verdadeira, então o segundo WHEN só vê preços acima de 50 e não precisa repetir esse limite. O <= garante que 50 e 150 fiquem nas faixas de baixo, como pede o enunciado.$q$),
  ($q$sql-case-m1-e2$q$, $q$SELECT sale_id,
  CASE WHEN total >= 500 THEN 'grande' ELSE 'pequena' END AS porte
FROM sales

O WHEN captura as vendas de 500 ou mais e o ELSE fica com todas as outras. O >= é importante: uma venda de exatamente 500 é grande.$q$),
  ($q$sql-case-m1-e3$q$, $q$SELECT name,
  CASE WHEN tier = 'ouro' THEN 'VIP' ELSE 'regular' END AS status
FROM customers

O CASE compara o texto exatamente como está gravado, em minúsculas. Tudo que não for 'ouro' cai no ELSE.$q$),
  ($q$sql-case-m1-e4$q$, $q$SELECT sale_id, quantity,
  CASE WHEN quantity = 1 THEN 'unitario'
       WHEN quantity <= 3 THEN 'pequeno'
       ELSE 'atacado' END AS tipo
FROM sales

Como a quantidade 1 já foi capturada no primeiro WHEN, o segundo só vê 2 e 3. O ELSE fica com 4 ou mais.$q$),
  ($q$sql-case-m1-e5$q$, $q$SELECT name, category, unit_price,
  ROUND(CASE WHEN category = 'Armas' THEN unit_price * 0.90
             WHEN category = 'Poções' THEN unit_price * 0.95
             ELSE unit_price END, 2) AS preco_final
FROM products

Cada THEN calcula o preço com o seu desconto e o ELSE devolve o preço cheio. Dar 10% de desconto é multiplicar por 0.90, não por 0.10.$q$),
  ($q$sql-case-m1-e6$q$, $q$SELECT return_id,
       CASE
         WHEN refund >= 500 THEN 'grave'
         WHEN refund >= 100 THEN 'media'
         ELSE 'leve'
       END AS gravidade
FROM returns

Como o CASE para na primeira condição verdadeira, a ordem decide o resultado: começando pela faixa mais alta, cada WHEN seguinte só precisa do limite inferior. Se a ordem fosse invertida, todo reembolso acima de 100 cairia em "media".$q$),
  ($q$sql-case-m2-e1$q$, $q$SELECT name, COALESCE(city, 'Não informada') AS cidade
FROM customers

COALESCE devolve city quando ela existe e o texto padrão quando ela é NULL. É um atalho para CASE WHEN city IS NULL THEN ... ELSE city END.$q$),
  ($q$sql-case-m2-e2$q$, $q$SELECT return_id, COALESCE(reason, 'Sem motivo') AS motivo
FROM returns

COALESCE mantém o motivo quando ele existe e usa 'Sem motivo' quando reason é NULL.$q$),
  ($q$sql-case-m2-e3$q$, $q$SELECT name, tier,
  CASE WHEN city IS NULL THEN 'pendente' ELSE 'ok' END AS cadastro
FROM customers

IS NULL é a única forma de testar ausência de valor. Com city = NULL a condição seria sempre desconhecida e todos cairiam no ELSE.$q$),
  ($q$sql-case-m2-e4$q$, $q$SELECT return_id,
  CASE WHEN reason IS NULL THEN 'investigar'
       WHEN reason IN ('Defeito', 'Produto errado', 'Atraso na entrega') THEN 'loja'
       ELSE 'cliente' END AS responsabilidade
FROM returns

O NULL precisa de um WHEN próprio com IS NULL. Sem ele, o motivo vazio não passaria no IN e cairia no ELSE como 'cliente'.$q$),
  ($q$sql-case-m2-e5$q$, $q$SELECT r.return_id, ROUND(100.0 * r.refund / NULLIF(s.total, 0), 2) AS pct_reembolso
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id

NULLIF transforma um total zero em NULL e evita o erro de divisão por zero. Multiplicar por 100 antes de dividir dá o percentual de 0 a 100.$q$),
  ($q$sql-case-m2-e6$q$, $q$COALESCE roda primeiro e transforma cada cidade vazia em "Não informada". Quando o COUNT recebe a expressão, não sobra nenhum NULL para ignorar, então ele conta os 20 clientes. COUNT(city) puro daria 17.$q$),
  ($q$sql-case-m3-e1$q$, $q$SELECT store_id,
  SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) AS vendas_grandes,
  SUM(CASE WHEN total < 500 THEN 1 ELSE 0 END) AS vendas_pequenas
FROM sales
GROUP BY store_id

Cada CASE marca 1 ou 0 por venda e o SUM soma as marcas dentro do grupo. Assim um único GROUP BY produz várias contagens condicionais na mesma linha.$q$),
  ($q$sql-case-m3-e2$q$, $q$SELECT tier,
  100.0 * SUM(CASE WHEN city IS NULL THEN 1 ELSE 0 END) / COUNT(*) AS pct_sem_cidade
FROM customers
GROUP BY tier

O SUM do CASE conta os clientes sem cidade e COUNT(*) conta todos do nível. O 100.0 força a conta decimal: com inteiros, 100 * 1 / 7 viraria 14 em vez de 14.28.$q$),
  ($q$sql-case-m3-e3$q$, $q$SELECT store_id, COUNT(*) AS total_vendas,
  SUM(CASE WHEN quantity >= 4 THEN 1 ELSE 0 END) AS vendas_atacado
FROM sales
GROUP BY store_id

O total e a parte condicional saem do mesmo grupo. Contar as vendas de atacado não é somar quantity: cada venda vale 1.$q$),
  ($q$sql-case-m3-e4$q$, $q$SELECT seller_id,
  SUM(CASE WHEN sale_date < '2026-04-01' THEN total ELSE 0 END) AS fat_t1,
  SUM(CASE WHEN sale_date >= '2026-04-01' THEN total ELSE 0 END) AS fat_t2
FROM sales
GROUP BY seller_id

O CASE dentro do SUM escolhe quais totais entram em cada coluna. O limite 2026-04-01 separa os trimestres: < fica no primeiro e >= no segundo, sem perder nem repetir nenhum dia.$q$),
  ($q$sql-case-m3-e5$q$, $q$SELECT store_id,
  ROUND(100.0 * SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) / COUNT(*), 2) AS pct_grandes,
  SUM(CASE WHEN total >= 500 THEN total ELSE 0 END) AS fat_grandes
FROM sales
GROUP BY store_id

O mesmo CASE serve para contar (THEN 1) ou para somar valores (THEN total). O 100.0 evita a divisão inteira no percentual.$q$),
  ($q$sql-case-m3-e6$q$, $q$SELECT s.seller_id,
       SUM(CASE WHEN r.return_id IS NOT NULL THEN 1 ELSE 0 END) AS devolvidas,
       SUM(CASE WHEN r.return_id IS NULL THEN 1 ELSE 0 END) AS sem_devolucao
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.seller_id

O LEFT JOIN deixa r.return_id vazio nas vendas sem devolução, e esse vazio vira o critério do CASE. Cada SUM(CASE ...) funciona como um COUNT com condição e as duas colunas saem lado a lado.$q$),
  ($q$sql-case-m4-e1$q$, $q$SELECT name, category,
  CASE WHEN category IN ('Pergaminhos', 'Poções') THEN 'leve'
       WHEN category IN ('Armas', 'Armaduras') THEN 'pesada'
       ELSE 'especial' END AS carga
FROM products

O IN dentro do WHEN evita encadear vários OR. Os nomes das categorias precisam bater exatamente, com acento.$q$),
  ($q$sql-case-m4-e2$q$, $q$SELECT st.name AS store_name,
  SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN s.quantity ELSE 0 END) AS unidades_guerra,
  SUM(CASE WHEN p.category IN ('Armas', 'Armaduras') THEN 0 ELSE s.quantity END) AS unidades_outros
FROM sales s
JOIN stores st ON st.store_id = s.store_id
JOIN products p ON p.product_id = s.product_id
GROUP BY st.name

Os JOINs trazem o nome da loja e a categoria para cada venda. O CASE dentro do SUM decide em qual coluna as unidades entram.$q$),
  ($q$sql-case-m4-e3$q$, $q$SELECT se.name AS seller_name, SUM(s.total) AS faturamento,
  SUM(s.total) - SUM(COALESCE(r.refund, 0)) AS faturamento_liquido
FROM sales s
JOIN sellers se ON se.seller_id = s.seller_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY se.name

O COALESCE garante que um vendedor sem devolução não fique com NULL: sem ele, SUM(r.refund) daria NULL e faturamento - NULL também seria NULL. O LEFT JOIN mantém todas as vendas no faturamento.$q$),
  ($q$sql-case-m4-e4$q$, $q$SELECT se.name AS seller_name,
  ROUND(SUM(CASE WHEN s.total >= 500 THEN s.total * 0.08 ELSE s.total * 0.05 END), 2) AS comissao
FROM sales s
JOIN sellers se ON se.seller_id = s.seller_id
GROUP BY se.name

A faixa vale por venda, então o CASE precisa ficar dentro do SUM. Aplicar a taxa sobre o faturamento total do vendedor daria uma única taxa para todas as vendas dele.$q$),
  ($q$sql-case-m4-e5$q$, $q$SELECT c.name, COALESCE(SUM(s.total), 0) AS gasto_total,
  CASE WHEN COUNT(s.sale_id) = 0 THEN 'inativo'
       WHEN SUM(s.total) >= 3000 THEN 'alto'
       WHEN SUM(s.total) >= 1500 THEN 'medio'
       ELSE 'baixo' END AS segmento
FROM customers c
LEFT JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.customer_id, c.name

O CASE pode usar agregações. O teste de 'inativo' vem primeiro porque, sem compras, SUM(s.total) é NULL e cairia no ELSE como 'baixo'.$q$),
  ($q$sql-case-m4-e6$q$, $q$SELECT name, region
FROM stores
ORDER BY CASE region
           WHEN 'Norte' THEN 1
           WHEN 'Sul' THEN 2
           WHEN 'Leste' THEN 3
           ELSE 4
         END,
         name

O CASE no ORDER BY cria uma chave de ordenação sob medida: a posição de cada região é uma regra de negócio, não uma ordem do alfabeto. A segunda chave (name) organiza as lojas dentro de cada região.$q$),
  ($q$sql-case-m5-e1$q$, $q$SELECT sale_id, total,
  CASE WHEN total >= 1000 THEN 'premium'
       WHEN total >= 500 THEN 'alto'
       ELSE 'normal' END AS nivel
FROM sales

Se o teste de 500 viesse primeiro, as vendas de 1000 ou mais parariam nele e nunca chegariam a 'premium'. Ordene os WHENs do mais restrito para o mais amplo.$q$)
on conflict (exercise_id) do update set body = excluded.body;

insert into private.exercise_explanations (exercise_id, body) values
  ($q$sql-case-m5-e2$q$, $q$SELECT name,
  CASE WHEN city IS NULL THEN 'desconhecida'
       WHEN city = 'Eldoria' THEN 'capital'
       ELSE 'interior' END AS regiao
FROM customers

O ELSE recebe tudo que nenhum WHEN capturou, inclusive os NULL. Por isso o caso NULL precisa de um WHEN explícito com IS NULL.$q$),
  ($q$sql-case-m5-e3$q$, $q$SELECT s.store_id, ROUND(AVG(COALESCE(r.refund, 0)), 2) AS reembolso_medio
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id

Sem o COALESCE, AVG(r.refund) calcularia a média só das vendas devolvidas, inflando o valor. Com ele, cada venda sem devolução entra como 0 no denominador.$q$),
  ($q$sql-case-m5-e4$q$, $q$SELECT s.store_id, ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 2) AS pct_devolvidas
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id

COUNT devolve inteiro, e inteiro dividido por inteiro descarta a parte decimal. Começar com 100.0 transforma a conta em decimal antes da divisão.$q$),
  ($q$sql-case-m5-e5$q$, $q$SELECT se.name AS seller_name,
  ROUND(1.0 * COUNT(s.sale_id) / NULLIF(COUNT(r.return_id), 0), 2) AS vendas_por_devolucao
FROM sellers se
JOIN sales s ON s.seller_id = se.seller_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY se.name

NULLIF troca o zero por NULL, então quem não tem devolução recebe NULL em vez de quebrar a consulta. O 1.0 evita que a divisão entre contagens seja inteira.$q$),
  ($q$sql-case-m5-e6$q$, $q$SELECT store_id,
       ROUND(AVG(CASE WHEN total >= 1000 THEN total END), 2) AS ticket_grandes
FROM sales
GROUP BY store_id

CASE sem ELSE devolve NULL, e AVG ignora NULL: só as vendas grandes entram na média, e a loja que não tem nenhuma recebe NULL. Um ELSE 0 faria o zero participar do cálculo, e um WHERE tiraria a loja do resultado.$q$),
  ($q$sql-conditional-agg-m1-e1$q$, $q$SELECT store_id,
       COUNT(*) AS vendas,
       COUNT(*) FILTER (WHERE total >= 500) AS vendas_grandes
FROM sales
GROUP BY store_id

FILTER restringe apenas a agregação que o carrega. O COUNT(*) sem filtro continua contando todas as vendas do grupo, e o COUNT(*) FILTER conta só as de 500 ou mais, as duas na mesma linha.$q$),
  ($q$sql-conditional-agg-m1-e2$q$, $q$SELECT s.store_id,
       SUM(s.total) FILTER (WHERE p.category = 'Poções') AS faturamento_pocoes,
       SUM(s.total) FILTER (WHERE p.category = 'Armas') AS faturamento_armas
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id

O JOIN leva a categoria para cada linha de venda, e cada FILTER decide quais linhas entram em qual soma. Uma loja sem vendas de Armas teria NULL na coluna, porque SUM de nenhuma linha é NULL.$q$),
  ($q$sql-conditional-agg-m1-e3$q$, $q$O ELSE 0 transforma as vendas pequenas em zeros, e COUNT conta zeros do mesmo jeito que conta uns: 120 linhas, 120 valores não nulos. A consulta B soma os uns e acerta. Para usar COUNT com CASE, é preciso retirar o ELSE, e então as linhas pequenas viram NULL e ficam de fora.$q$),
  ($q$sql-conditional-agg-m1-e4$q$, $q$SELECT s.store_id,
       COUNT(*) FILTER (WHERE r.reason IS NOT NULL) AS com_motivo,
       COUNT(*) FILTER (WHERE r.reason IS NULL) AS sem_motivo
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id
GROUP BY s.store_id

O teste de nulo dentro do FILTER separa as devoluções em dois grupos que, juntos, somam todas as devoluções da loja. Partindo de returns, só aparecem lojas que tiveram devolução, como o enunciado pede.$q$),
  ($q$sql-conditional-agg-m1-e5$q$, $q$SELECT store_id,
       COUNT(*) AS vendas,
       COUNT(*) FILTER (WHERE total >= 500) AS vendas_grandes
FROM sales
GROUP BY store_id

WHERE filtra linhas antes de agrupar e vale para todas as colunas. FILTER vale só para uma agregação. A consulta corrigida conta todas as vendas na primeira coluna e só as de 500 ou mais na segunda.$q$),
  ($q$sql-conditional-agg-m1-e6$q$, $q$SELECT p.category,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-01-01' AND s.sale_date < '2026-04-01') AS faturamento_t1,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01' AND s.sale_date < '2026-07-01') AS faturamento_t2
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category

Duas somas condicionais pivotam os trimestres em colunas. Com o fim exclusivo, uma venda feita em 31 de março entra no primeiro trimestre e uma de 1º de abril entra no segundo, sem lacunas nem sobreposição.$q$),
  ($q$sql-conditional-agg-m2-e1$q$, $q$SELECT c.tier,
       ROUND(100.0 * COUNT(*) FILTER (WHERE s.total >= 500) / COUNT(*), 1) AS pct_grandes
FROM sales s
JOIN customers c ON c.customer_id = s.customer_id
GROUP BY c.tier

Numerador e denominador são agregações do mesmo grupo, e o fator 100.0 força a divisão em decimais. Sem ele, dois inteiros dividem como inteiros e o resultado seria quase sempre 0.$q$),
  ($q$sql-conditional-agg-m2-e2$q$, $q$SELECT store_id,
       ROUND(100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*), 1) AS pct_grandes
FROM sales
GROUP BY store_id

A divisão inteira trunca antes de a multiplicação por 100 acontecer. Colocar 100.0 no início torna a conta decimal desde o primeiro passo, e o ROUND deixa o resultado com uma casa.$q$),
  ($q$sql-conditional-agg-m2-e3$q$, $q$A taxa de devolução é devoluções sobre vendas do mesmo grupo. A contagem pura favorece quem vende pouco, e dividir pelo total de devoluções mede a participação da categoria entre as devoluções, não o risco de devolver.$q$),
  ($q$sql-conditional-agg-m2-e4$q$, $q$SELECT p.category,
       COUNT(*) AS vendas,
       COUNT(r.return_id) AS devolvidas,
       ROUND(100.0 * COUNT(r.return_id) / COUNT(*), 1) AS taxa_devolucao
FROM sales s
JOIN products p ON p.product_id = s.product_id
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY p.category

O LEFT JOIN mantém todas as vendas, e a diferença entre COUNT(*) e COUNT(r.return_id) separa o denominador do numerador sem precisar de FILTER. Cada venda tem no máximo uma devolução, então não há duplicação de linhas.$q$),
  ($q$sql-conditional-agg-m2-e5$q$, $q$SELECT st.region,
       SUM(s.total) AS receita,
       ROUND(100.0 * SUM(s.total) FILTER (WHERE p.category = 'Artefatos') / SUM(s.total), 1) AS pct_artefatos
FROM sales s
JOIN stores st ON st.store_id = s.store_id
JOIN products p ON p.product_id = s.product_id
GROUP BY st.region

A mesma passada pelas vendas produz a receita total e a receita dos Artefatos de cada região. Dividir uma pela outra dá a participação sem subconsultas.$q$),
  ($q$sql-conditional-agg-m2-e6$q$, $q$As vendas grandes somam 5 + 10 + 35 = 50, e as vendas somam 20 + 30 + 50 = 100: o percentual geral é 50%. Isso mostra por que não se calcula a taxa geral como média das taxas de cada grupo.$q$),
  ($q$sql-conditional-agg-m3-e1$q$, $q$SELECT p.category,
       SUM(s.total) FILTER (WHERE st.region = 'Norte') AS norte,
       SUM(s.total) FILTER (WHERE st.region = 'Sul') AS sul,
       SUM(s.total) FILTER (WHERE st.region = 'Leste') AS leste,
       SUM(s.total) FILTER (WHERE st.region = 'Oeste') AS oeste
FROM sales s
JOIN products p ON p.product_id = s.product_id
JOIN stores st ON st.store_id = s.store_id
GROUP BY p.category

Cada FILTER separa as vendas de uma região no seu próprio prato. O resultado é um GROUP BY por categoria com as regiões como colunas, o que chamamos de tabela cruzada (pivot).$q$),
  ($q$sql-conditional-agg-m3-e2$q$, $q$SELECT store_id,
       COUNT(*) FILTER (WHERE sale_date >= '2026-01-01' AND sale_date < '2026-02-01') AS jan,
       COUNT(*) FILTER (WHERE sale_date >= '2026-02-01' AND sale_date < '2026-03-01') AS fev,
       COUNT(*) FILTER (WHERE sale_date >= '2026-03-01' AND sale_date < '2026-04-01') AS mar
FROM sales
GROUP BY store_id

Uma contagem condicional por mês forma a tabela cruzada loja por mês. Meses sem vendas apareceriam como 0, porque COUNT devolve zero quando nada passa pelo filtro.$q$),
  ($q$sql-conditional-agg-m3-e3$q$, $q$SELECT s.store_id,
       SUM(s.total) FILTER (WHERE p.category = 'Armas') AS armas,
       SUM(s.total) FILTER (WHERE p.category = 'Armaduras') AS armaduras,
       SUM(s.total) FILTER (WHERE p.category NOT IN ('Armas', 'Armaduras')) AS outros
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id

As três condições particionam as vendas: cada linha cai em exatamente uma coluna. Por isso a soma das três colunas de uma loja é igual ao faturamento total dela, uma conferência fácil de fazer.$q$),
  ($q$sql-conditional-agg-m3-e4$q$, $q$SELECT s.store_id,
       COUNT(*) FILTER (WHERE p.category = 'Artefatos') AS vendas_artefatos,
       COALESCE(SUM(s.total) FILTER (WHERE p.category = 'Artefatos'), 0) AS receita_artefatos
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id

COUNT nunca devolve NULL, mas SUM de um conjunto vazio devolve. A loja 2 nunca vendeu Artefatos, então sem o COALESCE sua receita aparece vazia no painel.$q$),
  ($q$sql-conditional-agg-m3-e5$q$, $q$Se as condições das colunas não cobrem todos os casos, as vendas restantes somem da tabela cruzada sem aviso. Ela só fecha com o total quando as colunas particionam o conjunto, e conferir essa soma é o teste certo.$q$),
  ($q$sql-conditional-agg-m3-e6$q$, $q$As colunas somam 4500 + 4500 = 9000, e o total é 9300: faltam 300. Esse valor está em vendas que nenhum dos dois FILTER enxergou (por exemplo, datas fora de T1 e T2). Uma tabela cruzada só é confiável depois de fechar com o total.$q$),
  ($q$sql-conditional-agg-m4-e1$q$, $q$Funções de agregação ignoram NULL, mas não ignoram zero. Com ELSE 0, o denominador da média passa a ser todas as vendas da loja. Sem o ELSE (ou com FILTER), só as vendas grandes entram.$q$),
  ($q$sql-conditional-agg-m4-e2$q$, $q$SELECT s.store_id,
       COUNT(*) FILTER (WHERE p.category = 'Artefatos') AS vendas_artefatos
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY s.store_id

Uma loja sem nenhuma venda de Artefatos deixa o SUM(CASE ... END) sem valores, e o resultado é NULL. COUNT com FILTER devolve 0 nesse caso. A alternativa SUM(CASE WHEN ... THEN 1 ELSE 0 END) também resolve.$q$),
  ($q$sql-conditional-agg-m4-e3$q$, $q$SELECT st.store_id,
       COUNT(DISTINCT se.seller_id) AS vendedores,
       COUNT(*) FILTER (WHERE s.total >= 500) AS vendas_grandes
FROM stores st
JOIN sellers se ON se.store_id = st.store_id
JOIN sales s ON s.seller_id = se.seller_id
GROUP BY st.store_id

O JOIN com sales multiplica cada vendedor pelas vendas dele. Para contar vendedores, é preciso COUNT(DISTINCT). A segunda coluna conta vendas, e cada venda continua aparecendo uma única vez, então o FILTER não precisa mudar.$q$),
  ($q$sql-conditional-agg-m4-e4$q$, $q$O WHERE decide quais linhas existem para toda a consulta. Para ter um total geral e um total de junho lado a lado, o total fica sem filtro e o de junho leva FILTER (WHERE sale_date >= ...).$q$),
  ($q$sql-conditional-agg-m4-e5$q$, $q$SELECT store_id,
       ROUND(100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*), 1) AS pct_grandes
FROM sales
GROUP BY store_id
HAVING 100.0 * COUNT(*) FILTER (WHERE total >= 500) / COUNT(*) > 20

HAVING filtra grupos usando agregações, inclusive condicionais. A expressão é repetida porque o PostgreSQL não permite usar o alias de uma coluna da SELECT dentro do HAVING.$q$),
  ($q$sql-conditional-agg-m4-e6$q$, $q$SELECT s.seller_id,
       ROUND(100.0 * COUNT(r.return_id) / NULLIF(COUNT(s.sale_id), 0), 1) AS taxa_devolucao
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.seller_id

Neste conjunto todo vendedor tem vendas, então o NULLIF nunca dispara, mas ele é o hábito certo para qualquer taxa: se o denominador fosse zero, o resultado seria NULL em vez de um erro. O LEFT JOIN mantém as vendas sem devolução no denominador.$q$),
  ($q$sql-conditional-agg-m5-e1$q$, $q$SELECT c.tier,
       COUNT(DISTINCT c.customer_id) AS clientes,
       COUNT(DISTINCT s.customer_id) AS compradores,
       ROUND(100.0 * COUNT(DISTINCT s.customer_id) / COUNT(DISTINCT c.customer_id), 1) AS pct_compradores
FROM customers c
LEFT JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.tier

O LEFT JOIN preserva os clientes sem compras, e o COUNT(DISTINCT s.customer_id) ignora os NULL deles, contando somente quem comprou. Sem o DISTINCT, cada cliente seria contado uma vez por venda.$q$),
  ($q$sql-conditional-agg-m5-e2$q$, $q$SELECT s.store_id,
       SUM(s.total) AS receita,
       COALESCE(SUM(r.refund), 0) AS reembolsos,
       ROUND(100.0 * COALESCE(SUM(r.refund), 0) / SUM(s.total), 1) AS pct_reembolsado
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id

Como cada devolução aponta para uma só venda e cada venda tem no máximo uma devolução, o JOIN não multiplica as linhas, e as duas somas coexistem no mesmo grupo. O COALESCE evita NULL nas lojas sem reembolso.$q$),
  ($q$sql-conditional-agg-m5-e3$q$, $q$A taxa corrige o efeito do tamanho: 6/60 = 10% e 4/20 = 20%. A contagem absoluta favorece quem vende pouco e pune quem vende muito. Comparar lojas de tamanhos diferentes é possível justamente com proporções.$q$),
  ($q$sql-conditional-agg-m5-e4$q$, $q$SELECT p.category,
       SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01') AS faturamento_t1,
       SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01') AS faturamento_t2,
       ROUND(100.0 * (SUM(s.total) FILTER (WHERE s.sale_date >= '2026-04-01') - SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01'))
             / SUM(s.total) FILTER (WHERE s.sale_date < '2026-04-01'), 1) AS variacao_pct
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category

A fórmula usa as duas somas condicionais duas vezes cada uma: como colunas e dentro do cálculo. A divisão é por T1, a base de comparação: dividir por T2 mediria outra coisa.$q$),
  ($q$sql-conditional-agg-m5-e5$q$, $q$SELECT st.region,
       COUNT(*) AS vendas,
       SUM(s.total) AS receita,
       ROUND(AVG(s.total), 2) AS ticket_medio,
       COUNT(*) FILTER (WHERE s.total >= 500) AS vendas_grandes,
       ROUND(100.0 * COUNT(*) FILTER (WHERE s.total >= 500) / COUNT(*), 1) AS pct_grandes
FROM sales s
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.region

Um único passeio pelas vendas produz as seis colunas. Cada métrica é uma agregação do mesmo grupo, o que garante que todas falam do mesmo conjunto de vendas.$q$),
  ($q$sql-conditional-agg-m5-e6$q$, $q$6 sobre 24 é 0,25, ou 25%. Para comparação, o Oeste tem 5 de 19, cerca de 26%, o que mostra que a afirmação da equipe merece conferência: a maior proporção está no Oeste, não no Leste.$q$),
  ($q$sql-dates-m1-e1$q$, $q$SELECT sale_id, EXTRACT(MONTH FROM sale_date) AS mes
FROM sales

EXTRACT(MONTH ...) devolve o número do mês, de 1 a 12, sem o ano e sem o dia.$q$),
  ($q$sql-dates-m1-e2$q$, $q$SELECT EXTRACT(DOW FROM sale_date) AS dia_semana, COUNT(*) AS qtd
FROM sales
GROUP BY 1

DOW segue a convenção pedida, com domingo = 0. O GROUP BY 1 agrupa pela primeira coluna do SELECT, evitando repetir a expressão.$q$),
  ($q$sql-dates-m1-e3$q$, $q$SELECT EXTRACT(MONTH FROM sale_date) AS mes, SUM(total) AS faturamento
FROM sales
GROUP BY 1

Agrupar pela parte extraída junta todas as vendas do mesmo mês. Funciona aqui porque todas as vendas são de 2026; com vários anos, meses iguais de anos diferentes se misturariam.$q$),
  ($q$sql-dates-m1-e4$q$, $q$SELECT store_id, COUNT(*) AS vendas_fim_de_semana
FROM sales
WHERE EXTRACT(DOW FROM sale_date) IN (0, 6)
GROUP BY store_id

O WHERE deixa só sábados e domingos e o GROUP BY conta o que sobrou por loja. Em DOW o domingo é 0, não 7.$q$),
  ($q$sql-dates-m1-e5$q$, $q$SELECT EXTRACT(MONTH FROM sale_date) AS mes,
  SUM(CASE WHEN EXTRACT(DOW FROM sale_date) BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS uteis,
  SUM(CASE WHEN EXTRACT(DOW FROM sale_date) IN (0, 6) THEN 1 ELSE 0 END) AS fim_de_semana
FROM sales
GROUP BY 1

Cada CASE marca a venda com 1 se ela cai no tipo de dia e o SUM conta as marcas por mês. Segunda a sexta é DOW de 1 a 5; sábado e domingo são 6 e 0.$q$),
  ($q$sql-dates-m1-e6$q$, $q$SELECT EXTRACT(DAY FROM sale_date) AS dia_do_mes, COUNT(*) AS qtd
FROM sales
GROUP BY EXTRACT(DAY FROM sale_date)
HAVING COUNT(*) >= 7

EXTRACT(DAY ...) ignora mês e ano, então o grupo reúne o mesmo número de dia de todos os meses. Como o filtro é sobre um agregado, ele vai no HAVING, e a fronteira "7 ou mais" pede >=.$q$),
  ($q$sql-dates-m2-e1$q$, $q$SELECT name, DATE '2026-06-30' - hired_on AS dias_de_casa
FROM sellers

Date menos date devolve um inteiro de dias. A data mais recente vem primeiro para o resultado ser positivo.$q$),
  ($q$sql-dates-m2-e2$q$, $q$SELECT r.return_id, r.returned_on - s.sale_date AS dias
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id

O JOIN coloca as duas datas na mesma linha e a subtração devolve os dias entre elas. A devolução vem depois da venda, então ela fica na frente.$q$),
  ($q$sql-dates-m2-e3$q$, $q$SELECT name, EXTRACT(YEAR FROM AGE(DATE '2026-06-30', opened_on)) AS anos
FROM stores

AGE calcula o intervalo considerando mês e dia, então só conta um ano quando o aniversário já passou. Subtrair os anos das datas contaria um ano a mais para as lojas abertas no segundo semestre.$q$),
  ($q$sql-dates-m2-e4$q$, $q$SELECT r.return_id, r.returned_on - s.sale_date AS dias
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id
WHERE r.returned_on - s.sale_date > 10

O WHERE não enxerga o alias do SELECT, então a expressão é repetida. "Mais de 10" pede > 10: a devolução feita em exatamente 10 dias fica fora.$q$),
  ($q$sql-dates-m2-e5$q$, $q$SELECT c.customer_id, MIN(s.sale_date) - c.joined_on AS dias_ate_primeira_compra
FROM customers c
JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.customer_id, c.joined_on

MIN encontra a data da primeira compra de cada cliente. A coluna joined_on entra no GROUP BY para poder ser usada fora da agregação.$q$),
  ($q$sql-dates-m2-e6$q$, $q$SELECT name, hired_on
FROM sellers
WHERE hired_on <= DATE '2026-06-30' - INTERVAL '2 years'

Calcular a data de corte uma vez e comparar com a coluna é mais claro (e mais rápido) do que calcular a idade de cada linha. Subtrair 2 anos do dia 30/06/2026 leva a 30/06/2024, e <= inclui quem foi contratado exatamente nesse dia.$q$),
  ($q$sql-dates-m3-e1$q$, $q$SELECT EXTRACT(QUARTER FROM sale_date) AS trimestre, SUM(total) AS faturamento
FROM sales
GROUP BY 1

QUARTER devolve 1 para janeiro a março, 2 para abril a junho e assim por diante. Agrupando por ele, cada trimestre vira uma linha.$q$),
  ($q$sql-dates-m3-e2$q$, $q$SELECT date_trunc('month', sale_date)::date AS mes, COUNT(DISTINCT customer_id) AS clientes
FROM sales
GROUP BY 1

date_trunc devolve um timestamp no início do mês e o ::date o converte em data. COUNT(DISTINCT) conta cada cliente uma vez por mês, mesmo que ele tenha comprado várias vezes.$q$),
  ($q$sql-dates-m3-e3$q$, $q$SELECT EXTRACT(QUARTER FROM sale_date) AS trimestre, COUNT(*) AS vendas, ROUND(AVG(total), 2) AS ticket_medio
FROM sales
GROUP BY 1

O ticket médio é o faturamento dividido pelo número de vendas, que é exatamente o AVG(total) dentro de cada trimestre.$q$),
  ($q$sql-dates-m3-e4$q$, $q$SELECT store_id, EXTRACT(QUARTER FROM sale_date) AS trimestre, SUM(total) AS faturamento
FROM sales
GROUP BY 1, 2

GROUP BY 1, 2 agrupa pelas duas primeiras colunas do SELECT, criando uma linha para cada loja em cada trimestre.$q$),
  ($q$sql-dates-m3-e5$q$, $q$SELECT date_trunc('month', sale_date)::date AS mes,
  SUM(CASE WHEN EXTRACT(DAY FROM sale_date) <= 15 THEN total ELSE 0 END) AS primeira_quinzena,
  SUM(CASE WHEN EXTRACT(DAY FROM sale_date) > 15 THEN total ELSE 0 END) AS segunda_quinzena
FROM sales
GROUP BY 1

EXTRACT(DAY ...) dá o dia do mês e o CASE dentro do SUM separa o total por quinzena. O limite 15 vai com <= para a primeira e com > para a segunda, sem sobreposição.$q$),
  ($q$sql-dates-m3-e6$q$, $q$SELECT DATE_TRUNC('month', sale_date)::date AS mes,
       COUNT(DISTINCT sale_date) AS dias_com_venda
FROM sales
GROUP BY DATE_TRUNC('month', sale_date)::date

COUNT(*) mede o movimento; COUNT(DISTINCT sale_date) mede a cobertura do calendário, quantos dias tiveram pelo menos uma venda. É a métrica certa para perguntar se a loja "abre" todos os dias.$q$),
  ($q$sql-dates-m4-e1$q$, $q$SELECT date_trunc('week', sale_date)::date AS semana, COUNT(*) AS vendas, SUM(total) AS faturamento
FROM sales
GROUP BY 1

date_trunc('week') arredonda cada data para a segunda-feira da semana, e todas as vendas da mesma semana caem no mesmo grupo.$q$),
  ($q$sql-dates-m4-e2$q$, $q$SELECT st.name, MAX(s.sale_date) AS ultima_venda,
  DATE '2026-06-30' - MAX(s.sale_date) AS dias_sem_vender
FROM stores st
JOIN sales s ON s.store_id = st.store_id
GROUP BY st.store_id, st.name

MAX encontra a venda mais recente da loja e a subtração mede os dias até 30/06. Agrupar também por store_id evita juntar duas lojas que tivessem o mesmo nome.$q$),
  ($q$sql-dates-m4-e3$q$, $q$SELECT c.name, c.tier, MAX(s.sale_date) AS ultima_compra
FROM customers c
JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.customer_id, c.name, c.tier
HAVING DATE '2026-06-30' - MAX(s.sale_date) > 45

O HAVING testa a data da última compra depois de agrupar. Um filtro no WHERE olharia cada compra isolada e deixaria passar quem comprou há muito tempo E também recentemente.$q$),
  ($q$sql-dates-m4-e4$q$, $q$SELECT st.name,
  SUM(CASE WHEN r.returned_on - s.sale_date <= 10 THEN 1 ELSE 0 END) AS no_prazo,
  SUM(CASE WHEN r.returned_on - s.sale_date > 10 THEN 1 ELSE 0 END) AS fora_do_prazo
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id
JOIN stores st ON st.store_id = s.store_id
GROUP BY st.store_id, st.name

Partindo de returns, só aparecem lojas com devolução. A devolução no 10º dia ainda está no prazo, por isso <= 10.$q$),
  ($q$sql-dates-m4-e5$q$, $q$SELECT date_trunc('month', sale_date)::date AS mes, SUM(total) AS faturamento,
  SUM(CASE WHEN sale_date >= (date_trunc('month', sale_date) + interval '1 month')::date - 7
           THEN total ELSE 0 END) AS ultimos_7_dias
FROM sales
GROUP BY 1

O início do mês seguinte menos 7 dias é o primeiro dos últimos 7 dias do mês, seja ele de 28, 30 ou 31 dias. Um corte fixo como dia >= 25 só funciona para meses de 31 dias.$q$),
  ($q$sql-dates-m4-e6$q$, $q$SELECT EXTRACT(DOW FROM sale_date) AS dia_semana, SUM(total) AS faturamento
FROM sales
GROUP BY EXTRACT(DOW FROM sale_date)
ORDER BY faturamento DESC
LIMIT 1

Agrupar por EXTRACT(DOW ...) junta todas as segundas, todas as terças e assim por diante. O critério é a soma do total: o sábado tem mais vendas, mas o domingo fatura mais, porque suas vendas são maiores.$q$),
  ($q$sql-dates-m5-e1$q$, $q$SELECT date_trunc('month', joined_on)::date AS mes, COUNT(*) AS cadastros
FROM customers
GROUP BY 1

date_trunc preserva o ano, então cada mês de cada ano vira seu próprio grupo. EXTRACT(MONTH ...) misturaria meses iguais de anos diferentes.$q$),
  ($q$sql-dates-m5-e2$q$, $q$SELECT SUM(refund) AS reembolsos
FROM returns
WHERE returned_on >= DATE '2026-06-01' AND returned_on < DATE '2026-07-01'

O período é o da devolução, não o da venda: uma venda de junho devolvida em julho não sai do caixa em junho. O intervalo meio aberto pega o mês inteiro.$q$),
  ($q$sql-dates-m5-e3$q$, $q$SELECT COUNT(*) AS vendas,
  DATE '2026-03-20' - DATE '2026-03-10' + 1 AS dias,
  1.0 * COUNT(*) / (DATE '2026-03-20' - DATE '2026-03-10' + 1) AS vendas_por_dia
FROM sales
WHERE sale_date BETWEEN DATE '2026-03-10' AND DATE '2026-03-20'

A subtração mede o intervalo (10), mas o festival tem 11 dias contando as duas pontas, daí o + 1. O 1.0 evita que a média seja uma divisão inteira.$q$),
  ($q$sql-dates-m5-e4$q$, $q$SELECT sale_id, sale_date
FROM sales
WHERE sale_date = (date_trunc('month', sale_date) + interval '1 month')::date - 1

Ir ao início do mês seguinte e voltar 1 dia funciona para qualquer tamanho de mês. O ::date transforma o timestamp em data, e date - 1 recua um dia.$q$),
  ($q$sql-dates-m5-e5$q$, $q$SELECT store_id, ROUND(SUM(total) / 6, 2) AS media_mensal
FROM sales
WHERE sale_date >= DATE '2026-01-01' AND sale_date < DATE '2026-07-01'
GROUP BY store_id

Um mês sem vendas não gera linha, então uma média dos totais mensais dividiria só pelos meses com venda e inflaria o resultado. Dividir por 6 conta os meses vazios como zero.$q$),
  ($q$sql-dates-m5-e6$q$, $q$A diferença entre duas datas é o número de dias entre elas, sem contar o dia inicial: 28 (restantes de fevereiro) + 31 (março) = 59. Se o dia final também fosse contado (intervalo inclusivo) o resultado seria 60, e AGE responderia "2 meses", que é outra escala.$q$),
  ($q$sql-subqueries-m1-e1$q$, $q$SELECT name, unit_price
FROM products
WHERE unit_price > (SELECT AVG(unit_price) FROM products)

A subquery calcula a média uma vez e o WHERE compara cada produto com ela. Não dá para escrever WHERE unit_price > AVG(unit_price) direto, porque agregações não podem aparecer no WHERE.$q$),
  ($q$sql-subqueries-m1-e2$q$, $q$SELECT sale_id, total
FROM sales
WHERE total = (SELECT MAX(total) FROM sales)

Comparar com o MAX devolve todas as vendas que empatam no valor máximo. Um ORDER BY total DESC LIMIT 1 mostraria só uma delas.$q$),
  ($q$sql-subqueries-m1-e3$q$, $q$SELECT COUNT(*) AS qtd
FROM sales
WHERE total > (SELECT AVG(total) FROM sales)

A subquery calcula o ticket médio antes do filtro, e o COUNT(*) conta só as vendas que passaram. O ticket médio é a média de total, não de unit_price.$q$),
  ($q$sql-subqueries-m1-e4$q$, $q$SELECT sale_id, quantity, total
FROM sales
WHERE product_id = (SELECT product_id FROM products
                    WHERE unit_price = (SELECT MAX(unit_price) FROM products))

A subquery interna acha o maior preço, a do meio traduz esse preço no product_id e a consulta externa filtra as vendas desse produto. Compare sempre id com id e preço com preço.$q$),
  ($q$sql-subqueries-m1-e5$q$, $q$SELECT sale_id, total,
  ROUND(total - (SELECT AVG(total) FROM sales
                 WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01'), 2) AS acima_da_media
FROM sales
WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01'
  AND total > (SELECT AVG(total) FROM sales
               WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01')

A subquery não herda o WHERE da consulta externa: sem o filtro dentro dela, a média seria do semestre inteiro. O mesmo valor serve para filtrar e para calcular a diferença.$q$),
  ($q$sql-subqueries-m1-e6$q$, $q$SELECT p.category,
       SUM(s.total) AS faturamento,
       ROUND(SUM(s.total) - (
         SELECT AVG(f)
         FROM (
           SELECT SUM(s2.total) AS f
           FROM sales s2
           JOIN products p2 ON p2.product_id = s2.product_id
           GROUP BY p2.category
         ) t
       ), 2) AS dif_media
FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.category

A subquery escalar devolve um único número, a média dos faturamentos por categoria, que é reaproveitado em cada linha. A tabela derivada interna é necessária porque não se pode aplicar AVG diretamente sobre SUM no mesmo nível.$q$),
  ($q$sql-subqueries-m2-e1$q$, $q$SELECT s.sale_id
FROM sales s
WHERE s.total > (SELECT AVG(s2.total) FROM sales s2 WHERE s2.store_id = s.store_id)

O s2.store_id = s.store_id liga a subquery à linha externa, então a média é recalculada para a loja de cada venda. Sem essa correlação, a média seria a do reino inteiro.$q$),
  ($q$sql-subqueries-m2-e2$q$, $q$SELECT p.name
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM sales s
                  JOIN customers c ON c.customer_id = s.customer_id
                  WHERE s.product_id = p.product_id AND c.tier = 'ouro')

Para cada produto, a subquery procura alguma venda dele a um cliente ouro, e o NOT EXISTS mantém o produto só se não achar nenhuma. Filtrar tier <> 'ouro' num JOIN responderia outra pergunta: quais produtos algum cliente não ouro comprou.$q$),
  ($q$sql-subqueries-m2-e3$q$, $q$SELECT p.name, p.category, p.unit_price
FROM products p
WHERE p.unit_price > (SELECT AVG(p2.unit_price) FROM products p2 WHERE p2.category = p.category)

A condição p2.category = p.category faz a média ser recalculada para a categoria de cada produto. Os apelidos p e p2 distinguem a linha externa da tabela da subquery.$q$),
  ($q$sql-subqueries-m2-e4$q$, $q$SELECT se.seller_id, se.name
FROM sellers se
WHERE NOT EXISTS (SELECT 1 FROM sales s
                  WHERE s.seller_id = se.seller_id
                    AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')

O NOT EXISTS testa o vendedor inteiro: ele só passa se a subquery não encontrar nenhuma venda dele em junho. Filtrar vendas fora de junho num JOIN olharia venda por venda e deixaria passar quem vendeu em junho e em outros meses.$q$),
  ($q$sql-subqueries-m2-e5$q$, $q$SELECT s.sale_id, s.seller_id, s.total
FROM sales s
WHERE s.total = (SELECT MAX(s2.total) FROM sales s2 WHERE s2.seller_id = s.seller_id)

A subquery é recalculada para o vendedor de cada venda e devolve o recorde dele. Se um vendedor tiver duas vendas empatadas no recorde, as duas aparecem.$q$),
  ($q$sql-subqueries-m2-e6$q$, $q$SELECT s.sale_id
FROM sales s
WHERE s.quantity > (
  SELECT AVG(s2.quantity)
  FROM sales s2
  WHERE s2.product_id = s.product_id
)

A correlação s2.product_id = s.product_id faz a subquery calcular uma média diferente para cada produto. Sem ela, o valor seria a média global e a pergunta seria outra.$q$),
  ($q$sql-subqueries-m3-e1$q$, $q$SELECT customer_id, name
FROM customers
WHERE customer_id IN (SELECT s.customer_id FROM sales s
                      JOIN products p ON p.product_id = s.product_id
                      WHERE p.category = 'Artefatos')

O IN só pergunta se o cliente está na lista, então cada cliente aparece no máximo uma vez. Um JOIN direto repetiria o cliente para cada Artefato comprado.$q$),
  ($q$sql-subqueries-m3-e2$q$, $q$SELECT seller_id, name
FROM sellers se
WHERE EXISTS (SELECT 1 FROM sales s
              JOIN products p ON p.product_id = s.product_id
              WHERE s.seller_id = se.seller_id AND p.category = 'Artefatos')

O EXISTS para no primeiro Artefato encontrado e não multiplica linhas, então cada vendedor aparece uma vez. O SELECT 1 é só convenção: o EXISTS olha se há linhas, não o que elas contêm.$q$),
  ($q$sql-subqueries-m3-e3$q$, $q$SELECT product_id, name
FROM products
WHERE product_id IN (SELECT s.product_id FROM returns r JOIN sales s ON s.sale_id = r.sale_id)

A subquery traduz cada devolução no produto vendido. O IN mantém cada produto uma vez, mesmo que ele tenha sido devolvido mais de uma vez.$q$),
  ($q$sql-subqueries-m3-e4$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)
  AND NOT EXISTS (SELECT 1 FROM sales s
                  JOIN products p ON p.product_id = s.product_id
                  WHERE s.customer_id = c.customer_id AND p.category = 'Artefatos')

O NOT EXISTS sozinho também aceitaria quem nunca comprou nada, porque essa pessoa não tem nenhuma compra de Artefato. O EXISTS garante que o cliente já é comprador.$q$),
  ($q$sql-subqueries-m3-e5$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id
              WHERE s.customer_id = c.customer_id AND p.category = 'Artefatos')
  AND EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id
              WHERE s.customer_id = c.customer_id AND p.category = 'Armas')

Cada EXISTS verifica uma categoria em qualquer compra do cliente. Um IN ('Artefatos', 'Armas') num só filtro aceitaria quem comprou apenas uma das duas.$q$),
  ($q$sql-subqueries-m3-e6$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE c.customer_id IN (
        SELECT s.customer_id
        FROM sales s
        JOIN products p ON p.product_id = s.product_id
        WHERE p.category = 'Artefatos')
  AND c.customer_id IN (
        SELECT s.customer_id
        FROM sales s
        JOIN returns r ON r.sale_id = s.sale_id)

Cada IN transforma uma pergunta em uma lista de clientes, e o AND exige que o cliente esteja nas duas. Como IN testa pertencimento, o cliente aparece uma só vez, mesmo com várias compras ou devoluções.$q$),
  ($q$sql-subqueries-m4-e1$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date < DATE '2026-04-01')
  AND NOT EXISTS (SELECT 1 FROM sales s
                  WHERE s.customer_id = c.customer_id
                    AND s.sale_date >= DATE '2026-06-01' AND s.sale_date < DATE '2026-07-01')

O IN confirma a compra no trimestre e o NOT EXISTS correlacionado confirma que aquele cliente não comprou em junho. Sem a correlação, o NOT EXISTS perguntaria se alguém comprou em junho.$q$),
  ($q$sql-subqueries-m4-e2$q$, $q$SELECT c.name, ROUND(AVG(s.total), 2) AS ticket_medio
FROM customers c
JOIN sales s ON s.customer_id = c.customer_id
GROUP BY c.customer_id, c.name
HAVING AVG(s.total) > (SELECT AVG(total) FROM sales)

O HAVING compara a média de cada cliente, calculada depois do agrupamento, com a média geral vinda da subquery. Filtrar no WHERE descartaria vendas antes da média e mudaria o ticket do cliente.$q$),
  ($q$sql-subqueries-m4-e3$q$, $q$SELECT name
FROM customers
WHERE customer_id IN (SELECT customer_id FROM sales
                      WHERE product_id = (SELECT product_id FROM sales
                                          GROUP BY product_id
                                          ORDER BY SUM(total) DESC LIMIT 1))

A subquery mais interna acha o produto de maior faturamento, a do meio lista os compradores dele e o IN mostra cada cliente uma vez. "Mais faturou" é a soma de total, não de unidades.$q$),
  ($q$sql-subqueries-m4-e4$q$, $q$SELECT name, gasto_t1, gasto_t2
FROM (SELECT c.name,
        COALESCE((SELECT SUM(s.total) FROM sales s
                  WHERE s.customer_id = c.customer_id AND s.sale_date < DATE '2026-04-01'), 0) AS gasto_t1,
        COALESCE((SELECT SUM(s.total) FROM sales s
                  WHERE s.customer_id = c.customer_id
                    AND s.sale_date >= DATE '2026-04-01' AND s.sale_date < DATE '2026-07-01'), 0) AS gasto_t2
      FROM customers c) t
WHERE gasto_t2 > gasto_t1

A tabela derivada permite filtrar pelos aliases gasto_t1 e gasto_t2. O COALESCE é essencial: sem ele, quem não comprou no 1º trimestre teria gasto_t1 NULL e a comparação nunca seria verdadeira.$q$),
  ($q$sql-subqueries-m4-e5$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE c.customer_id IN (SELECT s.customer_id FROM sales s
                        JOIN products p ON p.product_id = s.product_id
                        GROUP BY s.customer_id
                        HAVING COUNT(DISTINCT p.category) = (SELECT COUNT(DISTINCT category) FROM products))

O cliente comprou todas as categorias quando o número de categorias distintas dele é igual ao total do catálogo. O DISTINCT é essencial: sem ele, cinco compras da mesma categoria pareceriam cinco categorias.$q$),
  ($q$sql-subqueries-m4-e6$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date >= '2026-01-01' AND sale_date < '2026-02-01')
  AND c.customer_id IN (SELECT customer_id FROM sales WHERE sale_date >= '2026-06-01' AND sale_date < '2026-07-01')

Como uma mesma linha de venda não pode estar em janeiro e em junho ao mesmo tempo, o filtro precisa vir de duas subqueries separadas que se encontram no cliente. O AND entre os dois IN faz essa interseção.$q$),
  ($q$sql-subqueries-m5-e1$q$, $q$SELECT st.name, st.city
FROM stores st
WHERE NOT EXISTS (SELECT 1 FROM customers c WHERE c.tier = 'bronze' AND c.city = st.city)

Com NOT IN, um NULL na lista torna a comparação desconhecida para toda loja e nada é devolvido. O NOT EXISTS só procura uma linha que case, e os NULL simplesmente não casam.$q$),
  ($q$sql-subqueries-m5-e2$q$, $q$SELECT sale_id, store_id, total
FROM sales
WHERE store_id IN (SELECT store_id FROM stores WHERE region = 'Sul')
  AND total > (SELECT AVG(total) FROM sales
               WHERE store_id IN (SELECT store_id FROM stores WHERE region = 'Sul'))

O IN aceita a lista de lojas do Sul. A média também precisa ser só das vendas do Sul: a subquery escalar não herda o filtro da consulta externa.$q$),
  ($q$sql-subqueries-m5-e3$q$, $q$SELECT se.name
FROM sellers se
WHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.total > 1000)

O EXISTS responde sim ou não para cada vendedor, então ele aparece no máximo uma vez. Um JOIN com sales repetiria o nome para cada venda grande.$q$),
  ($q$sql-subqueries-m5-e4$q$, $q$SELECT g.name, g.tier, g.gasto
FROM (SELECT c.customer_id, c.name, c.tier, SUM(s.total) AS gasto
      FROM customers c JOIN sales s ON s.customer_id = c.customer_id
      GROUP BY c.customer_id, c.name, c.tier) g
WHERE g.gasto > (SELECT AVG(g2.gasto)
                 FROM (SELECT c2.customer_id, c2.tier, SUM(s2.total) AS gasto
                       FROM customers c2 JOIN sales s2 ON s2.customer_id = c2.customer_id
                       GROUP BY c2.customer_id, c2.tier) g2
                 WHERE g2.tier = g.tier)

A média precisa estar na mesma granularidade do valor comparado: gasto por cliente. A média de total das vendas é o valor médio de UMA venda, bem menor que o gasto de um cliente, e quase todos passariam.$q$),
  ($q$sql-subqueries-m5-e5$q$, $q$SELECT sale_id, sale_date, total
FROM sales
WHERE sale_date = (SELECT MAX(sale_date) FROM sales)

A subquery acha a data mais recente e o filtro traz todas as vendas dessa data. ORDER BY sale_date DESC LIMIT 1 cortaria as outras vendas do mesmo dia.$q$),
  ($q$sql-subqueries-m5-e6$q$, $q$A e B usam agregados (MAX e AVG) e devolvem uma única linha, então servem como escalares. D usa IN, que aceita uma lista. C compara com = o resultado de uma subquery que devolve uma linha por venda do dia (4 linhas), e o banco rejeita. A correção é trocar = por IN ou agregar o resultado.$q$),
  ($q$sql-exists-m1-e1$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id
  WHERE s.customer_id = c.customer_id
)

EXISTS só pergunta se a subconsulta devolve alguma linha, então cada cliente aparece uma vez, tenha uma ou várias devoluções. Um JOIN direto entre as três tabelas repetiria o cliente a cada venda devolvida.$q$),
  ($q$sql-exists-m1-e2$q$, $q$SELECT st.store_id, st.name
FROM stores st
WHERE EXISTS (
  SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id
  WHERE s.store_id = st.store_id
    AND p.category = 'Armaduras'
    AND s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01'
)

A correlação s.store_id = st.store_id faz a subconsulta ser avaliada para cada loja. Só as lojas 1, 3 e 5 venderam Armaduras em maio.$q$),
  ($q$sql-exists-m1-e3$q$, $q$O JOIN produz uma linha por par cliente e venda: dois clientes compraram o Orbe duas vezes e aparecem duplicados em A. EXISTS para na primeira linha encontrada e não multiplica nada, então B lista cada comprador uma vez.$q$),
  ($q$sql-exists-m1-e4$q$, $q$SELECT c.tier, COUNT(*) AS clientes
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id
  WHERE s.customer_id = c.customer_id AND p.category = 'Armas'
)
GROUP BY c.tier

O EXISTS mantém cada cliente uma única vez antes do GROUP BY, então COUNT(*) conta pessoas. Com JOIN e COUNT(*), cada venda de Armas viraria uma linha a mais na contagem.$q$),
  ($q$sql-exists-m1-e5$q$, $q$SELECT s.sale_id, s.customer_id, s.product_id
FROM sales s
WHERE EXISTS (
  SELECT 1 FROM sales s2
  WHERE s2.customer_id = s.customer_id
    AND s2.product_id = s.product_id
    AND s2.sale_date > s.sale_date
)

A subconsulta procura, para cada venda, outra venda do mesmo cliente e produto em data posterior. A condição de tempo estrita evita que a venda case com ela mesma e deixa de fora a última compra da sequência.$q$),
  ($q$sql-exists-m1-e6$q$, $q$SELECT p.name,
       CASE WHEN EXISTS (
         SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id
         WHERE s.product_id = p.product_id
       ) THEN 'sim' ELSE 'não' END AS devolvido
FROM products p

No SELECT, o EXISTS vira um sinalizador por linha e nenhum produto é descartado. Colocá-lo no WHERE listaria só os produtos devolvidos.$q$),
  ($q$sql-exists-m2-e1$q$, $q$SELECT s.store_id, SUM(s.total) AS faturamento_sem_devolucao
FROM sales s
WHERE NOT EXISTS (SELECT 1 FROM returns r WHERE r.sale_id = s.sale_id)
GROUP BY s.store_id

O NOT EXISTS remove as vendas devolvidas antes da agregação. Subtrair o refund não serve aqui: algumas devoluções foram parciais e o pedido é excluir a venda inteira.$q$),
  ($q$sql-exists-m2-e2$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM stores st
  WHERE st.region = 'Sul'
    AND NOT EXISTS (
      SELECT 1 FROM sales s
      WHERE s.customer_id = c.customer_id AND s.store_id = st.store_id
    )
)

É a divisão relacional: o cliente entra quando não sobra nenhuma loja do Sul sem compra dele. Como as lojas vêm de stores, uma nova loja no Sul passa a ser exigida automaticamente, sem mexer na consulta.$q$),
  ($q$sql-exists-m2-e3$q$, $q$SELECT se.seller_id, se.name
FROM sellers se
JOIN stores st ON st.store_id = se.store_id
WHERE EXISTS (
  SELECT 1 FROM sales s JOIN customers c ON c.customer_id = s.customer_id
  WHERE s.seller_id = se.seller_id AND c.city = st.city
)

A subconsulta se correlaciona com duas tabelas de fora: o vendedor (se) e a loja dele (st). Clientes sem cidade nunca satisfazem c.city = st.city, o que está correto aqui.$q$),
  ($q$sql-exists-m2-e4$q$, $q$SELECT st.store_id, st.name
FROM stores st
WHERE NOT EXISTS (
  SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id
  WHERE s.store_id = st.store_id AND p.category = 'Artefatos'
    AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-07-01'
)

Todas as condições que definem a venda procurada ficam dentro do NOT EXISTS. Só as lojas 3 e 4 venderam Artefatos no trimestre, então as outras quatro aparecem.$q$),
  ($q$sql-exists-m2-e5$q$, $q$SELECT p.product_id, p.name
FROM products p
WHERE EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-04-01' AND s.sale_date < '2026-05-01')
  AND EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01')
  AND EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')

Cada EXISTS confirma um mês, e o AND exige os três. Uma alternativa equivalente é contar meses distintos por produto com HAVING COUNT(DISTINCT ...) = 3.$q$),
  ($q$sql-exists-m2-e6$q$, $q$Só o NOT EXISTS expressa "não existe compra de Poção deste cliente" e mantém quem nunca comprou. As versões com <> aceitam qualquer cliente que comprou outra coisa, mesmo que também tenha comprado Poções, e a última lista apenas quem nunca comprou nada.$q$),
  ($q$sql-exists-m3-e1$q$, $q$SELECT st.store_id, st.name
FROM stores st
WHERE EXISTS (
  SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id
  WHERE s.store_id = st.store_id AND r.reason = 'Defeito'
)

Sem correlação, o EXISTS pergunta apenas se existe alguma devolução por defeito no reino, e a resposta é sim para qualquer loja. Com s.store_id = st.store_id sobram as lojas 1, 3 e 4.$q$),
  ($q$sql-exists-m3-e2$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE EXISTS (
  SELECT 1 FROM sales s
  WHERE s.customer_id = c.customer_id AND s.product_id IN (14, 15)
)

Sem parênteses, o ramo "OR s.product_id = 15" encontra qualquer venda do Cristal e torna o EXISTS verdadeiro para todo cliente. Com IN, a correlação vale para os dois produtos.$q$),
  ($q$sql-exists-m3-e3$q$, $q$SELECT s.sale_id, s.product_id, s.quantity
FROM sales s
WHERE s.quantity = (
  SELECT MAX(s2.quantity) FROM sales s2
  WHERE s2.product_id = s.product_id
)

Na versão quebrada, as duas referências apontavam para a tabela da subconsulta e o filtro não fazia nada, então só apareciam vendas com quantidade 5. Com aliases, produtos cujo recorde é 3 (como a Lâmina de Filtro) também entram.$q$),
  ($q$sql-exists-m3-e4$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM stores st WHERE st.city = c.city)

Aqui o NULL está do lado de fora: city NOT IN (...) com city nula dá desconhecido e a linha cai. NOT EXISTS só pergunta se alguma loja casa, e como NULL não casa com nenhuma, os três clientes sem cidade aparecem.$q$),
  ($q$sql-exists-m3-e5$q$, $q$x NOT IN (a, b, NULL) equivale a x <> a AND x <> b AND x <> NULL. A última comparação é desconhecida, então o resultado nunca é verdadeiro. Use NOT EXISTS ou filtre c.city IS NOT NULL dentro da subconsulta.$q$),
  ($q$sql-exists-m3-e6$q$, $q$Uma agregação sem GROUP BY sempre devolve exatamente uma linha, mesmo sem vendas (com MAX nulo). EXISTS só verifica se há linha, não o valor, então fica verdadeiro para os 20 clientes. Para testar compras, use SELECT 1 sem agregação.$q$),
  ($q$sql-exists-m4-e1$q$, $q$EXISTS e IN apenas filtram linhas da tabela de fora; nenhuma coluna da subconsulta chega ao resultado. Quando a data de cada compra é pedida, o resultado tem uma linha por compra, e isso é JOIN. Aqui a "duplicação" é exatamente o que se quer.$q$),
  ($q$sql-exists-m4-e2$q$, $q$SELECT st.store_id, st.name,
       (SELECT COUNT(*) FROM sellers se WHERE se.store_id = st.store_id) AS vendedores,
       (SELECT COUNT(*) FROM sales s WHERE s.store_id = st.store_id) AS vendas
FROM stores st

Cada subconsulta conta em sua própria tabela, uma vez por loja. Juntar as duas tabelas no FROM gera vendedores x vendas linhas por loja e dobra as contagens, já que cada loja tem dois vendedores.$q$),
  ($q$sql-exists-m4-e3$q$, $q$SELECT se.seller_id, se.name
FROM sellers se
WHERE EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id)
  AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.seller_id = se.seller_id AND s.total <= 50)

A regra "para todas" vira a ausência de um contraexemplo. O EXISTS extra protege contra a verdade vazia: sem vendas, nenhuma venda seria ruim. A versão com GROUP BY e HAVING MIN(total) > 50 dá o mesmo resultado.$q$),
  ($q$sql-exists-m4-e4$q$, $q$No LEFT JOIN, a data deveria estar no ON (LEFT JOIN sales s ON ... AND s.sale_date >= '2026-06-01'). No WHERE, ela descarta as linhas sem venda, e as que sobram têm sale_id preenchido. O NOT EXISTS deixa as condições da venda procurada juntas dentro da subconsulta e não tem essa armadilha.$q$),
  ($q$sql-exists-m4-e5$q$, $q$SELECT s.seller_id, s.sale_id, s.sale_date, s.total
FROM sales s
WHERE NOT EXISTS (
  SELECT 1 FROM sales s2
  WHERE s2.seller_id = s.seller_id AND s2.sale_date > s.sale_date
)

Uma venda sobrevive quando nenhuma outra do mesmo vendedor é posterior. É equivalente a s.sale_date = (SELECT MAX(sale_date) ... do mesmo vendedor); se houvesse duas vendas na mesma data, as duas formas trariam as duas.$q$),
  ($q$sql-exists-m4-e6$q$, $q$SELECT p.product_id, p.name
FROM products p
WHERE EXISTS (SELECT 1 FROM sales s WHERE s.product_id = p.product_id)
  AND NOT EXISTS (
    SELECT 1 FROM sales s JOIN customers c ON c.customer_id = s.customer_id
    WHERE s.product_id = p.product_id AND c.tier = 'ouro'
  )

O NOT EXISTS afasta qualquer produto com ao menos uma venda para ouro. Filtrar c.tier <> 'ouro' em um JOIN faria o contrário: aceitaria produtos que também venderam para ouro, desde que tivessem outra venda.$q$),
  ($q$sql-exists-m5-e1$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM sales a
  JOIN sales b ON b.customer_id = a.customer_id
              AND b.sale_date > a.sale_date
              AND b.sale_date <= a.sale_date + 7
  WHERE a.customer_id = c.customer_id
)

O EXISTS procura qualquer par de compras próximas e devolve cada cliente uma vez, por mais pares que ele tenha. Com >= no lugar de >, duas compras no mesmo dia também contariam como "voltar".$q$),
  ($q$sql-exists-m5-e2$q$, $q$SELECT s.sale_id, s.customer_id, s.product_id
FROM sales s
JOIN returns r ON r.sale_id = s.sale_id
WHERE EXISTS (
  SELECT 1 FROM sales s2
  WHERE s2.customer_id = s.customer_id
    AND s2.product_id = s.product_id
    AND s2.sale_date > r.returned_on
)

O JOIN de fora fica no grão da venda devolvida (cada venda tem no máximo uma devolução), e o EXISTS procura uma nova compra depois da devolução. Comparar com s.sale_date contaria recompras feitas antes de o cliente devolver.$q$),
  ($q$sql-exists-m5-e3$q$, $q$SELECT c.tier,
       COUNT(*) AS clientes,
       COUNT(*) FILTER (WHERE EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id)) AS compradores,
       COUNT(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id
         WHERE s.customer_id = c.customer_id)) AS com_devolucao
FROM customers c
GROUP BY c.tier

A consulta fica no grão de clientes e cada EXISTS vira um sinalizador contado pelo FILTER. Com JOINs, clientes, compradores e devoluções seriam contados em linhas de venda.$q$),
  ($q$sql-exists-m5-e4$q$, $q$SELECT s.sale_id, s.customer_id, s.sale_date
FROM sales s
JOIN products p ON p.product_id = s.product_id
WHERE p.category = 'Artefatos'
  AND NOT EXISTS (
    SELECT 1 FROM sales e
    WHERE e.customer_id = s.customer_id AND e.sale_date < s.sale_date
  )

O NOT EXISTS olha todas as vendas do cliente, de qualquer categoria. Se a subconsulta também filtrasse Artefatos, ela acharia a primeira compra de Artefato, que não é a mesma coisa que a primeira compra.$q$),
  ($q$sql-exists-m5-e5$q$, $q$SELECT c.customer_id, c.name
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM sales s JOIN returns r ON r.sale_id = s.sale_id WHERE s.customer_id = c.customer_id)
  AND EXISTS (SELECT 1 FROM sales s JOIN products p ON p.product_id = s.product_id
              WHERE s.customer_id = c.customer_id AND p.category IN ('Armas', 'Armaduras'))
  AND NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id
                  AND s.sale_date >= '2026-06-01' AND s.sale_date < '2026-07-01')

Cada subconsulta responde a um critério sobre um recorte diferente das vendas. Tentar resolver tudo com um único JOIN misturaria as linhas: a venda de Arma e a ausência de junho não podem ser testadas na mesma linha.$q$),
  ($q$sql-exists-m5-e6$q$, $q$Quem tem devolução necessariamente comprou, então com_devolucao está contido em compradores. Compradores sem devolução = (6 - 2) + (5 - 3) + (6 - 3) = 4 + 2 + 3 = 9.$q$),
  ($q$sql-sets-m1-e1$q$, $q$SELECT customer_id FROM north_orders
INTERSECT
SELECT c.customer_id
FROM south_orders s
JOIN customers c ON c.legacy_code = s.client_code

INTERSECT devolve as linhas presentes nos dois resultados, sem repetição. As colunas precisam estar na mesma posição e ter tipos compatíveis, por isso o Sul é traduzido para customer_id antes.$q$),
  ($q$sql-sets-m1-e2$q$, $q$SELECT customer_id FROM north_orders
EXCEPT
SELECT c.customer_id
FROM south_orders s
JOIN customers c ON c.legacy_code = s.client_code

EXCEPT não é simétrico: A EXCEPT B é o que está em A e não em B. É o equivalente em conjuntos a um NOT EXISTS, e também elimina repetições do resultado.$q$),
  ($q$sql-sets-m1-e3$q$, $q$INTERSECT já devolve linhas distintas, e B devolve cada cliente uma vez porque parte de customers. A diferença prática: em B é fácil exibir name ou city; em A, acrescentar uma coluna muda o que está sendo comparado, pois INTERSECT compara a linha inteira.$q$),
  ($q$sql-sets-m1-e4$q$, $q$SELECT order_id, order_date, amount, 'Norte' AS origem FROM north_orders
UNION ALL
SELECT order_id, order_date, amount, 'Sul' AS origem FROM south_orders

UNION ALL empilha os 15 pedidos do Norte e os 16 do Sul sem comparar linhas. Como não há JOIN com o cadastro, os pedidos de código órfão continuam na lista. Os nomes das colunas do resultado vêm da primeira consulta.$q$),
  ($q$sql-sets-m1-e5$q$, $q$UNION ALL não remove repetições: devolve uma linha por pedido que chega a cada lado. O Norte contribui com 15 linhas; o Sul, depois do JOIN, com 16 - 3 = 13. Total: 28. As 12 linhas do UNION são os clientes distintos.$q$),
  ($q$sql-sets-m1-e6$q$, $q$SELECT st.store_id, p.category
FROM stores st
CROSS JOIN (SELECT DISTINCT category FROM products) p
EXCEPT
SELECT s.store_id, pr.category
FROM sales s JOIN products pr ON pr.product_id = s.product_id

EXCEPT com duas colunas subtrai pares, não valores isolados. Um par só sai do resultado quando aquela loja vendeu aquela categoria.$q$),
  ($q$sql-sets-m2-e1$q$, $q$SELECT mes, COUNT(*) AS pedidos, SUM(amount) AS faturamento
FROM (
  SELECT to_char(order_date, 'YYYY-MM') AS mes, amount FROM north_orders
  UNION ALL
  SELECT to_char(order_date, 'YYYY-MM') AS mes, amount FROM south_orders
) t
GROUP BY mes

Empilhar antes de agregar garante que cada pedido conte uma vez no mês certo. Com UNION, dois pedidos de mesmo mês e mesmo valor virariam um só, e a soma ficaria menor.$q$),
  ($q$sql-sets-m2-e2$q$, $q$SELECT COALESCE(r.name, 'Sem cadastro') AS regiao, SUM(t.amount) AS faturamento
FROM (
  SELECT customer_id, amount FROM north_orders
  UNION ALL
  SELECT c.customer_id, s.amount
  FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code
) t
LEFT JOIN customers cu ON cu.customer_id = t.customer_id
LEFT JOIN cities ci ON ci.city_id = cu.city_id
LEFT JOIN regions r ON r.region_id = ci.region_id
GROUP BY COALESCE(r.name, 'Sem cadastro')

Com LEFT JOIN em todas as etapas, nenhum pedido se perde e a soma das regiões bate com os 4.355,60 dos dois arquivos. Com INNER JOIN, os 597,90 dos pedidos órfãos desapareceriam sem aviso.$q$),
  ($q$sql-sets-m2-e3$q$, $q$SELECT c.name FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
WHERE n.order_date >= '2026-05-01' AND n.order_date < '2026-06-01'
UNION
SELECT c.name FROM south_orders s
JOIN customers c ON c.legacy_code = s.client_code
WHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01'

Brenna Vale comprou em maio nos dois arquivos: UNION a mantém uma vez só. Cada WHERE vale apenas para a consulta em que está escrito, então o filtro de data precisa aparecer nos dois lados.$q$),
  ($q$sql-sets-m2-e4$q$, $q$SELECT origem, pedidos, faturamento
FROM (
  SELECT 1 AS ordem, 'Norte' AS origem, COUNT(*) AS pedidos, SUM(amount) AS faturamento FROM north_orders
  UNION ALL
  SELECT 2, 'Sul', COUNT(*), SUM(amount) FROM south_orders
  UNION ALL
  SELECT 3, 'Total', COUNT(*), SUM(amount)
  FROM (SELECT amount FROM north_orders UNION ALL SELECT amount FROM south_orders) t
) q
ORDER BY ordem

A linha de total é uma terceira consulta, e a coluna ordem garante a sequência sem depender da ordem alfabética. Ordenar por origem também daria Norte, Sul, Total por coincidência, mas quebraria com outros rótulos.$q$),
  ($q$sql-sets-m2-e5$q$, $q$SELECT cu.customer_id, cu.name, SUM(t.amount) AS gasto
FROM (
  SELECT customer_id, amount FROM north_orders
  UNION ALL
  SELECT c.customer_id, s.amount
  FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code
) t
JOIN customers cu ON cu.customer_id = t.customer_id
GROUP BY cu.customer_id, cu.name

A soma acontece depois do empilhamento, então quem comprou nos dois arquivos tem os dois gastos somados. Com UNION, dois pedidos de mesmo cliente e mesmo valor seriam fundidos antes da soma.$q$),
  ($q$sql-sets-m2-e6$q$, $q$UNION remove as repetições, então quem comprou nos dois arquivos ou várias vezes conta uma vez. UNION ALL contaria pedidos, INTERSECT só os clientes dos dois arquivos, e somar os distintos de cada arquivo conta duas vezes quem comprou nos dois.$q$),
  ($q$sql-sets-m3-e1$q$, $q$SELECT product_id, SUM(total) AS faturamento
FROM (
  SELECT product_id, total FROM sales WHERE sale_date < '2026-04-01' AND product_id IN (14, 15)
  UNION ALL
  SELECT product_id, total FROM sales WHERE sale_date >= '2026-04-01' AND product_id IN (14, 15)
) t
GROUP BY product_id

O Orbe teve duas vendas de 600 e duas de 1500, e UNION guardou só uma de cada: o faturamento caiu de 6300 para 4200. Para somar, empilhe sempre com UNION ALL.$q$),
  ($q$sql-sets-m3-e2$q$, $q$SELECT order_id, customer_id, amount FROM north_orders
WHERE order_date >= '2026-04-01' AND order_date < '2026-05-01'
UNION ALL
SELECT s.order_id, c.customer_id, s.amount
FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code
WHERE s.order_date >= '2026-04-01' AND s.order_date < '2026-05-01'

Os nomes do resultado vêm da primeira consulta, e as demais só são encaixadas por posição: com tipos compatíveis, uma troca de colunas não gera erro, só dados embaralhados. Além disso, o JOIN comum descartava o pedido 2009, de um código sem cadastro; o LEFT JOIN o mantém com customer_id NULL.$q$),
  ($q$sql-sets-m3-e3$q$, $q$SELECT customer_id FROM customers
EXCEPT (
  SELECT customer_id FROM north_orders
  WHERE order_date >= '2026-05-01' AND order_date < '2026-06-01'
  UNION
  SELECT c.customer_id FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code
  WHERE s.order_date >= '2026-05-01' AND s.order_date < '2026-06-01'
)

Sem parênteses, A EXCEPT B UNION C vira (A EXCEPT B) UNION C e os compradores do Sul voltariam para a lista. Os parênteses fazem a subtração tirar os compradores dos dois arquivos de uma vez.$q$),
  ($q$sql-sets-m3-e4$q$, $q$SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount
FROM north_orders
ORDER BY customer_id, order_date DESC

DISTINCT ON guarda a primeira linha de cada customer_id segundo o ORDER BY. Em ordem crescente, a primeira é o pedido mais antigo; com DESC, é o mais recente.$q$),
  ($q$sql-sets-m3-e5$q$, $q$INTERSECT tem precedência maior que UNION e EXCEPT. A consulta é lida como A UNION (B INTERSECT C) = {1, 2, 3} UNION {3, 4} = {1, 2, 3, 4}. Lendo da esquerda para a direita, (A UNION B) INTERSECT C daria {3, 4}. Use parênteses para não depender da regra.$q$),
  ($q$sql-sets-m3-e6$q$, $q$SELECT c.legacy_code AS codigo
FROM north_orders n
JOIN customers c ON c.customer_id = n.customer_id
UNION
SELECT client_code FROM south_orders

O erro de tipo era um aviso de que os dois lados falavam línguas diferentes. Traduzindo o Norte para o código legado, a lista fica comparável e o UNION remove quem aparece nos dois arquivos.$q$),
  ($q$sql-sets-m4-e1$q$, $q$SELECT DISTINCT ON (store_id) store_id, sale_id, total
FROM sales
ORDER BY store_id, total DESC, sale_id

A loja 3 tem duas vendas de 1500. Sem o desempate por sale_id, o PostgreSQL pode escolher qualquer uma e o resultado deixa de ser reprodutível. Uma subconsulta com MAX(total) traria as duas.$q$),
  ($q$sql-sets-m4-e2$q$, $q$SELECT DISTINCT ON (customer_id) customer_id, store_id, sale_date
FROM sales
ORDER BY customer_id, sale_date, sale_id

DISTINCT ON é útil quando você precisa de colunas da linha vencedora, e não só do valor agregado. Um GROUP BY customer_id, store_id com MIN(sale_date) daria a primeira compra em cada loja, não a primeira loja.$q$),
  ($q$sql-sets-m4-e3$q$, $q$DISTINCT remove só linhas inteiramente iguais, e pedidos diferentes nunca são iguais. Os vários MAX são calculados de forma independente e podem misturar valores de pedidos diferentes. UNION apenas deduplica linhas idênticas. DISTINCT ON escolhe uma linha inteira por chave.$q$),
  ($q$sql-sets-m4-e4$q$, $q$Operações de conjunto tratam NULL como igual a NULL ao comparar linhas, então o NULL do lado prata é removido pelo NULL do lado bronze. EXCEPT sem ALL também elimina repetições. É diferente do NOT IN, que voltaria vazio por causa do NULL.$q$),
  ($q$sql-sets-m4-e5$q$, $q$SELECT p.product_id, p.name FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = 1
INTERSECT
SELECT p.product_id, p.name FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.store_id = 6

Cada lado tem uma linha por venda, mas INTERSECT compara conjuntos e devolve cada produto uma vez. A versão com EXISTS dupla daria o mesmo resultado partindo de products.$q$),
  ($q$sql-sets-m4-e6$q$, $q$DISTINCT ON fica com a primeira linha de cada cliente na ordem de data decrescente, ou seja, o pedido mais recente: A 30 (15/03), B 40 (20/03) e C 70. A soma é 140. Não é o maior valor de cada cliente.$q$),
  ($q$sql-sets-m5-e1$q$, $q$SELECT n.order_id, 'Norte' AS origem, c.name AS cliente, n.amount
FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id
UNION ALL
SELECT s.order_id, 'Sul' AS origem, COALESCE(c.name, 'Sem cadastro') AS cliente, s.amount
FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code

Cada lado resolve o próprio JOIN antes do empilhamento. O resultado tem 31 linhas, exatamente a soma dos dois arquivos: é o primeiro controle de que nada se perdeu.$q$),
  ($q$sql-sets-m5-e2$q$, $q$SELECT client_code, COUNT(*) AS pedidos, SUM(amount) AS valor
FROM south_orders
WHERE client_code IN (
  SELECT client_code FROM south_orders
  EXCEPT
  SELECT legacy_code FROM customers
)
GROUP BY client_code

O EXCEPT identifica as chaves órfãs (S-150, S-177 e S-199), e a consulta de fora mede o impacto delas. Os nomes das colunas do EXCEPT não precisam coincidir, só a posição e o tipo.$q$),
  ($q$sql-sets-m5-e3$q$, $q$SELECT c.name, to_char(n.order_date, 'YYYY-MM') AS mes
FROM north_orders n JOIN customers c ON c.customer_id = n.customer_id
INTERSECT
SELECT c.name, to_char(s.order_date, 'YYYY-MM') AS mes
FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code

Reduzir a data ao mês antes da interseção é o que define o critério. Interseccionar só os nomes responderia outra pergunta: quem comprou nos dois arquivos em qualquer momento.$q$),
  ($q$sql-sets-m5-e4$q$, $q$SELECT DISTINCT ON (customer_id) customer_id, order_id, order_date, amount, origem
FROM (
  SELECT customer_id, order_id, order_date, amount, 'Norte' AS origem FROM north_orders
  UNION ALL
  SELECT c.customer_id, s.order_id, s.order_date, s.amount, 'Sul' AS origem
  FROM south_orders s JOIN customers c ON c.legacy_code = s.client_code
) t
ORDER BY customer_id, order_date DESC, order_id DESC

Escolher o último pedido em cada arquivo e só depois juntar daria até duas linhas por cliente. Empilhar primeiro faz o DISTINCT ON comparar todos os pedidos do cliente.$q$),
  ($q$sql-sets-m5-e5$q$, $q$SELECT to_char(t.order_date, 'YYYY-MM') AS mes,
       SUM(t.amount) AS faturamento_total,
       COALESCE(SUM(t.amount) FILTER (WHERE t.orfao), 0) AS faturamento_orfao
FROM (
  SELECT order_date, amount, false AS orfao FROM north_orders
  UNION ALL
  SELECT s.order_date, s.amount, c.customer_id IS NULL AS orfao
  FROM south_orders s LEFT JOIN customers c ON c.legacy_code = s.client_code
) t
GROUP BY to_char(t.order_date, 'YYYY-MM')

O sinal calculado antes do empilhamento permite medir total e risco na mesma passada. Sem o COALESCE, março apareceria com NULL em vez de 0.$q$),
  ($q$sql-sets-m5-e6$q$, $q$O INNER JOIN descarta todo pedido cujo código não encontra par no cadastro, exatamente os da tabela. Valor perdido: 128,00 + 59,90 + 410,00 = 597,90. É por isso que a reconciliação com o total do arquivo importa.$q$),
  ($q$sql-cte-m1-e1$q$, $q$WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id)
SELECT seller_id, faturamento
FROM f
WHERE faturamento > (SELECT AVG(faturamento) FROM f)

A CTE f tem uma linha por vendedor, então AVG(faturamento) sobre ela é a média entre vendedores. A armadilha é comparar com AVG(total) de sales, que é o ticket médio de uma venda, uma régua muito mais baixa.$q$),
  ($q$sql-cte-m1-e2$q$, $q$WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id)
SELECT customer_id, gasto
FROM g
WHERE gasto > (SELECT AVG(gasto) FROM g)

Como a CTE parte de sales, só entram clientes que compraram, exatamente o grupo pedido. A média é calculada sobre os gastos por cliente, não sobre as vendas individuais.$q$),
  ($q$sql-cte-m1-e3$q$, $q$WITH v AS (SELECT product_id, COUNT(*) AS vendas FROM sales GROUP BY product_id)
SELECT product_id, vendas
FROM v
WHERE vendas > (SELECT AVG(vendas) FROM v)

A CTE produz uma contagem por produto vendido, e a subquery escalar tira a média dessas contagens. "Acima da média" é estritamente maior: produtos exatamente na média ficam de fora.$q$),
  ($q$sql-cte-m1-e4$q$, $q$WITH f AS (SELECT seller_id, SUM(total) AS faturamento FROM sales GROUP BY seller_id),
     m AS (SELECT AVG(faturamento) AS media FROM f)
SELECT se.name, f.faturamento, ROUND(f.faturamento - m.media, 2) AS diferenca
FROM f
JOIN sellers se ON se.seller_id = f.seller_id
CROSS JOIN m
WHERE f.faturamento > m.media

A CTE m tem uma única linha, então o CROSS JOIN apenas cola a média em cada vendedor sem multiplicar linhas. Assim a média pode ser usada tanto no filtro quanto no cálculo da diferença.$q$),
  ($q$sql-cte-m1-e5$q$, $q$WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id),
     acima AS (SELECT customer_id FROM g WHERE gasto > (SELECT AVG(gasto) FROM g))
SELECT c.tier, COUNT(*) AS clientes
FROM acima a
JOIN customers c ON c.customer_id = a.customer_id
GROUP BY c.tier

Cada etapa resolve um pedaço: gasto por cliente, filtro pela média e só então a contagem por tier. O INNER JOIN a partir de acima garante que níveis sem cliente acima da média não apareçam.$q$),
  ($q$sql-cte-m1-e6$q$, $q$WITH fat_loja AS (
  SELECT store_id, SUM(total) AS faturamento
  FROM sales
  GROUP BY store_id
)
SELECT COUNT(*) FILTER (WHERE faturamento > (SELECT AVG(faturamento) FROM fat_loja)) AS lojas_acima,
       COUNT(*) AS total_lojas
FROM fat_loja

A CTE dá nome ao faturamento por loja e pode ser reutilizada: uma vez para a média, outra para contar quantas lojas a superam. Escrever o GROUP BY duas vezes seria repetição e fonte de divergência.$q$),
  ($q$sql-cte-m2-e1$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
FROM sales
GROUP BY 1
ORDER BY 1

O formato 'YYYY-MM' agrupa todas as vendas do mesmo mês e, por começar pelo ano, ordena cronologicamente. O exercício é ordenado, então o ORDER BY faz parte da resposta.$q$),
  ($q$sql-cte-m2-e2$q$, $q$WITH primeira AS (SELECT customer_id, MIN(sale_date) AS d FROM sales GROUP BY customer_id)
SELECT to_char(d, 'YYYY-MM') AS mes, COUNT(*) AS novos_clientes
FROM primeira
GROUP BY 1

A CTE reduz cada cliente a uma linha com a data da estreia, então cada cliente é contado uma única vez, no mês em que chegou. Contar clientes distintos por mês de venda contaria também quem já tinha comprado antes.$q$),
  ($q$sql-cte-m2-e3$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS numero_vendas, ROUND(AVG(total), 2) AS ticket_medio
FROM sales
GROUP BY 1

Ticket médio é o valor médio de uma venda, ou seja, a média de total. Usar unit_price daria o preço médio de um item, ignorando a quantidade comprada.$q$),
  ($q$sql-cte-m2-e4$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1)
SELECT mes, faturamento
FROM m
WHERE faturamento = (SELECT MAX(faturamento) FROM m)

Comparar com o MAX da própria CTE devolve o mês de pico e, se houvesse empate, todos os meses empatados.$q$),
  ($q$sql-cte-m2-e5$q$, $q$WITH f AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento FROM sales GROUP BY 1),
     d AS (SELECT to_char(s.sale_date, 'YYYY-MM') AS mes, SUM(r.refund) AS reembolsos
           FROM returns r JOIN sales s ON s.sale_id = r.sale_id GROUP BY 1)
SELECT f.mes, f.faturamento, COALESCE(d.reembolsos, 0) AS reembolsos,
       f.faturamento - COALESCE(d.reembolsos, 0) AS liquido
FROM f
LEFT JOIN d ON d.mes = f.mes

Agregar cada lado em sua própria CTE antes de juntar evita que as devoluções multipliquem o faturamento. O LEFT JOIN com COALESCE mantém meses sem devolução com reembolso 0, e o mês considerado é o da venda.$q$),
  ($q$sql-cte-m2-e6$q$, $q$WITH mensal AS (
  SELECT TO_CHAR(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
  FROM sales
  GROUP BY TO_CHAR(sale_date, 'YYYY-MM')
)
SELECT mes, faturamento
FROM mensal
WHERE faturamento < (SELECT AVG(faturamento) FROM mensal)

A CTE mensal resolve a mudança de granularidade (de venda para mês), e só depois a média é calculada sobre a granularidade correta. Misturar os níveis (comparar o mês com a média das vendas) devolve uma comparação sem sentido.$q$),
  ($q$sql-cte-m3-e1$q$, $q$WITH r AS (SELECT st.region, SUM(s.total) AS fat FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region)
SELECT region, 100.0 * fat / (SELECT SUM(fat) FROM r) AS percentual
FROM r

O denominador é a soma de todas as regiões, ou seja, o faturamento total do reino. Multiplicar por 100 coloca o resultado na escala de 0 a 100 pedida.$q$),
  ($q$sql-cte-m3-e2$q$, $q$WITH c AS (SELECT p.category, SUM(s.total) AS fat FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)
SELECT category, 100.0 * fat / (SELECT SUM(fat) FROM c) AS percentual
FROM c

A participação no faturamento compara somas de total. Contar vendas mediria a participação em quantidade de pedidos, que é outra métrica.$q$),
  ($q$sql-cte-m3-e3$q$, $q$WITH l AS (SELECT store_id, SUM(total) AS fat FROM sales GROUP BY store_id)
SELECT store_id, ROUND(100.0 * fat / (SELECT SUM(fat) FROM l), 2) AS percentual
FROM l

O ROUND precisa envolver a conta inteira, já na escala de 0 a 100. Arredondar a fração antes de multiplicar por 100 perde precisão: sobram só valores múltiplos de 1, como 17.00.$q$),
  ($q$sql-cte-m3-e4$q$, $q$WITH c AS (SELECT p.category, SUM(s.quantity) AS itens FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category)
SELECT category, ROUND(100.0 * itens / (SELECT SUM(itens) FROM c), 2) AS percentual_itens
FROM c

A medida é a soma de quantity, não de total: uma categoria pode ter muitos itens baratos e pouco faturamento. O 100.0 garante a conta em numeric, sem divisão inteira.$q$),
  ($q$sql-cte-m3-e5$q$, $q$WITH v AS (SELECT seller_id, store_id, SUM(total) AS fat FROM sales GROUP BY seller_id, store_id),
     l AS (SELECT store_id, SUM(fat) AS fat_loja FROM v GROUP BY store_id)
SELECT v.seller_id, v.store_id, ROUND(100.0 * v.fat / l.fat_loja, 2) AS pct_na_loja
FROM v
JOIN l ON l.store_id = v.store_id

Cada vendedor é comparado com o total da própria loja, que vem da segunda CTE. Dividir pelo total do reino responderia outra pergunta: o peso do vendedor no reino inteiro.$q$),
  ($q$sql-cte-m3-e6$q$, $q$WITH por_regiao_categoria AS (
  SELECT st.region, p.category, SUM(s.total) AS fat
  FROM sales s
  JOIN stores st ON st.store_id = s.store_id
  JOIN products p ON p.product_id = s.product_id
  GROUP BY st.region, p.category
),
total_regiao AS (
  SELECT region, SUM(fat) AS fat_regiao
  FROM por_regiao_categoria
  GROUP BY region
)
SELECT rc.region, rc.category, ROUND(100.0 * rc.fat / tr.fat_regiao, 2) AS pct_na_regiao
FROM por_regiao_categoria rc
JOIN total_regiao tr ON tr.region = rc.region

Encadear CTEs separa os dois níveis de agregação: a primeira mantém o detalhe (região e categoria) e a segunda resume o denominador (região). Juntando as duas pela região, cada categoria é dividida pelo total certo.$q$),
  ($q$sql-cte-m4-e1$q$, $q$SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto,
       DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar
FROM sales
GROUP BY customer_id

A recência conta a partir da última compra, por isso MAX(sale_date). Subtrair duas datas em PostgreSQL devolve um inteiro de dias.$q$),
  ($q$sql-cte-m4-e2$q$, $q$WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id)
SELECT customer_id,
       CASE WHEN gasto >= 2500 THEN 'Campeão'
            WHEN compras >= 6 THEN 'Fiel'
            ELSE 'Ocasional' END AS segmento
FROM base

Como o CASE devolve o primeiro WHEN verdadeiro, testar Campeão antes de Fiel já garante que Fiel seja só quem não é Campeão. Inverter a ordem rotularia Campeões com 6 ou mais compras como Fiéis.$q$),
  ($q$sql-cte-m4-e3$q$, $q$WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id),
     seg AS (SELECT customer_id, gasto,
                    CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento
             FROM base)
SELECT segmento, COUNT(*) AS clientes, ROUND(AVG(gasto), 2) AS gasto_medio
FROM seg
GROUP BY segmento

Como seg tem uma linha por cliente, AVG(gasto) é a média por cliente. A ordem do CASE continua decisiva: Campeão precisa ser testado antes de Fiel.$q$),
  ($q$sql-cte-m4-e4$q$, $q$WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto,
                     DATE '2026-06-30' - MAX(sale_date) AS dias_sem_comprar
              FROM sales GROUP BY customer_id),
     fieis AS (SELECT * FROM base WHERE gasto < 2500 AND compras >= 6)
SELECT c.name, f.dias_sem_comprar
FROM fieis f
JOIN customers c ON c.customer_id = f.customer_id
WHERE f.dias_sem_comprar > 20

Fiel não é só quem tem 6 ou mais compras: é quem tem isso sem ser Campeão, daí o gasto < 2500. O filtro de recência é estrito, mais de 20 dias.$q$),
  ($q$sql-cte-m4-e5$q$, $q$WITH base AS (SELECT customer_id, COUNT(*) AS compras, SUM(total) AS gasto FROM sales GROUP BY customer_id),
     seg AS (SELECT gasto, CASE WHEN gasto >= 2500 THEN 'Campeão' WHEN compras >= 6 THEN 'Fiel' ELSE 'Ocasional' END AS segmento FROM base),
     tot AS (SELECT segmento, SUM(gasto) AS fat FROM seg GROUP BY segmento)
SELECT segmento, ROUND(100.0 * fat / (SELECT SUM(fat) FROM tot), 2) AS pct_faturamento
FROM tot

Cada etapa sobe um nível de agregação: venda, cliente, segmento. A soma de tot é o faturamento do reino, e o percentual é sobre dinheiro, não sobre número de clientes.$q$),
  ($q$sql-cte-m4-e6$q$, $q$WITH cliente AS (
  SELECT c.customer_id, c.name, COUNT(*) AS compras, SUM(s.total) AS gasto
  FROM customers c
  JOIN sales s ON s.customer_id = c.customer_id
  GROUP BY c.customer_id, c.name
)
SELECT name, gasto, 2500 - gasto AS falta
FROM cliente
WHERE gasto < 2500 AND compras >= 6 AND gasto >= 2000

A CTE entrega uma linha por cliente com compras e gasto, e o WHERE aplica as três regras: não ser Campeão (gasto < 2500), ser Fiel (compras >= 6) e estar perto do topo (gasto >= 2000). Remover a primeira regra deixaria os próprios Campeões na lista.$q$),
  ($q$sql-cte-m5-e1$q$, $q$WITH v AS (SELECT COUNT(*) AS vendas FROM sales),
     d AS (SELECT COUNT(*) AS devolvidas FROM returns)
SELECT 100.0 * d.devolvidas / v.vendas AS pct_devolvidas
FROM v, d

COUNT devolve inteiros, e a divisão inteira jogaria fora as casas decimais (ou zeraria o resultado). O 100.0 no início converte a conta para numeric.$q$),
  ($q$sql-cte-m5-e2$q$, $q$WITH v AS (SELECT store_id, COUNT(*) AS vendedores FROM sellers GROUP BY store_id),
     f AS (SELECT store_id, SUM(total) AS faturamento FROM sales GROUP BY store_id)
SELECT v.store_id, v.vendedores, f.faturamento
FROM v
JOIN f ON f.store_id = v.store_id

Se você juntar sellers e sales pela loja antes de agregar, cada venda se repete uma vez por vendedor da loja e o SUM(total) fica multiplicado. Agregando antes, cada CTE tem uma linha por loja e o JOIN não duplica nada.$q$),
  ($q$sql-cte-m5-e3$q$, $q$WITH g AS (SELECT customer_id, SUM(total) AS gasto FROM sales GROUP BY customer_id)
SELECT ROUND(AVG(COALESCE(g.gasto, 0)), 2) AS gasto_medio
FROM customers c
LEFT JOIN g ON g.customer_id = c.customer_id

O LEFT JOIN mantém os clientes sem compra, que chegam com gasto NULL. Como AVG ignora NULL, o COALESCE transforma esse NULL em 0 para que eles entrem no denominador.$q$),
  ($q$sql-cte-m5-e4$q$, $q$WITH a AS (SELECT s.store_id, COUNT(*) AS n FROM sales s JOIN products p ON p.product_id = s.product_id
           WHERE p.category = 'Artefatos' GROUP BY s.store_id)
SELECT st.name, COALESCE(a.n, 0) AS vendas_artefatos
FROM stores st
LEFT JOIN a ON a.store_id = st.store_id

Filtrar a categoria dentro da CTE, antes do LEFT JOIN, impede que o WHERE elimine as lojas sem Artefatos. O COALESCE converte o NULL dessas lojas em 0.$q$),
  ($q$sql-cte-m5-e5$q$, $q$WITH m AS (SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS vendas FROM sales GROUP BY 1)
SELECT mes, vendas
FROM m
WHERE vendas = (SELECT MIN(vendas) FROM m)

Comparar com o mínimo devolve todos os meses empatados. ORDER BY vendas LIMIT 1 escolheria um só, de forma arbitrária, e esconderia os demais.$q$),
  ($q$sql-cte-m5-e6$q$, $q$WITH ticket_loja AS (
  SELECT store_id, AVG(total) AS ticket
  FROM sales
  GROUP BY store_id
)
SELECT ROUND((SELECT AVG(total) FROM sales), 2) AS ticket_reino,
       ROUND(AVG(ticket), 2) AS media_das_lojas
FROM ticket_loja

Média de médias só coincide com a média geral quando todos os grupos têm o mesmo tamanho. Aqui as lojas vendem quantidades diferentes, então as duas versões divergem, e a CTE deixa explícito de qual granularidade cada número vem.$q$),
  ($q$sql-validation-m1-e1$q$, $q$SELECT COUNT(*) AS pedidos,
       COUNT(c.customer_id) AS com_cliente,
       COUNT(*) - COUNT(c.customer_id) AS sem_cliente
FROM south_orders s
LEFT JOIN customers c ON c.legacy_code = s.client_code

O LEFT JOIN mantém os 16 pedidos, e a diferença entre COUNT(*) e COUNT(c.customer_id) revela quantos não encontraram cliente. Com um INNER JOIN, os pedidos órfãos sumiriam sem aviso, e ninguém perceberia a perda.$q$),
  ($q$sql-validation-m1-e2$q$, $q$15 linhas dos pedidos mais 5 clientes sem pedido dão 20. O LEFT JOIN nunca tem menos linhas que a tabela da esquerda, mas pode ter muito mais quando a relação é 1:N. Antes de rodar, vale prever o número de linhas: a previsão é a primeira verificação.$q$),
  ($q$sql-validation-m1-e3$q$, $q$SELECT COUNT(DISTINCT c.customer_id) AS clientes_norte
FROM customers c
JOIN north_orders n ON n.customer_id = c.customer_id

COUNT(*) conta as linhas do JOIN, e elas têm a granularidade de pedido. Para responder em granularidade de cliente, é preciso contar clientes distintos. Um resultado igual a uma contagem conhecida de outra tabela (aqui, 15 pedidos) é um sinal clássico de que a granularidade está errada.$q$),
  ($q$sql-validation-m1-e4$q$, $q$Um LEFT JOIN preserva cada linha da esquerda pelo menos uma vez; só passa de 15 se alguma delas casar com várias linhas da direita. O resultado é uma duplicação (fan-out) e qualquer SUM sobre as colunas da esquerda ficará inflado.$q$),
  ($q$sql-validation-m1-e5$q$, $q$SELECT s.order_id, s.client_code, s.amount
FROM south_orders s
LEFT JOIN customers c ON c.legacy_code = s.client_code
WHERE c.customer_id IS NULL
ORDER BY s.order_id

O anti-join mostra exatamente as linhas que o JOIN comum descartaria. Listar as linhas perdidas é mais útil do que só contá-las: permite perguntar quem cadastrou cada código e se o valor é relevante.$q$),
  ($q$sql-validation-m1-e6$q$, $q$SELECT etapa, linhas, valor
FROM (
  SELECT 'todos' AS etapa, COUNT(*) AS linhas, SUM(amount) AS valor, 1 AS ordem
  FROM south_orders
  UNION ALL
  SELECT 'com_cliente', COUNT(*), SUM(s.amount), 2
  FROM south_orders s
  WHERE EXISTS (SELECT 1 FROM customers c WHERE c.legacy_code = s.client_code)
  UNION ALL
  SELECT 'orfaos', COUNT(*), SUM(s.amount), 3
  FROM south_orders s
  WHERE NOT EXISTS (SELECT 1 FROM customers c WHERE c.legacy_code = s.client_code)
) t
ORDER BY ordem

As duas últimas linhas particionam a primeira: linhas e valor de com_cliente mais orfaos devem ser iguais aos de todos (13 + 3 = 16 pedidos). Esse fecho é a própria validação, e EXISTS garante que nenhum pedido seja contado duas vezes.$q$),
  ($q$sql-validation-m2-e1$q$, $q$SELECT COUNT(*) AS vendas,
       COUNT(DISTINCT sale_id) AS ids_distintos,
       SUM(total) AS receita,
       SUM(quantity * unit_price) AS receita_itens,
       SUM(total) - SUM(quantity * unit_price) AS diferenca
FROM sales

Duas verificações em uma consulta: a chave é única quando COUNT(*) e COUNT(DISTINCT) coincidem, e o total gravado confere com quantidade x preço quando a diferença é zero. Um resultado diferente de zero apontaria para dados inconsistentes antes de qualquer análise.$q$),
  ($q$sql-validation-m2-e2$q$, $q$SELECT s.store_id, SUM(s.total) AS receita
FROM sales s
GROUP BY s.store_id

Ligar sales a sellers pela loja faz cada venda se repetir uma vez por vendedor da loja (duas vezes aqui), e a receita dobra. O JOIN estava ali sem necessidade: o store_id já existe em sales. Um JOIN só deve entrar na consulta quando traz uma informação que a pergunta usa.$q$),
  ($q$sql-validation-m2-e3$q$, $q$Soma das partes menor que o total indica perda de linhas, tipicamente um JOIN comum que exclui o que não tem par. Maior que o total indicaria duplicação. A comparação com SUM direto na tabela de fatos é a conferência mais barata que existe.$q$),
  ($q$sql-validation-m2-e4$q$, $q$SELECT SUM(s.total) AS receita_total,
       SUM(s.total) FILTER (WHERE r.sale_id IS NOT NULL) AS receita_devolvida,
       SUM(s.total) FILTER (WHERE r.sale_id IS NULL) AS receita_sem_devolucao,
       CASE WHEN SUM(s.total) = SUM(s.total) FILTER (WHERE r.sale_id IS NOT NULL)
                               + SUM(s.total) FILTER (WHERE r.sale_id IS NULL)
            THEN 'sim' ELSE 'nao' END AS confere
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id

As duas somas condicionais formam uma partição das vendas, então a soma delas deve ser igual ao total, e o CASE transforma essa conferência em uma coluna legível. O mesmo padrão serve para qualquer relatório que divida um total em partes.$q$),
  ($q$sql-validation-m2-e5$q$, $q$SELECT COUNT(*) FILTER (WHERE r.refund = s.total) AS integrais,
       COUNT(*) FILTER (WHERE r.refund < s.total) AS parciais,
       COUNT(*) FILTER (WHERE r.refund > s.total) AS excessivas
FROM returns r
JOIN sales s ON s.sale_id = r.sale_id

As três contagens cobrem todas as possibilidades de comparação. A coluna excessivas é um teste negativo: o valor esperado é zero, e qualquer número maior revelaria um erro de cadastro antes de ele contaminar o total reembolsado.$q$),
  ($q$sql-validation-m2-e6$q$, $q$Comparar o número de linhas com o número de chaves distintas é um teste interno de unicidade: não precisa de gabarito externo. Executar sem erro, o tamanho do resultado ou o tempo não dizem nada sobre duplicação.$q$),
  ($q$sql-validation-m3-e1$q$, $q$WITH norte AS (
  SELECT customer_id, SUM(amount) AS total
  FROM north_orders
  GROUP BY customer_id
), sul AS (
  SELECT c.customer_id, SUM(s.amount) AS total
  FROM south_orders s
  JOIN customers c ON c.legacy_code = s.client_code
  GROUP BY c.customer_id
)
SELECT c.customer_id,
       COALESCE(n.total, 0) AS total_norte,
       COALESCE(sl.total, 0) AS total_sul
FROM customers c
LEFT JOIN norte n ON n.customer_id = c.customer_id
LEFT JOIN sul sl ON sl.customer_id = c.customer_id

Cada CTE entrega uma linha por cliente, então o JOIN final é 1:1 e nenhuma soma se multiplica. Essa é a regra de ouro: agregue antes de juntar quando duas relações 1:N partem da mesma chave. Brenna passa a ter total_norte = 260,50 e total_sul = 112,00.$q$),
  ($q$sql-validation-m3-e2$q$, $q$SELECT store_id,
       COUNT(*) AS vendas,
       COUNT(DISTINCT customer_id) AS clientes
FROM sales
GROUP BY store_id

COUNT(*) responde na granularidade da linha (venda), e COUNT(DISTINCT customer_id) responde na do cliente. Misturar as duas é fonte comum de erro quando o enunciado diz "clientes" e a consulta devolve "vendas".$q$),
  ($q$sql-validation-m3-e3$q$, $q$A causa é a multiplicação 3 x 1 entre os pedidos dos dois arquivos. A correção estrutural é agregar cada lado antes do JOIN. SUM(DISTINCT) apenas esconde o sintoma e erra quando dois pedidos têm o mesmo valor.$q$)
on conflict (exercise_id) do update set body = excluded.body;
commit;
