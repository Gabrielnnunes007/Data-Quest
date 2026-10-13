-- DATA QUEST seed, parte 16 de 16. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into private.boss_hints (slot_id, body) values
  ($q$the-archivist-hint-1$q$, $q$Cada item do pedido mora em uma tabela só: products, stores ou sellers. Comece descobrindo qual.$q$),
  ($q$the-archivist-hint-2$q$, $q$O Arquivista confere a resposta pela chave. Sempre traga o id pedido (product_id, store_id, seller_id) ao lado da informação.$q$),
  ($q$the-archivist-hint-3$q$, $q$Desconto de 10% é multiplicar por 0.9. Expressões no SELECT viram colunas; dê um nome com AS.$q$),
  ($q$the-archivist-hint-4$q$, $q$SELECT product_id, name, unit_price * 0.9 AS preco_feira
FROM products;

Ainda faltam as categorias únicas, as cidades das lojas e as lojas dos vendedores.$q$),
  ($q$valdris-hint-1$q$, $q$Valdris compara a lista inteira. Se você trouxer colunas extras, a lista já é outra. Selecione apenas o id pedido.$q$),
  ($q$valdris-hint-2$q$, $q$city = NULL nunca é verdadeiro. Para testar ausência de valor existe um operador próprio.$q$),
  ($q$valdris-hint-3$q$, $q$Datas podem ser filtradas com BETWEEN (inclui as pontas). Para 'começa com', LIKE com o curinga % depois da letra.$q$),
  ($q$valdris-hint-4$q$, $q$SELECT sale_id FROM sales
WHERE store_id = 3 AND total > 500;

SELECT customer_id FROM customers
WHERE city IS NULL;

Faltam os produtos, as vendas de março e os nomes.$q$),
  ($q$the-order-knight-hint-1$q$, $q$Top N é sempre: ordenar pelo critério certo e limitar a quantidade de linhas.$q$),
  ($q$the-order-knight-hint-2$q$, $q$ORDER BY é crescente por padrão. "Mais caro" e "mais recente" pedem DESC; "mais antigo" e "menor" usam a ordem padrão.$q$),
  ($q$the-order-knight-hint-3$q$, $q$No ranking de junho, o WHERE escolhe as vendas do mês e só então ORDER BY e LIMIT entram em ação.$q$),
  ($q$the-order-knight-hint-4$q$, $q$SELECT product_id FROM products
ORDER BY unit_price DESC
LIMIT 3;

Repita a ideia para vendas, vendedores, clientes e junho.$q$),
  ($q$the-merchant-hint-1$q$, $q$Cada linha de sales é uma transação, mas o comerciante quer uma linha por loja. Pense em como resumir várias linhas em uma só.$q$),
  ($q$the-merchant-hint-2$q$, $q$Funções como SUM, COUNT e AVG trabalham junto com GROUP BY. Contar clientes diferentes exige um cuidado extra dentro do COUNT.$q$),
  ($q$the-merchant-hint-3$q$, $q$Para somar apenas algumas linhas sem criar outra consulta, pesquise SUM(CASE WHEN ... THEN ... END) ou a cláusula FILTER (WHERE ...).$q$),
  ($q$the-merchant-hint-4$q$, $q$SELECT store_id,
       SUM(total) AS faturamento,
       COUNT(DISTINCT customer_id) AS clientes
FROM sales
GROUP BY store_id;

Ainda faltam o ticket médio, o faturamento desde abril e o relatório por produto.$q$),
  ($q$the-gatekeeper-hint-1$q$, $q$Os dois arquivos não falam a mesma língua: o Norte guarda o id do cliente, o Sul guarda outro identificador. Procure no cadastro de clientes a coluna que faz a ponte.$q$),
  ($q$the-gatekeeper-hint-2$q$, $q$Clientes sem pedidos em uma região também precisam aparecer. Nem todo tipo de JOIN preserva as linhas da tabela da esquerda.$q$),
  ($q$the-gatekeeper-hint-3$q$, $q$Juntar as duas tabelas de pedidos na mesma consulta multiplica linhas e infla os totais. Agregue cada região separadamente (subquery ou CTE) antes de juntar.$q$),
  ($q$the-gatekeeper-hint-4$q$, $q$Pedidos órfãos:
SELECT s.order_id, s.client_code
FROM south_orders s
LEFT JOIN customers c ON c.legacy_code = s.client_code
WHERE c.customer_id IS NULL;

Agora reconstrua a visão por cliente.$q$),
  ($q$the-alchemist-hint-1$q$, $q$Se você filtrar com WHERE antes de agrupar, grupos sem nenhuma linha somem. A Alquimista quer ver os zeros.$q$),
  ($q$the-alchemist-hint-2$q$, $q$COALESCE(coluna, valor) devolve o primeiro valor não nulo. É o jeito idiomático de preencher lacunas na saída.$q$),
  ($q$the-alchemist-hint-3$q$, $q$SUM(CASE WHEN condição THEN 1 ELSE 0 END) ou COUNT(*) FILTER (WHERE condição) contam só parte das linhas, mantendo todos os grupos.$q$),
  ($q$the-alchemist-hint-4$q$, $q$SELECT store_id,
       SUM(CASE WHEN total >= 500 THEN 1 ELSE 0 END) AS grandes
FROM sales
GROUP BY store_id;

Para o percentual: 100.0 * (contagem condicional) / COUNT(*).$q$),
  ($q$the-chronos-hint-1$q$, $q$O mês precisa sair exatamente como 'YYYY-MM'. to_char(sale_date, 'YYYY-MM') faz isso; DATE_TRUNC devolve uma data, não um texto.$q$),
  ($q$the-chronos-hint-2$q$, $q$MIN e MAX funcionam em datas. E no Postgres, data menos data já devolve o número de dias.$q$),
  ($q$the-chronos-hint-3$q$, $q$EXTRACT(DOW FROM data) devolve 0 para domingo e 6 para sábado.$q$),
  ($q$the-chronos-hint-4$q$, $q$SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS faturamento
FROM sales
GROUP BY 1;

SELECT seller_id, MIN(sale_date) AS primeira, MAX(sale_date) - MIN(sale_date) AS dias
FROM sales GROUP BY seller_id;$q$),
  ($q$the-hydra-hint-1$q$, $q$Sempre que o enunciado diz "acima da média", existe uma consulta menor que calcula essa média primeiro.$q$),
  ($q$the-hydra-hint-2$q$, $q$EXISTS (SELECT 1 ...) testa se há pelo menos uma linha relacionada. NOT EXISTS encontra quem não tem nenhuma.$q$),
  ($q$the-hydra-hint-3$q$, $q$Na cabeça 4, a subquery precisa olhar para a loja da linha de fora (correlacionada). Na cabeça 5, primeiro some por cliente, depois tire a média dessas somas.$q$),
  ($q$the-hydra-hint-4$q$, $q$SELECT product_id FROM products
WHERE unit_price > (SELECT AVG(unit_price) FROM products);

SELECT customer_id FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.customer_id = c.customer_id);$q$),
  ($q$the-cartographer-hint-1$q$, $q$Escreva primeiro uma CTE que resume (por loja, por vendedor, por cliente) e só depois a consulta final que compara ou divide.$q$),
  ($q$the-cartographer-hint-2$q$, $q$A média por loja da região não é AVG(total) das vendas. Primeiro some por loja, depois tire a média dessas somas.$q$),
  ($q$the-cartographer-hint-3$q$, $q$Para a primeira compra, MIN(sale_date) por cliente em uma CTE. Depois agrupe essas datas por mês.$q$),
  ($q$the-cartographer-hint-4$q$, $q$WITH por_loja AS (
  SELECT store_id, SUM(total) AS fat FROM sales GROUP BY store_id
)
SELECT store_id, 100.0 * fat / (SELECT SUM(fat) FROM por_loja) AS pct
FROM por_loja;$q$),
  ($q$the-oracle-hint-1$q$, $q$Pense em uma forma de acessar o registro anterior sem perder o detalhe de cada venda. GROUP BY resume demais.$q$),
  ($q$the-oracle-hint-2$q$, $q$Existe uma família de funções que calcula sobre um conjunto de linhas relacionadas sem agrupá-las. Uma delas acessa a linha anterior.$q$),
  ($q$the-oracle-hint-3$q$, $q$Pesquise sobre LAG(), RANK() e SUM(...) OVER (PARTITION BY ... ORDER BY ...).$q$),
  ($q$the-oracle-hint-4$q$, $q$SELECT sale_id, total,
  SUM(total) OVER (PARTITION BY seller_id) AS total_vendedor,
  LAG(total) OVER (PARTITION BY seller_id ORDER BY sale_date) AS anterior
FROM sales;

Ainda faltam o ranking, a diferença e o percentual.$q$),
  ($q$the-counselor-hint-1$q$, $q$Escreva a fórmula em português antes do SQL: numerador, denominador e o nível (loja, nível, categoria).$q$),
  ($q$the-counselor-hint-2$q$, $q$Para taxas e receita líquida, comece por sales e faça LEFT JOIN com returns. Cada venda tem no máximo uma devolução, então o total não se multiplica.$q$),
  ($q$the-counselor-hint-3$q$, $q$SUM(...) FILTER (WHERE período) cria uma coluna para cada período na mesma linha. Depois é só aplicar (novo - antigo) / antigo * 100.$q$),
  ($q$the-counselor-hint-4$q$, $q$SELECT s.store_id,
       100.0 * COUNT(r.return_id) / COUNT(*) AS taxa_devolucao,
       SUM(s.total) - COALESCE(SUM(r.refund), 0) AS liquido
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id;$q$),
  ($q$the-sovereign-hint-1$q$, $q$Para cada item, defina a linha do resultado (loja, mês, cliente, produto) e a tabela intermediária que você precisa antes dela.$q$),
  ($q$the-sovereign-hint-2$q$, $q$Acumulados e rankings usam window functions sobre um resultado já agregado: agregue em uma CTE e aplique OVER (...) na consulta de fora.$q$),
  ($q$the-sovereign-hint-3$q$, $q$O acumulado ANTES de um produto é o acumulado até ele menos o próprio faturamento. Divida pelo total geral, SUM(...) OVER ().$q$),
  ($q$the-sovereign-hint-4$q$, $q$WITH m AS (
  SELECT to_char(sale_date, 'YYYY-MM') AS mes, SUM(total) AS fat
  FROM sales GROUP BY 1
)
SELECT mes, SUM(fat) OVER (ORDER BY mes) AS acumulado
FROM m;

Para a recompra: conte compras por (loja, cliente) em uma CTE e depois a fração com n >= 2.$q$),
  ($q$serpent-of-indentation-hint-1$q$, $q$Para cada item com "por ...", devolva um DataFrame com a coluna de id e a coluna da resposta, por exemplo species[["species_id"]] mais uma coluna nova.$q$),
  ($q$serpent-of-indentation-hint-2$q$, $q$Uma função def porte(kg) com if/else pode ser aplicada a uma coluna inteira com .apply(porte).$q$),
  ($q$serpent-of-indentation-hint-3$q$, $q$Colunas de texto têm o acessor .str: .str.upper(), .str.len(). Para listas sem repetição, set() ou .unique().$q$),
  ($q$serpent-of-indentation-hint-4$q$, $q$species['com_taxa'] = species['price_kg'] * 1.1
resultado = species[['species_id', 'com_taxa']]

Repita a ideia para porte, nomes e zonas.$q$),
  ($q$column-golem-hint-1$q$, $q$df[["a", "b"]] devolve um DataFrame com as colunas pedidas. Sempre traga o id junto da informação.$q$),
  ($q$column-golem-hint-2$q$, $q$Operações entre colunas são feitas linha a linha: harvests["value"] / harvests["kg"].$q$),
  ($q$column-golem-hint-3$q$, $q$len(df) ou df.shape[0] dão o número de linhas.$q$),
  ($q$column-golem-hint-4$q$, $q$harvests['valor_kg'] = harvests['value'] / harvests['kg']
harvests['taxa'] = harvests['value'] * 0.05
resultado = harvests[['harvest_id', 'valor_kg', 'taxa']]$q$),
  ($q$sieve-witch-hint-1$q$, $q$A Bruxa compara a lista inteira. Selecione apenas a coluna de id no final: df[mascara]["harvest_id"].$q$),
  ($q$sieve-witch-hint-2$q$, $q$Em pandas, cada condição vai entre parênteses: (cond1) & (cond2). Sem eles, a precedência do & quebra o filtro.$q$),
  ($q$sieve-witch-hint-3$q$, $q$isin([...]) para listas de valores, between(início, fim) para intervalos (inclusive), isna() para vazios e str.contains(texto, case=False) para trechos de texto.$q$),
  ($q$sieve-witch-hint-4$q$, $q$mascara = (harvests['zone'] == 'Vale Sombrio') & (harvests['kg'] > 8)
resultado = harvests[mascara]['harvest_id']$q$),
  ($q$knight-of-order-hint-1$q$, $q$sort_values(coluna, ascending=False).head(n) ou df.nlargest(n, coluna) dão o top N.$q$),
  ($q$knight-of-order-hint-2$q$, $q$Datas também se ordenam: o mais antigo é o menor joined_on (nsmallest).$q$),
  ($q$knight-of-order-hint-3$q$, $q$Series.rank(ascending=False) devolve a posição de cada linha. Converta para int se quiser números inteiros.$q$),
  ($q$knight-of-order-hint-4$q$, $q$resultado = species.nlargest(3, 'price_kg')['species_id']

species['posicao'] = species['price_kg'].rank(ascending=False)$q$),
  ($q$aggregator-automaton-hint-1$q$, $q$groupby("zone") junta as linhas de cada zona. Depois escolha a função: sum, mean, size, nunique.$q$),
  ($q$aggregator-automaton-hint-2$q$, $q$Named aggregation: .agg(total_kg=("kg", "sum"), media_valor=("value", "mean"), especies=("species_id", "nunique")).$q$),
  ($q$aggregator-automaton-hint-3$q$, $q$Use as_index=False ou .reset_index() para que zone vire uma coluna do resultado.$q$),
  ($q$aggregator-automaton-hint-4$q$, $q$resultado = harvests.groupby('zone', as_index=False).agg(
    total_kg=('kg', 'sum'),
    especies=('species_id', 'nunique'),
)$q$),
  ($q$swamp-wraith-hint-1$q$, $q$Remova duplicatas primeiro, depois padronize textos, converta tipos e só então agrupe. Limpar depois de agrupar não funciona.$q$),
  ($q$swamp-wraith-hint-2$q$, $q$kg chega como texto ("4,1", " 9.7 ", "n/d"). strip, replace(",", ".") e pd.to_numeric(..., errors="coerce") transformam o que é número e deixam NaN no resto.$q$),
  ($q$swamp-wraith-hint-3$q$, $q$kg.isna() vira True/False; somar booleanos conta os True. Agrupe essa coluna por coletor para manter também quem tem 0.$q$),
  ($q$swamp-wraith-hint-4$q$, $q$fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl.groupby('collector', as_index=False)['kg'].sum()$q$),
  ($q$two-faced-mask-hint-1$q$, $q$harvests se liga a species por species_id e a collectors por collector_id. merge(..., on="chave").$q$),
  ($q$two-faced-mask-hint-2$q$, $q$how="left" com indicator=True cria a coluna _merge; "left_only" marca quem não encontrou par. ~serie.isin(outra) também resolve.$q$),
  ($q$two-faced-mask-hint-3$q$, $q$Tabelas com as mesmas colunas se empilham com pd.concat([a, b]). merge é para juntar colunas de tabelas diferentes.$q$),
  ($q$two-faced-mask-hint-4$q$, $q$m = harvests.merge(species, on='species_id')
resultado = m.groupby('category', as_index=False)['value'].sum()

todas = pd.concat([harvests, harvests_2025])$q$),
  ($q$sap-serpent-hint-1$q$, $q$As colunas de data chegam como datetime64. Use o acessor .dt: .dt.strftime("%Y-%m"), .dt.dayofweek, .dt.month.$q$),
  ($q$sap-serpent-hint-2$q$, $q$Data menos data é um Timedelta; .dt.days transforma em número de dias.$q$),
  ($q$sap-serpent-hint-3$q$, $q$dt.dayofweek vai de 0 (segunda) a 6 (domingo). Sábado e domingo são >= 5. Some os True por zona para manter as zonas com 0.$q$),
  ($q$sap-serpent-hint-4$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')
resultado = harvests.groupby('mes', as_index=False)['value'].sum()$q$),
  ($q$loom-golem-hint-1$q$, $q$pivot_table(index="zone", columns="category", values="kg", aggfunc="sum") transforma linhas em colunas. Cada coluna de categoria é uma resposta.$q$),
  ($q$loom-golem-hint-2$q$, $q$fill_value=0 troca as combinações sem colheita por 0. Depois, reset_index() traz zone de volta como coluna.$q$),
  ($q$loom-golem-hint-3$q$, $q$pd.crosstab(linhas, colunas) conta ocorrências de cada combinação. Use category nas linhas e zone nas colunas.$q$),
  ($q$loom-golem-hint-4$q$, $q$m = harvests.merge(species, on='species_id')
resultado = m.pivot_table(index='zone', columns='category', values='kg',
                           aggfunc='sum', fill_value=0).reset_index()$q$),
  ($q$python-final-boss-hint-1$q$, $q$Antes de codar, escreva a granularidade de cada resposta (coletor, zona, espécie, cliente, guilda) e de quais tabelas ela depende.$q$),
  ($q$python-final-boss-hint-2$q$, $q$Agrupe por zona e mês, some o valor e use groupby("zone")["value"].idxmax() para achar a linha do maior mês de cada zona.$q$),
  ($q$python-final-boss-hint-3$q$, $q$Crie uma coluna "q1"/"q2" com np.where(mes <= 3, ...) e faça pivot_table com as duas colunas. Depois (q2 - q1) / q1 * 100.$q$),
  ($q$python-final-boss-hint-4$q$, $q$total = harvests.groupby('collector_id', as_index=False)['value'].sum()
total['pct'] = 100 * total['value'] / total['value'].sum()

dias = (orders['delivered_on'] - orders['ordered_on']).dt.days
orders['lento'] = dias > 7$q$),
  ($q$pbi-the-architect-hint-1$q$, $q$Uma tabela tem uma linha por evento (pedido) e números para somar. A outra tem uma linha por coisa (loja) e textos para filtrar. Qual lado é o "um"?$q$),
  ($q$pbi-the-architect-hint-2$q$, $q$Compare cada ID_Loja de fVendas com a lista de dLoja. Toda linha da fato que não encontra par na dimensão vai parar em um grupo sem nome.$q$),
  ($q$pbi-the-architect-hint-3$q$, $q$Separe as linhas da fato em três baldes: lojas do Sul (1 e 3), lojas de outras regiões e lojas que não existem em dLoja. Some Valor em cada balde.$q$),
  ($q$pbi-the-architect-hint-4$q$, $q$As lojas 5 e 7 não estão em dLoja: os pedidos 1003, 1006 e 1008 caem em "(Em branco)". O Sul é formado pelos pedidos das lojas 1 e 3 (1001, 1004 e 1005).$q$),
  ($q$pbi-the-alchemist-hint-1$q$, $q$Unpivot gera uma linha por par (produto, mês). Mas preste atenção ao que o Power Query faz com células null nessa operação.$q$),
  ($q$pbi-the-alchemist-hint-2$q$, $q$Na junção externa esquerda, um produto sem par em Precos continua na tabela, mas com Preco = null. Qualquer conta com null resulta em null.$q$),
  ($q$pbi-the-alchemist-hint-3$q$, $q$Escreva as linhas longas: P01 tem 2 meses preenchidos, P02 tem 2, P03 tem 3, P04 tem 1. Depois multiplique a quantidade de cada produto pelo seu preço.$q$),
  ($q$pbi-the-alchemist-hint-4$q$, $q$Some as quantidades por produto: P01 = 22, P02 = 13, P03 = 27, P04 = 4 (sem preço). Multiplique pelos preços e some só os que têm preço.$q$),
  ($q$pbi-the-abacus-hint-1$q$, $q$SUMX percorre fPedidos e calcula a expressão em cada linha (contexto de linha). Só depois soma os resultados.$q$),
  ($q$pbi-the-abacus-hint-2$q$, $q$DISTINCTCOUNT conta nomes diferentes, não pedidos. Quantos clientes diferentes aparecem na tabela?$q$),
  ($q$pbi-the-abacus-hint-3$q$, $q$Calcule Qtd × Preco × (1 − Desconto) para cada um dos 8 pedidos. P3 e P8 têm desconto; P4 também.$q$),
  ($q$pbi-the-abacus-hint-4$q$, $q$As receitas por pedido são 1500, 120, 72, 1710, 1500, 300, 75 e 120. Premium são os pedidos com preço unitário a partir de 500 (P1, P4, P5).$q$),
  ($q$pbi-the-warden-hint-1$q$, $q$Um filtro booleano em CALCULATE (Coluna = valor) substitui o filtro que já existia naquela coluna, mas preserva os filtros nas outras colunas.$q$),
  ($q$pbi-the-warden-hint-2$q$, $q$ALL(dProduto[Categoria]) remove só o filtro de categoria: o canal continua filtrado. REMOVEFILTERS() sem argumentos remove tudo, inclusive segmentadores.$q$),
  ($q$pbi-the-warden-hint-3$q$, $q$Calcule antes: total geral, total de cada canal e total de cada categoria. Os percentuais são a célula dividida por um desses totais.$q$),
  ($q$pbi-the-warden-hint-4$q$, $q$Loja Física soma 800, E-commerce 1200, total 2000. Roupas soma 1000. Em Vendas Grandes, na linha E-commerce, entram só as linhas desse canal com Valor >= 300.$q$),
  ($q$pbi-the-chronomancer-hint-1$q$, $q$TOTALYTD soma desde 1º de janeiro do ano do contexto até a última data visível. SAMEPERIODLASTYEAR desloca o mesmo período um ano para trás.$q$),
  ($q$pbi-the-chronomancer-hint-2$q$, $q$Crescimento % = (atual − anterior) / anterior × 100. Vale para o mês isolado e para o acumulado.$q$),
  ($q$pbi-the-chronomancer-hint-3$q$, $q$O terceiro argumento de TOTALYTD é a data de FIM do ano fiscal, no formato "mm-dd".$q$),
  ($q$pbi-the-chronomancer-hint-4$q$, $q$Some janeiro a junho de cada ano para ter os dois acumulados. Para a média móvel de junho, use abril, maio e junho de 2025.$q$),
  ($q$pbi-the-mirage-hint-1$q$, $q$Olhos comparam comprimentos em uma mesma base muito melhor que ângulos ou áreas.$q$),
  ($q$pbi-the-mirage-hint-2$q$, $q$No nível Categoria, o atingimento é soma das Vendas da categoria dividida pela soma das Metas, e não a média dos percentuais.$q$),
  ($q$pbi-the-mirage-hint-3$q$, $q$Uma categoria pode bater 100% no agregado e ainda ter uma subcategoria muito abaixo. Calcule Vendas / Meta linha a linha.$q$),
  ($q$pbi-the-mirage-hint-4$q$, $q$Eletro: 700/710. Casa: 500/500. Moda: 300/280. No nível de subcategoria, procure quem tem Vendas menor que a Meta.$q$),
  ($q$pbi-the-herald-hint-1$q$, $q$A regra devolve todas as regiões ligadas ao e-mail de quem está logado. Um e-mail pode ter mais de uma linha em dAcesso.$q$),
  ($q$pbi-the-herald-hint-2$q$, $q$ALL remove filtros do relatório, mas não remove a segurança em nível de linha: para o usuário, as linhas bloqueadas simplesmente não existem.$q$),
  ($q$pbi-the-herald-hint-3$q$, $q$RLS se aplica a quem tem permissão de leitura (Visualizador). A saída limpa é uma função própria para quem precisa ver tudo.$q$),
  ($q$pbi-the-herald-hint-4$q$, $q$dani vê Sul (L1, L2) e Norte (L3, L4). ana vê só o Sul: para ela, o "total da rede" é a soma de L1 e L2.$q$),
  ($q$powerbi-final-boss-hint-1$q$, $q$Filtros de dCalendario chegam a todas as linhas da fato. Filtros de dLoja só alcançam linhas cujo ID_Loja existe em dLoja.$q$),
  ($q$powerbi-final-boss-hint-2$q$, $q$Quando nenhum filtro está ativo em dLoja (ou quando ALL o remove), as linhas sem correspondência também entram na soma. Quando um filtro de região está ativo, elas ficam de fora.$q$),
  ($q$powerbi-final-boss-hint-3$q$, $q$Monte quatro somas: 2025 inteiro (jan + fev), Norte em fev/2024, Norte em fev/2025 e o total de fev/2025 com e sem L4.$q$),
  ($q$powerbi-final-boss-hint-4$q$, $q$Norte = L2 + L3. O Sul em fev/2025 vale 150; o denominador do % da Regiao inclui todas as linhas de fev/2025, inclusive a de L4. A RLS do Norte nunca mostra L4.$q$),
  ($q$proj-scope-wraith-hint-1$q$, $q$Um bom projeto começa pela decisão que alguém vai tomar com ele. Releia o caso: o que a diretora precisa decidir no T3?$q$),
  ($q$proj-scope-wraith-hint-2$q$, $q$Receita total mistura clientes novos e antigos. Se o medo é "os clientes não estão voltando", qual número mede exatamente isso?$q$),
  ($q$proj-scope-wraith-hint-3$q$, $q$Calcule a taxa de recompra de cada trimestre (2+ pedidos / ativos) em porcentagem e subtraia. Para o ticket, divida receita por pedidos.$q$),
  ($q$proj-scope-wraith-hint-4$q$, $q$T1: 744/2400 dá um número redondo; T2: 702/2600 também. O ticket do T2 fica pouco acima de 122. No escopo, corte o que não ajuda a decidir sobre CRM.$q$),
  ($q$proj-corrupted-ledger-hint-1$q$, $q$Avalie a amostra em quatro dimensões: unicidade (duplicatas), completude (nulos), consistência (mesma coisa escrita de jeitos diferentes) e validade (valores impossíveis).$q$),
  ($q$proj-corrupted-ledger-hint-2$q$, $q$Leia cada linha perguntando: a data existe? A quantidade faz sentido? O valor bate com a quantidade? O id se repete?$q$),
  ($q$proj-corrupted-ledger-hint-3$q$, $q$Remova a duplicata primeiro e só depois calcule: linhas com cliente_id vazio / total de linhas restantes x 100.$q$),
  ($q$proj-corrupted-ledger-hint-4$q$, $q$Restam 7 linhas e só um pedido sem cliente. Nada se apaga em silêncio: o que é ambíguo é confirmado com a área e documentado. Olhe com atenção o mês da data de 1005 e o valor de 1007.$q$),
  ($q$proj-insight-automaton-hint-1$q$, $q$Cada pedido do conselho tem um nível de detalhe: loja, categoria, mês ou tier. Escolha o GROUP BY certo para cada um e nomeie a coluna-chave exatamente como pedido.$q$),
  ($q$proj-insight-automaton-hint-2$q$, $q$Nem toda venda tem devolução. Se você usar INNER JOIN com returns, vendas sem devolução somem e o faturamento bruto fica errado.$q$),
  ($q$proj-insight-automaton-hint-3$q$, $q$LEFT JOIN returns, COALESCE(SUM(refund), 0) para lojas sem reembolso, e to_char(sale_date, 'YYYY-MM') para o mês. A taxa é 100.0 * reembolso / bruto.$q$),
  ($q$proj-insight-automaton-hint-4$q$, $q$SELECT s.store_id,
       SUM(s.total) AS bruto,
       COALESCE(SUM(r.refund), 0) AS reembolsos
FROM sales s
LEFT JOIN returns r ON r.sale_id = s.sale_id
GROUP BY s.store_id;

A partir daqui saem o líquido e a taxa. Categoria, mês e tier pedem JOINs com products e customers.$q$),
  ($q$proj-vanity-mask-hint-1$q$, $q$O diretor quer saber "estamos bem ou mal?". Isso só se responde comparando o realizado com uma referência: a meta.$q$),
  ($q$proj-vanity-mask-hint-2$q$, $q$O atingimento total não é a média dos atingimentos das regiões: some todas as receitas, some todas as metas e só então divida.$q$),
  ($q$proj-vanity-mask-hint-3$q$, $q$Gauges e pizzas gastam espaço e dificultam comparação. Barras alinhadas com marcador de meta permitem comparar 4 regiões de uma vez.$q$),
  ($q$proj-vanity-mask-hint-4$q$, $q$Receita total 1,8 milhão, meta total 1,85 milhão. A região crítica fica na casa de 84% de atingimento; divida a receita dela pelos pedidos e compare com as outras.$q$),
  ($q$portfolio-boss-hint-1$q$, $q$Um projeto feio pode ser melhorado amanhã. Um vazamento de dados pessoais ou de credenciais causa dano real hoje.$q$),
  ($q$portfolio-boss-hint-2$q$, $q$Um commit novo que apaga um arquivo não apaga o arquivo dos commits antigos. Qualquer pessoa pode navegar pelo histórico.$q$),
  ($q$portfolio-boss-hint-3$q$, $q$O README que funciona abre com o problema, o resultado com número e os links. Lista de ferramentas e instruções de instalação vêm depois.$q$),
  ($q$portfolio-boss-hint-4$q$, $q$Revogue a senha, limpe o histórico, ignore .env e os CSVs com dados pessoais. O comando que você roda antes de todo commit tem duas palavras e começa com "git". Commits bons usam verbo + o que mudou.$q$),
  ($q$project-final-boss-hint-1$q$, $q$Pergunta → dados → análise → recomendação → entrega. Cada pergunta do dragão ataca uma dessas etapas.$q$),
  ($q$project-final-boss-hint-2$q$, $q$O churn geral é o total de cancelamentos dividido pelo total de assinantes, não a média das três taxas.$q$),
  ($q$project-final-boss-hint-3$q$, $q$Multiplique os cancelamentos de cada plano pela mensalidade e some. Veja qual plano pesa mais na perda e qual tem a maior taxa.$q$),
  ($q$project-final-boss-hint-4$q$, $q$515 cancelamentos em 7.500 assinantes. A perda passa de R$ 31 mil e o Básico sozinho perde quase R$ 18 mil. Desconfie de conclusões causais tiradas de grupos que se autosselecionaram.$q$),
  ($q$en-lexicon-wraith-hint-1$q$, $q$Primeiro leia a mensagem inteira para entender o contexto; depois volte em cada frase citada na pergunta.$q$),
  ($q$en-lexicon-wraith-hint-2$q$, $q$"Eventually" e "actually" são falsos cognatos clássicos. Nenhum dos dois significa o que parece em português.$q$),
  ($q$en-lexicon-wraith-hint-3$q$, $q$"Upstream" é tudo o que vem antes do seu pipeline (fontes, APIs). "Schema" é a estrutura: nomes e tipos de colunas.$q$),
  ($q$en-lexicon-wraith-hint-4$q$, $q$"Eventually" = em algum momento, no fim das contas. "Actually" = na verdade. O valor do outlier e o cargo do stakeholder estão escritos literalmente no texto.$q$),
  ($q$en-changelog-golem-hint-1$q$, $q$Changelogs separam o que quebra (Breaking changes), o que vai sair no futuro (Deprecations), o que foi consertado (Fixes) e o que ainda está errado (Known issues).$q$),
  ($q$en-changelog-golem-hint-2$q$, $q$Para cada linha do código do time, procure a seção do changelog que fala daquela função. Não esqueça a versão do Python do servidor.$q$),
  ($q$en-changelog-golem-hint-3$q$, $q$Algo deprecated ainda existe e funciona, mas tem data para sumir. Removed (ou "no longer accepts") quebra agora.$q$),
  ($q$en-changelog-golem-hint-4$q$, $q$O servidor tem 3.9, que saiu da lista de suportados. sep foi trocado por outro nome escrito na mesma linha. 50 milhões é mais que 10 milhões. A correção vem num patch logo depois da 3.0.0.$q$),
  ($q$en-inbox-serpent-hint-1$q$, $q$O e-mail cita dois totais de deals. A divergência é a diferença entre eles.$q$),
  ($q$en-inbox-serpent-hint-2$q$, $q$A apresentação ao board é uma data; o prazo que Mark dá a Lucas é outra. "At the latest" marca o limite.$q$),
  ($q$en-inbox-serpent-hint-3$q$, $q$Uma boa resposta agradece, confirma que você está investigando, dá um prazo realista antes do limite e não culpa ninguém.$q$),
  ($q$en-inbox-serpent-hint-4$q$, $q$Subtraia 398 de 412. O limite é "Friday noon". "Loop in" = colocar alguém na conversa. O owner é a pessoa de Finance citada no último parágrafo.$q$),
  ($q$en-boardroom-mask-hint-1$q$, $q$Antes de escolher a frase, acompanhe a coluna de receita trimestre a trimestre: sobe, desce ou fica igual?$q$),
  ($q$en-boardroom-mask-hint-2$q$, $q$"Peak" é o ponto mais alto da série. Para churn, o pico é o maior percentual da coluna.$q$),
  ($q$en-boardroom-mask-hint-3$q$, $q$Variação percentual = (novo - antigo) / antigo x 100. Diferença entre duas taxas em % se diz em percentage points.$q$),
  ($q$en-boardroom-mask-hint-4$q$, $q$Receita: (1150 - 800) / 800. Churn de 4.0% para 4.5% é uma subida de meio ponto percentual. "Walk through" = explicar passo a passo.$q$),
  ($q$en-syntax-automaton-hint-1$q$, $q$Procure palavras que "travam" o tempo verbal: last month, since, for, if.$q$),
  ($q$en-syntax-automaton-hint-2$q$, $q$Com um período terminado no passado (last month, yesterday, in 2024), o inglês usa past simple, não present perfect.$q$),
  ($q$en-syntax-automaton-hint-3$q$, $q$Voz passiva = be + particípio (drive, drove, ...). Primeira condicional = if + presente, will + verbo.$q$),
  ($q$en-syntax-automaton-hint-4$q$, $q$Since vem com um ponto no tempo (since March); duração usa outra preposição. Customers é contável: less serve para incontáveis, e para contáveis usa-se a outra palavra.$q$),
  ($q$en-behavioral-witch-hint-1$q$, $q$Situation = contexto; Task = o desafio ou objetivo; Action = o que VOCÊ fez; Result = o que mudou, de preferência com números.$q$),
  ($q$en-behavioral-witch-hint-2$q$, $q$Os números do Result estão no último parágrafo da transcrição.$q$),
  ($q$en-behavioral-witch-hint-3$q$, $q$Entrevistadores querem ver autocrítica com aprendizado concreto, não perfeição nem desculpas.$q$),
  ($q$en-behavioral-witch-hint-4$q$, $q$A Task é o trecho que diz o que precisava ser entregue e qual era o problema. Para fraqueza: uma fraqueza real + o que você faz para melhorar + evidência de progresso.$q$),
  ($q$interview-boss-hint-1$q$, $q$Em cada resposta: relevância para a vaga, honestidade e evidência concreta (números, ações).$q$),
  ($q$interview-boss-hint-2$q$, $q$Um bom "tell me about yourself" segue presente, passado e futuro: quem você é hoje, uma conquista com número e por que essa vaga.$q$),
  ($q$interview-boss-hint-3$q$, $q$Nunca minta. Mostre o que você já faz de parecido e qual é seu plano para aprender. Para o cálculo: (novo - antigo) / antigo.$q$),
  ($q$interview-boss-hint-4$q$, $q$A queda é de 6.000 sobre 40.000. Na história de erro, a melhor resposta assume a culpa, corrige rápido e cria um processo. "Aviso prévio" em inglês é notice ___ (a palavra também significa "período").$q$),
  ($q$the-empty-profile-hint-1$q$, $q$Pense no que a recrutadora consegue ver em um minuto: foto, bio, README de perfil e os repositórios fixados.$q$),
  ($q$the-empty-profile-hint-2$q$, $q$Projeto de vitrine tem problema de negócio, dados, análise e conclusão explicados no README. Exercício de curso não é vitrine.$q$),
  ($q$the-empty-profile-hint-3$q$, $q$O GitHub mostra no perfil o README de um repositório público com o mesmo nome do seu usuário.$q$),
  ($q$the-empty-profile-hint-4$q$, $q$Fixe os 3 projetos completos, esconda o resto, crie o repositório com o nome do usuário e escreva uma bio com cargo-alvo e ferramentas.$q$),
  ($q$the-ats-sentinel-hint-1$q$, $q$Sistemas ATS extraem texto. Colunas, ícones, barras e imagens confundem a leitura e escondem palavras-chave.$q$),
  ($q$the-ats-sentinel-hint-2$q$, $q$Faça a lista de requisitos da vaga e marque um a um o que aparece no currículo.$q$),
  ($q$the-ats-sentinel-hint-3$q$, $q$Bons bullets começam com verbo de ação, dizem a ferramenta e terminam com um número de impacto.$q$),
  ($q$the-ats-sentinel-hint-4$q$, $q$De 6h para 1,5h: a redução é 4,5h. Divida a redução pelo valor inicial e multiplique por 100.$q$),
  ($q$the-silent-network-hint-1$q$, $q$Recrutadores buscam por cargo e ferramentas. O título é o campo que mais pesa nessa busca.$q$),
  ($q$the-silent-network-hint-2$q$, $q$Mensagem boa é pessoal, curta, mostra que você leu algo da pessoa e termina com uma pergunta fácil de responder.$q$),
  ($q$the-silent-network-hint-3$q$, $q$5 convites x 5 dias x 4 semanas = convites enviados. Aplique a taxa de aceite.$q$),
  ($q$the-silent-network-hint-4$q$, $q$Título com cargo e ferramentas, 100 convites x 40% de aceite, mensagem personalizada com pergunta e projetos nos Destaques.$q$),
  ($q$the-whiteboard-wraith-hint-1$q$, $q$LEFT JOIN mantém todos os clientes, mesmo sem pedido. O GROUP BY deixa uma linha por cliente.$q$),
  ($q$the-whiteboard-wraith-hint-2$q$, $q$COUNT(p.pedido_id) não conta as linhas em que pedido_id é NULL, que é o caso de quem não tem pedido.$q$),
  ($q$the-whiteboard-wraith-hint-3$q$, $q$Ordene os valores (80, 80, 120, 200, 520) e pegue o do meio.$q$),
  ($q$the-whiteboard-wraith-hint-4$q$, $q$A converte 5,0% e B 6,2%. Variação relativa = (6,2 - 5,0) / 5,0 x 100.$q$),
  ($q$the-mirror-witch-hint-1$q$, $q$Situação, Tarefa, Ação, Resultado. Encaixe cada trecho numerado em uma dessas etapas.$q$),
  ($q$the-mirror-witch-hint-2$q$, $q$O entrevistador avalia responsabilidade, transparência e aprendizado. O erro em si importa menos que a resposta a ele.$q$),
  ($q$the-mirror-witch-hint-3$q$, $q$Faixa pesquisada, valor coerente com o mercado e abertura para conversar sobre o pacote.$q$),
  ($q$the-mirror-witch-hint-4$q$, $q$A Ação é o trecho com o que ela fez. R é a última letra do STAR. Termine com uma pergunta sobre sucesso na vaga.$q$),
  ($q$career-final-boss-hint-1$q$, $q$O Comitê avalia comportamento em cada etapa: honestidade no teste, cuidado na comunicação e maturidade na decisão.$q$),
  ($q$career-final-boss-hint-2$q$, $q$Raciocínio explicado vale mais que uma resposta em branco. Nunca entregue trabalho de outra pessoa.$q$),
  ($q$career-final-boss-hint-3$q$, $q$12 salários + 13º = 13 salários. Some ainda 1/3 de um salário pelas férias.$q$),
  ($q$career-final-boss-hint-4$q$, $q$4.500 x 13 + 4.500 / 3. Compare ofertas pelo líquido e pelos benefícios, e encerre processos com respeito.$q$)
on conflict (slot_id) do update set body = excluded.body;

insert into public.achievements (id, name, description, icon, rarity, condition, xp_reward, coin_reward, sort_order) values
  ($q$first-select$q$, $q$First SELECT$q$, $q$Complete a primeira missão do SQL Kingdom.$q$, $q$scroll$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"sql-select-m1"}$q$::jsonb, 10, 10, 1),
  ($q$first-join$q$, $q$First JOIN$q$, $q$Complete a primeira missão de JOIN.$q$, $q$link$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"sql-join-m1"}$q$::jsonb, 20, 15, 2),
  ($q$first-boss$q$, $q$First Boss$q$, $q$Derrote seu primeiro boss.$q$, $q$skull$q$, $q$rare$q$, $q${"type":"bosses_defeated","gte":1}$q$::jsonb, 50, 30, 3),
  ($q$merchant-slayer$q$, $q$Merchant Slayer$q$, $q$Derrote The Merchant.$q$, $q$coins$q$, $q$rare$q$, $q${"type":"boss_defeated","boss_id":"the-merchant"}$q$::jsonb, 0, 0, 4),
  ($q$gate-breaker$q$, $q$Gate Breaker$q$, $q$Derrote The Gatekeeper.$q$, $q$gate$q$, $q$epic$q$, $q${"type":"boss_defeated","boss_id":"the-gatekeeper"}$q$::jsonb, 0, 0, 5),
  ($q$window-master$q$, $q$Window Functions Master$q$, $q$Derrote The Oracle.$q$, $q$eye$q$, $q$epic$q$, $q${"type":"boss_defeated","boss_id":"the-oracle"}$q$::jsonb, 0, 0, 6),
  ($q$ex-10$q$, $q$10 Exercises$q$, $q$Resolva 10 exercícios verificados.$q$, $q$target$q$, $q$common$q$, $q${"type":"exercises_solved","gte":10}$q$::jsonb, 20, 10, 7),
  ($q$ex-50$q$, $q$50 Exercises$q$, $q$Resolva 50 exercícios (verificados ou registrados).$q$, $q$target$q$, $q$rare$q$, $q${"type":"exercises_total","gte":50}$q$::jsonb, 50, 30, 8),
  ($q$ex-100$q$, $q$100 Exercises$q$, $q$Resolva 100 exercícios (verificados ou registrados).$q$, $q$target$q$, $q$epic$q$, $q${"type":"exercises_total","gte":100}$q$::jsonb, 100, 60, 9),
  ($q$perfect-exam$q$, $q$Prova Perfeita$q$, $q$Acerte todas as questões de um Modo Prova.$q$, $q$star$q$, $q$rare$q$, $q${"type":"perfect_exam"}$q$::jsonb, 30, 20, 10),
  ($q$streak-7$q$, $q$7 Day Streak$q$, $q$Mantenha uma sequência de 7 dias.$q$, $q$flame$q$, $q$rare$q$, $q${"type":"streak","gte":7}$q$::jsonb, 50, 30, 11),
  ($q$streak-30$q$, $q$30 Day Streak$q$, $q$Mantenha uma sequência de 30 dias.$q$, $q$flame$q$, $q$legendary$q$, $q${"type":"streak","gte":30}$q$::jsonb, 200, 120, 12),
  ($q$study-10h$q$, $q$Primeiras 10 horas$q$, $q$Registre 10 horas de estudo.$q$, $q$hourglass$q$, $q$common$q$, $q${"type":"study_minutes","gte":600}$q$::jsonb, 30, 20, 13),
  ($q$study-50h$q$, $q$Cinquenta Horas$q$, $q$Registre 50 horas de estudo.$q$, $q$hourglass$q$, $q$epic$q$, $q${"type":"study_minutes","gte":3000}$q$::jsonb, 120, 80, 14),
  ($q$level-5$q$, $q$Explorador$q$, $q$Alcance o nível 5.$q$, $q$crown$q$, $q$common$q$, $q${"type":"level","gte":5}$q$::jsonb, 0, 25, 15),
  ($q$sql-master$q$, $q$SQL Master$q$, $q$Conclua todas as fases disponíveis do SQL Kingdom.$q$, $q$castle$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"sql-kingdom"}$q$::jsonb, 300, 150, 16),
  ($q$python-explorer$q$, $q$Python Explorer$q$, $q$Registre 10 horas de estudo de Python.$q$, $q$leaf$q$, $q$rare$q$, $q${"type":"subject_minutes","subject_id":"python","gte":600}$q$::jsonb, 50, 30, 17),
  ($q$dashboard-builder$q$, $q$Dashboard Builder$q$, $q$Registre 10 horas de estudo de Power BI.$q$, $q$chart$q$, $q$rare$q$, $q${"type":"subject_minutes","subject_id":"powerbi","gte":600}$q$::jsonb, 50, 30, 18),
  ($q$grimoire-50$q$, $q$Guardião do Grimório$q$, $q$Acerte 50 revisões no Grimório de Revisão.$q$, $q$scroll$q$, $q$rare$q$, $q${"type":"reviews_correct","gte":50}$q$::jsonb, 60, 40, 19),
  ($q$grimoire-300$q$, $q$Memória de Arquimago$q$, $q$Acerte 300 revisões no Grimório de Revisão.$q$, $q$scroll$q$, $q$epic$q$, $q${"type":"reviews_correct","gte":300}$q$::jsonb, 150, 100, 20),
  ($q$mock-pass$q$, $q$Aprovado no Simulado$q$, $q$Passe em um Simulado de Teste Técnico.$q$, $q$star$q$, $q$rare$q$, $q${"type":"mock_tests_passed","gte":1}$q$::jsonb, 50, 30, 21),
  ($q$mock-10$q$, $q$Pronto para a Entrevista$q$, $q$Passe em 10 Simulados de Teste Técnico.$q$, $q$crown$q$, $q$epic$q$, $q${"type":"mock_tests_passed","gte":10}$q$::jsonb, 200, 120, 22),
  ($q$daily-7$q$, $q$Ritual Diário$q$, $q$Resolva o Desafio Diário 7 dias seguidos.$q$, $q$flame$q$, $q$rare$q$, $q${"type":"daily_streak","gte":7}$q$::jsonb, 80, 50, 23),
  ($q$daily-30$q$, $q$Mente Afiada$q$, $q$Resolva 30 Desafios Diários.$q$, $q$target$q$, $q$epic$q$, $q${"type":"daily_solved","gte":30}$q$::jsonb, 200, 120, 24),
  ($q$reviewer-5$q$, $q$Olho de Revisor$q$, $q$Conclua 5 treinos de Code Review de SQL.$q$, $q$eye$q$, $q$rare$q$, $q${"type":"drills_completed","mode":"review","gte":5}$q$::jsonb, 100, 60, 25),
  ($q$stakeholder-5$q$, $q$Tradutor de Negócio$q$, $q$Conclua 5 Casos do Stakeholder.$q$, $q$briefcase$q$, $q$epic$q$, $q${"type":"drills_completed","mode":"stakeholder","gte":5}$q$::jsonb, 150, 80, 26),
  ($q$nightmare-legend$q$, $q$Lenda dos Dados$q$, $q$Derrote os 7 bosses do Modo Pesadelo. Desbloqueia o título Lenda dos Dados.$q$, $q$crown$q$, $q$legendary$q$, $q${"type":"bosses_all","boss_ids":["the-sovereign-nightmare","python-final-nightmare","powerbi-final-nightmare","portfolio-boss-nightmare","project-final-nightmare","interview-boss-nightmare","career-final-nightmare"]}$q$::jsonb, 500, 300, 27),
  ($q$first-project$q$, $q$First Project$q$, $q$Conclua seu primeiro projeto.$q$, $q$hammer$q$, $q$rare$q$, $q${"type":"projects_completed","gte":1}$q$::jsonb, 50, 30, 28),
  ($q$first-github$q$, $q$First GitHub Project$q$, $q$Publique um projeto no GitHub.$q$, $q$git$q$, $q$rare$q$, $q${"type":"projects_published","gte":1}$q$::jsonb, 50, 30, 29),
  ($q$portfolio-creator$q$, $q$Portfolio Creator$q$, $q$Publique 3 projetos.$q$, $q$gem$q$, $q$epic$q$, $q${"type":"projects_published","gte":3}$q$::jsonb, 150, 80, 30),
  ($q$python-master$q$, $q$Python Master$q$, $q$Conclua todas as fases da Python Forest.$q$, $q$leaf$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"python-forest"}$q$::jsonb, 300, 150, 31),
  ($q$powerbi-master$q$, $q$Power BI Master$q$, $q$Conclua todas as fases de Power BI City.$q$, $q$chart$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"powerbi-city"}$q$::jsonb, 300, 150, 32),
  ($q$project-master$q$, $q$Master Builder$q$, $q$Conclua todas as fases do Project Realm.$q$, $q$hammer$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"project-realm"}$q$::jsonb, 300, 150, 33),
  ($q$english-master$q$, $q$Fluent Analyst$q$, $q$Conclua todas as fases do English World.$q$, $q$globe$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"english-world"}$q$::jsonb, 300, 150, 34),
  ($q$career-master$q$, $q$Ready to Hire$q$, $q$Conclua todas as fases do Career Realm.$q$, $q$briefcase$q$, $q$legendary$q$, $q${"type":"campaign_completed","campaign_id":"career-realm"}$q$::jsonb, 300, 150, 35),
  ($q$first-pandas$q$, $q$First DataFrame$q$, $q$Complete a primeira missão de DataFrames na Python Forest.$q$, $q$leaf$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"py-dataframes-m1"}$q$::jsonb, 20, 15, 36),
  ($q$first-dax$q$, $q$First Measure$q$, $q$Complete a primeira missão de DAX em Power BI City.$q$, $q$chart$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"pbi-dax-basics-m1"}$q$::jsonb, 20, 15, 37),
  ($q$first-email$q$, $q$Inbox Zero$q$, $q$Complete a primeira missão de e-mails no English World.$q$, $q$mail$q$, $q$common$q$, $q${"type":"mission_completed","mission_id":"en-emails-m1"}$q$::jsonb, 20, 15, 38),
  ($q$boss-5$q$, $q$Caçador de Guardiões$q$, $q$Derrote 5 bosses.$q$, $q$skull$q$, $q$rare$q$, $q${"type":"bosses_defeated","gte":5}$q$::jsonb, 80, 40, 39),
  ($q$boss-10$q$, $q$Conquistador$q$, $q$Derrote 10 bosses.$q$, $q$flag$q$, $q$epic$q$, $q${"type":"bosses_defeated","gte":10}$q$::jsonb, 120, 60, 40),
  ($q$boss-20$q$, $q$Lenda do Reino$q$, $q$Derrote 20 bosses.$q$, $q$skull$q$, $q$epic$q$, $q${"type":"bosses_defeated","gte":20}$q$::jsonb, 200, 100, 41),
  ($q$final-boss$q$, $q$Final Boss$q$, $q$Derrote o guardião final de cada território e conquiste o First Data Job.$q$, $q$crown$q$, $q$legendary$q$, $q${"type":"bosses_all","boss_ids":["the-sovereign","python-final-boss","powerbi-final-boss","portfolio-boss","project-final-boss","interview-boss","career-final-boss"]}$q$::jsonb, 1000, 500, 42)
on conflict (id) do update set name = excluded.name, description = excluded.description, icon = excluded.icon, rarity = excluded.rarity, condition = excluded.condition, xp_reward = excluded.xp_reward, coin_reward = excluded.coin_reward, sort_order = excluded.sort_order;

insert into public.inventory_items (id, name, description, icon, price_coins, slot, rarity, unique_item, obtain, min_level, effect) values
  ($q$streak-shield$q$, $q$Streak Shield$q$, $q$Protege sua sequência em um dia sem estudo. É usado automaticamente.$q$, $q$shield$q$, 80, null, null, false, $q$shop$q$, 1, $q${"kind":"streak_shield","starter":1}$q$::jsonb),
  ($q$hint-token$q$, $q$Hint Token$q$, $q$Libera uma dica de boss sem gastar moedas.$q$, $q$bulb$q$, 40, null, null, false, $q$shop$q$, 1, $q${"kind":"hint_token","starter":1}$q$::jsonb),
  ($q$xp-boost$q$, $q$XP Boost$q$, $q$+50% de XP por 24 horas a partir da ativação.$q$, $q$bolt$q$, 120, null, null, false, $q$shop$q$, 1, $q${"kind":"xp_boost","hours":24,"starter":0}$q$::jsonb),
  ($q$arma-lamina-estudante$q$, $q$Lâmina de Estudante$q$, $q$Simples, afiada e honesta. Toda jornada começa com uma.$q$, $q$sword$q$, 150, $q$arma$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-cajado-select$q$, $q$Cajado do SELECT$q$, $q$Aponta exatamente as colunas que você pediu, e nenhuma a mais.$q$, $q$wand$q$, 400, $q$arma$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-espada-join$q$, $q$Espada do JOIN$q$, $q$Duas lâminas que só cortam onde as chaves se encontram.$q$, $q$swords$q$, 900, $q$arma$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-martelo-soberano$q$, $q$Martelo do Soberano$q$, $q$Forjado nas Janelas do reino: nenhum dado escapa do seu golpe.$q$, $q$hammer$q$, 2000, $q$arma$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-adaga-where$q$, $q$Adaga do WHERE$q$, $q$Espólio de chefe. Filtra o que importa em um único corte.$q$, $q$sword$q$, null, $q$arma$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-machado-group$q$, $q$Machado do GROUP BY$q$, $q$Espólio de chefe. Divide a pilha em grupos e conta cada um.$q$, $q$axe$q$, null, $q$arma$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-lanca-janela$q$, $q$Lança da Janela$q$, $q$Espólio épico. Enxerga a linha anterior e a seguinte ao mesmo tempo.$q$, $q$swords$q$, null, $q$arma$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$arma-lamina-primeiro-emprego$q$, $q$Lâmina do Primeiro Emprego$q$, $q$Espólio lendário. Dizem que ela abre qualquer porta de entrevista.$q$, $q$sword$q$, null, $q$arma$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-tunica-aprendiz$q$, $q$Túnica de Aprendiz$q$, $q$Tecido leve, bolsos fundos e manchas de café.$q$, $q$shirt$q$, 150, $q$armadura$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-colete-dados$q$, $q$Colete de Dados$q$, $q$Costurado com planilhas limpas. Protege contra dados sujos.$q$, $q$shirt$q$, 400, $q$armadura$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-indices$q$, $q$Armadura de Índices$q$, $q$Cada placa aponta para a próxima: nenhuma busca percorre tudo.$q$, $q$shield$q$, 900, $q$armadura$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-couraca-normalizada$q$, $q$Couraça Normalizada$q$, $q$Sem redundância e sem fraquezas: a terceira forma normal em aço.$q$, $q$shield$q$, 2000, $q$armadura$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-manto-nevoa$q$, $q$Manto da Névoa$q$, $q$Espólio de chefe. Esconde o jogador de números inesperados.$q$, $q$ghost$q$, null, $q$armadura$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-gibao-pandas$q$, $q$Gibão de Pandas$q$, $q$Espólio de chefe. Feito de DataFrames bem arrumados.$q$, $q$shirt$q$, null, $q$armadura$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-cristal-cte$q$, $q$Armadura de Cristal CTE$q$, $q$Espólio épico. Cada camada é uma consulta que nomeia a próxima.$q$, $q$shield$q$, null, $q$armadura$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$armadura-veste-data-master$q$, $q$Veste do Data Master$q$, $q$Espólio lendário. Só aparece para quem domina os três reinos.$q$, $q$crown$q$, null, $q$armadura$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-viajante$q$, $q$Botas de Viajante$q$, $q$Gastas nas pontas, prontas para a trilha de SQL.$q$, $q$footprints$q$, 150, $q$botas$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-pipeline$q$, $q$Botas do Pipeline$q$, $q$Cada passo leva ao seguinte, sem tropeçar no anterior.$q$, $q$footprints$q$, 400, $q$botas$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-cache$q$, $q$Botas Velozes do Cache$q$, $q$Lembram o caminho e não pedem a mesma rota duas vezes.$q$, $q$zap$q$, 900, $q$botas$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-vento-eterno$q$, $q$Botas do Vento Eterno$q$, $q$Passam por qualquer campo sem deixar rastro de erro.$q$, $q$bird$q$, 2000, $q$botas$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-sandalias-scroll$q$, $q$Sandálias do Scroll$q$, $q$Espólio de chefe. Descem a página sem pressa e sem perder a linha.$q$, $q$footprints$q$, null, $q$botas$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-pantano-antigo$q$, $q$Botas do Pântano Antigo$q$, $q$Espólio de chefe. Atravessam dados sujos sem afundar.$q$, $q$footprints$q$, null, $q$botas$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-eteras$q$, $q$Botas Etéreas$q$, $q$Espólio épico. Flutuam sobre qualquer duplicata.$q$, $q$ghost$q$, null, $q$botas$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$botas-marcha-incansavel$q$, $q$Botas da Marcha Incansável$q$, $q$Espólio lendário. Um dia de cada vez, todos os dias.$q$, $q$flame$q$, null, $q$botas$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-latao$q$, $q$Anel de Latão$q$, $q$Barato, mas já diz que você tem uma jornada.$q$, $q$circle-dot$q$, 150, $q$anel$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-chave-primaria$q$, $q$Anel da Chave Primária$q$, $q$Único no reino: nenhum outro anel carrega o mesmo número.$q$, $q$key$q$, 400, $q$anel$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-safira$q$, $q$Anel de Safira$q$, $q$A pedra muda de tom conforme o gráfico que você está lendo.$q$, $q$gem$q$, 900, $q$anel$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-infinito$q$, $q$Anel do Infinito$q$, $q$Um laço sem fim, como um loop que você sabe quando parar.$q$, $q$infinity$q$, 2000, $q$anel$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-foreign-key$q$, $q$Anel da Chave Estrangeira$q$, $q$Espólio de chefe. Aponta sempre para o anel de outro dono.$q$, $q$key$q$, null, $q$anel$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-mediana$q$, $q$Anel da Mediana$q$, $q$Espólio de chefe. Ignora os extremos e fica no meio justo.$q$, $q$circle-dot$q$, null, $q$anel$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-esmeralda-grupo$q$, $q$Anel de Esmeralda$q$, $q$Espólio épico. Agrupa tudo o que brilha com a mesma cor.$q$, $q$gem$q$, null, $q$anel$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$anel-ouroboros$q$, $q$Anel do Ouroboros$q$, $q$Espólio lendário. Uma recursão que termina bem.$q$, $q$infinity$q$, null, $q$anel$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-madeira$q$, $q$Amuleto de Madeira$q$, $q$Entalhado à mão, com a primeira consulta que você escreveu.$q$, $q$leaf$q$, 150, $q$amuleto$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-bussola$q$, $q$Amuleto da Bússola$q$, $q$Aponta para a próxima missão, mesmo em dia nublado.$q$, $q$compass$q$, 400, $q$amuleto$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-lua-dados$q$, $q$Amuleto da Lua de Dados$q$, $q$Cheia de registros, vazia de ruído.$q$, $q$moon$q$, 900, $q$amuleto$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-sol-dashboard$q$, $q$Amuleto do Sol do Dashboard$q$, $q$Ilumina o que importa e esconde o que só enfeita.$q$, $q$sun$q$, 2000, $q$amuleto$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-trevo$q$, $q$Trevo do Join Certo$q$, $q$Espólio de chefe. Raro: poucos acertam o join de primeira.$q$, $q$clover$q$, null, $q$amuleto$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-coracao-bosque$q$, $q$Coração do Bosque$q$, $q$Espólio de chefe. Bate no ritmo de um loop bem escrito.$q$, $q$heart$q$, null, $q$amuleto$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-olho-auditor$q$, $q$Olho do Auditor$q$, $q$Espólio épico. Vê o total que não bate antes de todo mundo.$q$, $q$eye$q$, null, $q$amuleto$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$amuleto-estrela-guilda$q$, $q$Estrela da Guilda$q$, $q$Espólio lendário. Entregue a quem conclui o que começa.$q$, $q$star$q$, null, $q$amuleto$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-pergaminho$q$, $q$Pergaminho Antigo$q$, $q$A primeira anotação de todo estudante: "volte aqui amanhã".$q$, $q$scroll$q$, 150, $q$reliquia$q$, $q$common$q$, true, $q$shop$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-cristal-consulta$q$, $q$Cristal de Consulta$q$, $q$Mostra o plano de execução de qualquer pergunta.$q$, $q$gem$q$, 400, $q$reliquia$q$, $q$rare$q$, true, $q$shop$q$, 10, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-ampulheta$q$, $q$Ampulheta da Ofensiva$q$, $q$A areia só cai se você continuar voltando.$q$, $q$hourglass$q$, 900, $q$reliquia$q$, $q$epic$q$, true, $q$shop$q$, 15, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-coroa-lenda$q$, $q$Coroa da Lenda dos Dados$q$, $q$Reservada a quem já conheceu todos os reinos.$q$, $q$crown$q$, 2000, $q$reliquia$q$, $q$legendary$q$, true, $q$shop$q$, 26, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-lente$q$, $q$Lente do Detalhe$q$, $q$Espólio de chefe. Revela a coluna que todos esqueceram de checar.$q$, $q$glasses$q$, null, $q$reliquia$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-grimorio-menor$q$, $q$Grimório Menor$q$, $q$Espólio de chefe. Cada página revisada vale uma caixa a mais.$q$, $q$book$q$, null, $q$reliquia$q$, $q$rare$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-telescopio$q$, $q$Telescópio dos Padrões$q$, $q$Espólio épico. Mostra a tendência antes de ela virar manchete.$q$, $q$telescope$q$, null, $q$reliquia$q$, $q$epic$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb),
  ($q$reliquia-pedra-filosofal$q$, $q$Pedra Filosofal dos Dados$q$, $q$Espólio lendário. Transforma ruído em decisão.$q$, $q$sparkles$q$, null, $q$reliquia$q$, $q$legendary$q$, true, $q$loot$q$, 1, $q${"kind":"equipment","starter":0}$q$::jsonb)
on conflict (id) do update set name = excluded.name, description = excluded.description, icon = excluded.icon, price_coins = excluded.price_coins, slot = excluded.slot, rarity = excluded.rarity, unique_item = excluded.unique_item, obtain = excluded.obtain, min_level = excluded.min_level, effect = excluded.effect;

delete from public.default_rewards;
insert into public.default_rewards (name, description, cost, category, icon) values
  ($q$Comer algo que gosto$q$, $q$Um lanche especial sem culpa.$q$, 60, $q$comida$q$, $q$burger$q$),
  ($q$1 hora de videogame$q$, $q$Uma hora inteira de jogo.$q$, 80, $q$lazer$q$, $q$gamepad$q$),
  ($q$Café especial$q$, $q$Aquele café da cafeteria favorita.$q$, 40, $q$comida$q$, $q$coffee$q$),
  ($q$Cinema$q$, $q$Um filme no cinema.$q$, 200, $q$lazer$q$, $q$film$q$),
  ($q$Sair para comer$q$, $q$Jantar fora em um lugar que você gosta.$q$, 300, $q$comida$q$, $q$pizza$q$);

select private.reconcile_stage_progress();

do $$ begin if to_regprocedure('private.open_inserted_stages()') is not null then perform private.open_inserted_stages(); end if; end $$;
commit;
