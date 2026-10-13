-- DATA QUEST seed, parte 17 de 30. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into private.exercise_explanations (exercise_id, body) values
  ($q$py-filters-m2-e5$q$, $q$f = ~sales['store_id'].isin([2, 4]) & sales['total'].between(300, 500)
resultado = sales[f][['sale_id', 'store_id', 'total']]

~isin nega a pertença à lista, e between cobre a faixa inclusiva. O ~ tem precedência maior que &, então se aplica só ao isin.$q$),
  ($q$py-filters-m3-e1$q$, $q$resultado = sales.query('quantity >= 3 and total < 200')[['sale_id', 'quantity', 'total']]

Dentro de query as colunas são referidas pelo nome e and junta as condições. É o mesmo filtro com máscaras, mais legível.$q$),
  ($q$py-filters-m3-e2$q$, $q$f = customers['city'].isna() | customers['name'].str.contains('vent', case=False)
resultado = customers[f][['customer_id', 'name']]

O | junta as duas máscaras. case=False faz "vent" achar Ventoforte, que começa com V maiúsculo.$q$),
  ($q$py-filters-m3-e3$q$, $q$resultado = products[products['name'].str.startswith('E')][['name', 'category']]

startswith testa só o início da string. contains acharia o E em qualquer posição.$q$),
  ($q$py-filters-m3-e4$q$, $q$limite = sales['total'].mean()
resultado = sales.query('total > @limite and store_id == 6')[['sale_id', 'store_id', 'total']]

O @ leva a variável limite para dentro da expressão do query. A média é de todas as vendas, então o limite é o mesmo para qualquer loja.$q$),
  ($q$py-filters-m3-e5$q$, $q$zonas = harvests['zone'].str.contains('Vale|Bosque')
resultado = harvests[zonas & (harvests['kg'] > 13)][['harvest_id', 'zone', 'kg']]

A regex "Vale|Bosque" faz um único contains aceitar as duas palavras, e o & aplica o filtro de peso.$q$),
  ($q$py-filters-m4-e1$q$, $q$f = orders['status'].isin(['cancelado', 'pendente']) & (orders['amount'] > 400)
resultado = orders[f][['order_id', 'client', 'status', 'amount']]

isin aceita os dois status e o & restringe aos pedidos acima de 400, que são os que pesam no caixa.$q$),
  ($q$py-filters-m4-e2$q$, $q$clientes = orders['client'].isin(['Botica do Corvo', 'Ordem da Névoa'])
trimestre = orders['ordered_on'].between('2026-04-01', '2026-06-30')
entregue = orders['status'] == 'entregue'
resultado = orders[clientes & trimestre & entregue][['order_id', 'client', 'ordered_on', 'amount']]

Cada máscara cuida de uma regra, e o & exige todas. between inclui 2026-04-01 e 2026-06-30.$q$),
  ($q$py-filters-m4-e3$q$, $q$bancada = orders['client'].str.contains('Alquimista|Laboratório')
resultado = orders[bancada & orders['amount'].between(100, 300)][['order_id', 'client', 'amount']]

Um único contains com a regex aceita as duas palavras, e between filtra a faixa de amount inclusiva.$q$),
  ($q$py-filters-m4-e4$q$, $q$fungos = species[species['category'] == 'Fungo']['species_id']
media = harvests['value'].mean()
f = harvests['species_id'].isin(fungos) & (harvests['zone'] != 'Pântano Antigo') & (harvests['value'] > media)
resultado = harvests[f][['harvest_id', 'species_id', 'zone', 'value']]

Os ids dos fungos viram uma lista para o isin, e a média geral é o limite de valor. A terceira máscara exclui o pântano.$q$),
  ($q$py-filters-m4-e5$q$, $q$casa = dict(zip(collectors['collector_id'], collectors['home_zone']))
harvests['casa'] = harvests['collector_id'].map(casa)
f = (harvests['zone'] != harvests['casa']) & (harvests['value'] > 1000)
resultado = harvests[f][['harvest_id', 'collector_id', 'zone', 'value']]

O map traz a zona de origem para cada colheita, e comparar coluna com coluna marca as colheitas feitas fora de casa.$q$),
  ($q$py-filters-m5-e1$q$, $q$f = customers['city'].notna() & (customers['city'] != 'Myrr')
resultado = customers[f][['customer_id', 'name', 'city']]

NaN != "Myrr" é True, então os nulos passam. Exigir notna() junto tira os clientes sem cidade.$q$),
  ($q$py-filters-m5-e2$q$, $q$resultado = orders[orders['delivered_on'] > '2026-05-31'][['order_id', 'delivered_on']]

NaT comparado com qualquer data dá False. Com > direto os nulos ficam fora; com ~(<=) eles viram True e entram.$q$),
  ($q$py-filters-m5-e3$q$, $q$f = harvests['harvest_date'].between('2026-03-01', '2026-03-31')
resultado = harvests[f][['harvest_id', 'harvest_date']]

between é inclusivo nas duas pontas, então o primeiro e o último dia do mês voltam ao relatório.$q$),
  ($q$py-filters-m5-e4$q$, $q$escolhidas = ['3', '8', '11']
ids = [int(x) for x in escolhidas]
resultado = harvests[harvests['species_id'].isin(ids)][['harvest_id', 'species_id', 'kg']]

Para o isin, o texto "3" e o número 3 são valores diferentes. Convertendo a lista para inteiros, os tipos batem.$q$),
  ($q$py-filters-m5-e5$q$, $q$resultado = field_log[field_log['zone'].str.contains('norte', case=False)][['log_id', 'zone']]

Procurar o pedaço "norte" sem diferenciar maiúsculas pega todas as variações, inclusive "B. Norte" e as com espaços.$q$),
  ($q$py-sorting-m1-e1$q$, $q$resultado = products.sort_values('unit_price', ascending=False)[['name', 'unit_price']]

ascending=False inverte a ordem padrão, colocando o mais caro primeiro. A seleção de colunas depois mantém a ordem das linhas.$q$),
  ($q$py-sorting-m1-e2$q$, $q$resultado = sellers.sort_values(['store_id', 'hired_on'], ascending=[True, False])[['seller_id', 'store_id', 'hired_on']]

A primeira coluna da lista define a ordem principal e a segunda desempata. Cada coluna tem sua própria direção em ascending.$q$),
  ($q$py-sorting-m1-e3$q$, $q$resultado = customers.sort_values('joined_on', ascending=False)[['customer_id', 'name', 'joined_on']]

Datas são comparáveis como números: a mais recente é a maior. ascending=False põe a maior no topo.$q$),
  ($q$py-sorting-m1-e4$q$, $q$resultado = products.sort_values(['category', 'unit_price'], ascending=[True, False])[['category', 'name', 'unit_price']]

category crescente organiza as categorias de A a Z, e unit_price decrescente coloca o mais caro primeiro dentro de cada uma.$q$),
  ($q$py-sorting-m1-e5$q$, $q$ordenado = harvests.sort_values(['harvest_date', 'kg'], ascending=[True, False])
resultado = ordenado.head(10)[['harvest_id', 'harvest_date', 'kg']]

A data crescente é o critério principal e o kg decrescente desempata colheitas do mesmo dia. head(10) corta depois de ordenar.$q$),
  ($q$py-sorting-m2-e1$q$, $q$abril = sales[(sales['sale_date'] >= '2026-04-01') & (sales['sale_date'] < '2026-05-01')]
resultado = abril.nlargest(3, 'total')[['sale_id', 'total']]

O filtro de datas limita ao mês e nlargest pega as 3 maiores já ordenadas. Sem o filtro, as maiores do ano inteiro apareceriam.$q$),
  ($q$py-sorting-m2-e2$q$, $q$resultado = harvests.nsmallest(5, 'kg')[['harvest_id', 'kg']]

nsmallest equivale a ordenar crescente e pegar as primeiras linhas, em um passo só.$q$),
  ($q$py-sorting-m2-e3$q$, $q$resultado = products.nsmallest(3, 'unit_price')[['name', 'unit_price']]

nsmallest(3, ...) traz os 3 menores preços em ordem crescente, exatamente a ordem pedida.$q$),
  ($q$py-sorting-m2-e4$q$, $q$pantano = harvests[harvests['zone'] == 'Pântano Antigo']
resultado = pantano.nlargest(4, 'value')[['harvest_id', 'value']]

O filtro vem antes do nlargest, então o top 4 é calculado só dentro do Pântano Antigo.$q$),
  ($q$py-sorting-m2-e5$q$, $q$loja2 = sales[sales['store_id'] == 2]
top = loja2.nlargest(5, 'total')
resultado = top.sort_values('sale_date')[['sale_id', 'sale_date', 'total']]

A ordem das operações importa: nlargest decide quais vendas entram e sort_values só reorganiza essas 5 por data.$q$),
  ($q$py-sorting-m3-e1$q$, $q$products['posicao'] = products.groupby('category')['unit_price'].rank(ascending=False)
resultado = products[['product_id', 'posicao']]

rank depois de groupby calcula a posição dentro de cada categoria, mantendo uma linha por produto. ascending=False dá 1 ao mais caro.$q$),
  ($q$py-sorting-m3-e2$q$, $q$t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'total'})
t['posicao'] = t['total'].rank(ascending=False).astype(int)
resultado = t.sort_values('posicao')

O groupby gera um total por coletor, o rank decrescente dá as posições e a ordenação por posição deixa o pódio na ordem pedida.$q$),
  ($q$py-sorting-m3-e3$q$, $q$products['posicao'] = products['unit_price'].rank(ascending=False).astype(int)
resultado = products[['product_id', 'name', 'posicao']]

rank decrescente dá 1 ao mais caro. Como rank devolve float, o astype(int) deixa a posição como inteiro.$q$),
  ($q$py-sorting-m3-e4$q$, $q$sales['posicao'] = sales['total'].rank(method='min', ascending=False).astype(int)
resultado = sales[sales['posicao'] <= 5][['sale_id', 'total', 'posicao']]

Com method='min' as vendas empatadas dividem a mesma posição, e o filtro <= 5 mantém todas que alcançam o top 5.$q$),
  ($q$py-sorting-m3-e5$q$, $q$harvests['posicao'] = harvests.groupby('collector_id')['value'].rank(ascending=False)
melhores = harvests[harvests['posicao'] == 1]
resultado = melhores.sort_values('collector_id')[['collector_id', 'harvest_id', 'value']]

O rank por grupo mantém todas as linhas com sua posição; filtrar a posição 1 deixa a melhor colheita de cada coletor.$q$),
  ($q$py-sorting-m4-e1$q$, $q$entregues = orders[orders['status'] == 'entregue']
resultado = entregues.nlargest(5, 'amount')[['order_id', 'client', 'amount']]

Filtrar antes garante que o top 5 seja só entre os entregues; nlargest já devolve do maior para o menor.$q$),
  ($q$py-sorting-m4-e2$q$, $q$botica = orders[orders['client'] == 'Botica do Corvo']
resultado = botica.sort_values(['ordered_on', 'amount'], ascending=[False, False])[['order_id', 'ordered_on', 'amount']]

A data decrescente põe o pedido mais recente primeiro e o amount decrescente desempata pedidos do mesmo dia.$q$),
  ($q$py-sorting-m4-e3$q$, $q$collectors['antiguidade'] = collectors['joined_on'].rank().astype(int)
resultado = collectors.sort_values('antiguidade')[['collector_id', 'name', 'antiguidade']]

Na ordem crescente, a data mais antiga recebe 1. Ordenar pela antiguidade coloca a placa de cima para baixo, do veterano ao novato.$q$),
  ($q$py-sorting-m4-e4$q$, $q$harvests['posicao'] = harvests.groupby('zone')['value'].rank(ascending=False)
medalhas = harvests[harvests['posicao'] <= 2]
resultado = medalhas.sort_values(['zone', 'value'], ascending=[True, False])[['zone', 'harvest_id', 'value']]

O rank por zona marca as duas mais valiosas de cada uma, o filtro <= 2 mantém só elas e a ordenação final segue zona A-Z e valor decrescente.$q$),
  ($q$py-sorting-m4-e5$q$, $q$tri = harvests[harvests['harvest_date'] >= '2026-04-01']
t = tri.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
resultado = t.sort_values('valor', ascending=False).iloc[1:4]

A posição 0 é o campeão; iloc[1:4] pega as posições 1, 2 e 3, que são o 2º, o 3º e o 4º lugares.$q$),
  ($q$py-sorting-m5-e1$q$, $q$ordenado = orders.sort_values('amount')
resultado = ordenado.head(5)[['order_id', 'amount']]

Métodos do pandas devolvem um objeto novo. Sem atribuir o retorno, orders continua na ordem original e head(5) pega as primeiras linhas da tabela.$q$),
  ($q$py-sorting-m5-e2$q$, $q$resultado = sales.nlargest(5, 'total', keep='all')[['sale_id', 'total']]

Com keep='all', nlargest mantém todas as linhas empatadas no corte, então o resultado pode ter mais de 5 vendas.$q$),
  ($q$py-sorting-m5-e3$q$, $q$sales['nivel'] = sales['quantity'].rank(method='dense', ascending=False).astype(int)
resultado = sales[['sale_id', 'quantity', 'nivel']]

method='dense' dá o mesmo nível aos empatados e o próximo valor recebe o nível seguinte, sem saltos. method='min' também empata, mas pula números.$q$),
  ($q$py-sorting-m5-e4$q$, $q$fila = orders.sort_values(['shipped_on', 'order_id'], na_position='first')
resultado = fila.head(12)[['order_id', 'ordered_on', 'shipped_on']]

Por padrão os nulos vão para o fim. na_position='first' os coloca no topo, e order_id desempata dentro dos nulos.$q$),
  ($q$py-sorting-m5-e5$q$, $q$nomes = {1: 'janeiro', 2: 'fevereiro', 3: 'março', 4: 'abril', 5: 'maio', 6: 'junho'}
harvests['mes'] = harvests['harvest_date'].dt.month
t = harvests.groupby('mes', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
t['nome'] = t['mes'].map(nomes)
resultado = t.sort_values('mes')[['nome', 'valor']]

Textos se ordenam letra por letra (abril antes de fevereiro). Ordenar pelo número do mês dá a ordem cronológica.$q$),
  ($q$py-groupby-m1-e1$q$, $q$resultado = sales.groupby('store_id', as_index=False)['total'].sum()
resultado.columns = ['store_id', 'faturamento']

O groupby junta as vendas de cada loja e o sum() soma o total dentro de cada grupo. Com as_index=False, store_id volta como coluna comum, pronta para ser renomeada.$q$),
  ($q$py-groupby-m1-e2$q$, $q$resultado = harvests.groupby('zone').size().reset_index(name='qtd')

size() conta as linhas de cada grupo, inclusive as que têm nulos em alguma coluna. O reset_index(name=...) transforma o índice zone em coluna e dá nome à contagem.$q$),
  ($q$py-groupby-m1-e3$q$, $q$resultado = products.groupby('category', as_index=False)['unit_price'].mean().rename(columns={'unit_price': 'preco_medio'}).round(2)

mean() calcula a média de unit_price dentro de cada categoria. O rename ajusta o nome pedido e o round(2) deixa duas casas, sem mexer na coluna de texto category.$q$),
  ($q$py-groupby-m1-e4$q$, $q$resultado = harvests.groupby('species_id', as_index=False)['kg'].max().rename(columns={'kg': 'kg_max'})

max() pega o maior kg de cada espécie. O rename só troca o nome da coluna para kg_max.$q$),
  ($q$py-groupby-m1-e5$q$, $q$sales['mes'] = sales['sale_date'].dt.month
resultado = sales.groupby('mes', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

O .dt.month reduz cada data ao número do mês, e assim todas as vendas do mesmo mês caem no mesmo grupo. Agrupar direto por sale_date daria um grupo por dia.$q$),
  ($q$py-groupby-m1-e6$q$, $q$resultado = orders.groupby('status', as_index=False).agg(
    pedidos=('order_id', 'size'),
    valor_total=('amount', 'sum'),
).round(2)

size e a contagem de uma coluna sem nulos dão o mesmo número de linhas do grupo. Contar uma coluna com nulos (como delivered_on) faria os pedidos pendentes, cancelados e em trânsito parecerem não existir.$q$),
  ($q$py-groupby-m2-e1$q$, $q$resultado = sales.groupby('product_id').agg(unidades=('quantity', 'sum'), ticket_medio=('total', 'mean'))

Named aggregation cria várias colunas de uma vez, já com o nome final e na ordem dos argumentos. Unidades é soma de quantity, ticket médio é a média de total por venda.$q$),
  ($q$py-groupby-m2-e2$q$, $q$resultado = harvests.groupby('species_id').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'), colheitas=('harvest_id', 'count'))

Cada tupla do agg diz qual coluna resumir e como. Contar harvest_id com 'count' dá o número de colheitas, porque o id nunca é nulo.$q$),
  ($q$py-groupby-m2-e3$q$, $q$resultado = sales.groupby('store_id').agg(vendas=('sale_id', 'count'), faturamento=('total', 'sum'), maior_venda=('total', 'max')).round(2)

A mesma coluna total alimenta duas métricas com funções diferentes. Contar sale_id dá o número de vendas de cada loja.$q$),
  ($q$py-groupby-m2-e4$q$, $q$resultado = harvests.groupby('zone').agg(kg_medio=('kg', 'mean'), valor_max=('value', 'max'), coletores=('collector_id', 'nunique')).round(2)

nunique conta cada collector_id uma vez por zona, mesmo que ele tenha colhido várias vezes ali. O round(2) no fim arredonda as colunas numéricas.$q$),
  ($q$py-groupby-m2-e5$q$, $q$resumo = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), gasto_total=('total', 'sum'), ticket_medio=('total', 'mean')).round(2)
resultado = resumo[resumo['compras'] >= 9]

O filtro vem depois do groupby porque compras só existe no resumo. O operador >= inclui os clientes com exatamente 9 compras.$q$),
  ($q$py-groupby-m2-e6$q$, $q$resultado = harvests.groupby('collector_id', as_index=False).agg(
    kg_total=('kg', 'sum'),
    amplitude=('kg', lambda s: s.max() - s.min()),
).round(2)

Dentro do named aggregation, a função recebe a coluna de cada grupo e devolve um único valor. A amplitude (máximo menos mínimo) mede a dispersão dos pesos de cada coletor.$q$),
  ($q$py-groupby-m3-e1$q$, $q$resultado = harvests.groupby(['collector_id', 'zone'], as_index=False)['value'].sum()
resultado.columns = ['collector_id', 'zone', 'valor']

Com duas chaves, o groupby cria um grupo por par (coletor, zona) que aparece nos dados. as_index=False devolve as duas chaves como colunas.$q$),
  ($q$py-groupby-m3-e2$q$, $q$total = harvests.groupby('collector_id')['value'].transform('sum')
harvests['pct_do_coletor'] = 100 * harvests['value'] / total
resultado = harvests[['harvest_id', 'pct_do_coletor']]

Diferente de sum(), que devolve uma linha por grupo, transform devolve uma Series alinhada com harvests. Assim cada colheita é dividida pelo total do seu próprio coletor.$q$),
  ($q$py-groupby-m3-e3$q$, $q$resultado = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

As duas chaves formam o grupo, e a soma de total é calculada para cada par existente. rename e round só ajustam nome e casas decimais.$q$),
  ($q$py-groupby-m3-e4$q$, $q$media_zona = harvests.groupby('zone')['kg'].transform('mean')
harvests['desvio'] = (harvests['kg'] - media_zona).round(2)
resultado = harvests[['harvest_id', 'desvio']]

O transform mantém uma linha por colheita, cada uma com a média da própria zona ao lado. Subtrair a média geral ignoraria a diferença entre as zonas.$q$),
  ($q$py-groupby-m3-e5$q$, $q$t = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum()
total_loja = t.groupby('store_id')['total'].transform('sum')
t['pct_loja'] = (100 * t['total'] / total_loja).round(2)
resultado = t[['store_id', 'seller_id', 'pct_loja']]

O primeiro groupby resume as vendas por vendedor. O transform sobre t devolve o total da loja alinhado a cada vendedor, então a divisão dá a participação dentro da loja.$q$),
  ($q$py-groupby-m3-e6$q$, $q$maior = harvests.groupby('zone')['kg'].transform('max')
harvests['maior_da_zona'] = (harvests['kg'] == maior).astype(int)
resultado = harvests[['harvest_id', 'maior_da_zona']]

transform("max") coloca em cada linha o máximo da zona dela, permitindo uma comparação linha a linha. Comparar com o máximo geral marcaria uma única colheita da floresta toda.$q$),
  ($q$py-groupby-m4-e1$q$, $q$entregues = orders[orders['status'] == 'entregue']
resultado = entregues.groupby('client').agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ticket_medio=('amount', 'mean')).round(2)

O filtro vem antes do groupby para que pedidos não entregues não entrem em nenhuma das três medidas. As três saem de um único agg.$q$),
  ($q$py-groupby-m4-e2$q$, $q$resumo = harvests.groupby('collector_id').agg(colheitas=('harvest_id', 'count'), especies=('species_id', 'nunique'), zonas=('zone', 'nunique'))
resultado = resumo[resumo['zonas'] == 4]

nunique conta cada zona uma vez só, por isso zonas == 4 significa ter passado pelas quatro. Com 'count', o número seria de colheitas, não de zonas.$q$),
  ($q$py-groupby-m4-e3$q$, $q$categoria = dict(zip(species['species_id'], species['category']))
harvests['categoria'] = harvests['species_id'].map(categoria)
g = harvests.groupby('categoria').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))
g['valor_por_kg'] = g['valor_total'] / g['kg_total']
resultado = g.round(2)

Dividir os totais faz cada quilo pesar igual: colheitas grandes contam mais. A média dos preços de cada colheita daria o mesmo peso a 0,5 kg e a 12 kg. O groupby descarta sozinho as colheitas cujo .map deu nulo.$q$),
  ($q$py-groupby-m4-e4$q$, $q$harvests['media_zona'] = harvests.groupby('zone')['value'].transform('mean')
acima = harvests[harvests['value'] > harvests['media_zona']]
resultado = acima.groupby('zone').size().reset_index(name='acima_da_media')

Com transform, a média da zona fica lado a lado com cada value, e o filtro compara linha a linha. Usar a média geral misturaria zonas ricas e pobres.$q$),
  ($q$py-groupby-m4-e5$q$, $q$t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
guilda = dict(zip(collectors['collector_id'], collectors['guild']))
t['guild'] = t['collector_id'].map(guilda)
t['media_guilda'] = t.groupby('guild')['valor'].transform('mean')
resultado = t[t['valor'] > t['media_guilda']][['collector_id', 'guild', 'valor']].round(2)

A média é calculada sobre os totais por coletor, não sobre colheitas, porque o transform roda na tabela t. Comparar com a média geral ignoraria que cada guilda tem um patamar diferente.$q$),
  ($q$py-groupby-m4-e6$q$, $q$resultado = harvests.groupby('zone').filter(lambda g: g['value'].sum() > 17000)[['harvest_id', 'zone', 'value']]

filter decide por grupo, mas devolve as linhas originais: ficam Bosque Norte (20.047) e Pântano Antigo (17.452). Com o limite em 16000, a Clareira Dourada (16.585) entraria também; o limite certo importa.$q$),
  ($q$py-groupby-m5-e1$q$, $q$resultado = orders.groupby('client').size().reset_index(name='pedidos')

size() conta todas as linhas do grupo, enquanto count() numa coluna só conta os valores não nulos. Pedidos sem data de entrega sumiam da conta.$q$),
  ($q$py-groupby-m5-e2$q$, $q$entregues = orders[orders['status'] == 'entregue']
resultado = round(entregues['amount'].mean(), 2)

A média direta de amount pondera cada pedido igualmente. A média das médias por cliente supervaloriza quem fez poucos pedidos.$q$),
  ($q$py-groupby-m5-e3$q$, $q$cidade = dict(zip(customers['customer_id'], customers['city']))
sales['cidade'] = sales['customer_id'].map(cidade)
resultado = sales.groupby('cidade', as_index=False, dropna=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

Com dropna=False o groupby cria um grupo para a chave nula, e a soma dos grupos volta a bater com o total de sales.$q$),
  ($q$py-groupby-m5-e4$q$, $q$resultado = orders.groupby('client').head(1)[['client', 'order_id', 'shipped_on']]

head(1) mantém linhas originais, então os três campos vêm do mesmo pedido. first() podia pegar o shipped_on de um pedido posterior quando o primeiro não tinha envio.$q$),
  ($q$py-groupby-m5-e5$q$, $q$harvests['mediana'] = harvests.groupby('collector_id')['kg'].transform('median')
harvests['diferenca'] = (harvests['kg'] - harvests['mediana']).round(2)
resultado = harvests[['harvest_id', 'diferenca']]

transform devolve uma Series do mesmo tamanho e índice de harvests, com a mediana do coletor em cada linha. A versão com median() casava o índice do coletor com o índice da colheita.$q$),
  ($q$py-groupby-m5-e6$q$, $q$orders['entregue'] = (orders['status'] == 'entregue') * 100
resultado = orders.groupby('client', as_index=False).agg(pct_entregues=('entregue', 'mean')).round(2)

Média de uma coluna indicadora (0 ou 100) por grupo é o percentual do grupo, já com o denominador certo. Dividir pelo total geral dá uma fração minúscula, que não responde "quanto dos pedidos DESTE cliente foi entregue".$q$),
  ($q$py-cleaning-m1-e1$q$, $q$resultado = field_log.isna().sum().rename_axis('coluna').reset_index(name='nulos')

isna().sum() conta os nulos de cada coluna, inclusive as que têm zero. rename_axis e reset_index transformam o índice com os nomes das colunas em uma coluna de verdade.$q$),
  ($q$py-cleaning-m1-e2$q$, $q$fl = field_log.drop_duplicates()
fl['quality'] = fl['quality'].fillna('sem nota')
resultado = fl.groupby('quality').size().reset_index(name='registros')

Sem drop_duplicates, as cópias contariam duas vezes. Sem fillna, os nulos sumiriam do groupby. Com os dois passos, 'sem nota' vira um grupo próprio.$q$),
  ($q$py-cleaning-m1-e3$q$, $q$duplicadas = field_log.duplicated().sum()
log_ids = field_log['log_id'].nunique()
resultado = pd.DataFrame({'duplicadas': [duplicadas], 'log_ids': [log_ids]})

Por padrão duplicated() usa keep="first": a primeira aparição não conta como cópia. Somar os True dá o número de linhas a remover.$q$),
  ($q$py-cleaning-m1-e4$q$, $q$pct = (field_log.isna().mean() * 100).round(1)
pct = pct[pct > 0]
resultado = pct.rename_axis('coluna').reset_index(name='pct_nulos')

isna().mean() vezes 100 dá o percentual direto, sem dividir por len. A máscara pct > 0 tira as colunas completas.$q$),
  ($q$py-cleaning-m1-e5$q$, $q$fl = field_log.drop_duplicates()
fl['faltando'] = fl.isna().sum(axis=1)
resultado = fl[fl['faltando'] > 0][['log_id', 'faltando']]

Com axis=1 a soma percorre as colunas de cada linha, dando o número de campos nulos daquele registro. O filtro > 0 deixa só os incompletos.$q$),
  ($q$py-cleaning-m1-e6$q$, $q$resultado = pd.DataFrame({
    'copias_extras': [int(field_log.duplicated().sum())],
    'linhas_envolvidas': [int(field_log.duplicated(keep=False).sum())],
})

São 5 cópias extras (as linhas que seriam removidas por drop_duplicates) e 10 linhas envolvidas, porque cada um dos 5 grupos tem a original e uma cópia. Saber as duas medidas evita errar o tamanho do problema.$q$),
  ($q$py-cleaning-m2-e1$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
resultado = fl.groupby('collector').size().reset_index(name='registros')

Depois do strip e do title, "AYLA MUSGO" e "  ayla musgo " viram o mesmo texto e caem no mesmo grupo.$q$),
  ($q$py-cleaning-m2-e2$q$, $q$fl = field_log.drop_duplicates()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
resultado = fl.groupby('zone').size().reset_index(name='registros')

Cada passo resolve um tipo de sujeira. O último replace atua no valor inteiro, por isso vem depois do title, quando o texto já está como "B. Norte".$q$),
  ($q$py-cleaning-m2-e3$q$, $q$antes = field_log['collector'].nunique()
depois = field_log['collector'].str.strip().str.title().nunique()
resultado = pd.DataFrame({'antes': [antes], 'depois': [depois]})

A diferença entre antes e depois mostra quantos "coletores" eram só variações de escrita da mesma pessoa.$q$),
  ($q$py-cleaning-m2-e4$q$, $q$fl = field_log.drop_duplicates()
fl['padrao'] = fl['species'].str.strip().str.capitalize()
resultado = fl.groupby('padrao')['species'].nunique().rename_axis('species').reset_index(name='grafias')

A chave do groupby é o nome limpo e a coluna contada é o texto bruto. nunique ignora repetições da mesma grafia.$q$),
  ($q$py-cleaning-m2-e5$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
resultado = fl.groupby('collector')['zone'].nunique().reset_index(name='zonas')

Sem padronizar zone, "Vale  Sombrio" e "Vale Sombrio" contariam como duas zonas. nunique conta cada zona oficial uma vez por coletor.$q$),
  ($q$py-cleaning-m2-e6$q$, $q$fl = field_log.drop_duplicates().copy()
fl['primeiro_nome'] = fl['collector'].str.strip().str.title().str.split(' ').str[0]
resultado = fl.groupby('primeiro_nome', as_index=False).agg(registros=('log_id', 'count'))

Padronizar antes de separar garante que "elora", "ELORA" e "Elora" virem um único grupo. Sem o title, o groupby trataria cada variação como uma pessoa diferente e o ranking de nomes ficaria fragmentado.$q$),
  ($q$py-cleaning-m3-e1$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl[['log_id', 'kg']]

O pandas só entende ponto como separador decimal, então "12,5" precisa virar "12.5". O coerce deixa textos como "n/d" como nulos.$q$),
  ($q$py-cleaning-m3-e2$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=['kg'])
fl['species'] = fl['species'].str.strip().str.capitalize()
resultado = fl.groupby('species', as_index=False)['kg'].sum()
resultado.columns = ['species', 'kg_total']

capitalize() gera "Erva-de-orvalho", como no catálogo. title() geraria "Erva-De-Orvalho", porque trata o hífen como início de palavra.$q$),
  ($q$py-cleaning-m3-e3$q$, $q$fl = field_log.drop_duplicates()
num = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
mask = fl['kg'].notna() & num.isna()
resultado = fl[mask][['log_id', 'kg']].rename(columns={'kg': 'kg_original'})

num.isna() sozinho pegaria também os campos que já estavam vazios. A condição notna() no original deixa só os textos inválidos, como "n/d".$q$),
  ($q$py-cleaning-m3-e4$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=['kg'])
fl['quality'] = fl['quality'].fillna('sem nota')
resultado = fl.groupby('quality', as_index=False)['kg'].mean().rename(columns={'kg': 'kg_medio'}).round(2)

Descartar os kg inválidos evita que eles puxem a média. Preencher quality mantém os registros sem nota como um grupo próprio.$q$),
  ($q$py-cleaning-m3-e5$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=['kg'])
fl['collector'] = fl['collector'].str.strip().str.title()
fl = fl[fl['quality'].isin(['A', 'B'])]
resultado = fl.groupby('collector', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_total'}).round(2)

isin devolve False para NaN, então a mesma máscara mantém A e B e descarta os sem nota. A ordem dos filtros não muda a soma.$q$),
  ($q$py-cleaning-m3-e6$q$, $q$fl = field_log.drop_duplicates().copy()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['valido'] = fl['kg'].notna() * 100
resultado = fl.groupby('zone', as_index=False).agg(pct_validos=('valido', 'mean')).round(1)

Medir a proporção de valores válidos por grupo mostra onde a coleta de dados falha mais. Medir os inválidos (isna) responderia à pergunta inversa.$q$),
  ($q$py-cleaning-m4-e1$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl.groupby('collector', as_index=False).agg(registros=('log_id', 'count'), kg_validos=('kg', 'count'))

Como pd.to_numeric com coerce deixa os inválidos como NaN, 'count' em kg conta exatamente os pesos válidos.$q$),
  ($q$py-cleaning-m4-e2$q$, $q$fl = field_log.drop_duplicates()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['sem_nota'] = fl['quality'].isna()
resultado = fl.groupby('zone', as_index=False)['sem_nota'].mean()
resultado['sem_nota'] = (resultado['sem_nota'] * 100).round(1)
resultado.columns = ['zone', 'pct_sem_nota']

mean() sobre True/False calcula a proporção direto, sem precisar contar e dividir. Padronizar zone antes junta as grafias da mesma zona.$q$),
  ($q$py-cleaning-m4-e3$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=['logged_on', 'kg'])
fl['mes'] = fl['logged_on'].str[:7]
resultado = fl.groupby('mes', as_index=False)['kg'].sum()
resultado['kg'] = resultado['kg'].round(2)
resultado.columns = ['mes', 'kg_total']

.str[:7] corta o texto da data no mês, sem converter para datetime. A conversão de kg com troca de vírgula garante que pesos como "12,5" entrem na soma.$q$),
  ($q$py-cleaning-m4-e4$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
t = fl.groupby(['zone', 'collector'], as_index=False)['kg'].sum()
resultado = t.sort_values('kg', ascending=False).drop_duplicates('zone')
resultado.columns = ['zone', 'collector', 'kg_total']

drop_duplicates mantém a primeira linha de cada zone, e com a ordenação decrescente essa é a de maior kg. Sem ascending=False, ficaria o menor.$q$),
  ($q$py-cleaning-m4-e5$q$, $q$fl = field_log.drop_duplicates()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['nota_a'] = fl['quality'] == 'A'
resultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'), kg_total=('kg', 'sum'), kg_medio=('kg', 'mean'), pct_a=('nota_a', 'mean'))
resultado['pct_a'] = resultado['pct_a'] * 100
resultado = resultado.round(2)

Como fl['quality'] == 'A' dá False para nulos, a média de nota_a usa todos os registros da zona como denominador. Deixar kg como NaN mantém a média só sobre os pesos válidos.$q$),
  ($q$py-cleaning-m4-e6$q$, $q$fl = field_log.drop_duplicates().copy()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl.groupby('zone', as_index=False).agg(kg_medio=('kg', 'mean'), kg_mediana=('kg', 'median')).round(2)

Quando média e mediana divergem, há valores extremos puxando a média. Preencher os pesos ausentes com 0 antes do cálculo derrubaria as duas medidas e inventaria dados.$q$),
  ($q$py-cleaning-m5-e1$q$, $q$fl = field_log.drop_duplicates()
nulos_brutos = fl['kg'].isna().sum()
num = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = pd.DataFrame({'nulos_brutos': [nulos_brutos], 'sem_kg_valido': [num.isna().sum()]})

Um texto como "n/d" não é nulo para o pandas, então isna() na coluna bruta subestima o problema. Só a conversão revela os nulos disfarçados.$q$),
  ($q$py-cleaning-m5-e2$q$, $q$fl = field_log.drop_duplicates()
limpo = fl['kg'].str.strip()
colega = pd.to_numeric(limpo.replace(',', '.'), errors='coerce')
certo = pd.to_numeric(limpo.str.replace(',', '.'), errors='coerce')
perdidos = colega.isna() & certo.notna()
resultado = pd.DataFrame({'log_id': fl['log_id'], 'kg_original': fl['kg'], 'kg': certo})[perdidos]

O replace da Series procura células cujo valor inteiro é ",", então "12,5" passa intacto e vira NaN. A máscara combinada isola só os pesos que a correção salva.$q$),
  ($q$py-cleaning-m5-e3$q$, $q$fl = field_log.drop_duplicates()
s = fl['species'].str.strip()
casam_title = s.str.title().isin(species['name']).sum()
casam_cap = s.str.capitalize().isin(species['name']).sum()
resultado = pd.DataFrame({'metodo': ['title', 'capitalize'], 'casam': [casam_title, casam_cap]})

title() põe maiúscula após cada hífen ("Erva-De-Orvalho") e deixa de casar com o catálogo. capitalize() reproduz o formato oficial.$q$),
  ($q$py-cleaning-m5-e4$q$, $q$fl = field_log.drop_duplicates()
ingenuo = (fl['zone'] == 'Bosque Norte').sum()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})
resultado = pd.DataFrame({'ingenuo': [ingenuo], 'correto': [(z == 'Bosque Norte').sum()]})

A comparação exata não perdoa espaço, maiúscula ou abreviação. Só depois da padronização todas as grafias de Bosque Norte contam.$q$),
  ($q$py-cleaning-m5-e5$q$, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['quality'] = fl['quality'].fillna('sem nota')
errada = fl.assign(kg=fl['kg'].fillna(0)).groupby('quality')['kg'].mean()
certa = fl.groupby('quality')['kg'].mean()
resultado = pd.DataFrame({'media_errada': errada, 'media_certa': certa}).round(2).rename_axis('quality').reset_index()

Preencher com 0 transforma "não sei o peso" em "pesou zero" e puxa a média para baixo. Deixar NaN faz mean() usar só os valores conhecidos.$q$),
  ($q$py-cleaning-m5-e6$q$, $q$astype(float) falha no primeiro texto que não é número, avisando que há sujeira. pd.to_numeric(errors="coerce") converte o que dá e deixa NaN no resto, o que é útil, mas também esconde problemas se você não contar os nulos depois.$q$),
  ($q$py-merge-m1-e1$q$, $q$m = sales.merge(products[['product_id', 'name', 'category']], on='product_id')
resultado = m[['sale_id', 'name', 'category']]

O merge procura, para cada venda, o produto com o mesmo product_id e traz as colunas dele. Selecionar só as colunas necessárias de products evita conflito com a coluna unit_price, que existe nas duas tabelas.$q$),
  ($q$py-merge-m1-e2$q$, $q$m = harvests.merge(collectors, on='collector_id')
resultado = m[['harvest_id', 'name', 'guild']]

O merge interno casa cada colheita com o coletor de mesmo collector_id. Depois é só escolher as colunas.$q$),
  ($q$py-merge-m1-e3$q$, $q$m = harvests.merge(species, on='species_id')
m = m.rename(columns={'name': 'especie'})
resultado = m[['harvest_id', 'especie', 'category']]

O merge interno descarta as colheitas sem par no catálogo, que é o que o enunciado pede. O rename dá o nome final à coluna name vinda de species.$q$),
  ($q$py-merge-m1-e4$q$, $q$m = sales.merge(customers[['customer_id', 'tier']], on='customer_id')
resultado = m.groupby('tier', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

O merge traz o tier para cada linha de sales, e só então o groupby consegue somar por tier. Trazer apenas customer_id e tier deixa a junção enxuta.$q$),
  ($q$py-merge-m1-e5$q$, $q$m = harvests.merge(collectors[['collector_id', 'name']], on='collector_id').merge(species[['species_id', 'name']], on='species_id', suffixes=('_c', '_s'))
m = m.rename(columns={'name_c': 'coletor', 'name_s': 'especie'})
resultado = m.groupby(['coletor', 'especie'], as_index=False)['kg'].sum().rename(columns={'kg': 'kg_total'}).round(2)

Quando as duas tabelas têm name, o pandas acrescenta sufixos para não perder nenhuma. Agrupar pelas duas chaves dá uma linha por par coletor e espécie.$q$),
  ($q$py-merge-m1-e6$q$, $q$m = sellers.merge(stores, on='store_id', suffixes=('_vendedor', '_loja'))
resultado = m.groupby('region', as_index=False).agg(vendedores=('seller_id', 'count'))

O merge traz a região para cada vendedor, e o groupby conta vendedores (4 no Norte, 4 no Sul, 2 no Leste e 2 no Oeste). Contar store_id distintos responderia a outra pergunta: quantas lojas há por região.$q$),
  ($q$py-merge-m2-e1$q$, $q$qtd = harvests.groupby('collector_id').size().reset_index(name='colheitas')
m = collectors.merge(qtd, on='collector_id', how='left')
m['colheitas'] = m['colheitas'].fillna(0)
resultado = m[['collector_id', 'name', 'colheitas']]

O merge interno apagaria o coletor sem colheitas. Com how="left" ele fica, com NaN em colheitas, e o fillna(0) transforma isso em zero.$q$),
  ($q$py-merge-m2-e2$q$, $q$m = harvests.merge(species, on='species_id', how='left', indicator=True)
resultado = m[m['_merge'] == 'left_only'][['harvest_id', 'species_id']]

'left_only' marca as linhas de harvests que não encontraram espécie no catálogo. Esse é o anti-join do pandas.$q$),
  ($q$py-merge-m2-e3$q$, $q$usadas = harvests_2025[['species_id']].drop_duplicates()
m = species.merge(usadas, on='species_id', how='left', indicator=True)
resultado = m[m['_merge'] == 'left_only'][['species_id', 'name']]

O drop_duplicates em usadas evita repetir espécies no merge. left_only são as espécies do catálogo sem nenhum par em 2025.$q$),
  ($q$py-merge-m2-e4$q$, $q$v = harvests.groupby('collector_id', as_index=False)['value'].sum()
m = collectors.merge(v, on='collector_id', how='left')
m['value'] = m['value'].fillna(0)
resultado = m.groupby('guild', as_index=False)['value'].mean().rename(columns={'value': 'media_valor'}).round(2)

Com o merge left e o fillna(0), o coletor sem colheitas entra no denominador da média da guilda. Um merge interno o ignoraria e inflaria a média.$q$),
  ($q$py-merge-m2-e5$q$, $q$k25 = harvests_2025.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2025'})
k26 = harvests.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2026'})
m = species[['species_id', 'name']].merge(k25, on='species_id', how='left').merge(k26, on='species_id', how='left')
m[['kg_2025', 'kg_2026']] = m[['kg_2025', 'kg_2026']].fillna(0).round(2)
resultado = m

Partir de species com merges left garante uma linha por espécie do catálogo. O fillna(0) transforma "não colhida" em 0 kg.$q$),
  ($q$py-merge-m2-e6$q$, $q$devolvidas = sales.merge(returns, on='sale_id')
resultado = sellers.loc[~sellers['seller_id'].isin(devolvidas['seller_id']), ['seller_id', 'name']]

É um anti-join feito com isin: primeiro o conjunto dos vendedores com alguma venda devolvida, depois o complemento no cadastro. Um merge interno sozinho só mostraria quem TEVE devolução, nunca quem não teve.$q$),
  ($q$py-merge-m3-e1$q$, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
resultado = todas.groupby('collector_id', as_index=False)['value'].sum()
resultado.columns = ['collector_id', 'valor_total']

concat empilha linhas de tabelas com as mesmas colunas, sem precisar de chave. Depois o groupby soma os dois períodos juntos.$q$),
  ($q$py-merge-m3-e2$q$, $q$m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')
resultado = m.groupby(['region', 'category'], as_index=False)['total'].sum()
resultado.columns = ['region', 'category', 'faturamento']

Cada merge traz uma dimensão para as vendas, e o groupby com duas chaves cria uma linha por combinação existente de região e categoria.$q$),
  ($q$py-merge-m3-e3$q$, $q$todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo='2026')], ignore_index=True)
resultado = todas.groupby('periodo', as_index=False).agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum')).round(2)

Marcar cada parte antes de empilhar preserva a origem das linhas. Os textos "2025" e "2026" precisam corresponder às tabelas certas.$q$),
  ($q$py-merge-m3-e4$q$, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
m = todas.merge(species[['species_id', 'category']], on='species_id')
resultado = m.groupby('category', as_index=False)['value'].sum().rename(columns={'value': 'valor'}).round(2)

Empilhar antes do merge evita repetir a junção duas vezes. O merge interno deixa de fora as colheitas sem espécie no catálogo, como pedido.$q$),
  ($q$py-merge-m3-e5$q$, $q$m = sales.merge(customers[['customer_id', 'city']], on='customer_id').merge(stores[['store_id', 'city', 'region']], on='store_id', suffixes=('_cliente', '_loja'))
m['local'] = m['city_cliente'] == m['city_loja']
r = m.groupby('region', as_index=False)['local'].mean()
r['pct_local'] = (r['local'] * 100).round(2)
resultado = r[['region', 'pct_local']]

Comparar NaN com um texto dá False, então clientes sem cidade contam como não locais automaticamente. A média do booleano é a fração de vendas locais.$q$),
  ($q$py-merge-m3-e6$q$, $q$Os dois trimestres são linhas do mesmo tipo: empilhe com concat e agregue uma vez. Um merge por store_id juntaria cada venda de um trimestre com todas as do outro e multiplicaria as linhas.$q$),
  ($q$py-merge-m4-e1$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id').merge(species[['species_id', 'category']], on='species_id')
resultado = m.groupby(['guild', 'category'], as_index=False)['value'].sum().round(2)
resultado.columns = ['guild', 'category', 'valor']

Cada merge acrescenta uma dimensão às colheitas, e o groupby com duas chaves gera uma linha por par existente de guilda e categoria.$q$),
  ($q$py-merge-m4-e2$q$, $q$m = harvests.merge(collectors[['collector_id', 'name', 'home_zone']], on='collector_id')
m['fora'] = m['zone'] != m['home_zone']
resultado = m.groupby('name', as_index=False)['fora'].mean()
resultado['fora'] = (resultado['fora'] * 100).round(2)
resultado.columns = ['name', 'pct_fora']

Com as duas zonas na mesma linha, a comparação é direta. mean() sobre True/False dá a proporção de colheitas fora de casa.$q$),
  ($q$py-merge-m4-e3$q$, $q$m = sales.merge(sellers[['seller_id', 'name']], on='seller_id').merge(stores[['store_id', 'name']], on='store_id', suffixes=('_vendedor', '_loja'))
resultado = m.groupby(['name_vendedor', 'name_loja'], as_index=False)['total'].sum()
resultado.columns = ['vendedor', 'loja', 'faturamento']

Os sufixos mantêm os dois name lado a lado, e o groupby pelo par vendedor e loja soma o faturamento de cada vendedor com a loja ao lado.$q$),
  ($q$py-merge-m4-e4$q$, $q$st = sales.merge(customers[['customer_id', 'tier']], on='customer_id')
fat = st.groupby('tier', as_index=False)['total'].sum()
dev = returns.merge(st[['sale_id', 'tier']], on='sale_id').groupby('tier', as_index=False).agg(devolucoes=('return_id', 'count'), reembolso=('refund', 'sum'))
m = fat.merge(dev, on='tier', how='left')
m['pct_reembolsado'] = (100 * m['reembolso'] / m['total']).round(2)
resultado = m[['tier', 'devolucoes', 'reembolso', 'pct_reembolsado']]

O faturamento precisa de todas as vendas do tier no denominador. Resumir antes e juntar os resumos evita que o merge com returns filtre as vendas sem devolução.$q$),
  ($q$py-merge-m4-e5$q$, $q$m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(stores[['store_id', 'name']], on='store_id')
m['ouro'] = m['total'].where(m['tier'] == 'ouro', 0)
g = m.groupby('name', as_index=False)[['ouro', 'total']].sum()
g['pct_ouro'] = (100 * g['ouro'] / g['total']).round(2)
resultado = g[['name', 'pct_ouro']]

Somar ouro e total no mesmo groupby dá numerador e denominador da mesma loja. Dividir pelo faturamento do reino inteiro mediria outra coisa.$q$),
  ($q$py-merge-m4-e6$q$, $q$m = sales.merge(products[['product_id', 'category']], on='product_id').merge(stores[['store_id', 'region']], on='store_id')
t = m.groupby(['region', 'category'], as_index=False).agg(faturamento=('total', 'sum'))
resultado = t.loc[t.groupby('region')['faturamento'].idxmax(), ['region', 'category']]

Agregar primeiro por (região, categoria) e depois pegar o máximo por região é o padrão "campeão de cada grupo". Os campeões são Artefatos no Leste e no Oeste, Armas no Norte e Armaduras no Sul.$q$),
  ($q$py-merge-m5-e1$q$, $q$errado = sales.merge(sellers[['store_id', 'name']], on='store_id')
certo = sales.merge(sellers[['seller_id', 'name']], on='seller_id')
resultado = pd.DataFrame({'total_errado': [errado['total'].sum()], 'total_certo': [certo['total'].sum()]})

seller_id é único em sellers, então cada venda casa com uma linha só. store_id se repete em sellers e duplica as vendas. merge(..., validate="many_to_one") teria acusado o problema.$q$),
  ($q$py-merge-m5-e2$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id', how='left')
m['category'] = m['category'].fillna('Sem catálogo')
resultado = m.groupby('category', as_index=False)['value'].sum().round(2)
resultado.columns = ['category', 'valor']

Com o merge left nenhuma colheita se perde, e o fillna dá um rótulo para as órfãs. Assim a soma das categorias bate com o valor total de harvests.$q$),
  ($q$py-merge-m5-e3$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
m = fl.merge(collectors[['name', 'guild']], left_on='collector', right_on='name')
resultado = m.groupby('guild').size().reset_index(name='registros')

O merge compara textos exatamente. Depois da padronização, os nomes do caderno passam a ser iguais aos de collectors e os registros voltam a casar.$q$),
  ($q$py-merge-m5-e4$q$, $q$metas = pd.DataFrame({'store_id': ['1', '2', '3', '4', '5', '6'], 'meta': [5000, 6500, 8000, 6000, 5500, 4500]})
metas['store_id'] = metas['store_id'].astype(int)
fat = sales.groupby('store_id', as_index=False)['total'].sum()
m = fat.merge(metas, on='store_id')
m['pct_meta'] = (100 * m['total'] / m['meta']).round(2)
resultado = m[['store_id', 'total', 'meta', 'pct_meta']]
resultado.columns = ['store_id', 'faturamento', 'meta', 'pct_meta']

O merge só casa chaves do mesmo tipo: "1" e 1 são valores diferentes. Converter a coluna de metas resolve a junção.$q$),
  ($q$py-merge-m5-e5$q$, $q$r = harvests.merge(species[['species_id', 'category']], on='species_id')
r = r[r['category'] == 'Resina']
qtd = r.groupby('collector_id').size().reset_index(name='colheitas_resina')
m = collectors[['collector_id', 'name']].merge(qtd, on='collector_id', how='left')
m['colheitas_resina'] = m['colheitas_resina'].fillna(0)
resultado = m

O merge left só protege as linhas sem par se nenhum filtro vier depois. Filtrando antes, quem não colheu resina continua na tabela com NaN, que vira 0.$q$),
  ($q$py-merge-m5-e6$q$, $q$a = harvests_2025.groupby(['zone', 'species_id'], as_index=False).agg(kg_2025=('kg', 'sum'))
b = harvests.groupby(['zone', 'species_id'], as_index=False).agg(kg_2026=('kg', 'sum'))
resultado = a.merge(b, on=['zone', 'species_id'], how='outer').fillna(0).round(2)

Chave composta (duas colunas) e junção externa preservam todas as combinações, e o fillna(0) transforma "não colhido neste período" em zero. Com merge interno, as combinações que existem em um só período sumiriam da comparação.$q$),
  ($q$py-dates-m1-e1$q$, $q$sales['mes'] = sales['sale_date'].dt.month
resultado = sales.groupby('mes', as_index=False)['total'].sum()
resultado.columns = ['mes', 'faturamento']

O .dt.month tira o mês de cada data e vira a chave do groupby. A soma de total por mês é o faturamento; a última linha só renomeia as colunas para o formato pedido.$q$),
  ($q$py-dates-m1-e2$q$, $q$harvests['dia_semana'] = harvests['harvest_date'].dt.dayofweek
resultado = harvests.groupby('dia_semana').size().reset_index(name='colheitas')

O dayofweek numera a semana de 0 (segunda) a 6 (domingo). O size() conta as linhas de cada grupo e o reset_index(name=...) transforma a Series em DataFrame com o nome de coluna pedido.$q$),
  ($q$py-dates-m1-e3$q$, $q$sales['trimestre'] = sales['sale_date'].dt.quarter
resultado = sales.groupby('trimestre', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)

O .dt.quarter agrupa os meses de três em três. Com as_index=False o trimestre já vira coluna, e o rename deixa o nome que o enunciado pede.$q$),
  ($q$py-dates-m1-e4$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
resultado = harvests.groupby('mes')['collector_id'].nunique().reset_index(name='coletores')

O nunique() conta quantos collector_id diferentes aparecem em cada mês. O count() contaria as colheitas, repetindo quem colheu mais de uma vez.$q$),
  ($q$py-dates-m1-e5$q$, $q$fds = orders['ordered_on'].dt.dayofweek >= 5
orders['tipo'] = np.where(fds, 'fim de semana', 'dia útil')
resultado = orders.groupby('tipo', as_index=False).agg(pedidos=('order_id', 'count'), ticket_medio=('amount', 'mean')).round(2)

A máscara dayofweek >= 5 pega sábado (5) e domingo (6). O np.where transforma a máscara em rótulos, e o agg com nomes calcula a quantidade e a média em uma passada.$q$),
  ($q$py-dates-m1-e6$q$, $q$harvests['dia_semana'] = harvests['harvest_date'].dt.dayofweek
resultado = harvests.groupby('dia_semana', as_index=False).agg(colheitas=('harvest_id', 'count'))

Terça (1) é o dia com mais colheitas (23) e sábado (5) o com menos (16). Usar dt.day em vez de dayofweek agruparia pelo dia do mês (1 a 31), que é outra pergunta.$q$),
  ($q$py-dates-m2-e1$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')
resultado = harvests.groupby('mes', as_index=False)['value'].sum()
resultado.columns = ['mes', 'valor']

O strftime('%Y-%m') transforma cada data no texto do mês com ano, que é a chave do groupby. Diferente de .dt.month, ele não mistura o mesmo mês de anos diferentes.$q$),
  ($q$py-dates-m2-e2$q$, $q$resultado = orders.resample('W', on='ordered_on')['amount'].sum().reset_index()
resultado.columns = ['semana', 'total']

O resample('W') monta a grade completa de semanas terminando no domingo, então uma semana sem pedido aparece com soma 0. Um groupby comum só criaria as semanas que têm linhas.$q$),
  ($q$py-dates-m2-e3$q$, $q$o = orders[orders['status'] != 'cancelado'].copy()
o['mes'] = o['ordered_on'].dt.strftime('%Y-%m')
resultado = o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum')).round(2)

O filtro vem antes do groupby para que os cancelados não entrem nem na contagem nem na soma. O .copy() evita o aviso de alterar uma fatia de orders.$q$),
  ($q$py-dates-m2-e4$q$, $q$resultado = harvests.resample('W', on='harvest_date').size().rename_axis('semana').reset_index(name='colheitas')

O resample rotula cada semana pelo domingo que a fecha e inclui as semanas sem linhas. O size() conta as colheitas, e rename_axis/reset_index dão os nomes pedidos.$q$),
  ($q$py-dates-m2-e5$q$, $q$s = harvests.resample('W', on='harvest_date')['kg'].sum()
fortes = s[s > s.mean()].round(2)
resultado = fortes.rename_axis('semana').reset_index(name='kg')

A média certa é a dos totais semanais (incluindo semanas vazias, que o resample cria com 0), e não a média de kg por colheita. A máscara compara cada semana com essa média.$q$),
  ($q$py-dates-m2-e6$q$, $q$semanal = harvests.set_index('harvest_date')['kg'].resample('W').sum()
resultado = semanal.diff().dropna().round(2).rename('variacao').reset_index()

diff() calcula a diferença absoluta entre semanas consecutivas, útil para ver aceleração ou queda. pct_change() daria a variação relativa (em fração), que é outra medida.$q$),
  ($q$py-dates-m3-e1$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
resultado = e[['order_id', 'dias']]

A subtração de datas devolve uma duração (Timedelta), e o .dt.days a converte em dias inteiros. Sem o filtro, pedidos sem delivered_on apareceriam com dias vazio.$q$),
  ($q$py-dates-m3-e2$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
resultado = e.groupby('client', as_index=False)['dias'].mean().sort_values('dias')
resultado.columns = ['client', 'media_dias']

A média por cliente sai de um groupby comum; o sort_values padrão é crescente, então o cliente com menor média (o mais rápido) fica no topo.$q$),
  ($q$py-dates-m3-e3$q$, $q$ref = pd.Timestamp('2026-06-30')
a = orders[orders['status'].isin(['pendente', 'em trânsito'])].copy()
a['dias_aberto'] = (ref - a['ordered_on']).dt.days
resultado = a[['order_id', 'dias_aberto']]

O isin aceita a lista de status em aberto. Subtrair a coluna de um Timestamp fixo dá a idade de cada pedido, e o .dt.days a deixa em dias inteiros.$q$),
  ($q$py-dates-m3-e4$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
despacho = (e['shipped_on'] - e['ordered_on']).dt.days
transporte = (e['delivered_on'] - e['shipped_on']).dt.days
resultado = pd.DataFrame({'despacho_medio': [round(despacho.mean(), 2)], 'transporte_medio': [round(transporte.mean(), 2)]})

Cada trecho usa a data de início e a de fim dele: despacho termina no envio e transporte começa no envio. Os valores vão entre colchetes para formar uma linha no DataFrame.$q$),
  ($q$py-dates-m3-e5$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['prazo'] = e['ordered_on'] + pd.Timedelta(days=9)
e['dias_atraso'] = (e['delivered_on'] - e['prazo']).dt.days
resultado = e[e['dias_atraso'] > 0][['order_id', 'client', 'dias_atraso']]

O Timedelta move a data do pedido para a data limite. Atrasado é só quem passou do limite: entregar exatamente no 9º dia dá atraso 0 e está dentro do contrato.$q$),
  ($q$py-dates-m3-e6$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
e['faixa'] = pd.cut(e['dias'], bins=[0, 7, 10, 100], labels=['até 7', '8 a 10', 'mais de 10']).astype(str)
resultado = e.groupby('faixa', as_index=False).agg(pedidos=('order_id', 'count'))

pd.cut transforma um número contínuo em categorias. Como as faixas incluem o limite direito, um prazo de exatamente 7 dias fica em "até 7" e um de 10 em "8 a 10": 16, 16 e 18 pedidos. Mudar o limite para 6 moveria os pedidos de 7 dias de faixa.$q$),
  ($q$py-dates-m4-e1$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dia_semana'] = e['ordered_on'].dt.dayofweek
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
resultado = e.groupby('dia_semana', as_index=False)['dias'].mean().round(2)
resultado.columns = ['dia_semana', 'prazo_medio']

Uma coluna categoriza (dia da semana do pedido) e a outra mede (prazo). O groupby cruza as duas, e a média por dia mostra se algum dia da semana atrasa mais.$q$),
  ($q$py-dates-m4-e2$q$, $q$g = harvests.groupby('collector_id', as_index=False).agg(primeira=('harvest_date', 'min'), ultima=('harvest_date', 'max'))
g['dias_ativo'] = (g['ultima'] - g['primeira']).dt.days
m = g.merge(collectors[['collector_id', 'name']], on='collector_id')
resultado = m[['name', 'primeira', 'ultima', 'dias_ativo']]

O min e o max de uma coluna de data dão a primeira e a última colheita. A diferença entre elas é o tempo ativo, e o merge troca o id pelo nome.$q$),
  ($q$py-dates-m4-e3$q$, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['logged_on'] = pd.to_datetime(fl['logged_on'])
u = fl.groupby('collector', as_index=False)['logged_on'].max()
u['dias_sem_registro'] = (pd.Timestamp('2026-05-31') - u['logged_on']).dt.days
resultado = u[['collector', 'dias_sem_registro']]

Sem padronizar o nome, "bento carvalho " e "Bento Carvalho" virariam grupos diferentes. O max() ignora as datas NaT, então o último registro válido de cada coletor é usado.$q$),
  ($q$py-dates-m4-e4$q$, $q$m = returns.merge(sales[['sale_id', 'sale_date', 'product_id']], on='sale_id').merge(products[['product_id', 'category']], on='product_id')
m['dias'] = (m['returned_on'] - m['sale_date']).dt.days
resultado = m.groupby('category', as_index=False)['dias'].mean().round(2)
resultado.columns = ['category', 'dias_medio']

O primeiro merge traz a data da venda e o produto; o segundo traz a categoria. Depois é só a diferença de datas e uma média por grupo.$q$),
  ($q$py-dates-m4-e5$q$, $q$u = sales.groupby('customer_id', as_index=False)['sale_date'].max()
u['recencia'] = (pd.Timestamp('2026-06-30') - u['sale_date']).dt.days
m = u.merge(customers[['customer_id', 'tier']], on='customer_id')
resultado = m.groupby('tier', as_index=False)['recencia'].mean().round(2)
resultado.columns = ['tier', 'recencia_media']

A recência é calculada por cliente (um valor cada) antes de ir para o tier, assim cada cliente pesa igual na média, não importa quantas compras fez.$q$),
  ($q$py-dates-m4-e6$q$, $q$f = sales.assign(mes=sales['sale_date'].dt.strftime('%Y-%m')).groupby('mes', as_index=False).agg(faturamento=('total', 'sum'))
f['acumulado'] = f['faturamento'].cumsum()
resultado = f.round(2)

O acumulado depende da ordem: com os meses em sequência cronológica, a última linha do acumulado é o faturamento total do semestre (36.151,70). Ordenar ao contrário acumularia do fim para o começo.$q$),
  ($q$py-dates-m5-e1$q$, $q$d = harvests['harvest_date'].dt.dayofweek
fds = d.isin([5, 6])
resultado = pd.DataFrame({'colheitas_fds': [fds.sum()], 'pct_fds': [round(fds.mean() * 100, 2)]})

No dayofweek, segunda é 0, então sábado e domingo são 5 e 6; o 7 nunca aparece. A média de uma máscara booleana é a fração de True, que vezes 100 vira percentual.$q$),
  ($q$py-dates-m5-e2$q$, $q$h = harvests[harvests['harvest_date'].between('2026-03-01', '2026-03-31')]
resultado = pd.DataFrame({'colheitas': [len(h)], 'valor': [round(h['value'].sum(), 2)]})

O between é inclusivo nas duas pontas, então os dias 1 e 31 entram. Como harvest_date não tem hora, comparar com '2026-03-31' pega o dia 31 inteiro.$q$),
  ($q$py-dates-m5-e3$q$, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
todas['mes'] = todas['harvest_date'].dt.strftime('%Y-%m')
resultado = todas.groupby('mes', as_index=False)['value'].sum().sort_values('mes')
resultado['value'] = resultado['value'].round(2)
resultado.columns = ['mes', 'valor']

Com o ano na frente, a ordem do texto é a ordem do tempo: 2025-07 vem antes de 2026-01. Com dt.month, o mês 1 viria antes do 7 e o resultado sairia fora da ordem cronológica.$q$),
  ($q$py-dates-m5-e4$q$, $q$h = harvests.copy()
h['mes'] = h['harvest_date'].dt.to_period('M')
g = h.groupby('mes', as_index=False)['kg'].sum()
g['kg_por_dia'] = (g['kg'] / g['mes'].dt.days_in_month).round(2)
g['mes'] = g['mes'].astype(str)
resultado = g[['mes', 'kg_por_dia']]

Com o mês como Period, o days_in_month sabe que fevereiro de 2026 tem 28 dias e janeiro tem 31. Dividir por 30 subestima os meses longos e superestima fevereiro.$q$),
  ($q$py-dates-m5-e5$q$, $q$semanas = orders.resample('W', on='ordered_on').size()
resultado = pd.DataFrame({'media_semanal': [round(semanas.mean(), 2)]})

O groupby só cria grupos para semanas com linhas, então as semanas vazias somem e a média sobe. O resample monta a grade completa e as semanas vazias entram com 0 no denominador.$q$),
  ($q$py-dates-m5-e6$q$, $q$datas = pd.Series(['03/04/2026', '05/06/2026', '07/08/2026'])
d = pd.to_datetime(datas, format='%d/%m/%Y')
resultado = pd.DataFrame({'mes': d.dt.month})

Datas ambíguas não geram erro, apenas meses trocados com dia, e por isso o bug passa despercebido. Declare o formato (ou dayfirst=True) sempre que ler datas em texto brasileiro.$q$),
  ($q$py-io-m1-e1$q$, $q$import io
dados = """harvest_id,zone,kg,value
901,Bosque Norte,4.5,191.25
902,Vale Sombrio,7.2,633.60
903,Pântano Antigo,2.8,602.00
904,Bosque Norte,11.0,467.50
905,Clareira Dourada,6.4,
"""
df = pd.read_csv(io.StringIO(dados))
resultado = df[df['kg'] > 5][['zone', 'kg']]

O read_csv lê a primeira linha como cabeçalho e infere o tipo de cada coluna: kg virou número, então a comparação > 5 funciona como em qualquer DataFrame.$q$),
  ($q$py-io-m1-e2$q$, $q$import io
dados = """coletor_id;nome;guilda;entrada
1;Ayla Musgo;Raiz;2023-02-14
2;Bento Carvalho;Copa;2022-08-03
3;Cora Samambaia;Musgo;2024-01-20
4;Davi Junco;Raiz;2021-11-09
"""
df = pd.read_csv(io.StringIO(dados), sep=';')
resultado = pd.DataFrame({'colunas': [df.shape[1]], 'linhas': [df.shape[0]]})

Sem sep=";" cada linha vira um único texto gigante e o arquivo parece ter 1 coluna. Conferir o shape logo depois da leitura é a forma mais rápida de perceber um separador errado.$q$),
  ($q$py-io-m1-e3$q$, $q$import io
dados = """harvest_id,zone,kg,value
901,Bosque Norte,4.5,191.25
902,Vale Sombrio,7.2,633.60
903,Pântano Antigo,2.8,602.00
904,Bosque Norte,11.0,467.50
905,Clareira Dourada,6.4,
"""
resultado = pd.read_csv(io.StringIO(dados), usecols=['harvest_id', 'kg'], nrows=3)

usecols e nrows reduzem o trabalho já na leitura, o que importa em arquivos de milhões de linhas. nrows conta linhas de dados, sem o cabeçalho.$q$),
  ($q$py-io-m1-e4$q$, $q$import io
dados = """901;Bosque Norte;4.5
902;Vale Sombrio;7.2
903;Pântano Antigo;2.8
904;Bosque Norte;11.0
"""
df = pd.read_csv(io.StringIO(dados), sep=';', header=None, names=['harvest_id', 'zone', 'kg'])
resultado = df[df['kg'] > 4]

Sem header=None, a primeira colheita (901) viraria o nome das colunas e sumiria dos dados. Com names, as colunas ganham nomes de verdade e o resto do código fica legível.$q$),
  ($q$py-io-m1-e5$q$, $q$import io
dados = """harvest_id,zone,kg,value
901,Bosque Norte,4.5,191.25
902,Vale Sombrio,7.2,633.60
903,Pântano Antigo,2.8,602.00
904,Bosque Norte,11.0,467.50
905,Clareira Dourada,6.4,
"""
df = pd.read_csv(io.StringIO(dados), index_col='harvest_id')
resultado = df.loc[[903, 904]]

index_col="harvest_id" faz o identificador virar índice. Por isso df.loc[903] busca a colheita 903, e não a linha de posição 903. A coluna reaparece no resultado porque o índice nomeado é exportado.$q$),
  ($q$py-io-m1-e6$q$, $q$O read_csv entende que o que está entre aspas é um campo só (3 campos: 1, "Bosque Norte, ala B" e 3.5). split(",") quebra em toda vírgula e devolve 4 pedaços, cortando o local ao meio. É um bom motivo para não fazer o parsing de CSV na mão.$q$),
  ($q$py-io-m2-e1$q$, $q$import io
dados = """posto;data;kg
Vale;03/06/2026;12,5
Vale;04/06/2026;7,25
Norte;04/06/2026;3,4
"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
resultado = df.groupby('posto', as_index=False).agg(kg_total=('kg', 'sum'))

Sem decimal="," a coluna kg vira texto (object) e a "soma" do groupby concatena os textos em vez de somar. Corrigir o tipo na leitura é melhor do que remendar depois.$q$),
  ($q$py-io-m2-e2$q$, $q$import io
dados = """produto;valor
Trufa-sombria;2.150,50
Resina-âmbar;1.250,00
Seiva-azul;642,00
"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.')
resultado = pd.DataFrame({'valor_total': [round(df['valor'].sum(), 2)]})

Com os dois parâmetros, "2.150,50" vira 2150.5. Se o thousands não for declarado, o texto continua inválido como número e a coluna fica como texto.$q$),
  ($q$py-io-m2-e3$q$, $q$import io
dados = """especie,kg,nota
Musgo-lunar,4.2,A
Raiz-de-ferro,n/d,B
Baga-noturna,-,
Seiva-azul,3.0,n/d
"""
df = pd.read_csv(io.StringIO(dados), na_values=['n/d', '-'])
resultado = df.isna().sum().rename_axis('coluna').reset_index(name='nulos')

Declarar os nulos disfarçados na leitura tem um bônus: kg deixa de ser texto e vira número (com NaN). Sem isso, isna() não os enxerga e a coluna segue como texto.$q$),
  ($q$py-io-m2-e4$q$, $q$import io
dados = """codigo,especie,kg
007,Musgo-lunar,4.2
012,Raiz-de-ferro,3.1
105,Baga-noturna,5.0
"""
df = pd.read_csv(io.StringIO(dados), dtype={'codigo': str})
df['tamanho'] = df['codigo'].str.len()
resultado = df[['codigo', 'tamanho']]

Número não tem zero à esquerda: lido como inteiro, "007" vira 7 (1 caractere) e a informação se perde. Códigos, CEPs, telefones e CPFs devem ser lidos como texto.$q$),
  ($q$py-io-m2-e5$q$, $q$import io
dados = """data,kg
03/04/2026,5.0
05/04/2026,6.5
02/05/2026,4.0
07/05/2026,8.0
11/06/2026,2.5
"""
df = pd.read_csv(io.StringIO(dados), parse_dates=['data'], dayfirst=True)
resultado = df.groupby(df['data'].dt.month).agg(kg=('kg', 'sum')).rename_axis('mes').reset_index()

Sem dayfirst=True o pandas assume mês/dia (padrão americano) quando a data é ambígua, e as colheitas de abril viram março. parse_dates evita um passo de pd.to_datetime depois da leitura.$q$),
  ($q$py-io-m2-e6$q$, $q$import io
dados = """data;especie;kg;preco_kg
03/06/2026;Sálvia-prateada;12,5;27,90
04/06/2026;Trufa-sombria;1,2;n/d
05/06/2026;Raiz-de-ferro;8,0;33,50
06/06/2026;Resina-âmbar;2,75;1.120,00
"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'], parse_dates=['data'], dayfirst=True)
df['valor'] = df['kg'] * df['preco_kg']
m = df.merge(species, left_on='especie', right_on='name')
resultado = m.groupby('category', as_index=False).agg(valor=('valor', 'sum')).round(2)

A leitura correta torna o resto trivial: kg e preco_kg chegam como números (a Trufa-sombria vem com preço nulo, valor nulo, e a soma da Fungo fica 0). O preço "1.120,00" da Resina-âmbar só vira número porque thousands="." foi declarado.$q$),
  ($q$py-io-m3-e1$q$, $q$import io
bruto = """zona;kg
Pântano Antigo;2,8
Clareira Dourada;6,4
Vale Sombrio;7,2""".encode('latin-1')
df = pd.read_csv(io.BytesIO(bruto), sep=';', decimal=',', encoding='latin-1')
resultado = df[df['kg'] > 2]

Ler latin-1 como UTF-8 dá erro ou, com encoding_errors="replace", troca os acentos por "�" e o dado perde informação para sempre. O encoding correto precisa vir da origem do arquivo.$q$),
  ($q$py-io-m3-e2$q$, $q$O "â" em UTF-8 são dois bytes (C3 A2). Lidos como latin-1, viram "Ã" e "¢". A solução é reler o arquivo com encoding="utf-8". O inverso (latin-1 lido como UTF-8) costuma dar erro de decodificação ou o caractere "�".$q$),
  ($q$py-io-m3-e3$q$, $q$import io
dados = """Relatório do posto Vale
Emitido em 30/06/2026
especie;kg
Musgo-lunar;4,2
Baga-noturna;3,1
Total;7,3
"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', skiprows=2, skipfooter=1, engine='python')
resultado = pd.DataFrame({'kg_total': [round(df['kg'].sum(), 2)]})

A linha "Total" no rodapé dobraria a soma (7,3 + 7,3). Linhas de resumo dentro do arquivo são uma fonte clássica de dupla contagem: removê-las na leitura é mais seguro do que filtrar depois.$q$),
  ($q$py-io-m3-e4$q$, $q$import io
dados = """zona , kg , qualidade
 Bosque Norte, 4.5, A
Vale Sombrio, 7.2, B
Bosque Norte, 3.5, A
 Pântano Antigo, 2.8, A
"""
df = pd.read_csv(io.StringIO(dados), skipinitialspace=True)
df.columns = df.columns.str.strip()
resultado = df.groupby('zona', as_index=False).agg(kg_total=('kg', 'sum'))

Os dois problemas são diferentes: skipinitialspace trata os espaços que vêm DEPOIS da vírgula (valores), e o strip nos nomes trata o espaço que sobra ANTES da vírgula no cabeçalho ("kg " em vez de "kg").$q$),
  ($q$py-io-m3-e5$q$, $q$dados = """zona;kg
Bosque Norte;4,5
Vale Sombrio;7,2
Bosque Norte;3,5
"""
linhas = dados.strip().splitlines()
registros = []
for linha in linhas[1:]:
    zona, kg = linha.split(';')
    registros.append({'zona': zona, 'kg': float(kg.replace(',', '.'))})
df = pd.DataFrame(registros)
resultado = df.groupby('zona', as_index=False).agg(kg_total=('kg', 'sum'))

É o que o read_csv faz por baixo dos panos. Fazer na mão ajuda a entender o formato, mas para arquivos reais (aspas, campos vazios, linhas quebradas) o read_csv é mais seguro.$q$),
  ($q$py-io-m3-e6$q$, $q$Sobram 4 linhas de dados: Bosque Norte (4.5), Vale Sombrio (7.2), Bosque Norte (3.5) e Clareira Dourada (6.4). Os dois comentários e a linha em branco não contam, e "zona,kg" é o cabeçalho.$q$),
  ($q$py-io-m4-e1$q$, $q$resultado = harvests[harvests['zone'] == 'Bosque Norte'].head(3)[['harvest_id', 'kg', 'value']].to_csv(index=False)

index=False evita a coluna extra de índice, que mais tarde voltaria como "Unnamed: 0" ao reler o arquivo. O resultado é um texto único com quebras de linha.$q$),
  ($q$py-io-m4-e2$q$, $q$resultado = harvests.head(3)[['harvest_id', 'kg', 'value']].to_csv(sep=';', decimal=',', index=False)

Escrever e ler precisam usar a mesma convenção: um arquivo gravado com decimal="," só é lido corretamente por quem declara decimal="," no read_csv.$q$),
  ($q$py-io-m4-e3$q$, $q$resultado = harvests.head(3).to_csv(columns=['zone', 'kg'], header=False, index=False)

columns escolhe e ordena as colunas já na escrita, sem precisar criar um DataFrame intermediário. header=False é o par do header=None da leitura.$q$),
  ($q$py-io-m4-e4$q$, $q$resultado = collectors[collectors['collector_id'].isin([8, 9])][['collector_id', 'name']].to_json(orient='records', force_ascii=False)

orient="records" é o formato que APIs e sistemas web esperam. Com force_ascii=True (padrão), "Bétula" seria gravado como "B\u00e9tula": válido, mas ilegível para quem abre o arquivo.$q$),
  ($q$py-io-m4-e5$q$, $q$import json
texto = '[{"id": 901, "coletor": {"id": 3, "nome": "Cora Samambaia"}, "kg": 12.5}, {"id": 902, "coletor": {"id": 8, "nome": "Heron Seiva"}, "kg": 7.2}, {"id": 903, "coletor": {"id": 3, "nome": "Cora Samambaia"}, "kg": 4.0}]'
df = pd.json_normalize(json.loads(texto))
resultado = df.groupby('coletor.nome', as_index=False).agg(kg_total=('kg', 'sum')).rename(columns={'coletor.nome': 'coletor'})

json.loads converte o texto em listas e dicionários do Python; json_normalize achata esse aninhamento em colunas. Agrupar por "coletor.id" também funcionaria, mas "id" (sem prefixo) é o identificador da colheita, não do coletor.$q$),
  ($q$py-io-m4-e6$q$, $q$import io
texto = harvests.to_csv(index=False)
df = pd.read_csv(io.StringIO(texto), parse_dates=['harvest_date'])
df['mes'] = df['harvest_date'].dt.strftime('%Y-%m')
resultado = df.groupby('mes', as_index=False).agg(colheitas=('harvest_id', 'count'))

Ida e volta: o DataFrame original tinha datas de verdade, mas depois de to_csv/read_csv a coluna volta como texto, a menos que se peça parse_dates. É o motivo de arquivos intermediários em CSV perderem tipos e de formatos como parquet existirem.$q$),
  ($q$py-io-m5-e1$q$, $q$import io
dados = harvests.head(3)[['harvest_id', 'zone', 'kg']].to_csv()
df = pd.read_csv(io.StringIO(dados), index_col=0)
resultado = list(df.columns)

O ideal é corrigir na origem (to_csv(index=False)), mas nem sempre se controla quem grava. index_col=0 na leitura resolve quando o arquivo já existe.$q$),
  ($q$py-io-m5-e2$q$, $q$Identificadores devem ser lidos como texto desde o início. Reconstruir zeros depois (zfill) é um remendo que pressupõe o tamanho original e pode mascarar códigos que realmente tinham outro tamanho. decimal="," e astype(float) não têm relação com o problema.$q$),
  ($q$py-io-m5-e3$q$, $q$import io
dados = """item,valor
Resina-âmbar,"1,250.50"
Trufa-sombria,"2,150.00"
Seiva-azul,642.20
"""
df = pd.read_csv(io.StringIO(dados), thousands=',')
resultado = pd.DataFrame({'valor_total': [round(df['valor'].sum(), 2)]})

Sem thousands, os valores entre aspas continuam sendo texto e a coluna inteira vira object; a soma concatena os textos. Cada fonte tem sua convenção, e a leitura precisa declará-la explicitamente.$q$),
  ($q$py-io-m5-e4$q$, $q$import io
dados = """harvest_id,zone,kg
911,Bosque Norte,4.5
912,Vale Sombrio,7.2,extra
913,Pântano Antigo,2.8
914,Bosque Norte
915,Clareira Dourada,6.4
"""
total = len(dados.strip().splitlines()) - 1
df = pd.read_csv(io.StringIO(dados), on_bad_lines='skip')
resultado = pd.DataFrame({'lidas': [len(df)], 'com_kg_nulo': [int(df['kg'].isna().sum())], 'descartadas': [total - len(df)]})

O "skip" é silencioso: sem contar o que foi descartado, a perda passa despercebida. Aqui, 1 linha foi descartada (912) e outra foi lida incompleta (914, com kg nulo): são defeitos de naturezas diferentes e merecem tratamentos diferentes.$q$),
  ($q$py-io-m5-e5$q$, $q$Um único "n/d" impede a inferência numérica: a coluna toda fica como object e o sum() concatena. na_values converte o texto em nulo e o resto da coluna volta a ser float. pd.to_numeric(errors="coerce") também resolveria, só que depois da leitura.$q$),
  ($q$py-io-m5-e6$q$, $q$import io
dados = """Relatório semanal do posto Vale
coletor_id;data;zona;kg
3;01/06/2026;Pântano Antigo;12,5
8;02/06/2026;Clareira Dourada;n/d
3;02/06/2026;Pântano Antigo;7,25
8;03/06/2026;Vale Sombrio;4,0
"""
bruto = dados.encode('latin-1')
df = pd.read_csv(io.BytesIO(bruto), sep=';', decimal=',', na_values=['n/d'], skiprows=1, parse_dates=['data'], dayfirst=True, encoding='latin-1')
m = df.merge(collectors, left_on='coletor_id', right_on='collector_id')
resultado = m.groupby('guild', as_index=False).agg(kg_total=('kg', 'sum')).round(2)

Com o "n/d" lido como nulo, o coletor 8 soma apenas os 4,0 válidos (o nulo é ignorado pela soma). Se o "n/d" tivesse ficado como texto, a coluna kg inteira seria texto e o groupby não somaria nada.$q$),
  ($q$py-exceptions-m1-e1$q$, $q$pesos = ['4,5', 'n/d', '7.2', ' 3,1 ', '', '12']
valores = []
for p in pesos:
    try:
        valores.append(float(p.replace(',', '.')))
    except ValueError:
        pass
resultado = valores

O try tenta a conversão; se ela levantar ValueError, o fluxo vai direto ao except e o laço segue para o próximo texto. O float aceita espaços nas pontas (" 3.1 "), então só "n/d" e "" são ignorados.$q$),
  ($q$py-exceptions-m1-e2$q$, $q$preco["Erva"] procura a chave "Erva" num dicionário que só tem "Fungo". Uma chave ausente levanta KeyError. IndexError seria um índice de lista fora do alcance, e ValueError, um valor com formato inválido (como float("x")).$q$),
  ($q$py-exceptions-m1-e3$q$, $q$cont = orders.groupby(['client', 'status']).size().unstack(fill_value=0)
linhas = []
for cliente in cont.index:
    entregues = int(cont.loc[cliente, 'entregue'])
    cancelados = int(cont.loc[cliente, 'cancelado'])
    try:
        razao = entregues / cancelados
        status = 'ok'
    except ZeroDivisionError:
        status = 'sem cancelamento'
    linhas.append({'client': cliente, 'status': status})
resultado = pd.DataFrame(linhas)

A divisão de inteiros do Python levanta ZeroDivisionError quando o divisor é 0, e o except transforma o caso em um status legível. Os dois clientes sem cancelamento ficam com "sem cancelamento".$q$),
  ($q$py-exceptions-m1-e4$q$, $q$cat = {1: 'Fungo', 2: 'Fungo', 3: 'Fungo', 4: 'Erva'}
conhecidas = 0
desconhecidas = 0
for sid in harvests['species_id']:
    try:
        cat[sid]
        conhecidas += 1
    except KeyError:
        desconhecidas += 1
resultado = pd.DataFrame({'conhecidas': [conhecidas], 'desconhecidas': [desconhecidas]})

O try separa os dois caminhos sem precisar testar "sid in cat" antes. As duas contagens somam 140, o total de colheitas, o que é uma boa conferência de que nenhuma linha escapou.$q$),
  ($q$py-exceptions-m1-e5$q$, $q$A divisão 1 / 0 levanta ZeroDivisionError antes de "depois" ser registrado. O except registra "erro" e o finally, que sempre roda, registra "fim".$q$),
  ($q$py-exceptions-m1-e6$q$, $q$Passam: "3", "5" e "7" (total = 15). Falham: "x", "" e "2.5" (erros = 3). A soma é 18. Note que int("2.5") levanta ValueError mesmo o texto parecendo um número.$q$),
  ($q$py-exceptions-m2-e1$q$, $q$cont = {}
for v in field_log['kg']:
    try:
        float(v.strip().replace(',', '.'))
        tipo = 'ok'
    except Exception as e:
        tipo = type(e).__name__
    cont[tipo] = cont.get(tipo, 0) + 1
resultado = pd.DataFrame({'tipo': list(cont), 'linhas': list(cont.values())})

Aqui o except Exception é aceitável porque o objetivo é auditar: nada é ignorado, tudo é classificado. Os 3 "n/d" levantam ValueError e os 2 None levantam AttributeError (.strip em None); 48 valores convertem. Dois tipos diferentes pedem dois tratamentos diferentes.$q$),
  ($q$py-exceptions-m2-e2$q$, $q$preco = {1: 42.5, 2: 88.0, 3: 215.0, 4: 18.4}
faltando = set()
for sid in harvests['species_id']:
    try:
        preco[sid]
    except KeyError as e:
        faltando.add(e.args[0])
resultado = sorted(faltando)

O objeto da exceção guarda informação útil: em KeyError, a chave ausente. Registrar o que faltou é muito mais valioso do que apenas saber que algo faltou. O conjunto evita repetir a mesma espécie para cada colheita.$q$),
  ($q$py-exceptions-m2-e3$q$, $q$float("abc") levanta ValueError. Como "except Exception" vem antes, ele combina primeiro (ValueError é um tipo de Exception) e o bloco de ValueError nunca é executado. A regra é colocar os tipos específicos antes dos genéricos.$q$)
on conflict (exercise_id) do update set body = excluded.body;

insert into private.exercise_explanations (exercise_id, body) values
  ($q$py-exceptions-m2-e4$q$, $q$def ler_peso(texto):
    kg = float(texto.replace(',', '.'))
    if kg <= 0:
        raise ValueError(f'peso não positivo: {kg}')
    return kg

linhas = []
for t in ['4,5', '-2', '0', 'abc', '7']:
    try:
        linhas.append({'entrada': t, 'kg': ler_peso(t), 'erro': None})
    except ValueError as e:
        linhas.append({'entrada': t, 'kg': None, 'erro': str(e)})
resultado = pd.DataFrame(linhas)

A função separa duas responsabilidades: converter e validar a regra. Quem chama decide o que fazer com o erro, e a mensagem ("peso não positivo: -2.0") diz o que deu errado e com que valor, sem precisar depurar.$q$),
  ($q$py-exceptions-m2-e5$q$, $q$pedidos = [('Fungo', 600.0, 5.0), ('Erva', 90.0, 0), ('Pedra', 50.0, 2.0), ('Resina', 180.0, 2.0)]
ref = {'Fungo': 100, 'Erva': 30, 'Resina': 80}
linhas = []
for cat, valor, kg in pedidos:
    try:
        preco = valor / kg
        status = 'acima' if preco > ref[cat] else 'ok'
    except ZeroDivisionError:
        status = 'kg zero'
    except KeyError:
        status = 'sem referência'
    linhas.append({'categoria': cat, 'status': status})
resultado = pd.DataFrame(linhas)

Com um except por tipo, cada problema recebe o tratamento certo: kg zero aponta um dado ruim, e a falta de referência aponta uma categoria nova sem cadastro. Um único except genérico misturaria os dois.$q$),
  ($q$py-exceptions-m2-e6$q$, $q$LookupError é a classe-mãe de KeyError e IndexError, então cobre os dois sem engolir outros problemas (como TypeError ou NameError). Exception e o except vazio pegariam quase tudo; ValueError não tem relação com consultas.$q$),
  ($q$py-exceptions-m3-e1$q$, $q$ZONAS = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
registros = [
    {'id': 1, 'zona': 'Bosque Norte', 'kg': '4,5'},
    {'id': 2, 'zona': 'Mata Seca', 'kg': '3'},
    {'id': 3, 'zona': 'Vale Sombrio', 'kg': '-2'},
    {'id': 4, 'zona': 'Vale Sombrio', 'kg': 'abc'},
    {'id': 5, 'zona': 'Pântano Antigo', 'kg': '80'},
    {'id': 6, 'zona': 'Bosque Norte', 'kg': '50'},
]

def valida(r):
    if r['zona'] not in ZONAS:
        raise ValueError(f"zona desconhecida: {r['zona']}")
    try:
        kg = float(r['kg'].replace(',', '.'))
    except ValueError:
        raise ValueError('kg não numérico') from None
    if not 0 < kg <= 50:
        raise ValueError(f'kg fora da faixa: {kg}')

invalidos = []
for r in registros:
    try:
        valida(r)
    except ValueError as e:
        invalidos.append({'id': r['id'], 'motivo': str(e)})
resultado = pd.DataFrame(invalidos)

Uma função de validação que levanta exceções separa "verificar" de "decidir o que fazer": o laço de fora coleta todos os motivos de uma vez. "from None" esconde a mensagem técnica do float e deixa só a mensagem do domínio.$q$),
  ($q$py-exceptions-m3-e2$q$, $q$def checar(nome, condicao):
    try:
        assert condicao, nome
        return None
    except AssertionError as e:
        return str(e)

testes = [
    checar('valor positivo', (harvests['value'] > 0).all()),
    checar('kg até 15', (harvests['kg'] <= 15).all()),
    checar('ids únicos', harvests['harvest_id'].is_unique),
    checar('espécie no catálogo', harvests['species_id'].isin(species['species_id']).all()),
]
resultado = [t for t in testes if t]

Uma checagem que falha não precisa derrubar o programa inteiro: ao capturar o AssertionError, o código junta todas as falhas num relatório. Aqui só a "espécie no catálogo" falha: três colheitas têm a espécie 13, que não está em species.$q$),
  ($q$py-exceptions-m3-e3$q$, $q$fl = field_log.drop_duplicates()
linhas = []
for log_id, v in zip(fl['log_id'], fl['kg']):
    try:
        kg = float(v.strip().replace(',', '.'))
        motivo = None
    except AttributeError:
        kg, motivo = None, 'ausente'
    except ValueError:
        kg, motivo = None, 'texto'
    linhas.append({'log_id': log_id, 'kg': kg, 'motivo': motivo})
resultado = pd.DataFrame(linhas)

O tipo da exceção depende do que o código faz: v.strip() em None levanta AttributeError, enquanto float(None) levantaria TypeError. Ler a mensagem do erro e testar com os dados reais é como se descobre o tipo certo.$q$),
  ($q$py-exceptions-m3-e4$q$, $q$Não há regra absoluta. Se a ausência de valor é um resultado esperado (um campo opcional), None comunica isso bem. Se a falha impede o trabalho, uma exceção com mensagem clara evita que o erro se propague sem ser percebido.$q$),
  ($q$py-exceptions-m3-e5$q$, $q$class PesoInvalido(ValueError):
    pass

def peso(t):
    kg = float(t.replace(',', '.'))
    if kg <= 0:
        raise PesoInvalido('peso <= 0')
    return kg

linhas = []
for t in ['4,5', '0', 'x', '12']:
    try:
        peso(t)
        status = 'ok'
    except PesoInvalido:
        status = 'peso inválido'
    except ValueError:
        status = 'não numérico'
    linhas.append({'entrada': t, 'status': status})
resultado = pd.DataFrame(linhas)

Herdar de ValueError permite capturar PesoInvalido de forma específica (regra de negócio) ou genérica (qualquer valor inválido). Se except ValueError viesse primeiro, ele pegaria também o PesoInvalido e o status "peso inválido" nunca apareceria.$q$),
  ($q$py-exceptions-m3-e6$q$, $q$asserts são ótimos como checagens de sanidade durante a análise (o total fecha? o merge manteve as linhas?). Para dados de fora que podem ser inválidos legitimamente, use validações explícitas com raise ou tratamento com try/except.$q$),
  ($q$py-exceptions-m4-e1$q$, $q$log = []

def processar(item):
    try:
        log.append(f'início {item}')
        return 10 / item
    except ZeroDivisionError:
        log.append(f'erro {item}')
        return None
    finally:
        log.append(f'fim {item}')

for i in [5, 0, 2]:
    processar(i)
resultado = log

O finally roda depois do return do try e depois do except: para o item 0, a ordem é início, erro, fim. Esse bloco é ideal para fechar arquivos, soltar conexões ou registrar o fim de uma etapa.$q$),
  ($q$py-exceptions-m4-e2$q$, $q$O Python executa o finally antes de devolver o valor do try, e o return do finally prevalece. Por isso, return dentro de finally é considerado má prática: ele pode esconder o resultado (e erros) do restante do código.$q$),
  ($q$py-exceptions-m4-e3$q$, $q$def buscar(tentativa):
    if tentativa < 3:
        raise ConnectionError('fora do ar')
    return 'ok'

status = 'falhou'
feitas = 0
for tentativa in range(1, 6):
    feitas += 1
    try:
        buscar(tentativa)
    except ConnectionError:
        continue
    else:
        status = 'ok'
        break
resultado = pd.DataFrame({'tentativas': [feitas], 'status': [status]})

Tentar de novo é um padrão comum com serviços externos. O else deixa claro o caminho feliz sem misturá-lo com o código protegido pelo try. Sem o break, o laço continuaria chamando o serviço à toa.$q$),
  ($q$py-exceptions-m4-e4$q$, $q$fl = field_log.drop_duplicates()
achado = None
for log_id, v in zip(fl['log_id'], fl['kg']):
    try:
        float(v.replace(',', '.'))
    except (ValueError, AttributeError):
        achado = {'log_id': log_id, 'kg': v}
        break
resultado = pd.DataFrame([achado])

Parar no primeiro erro é útil para depurar: o log_id aponta a linha exata do problema. O mesmo padrão, sem o break, serve para listar todos os problemas.$q$),
  ($q$py-exceptions-m4-e5$q$, $q$import json
linhas = [
    '{"zona": "Bosque Norte", "kg": 4.5}',
    '{"zona": "Vale Sombrio", "kg": }',
    '{"zona": "Vale Sombrio", "kg": 7.2}',
    'sem json',
    '{"zona": "Bosque Norte", "kg": 3.5}',
]
totais = {}
for texto in linhas:
    try:
        r = json.loads(texto)
    except json.JSONDecodeError:
        continue
    else:
        totais[r['zona']] = totais.get(r['zona'], 0) + r['kg']
resultado = pd.DataFrame({'zona': list(totais), 'kg_total': list(totais.values())})

Tratar a falha por linha permite aproveitar o que é válido em vez de perder o lote inteiro. Nesse exemplo, duas das cinco linhas são descartadas (uma boa prática seria contá-las e registrar quais foram).$q$),
  ($q$py-exceptions-m4-e6$q$, $q$Com o try dentro do laço, a exceção termina apenas a volta atual, e o resto do lote segue. Em volta do laço, uma única falha jogaria fora todo o restante. A última opção só faz sentido quando qualquer defeito invalida o lote inteiro, o que não é o caso aqui.$q$),
  ($q$py-exceptions-m5-e1$q$, $q$cont = orders.groupby(['client', 'status']).size().unstack(fill_value=0)
linhas = []
for cliente in cont.index:
    try:
        razao = int(cont.loc[cliente, 'entregue']) / int(cont.loc[cliente, 'cancelado'])
        status = 'ok'
    except ZeroDivisionError:
        status = 'sem cancelamento'
    linhas.append({'client': cliente, 'status': status})
resultado = pd.DataFrame(linhas)

numpy e Python tratam a divisão por zero de formas diferentes. Com numpy, o resultado é inf ou nan, sem exceção, e o except nunca é acionado. Com int() (ou float()) a conta volta a ser do Python, que levanta ZeroDivisionError.$q$),
  ($q$py-exceptions-m5-e2$q$, $q$fl = field_log.drop_duplicates()

def para_kg(v):
    try:
        return float(v.strip().replace(',', '.'))
    except (ValueError, AttributeError):
        return None

pesos = [para_kg(v) for v in fl['kg']]
validos = [p for p in pesos if p is not None]
resultado = pd.DataFrame({'media_kg': [round(sum(validos) / len(validos), 2)], 'validos': [len(validos)]})

Substituir o erro por 0 troca "não sei" por "pesou nada", e a média cai (6,94 em vez de 7,75). None preserva a ideia de ausência e permite excluí-la explicitamente do cálculo.$q$),
  ($q$py-exceptions-m5-e3$q$, $q$O nome depois de "as" só existe dentro do bloco except. Para usar a mensagem depois, guarde-a numa variável que sobreviva (msg = str(e)). O tipo da exceção, o finally e o print não têm nada a ver com isso.$q$),
  ($q$py-exceptions-m5-e4$q$, $q$codigos = ['007', 12, None, '105']
linhas = []
for c in codigos:
    try:
        tamanho = len(c)
    except TypeError:
        tamanho = None
    linhas.append({'item': str(c), 'tamanho': tamanho})
resultado = pd.DataFrame(linhas)

ValueError é para o valor errado de um tipo certo (float("x")); TypeError é para o tipo errado (len(12)). Escolher a exceção errada deixa o erro passar: o except ValueError não teria capturado nenhum dos dois casos.$q$),
  ($q$py-exceptions-m5-e5$q$, $q$entradas = [('4,5', 2), ('x', 1), ('7', 0), (None, 3), ('6', 3), ('9', 'a')]
cont = {}
for t, d in entradas:
    try:
        float(t.replace(',', '.')) / d
        tipo = 'sucesso'
    except Exception as e:
        tipo = type(e).__name__
    cont[tipo] = cont.get(tipo, 0) + 1
resultado = pd.DataFrame({'tipo': list(cont), 'ocorrencias': list(cont.values())}).sort_values('tipo')

Cada entrada falha de um jeito: "x" (ValueError), 7/0 (ZeroDivisionError), None (AttributeError no replace) e "9"/"a" (TypeError na divisão). Contar por tipo é uma forma de descobrir quais problemas o lote realmente tem antes de decidir como tratá-los.$q$),
  ($q$py-exceptions-m5-e6$q$, $q$Os valores [4, 0, 3, 0, 6] levantam ZeroDivisionError nas duas posições com 0, e cada uma registra "erro": são 2 mensagens. Não há texto na lista, então o TypeError não ocorre.$q$),
  ($q$py-apply-m1-e1$q$, $q$def para_kg(texto):
    try:
        return float(texto.strip().replace(',', '.'))
    except (AttributeError, ValueError):
        return None

field_log['kg_num'] = field_log['kg'].apply(para_kg)
resultado = field_log[['log_id', 'kg_num']]

Series.apply chama a função para cada valor, como um laço escondido. A vírgula precisa virar ponto antes do float, e o None (sem .strip) e o "n/d" (sem número) caem no except e viram nulo.$q$),
  ($q$py-apply-m1-e2$q$, $q$cat = dict(zip(species['species_id'], species['category']))
harvests['categoria'] = harvests['species_id'].map(cat).fillna('Fora do catálogo')
resultado = harvests.groupby('categoria').size().reset_index(name='colheitas')

O map com dicionário troca cada chave pelo valor correspondente e devolve NaN quando a chave não existe. O fillna transforma esse buraco num rótulo explícito, e as 3 colheitas da espécie 13 deixam de sumir da contagem.$q$),
  ($q$py-apply-m1-e3$q$, $q$def taxa(linha):
    if linha['zone'] == 'Pântano Antigo':
        return linha['value'] * 0.10
    if linha['kg'] > 10:
        return linha['value'] * 0.05
    return 0.0

harvests['taxa'] = harvests.apply(taxa, axis=1).round(2)
resultado = harvests[['harvest_id', 'taxa']]

Com axis=1 a função recebe uma linha por vez e pode combinar várias colunas. A ordem dos testes é a regra de negócio: uma colheita pesada no Pântano paga 10%, não 5%.$q$),
  ($q$py-apply-m1-e4$q$, $q$O padrão do DataFrame.apply é axis=0: a função recebe uma coluna inteira por vez. Dentro dela, linha["value"] procura o rótulo de LINHA "value" e levanta KeyError. Com axis=1 a função recebe cada linha e o acesso por nome de coluna funciona.$q$),
  ($q$py-apply-m1-e5$q$, $q$dias = (orders['delivered_on'] - orders['ordered_on']).dt.days

def prazo(d):
    if pd.isna(d):
        return 'sem entrega'
    if d <= 7:
        return 'rápido'
    if d <= 12:
        return 'normal'
    return 'atrasado'

orders['classe'] = dias.apply(prazo)
resultado = orders.groupby('classe').size().reset_index(name='pedidos')

NaN comparado com qualquer número dá False. Sem o teste de nulo no início, os 10 pedidos não entregues seriam contados como "atrasado", inflando o problema de prazo.$q$),
  ($q$py-apply-m1-e6$q$, $q$A função converte corretamente vírgulas e espaços. Ficam nulos apenas os 3 "n/d" (ValueError) e os 2 None (AttributeError no .strip), total 5. Contar quantos valores viraram nulo depois de uma conversão é a checagem básica para saber quanto dado se perdeu.$q$),
  ($q$py-apply-m2-e1$q$, $q$harvests['premium'] = np.where(harvests['value'] >= 600, 1, 0)
r = harvests.groupby('zone').agg(colheitas=('harvest_id', 'count'), premium=('premium', 'sum'))
r['pct_premium'] = (100 * r['premium'] / r['colheitas']).round(2)
resultado = r

O np.where cria o marcador para as 140 linhas de uma vez, sem função por linha. Somar um marcador 0/1 conta os casos; dividir pela contagem do mesmo grupo dá a proporção dentro da zona.$q$),
  ($q$py-apply-m2-e2$q$, $q$taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06}
cat = dict(zip(species['species_id'], species['category']))
taxa = harvests['species_id'].map(cat).map(taxas).fillna(0.08)
harvests['comissao'] = harvests['value'] * taxa
resultado = harvests.groupby('collector_id', as_index=False)['comissao'].sum().round(2)

Um map com dicionário é uma consulta vetorizada: resolve a coluna inteira sem laço. A espécie 13 vira NaN no primeiro map; sem o fillna, a comissão dela seria NaN e o sum a ignoraria.$q$),
  ($q$py-apply-m2-e3$q$, $q$inicial = collectors['name'].str[0]
sobrenome = collectors['name'].str.split().str[-1].str.upper()
collectors['cracha'] = inicial + '. ' + sobrenome
resultado = collectors[['collector_id', 'cracha']]

O acessor .str é a forma vetorizada dos métodos de texto: cada chamada vale para a coluna toda e devolve outra Series. Somar Series de texto com + concatena linha a linha.$q$),
  ($q$py-apply-m2-e4$q$, $q$harvests['bonus'] = (harvests['value'] * 0.05).clip(upper=40)
resultado = harvests.groupby('collector_id', as_index=False)['bonus'].sum().round(2)

O clip é um teto vetorizado: equivale a min(x, 40) em cada linha, sem função própria. A ordem importa: o limite é por colheita, então ele vem antes do groupby.$q$),
  ($q$py-apply-m2-e5$q$, $q$e = orders[orders['status'] == 'entregue'].copy()
e['atrasado'] = np.where((e['delivered_on'] - e['ordered_on']).dt.days > 10, 1, 0)
r = e.groupby('client').agg(entregues=('order_id', 'count'), atrasados=('atrasado', 'sum'))
r['pct_atraso'] = (100 * r['atrasados'] / r['entregues']).round(2)
resultado = r

Filtrar antes garante o denominador certo: um pedido cancelado não é um pedido entregue no prazo. O .copy() deixa claro que e é uma tabela nova, e a coluna criada não esbarra em orders.$q$),
  ($q$py-apply-m2-e6$q$, $q$np.where(condição, se_verdadeiro, se_falso) avalia a coluna inteira: amount >= 500 recebe 0 e o resto 35. O if/else de Python precisa de UM booleano e levanta "truth value of a Series is ambiguous"; o map com {500: 0} só reconhece o valor exato 500; a segunda opção inverte os valores.$q$),
  ($q$py-apply-m3-e1$q$, $q$por_id = species.set_index('species_id')['category']
harvests['categoria'] = harvests['species_id'].map(por_id)
resultado = harvests.groupby('categoria', as_index=False)['value'].sum().round(2)
resultado.columns = ['categoria', 'valor']

Series.map(outra_series) usa o índice da outra Series como chave. Com set_index('species_id') a chave passa a ser o id da espécie; antes, cada colheita recebia a categoria da espécie seguinte, sem nenhum erro aparente.$q$),
  ($q$py-apply-m3-e2$q$, $q$harvests['destaque'] = np.where((harvests['kg'] > 10) & (harvests['zone'] == 'Bosque Norte'), 1, 0)
resultado = harvests.groupby('collector_id', as_index=False)['destaque'].sum()

O & é um operador bit a bit e é avaliado antes das comparações. Os parênteses fazem cada comparação virar uma Series booleana antes de combiná-las. Somar o marcador mantém os coletores com 0 destaques.$q$),
  ($q$py-apply-m3-e3$q$, $q$def faixa(valor):
    if valor >= 800:
        return 'alto'
    if valor >= 300:
        return 'médio'
    return 'baixo'

harvests['faixa'] = harvests['value'].apply(faixa)
resultado = harvests.groupby('faixa').size().reset_index(name='colheitas')

Funções com if são escalares: decidem sobre um valor. O .apply leva a função a cada elemento. Para regras simples como esta, np.select faria o mesmo de forma vetorizada.$q$),
  ($q$py-apply-m3-e4$q$, $q$ids = dict(zip(collectors['name'], collectors['collector_id']))
nomes = field_log['collector'].str.strip().str.title()
field_log['collector_id'] = nomes.map(ids)
resultado = field_log.groupby('collector_id').size().reset_index(name='registros')

O map com dicionário exige igualdade exata da chave. Normalizar o texto antes (strip para espaços, title para a caixa) faz os 53 registros encontrarem seu coletor.$q$),
  ($q$py-apply-m3-e5$q$, $q$def nivel(kg):
    if kg < 4:
        return 'leve'
    elif kg < 10:
        return 'médio'
    return 'pesado'

harvests['nivel'] = harvests['kg'].apply(nivel)
resultado = harvests.groupby('nivel').size().reset_index(name='colheitas')

Toda função usada no apply deve ter um retorno para qualquer entrada. O None silencioso não gera erro: as colheitas pesadas simplesmente desapareceram do relatório.$q$),
  ($q$py-apply-m3-e6$q$, $q$int(7.9) devolve 7: a função trunca, não arredonda. Cada colheita perde a parte decimal inteira, em média meio quilo, o que dá cerca de 70 kg a menos que o peso real nas 140 linhas. round(0) vai para o inteiro mais próximo, ora para cima, ora para baixo, e os erros se compensam.$q$),
  ($q$py-apply-m4-e1$q$, $q$O map com uma Series indexada pelo id (ou o merge) faz a consulta da coluna inteira de uma vez e devolve NaN para a espécie fora do catálogo. O laço e o apply filtram species 140 vezes; o apply ainda quebra com IndexError na espécie 13 (iloc[0] de uma seleção vazia). Doze np.where são frágeis: cada espécie nova exige mudar o código.$q$),
  ($q$py-apply-m4-e2$q$, $q$harvests['liquido'] = np.where(harvests['zone'] == 'Pântano Antigo', harvests['value'] * 0.9, harvests['value'])
resultado = harvests.groupby('zone', as_index=False).agg(valor_liquido=('liquido', 'sum')).round(2)

O np.where aceita arrays nos dois ramos: para cada linha, pega o valor com desconto ou o valor cheio. O apply com axis=1 monta uma Series por linha e chama Python 140 vezes para chegar aos mesmos números.$q$),
  ($q$py-apply-m4-e3$q$, $q$O np.select percorre as condições na ordem da lista e, para cada linha, usa a escolha da PRIMEIRA condição verdadeira. 1500 >= 300 já é verdadeiro, então a linha vira "médio" e nenhuma colheita chega a "alto". As condições devem ir da mais restritiva para a menos restritiva.$q$),
  ($q$py-apply-m4-e4$q$, $q$fl = field_log.drop_duplicates().copy()
fl['kg_num'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['quality'] = fl['quality'].fillna('sem nota')
resultado = fl.groupby('quality', as_index=False).agg(kg_total=('kg_num', 'sum')).round(2)

O acessor .str é vetorizado e seguro com nulos; a lambda com .strip() precisa de try/except para não quebrar. O to_numeric com coerce faz em uma linha o que a função para_kg fazia com apply.$q$),
  ($q$py-apply-m4-e5$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')
m['em_casa'] = m['zone'] == m['home_zone']
resultado = m.groupby('guild', as_index=False).agg(pct_em_casa=('em_casa', 'mean'))
resultado['pct_em_casa'] = (100 * resultado['pct_em_casa']).round(2)

map é ótimo para trazer UMA coluna por chave; para várias, o merge evita montar um dicionário por coluna. A média de um booleano já é a proporção, sem precisar contar e dividir.$q$),
  ($q$py-apply-m4-e6$q$, $q$Os dois resultados são idênticos, inclusive com NaN (que se propaga nas duas). A diferença é como a conta é feita: o apply chama a lambda uma vez por linha, em Python; a multiplicação vetorizada é executada pelo NumPy sobre o array inteiro, muito mais rápida em tabelas grandes. Nenhuma das duas altera harvests sem atribuição.$q$),
  ($q$py-apply-m5-e1$q$, $q$taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06, 'Fora do catálogo': 0.08}
harvests['categoria'] = harvests['species_id'].map(species.set_index('species_id')['category']).fillna('Fora do catálogo')
harvests['comissao'] = harvests['value'] * harvests['categoria'].map(taxas)
resultado = harvests.groupby('categoria', as_index=False).agg(valor=('value', 'sum'), comissao=('comissao', 'sum')).round(2)

Rotular a espécie ausente antes do segundo map faz a taxa padrão sair do próprio dicionário, sem caso especial no código. A Series indexada pelo id garante que cada colheita receba a categoria certa.$q$),
  ($q$py-apply-m5-e2$q$, $q$condicoes = [harvests['kg'] < 4, harvests['kg'] < 10]
escolhas = ['leve', 'médio']
harvests['faixa'] = np.select(condicoes, escolhas, default='pesado')
resultado = harvests.groupby(['zone', 'faixa']).size().reset_index(name='colheitas')

Como o np.select usa a primeira condição verdadeira, kg < 10 só é testado para quem já não é leve, sem precisar escrever 4 <= kg < 10. O default cobre o restante e garante que nenhuma linha fique sem faixa.$q$),
  ($q$py-apply-m5-e3$q$, $q$casa = dict(zip(collectors['collector_id'], collectors['home_zone']))
nome = dict(zip(collectors['collector_id'], collectors['name']))
harvests['home_zone'] = harvests['collector_id'].map(casa)
harvests['bonus'] = np.where(harvests['zone'] != harvests['home_zone'], 0.05, 0.03) * harvests['value']
harvests['nome'] = harvests['collector_id'].map(nome)
resultado = harvests.groupby('nome', as_index=False)['bonus'].sum().round(2)

O np.where devolve um array de taxas que multiplica a coluna value elemento a elemento. Comparar duas colunas (zone != home_zone) também é vetorizado.$q$),
  ($q$py-apply-m5-e4$q$, $q$c = collectors[collectors['collector_id'].isin(harvests['collector_id'])].copy()
c['rotulo'] = c['name'].str.upper() + ' (' + c['guild'].str.upper() + ')'
resultado = c[['collector_id', 'rotulo']]

Concatenar Series de texto com + é vetorizado, como a soma de números. O isin remove o coletor 10, que nunca colheu.$q$),
  ($q$py-apply-m5-e5$q$, $q$Ordenando o resultado da etapa 3 pelo bônus em ordem decrescente, Iris Bétula aparece no topo. Rodar a solução e ordenar o resultado é a forma segura de responder: o coletor que mais colhe em valor não é necessariamente o de maior bônus, porque a taxa depende de onde ele colheu.$q$),
  ($q$py-apply-m5-e6$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')
m['bonus'] = np.where(m['zone'] != m['home_zone'], 0.05, 0.03) * m['value']
r = m.groupby('guild').agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum'), bonus=('bonus', 'sum'))
r['pct_bonus'] = 100 * r['bonus'] / r['valor']
resultado = r.round(2)

A razão é calculada sobre os totais do grupo (soma do bônus / soma do valor), o que pondera cada colheita pelo seu valor. Arredondar só no fim evita acumular erro de arredondamento no percentual.$q$),
  ($q$py-reshape-m1-e1$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
resultado = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0)

A pivot_table leva a tabela do formato longo para o largo: cada valor distinto de mes vira uma coluna. O aggfunc='sum' é obrigatório aqui, porque o padrão da pivot_table é a média.$q$),
  ($q$py-reshape-m1-e2$q$, $q$m = sales.merge(products[['product_id', 'category']], on='product_id')
resultado = m.pivot_table(index='category', columns='store_id', values='quantity', aggfunc='sum', fill_value=0)

O merge traz a categoria para cada venda; a pivot_table soma as unidades por categoria e loja e o fill_value=0 marca as combinações sem venda.$q$),
  ($q$py-reshape-m1-e3$q$, $q$resultado = orders.pivot_table(index='client', columns='status', values='amount', aggfunc='sum', fill_value=0).round(2)

Os valores distintos de status viram as colunas. Sem fill_value=0, um cliente sem pedido cancelado ficaria com NaN nessa coluna em vez de 0.$q$),
  ($q$py-reshape-m1-e4$q$, $q$sales['mes'] = sales['sale_date'].dt.month
resultado = sales.pivot_table(index='store_id', columns='mes', values='sale_id', aggfunc='count', fill_value=0)

O count conta quantos sale_id existem em cada célula, ou seja, quantas vendas. Um id não é uma medida: somar ou tirar média dele não tem significado.$q$),
  ($q$py-reshape-m1-e5$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
resultado = m.pivot_table(index='category', columns='zone', values='kg', aggfunc='sum', margins=True, margins_name='Total').round(2)

O margins aplica a mesma agregação (soma) nas linhas e nas colunas inteiras, criando a coluna Total e a linha Total. O margins_name troca o rótulo padrão "All".$q$),
  ($q$py-reshape-m1-e6$q$, $q$resultado = harvests.pivot_table(index='collector_id', columns='zone', values='kg', aggfunc='max', fill_value=0).reset_index()

O aggfunc define o que a célula significa: com "max" ela mostra a melhor colheita de cada coletor em cada zona. Somar (o que muita gente faz por reflexo) responderia a outra pergunta.$q$),
  ($q$py-reshape-m2-e1$q$, $q$m = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data')
resultado = m.dropna(subset=['data'])

O melt empilha as três colunas de data: o nome da coluna de origem vai para evento e o valor para data. Pedidos não enviados ou não entregues geram linhas com data NaT, que o dropna remove.$q$),
  ($q$py-reshape-m2-e2$q$, $q$largo = harvests.groupby('collector_id', as_index=False).agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))
resultado = largo.melt(id_vars='collector_id', var_name='metrica', value_name='valor')

O collector_id fica como identificador e as duas métricas viram linhas, com o nome da coluna em metrica. Sem id_vars, o próprio collector_id seria empilhado como se fosse uma métrica.$q$),
  ($q$py-reshape-m2-e3$q$, $q$largo = orders.groupby('client', as_index=False).agg(pedido_min=('amount', 'min'), pedido_medio=('amount', 'mean'), pedido_max=('amount', 'max')).round(2)
resultado = largo.melt(id_vars='client', var_name='estatistica', value_name='valor')

Cada cliente vira três linhas, uma por estatística. O nome da coluna de origem (pedido_min, pedido_medio, pedido_max) vai para estatistica.$q$),
  ($q$py-reshape-m2-e4$q$, $q$log = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data').dropna(subset=['data'])
log['mes'] = log['data'].dt.strftime('%Y-%m')
resultado = log.groupby(['evento', 'mes']).size().reset_index(name='eventos')

No formato longo, todas as datas estão numa coluna só, então um único strftime e um único groupby contam os três tipos de evento de uma vez.$q$),
  ($q$py-reshape-m2-e5$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
largo = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum').reset_index()
longo = largo.melt(id_vars='zone', var_name='mes', value_name='valor')
longo['valor'] = longo['valor'].round(2)
resultado = longo[longo['valor'] < 1000][['zone', 'mes', 'valor']]

O melt desfaz a pivot_table: cada célula da matriz vira uma linha (zone, mes, valor). No formato longo, filtrar células é uma máscara comum.$q$),
  ($q$py-reshape-m2-e6$q$, $q$a = harvests_2025.groupby('zone')['kg'].sum()
b = harvests.groupby('zone')['kg'].sum()
larga = pd.DataFrame({'kg_2025': a, 'kg_2026': b}).reset_index()
longa = larga.melt(id_vars='zone', var_name='ano', value_name='kg')
longa['ano'] = longa['ano'].str.replace('kg_', '')
resultado = longa.round(2)

O melt transforma os nomes das colunas em dados (a coluna ano), mas o texto vem do nome original e precisa de limpeza. O formato longo permite filtrar ou agrupar por ano sem tocar no código das colunas.$q$),
  ($q$py-reshape-m3-e1$q$, $q$resultado = pd.crosstab(orders['client'], orders['status'])

O crosstab conta quantas vezes cada par (client, status) aparece. Combinações sem pedido já saem com 0, sem precisar de fill_value.$q$),
  ($q$py-reshape-m3-e2$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')
resultado = pd.crosstab(m['zone'], m['guild'], normalize='index') * 100

Com normalize='index', cada contagem é dividida pelo total da sua linha (a zona), então cada linha soma 1, ou 100 depois da multiplicação.$q$),
  ($q$py-reshape-m3-e3$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
resultado = pd.crosstab(m['zone'], m['category'])

O merge traz a categoria para cada colheita e o crosstab conta as colheitas de cada par zona e categoria.$q$),
  ($q$py-reshape-m3-e4$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')
resultado = pd.crosstab(m['guild'], m['zone'], margins=True, margins_name='Total')

O margins acrescenta a coluna Total (colheitas de cada guilda) e a linha Total (colheitas de cada zona), com o total geral no canto.$q$),
  ($q$py-reshape-m3-e5$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
resultado = (pd.crosstab(m['zone'], m['category'], values=m['value'], aggfunc='sum', normalize='all') * 100).round(2)

Com normalize='all', o denominador é a soma de todas as células, então a tabela inteira soma 100. Com 'index' cada linha somaria 100, o que responde a outra pergunta.$q$),
  ($q$py-reshape-m3-e6$q$, $q$m = harvests.merge(species, on='species_id')
resultado = pd.crosstab(m['zone'], m['category'], values=m['kg'], aggfunc='mean').fillna(0).round(2).reset_index()

Com values e aggfunc, crosstab funciona como um pivot_table: a célula mostra o kg médio por colheita da categoria na zona. Trocar para "sum" mostraria o peso total, que depende de quantas colheitas houve.$q$),
  ($q$py-reshape-m4-e1$q$, $q$m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(products[['product_id', 'category']], on='product_id')
resultado = m.pivot_table(index='tier', columns='category', values='total', aggfunc='sum', fill_value=0).round(2)

Os dois merges colocam o tier e a categoria em cada venda; a pivot_table soma o faturamento de cada cruzamento.$q$),
  ($q$py-reshape-m4-e2$q$, $q$r = returns.copy()
r['reason'] = r['reason'].fillna('não informado')
m = r.merge(sales[['sale_id', 'store_id']], on='sale_id').merge(stores[['store_id', 'region']], on='store_id')
resultado = pd.crosstab(m['region'], m['reason'])

O crosstab ignora valores nulos, então sem o fillna as devoluções sem motivo sumiriam da matriz. Preenchidas, elas ganham a coluna "não informado".$q$),
  ($q$py-reshape-m4-e3$q$, $q$s = sales.copy()
s['trimestre'] = s['sale_date'].dt.quarter
p = s.pivot_table(index='seller_id', columns='trimestre', values='total', aggfunc='sum', fill_value=0)
p['crescimento_pct'] = ((p[2] / p[1] - 1) * 100).round(2)
resultado = p

No formato largo, comparar períodos é uma conta entre colunas da mesma linha. O trimestre 2 vai no numerador porque o crescimento parte do trimestre 1.$q$),
  ($q$py-reshape-m4-e4$q$, $q$metas = pd.DataFrame({
    'zone': ['Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio'],
    '2026-01': [4000, 1500, 3000, 2000],
    '2026-02': [3500, 4000, 5000, 1000],
    '2026-03': [4500, 2000, 4000, 2000],
    '2026-04': [2500, 1500, 1500, 1000],
    '2026-05': [3000, 3000, 2000, 2000],
    '2026-06': [2000, 4000, 2000, 3000],
})
longo = metas.melt(id_vars='zone', var_name='mes', value_name='meta')
h = harvests.copy()
h['mes'] = h['harvest_date'].dt.strftime('%Y-%m')
real = h.groupby(['zone', 'mes'], as_index=False)['value'].sum()
m = real.merge(longo, on=['zone', 'mes'])
m['valor'] = m['value'].round(2)
resultado = m[m['valor'] >= m['meta']][['zone', 'mes', 'valor', 'meta']]

Os nomes das colunas de meta já estão no formato "AAAA-MM", então depois do melt eles casam com o mês calculado por strftime. O merge por zone e mes alinha cada meta ao seu valor real.$q$),
  ($q$py-reshape-m4-e5$q$, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')
p = m.pivot_table(index='zone', columns='category', values=['value', 'kg'], aggfunc='sum')
resultado = (p['value'] / p['kg']).round(2)

As duas matrizes têm o mesmo formato, então a divisão é feita célula a célula. Dividir as somas pondera cada colheita pelo seu peso; a média de value/kg linha a linha daria o mesmo peso a uma colheita de 0,5 kg e a uma de 12 kg.$q$),
  ($q$py-reshape-m4-e6$q$, $q$m = sales.merge(products[['product_id', 'category']], on='product_id')
p = m.pivot_table(index='store_id', columns='category', values='quantity', aggfunc='sum', fill_value=0)
resultado = p.idxmax(axis=1).rename('lider').reset_index()

idxmax(axis=1) percorre as colunas de cada linha e devolve o nome da maior, resumindo uma matriz em uma decisão. Com axis=0 (o padrão) ele devolveria a loja líder de cada categoria, que é a pergunta oposta.$q$),
  ($q$py-reshape-m5-e1$q$, $q$m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')
resultado = m.pivot_table(index='region', columns='category', values='quantity', aggfunc='sum', fill_value=0)

Sem aggfunc, a pivot_table tira a média, então cada célula mostra a quantidade média por venda. Declarar aggfunc='sum' sempre evita essa armadilha silenciosa.$q$),
  ($q$py-reshape-m5-e2$q$, $q$h = harvests.copy()
h['mes'] = h['harvest_date'].dt.month
p = h.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum', fill_value=0)
resultado = p.mean(axis=1).round(2).rename('kg_medio_mensal').reset_index()

O mean ignora NaN, então um mês sem colheita sairia do denominador e a média subiria. Com fill_value=0 o mês vazio conta como zero, que é o que a pergunta pede.$q$),
  ($q$py-reshape-m5-e3$q$, $q$m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')
resultado = (pd.crosstab(m['zone'], m['guild'], normalize='columns') * 100).round(2)

A direção do normalize é a direção do denominador. "De todas as colheitas de cada guilda" põe a guilda no denominador, e as guildas estão nas colunas.$q$),
  ($q$py-reshape-m5-e4$q$, $q$h = harvests.copy()
h['mes'] = h['harvest_date'].dt.month
resultado = h.pivot_table(index='zone', columns='mes', values='collector_id', aggfunc='nunique', fill_value=0)

O nunique conta pessoas diferentes em cada célula, enquanto o crosstab conta registros. Quando a pergunta é sobre "quantos diferentes", a agregação precisa ser distinta.$q$),
  ($q$py-reshape-m5-e5$q$, $q$c = customers.copy()
c['city'] = c['city'].fillna('sem cidade')
resultado = pd.crosstab(c['city'], c['tier'])

O crosstab, como o groupby, ignora chaves nulas. Com a cidade preenchida, os clientes sem cidade ganham a própria linha e a matriz volta a somar o cadastro inteiro.$q$),
  ($q$py-reshape-m5-e6$q$, $q$As margens recalculam a função sobre os dados originais: a média geral pesa cada colheita igualmente, enquanto a média das médias das linhas daria o mesmo peso a zonas com números de colheitas diferentes. Por isso as duas contas raramente coincidem.$q$),
  ($q$py-reshape-m6-e1$q$, $q$todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo='2026')], ignore_index=True)
p = todas.pivot_table(index='zone', columns='periodo', values='value', aggfunc='sum')
p['dif'] = p['2026'] - p['2025']
resultado = p.round(2).reset_index()

Marcar o período antes de empilhar permite que o pivot_table crie uma coluna por período, e a diferença vira uma conta entre colunas. É mais simples do que comparar dois groupby separados.$q$),
  ($q$py-reshape-m6-e2$q$, $q$m = harvests.merge(species, on='species_id')
p = m.pivot_table(index='zone', columns='category', values='value', aggfunc='sum', fill_value=0)
resultado = p.idxmax(axis=1).rename('lider').reset_index()

Fungo lidera na Clareira Dourada e Resina nas demais zonas. Passar de uma matriz de números para um rótulo por linha é o passo que transforma o gráfico em decisão.$q$),
  ($q$py-reshape-m6-e3$q$, $q$p = harvests.pivot_table(index='zone', values=['kg', 'value'], aggfunc=['sum', 'mean'])
p.columns = ['_'.join(c) for c in p.columns]
resultado = p.round(2).reset_index()

Colunas em dois níveis atrapalham a seleção e a exportação; achatá-las com um join das tuplas deixa nomes como sum_kg. É um passo comum antes de salvar ou juntar uma tabela dinâmica.$q$),
  ($q$py-reshape-m6-e4$q$, $q$pivot exige que (linha, coluna) identifique uma única linha da tabela; com repetições ele não decide qual valor usar e falha. pivot_table agrega os repetidos, e por isso é a ferramenta usual para dados de transações.$q$),
  ($q$py-reshape-m6-e5$q$, $q$resultado = harvests.pivot_table(index='zone', columns='collector_id', values='kg', aggfunc='sum', fill_value=0).round(2).reset_index()

Somando os pesos repetidos de cada par, a matriz fica completa. Onde um coletor não colheu em uma zona, fill_value=0 deixa o vazio explícito como zero, e os coletores aparecem como colunas numéricas (1 a 9).$q$),
  ($q$py-reshape-m6-e6$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
p = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0)
resultado = (p.pct_change(axis=1).iloc[:, 1:] * 100).round(2).reset_index()

pct_change(axis=1) compara cada mês com o anterior ao longo das colunas. Com axis=0 (o padrão) ele compararia zona com zona, uma conta sem sentido neste cenário.$q$),
  ($q$py-reshape-m7-e1$q$, $q$Para contas entre colunas, o formato largo é o caminho direto: shipped_on - ordered_on em uma linha de código. Passar ao formato longo e voltar seria trabalho sem ganho.$q$),
  ($q$py-reshape-m7-e2$q$, $q$compras = pd.DataFrame({'cliente': ['A', 'B', 'C'], 'itens': ['musgo;trufa', 'musgo', 'sálvia;resina;trufa']})
compras['item'] = compras['itens'].str.split(';')
longa = compras.explode('item')
resultado = longa.groupby('item', as_index=False).agg(compras=('cliente', 'nunique'))

explode é um tipo de "melt" para células com listas: leva cada item a uma linha, permitindo contar e agrupar. Aqui musgo e trufa aparecem em 2 compras e os demais itens em 1.$q$),
  ($q$py-reshape-m7-e3$q$, $q$m = harvests.merge(species, on='species_id')
t = m.groupby(['category', 'zone'])['value'].sum()
resultado = t.unstack(fill_value=0).round(2).reset_index()

unstack é o caminho do groupby para a matriz: leva o último nível do índice para as colunas. O resultado é o mesmo de um pivot_table de soma, por um caminho diferente.$q$),
  ($q$py-reshape-m7-e4$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
p = harvests.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum', fill_value=0).reset_index()
longa = p.melt(id_vars='species_id', var_name='mes', value_name='kg')
resultado = longa.round(2).nlargest(3, 'kg')

O ciclo pivot -> melt é útil quando a matriz resolve uma parte do trabalho (zeros preenchidos) e o ranking pede o formato longo. Cada célula vira uma linha, e o topo é só uma ordenação.$q$),
  ($q$py-reshape-m7-e5$q$, $q$harvests['mes'] = harvests['harvest_date'].dt.month
matriz = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0).reset_index()
resultado = matriz.melt(id_vars='zone', var_name='mes', value_name='valor').round(2)

melt sem id_vars empilha tudo, inclusive os nomes das zonas como se fossem valores, e perde a identificação das linhas. id_vars diz o que continua como identificador.$q$),
  ($q$py-reshape-m7-e6$q$, $q$Bibliotecas de gráficos que mapeiam colunas para papéis (x, y, cor) preferem o formato longo. O formato largo é melhor para leitura humana em tabela, mas exige conversão antes do gráfico.$q$),
  ($q$py-eda-m1-e1$q$, $q$tabelas = {'harvests': harvests, 'orders': orders, 'collectors': collectors, 'species': species, 'field_log': field_log}
resultado = pd.DataFrame({
    'tabela': list(tabelas),
    'linhas': [t.shape[0] for t in tabelas.values()],
    'colunas': [t.shape[1] for t in tabelas.values()],
})

shape é a primeira coisa a conferir depois de carregar dados: se a tabela tem 140 linhas e você esperava 14.000, algo falhou antes de qualquer análise.$q$),
  ($q$py-eda-m1-e2$q$, $q$d = harvests[['kg', 'value']].describe().loc[['count', 'mean', 'min', 'max']].round(2)
resultado = d.rename_axis('estatistica').reset_index()

describe é o resumo-padrão de colunas numéricas. Olhar min e max logo no início revela valores impossíveis (kg negativo, valores absurdos) antes de qualquer cálculo.$q$),
  ($q$py-eda-m1-e3$q$, $q$vc = orders['status'].value_counts()
resultado = pd.DataFrame({
    'status': vc.index,
    'pedidos': vc.values,
    'pct': (vc / vc.sum() * 100).round(2).values,
})

value_counts é a ferramenta número um para colunas de texto. O percentual dá noção de proporção: 80% entregues é uma operação saudável; 50% seria um alerta.$q$),
  ($q$py-eda-m1-e4$q$, $q$distintos = harvests.nunique()
resultado = distintos[distintos <= 15].rename_axis('coluna').reset_index(name='distintos')

Colunas com poucos valores distintos (collector_id, species_id, zone) são candidatas a categorias, boas para agrupar. Colunas com um valor diferente por linha (harvest_id, e aqui também kg e value, que são medidas contínuas) são identificadores ou medidas.$q$),
  ($q$py-eda-m1-e5$q$, $q$kg: média 7,91 e mediana 7,76 (quase iguais, distribuição equilibrada). value: média 457 e mediana 307, e o máximo (2.804) é muito maior que o 75% (582): cauda longa à direita, com poucas colheitas valiosas puxando a média. O desvio-padrão está em escalas diferentes e não compara formas; 11,6 é o 75% (não a mediana); e o min não diz nada sobre nulos (count de 140 nas duas colunas mostra que não há).$q$),
  ($q$py-eda-m1-e6$q$, $q$resultado = orders.dtypes.astype(str).rename_axis('coluna').reset_index(name='tipo')

Conferir dtypes revela problemas cedo: uma data lida como texto (object) ou um número guardado como texto aparece aqui antes de quebrar uma conta. Aqui as três datas já são datetime64.$q$),
  ($q$py-eda-m2-e1$q$, $q$pct = (orders.isna().mean() * 100).round(2)
pct = pct[pct > 0].sort_values(ascending=False)
resultado = pct.rename_axis('coluna').reset_index(name='pct_nulos')

A média de uma máscara booleana é a fração de True, o jeito mais curto de calcular o percentual de nulos. Colunas com nulos como shipped_on e delivered_on merecem a pergunta seguinte: a falta tem explicação?$q$),
  ($q$py-eda-m2-e2$q$, $q$g = orders.groupby('status')['delivered_on']
resultado = pd.DataFrame({
    'sem_entrega': g.apply(lambda s: s.isna().sum()),
    'com_entrega': g.apply(lambda s: s.notna().sum()),
}).reset_index()

Todos os pedidos entregues têm data de entrega e nenhum dos outros status tem: o nulo é estrutural (a entrega ainda não existe), e não um erro de preenchimento. Tratá-lo como defeito e preencher com uma data inventada seria um engano.$q$),
  ($q$py-eda-m2-e3$q$, $q$resultado = pd.DataFrame({
    'linhas': [len(field_log)],
    'duplicadas_exatas': [int(field_log.duplicated().sum())],
    'ids_distintos': [field_log['log_id'].nunique()],
})

A conferência linhas - duplicadas_exatas = ids_distintos (53 - 5 = 48) mostra que todas as repetições são cópias exatas e que não há dois registros diferentes compartilhando um mesmo log_id.$q$),
  ($q$py-eda-m2-e4$q$, $q$Nulos disfarçados ("n/d", "-", "sem dado") escapam de isna(). Para medir a falta de verdade é preciso padronizá-los antes (na_values na leitura ou pd.to_numeric com errors="coerce"). quality tem mais nulos (7), o que a torna menos preenchida, não mais confiável.$q$),
  ($q$py-eda-m2-e5$q$, $q$orfas = harvests[~harvests['species_id'].isin(species['species_id'])]
resultado = orfas.groupby('species_id').size().reset_index(name='colheitas')

Integridade referencial é parte da exploração: as colheitas da espécie 13 existem em harvests mas não têm preço nem categoria no catálogo. Um merge interno as descartaria sem aviso.$q$),
  ($q$py-eda-m2-e6$q$, $q$fl = field_log.drop_duplicates()
resultado = (fl.notna().mean() * 100).round(2).rename_axis('coluna').reset_index(name='pct_preenchido')

Medir o preenchimento depois da deduplicação evita que linhas repetidas inflem os percentuais. Aqui, quality (cerca de 85% preenchida) é a coluna mais incompleta; as demais ficam acima de 95%.$q$),
  ($q$py-eda-m3-e1$q$, $q$q1, mediana, q3 = harvests['value'].quantile([0.25, 0.5, 0.75]).round(2)
resultado = pd.DataFrame({'q1': [q1], 'mediana': [mediana], 'q3': [q3]})

A mediana (307,50) divide as colheitas ao meio, e metade delas fica entre q1 (167,30) e q3 (582,42). Essa faixa central descreve o "comum" melhor do que a média, que a cauda de colheitas caras puxa para cima.$q$),
  ($q$py-eda-m3-e2$q$, $q$rotulos = ['até 100', '100 a 300', '300 a 600', '600 a 1000', 'acima de 1000']
faixa = pd.cut(harvests['value'], bins=[0, 100, 300, 600, 1000, float('inf')], labels=rotulos)
vc = faixa.value_counts(sort=False)
resultado = pd.DataFrame({'faixa': vc.index.astype(str), 'colheitas': vc.values})

Com 15, 54, 37, 18 e 16 colheitas por faixa, o histograma em texto mostra uma concentração entre 100 e 300 e uma cauda: 16 colheitas passam de 1000. pd.cut usa limites que você define; pd.qcut divide em partes de mesmo tamanho.$q$),
  ($q$py-eda-m3-e3$q$, $q$g = harvests.groupby('zone')['value'].agg(media='mean', mediana='median')
g['razao'] = g['media'] / g['mediana']
resultado = g.round(2).sort_values('razao', ascending=False).reset_index()

O Vale Sombrio tem a maior razão (449,9 / 238 ≈ 1,89): poucas colheitas valiosas elevam a média acima do que uma colheita típica da zona rende. Para comparar zonas por "valor típico", a mediana é mais honesta.$q$),
  ($q$py-eda-m3-e4$q$, $q$quartil = pd.qcut(harvests['kg'], 4, labels=['Q1', 'Q2', 'Q3', 'Q4'])
resultado = harvests.groupby(quartil)['value'].sum().round(2).rename_axis('quartil').reset_index(name='valor_total')

O quarto mais pesado das colheitas concentra cerca de 40% do valor total (25.265 de 63.983), e o mais leve, menos de 10%. Esse tipo de leitura (poucos itens concentram muito valor) é o ponto de partida para análises de concentração.$q$),
  ($q$py-eda-m3-e5$q$, $q$Para "valor típico" numa distribuição assimétrica, a mediana descreve melhor. A média continua útil para outra pergunta (receita total ÷ número de colheitas). O ideal é reportar as duas e explicar a diferença.$q$),
  ($q$py-eda-m3-e6$q$, $q$A média é 180 / 8 = 22,5 e a mediana é (14 + 14) / 2 = 14, diferença de 8,5. Um único valor (86) puxou a média quase 60% acima da mediana: é o sinal clássico de um valor extremo.$q$),
  ($q$py-eda-m4-e1$q$, $q$q1, q3 = harvests['value'].quantile([0.25, 0.75])
iqr = q3 - q1
inferior = q1 - 1.5 * iqr
superior = q3 + 1.5 * iqr
resultado = pd.DataFrame({'inferior': [round(inferior, 2)], 'superior': [round(superior, 2)]})

A cerca inferior fica negativa (-455,37), então nenhuma colheita pode ser outlier por baixo: o valor mínimo da coluna é 15,64. Só a cerca superior (1.205,10) importa nessa coluna.$q$),
  ($q$py-eda-m4-e2$q$, $q$q1, q3 = harvests['value'].quantile([0.25, 0.75])
iqr = q3 - q1
inferior = q1 - 1.5 * iqr
superior = q3 + 1.5 * iqr
out = harvests[(harvests['value'] < inferior) | (harvests['value'] > superior)]
resultado = out[['harvest_id', 'value', 'species_id', 'kg']].sort_values('value', ascending=False)

Onze colheitas passam da cerca superior. Observe que várias são de espécies caras (Trufa-sombria, Resina-âmbar) com bom peso: o valor alto tem explicação (preço x kg), então "outlier" não quer dizer "erro".$q$),
  ($q$py-eda-m4-e3$q$, $q$z = (harvests['value'] - harvests['value'].mean()) / harvests['value'].std()
out = pd.DataFrame({'harvest_id': harvests['harvest_id'], 'z': z.round(2)})
resultado = out[z > 2].sort_values('z', ascending=False)

Seis colheitas passam de z = 2, com a maior em 5,34 (a colheita 140, de Trufa-sombria). O z-score assume uma distribuição aproximadamente simétrica; aqui, com cauda longa, ele marca menos outliers que a regra do IQR (6 contra 11).$q$),
  ($q$py-eda-m4-e4$q$, $q$g = harvests.groupby('zone')['value']
q1 = g.transform(lambda s: s.quantile(0.25))
q3 = g.transform(lambda s: s.quantile(0.75))
superior = q3 + 1.5 * (q3 - q1)
harvests['out'] = harvests['value'] > superior
resultado = harvests.groupby('zone', as_index=False).agg(outliers=('out', 'sum'))

A cerca por grupo é mais justa quando os grupos têm escalas diferentes. Conferir a diferença entre a cerca global (11 outliers) e as cercas por zona é uma boa forma de testar se o conceito de "extremo" depende do contexto.$q$),
  ($q$py-eda-m4-e5$q$, $q$q1, q3 = harvests['value'].quantile([0.25, 0.75])
iqr = q3 - q1
inferior = q1 - 1.5 * iqr
superior = q3 + 1.5 * iqr
sem = harvests[(harvests['value'] >= inferior) & (harvests['value'] <= superior)]['value']
com = harvests['value'].mean()
resultado = pd.DataFrame({
    'media_com': [round(com, 2)],
    'media_sem': [round(sem.mean(), 2)],
    'diferenca_pct': [round((com - sem.mean()) / com * 100, 2)],
})

Tirar 11 das 140 colheitas derruba a média em cerca de 21%. Isso não significa que os outliers devem ser descartados: eles são 8% das linhas e uma parte grande da receita. Reportar a média com e sem ajuda o leitor a ver quanto da "receita média" vem de poucos casos.$q$),
  ($q$py-eda-m4-e6$q$, $q$13,04 x 215 = 2.803,60: o valor é consistente. Um outlier só deve ser corrigido ou removido quando se mostra erro; um outlier legítimo informa onde está o dinheiro. Alterá-lo sem critério (média, fator) inventa dados.$q$),
  ($q$py-eda-m5-e1$q$, $q$resultado = pd.DataFrame({'correlacao': [round(harvests['kg'].corr(harvests['value']), 2)]})

A correlação de 0,48 é positiva e moderada: colheitas mais pesadas tendem a valer mais, mas o preço por kg muda tanto entre espécies que o peso sozinho explica pouco do valor. Se value = kg x preço, a correlação só seria perfeita com um preço único.$q$),
  ($q$py-eda-m5-e2$q$, $q$o = orders[orders['status'] == 'entregue']
prazo = (o['delivered_on'] - o['ordered_on']).dt.days
resultado = pd.DataFrame({'correlacao': [round(o['amount'].corr(prazo), 2)]})

A correlação de 0,18 é fraca: o valor do pedido quase não ajuda a prever o prazo. Em termos de decisão, não há evidência de que pedidos grandes sejam tratados de forma diferente. Uma correlação perto de zero diz que NÃO há relação linear, não que não existe nenhuma relação.$q$),
  ($q$py-eda-m5-e3$q$, $q$m = harvests.merge(collectors, on='collector_id')
resultado = (m.groupby('guild', as_index=False)
    .agg(colheitas=('harvest_id', 'count'), kg_medio=('kg', 'mean'), kg_total=('kg', 'sum'))
    .round(2).sort_values('kg_total', ascending=False))

O kg médio é parecido nas três guildas (cerca de 7,8 a 8,0 kg por colheita): a Raiz lidera o total porque fez mais colheitas, e não porque cada colheita seja melhor. Separar volume de intensidade evita uma conclusão errada sobre desempenho.$q$),
  ($q$py-eda-m5-e4$q$, $q$A correlação descreve associação, e não causa. Coletores antigos podem ter melhores zonas ou espécies, e só então colher mais. O bônus pode não mudar nada. Para testar a hipótese, compare coletores com o mesmo tempo de casa em zonas diferentes, ou conduza um teste.$q$),
  ($q$py-eda-m5-e5$q$, $q$m = harvests.merge(species, on='species_id')
g = m.groupby('zone').agg(valor=('value', 'sum'), kg=('kg', 'sum'))
fungo = m[m['category'] == 'Fungo'].groupby('zone')['kg'].sum()
g['preco_kg'] = g['valor'] / g['kg']
g['pct_fungo'] = fungo / g['kg'] * 100
resultado = g[['preco_kg', 'pct_fungo']].round(2).reset_index()

A Clareira Dourada tem o maior preço por kg (66,31) e também a maior fatia de Fungo (39%), contra 9% a 16% nas outras zonas. A diferença de preço vem da composição (mix) de espécies, e não de a zona valorizar o produto: um bom exemplo de explicação escondida num terceiro fator.$q$),
  ($q$py-eda-m5-e6$q$, $q$m = harvests.merge(species, on='species_id')
resultado = m.groupby('category').apply(
    lambda g: pd.Series({'correlacao': round(g['kg'].corr(g['value']), 2), 'colheitas': len(g)})
).reset_index()

Dentro de cada categoria o preço por kg é parecido, e a correlação sobe: de 0,48 no geral para 0,59 (Fungo) a 0,84 (Resina). A correlação geral era baixa porque misturava espécies com preços diferentes. Olhar por grupo muda a leitura.$q$),
  ($q$py-eda-m6-e1$q$, $q$total_por_coletor = harvests.groupby('collector_id')['value'].sum().sort_values(ascending=False)
resultado = pd.DataFrame({'pct_top3': [round(total_por_coletor.head(3).sum() / total_por_coletor.sum() * 100, 2)]})

Os 3 maiores coletores (de 9) concentram 42,7% do valor: um terço dos coletores gera mais de 40% do valor. Esse é o tipo de número que um gestor entende sem precisar de estatística.$q$),
  ($q$py-eda-m6-e2$q$, $q$m = harvests.groupby(harvests['harvest_date'].dt.strftime('%Y-%m'))['value'].sum().rename_axis('mes').reset_index(name='valor')
media = m['valor'].mean()
m['vs_media_pct'] = ((m['valor'] / media - 1) * 100).round(2)
m['valor'] = m['valor'].round(2)
resultado = m

Abril (3.404,80) fica 68% abaixo da média mensal (10.664), enquanto fevereiro fica 41% acima. Não há uma tendência de crescimento nos dados, e sim uma oscilação grande: com seis pontos, qualquer afirmação de tendência seria apressada.$q$),
  ($q$py-eda-m6-e3$q$, $q$o = orders.copy()
o['mes'] = o['ordered_on'].dt.strftime('%Y-%m')
o['aberto'] = o['status'].isin(['pendente', 'em trânsito'])
resultado = o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), abertos=('aberto', 'sum'))

Todos os 6 pedidos abertos estão em junho: meses antigos sem pendências indicam um funil saudável, e junho tem pendências porque os pedidos ainda estão a caminho. Comparar abertos por mês sem olhar a idade do pedido levaria a uma falsa sensação de piora.$q$),
  ($q$py-eda-m6-e4$q$, $q$Traduzir a pergunta em métrica é metade do trabalho. A Clareira Dourada lidera em preço por kg, enquanto o Bosque Norte lidera em número de colheitas. Responder sem esclarecer escolhe um critério pelo Conselho.$q$),
  ($q$py-eda-m6-e5$q$, $q$sem_catalogo = ~harvests['species_id'].isin(species['species_id'])
total = harvests['value'].sum()
fora = harvests.loc[sem_catalogo, 'value'].sum()
resultado = pd.DataFrame({
    'valor_total': [round(total, 2)],
    'valor_sem_catalogo': [round(fora, 2)],
    'pct_sem_catalogo': [round(fora / total * 100, 2)],
})

São 1.134,45 de 63.983,30, cerca de 1,8% do valor. Em um relatório por categoria, esse percentual precisa aparecer como "outros/sem catálogo" para os totais fecharem, e é pequeno o bastante para não mudar as conclusões, mas grande o bastante para não ser ignorado em silêncio.$q$),
  ($q$py-eda-m6-e6$q$, $q$m = harvests.merge(species, on='species_id')
m['tri'] = np.where(m['harvest_date'].dt.month <= 3, 't1', 't2')
v = m.pivot_table(index='category', columns='tri', values='value', aggfunc='sum', fill_value=0)
resultado = (v / v.sum() * 100).round(2).rename(columns={'t1': 'pct_t1', 't2': 'pct_t2'}).reset_index()

Cada coluna soma 100%: a pergunta é sobre mudança de composição, não de volume. Comparar participações evita confundir "a categoria cresceu" com "o trimestre inteiro foi maior".$q$),
  ($q$py-eda-m7-e1$q$, $q$checagens = {
    'value não positivo': harvests['value'] <= 0,
    'kg acima de 15': harvests['kg'] > 15,
    'id repetido': harvests['harvest_id'].duplicated(),
    'espécie fora do catálogo': ~harvests['species_id'].isin(species['species_id']),
    'data fora de jan-jun/2026': ~harvests['harvest_date'].between('2026-01-01', '2026-06-30'),
}
resultado = pd.DataFrame({'checagem': list(checagens), 'falhas': [int(c.sum()) for c in checagens.values()]})

O placar mostra que só uma regra falha (3 colheitas de espécie fora do catálogo). Um relatório de qualidade vale por ser reexecutável: quando chegar um novo lote, o mesmo código diz em segundos se a qualidade piorou.$q$),
  ($q$py-eda-m7-e2$q$, $q$m = harvests.merge(collectors, on='collector_id')
p = m.groupby('name', as_index=False).agg(
    colheitas=('harvest_id', 'count'), kg_total=('kg', 'sum'), valor_total=('value', 'sum'), zonas=('zone', 'nunique'))
p['pct_valor'] = p['valor_total'] / harvests['value'].sum() * 100
resultado = p.round(2).sort_values('valor_total', ascending=False)

Um perfil assim responde a várias perguntas do Conselho de uma vez: quem lidera, quem diversifica as zonas, quem tem poucas colheitas valiosas. Arredondar só no fim evita erro acumulado.$q$),
  ($q$py-eda-m7-e3$q$, $q$c = harvests.groupby(harvests['harvest_date'].dt.dayofweek).size().rename_axis('dia_semana').reset_index(name='colheitas')
media = c['colheitas'].mean()
c['vs_media_pct'] = ((c['colheitas'] / media - 1) * 100).round(2)
resultado = c

O dia mais forte (terça, 23 colheitas) fica só 15% acima da média e o mais fraco (sábado, 16) fica 20% abaixo. Com 140 colheitas, diferenças dessa ordem são compatíveis com variação do acaso: o dado sugere, mas não prova, um padrão semanal.$q$),
  ($q$py-eda-m7-e4$q$, $q$A diferença de 58% vem de uma amostra pequena (9 colheitas) contra uma grande (62). Sem mais dados ou um teste, a redação correta reconhece o padrão e a incerteza. Afirmar "provado" vai além dos dados; o número de colheitas não mede qualidade.$q$),
  ($q$py-eda-m7-e5$q$, $q$q1, q3 = harvests['kg'].quantile([0.25, 0.75])
iqr = q3 - q1
ok = harvests[harvests['kg'].between(q1 - 1.5 * iqr, q3 + 1.5 * iqr)]
resultado = ok.groupby('zone', as_index=False).agg(colheitas_validas=('harvest_id', 'count'), kg_medio=('kg', 'mean')).round(2)

As cercas de kg são -5,8 e 22,0 e todos os pesos (0,68 a 14,59) cabem dentro: nenhum outlier de peso. Aplicar uma regra de limpeza e descobrir que ela não remove nada também é um resultado, e deve ser registrado no relatório.$q$),
  ($q$py-eda-m7-e6$q$, $q$Com Q1 = 25, Q3 = 31 e IQR = 6, a cerca superior é 40. Só 90 e 95 passam dela: 2 outliers, e nenhum valor fica abaixo de 16. Repare que os dois outliers juntos inflam a média (de 25,9 para 40,7 minutos sem e com eles), mas não mudam a mediana (28).$q$),
  ($q$py-debug-m1-e1$q$, $q$KeyError significa "essa chave/rótulo não existe". Aqui r é uma Series cujo índice são as zonas (Bosque Norte, ...), então r["kg_total"] procura um rótulo que não existe. O nome kg_total só existiria se o código tivesse usado agg(kg_total=("kg", "sum")).$q$),
  ($q$py-debug-m1-e2$q$, $q$resultado = harvests.groupby('zone')['value'].sum().reset_index()

KeyError em coluna quase sempre é erro de grafia ou de maiúsculas. Imprimir df.columns (ou list(df.columns)) é o primeiro reflexo ao ver esse erro.$q$),
  ($q$py-debug-m1-e3$q$, $q$A mensagem final diz o que aconteceu; a linha do seu código mais próxima do fim diz onde. O miolo (frames internos do pandas) raramente ajuda e raramente indica o defeito.$q$),
  ($q$py-debug-m1-e4$q$, $q$total = harvests['kg'].sum()
resultado = f'Total: {total:.2f} kg'

O TypeError diz exatamente o problema: operação "+" entre str e float. A f-string junta texto e número e ainda controla o formato (aqui, 2 casas).$q$),
  ($q$py-debug-m1-e5$q$, $q$sel = harvests[(harvests['kg'] > 10) & (harvests['zone'] == 'Vale Sombrio')]
resultado = sel[['harvest_id', 'kg']]

O Python não sabe reduzir uma Series inteira a um booleano e avisa que o valor de verdade é ambíguo. Trocar and por & e envolver cada condição em parênteses resolve.$q$),
  ($q$py-debug-m1-e6$q$, $q$Esquecer os parênteses é um bug silencioso: o objeto é válido, só que é o método, e não o resultado dele. Ao imprimir aparece algo como <bound method ...>. Ao ver isso, procure uma chamada sem ().$q$),
  ($q$py-debug-m2-e1$q$, $q$harvests.loc[harvests['species_id'] == 13, 'value'] = 0
resultado = pd.DataFrame({'valor_total': [round(harvests['value'].sum(), 2)]})

Duas indexações seguidas (df[mask]["value"] = 0) criam uma cópia no meio do caminho e a atribuição se perde, às vezes com o aviso SettingWithCopy. Com .loc, a seleção e a atribuição acontecem no mesmo objeto.$q$),
  ($q$py-debug-m2-e2$q$, $q$def padroniza(df):
    df = df.copy()
    df['zone'] = df['zone'].str.upper()
    return df

limpo = padroniza(harvests)
resultado = pd.DataFrame({
    'original': [int((harvests['zone'] == 'Vale Sombrio').sum())],
    'limpo': [int((limpo['zone'] == 'VALE SOMBRIO').sum())],
})

Efeito colateral é um clássico: a função "limpa" a tabela que o resto do programa ainda usa. Com copy() no início, o original permanece intacto (22 colheitas) e a versão nova tem as mesmas 22 em maiúsculas.$q$),
  ($q$py-debug-m2-e3$q$, $q$O aviso aponta ambiguidade, e não necessariamente um erro. Se ativos é uma tabela nova, .copy() ao criá-la elimina a dúvida; se a ideia era alterar harvests, a atribuição deve usar .loc nele. Silenciar o aviso esconde o risco de um bug real.$q$),
  ($q$py-debug-m2-e4$q$, $q$top = harvests.sort_values('value', ascending=False).head(3)
resultado = top[['harvest_id', 'value']]

inplace=True altera o objeto e devolve None; encadear um método em None gera o AttributeError. Hoje, a recomendação é evitar inplace e usar atribuição ou encadeamento.$q$),
  ($q$py-debug-m2-e5$q$, $q$fl = field_log.drop_duplicates()
resultado = pd.DataFrame({'linhas': [len(fl)]})

O pandas não altera a tabela quando o método devolve uma versão nova. Sem a atribuição, o drop_duplicates() trabalhou e jogou fora o resultado. O código rodou sem erro e entregou o número errado: o tipo de bug mais perigoso.$q$),
  ($q$py-debug-m2-e6$q$, $q$fl = field_log.drop_duplicates().copy()
fl['zone'] = (fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
              .replace({'B. Norte': 'Bosque Norte'}))
resultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'))

Aplicar .str.strip().str.title() sem atribuir calcula e descarta. Depois de guardar o resultado na coluna, as quatro zonas oficiais aparecem, cada uma com todas as suas grafias somadas.$q$),
  ($q$py-debug-m3-e1$q$, $q$ordenado = harvests.sort_values('value', ascending=False).copy()
ordenado['posicao'] = range(1, len(ordenado) + 1)
resultado = ordenado.head(3)[['harvest_id', 'posicao']]

Uma sequência (range, lista, array) é atribuída pela posição, e não pelo valor. Para um ranking é preciso atribuí-la à tabela ordenada. Alternativa: harvests["value"].rank(ascending=False), que respeita o rótulo.$q$),
  ($q$py-debug-m3-e2$q$, $q$todos = pd.concat([harvests_2025, harvests], ignore_index=True)
resultado = todos.loc[[0], ['harvest_id', 'value']]

Índice repetido é um defeito silencioso do concat. Depois de ignore_index=True cada rótulo é único, o loc devolve uma linha só (a primeira de harvests_2025) e outras operações por rótulo ficam seguras.$q$),
  ($q$py-debug-m3-e3$q$, $q$a = harvests[harvests['zone'] == 'Bosque Norte'].nlargest(5, 'kg')['kg'].reset_index(drop=True)
b = harvests[harvests['zone'] == 'Vale Sombrio'].nlargest(5, 'kg')['kg'].reset_index(drop=True)
resultado = pd.DataFrame({'posicao': range(1, 6), 'diferenca': (a - b).round(2)})

A aritmética entre Series alinha pelo índice: onde o rótulo existe só de um lado, o resultado é NaN. Para comparar por posição, zere os índices (reset_index(drop=True)) ou use os arrays (.values).$q$),
  ($q$py-debug-m3-e4$q$, $q$Com Series, o pandas alinha pelos rótulos: a ordem das linhas não importa, o que importa é o índice. Com uma lista ou um array, a atribuição é posicional e a ordem embaralhada trocaria os valores. Por isso .values (que descarta o índice) deve ser usado com consciência.$q$),
  ($q$py-debug-m3-e5$q$, $q$harvests['media_zona'] = harvests.groupby('zone')['kg'].transform('mean').round(2)
resultado = harvests[['harvest_id', 'media_zona']]

transform devolve uma Series do mesmo tamanho e índice da tabela, que é o que precisa ser atribuído a uma nova coluna. O agg/mean devolve uma Series por grupo, que só serve para consultas por zona.$q$),
  ($q$py-debug-m3-e6$q$, $q$top = harvests.sort_values('value', ascending=False)
resultado = top.iloc[[0]][['harvest_id', 'value']]

loc[0] procura o rótulo 0, que é a colheita 1, de qualquer posição. Para "a primeira da tabela depois de ordenar" use iloc[0] ou head(1). Confundir loc com iloc depois de ordenar ou filtrar é um bug muito comum.$q$),
  ($q$py-debug-m4-e1$q$, $q$contatos = pd.DataFrame({
    'client': ['Alquimista Vesna', 'Botica do Corvo', 'Botica do Corvo', 'Casa Mirtilo', 'Laboratório Faísca', 'Ordem da Névoa', 'Torre de Ébano', 'Torre de Ébano'],
    'responsavel': ['Vesna', 'Corvo', 'Corvo (substituto)', 'Mirtilo', 'Faísca', 'Névoa', 'Ébano', 'Ébano (substituto)'],
})
unicos = contatos.drop_duplicates('client')
m = orders.merge(unicos, on='client')
resultado = pd.DataFrame({'pedidos': [len(m)], 'valor': [round(m['amount'].sum(), 2)]})

O fan-out é o bug de merge mais perigoso porque não gera erro: os pedidos de dois clientes foram duplicados e a soma do valor inflou. Conferir o número de linhas antes e depois (60 e 60) é a defesa básica.$q$),
  ($q$py-debug-m4-e2$q$, $q$fl = field_log.drop_duplicates().copy()
fl['especie'] = fl['species'].str.strip().str.capitalize()
m = fl.merge(species, left_on='especie', right_on='name')
resultado = pd.DataFrame({'casadas': [len(m)], 'total': [len(fl)]})

Depois de padronizar o texto, todos os 48 registros casam. Chaves de texto devem ser normalizadas dos dois lados antes do merge, e a contagem de casadas contra total é o teste.$q$),
  ($q$py-debug-m4-e3$q$, $q$m = harvests.merge(collectors, on='collector_id').merge(species, on='species_id', suffixes=('_coletor', '_especie'))
resultado = m[['harvest_id', 'name_coletor', 'name_especie']].rename(columns={'name_coletor': 'coletor', 'name_especie': 'especie'})

O merge renomeou name para name_x e name_y, e m["name"] deixou de existir. Escolher sufixos com significado (_coletor, _especie) evita confundir as colunas. Outra saída é renomear antes do merge.$q$),
  ($q$py-debug-m4-e4$q$, $q$validate="m:1" faz o merge falhar se a direita tiver chaves repetidas, que é exatamente a causa do fan-out. indicator=True ajuda a auditar (de onde veio cada linha) mas não impede o erro; how e sort não verificam cardinalidade.$q$),
  ($q$py-debug-m4-e5$q$, $q$contatos = pd.DataFrame({
    'client': ['Alquimista Vesna', 'Botica do Corvo', 'Botica do Corvo', 'Casa Mirtilo', 'Laboratório Faísca', 'Ordem da Névoa', 'Torre de Ébano', 'Torre de Ébano'],
    'responsavel': ['Vesna', 'Corvo', 'Corvo (substituto)', 'Mirtilo', 'Faísca', 'Névoa', 'Ébano', 'Ébano (substituto)'],
})
try:
    orders.merge(contatos, on='client', validate='m:1')
    status = 'ok'
except pd.errors.MergeError:
    status = 'chave duplicada'
resultado = pd.DataFrame({'status': [status]})

Transformar um bug silencioso em um erro explícito é a melhor defesa: o pipeline para (ou avisa) em vez de entregar totais inflados. Em produção, o except normalmente registraria a chave repetida e interromperia o fluxo.$q$),
  ($q$py-debug-m4-e6$q$, $q$m = harvests.merge(species, on='species_id', how='left', indicator=True)
resultado = m['_merge'].astype(str).value_counts().rename_axis('origem').reset_index(name='linhas')

A coluna _merge audita o resultado: 137 colheitas casaram (both) e 3 só existem na esquerda (left_only, a espécie 13). Se o merge tivesse sido interno, essas 3 teriam sumido sem deixar rastro.$q$),
  ($q$py-debug-m5-e1$q$, $q$pesos = pd.DataFrame({'kg': ['4.5', '7.2', '3.1']})
pesos['kg'] = pesos['kg'].astype(float)
resultado = pd.DataFrame({'total': [round(pesos['kg'].sum(), 2)]})

A soma de strings concatena. Conferir df.dtypes (object) é o jeito de enxergar que a coluna não é numérica. Converter com astype(float) ou pd.to_numeric(errors="coerce") (quando há lixo) resolve.$q$),
  ($q$py-debug-m5-e2$q$, $q$datas = pd.DataFrame({'data': ['03/06/2026', '15/05/2026', '28/04/2026']})
datas['data'] = pd.to_datetime(datas['data'], format='%d/%m/%Y')
resultado = pd.DataFrame({'ultima': [datas['data'].max()]})

Em texto, "28/04/2026" é maior que "03/06/2026" porque "2" > "0". Só o formato AAAA-MM-DD ordena igual nas duas formas; os demais precisam ser convertidos a data antes de ordenar ou comparar.$q$),
  ($q$py-debug-m5-e3$q$, $q$entregues = (orders['status'] == 'entregue').sum()
resultado = pd.DataFrame({'pct_entregues': [round(entregues / len(orders) * 100, 2)]})

50 // 60 é 0, e 0 x 100 continua 0. A divisão real dá 0,8333 e o percentual correto é 83,33. Um percentual igual a 0 ou 100 exatos em dados reais é sinal para verificar o tipo da divisão.$q$),
  ($q$py-debug-m5-e4$q$, $q$O erro protege você: um inteiro comum não guarda NaN. Preencher com zero inventa dado; converter para texto transforma nulos em "nan" e esconde o problema. Se os nulos precisam ficar, o tipo Int64 (nullable) os mantém como <NA>.$q$),
  ($q$py-debug-m5-e5$q$, $q$m = harvests.merge(species, on='species_id')
iguais = np.isclose(m['kg'] * m['price_kg'], m['value'], atol=0.01).sum()
resultado = pd.DataFrame({'iguais': [int(iguais)], 'total': [len(m)]})

O value foi gravado com 2 casas, enquanto kg x price_kg tem mais casas: == falha em 81 das 137 linhas. Com tolerância de 0,01, as 137 batem. Nunca compare floats com == quando um dos lados passou por arredondamento.$q$),
  ($q$py-debug-m5-e6$q$, $q$s = species.set_index('species_id')
resultado = pd.DataFrame({'nome': [s.loc[3, 'name']]})

loc procura o rótulo exato, inclusive o tipo. Se o índice é inteiro, "3" não o encontra. O mesmo vale para chaves de merge: int num lado e texto no outro quase nunca casam.$q$),
  ($q$py-debug-m6-e1$q$, $q$entregues = orders[orders['status'] == 'entregue']
por_cliente = entregues.groupby('client')['amount'].sum()
resultado = (por_cliente / por_cliente.sum() * 100).round(2).rename_axis('client').reset_index(name='pct')

O denominador precisa vir do mesmo conjunto do numerador. Depois da correção, a soma dos percentuais é 100 (a menos de arredondamento), o que vale como teste de reconciliação de qualquer participação.$q$),
  ($q$py-debug-m6-e2$q$, $q$fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m').fillna('sem data')
resultado = fl.groupby('mes', as_index=False).agg(kg_total=('kg', 'sum'))

O total por mês + "sem data" fecha com o total geral de 333,2. Reconciliar a soma das partes com o total é como se descobre grupos que o groupby descartou em silêncio.$q$),
  ($q$py-debug-m6-e3$q$, $q$A diferença exata de 1.134,45 identifica o culpado: as colheitas da espécie 13 sumiram no merge interno. Corrija com how="left" e uma categoria "sem catálogo", ou reporte o valor excluído separadamente.$q$),
  ($q$py-debug-m6-e4$q$, $q$fl = field_log.drop_duplicates()
resultado = pd.DataFrame({'pct_a': [round((fl['quality'] == 'A').sum() / len(fl) * 100, 2)]})

Com count(), o denominador (41) deixa de fora os 7 registros sem nota e o percentual infla. Com len(), a base é o caderno todo (48). Deixe a base explícita no relatório: "% do total de registros" é diferente de "% dos registros avaliados".$q$),
  ($q$py-debug-m6-e5$q$, $q$correto = round(harvests['kg'].sum())
antigo = harvests['kg'].round(0).sum()
resultado = pd.DataFrame({'kg_total': [correto], 'erro_pct': [round((antigo - correto) / correto * 100, 2)]})

Arredondar cada linha antes de somar acumula erros que não se cancelam por completo. A regra geral: guarde a precisão máxima durante o cálculo e arredonde apenas na apresentação.$q$),
  ($q$py-debug-m6-e6$q$, $q$Se a soma das partes é menor que o total, há linhas fora dos grupos: chave nula descartada pelo groupby ou chave não casada em um merge. dropna=False no groupby mostra o grupo nulo e fecha a conta.$q$),
  ($q$py-debug-m7-e1$q$, $q$fl = field_log.drop_duplicates().copy()
fl['zone'] = (fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
              .replace({'B. Norte': 'Bosque Norte'}))
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl.groupby('zone', as_index=False).agg(kg_total=('kg', 'sum')).round(2)

Com a limpeza completa, aparecem as quatro zonas e os totais refletem todos os pesos válidos. Quando um script tem vários defeitos, corrigir um por vez, conferindo a saída, impede que um conserto mascare outro.$q$),
  ($q$py-debug-m7-e2$q$, $q$entregues = orders[orders['status'] == 'entregue'].copy()
entregues['dias'] = (entregues['delivered_on'] - entregues['ordered_on']).dt.days
entregues['atrasado'] = entregues['dias'] > 12
resultado = (entregues.groupby('client')['atrasado'].mean() * 100).round(2).rename_axis('client').reset_index(name='pct_atrasado')

Dois defeitos em um script: o tipo (Timedelta contra inteiro) e a base do percentual (todos os pedidos do cliente em vez dos entregues). A média da máscara por grupo resolve o segundo de forma natural.$q$),
  ($q$py-debug-m7-e3$q$, $q$Em um left join, chaves que nunca casam deixam a coluna da direita toda nula sem aviso. O diagnóstico é comparar os dtypes e os valores das chaves (strip, maiúsculas, int contra str) e confirmar com indicator=True.$q$),
  ($q$py-debug-m7-e4$q$, $q$limpo = field_log.drop_duplicates().copy()
limpo['zone'] = limpo['zone'].str.strip().str.title()
limpo['kg'] = pd.to_numeric(limpo['kg'].str.strip().str.replace(',', '.'), errors='coerce')
oficiais = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
checagens = [
    ('log_id único', limpo['log_id'].is_unique),
    ('kg preenchido', bool(limpo['kg'].notna().all())),
    ('kg entre 0 e 50', bool(limpo['kg'].dropna().between(0, 50).all())),
    ('zona oficial', bool(limpo['zone'].isin(oficiais).all())),
]
resultado = [nome for nome, ok in checagens if not ok]

A limpeza parcial deixou dois problemas que as checagens apontam: há kg nulo (os "n/d" e vazios) e restam zonas fora do padrão ("B. Norte", "Vale  Sombrio"). Escrever checagens depois de limpar é o que transforma "acho que está limpo" em "provei que está limpo".$q$),
  ($q$py-debug-m7-e5$q$, $q$total_kg = harvests['kg'].sum()
media = total_kg / len(harvests)
total_value = sum(harvests['value'])
resultado = pd.DataFrame({'media_kg': [round(media, 2)], 'total_value': [round(total_value, 2)]})

Nomes de variáveis que coincidem com funções do Python (sum, max, min, list, id, input) sombreiam a função original. Escolha nomes descritivos como total_kg e evite o problema.$q$),
  ($q$py-debug-m7-e6$q$, $q$b = a faz as duas variáveis apontarem para a mesma lista, então b.append(4) altera a. c = a.copy() é uma lista independente: o 5 só entra em c. Resultado: a = [1, 2, 3, 4], tamanho 4. É o mesmo mecanismo do DataFrame que muda dentro de uma função.$q$),
  ($q$py-dirty-m1-e1$q$, $q$fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
m = fl.merge(collectors, left_on='collector', right_on='name', how='left', validate='many_to_one')
assert m['guild'].notna().all(), 'há coletor sem cadastro'
resultado = m.groupby('guild').size().reset_index(name='registros')

Com how="left", um nome que não casa vira guild nula e o assert denuncia; com o merge interno ele sumiria em silêncio. validate="many_to_one" ainda garante que o cadastro não duplica linhas.$q$),
  ($q$py-dirty-m1-e2$q$, $q$fl = field_log.drop_duplicates().copy()
fl['species'] = fl['species'].str.strip().str.capitalize()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
m = fl.merge(species, left_on='species', right_on='name', how='left')
assert m['category'].notna().all(), 'há espécie fora do catálogo'
resultado = m.groupby('category', as_index=False)['kg'].sum().round(2)
resultado.columns = ['category', 'kg_total']

capitalize() reproduz o formato do catálogo; title() maiusculiza cada pedaço depois do hífen e nada casa. O assert depois do merge à esquerda é o que prova que nenhuma colheita ficou fora da categoria.$q$),
  ($q$py-dirty-m1-e3$q$, $q$fl = field_log.drop_duplicates().copy()
fl['data'] = pd.to_datetime(fl['logged_on'], errors='coerce')
fl['mes'] = fl['data'].dt.strftime('%Y-%m').fillna('sem data')
resultado = fl.groupby('mes').size().reset_index(name='registros')

O groupby ignora chaves nulas, então sem o fillna os registros sem data desapareceriam e a soma dos meses não fecharia com o total do caderno.$q$),
  ($q$py-dirty-m1-e4$q$, $q$fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
m = fl.merge(collectors, left_on='collector', right_on='name', how='left')
resultado = m[m['zone'] != m['home_zone']][['log_id', 'collector', 'zone', 'home_zone']]

A máscara compara texto com texto: sem padronizar zone, quase todo registro pareceria fora da zona. Limpar primeiro faz a diferença refletir a realidade, não a grafia.$q$),
  ($q$py-dirty-m1-e5$q$, $q$O merge padrão é interno: só ficam as linhas cuja chave existe dos dois lados, e "  Heron Seiva" não é igual a "Heron Seiva". Nada avisa que 33 linhas sumiram. Padronize a chave e use how="left" com uma checagem de nulos para enxergar quem não casou.$q$),
  ($q$py-dirty-m1-e6$q$, $q$fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['species'] = fl['species'].str.strip().str.capitalize()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
cad = fl.merge(collectors, left_on='collector', right_on='name').groupby('name')['kg'].sum()
periodo = harvests[harvests['harvest_date'].between('2026-04-01', '2026-05-31')]
sis = periodo.merge(collectors, on='collector_id').groupby('name')['kg'].sum()
r = cad.to_frame('kg_caderno').join(sis.rename('kg_sistema'), how='left')
r['diferenca'] = r['kg_caderno'] - r['kg_sistema']
resultado = r.round(2).rename_axis('name').reset_index()

Reconciliar fontes exige a mesma chave e o mesmo período dos dois lados. Somar harvests do semestre inteiro, ou juntar o caderno sem padronizar nomes, cria diferenças que não existem.$q$),
  ($q$py-dirty-m2-e1$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
R-101;2026-06-02;3;5;12,4;345,96
R-102;2026-06-02;8;9;7,15;459,03
R-103;03/06/2026;1;1;4,8;204,00
R-104;2026-06-04;6;13;2,5;112,50
R-105;2026-06-05;99;4;9,0;165,60
R-106;05/06/2026;5;8;1.250,0;150.000,00
R-107;2026-06-06;2;10;-3,2;-75,52
R-108;2026-06-07;;7;6,0;76,50
R-109;2026-06-08;4;3;n/d;
R-110;2026-06-08;7;11;0;0,00
R-111;09/06/2026;9;2;3,35;294,80
r-111 ;09/06/2026;9;2;3,35;294,80
R-112;2026-06-31;5;6;8,1;271,35
R-113;12/06/2026;8;12;11,6;438,48
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
resultado = df[['remessa', 'kg', 'valor']]

Basta um "1.250,0" ou um "n/d" para a coluna inteira virar texto. Declarar decimal, thousands e na_values na leitura resolve na origem, sem replace manual depois.$q$),
  ($q$py-dirty-m2-e2$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
R-101;2026-06-02;3;5;12,4;345,96
R-102;2026-06-02;8;9;7,15;459,03
R-103;03/06/2026;1;1;4,8;204,00
R-104;2026-06-04;6;13;2,5;112,50
R-105;2026-06-05;99;4;9,0;165,60
R-106;05/06/2026;5;8;1.250,0;150.000,00
R-107;2026-06-06;2;10;-3,2;-75,52
R-108;2026-06-07;;7;6,0;76,50
R-109;2026-06-08;4;3;n/d;
R-110;2026-06-08;7;11;0;0,00
R-111;09/06/2026;9;2;3,35;294,80
r-111 ;09/06/2026;9;2;3,35;294,80
R-112;2026-06-31;5;6;8,1;271,35
R-113;12/06/2026;8;12;11,6;438,48
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
d1 = pd.to_datetime(df['data'], format='%Y-%m-%d', errors='coerce')
d2 = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
df['data'] = d1.fillna(d2)
resultado = df[['remessa', 'data']]

Cada conversão só aceita o seu formato, e o fillna completa uma com a outra. "2026-06-31" falha nas duas e fica NaT, que é exatamente o que a regra R2 precisa enxergar.$q$),
  ($q$py-dirty-m2-e3$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
R-101;2026-06-02;3;5;12,4;345,96
R-102;2026-06-02;8;9;7,15;459,03
R-103;03/06/2026;1;1;4,8;204,00
R-104;2026-06-04;6;13;2,5;112,50
R-105;2026-06-05;99;4;9,0;165,60
R-106;05/06/2026;5;8;1.250,0;150.000,00
R-107;2026-06-06;2;10;-3,2;-75,52
R-108;2026-06-07;;7;6,0;76,50
R-109;2026-06-08;4;3;n/d;
R-110;2026-06-08;7;11;0;0,00
R-111;09/06/2026;9;2;3,35;294,80
r-111 ;09/06/2026;9;2;3,35;294,80
R-112;2026-06-31;5;6;8,1;271,35
R-113;12/06/2026;8;12;11,6;438,48
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
fora = df['kg'].isna() | (df['kg'] <= 0) | (df['kg'] > 50)
r = df[fora].copy()
r['motivo'] = np.where(r['kg'].isna(), 'sem peso', 'fora da faixa')
resultado = r[['remessa', 'kg', 'motivo']]

R5 tem a ponta de baixo aberta (0 não vale) e a de cima fechada (50 vale). Escrever as comparações à mão deixa isso explícito; between incluiria o zero.$q$),
  ($q$py-dirty-m2-e4$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
R-101;2026-06-02;3;5;12,4;345,96
R-102;2026-06-02;8;9;7,15;459,03
R-103;03/06/2026;1;1;4,8;204,00
R-104;2026-06-04;6;13;2,5;112,50
R-105;2026-06-05;99;4;9,0;165,60
R-106;05/06/2026;5;8;1.250,0;150.000,00
R-107;2026-06-06;2;10;-3,2;-75,52
R-108;2026-06-07;;7;6,0;76,50
R-109;2026-06-08;4;3;n/d;
R-110;2026-06-08;7;11;0;0,00
R-111;09/06/2026;9;2;3,35;294,80
r-111 ;09/06/2026;9;2;3,35;294,80
R-112;2026-06-31;5;6;8,1;271,35
R-113;12/06/2026;8;12;11,6;438,48
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
df['coletor_ok'] = df['coletor_id'].isin(collectors['collector_id'])
df['especie_ok'] = df['especie_id'].isin(species['species_id'])
resultado = df[~(df['coletor_ok'] & df['especie_ok'])][['remessa', 'coletor_ok', 'especie_ok']]

isin devolve False para NaN, então o coletor vazio cai como falha sem tratamento especial. Remover os vazios antes (dropna) esconderia justamente uma das remessas problemáticas.$q$),
  ($q$py-dirty-m2-e5$q$, $q$import io
dados = """remessa;data;coletor_id;especie_id;kg;valor
R-101;2026-06-02;3;5;12,4;345,96
R-102;2026-06-02;8;9;7,15;459,03
R-103;03/06/2026;1;1;4,8;204,00
R-104;2026-06-04;6;13;2,5;112,50
R-105;2026-06-05;99;4;9,0;165,60
R-106;05/06/2026;5;8;1.250,0;150.000,00
R-107;2026-06-06;2;10;-3,2;-75,52
R-108;2026-06-07;;7;6,0;76,50
R-109;2026-06-08;4;3;n/d;
R-110;2026-06-08;7;11;0;0,00
R-111;09/06/2026;9;2;3,35;294,80
r-111 ;09/06/2026;9;2;3,35;294,80
R-112;2026-06-31;5;6;8,1;271,35
R-113;12/06/2026;8;12;11,6;438,48
R-114;13/06/2026;6;4;5,5;10,12"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'])
df['chave'] = df['remessa'].str.strip().str.upper()
contagem = df.groupby('chave').size().reset_index(name='linhas')
resultado = contagem[contagem['linhas'] > 1]

"r-111 " e "R-111" são a mesma remessa: a diferença está só na digitação. Normalizar a chave antes de contar é o que revela a duplicata.$q$),
  ($q$py-dirty-m2-e6$q$, $q$Aprovadas: R-101, R-102, R-103, R-111, R-113 e R-114. Caem R-104 (espécie 13 órfã), R-105 (coletor 99), R-106 (1.250 kg), R-107 (peso negativo), R-108 (sem coletor), R-109 (sem peso), R-110 (peso zero), "r-111 " (cópia de R-111) e R-112 (31 de junho não existe).$q$),
  ($q$py-dirty-m3-e1$q$, $q$fl = field_log.drop_duplicates().copy()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['quality'] = fl['quality'].str.strip().str.upper()
fl['com_nota'] = fl['quality'].notna()
resultado = fl.groupby('zone', as_index=False)['com_nota'].mean()
resultado['com_nota'] = (resultado['com_nota'] * 100).round(2)
resultado.columns = ['zone', 'pct_com_nota']

astype(str) troca None pelo texto "None" (e NaN por "nan"). A partir daí nenhum nulo existe, notna() é sempre True e o percentual vira 100. Os acessores .str já preservam os nulos.$q$),
  ($q$py-dirty-m3-e2$q$, $q$import io
dados = """pedido;data;valor
P1;03/06/2026;120,00
P2;05/06/2026;80,50
P3;15/06/2026;200,00
P4;28/06/2026;95,30
P5;07/07/2026;150,00
P6;21/07/2026;60,00"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
df['data'] = pd.to_datetime(df['data'], format='%d/%m/%Y', errors='coerce')
assert df['data'].notna().all(), 'data fora do formato'
df['mes'] = df['data'].dt.strftime('%Y-%m')
resultado = df.groupby('mes', as_index=False)['valor'].sum()

errors="coerce" é útil, mas esconde o problema quando o formato está errado. Fixar format e checar que não sobrou NaT transforma um erro silencioso em um erro barulhento.$q$),
  ($q$py-dirty-m3-e3$q$, $q$m = harvests.merge(species, on='species_id', how='left')
m['category'] = m['category'].fillna('Sem catálogo')
assert round(m['kg'].sum(), 2) == round(harvests['kg'].sum(), 2)
resultado = m.groupby('category', as_index=False)['kg'].sum().round(2)
resultado.columns = ['category', 'kg_total']

Toda junção que alimenta um total deve terminar com uma soma de controle. O merge interno perdeu as três colheitas com species_id 13 e nada avisou; o merge à esquerda as mantém e o rótulo deixa a falha visível no relatório.$q$),
  ($q$py-dirty-m3-e4$q$, $q$import io
dados = """nome;email;cidade
Ana Lima;ana.lima@botica.com;Eldoria
ANA LIMA ; Ana.Lima@Botica.com ;eldoria
Bruno Reis;bruno@corvo.com;Vesna
Caio Dantas;caio@nevoa.com;Porto Cinza
bruno reis;BRUNO@CORVO.COM;Vesna
Dora Prado;dora@mirtilo.com;Eldoria
Caio Dantas;caio@nevoa.com;Porto Cinza
Eli Torres;eli@faisca.com;Vesna
Fia Moura;fia@ebano.com;eldoria """
df = pd.read_csv(io.StringIO(dados), sep=';')
df['email'] = df['email'].str.strip().str.lower()
df['cidade'] = df['cidade'].str.strip().str.title()
df = df.drop_duplicates(subset='email')
resultado = df.groupby('cidade').size().reset_index(name='clientes')

Antes da padronização, " Ana.Lima@Botica.com " e "ana.lima@botica.com" são textos diferentes, então o drop_duplicates mantém os dois. Limpar e depois deduplicar pela chave de identidade resolve.$q$),
  ($q$py-dirty-m3-e5$q$, $q$NaN < 0 é False, então "nenhum negativo" é verdadeiro mesmo com pesos faltando, e o assert passa. Nas outras versões a comparação com NaN também dá False, mas ela está do lado que precisa ser True, e o assert falha como deveria. Para checar ausência, teste notna() explicitamente.$q$),
  ($q$py-dirty-m3-e6$q$, $q$fl = field_log.drop_duplicates()
q = fl['quality'].fillna('sem nota')
resultado = (q.value_counts(normalize=True) * 100).round(2).rename_axis('quality').reset_index(name='pct')

Com os nulos fora, o denominador encolhe e as notas parecem mais frequentes do que são. Rotular a ausência mantém o denominador igual ao total de registros (value_counts(dropna=False) também mostraria os nulos).$q$),
  ($q$py-dirty-m4-e1$q$, $q$Só manter o NaN atende às duas exigências: a contagem continua completa e a média usa apenas pesos reais. Zero puxa a média para baixo, dropna quebra a contagem, e a média geral inventa pesos que alteram a média de cada zona (ela só preserva a média do caderno inteiro).$q$),
  ($q$py-dirty-m4-e2$q$, $q$fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['species'] = fl['species'].str.strip().str.capitalize()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
mediana = fl.groupby('species')['kg'].transform('median')
fl['imputado'] = fl['kg'].isna()
fl['kg'] = fl['kg'].fillna(mediana)
resultado = fl.groupby('species', as_index=False).agg(kg_total=('kg', 'sum'), imputados=('imputado', 'sum'))
resultado['kg_total'] = resultado['kg_total'].round(2)

transform devolve uma Series do tamanho do DataFrame, então o fillna encaixa a mediana certa em cada linha. Marcar o imputado antes do preenchimento é o que documenta a decisão.$q$),
  ($q$py-dirty-m4-e3$q$, $q$import io
dados = """cliente;email;cidade;atualizado_em
C01;ana@botica.com;Eldoria;2026-03-01
C02;bruno@corvo.com;Vesna;2026-03-02
C01;ana.lima@botica.com;Eldoria;2026-05-10
C03;caio@nevoa.com;Pedra Alta;2026-04-11
C02;bruno@corvo.com;Vesna;2026-03-02
C04;dora@mirtilo.com;Eldoria;2026-02-20
C03;caio@nevoa.com;Porto Cinza;2026-06-01
C05;eli@faisca.com;Vesna;2026-01-15
C04;dora@mirtilo.com;Pedra Alta;2026-01-05"""
df = pd.read_csv(io.StringIO(dados), sep=';', parse_dates=['atualizado_em'])
df = df.sort_values('atualizado_em').drop_duplicates('cliente', keep='last')
resultado = df[['cliente', 'email', 'cidade']]

keep="last" é posicional. Só depois de ordenar por data a última posição de cada cliente passa a ser a versão mais recente.$q$),
  ($q$py-dirty-m4-e4$q$, $q$fl = field_log.drop_duplicates().copy()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['invalido'] = fl['kg'].isna()
r = fl.groupby('collector', as_index=False)['invalido'].mean()
r['pct_invalido'] = (r['invalido'] * 100).round(2)
r['decisao'] = np.where(r['pct_invalido'] <= 15, 'aceitar', 'revisar')
resultado = r[['collector', 'pct_invalido', 'decisao']]

Transformar a regra em código deixa a decisão auditável. As duplicatas precisam sair antes, senão as cópias mudam o denominador de quem foi sincronizado duas vezes.$q$),
  ($q$py-dirty-m4-e5$q$, $q$import io
dados = """remessa;balanca;kg
R-201;B1;4,2
R-202;B1;7,0
R-201;B1;4,2
R-203;B2;9,8
R-204;B2;3,1
R-203;B2;9,3
R-205;B1;6,6
R-204;B2;3,1
R-206;B1;2,4
R-206;B1;2,9"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
rep = df[df.duplicated('remessa', keep=False)]
versoes = rep.groupby('remessa')['kg'].nunique()
resultado = pd.DataFrame({'remessa': versoes.index, 'tipo': np.where(versoes > 1, 'conflito', 'exata')})

duplicated() sem subset só vê cópias exatas e deixaria os conflitos de fora. Repetir pela chave e medir quantas versões existem separa o que pode ser automático do que precisa de alguém decidindo.$q$)
on conflict (exercise_id) do update set body = excluded.body;
commit;
