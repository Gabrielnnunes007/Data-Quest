-- DATA QUEST seed, parte 7 de 30. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into public.exercises (id, mission_id, drill_id, position, prompt, expected_columns, ordered, dataset_id, difficulty, kind, options, context, answer_format, starter_code, checklist, archived_at, skill_tags, hint_count, expected_row_count, expected_null_columns) values
  ($q$py-filters-m2-e5$q$, $q$py-filters-m2$q$, null, 5, $q$Liste sale_id, store_id e total das vendas que NÃO são das lojas 2 e 4 e cujo total está entre 300 e 500, inclusive.$q$, array[$q$sale_id$q$, $q$store_id$q$, $q$total$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$f = ~sales['store_id'].isin(...) & sales['total'].between(...)
resultado = sales[f][['sale_id', 'store_id', 'total']]$q$, null, null, array[$q$py.isin-between$q$, $q$py.mask$q$]::text[], 3, 14, array[]::text[]),
  ($q$py-filters-m3-e1$q$, $q$py-filters-m3$q$, null, 1, $q$Use sales.query(...) para listar sale_id, quantity e total das vendas com quantity >= 3 e total < 200.$q$, array[$q$sale_id$q$, $q$quantity$q$, $q$total$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = sales.query('...')[['sale_id', 'quantity', 'total']]$q$, null, null, array[$q$py.query$q$]::text[], 3, 21, array[]::text[]),
  ($q$py-filters-m3-e2$q$, $q$py-filters-m3$q$, null, 2, $q$Liste customer_id e name dos clientes sem cidade registrada OU cujo nome contém "vent" (sem diferenciar maiúsculas de minúsculas).$q$, array[$q$customer_id$q$, $q$name$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$sem_cidade = customers['city'].isna()
tem_vent = customers['name'].str.contains(..., case=False)
resultado = ...$q$, null, null, array[$q$py.str-filter$q$, $q$py.nulls$q$, $q$py.mask$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-filters-m3-e3$q$, $q$py-filters-m3$q$, null, 3, $q$Com str.startswith, liste name e category dos produtos cujo nome começa com a letra "E" maiúscula.$q$, array[$q$name$q$, $q$category$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = products[products['name'].str.startswith(...)][['name', 'category']]$q$, null, null, array[$q$py.str-filter$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-filters-m3-e4$q$, $q$py-filters-m3$q$, null, 4, $q$Guarde a média de total de sales na variável limite e use sales.query com @limite para listar sale_id, store_id e total das vendas da loja 6 com total acima dessa média.$q$, array[$q$sale_id$q$, $q$store_id$q$, $q$total$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$limite = sales['total'].mean()
resultado = sales.query('...')[['sale_id', 'store_id', 'total']]$q$, null, null, array[$q$py.query$q$, $q$py.eda$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-filters-m3-e5$q$, $q$py-filters-m3$q$, null, 5, $q$Na floresta, liste harvest_id, zone e kg das colheitas com kg acima de 13 em zonas cujo nome contém "Vale" ou "Bosque" (use um único str.contains com a expressão regular "Vale|Bosque").$q$, array[$q$harvest_id$q$, $q$zone$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$zonas = harvests['zone'].str.contains(...)
resultado = harvests[zonas & (...)][['harvest_id', 'zone', 'kg']]$q$, null, null, array[$q$py.str-filter$q$, $q$py.mask$q$]::text[], 3, 10, array[]::text[]),
  ($q$py-filters-m4-e1$q$, $q$py-filters-m4$q$, null, 1, $q$Liste order_id, client, status e amount dos pedidos de orders com status "cancelado" ou "pendente" (use isin) e amount acima de 400: são os que mais doem no caixa.$q$, array[$q$order_id$q$, $q$client$q$, $q$status$q$, $q$amount$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$f = orders['status'].isin([...]) & (...)
resultado = orders[f][['order_id', 'client', 'status', 'amount']]$q$, null, null, array[$q$py.isin-between$q$, $q$py.mask$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-filters-m4-e2$q$, $q$py-filters-m4$q$, null, 2, $q$Liste order_id, client, ordered_on e amount dos pedidos ENTREGUES (status "entregue") da "Botica do Corvo" ou da "Ordem da Névoa" feitos no segundo trimestre de 2026 (ordered_on de 2026-04-01 a 2026-06-30, inclusive).$q$, array[$q$order_id$q$, $q$client$q$, $q$ordered_on$q$, $q$amount$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$clientes = orders['client'].isin([...])
trimestre = orders['ordered_on'].between(...)
entregue = ...
resultado = orders[clientes & trimestre & entregue][['order_id', 'client', 'ordered_on', 'amount']]$q$, null, null, array[$q$py.isin-between$q$, $q$py.mask$q$, $q$py.datetime$q$]::text[], 3, 7, array[]::text[]),
  ($q$py-filters-m4-e3$q$, $q$py-filters-m4$q$, null, 3, $q$Os clientes de bancada (cujo nome contém "Alquimista" ou "Laboratório") pedem pouco por vez. Com um único str.contains com a expressão regular "Alquimista|Laboratório", liste order_id, client e amount dos pedidos desses clientes com amount entre 100 e 300, inclusive.$q$, array[$q$order_id$q$, $q$client$q$, $q$amount$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$bancada = orders['client'].str.contains(...)
resultado = orders[bancada & orders['amount'].between(...)][['order_id', 'client', 'amount']]$q$, null, null, array[$q$py.str-filter$q$, $q$py.isin-between$q$]::text[], 3, 8, array[]::text[]),
  ($q$py-filters-m4-e4$q$, $q$py-filters-m4$q$, null, 4, $q$O mestre quer as colheitas valiosas de fungos fora do pântano. Pegue os species_id da categoria "Fungo" filtrando species, calcule a média geral de value de harvests e liste harvest_id, species_id, zone e value das colheitas desses fungos fora da zona "Pântano Antigo" com value acima dessa média.$q$, array[$q$harvest_id$q$, $q$species_id$q$, $q$zone$q$, $q$value$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fungos = species[...]['species_id']
media = harvests['value'].mean()
f = harvests['species_id'].isin(fungos) & (...) & (...)
resultado = harvests[f][['harvest_id', 'species_id', 'zone', 'value']]$q$, null, null, array[$q$py.isin-between$q$, $q$py.mask$q$]::text[], 3, 15, array[]::text[]),
  ($q$py-filters-m4-e5$q$, $q$py-filters-m4$q$, null, 5, $q$Colheitas longe de casa: monte o dicionário {collector_id: home_zone} a partir de collectors, crie em harvests a coluna casa com .map, e liste harvest_id, collector_id, zone e value das colheitas feitas FORA da zona de origem do coletor (zone diferente de casa) com value acima de 1000.$q$, array[$q$harvest_id$q$, $q$collector_id$q$, $q$zone$q$, $q$value$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$casa = dict(zip(collectors['collector_id'], collectors['home_zone']))
harvests['casa'] = harvests['collector_id'].map(casa)
f = ...
resultado = harvests[f][['harvest_id', 'collector_id', 'zone', 'value']]$q$, null, null, array[$q$py.mask$q$, $q$py.apply-map$q$]::text[], 3, 8, array[]::text[]),
  ($q$py-filters-m5-e1$q$, $q$py-filters-m5$q$, null, 1, $q$O marketing pediu "clientes com cidade registrada que NÃO são de Myrr". O filtro city != "Myrr" deixa passar os clientes sem cidade, porque NaN é diferente de tudo. Corrija e devolva customer_id, name e city.$q$, array[$q$customer_id$q$, $q$name$q$, $q$city$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = customers[customers['city'] != 'Myrr'][['customer_id', 'name', 'city']]$q$, null, null, array[$q$py.nulls$q$, $q$py.mask$q$]::text[], 3, 14, array[]::text[]),
  ($q$py-filters-m5-e2$q$, $q$py-filters-m5$q$, null, 2, $q$Queremos os pedidos de orders ENTREGUES depois de 2026-05-31. O aprendiz negou a condição com ~(delivered_on <= "2026-05-31") e trouxe junto os pedidos sem data de entrega: a comparação com NaT dá False, e a negação vira True. Corrija e devolva order_id e delivered_on.$q$, array[$q$order_id$q$, $q$delivered_on$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = orders[~(orders['delivered_on'] <= '2026-05-31')][['order_id', 'delivered_on']]$q$, null, null, array[$q$py.nulls$q$, $q$py.datetime$q$, $q$py.mask$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-filters-m5-e3$q$, $q$py-filters-m5$q$, null, 3, $q$O relatório de março de harvests perdeu colheitas: o filtro usa > e < e deixa de fora o primeiro e o último dia do mês. Liste harvest_id e harvest_date de TODAS as colheitas de março de 2026 (2026-03-01 a 2026-03-31, inclusive).$q$, array[$q$harvest_id$q$, $q$harvest_date$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$f = (harvests['harvest_date'] > '2026-03-01') & (harvests['harvest_date'] < '2026-03-31')
resultado = harvests[f][['harvest_id', 'harvest_date']]$q$, null, null, array[$q$py.isin-between$q$, $q$py.datetime$q$]::text[], 3, 26, array[]::text[]),
  ($q$py-filters-m5-e4$q$, $q$py-filters-m5$q$, null, 4, $q$As espécies escolhidas pelo alquimista chegaram de uma planilha como TEXTO: escolhidas = ["3", "8", "11"]. O isin com essa lista não encontra nada, porque species_id é número. Converta a lista para inteiros e devolva harvest_id, species_id e kg das colheitas dessas espécies.$q$, array[$q$harvest_id$q$, $q$species_id$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$escolhidas = ['3', '8', '11']
resultado = harvests[harvests['species_id'].isin(escolhidas)][['harvest_id', 'species_id', 'kg']]$q$, null, null, array[$q$py.type-convert$q$, $q$py.isin-between$q$]::text[], 3, 39, array[]::text[]),
  ($q$py-filters-m5-e5$q$, $q$py-filters-m5$q$, null, 5, $q$No caderno de campo (field_log), a zona Bosque Norte foi escrita de vários jeitos (maiúsculas, minúsculas, espaços e até "B. Norte"), e o filtro zone == "Bosque Norte" pega só uma parte. Use str.contains com "norte" e case=False para pegar todas as variações e devolva log_id e zone (todas as linhas, inclusive as repetidas).$q$, array[$q$log_id$q$, $q$zone$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$resultado = field_log[field_log['zone'] == 'Bosque Norte'][['log_id', 'zone']]$q$, null, null, array[$q$py.str-filter$q$, $q$py.text-clean$q$]::text[], 3, 15, array[]::text[]),
  ($q$py-sorting-m1-e1$q$, $q$py-sorting-m1$q$, null, 1, $q$Liste name e unit_price de todos os produtos, do mais caro para o mais barato.$q$, array[$q$name$q$, $q$unit_price$q$]::text[], true, $q$kingdom$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$resultado = products.sort_values(...)[['name', 'unit_price']]$q$, null, null, array[$q$py.sort$q$]::text[], 3, 15, array[]::text[]),
  ($q$py-sorting-m1-e2$q$, $q$py-sorting-m1$q$, null, 2, $q$Liste seller_id, store_id e hired_on de todos os vendedores, ordenando por store_id crescente e, dentro de cada loja, do contratado mais recente para o mais antigo.$q$, array[$q$seller_id$q$, $q$store_id$q$, $q$hired_on$q$]::text[], true, $q$kingdom$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$resultado = sellers.sort_values([...], ascending=[...])[['seller_id', 'store_id', 'hired_on']]$q$, null, null, array[$q$py.sort$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-sorting-m1-e3$q$, $q$py-sorting-m1$q$, null, 3, $q$Liste customer_id, name e joined_on de todos os clientes, do que entrou mais recentemente para o mais antigo.$q$, array[$q$customer_id$q$, $q$name$q$, $q$joined_on$q$]::text[], true, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = customers.sort_values(...)[['customer_id', 'name', 'joined_on']]$q$, null, null, array[$q$py.sort$q$, $q$py.datetime$q$]::text[], 3, 20, array[]::text[]),
  ($q$py-sorting-m1-e4$q$, $q$py-sorting-m1$q$, null, 4, $q$Liste category, name e unit_price de todos os produtos, ordenando por category em ordem alfabética e, dentro de cada categoria, do mais caro para o mais barato.$q$, array[$q$category$q$, $q$name$q$, $q$unit_price$q$]::text[], true, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = products.sort_values([...], ascending=[...])[['category', 'name', 'unit_price']]$q$, null, null, array[$q$py.sort$q$]::text[], 3, 15, array[]::text[]),
  ($q$py-sorting-m1-e5$q$, $q$py-sorting-m1$q$, null, 5, $q$Na floresta, ordene harvests por harvest_date (mais antiga primeiro) e, na mesma data, por kg decrescente. Mostre harvest_id, harvest_date e kg apenas das 10 primeiras linhas dessa ordem.$q$, array[$q$harvest_id$q$, $q$harvest_date$q$, $q$kg$q$]::text[], true, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$ordenado = harvests.sort_values([...], ascending=[...])
resultado = ordenado.head(...)[['harvest_id', 'harvest_date', 'kg']]$q$, null, null, array[$q$py.sort$q$, $q$py.top-n$q$]::text[], 3, 10, array[]::text[]),
  ($q$py-sorting-m2-e1$q$, $q$py-sorting-m2$q$, null, 1, $q$Mostre sale_id e total das 3 maiores vendas de abril de 2026, da maior para a menor (use nlargest).$q$, array[$q$sale_id$q$, $q$total$q$]::text[], true, $q$kingdom$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$abril = sales[sales['sale_date'].dt.month == 4]
resultado = abril.nlargest(...)[['sale_id', 'total']]$q$, null, null, array[$q$py.top-n$q$, $q$py.datetime$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-sorting-m2-e2$q$, $q$py-sorting-m2$q$, null, 2, $q$Na floresta, mostre harvest_id e kg das 5 colheitas mais leves (menor kg primeiro).$q$, array[$q$harvest_id$q$, $q$kg$q$]::text[], true, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$resultado = harvests.nsmallest(...)[['harvest_id', 'kg']]$q$, null, null, array[$q$py.top-n$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-sorting-m2-e3$q$, $q$py-sorting-m2$q$, null, 3, $q$Mostre name e unit_price dos 3 produtos mais baratos, do mais barato para o mais caro (use nsmallest).$q$, array[$q$name$q$, $q$unit_price$q$]::text[], true, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = products.nsmallest(...)[['name', 'unit_price']]$q$, null, null, array[$q$py.top-n$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-sorting-m2-e4$q$, $q$py-sorting-m2$q$, null, 4, $q$Na floresta, mostre harvest_id e value das 4 colheitas mais valiosas da zona "Pântano Antigo", da maior para a menor.$q$, array[$q$harvest_id$q$, $q$value$q$]::text[], true, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$pantano = harvests[harvests['zone'] == 'Pântano Antigo']
resultado = pantano.nlargest(...)[['harvest_id', 'value']]$q$, null, null, array[$q$py.top-n$q$, $q$py.mask$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-sorting-m2-e5$q$, $q$py-sorting-m2$q$, null, 5, $q$Pegue as 5 vendas de maior total da loja 2 (nlargest) e depois reordene essas 5 por sale_date, da mais antiga para a mais recente. Mostre sale_id, sale_date e total.$q$, array[$q$sale_id$q$, $q$sale_date$q$, $q$total$q$]::text[], true, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$loja2 = sales[sales['store_id'] == 2]
top = loja2.nlargest(...)
resultado = top.sort_values(...)[['sale_id', 'sale_date', 'total']]$q$, null, null, array[$q$py.top-n$q$, $q$py.sort$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-sorting-m3-e1$q$, $q$py-sorting-m3$q$, null, 1, $q$Para cada produto, mostre product_id e sua posição (posicao) no ranking de preço dentro da própria categoria (1 = mais caro da categoria).$q$, array[$q$product_id$q$, $q$posicao$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$products['posicao'] = products.groupby('category')['unit_price'].rank(...)
resultado = products[['product_id', 'posicao']]$q$, null, null, array[$q$py.rank$q$, $q$py.groupby$q$]::text[], 3, 15, array[]::text[]),
  ($q$py-sorting-m3-e2$q$, $q$py-sorting-m3$q$, null, 2, $q$Calcule o valor total colhido (soma de value) por coletor e devolva collector_id, total e posicao (1 = maior total), ordenado pela posição.$q$, array[$q$collector_id$q$, $q$total$q$, $q$posicao$q$]::text[], true, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$t = harvests.groupby('collector_id', as_index=False)['value'].sum()
# crie a posição e ordene
resultado = ...$q$, null, null, array[$q$py.rank$q$, $q$py.groupby$q$, $q$py.sort$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-sorting-m3-e3$q$, $q$py-sorting-m3$q$, null, 3, $q$Crie em products a coluna posicao com o ranking geral de preço (1 = produto mais caro), convertida para inteiro com astype(int). Devolva product_id, name e posicao.$q$, array[$q$product_id$q$, $q$name$q$, $q$posicao$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$products['posicao'] = products['unit_price'].rank(...).astype(int)
resultado = products[['product_id', 'name', 'posicao']]$q$, null, null, array[$q$py.rank$q$]::text[], 3, 15, array[]::text[]),
  ($q$py-sorting-m3-e4$q$, $q$py-sorting-m3$q$, null, 4, $q$Ranqueie as vendas pelo total (1 = maior) com method="min", para que empates dividam a mesma posição, e converta para inteiro. Devolva sale_id, total e posicao apenas das vendas com posicao até 5.$q$, array[$q$sale_id$q$, $q$total$q$, $q$posicao$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$sales['posicao'] = sales['total'].rank(method=..., ascending=...).astype(int)
resultado = sales[...][['sale_id', 'total', 'posicao']]$q$, null, null, array[$q$py.rank$q$, $q$py.mask$q$]::text[], 3, 8, array[]::text[]),
  ($q$py-sorting-m3-e5$q$, $q$py-sorting-m3$q$, null, 5, $q$Na floresta, ranqueie o value de cada colheita dentro do seu coletor (1 = mais valiosa do coletor) e fique só com a colheita de posição 1 de cada um. Mostre collector_id, harvest_id e value, ordenado por collector_id.$q$, array[$q$collector_id$q$, $q$harvest_id$q$, $q$value$q$]::text[], true, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$harvests['posicao'] = harvests.groupby('collector_id')['value'].rank(...)
melhores = harvests[...]
resultado = melhores.sort_values('collector_id')[['collector_id', 'harvest_id', 'value']]$q$, null, null, array[$q$py.rank$q$, $q$py.groupby$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-sorting-m4-e1$q$, $q$py-sorting-m4$q$, null, 1, $q$Entre os pedidos ENTREGUES de orders (status "entregue"), mostre order_id, client e amount dos 5 de maior amount, do maior para o menor.$q$, array[$q$order_id$q$, $q$client$q$, $q$amount$q$]::text[], true, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$entregues = orders[...]
resultado = entregues.nlargest(...)[['order_id', 'client', 'amount']]$q$, null, null, array[$q$py.top-n$q$, $q$py.mask$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-sorting-m4-e2$q$, $q$py-sorting-m4$q$, null, 2, $q$O histórico da "Botica do Corvo": liste order_id, ordered_on e amount de todos os pedidos desse cliente, do pedido mais recente para o mais antigo e, no mesmo dia, do maior amount para o menor.$q$, array[$q$order_id$q$, $q$ordered_on$q$, $q$amount$q$]::text[], true, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$botica = orders[orders['client'] == 'Botica do Corvo']
resultado = botica.sort_values([...], ascending=[...])[['order_id', 'ordered_on', 'amount']]$q$, null, null, array[$q$py.sort$q$, $q$py.mask$q$]::text[], 3, 14, array[]::text[]),
  ($q$py-sorting-m4-e3$q$, $q$py-sorting-m4$q$, null, 3, $q$A placa dos veteranos: crie em collectors a coluna antiguidade com o rank de joined_on (1 = quem entrou primeiro na guilda), convertido para inteiro. Devolva collector_id, name e antiguidade, ordenado pela antiguidade.$q$, array[$q$collector_id$q$, $q$name$q$, $q$antiguidade$q$]::text[], true, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$collectors['antiguidade'] = collectors['joined_on'].rank().astype(int)
resultado = ...$q$, null, null, array[$q$py.rank$q$, $q$py.sort$q$]::text[], 3, 10, array[]::text[]),
  ($q$py-sorting-m4-e4$q$, $q$py-sorting-m4$q$, null, 4, $q$Cada zona ganha duas medalhas: ranqueie o value das colheitas dentro de cada zone (1 = mais valiosa) e fique com as posições 1 e 2. Mostre zone, harvest_id e value, ordenado por zone em ordem alfabética e, dentro dela, do maior value para o menor.$q$, array[$q$zone$q$, $q$harvest_id$q$, $q$value$q$]::text[], true, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$harvests['posicao'] = harvests.groupby('zone')['value'].rank(...)
medalhas = harvests[...]
resultado = medalhas.sort_values([...], ascending=[...])[['zone', 'harvest_id', 'value']]$q$, null, null, array[$q$py.rank$q$, $q$py.groupby$q$, $q$py.sort$q$]::text[], 3, 8, array[]::text[]),
  ($q$py-sorting-m4-e5$q$, $q$py-sorting-m4$q$, null, 5, $q$O campeão do segundo trimestre já tem estátua; a assembleia quer o 2º, o 3º e o 4º lugares. Some o value das colheitas de abril a junho de 2026 (harvest_date a partir de 2026-04-01) por collector_id, ordene do maior total para o menor e, com iloc, pegue as posições 2 a 4. Devolva collector_id e valor, nessa ordem.$q$, array[$q$collector_id$q$, $q$valor$q$]::text[], true, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$tri = harvests[harvests['harvest_date'] >= '2026-04-01']
t = tri.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
resultado = t.sort_values(...).iloc[...]$q$, null, null, array[$q$py.top-n$q$, $q$py.groupby$q$, $q$py.select$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-sorting-m5-e1$q$, $q$py-sorting-m5$q$, null, 1, $q$O aprendiz quis os 5 pedidos de MENOR amount de orders, mas chamou sort_values sem guardar o resultado e pegou as 5 primeiras linhas da tabela original. Corrija e devolva order_id e amount, do menor para o maior.$q$, array[$q$order_id$q$, $q$amount$q$]::text[], true, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$orders.sort_values('amount')
resultado = orders.head(5)[['order_id', 'amount']]$q$, null, null, array[$q$py.sort$q$, $q$py.debug$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-sorting-m5-e2$q$, $q$py-sorting-m5$q$, null, 2, $q$O rei vai premiar as 5 maiores vendas de sales, mas há empate no 5º lugar e nlargest(5, "total") corta empatadas sem avisar. Todas as vendas empatadas na última posição também devem ser premiadas: use keep="all" e devolva sale_id e total.$q$, array[$q$sale_id$q$, $q$total$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$resultado = sales.nlargest(5, 'total')[['sale_id', 'total']]$q$, null, null, array[$q$py.top-n$q$]::text[], 3, 8, array[]::text[]),
  ($q$py-sorting-m5-e3$q$, $q$py-sorting-m5$q$, null, 3, $q$Classifique cada venda de sales por nível de volume: nivel 1 para a maior quantity, 2 para a seguinte e assim por diante, com empates dividindo o mesmo nível e SEM pular números (o rank padrão dá médias como 57.5). Converta para inteiro e devolva sale_id, quantity e nivel.$q$, array[$q$sale_id$q$, $q$quantity$q$, $q$nivel$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$sales['nivel'] = sales['quantity'].rank(ascending=False)
resultado = sales[['sale_id', 'quantity', 'nivel']]$q$, null, null, array[$q$py.rank$q$]::text[], 3, 120, array[]::text[]),
  ($q$py-sorting-m5-e4$q$, $q$py-sorting-m5$q$, null, 4, $q$Fila do despacho: os pedidos ainda NÃO despachados (shipped_on nula) devem vir no topo, mas sort_values joga os nulos para o fim por padrão. Ordene orders por shipped_on crescente com os nulos primeiro (na_position="first"), desempatando por order_id, e devolva order_id, ordered_on e shipped_on das 12 primeiras linhas.$q$, array[$q$order_id$q$, $q$ordered_on$q$, $q$shipped_on$q$]::text[], true, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fila = orders.sort_values(['shipped_on', 'order_id'])
resultado = fila.head(12)[['order_id', 'ordered_on', 'shipped_on']]$q$, null, null, array[$q$py.sort$q$, $q$py.nulls$q$]::text[], 3, 12, array[$q$shipped_on$q$]::text[]),
  ($q$py-sorting-m5-e5$q$, $q$py-sorting-m5$q$, null, 5, $q$O relatório mensal saiu na ordem abril, fevereiro, janeiro, junho, maio, março: o aprendiz ordenou pelo NOME do mês, que é texto e segue a ordem alfabética. Corrija para a ordem cronológica e devolva nome e valor (soma de value de harvests no mês).$q$, array[$q$nome$q$, $q$valor$q$]::text[], true, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$nomes = {1: 'janeiro', 2: 'fevereiro', 3: 'março', 4: 'abril', 5: 'maio', 6: 'junho'}
harvests['mes'] = harvests['harvest_date'].dt.month
t = harvests.groupby('mes', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
t['nome'] = t['mes'].map(nomes)
resultado = t.sort_values('nome')[['nome', 'valor']]$q$, null, null, array[$q$py.sort$q$, $q$py.datetime$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-groupby-m1-e1$q$, $q$py-groupby-m1$q$, null, 1, $q$Para cada store_id, mostre o faturamento (soma de total).$q$, array[$q$store_id$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$resultado = sales.groupby('store_id')['total']...$q$, null, null, array[$q$py.groupby$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-groupby-m1-e2$q$, $q$py-groupby-m1$q$, null, 2, $q$Para cada zona (zone) de harvests, mostre a quantidade de colheitas (qtd).$q$, array[$q$zone$q$, $q$qtd$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$resultado = harvests.groupby('zone')...$q$, null, null, array[$q$py.groupby$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-groupby-m1-e3$q$, $q$py-groupby-m1$q$, null, 3, $q$Para cada category de products, mostre o preço médio (preco_medio, média de unit_price arredondada a 2 casas).$q$, array[$q$category$q$, $q$preco_medio$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = products.groupby('category', as_index=False)['unit_price'].mean()
# renomeie e arredonde$q$, null, null, array[$q$py.groupby$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-groupby-m1-e4$q$, $q$py-groupby-m1$q$, null, 4, $q$Para cada species_id de harvests, mostre o peso da maior colheita (kg_max, o máximo de kg).$q$, array[$q$species_id$q$, $q$kg_max$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = harvests.groupby('species_id', as_index=False)['kg']...$q$, null, null, array[$q$py.groupby$q$]::text[], 3, 13, array[]::text[]),
  ($q$py-groupby-m1-e5$q$, $q$py-groupby-m1$q$, null, 5, $q$Crie em sales a coluna mes (sale_date.dt.month) e mostre, para cada mes, o faturamento (soma de total arredondada a 2 casas). Colunas: mes e faturamento.$q$, array[$q$mes$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$sales['mes'] = sales['sale_date'].dt.month
resultado = sales.groupby(...)...$q$, null, null, array[$q$py.groupby$q$, $q$py.datetime$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-groupby-m1-e6$q$, $q$py-groupby-m1$q$, null, 6, $q$Quantos pedidos e que valor há em cada status de orders? Devolva status, pedidos (todas as linhas do grupo, tenham ou não data de entrega) e valor_total (soma de amount, 2 casas).$q$, array[$q$status$q$, $q$pedidos$q$, $q$valor_total$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.groupby$q$, $q$py.named-agg$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-groupby-m2-e1$q$, $q$py-groupby-m2$q$, null, 1, $q$Para cada product_id, mostre as unidades vendidas (soma de quantity) e o ticket médio (média de total), nessa ordem de colunas: product_id, unidades, ticket_medio.$q$, array[$q$product_id$q$, $q$unidades$q$, $q$ticket_medio$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = sales.groupby('product_id').agg(
    unidades=('quantity', 'sum'),
    ticket_medio=...,
)$q$, null, null, array[$q$py.named-agg$q$, $q$py.groupby$q$]::text[], 3, 15, array[]::text[]),
  ($q$py-groupby-m2-e2$q$, $q$py-groupby-m2$q$, null, 2, $q$Com named aggregation, para cada species_id de harvests mostre kg_total (soma de kg), valor_total (soma de value) e colheitas (quantidade de linhas).$q$, array[$q$species_id$q$, $q$kg_total$q$, $q$valor_total$q$, $q$colheitas$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = harvests.groupby('species_id').agg(
    kg_total=...,
    valor_total=...,
    colheitas=...,
)$q$, null, null, array[$q$py.named-agg$q$, $q$py.groupby$q$]::text[], 3, 13, array[]::text[]),
  ($q$py-groupby-m2-e3$q$, $q$py-groupby-m2$q$, null, 3, $q$Para cada store_id, mostre vendas (quantidade de vendas), faturamento (soma de total) e maior_venda (maior total), nessa ordem de colunas.$q$, array[$q$store_id$q$, $q$vendas$q$, $q$faturamento$q$, $q$maior_venda$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = sales.groupby('store_id').agg(
    vendas=...,
    faturamento=...,
    maior_venda=...,
)$q$, null, null, array[$q$py.named-agg$q$, $q$py.groupby$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-groupby-m2-e4$q$, $q$py-groupby-m2$q$, null, 4, $q$Para cada zone de harvests, mostre kg_medio (média de kg), valor_max (maior value) e coletores (quantidade de collector_id distintos, com nunique). Arredonde o resultado a 2 casas.$q$, array[$q$zone$q$, $q$kg_medio$q$, $q$valor_max$q$, $q$coletores$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = harvests.groupby('zone').agg(
    kg_medio=...,
    valor_max=...,
    coletores=...,
).round(2)$q$, null, null, array[$q$py.named-agg$q$, $q$py.groupby$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-groupby-m2-e5$q$, $q$py-groupby-m2$q$, null, 5, $q$Para cada customer_id de sales, calcule compras (quantidade de vendas), gasto_total (soma de total) e ticket_medio (média de total), arredondando a 2 casas. Mostre apenas os clientes com 9 compras ou mais.$q$, array[$q$customer_id$q$, $q$compras$q$, $q$gasto_total$q$, $q$ticket_medio$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$resumo = sales.groupby('customer_id').agg(
    compras=...,
    gasto_total=...,
    ticket_medio=...,
).round(2)
resultado = resumo[...]$q$, null, null, array[$q$py.filter-groups$q$, $q$py.named-agg$q$]::text[], 3, 7, array[]::text[]),
  ($q$py-groupby-m2-e6$q$, $q$py-groupby-m2$q$, null, 6, $q$Para cada collector_id de harvests, mostre kg_total (soma de kg) e amplitude (maior kg menos menor kg do coletor), arredondados a 2 casas. A amplitude exige uma função própria dentro do named aggregation.$q$, array[$q$collector_id$q$, $q$kg_total$q$, $q$amplitude$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.groupby$q$, $q$py.named-agg$q$, $q$py.functions$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-groupby-m3-e1$q$, $q$py-groupby-m3$q$, null, 1, $q$Para cada combinação de collector_id e zone, mostre o valor total colhido (valor). Uma linha por combinação existente.$q$, array[$q$collector_id$q$, $q$zone$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = harvests.groupby([...], as_index=False)['value'].sum()$q$, null, null, array[$q$py.groupby$q$]::text[], 3, 34, array[]::text[]),
  ($q$py-groupby-m3-e2$q$, $q$py-groupby-m3$q$, null, 2, $q$Para cada colheita, mostre harvest_id e pct_do_coletor: quanto o value dela representa (de 0 a 100) do valor total colhido pelo mesmo coletor. Use transform para manter uma linha por colheita.$q$, array[$q$harvest_id$q$, $q$pct_do_coletor$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$total_coletor = harvests.groupby('collector_id')['value'].transform(...)
harvests['pct_do_coletor'] = ...
resultado = harvests[['harvest_id', 'pct_do_coletor']]$q$, null, null, array[$q$py.transform$q$, $q$py.share-of-total$q$]::text[], 3, 140, array[]::text[]),
  ($q$py-groupby-m3-e3$q$, $q$py-groupby-m3$q$, null, 3, $q$No reino, para cada combinação de store_id e seller_id em sales, mostre o faturamento (soma de total, arredondada a 2 casas). Uma linha por combinação existente.$q$, array[$q$store_id$q$, $q$seller_id$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = sales.groupby([...], as_index=False)['total'].sum()
# renomeie e arredonde$q$, null, null, array[$q$py.groupby$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-groupby-m3-e4$q$, $q$py-groupby-m3$q$, null, 4, $q$Para cada colheita, mostre harvest_id e desvio: kg da colheita menos a média de kg da sua zona, arredondado a 2 casas. Use transform para manter uma linha por colheita.$q$, array[$q$harvest_id$q$, $q$desvio$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$media_zona = harvests.groupby('zone')['kg'].transform(...)
harvests['desvio'] = ...
resultado = harvests[['harvest_id', 'desvio']]$q$, null, null, array[$q$py.transform$q$]::text[], 3, 140, array[]::text[]),
  ($q$py-groupby-m3-e5$q$, $q$py-groupby-m3$q$, null, 5, $q$Calcule o faturamento (soma de total) de cada vendedor por loja (store_id e seller_id) e, com transform, a participação de cada vendedor no faturamento da sua loja: pct_loja, de 0 a 100, arredondado a 2 casas. Devolva store_id, seller_id e pct_loja.$q$, array[$q$store_id$q$, $q$seller_id$q$, $q$pct_loja$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$t = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum()
total_loja = t.groupby('store_id')['total'].transform(...)
t['pct_loja'] = ...
resultado = t[['store_id', 'seller_id', 'pct_loja']]$q$, null, null, array[$q$py.transform$q$, $q$py.share-of-total$q$, $q$py.groupby$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-groupby-m3-e6$q$, $q$py-groupby-m3$q$, null, 6, $q$Marque, em cada colheita de harvests, se ela é a mais pesada da sua própria zona: devolva harvest_id e maior_da_zona (1 se o kg for igual ao maior kg da zona, 0 caso contrário).$q$, array[$q$harvest_id$q$, $q$maior_da_zona$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.groupby$q$, $q$py.transform$q$, $q$py.mask$q$]::text[], 3, 140, array[]::text[]),
  ($q$py-groupby-m4-e1$q$, $q$py-groupby-m4$q$, null, 1, $q$Considerando só os pedidos ENTREGUES de orders (status "entregue"), mostre para cada client: pedidos (quantidade), valor (soma de amount) e ticket_medio (média de amount), arredondados a 2 casas.$q$, array[$q$client$q$, $q$pedidos$q$, $q$valor$q$, $q$ticket_medio$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$entregues = orders[orders['status'] == 'entregue']
resultado = entregues.groupby('client').agg(
    pedidos=...,
    valor=...,
    ticket_medio=...,
).round(2)$q$, null, null, array[$q$py.named-agg$q$, $q$py.mask$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-groupby-m4-e2$q$, $q$py-groupby-m4$q$, null, 2, $q$Quem circula mais pela floresta? Para cada collector_id de harvests, calcule colheitas (quantidade), especies (species_id distintos) e zonas (zone distintas). Mostre só os coletores que colheram nas 4 zonas.$q$, array[$q$collector_id$q$, $q$colheitas$q$, $q$especies$q$, $q$zonas$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resumo = harvests.groupby('collector_id').agg(
    colheitas=...,
    especies=...,
    zonas=...,
)
resultado = resumo[...]$q$, null, null, array[$q$py.filter-groups$q$, $q$py.named-agg$q$]::text[], 3, 7, array[]::text[]),
  ($q$py-groupby-m4-e3$q$, $q$py-groupby-m4$q$, null, 3, $q$Preço médio real por categoria: crie em harvests a coluna categoria (dicionário {species_id: category} de species com .map; colheitas fora do catálogo ficam de fora do agrupamento). Para cada categoria, calcule kg_total, valor_total e valor_por_kg = valor_total / kg_total (média ponderada pelo peso, não a média dos preços). Arredonde tudo a 2 casas.$q$, array[$q$categoria$q$, $q$kg_total$q$, $q$valor_total$q$, $q$valor_por_kg$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$categoria = dict(zip(species['species_id'], species['category']))
harvests['categoria'] = harvests['species_id'].map(categoria)
g = harvests.groupby('categoria').agg(kg_total=..., valor_total=...)
g['valor_por_kg'] = ...
resultado = g.round(2)$q$, null, null, array[$q$py.business-metric$q$, $q$py.apply-map$q$, $q$py.named-agg$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-groupby-m4-e4$q$, $q$py-groupby-m4$q$, null, 4, $q$Em cada zona, quantas colheitas superam a média de value da PRÓPRIA zona? Use transform para colocar a média da zona em cada linha, filtre as colheitas acima dela e conte por zone. Colunas: zone e acima_da_media.$q$, array[$q$zone$q$, $q$acima_da_media$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$harvests['media_zona'] = harvests.groupby('zone')['value'].transform(...)
acima = harvests[...]
resultado = acima.groupby('zone').size().reset_index(name='acima_da_media')$q$, null, null, array[$q$py.transform$q$, $q$py.mask$q$, $q$py.groupby$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-groupby-m4-e5$q$, $q$py-groupby-m4$q$, null, 5, $q$Destaques de cada guilda: some o value por collector_id (só quem colheu), traga a guild de cada coletor com um dicionário {collector_id: guild} e .map, calcule com transform a média desses totais dentro de cada guild e mantenha os coletores acima da média da própria guilda. Devolva collector_id, guild e valor (o total do coletor, 2 casas).$q$, array[$q$collector_id$q$, $q$guild$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})
guilda = dict(zip(collectors['collector_id'], collectors['guild']))
t['guild'] = ...
t['media_guilda'] = ...
resultado = t[...][['collector_id', 'guild', 'valor']].round(2)$q$, null, null, array[$q$py.transform$q$, $q$py.apply-map$q$, $q$py.filter-groups$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-groupby-m4-e6$q$, $q$py-groupby-m4$q$, null, 6, $q$Mostre as colheitas de harvests (harvest_id, zone e value) apenas das zonas cujo valor total colhido (soma de value) supera 17000. Use um filtro de grupos, sem calcular a soma à mão.$q$, array[$q$harvest_id$q$, $q$zone$q$, $q$value$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.groupby$q$, $q$py.filter-groups$q$]::text[], 3, 86, array[]::text[]),
  ($q$py-groupby-m5-e1$q$, $q$py-groupby-m5$q$, null, 1, $q$Quantos pedidos cada client fez em orders? O conselheiro contou com ["delivered_on"].count(), que ignora os pedidos sem data de entrega. Conte TODAS as linhas de cada cliente e devolva client e pedidos.$q$, array[$q$client$q$, $q$pedidos$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = orders.groupby('client')['delivered_on'].count().reset_index(name='pedidos')$q$, null, null, array[$q$py.groupby$q$, $q$py.nulls$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-groupby-m5-e2$q$, $q$py-groupby-m5$q$, null, 2, $q$Qual é o ticket médio dos pedidos ENTREGUES de orders? O conselheiro calculou a média das médias de cada cliente, o que dá o mesmo peso a quem fez 6 pedidos entregues e a quem fez 12. Calcule a média de amount sobre todos os pedidos entregues e guarde em resultado, arredondada a 2 casas.$q$, array[$q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$entregues = orders[orders['status'] == 'entregue']
resultado = round(entregues.groupby('client')['amount'].mean().mean(), 2)$q$, null, null, array[$q$py.business-metric$q$, $q$py.groupby$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-groupby-m5-e3$q$, $q$py-groupby-m5$q$, null, 3, $q$No reino, o faturamento por cidade do cliente não fecha com o total: groupby descarta por padrão as chaves nulas, e alguns clientes não têm cidade. Traga a city de cada venda com um dicionário {customer_id: city} e .map na coluna cidade, agrupe com dropna=False e devolva cidade e faturamento (soma de total, 2 casas), incluindo a linha dos sem cidade.$q$, array[$q$cidade$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$cidade = dict(zip(customers['customer_id'], customers['city']))
sales['cidade'] = sales['customer_id'].map(cidade)
resultado = sales.groupby('cidade', as_index=False)['total'].sum()$q$, null, null, array[$q$py.groupby$q$, $q$py.nulls$q$, $q$py.apply-map$q$]::text[], 3, 7, array[$q$cidade$q$]::text[]),
  ($q$py-groupby-m5-e4$q$, $q$py-groupby-m5$q$, null, 4, $q$O conselheiro usou groupby("client").first() para ver o primeiro pedido de cada cliente, mas first() pega o primeiro valor NÃO nulo de cada coluna separadamente e mistura pedidos diferentes na mesma linha. Pegue a primeira LINHA de cada cliente (orders já está em ordem de ordered_on) com groupby(...).head(1) e devolva client, order_id e shipped_on.$q$, array[$q$client$q$, $q$order_id$q$, $q$shipped_on$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$resultado = orders.groupby('client').first()[['order_id', 'shipped_on']]$q$, null, null, array[$q$py.groupby$q$, $q$py.nulls$q$]::text[], 3, 6, array[$q$shipped_on$q$]::text[]),
  ($q$py-groupby-m5-e5$q$, $q$py-groupby-m5$q$, null, 5, $q$O conselheiro gravou a mediana de kg de cada coletor direto numa coluna com groupby(...).median(): o resultado tem uma linha por coletor e se alinha pelo índice com as linhas erradas. Use transform para ter a mediana do coletor em cada colheita e devolva harvest_id e diferenca (kg menos a mediana do coletor, 2 casas).$q$, array[$q$harvest_id$q$, $q$diferenca$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$harvests['mediana'] = harvests.groupby('collector_id')['kg'].median()
harvests['diferenca'] = (harvests['kg'] - harvests['mediana']).round(2)
resultado = harvests[['harvest_id', 'diferenca']]$q$, null, null, array[$q$py.transform$q$, $q$py.debug$q$]::text[], 3, 140, array[]::text[]),
  ($q$py-groupby-m5-e6$q$, $q$py-groupby-m5$q$, null, 6, $q$O conselheiro quer o percentual de pedidos entregues de cada cliente, mas dividiu o número de entregues do cliente pelo total de pedidos da floresta inteira. Corrija e devolva client e pct_entregues (0 a 100, 2 casas), com todos os clientes de orders.$q$, array[$q$client$q$, $q$pct_entregues$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$entregues = orders[orders['status'] == 'entregue'].groupby('client').size()
resultado = (entregues / len(orders) * 100).round(2).rename('pct_entregues').reset_index()$q$, null, null, array[$q$py.groupby$q$, $q$py.business-metric$q$, $q$py.debug$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-cleaning-m1-e1$q$, $q$py-cleaning-m1$q$, null, 1, $q$Conte os valores nulos de cada coluna de field_log e devolva um DataFrame com as colunas coluna (nome da coluna) e nulos (quantidade), uma linha por coluna de field_log, inclusive as que têm 0 nulos.$q$, array[$q$coluna$q$, $q$nulos$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$nulos = field_log.isna().sum()
# transforme a Series em DataFrame com as colunas coluna e nulos
resultado = ...$q$, null, null, array[$q$py.nulls$q$]::text[], 3, 7, array[]::text[]),
  ($q$py-cleaning-m1-e2$q$, $q$py-cleaning-m1$q$, null, 2, $q$Remova as linhas duplicadas (cópias exatas) de field_log, preencha quality nula com "sem nota" e conte os registros por quality. Devolva quality e registros.$q$, array[$q$quality$q$, $q$registros$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['quality'] = fl['quality'].fillna(...)
resultado = ...$q$, null, null, array[$q$py.duplicates$q$, $q$py.nulls$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m1-e3$q$, $q$py-cleaning-m1$q$, null, 3, $q$Meça o tamanho do problema das cópias: conte quantas linhas de field_log são cópias exatas de uma linha anterior (df.duplicated()) e quantos log_id distintos existem. Devolva um DataFrame de uma linha com as colunas duplicadas e log_ids.$q$, array[$q$duplicadas$q$, $q$log_ids$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$duplicadas = field_log.duplicated()....
log_ids = field_log['log_id']....
resultado = pd.DataFrame({'duplicadas': [duplicadas], 'log_ids': [log_ids]})$q$, null, null, array[$q$py.duplicates$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-cleaning-m1-e4$q$, $q$py-cleaning-m1$q$, null, 4, $q$Calcule o percentual (0 a 100, arredondado a 1 casa) de valores nulos de cada coluna de field_log, considerando todas as linhas (inclusive as duplicadas). Devolva só as colunas que têm algum nulo, com as colunas coluna e pct_nulos.$q$, array[$q$coluna$q$, $q$pct_nulos$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$pct = (field_log.isna().mean() * 100).round(1)
# mantenha só as colunas com nulos e transforme em DataFrame
resultado = ...$q$, null, null, array[$q$py.nulls$q$, $q$py.mask$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-cleaning-m1-e5$q$, $q$py-cleaning-m1$q$, null, 5, $q$Sem as duplicatas exatas, encontre os registros incompletos de field_log (com pelo menos um nulo em qualquer coluna). Devolva log_id e faltando (quantos campos nulos aquele registro tem), uma linha por registro incompleto.$q$, array[$q$log_id$q$, $q$faltando$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['faltando'] = fl.isna().sum(axis=...)
resultado = ...$q$, null, null, array[$q$py.nulls$q$, $q$py.duplicates$q$]::text[], 3, 11, array[]::text[]),
  ($q$py-cleaning-m1-e6$q$, $q$py-cleaning-m1$q$, null, 6, $q$Diagnostique as repetições do caderno field_log: devolva uma linha com copias_extras (quantas linhas são cópias de uma anterior, duplicated()) e linhas_envolvidas (quantas linhas fazem parte de algum grupo repetido, incluindo a primeira de cada grupo).$q$, array[$q$copias_extras$q$, $q$linhas_envolvidas$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.duplicates$q$, $q$py.eda$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-cleaning-m2-e1$q$, $q$py-cleaning-m2$q$, null, 1, $q$Padronize a coluna collector de field_log (remova espaços nas pontas e use a primeira letra de cada palavra em maiúscula, como "Ayla Musgo"). Remova as duplicatas exatas antes e devolva collector e registros (quantidade de registros por coletor já padronizado).$q$, array[$q$collector$q$, $q$registros$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str....
resultado = ...$q$, null, null, array[$q$py.text-clean$q$, $q$py.duplicates$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-cleaning-m2-e2$q$, $q$py-cleaning-m2$q$, null, 2, $q$A coluna zone tem variações como " BOSQUE NORTE", "Vale  Sombrio" (dois espaços) e a abreviação "B. Norte". Padronize para os nomes oficiais (Bosque Norte, Vale Sombrio, Clareira Dourada, Pântano Antigo): tire espaços das pontas, troque espaços repetidos por um só, use title case e substitua "B. Norte" por "Bosque Norte". Sem as duplicatas exatas, devolva zone e registros.$q$, array[$q$zone$q$, $q$registros$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({...})
resultado = ...$q$, null, null, array[$q$py.text-clean$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m2-e3$q$, $q$py-cleaning-m2$q$, null, 3, $q$Quantos coletores "diferentes" o computador enxerga em field_log antes e depois da padronização? Conte os valores distintos de collector como estão (antes) e depois de aplicar strip() e title() (depois). Devolva um DataFrame de uma linha com as colunas antes e depois.$q$, array[$q$antes$q$, $q$depois$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$antes = field_log['collector'].nunique()
depois = ...
resultado = pd.DataFrame({'antes': [antes], 'depois': [depois]})$q$, null, null, array[$q$py.text-clean$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-cleaning-m2-e4$q$, $q$py-cleaning-m2$q$, null, 4, $q$Descubra quantas grafias diferentes cada espécie recebeu no caderno. Sem as duplicatas exatas, crie a espécie padronizada (strip() e capitalize(), ex.: "Erva-de-orvalho") e conte, para cada uma, quantos textos originais distintos de species existem. Devolva species (padronizada) e grafias.$q$, array[$q$species$q$, $q$grafias$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['padrao'] = fl['species'].str.strip().str.capitalize()
resultado = fl.groupby('padrao')['species']....$q$, null, null, array[$q$py.text-clean$q$, $q$py.groupby$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-cleaning-m2-e5$q$, $q$py-cleaning-m2$q$, null, 5, $q$Sem as duplicatas exatas, padronize collector (strip + title) e zone (strip, espaços repetidos viram um só, title e "B. Norte" vira "Bosque Norte") e conte em quantas zonas distintas cada coletor registrou colheitas. Devolva collector e zonas.$q$, array[$q$collector$q$, $q$zonas$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['collector'] = ...
fl['zone'] = ...
resultado = ...$q$, null, null, array[$q$py.text-clean$q$, $q$py.groupby$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-cleaning-m2-e6$q$, $q$py-cleaning-m2$q$, null, 6, $q$Sem as duplicatas exatas, padronize collector (strip + title) e extraia o primeiro nome (o texto antes do primeiro espaço). Devolva primeiro_nome e registros (quantos registros cada primeiro nome tem).$q$, array[$q$primeiro_nome$q$, $q$registros$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.text-clean$q$, $q$py.strings$q$, $q$py.groupby$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-cleaning-m3-e1$q$, $q$py-cleaning-m3$q$, null, 1, $q$Sem as duplicatas exatas, converta kg de field_log para número: tire os espaços, troque vírgula por ponto e use pd.to_numeric com errors="coerce" (o que não for número vira nulo). Devolva log_id e kg (já numérico), uma linha por registro.$q$, array[$q$log_id$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(...), errors='coerce')
resultado = fl[['log_id', 'kg']]$q$, null, null, array[$q$py.type-convert$q$, $q$py.text-clean$q$]::text[], 3, 48, array[$q$kg$q$]::text[]),
  ($q$py-cleaning-m3-e2$q$, $q$py-cleaning-m3$q$, null, 2, $q$Pipeline completo: remova duplicatas exatas, converta kg para número (como na missão anterior), descarte os registros sem kg válido e padronize species para o formato do catálogo (sem espaços nas pontas e só a primeira letra maiúscula, ex.: "Erva-de-orvalho"). Devolva species e kg_total (soma de kg por espécie).$q$, array[$q$species$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
# 1) kg numérico  2) dropna  3) species padronizada  4) groupby
resultado = ...$q$, null, null, array[$q$py.pipeline$q$, $q$py.type-convert$q$, $q$py.text-clean$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-cleaning-m3-e3$q$, $q$py-cleaning-m3$q$, null, 3, $q$Encontre os pesos que nem a limpeza salva: sem as duplicatas exatas, liste os registros cujo kg está preenchido (não nulo) mas continua inválido depois de tirar espaços, trocar vírgula por ponto e aplicar pd.to_numeric(errors="coerce"). Devolva log_id e kg_original (o texto original de kg).$q$, array[$q$log_id$q$, $q$kg_original$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
num = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
mask = ...
resultado = ...$q$, null, null, array[$q$py.type-convert$q$, $q$py.mask$q$, $q$py.nulls$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-cleaning-m3-e4$q$, $q$py-cleaning-m3$q$, null, 4, $q$Sem as duplicatas exatas, converta kg para número (strip, vírgula vira ponto, errors="coerce"), descarte os registros sem kg válido e preencha quality nula com "sem nota". Calcule o peso médio por quality, arredondado a 2 casas. Devolva quality e kg_medio.$q$, array[$q$quality$q$, $q$kg_medio$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(..., errors='coerce')
fl = fl.dropna(subset=['kg'])
fl['quality'] = fl['quality'].fillna('sem nota')
resultado = ...$q$, null, null, array[$q$py.nulls$q$, $q$py.type-convert$q$, $q$py.groupby$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m3-e5$q$, $q$py-cleaning-m3$q$, null, 5, $q$Relatório limpo de ponta a ponta: remova duplicatas exatas, converta kg para número (como antes) e descarte os sem kg válido, padronize collector (strip + title) e mantenha só os registros com quality "A" ou "B" (os nulos ficam de fora). Devolva collector e kg_total (soma de kg por coletor, arredondada a 2 casas).$q$, array[$q$collector$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
# 1) kg numérico + dropna  2) collector padronizado  3) quality A ou B  4) groupby
resultado = ...$q$, null, null, array[$q$py.pipeline$q$, $q$py.isin-between$q$, $q$py.text-clean$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-cleaning-m3-e6$q$, $q$py-cleaning-m3$q$, null, 6, $q$Qual é o percentual (0 a 100, 1 casa) de registros com peso utilizável em cada zona oficial? Sem as duplicatas exatas, padronize zone (strip, espaços repetidos viram um, title, "B. Norte" vira "Bosque Norte"), converta kg para número e devolva zone e pct_validos.$q$, array[$q$zone$q$, $q$pct_validos$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.text-clean$q$, $q$py.type-convert$q$, $q$py.nulls$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m4-e1$q$, $q$py-cleaning-m4$q$, null, 1, $q$Sem as duplicatas exatas de field_log, padronize collector (strip + title) e converta kg para número (strip, vírgula vira ponto, pd.to_numeric com errors="coerce"). Para cada coletor, devolva collector, registros (quantidade de registros) e kg_validos (quantos registros têm kg numérico válido).$q$, array[$q$collector$q$, $q$registros$q$, $q$kg_validos$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['kg'] = pd.to_numeric(..., errors='coerce')
resultado = fl.groupby('collector', as_index=False).agg(...)$q$, null, null, array[$q$py.named-agg$q$, $q$py.nulls$q$, $q$py.type-convert$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-cleaning-m4-e2$q$, $q$py-cleaning-m4$q$, null, 2, $q$Em qual zona os coletores mais esquecem de dar nota? Sem as duplicatas exatas, padronize zone para os nomes oficiais (strip, espaços repetidos viram um só, title e "B. Norte" vira "Bosque Norte") e calcule, por zona, o percentual (0 a 100, arredondado a 1 casa) de registros com quality nula. Devolva zone e pct_sem_nota.$q$, array[$q$zone$q$, $q$pct_sem_nota$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['sem_nota'] = fl['quality'].isna()
resultado = ...$q$, null, null, array[$q$py.nulls$q$, $q$py.text-clean$q$, $q$py.share-of-total$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m4-e3$q$, $q$py-cleaning-m4$q$, null, 3, $q$A data do caderno (logged_on) está guardada como texto "AAAA-MM-DD". Sem as duplicatas exatas, converta kg para número (como antes), descarte os registros sem data ou sem kg válido e use os 7 primeiros caracteres de logged_on (.str[:7]) como mês. Devolva mes e kg_total (soma de kg, arredondada a 2 casas).$q$, array[$q$mes$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl = fl.dropna(subset=[...])
fl['mes'] = fl['logged_on'].str[:7]
resultado = ...$q$, null, null, array[$q$py.type-convert$q$, $q$py.str-filter$q$, $q$py.groupby$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-cleaning-m4-e4$q$, $q$py-cleaning-m4$q$, null, 4, $q$Quem é o coletor que mais pesou em cada zona? Sem as duplicatas exatas, padronize collector (strip + title) e zone (nomes oficiais, como antes), converta kg para número e some kg por zona e coletor. Devolva zone, collector e kg_total apenas do coletor com maior kg_total de cada zona (uma linha por zona).$q$, array[$q$zone$q$, $q$collector$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
# padronize collector, zone e kg
t = fl.groupby(['zone', 'collector'], as_index=False)['kg'].sum()
resultado = ...$q$, null, null, array[$q$py.top-n$q$, $q$py.text-clean$q$, $q$py.groupby$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m4-e5$q$, $q$py-cleaning-m4$q$, null, 5, $q$Relatório final do caderno, por zona oficial: sem as duplicatas exatas, padronize zone e converta kg para número. Devolva zone, registros (quantidade de registros), kg_total (soma dos kg válidos), kg_medio (média dos kg válidos) e pct_a (percentual, de 0 a 100, de registros com quality "A" entre TODOS os registros da zona, inclusive os sem nota). Arredonde tudo a 2 casas.$q$, array[$q$zone$q$, $q$registros$q$, $q$kg_total$q$, $q$kg_medio$q$, $q$pct_a$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
# padronize zone, converta kg, crie a coluna nota_a (True/False)
resultado = fl.groupby('zone', as_index=False).agg(...)$q$, null, null, array[$q$py.named-agg$q$, $q$py.nulls$q$, $q$py.pipeline$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m4-e6$q$, $q$py-cleaning-m4$q$, null, 6, $q$Média ou mediana? Sem as duplicatas exatas, padronize zone (como antes), converta kg para número e devolva, por zona, kg_medio e kg_mediana (2 casas), calculados só com os pesos válidos.$q$, array[$q$zone$q$, $q$kg_medio$q$, $q$kg_mediana$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.text-clean$q$, $q$py.groupby$q$, $q$py.eda$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m5-e1$q$, $q$py-cleaning-m5$q$, null, 1, $q$Nulo disfarçado: sem as duplicatas exatas, compare quantos registros têm kg nulo segundo isna() na coluna bruta (nulos_brutos) com quantos ficam sem kg válido depois da conversão completa (strip, vírgula vira ponto, pd.to_numeric com errors="coerce"), que pega também textos como "n/d" (sem_kg_valido). Devolva um DataFrame de uma linha com nulos_brutos e sem_kg_valido.$q$, array[$q$nulos_brutos$q$, $q$sem_kg_valido$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
nulos_brutos = fl['kg'].isna().sum()
num = pd.to_numeric(..., errors='coerce')
resultado = pd.DataFrame({'nulos_brutos': [nulos_brutos], 'sem_kg_valido': [...]})$q$, null, null, array[$q$py.nulls$q$, $q$py.type-convert$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-cleaning-m5-e2$q$, $q$py-cleaning-m5$q$, null, 2, $q$Um colega converteu kg com fl["kg"].str.strip().replace(",", ".") (sem o .str antes do replace) e alguns pesos viraram NaN no pd.to_numeric. Sem as duplicatas exatas, encontre os registros que a versão do colega perde mas a versão correta (com .str.replace) converte. Devolva log_id, kg_original (o texto original) e kg (o valor correto).$q$, array[$q$log_id$q$, $q$kg_original$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
limpo = fl['kg'].str.strip()
colega = pd.to_numeric(limpo.replace(',', '.'), errors='coerce')
certo = ...
resultado = ...$q$, null, null, array[$q$py.text-clean$q$, $q$py.debug$q$, $q$py.type-convert$q$]::text[], 3, 8, array[]::text[]),
  ($q$py-cleaning-m5-e3$q$, $q$py-cleaning-m5$q$, null, 3, $q$title() ou capitalize()? Sem as duplicatas exatas, tire os espaços das pontas de species e conte quantos registros passam a casar exatamente com um nome do catálogo (species["name"], use isin) em cada método: strip + title e strip + capitalize. Devolva metodo ("title" ou "capitalize") e casam.$q$, array[$q$metodo$q$, $q$casam$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
s = fl['species'].str.strip()
casam_title = s.str.title().isin(species['name']).sum()
casam_cap = ...
resultado = pd.DataFrame({'metodo': ['title', 'capitalize'], 'casam': [...]})$q$, null, null, array[$q$py.text-clean$q$, $q$py.isin-between$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-cleaning-m5-e4$q$, $q$py-cleaning-m5$q$, null, 4, $q$Quantos registros (sem as duplicatas exatas) são da zona Bosque Norte? Calcule o jeito ingênuo, comparando a coluna bruta com == "Bosque Norte" (ingenuo), e o jeito correto, depois de padronizar zone para os nomes oficiais (strip, espaços repetidos viram um só, title e "B. Norte" vira "Bosque Norte") (correto). Devolva um DataFrame de uma linha com ingenuo e correto.$q$, array[$q$ingenuo$q$, $q$correto$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
ingenuo = (fl['zone'] == 'Bosque Norte').sum()
z = ...
resultado = pd.DataFrame({'ingenuo': [ingenuo], 'correto': [...]})$q$, null, null, array[$q$py.text-clean$q$, $q$py.mask$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-cleaning-m5-e5$q$, $q$py-cleaning-m5$q$, null, 5, $q$O colega preencheu os kg inválidos com 0 antes de tirar a média, e o peso médio despencou. Sem as duplicatas exatas, converta kg para número (como antes) e preencha quality nula com "sem nota". Por quality, devolva quality, media_errada (média de kg depois de fillna(0)) e media_certa (média só dos kg válidos), arredondadas a 2 casas.$q$, array[$q$quality$q$, $q$media_errada$q$, $q$media_certa$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['quality'] = fl['quality'].fillna('sem nota')
errada = fl.assign(kg=fl['kg'].fillna(0)).groupby('quality')['kg'].mean()
certa = ...
resultado = ...$q$, null, null, array[$q$py.nulls$q$, $q$py.business-metric$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-cleaning-m5-e6$q$, $q$py-cleaning-m5$q$, null, 6, $q$A coluna kg de field_log é texto e contém "n/d". O que acontece ao rodar fl["kg"].astype(float) diretamente?$q$, array[]::text[], false, null, $q$hard$q$, $q$choice$q$, $q$["Ignora a linha e converte as demais","Levanta ValueError, porque \"n/d\" não converte para número","Converte \"n/d\" para NaN automaticamente","Converte \"n/d\" para 0"]$q$::jsonb, null, null, null, null, null, array[$q$py.type-convert$q$, $q$py.debug$q$]::text[], 3, null, null),
  ($q$py-merge-m1-e1$q$, $q$py-merge-m1$q$, null, 1, $q$Junte sales com products e devolva sale_id, o nome do produto (name) e a category de cada venda.$q$, array[$q$sale_id$q$, $q$name$q$, $q$category$q$]::text[], false, $q$kingdom$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$m = sales.merge(products[[...]], on='product_id')
resultado = m[['sale_id', 'name', 'category']]$q$, null, null, array[$q$py.merge$q$]::text[], 3, 120, array[]::text[]),
  ($q$py-merge-m1-e2$q$, $q$py-merge-m1$q$, null, 2, $q$Junte harvests com collectors e devolva harvest_id, o nome do coletor (name) e a guild.$q$, array[$q$harvest_id$q$, $q$name$q$, $q$guild$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$m = harvests.merge(collectors, on=...)
resultado = ...$q$, null, null, array[$q$py.merge$q$]::text[], 3, 140, array[]::text[]),
  ($q$py-merge-m1-e3$q$, $q$py-merge-m1$q$, null, 3, $q$Junte harvests com o catálogo species (merge interno pela chave species_id) e devolva harvest_id, especie (o name da espécie, renomeado) e category.$q$, array[$q$harvest_id$q$, $q$especie$q$, $q$category$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$m = harvests.merge(species, on='species_id')
m = m.rename(columns={...})
resultado = ...$q$, null, null, array[$q$py.merge$q$]::text[], 3, 137, array[]::text[]),
  ($q$py-merge-m1-e4$q$, $q$py-merge-m1$q$, null, 4, $q$No reino, junte sales com customers para descobrir quanto cada tier de cliente gera. Devolva tier e faturamento (soma de total, arredondada a 2 casas).$q$, array[$q$tier$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$m = sales.merge(customers[['customer_id', 'tier']], on=...)
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-merge-m1-e5$q$, $q$py-merge-m1$q$, null, 5, $q$Junte harvests com collectors e com species. As duas tabelas têm a coluna name: renomeie ou use suffixes para chamá-las de coletor e especie. Devolva coletor, especie e kg_total (soma de kg por coletor e espécie, arredondada a 2 casas), uma linha por combinação existente.$q$, array[$q$coletor$q$, $q$especie$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$m = (harvests
     .merge(collectors[['collector_id', 'name']], on='collector_id')
     .merge(species[['species_id', 'name']], on='species_id', suffixes=(...)))
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 78, array[]::text[]),
  ($q$py-merge-m1-e6$q$, $q$py-merge-m1$q$, null, 6, $q$Quantos vendedores há em cada region? Junte sellers com stores (as duas têm a coluna name: use suffixes) e devolva region e vendedores.$q$, array[$q$region$q$, $q$vendedores$q$]::text[], false, $q$kingdom$q$, $q$easy$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-merge-m2-e1$q$, $q$py-merge-m2$q$, null, 1, $q$Para TODOS os coletores de collectors, mostre collector_id, name e colheitas (quantidade de colheitas em harvests). Quem não colheu nada deve aparecer com 0.$q$, array[$q$collector_id$q$, $q$name$q$, $q$colheitas$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$qtd = harvests.groupby('collector_id').size().reset_index(name='colheitas')
m = collectors.merge(qtd, on='collector_id', how=...)
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.nulls$q$]::text[], 3, 10, array[]::text[]),
  ($q$py-merge-m2-e2$q$, $q$py-merge-m2$q$, null, 2, $q$Encontre as colheitas cujo species_id não existe no catálogo species (dica: merge com how="left" e indicator=True). Devolva harvest_id e species_id.$q$, array[$q$harvest_id$q$, $q$species_id$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$m = harvests.merge(species, on='species_id', how='left', indicator=True)
resultado = ...$q$, null, null, array[$q$py.anti-join$q$, $q$py.merge$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-merge-m2-e3$q$, $q$py-merge-m2$q$, null, 3, $q$Quais espécies do catálogo species não aparecem em nenhuma colheita do arquivo de 2025 (harvests_2025)? Use merge com how="left" e indicator=True a partir de species. Devolva species_id e name.$q$, array[$q$species_id$q$, $q$name$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$usadas = harvests_2025[['species_id']].drop_duplicates()
m = species.merge(usadas, on='species_id', how='left', indicator=True)
resultado = ...$q$, null, null, array[$q$py.anti-join$q$, $q$py.merge$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-merge-m2-e4$q$, $q$py-merge-m2$q$, null, 4, $q$Qual é o valor médio colhido por coletor em cada guild? Some value de harvests por collector_id, junte a TODOS os coletores de collectors (quem não colheu conta como 0) e calcule a média por guild. Devolva guild e media_valor (arredondada a 2 casas).$q$, array[$q$guild$q$, $q$media_valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$v = harvests.groupby('collector_id', as_index=False)['value'].sum()
m = collectors.merge(v, on='collector_id', how=...)
m['value'] = ...
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.nulls$q$, $q$py.groupby$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-merge-m2-e5$q$, $q$py-merge-m2$q$, null, 5, $q$Compare os dois períodos para TODAS as espécies do catálogo species: kg_2025 (soma de kg em harvests_2025) e kg_2026 (soma de kg em harvests), com 0 quando a espécie não foi colhida no período. Devolva species_id, name, kg_2025 e kg_2026, arredondados a 2 casas.$q$, array[$q$species_id$q$, $q$name$q$, $q$kg_2025$q$, $q$kg_2026$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$k25 = harvests_2025.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2025'})
k26 = ...
m = species[['species_id', 'name']].merge(k25, ...).merge(k26, ...)
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.nulls$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-merge-m2-e6$q$, $q$py-merge-m2$q$, null, 6, $q$Quais vendedores nunca tiveram uma venda devolvida? Devolva seller_id e name dos vendedores de sellers cujas vendas (sales) não aparecem em returns.$q$, array[$q$seller_id$q$, $q$name$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.merge$q$, $q$py.anti-join$q$, $q$py.isin-between$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-merge-m3-e1$q$, $q$py-merge-m3$q$, null, 1, $q$Empilhe harvests_2025 e harvests com pd.concat e calcule, para cada collector_id, o valor total (soma de value) somando os dois períodos. Devolva collector_id e valor_total.$q$, array[$q$collector_id$q$, $q$valor_total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
resultado = ...$q$, null, null, array[$q$py.concat$q$, $q$py.groupby$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-merge-m3-e2$q$, $q$py-merge-m3$q$, null, 2, $q$No reino, junte sales, stores e products para calcular o faturamento (soma de total) por region da loja e category do produto. Devolva region, category e faturamento, uma linha por combinação existente.$q$, array[$q$region$q$, $q$category$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$m = (sales
     .merge(stores[['store_id', 'region']], on='store_id')
     .merge(...))
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 20, array[]::text[]),
  ($q$py-merge-m3-e3$q$, $q$py-merge-m3$q$, null, 3, $q$Empilhe harvests_2025 e harvests com pd.concat, marcando cada linha com a coluna periodo ("2025" para harvests_2025 e "2026" para harvests, como texto). Devolva periodo, colheitas (quantidade de linhas) e valor (soma de value, arredondada a 2 casas).$q$, array[$q$periodo$q$, $q$colheitas$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo=...)], ignore_index=True)
resultado = todas.groupby('periodo', as_index=False).agg(...)$q$, null, null, array[$q$py.concat$q$, $q$py.named-agg$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-merge-m3-e4$q$, $q$py-merge-m3$q$, null, 4, $q$Empilhe harvests_2025 e harvests, junte com species (merge interno: colheitas fora do catálogo ficam de fora) e calcule o valor total dos dois períodos por category. Devolva category e valor (arredondado a 2 casas).$q$, array[$q$category$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
m = todas.merge(species[['species_id', 'category']], on='species_id')
resultado = ...$q$, null, null, array[$q$py.concat$q$, $q$py.merge$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-merge-m3-e5$q$, $q$py-merge-m3$q$, null, 5, $q$No reino, junte sales com customers e stores (as duas têm city e name: cuidado com os sufixos) e calcule, por region da loja, o percentual (0 a 100, 2 casas) das vendas em que a cidade do cliente é a mesma cidade da loja. Clientes sem cidade contam como venda não local. Devolva region e pct_local.$q$, array[$q$region$q$, $q$pct_local$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$m = (sales
     .merge(customers[['customer_id', 'city']], on='customer_id')
     .merge(stores[['store_id', 'city', 'region']], on='store_id', suffixes=('_cliente', '_loja')))
m['local'] = ...
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.share-of-total$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-merge-m3-e6$q$, $q$py-merge-m3$q$, null, 6, $q$Você tem vendas do 1º trimestre e vendas do 2º trimestre em duas tabelas com as mesmas colunas e quer o faturamento por loja do semestre. Qual é a abordagem correta?$q$, array[]::text[], false, null, $q$hard$q$, $q$choice$q$, $q$["Usar merge com how=\"outer\" sem informar a chave","Agrupar cada tabela e subtrair os resultados","Empilhar as duas com pd.concat e depois agrupar por loja","Juntar as duas com merge por store_id e somar as colunas"]$q$::jsonb, null, null, null, null, null, array[$q$py.concat$q$, $q$py.merge$q$]::text[], 3, null, null),
  ($q$py-merge-m4-e1$q$, $q$py-merge-m4$q$, null, 1, $q$Junte harvests com collectors (para a guild) e com species (para a category). Devolva guild, category e valor (soma de value, arredondada a 2 casas), uma linha por combinação existente.$q$, array[$q$guild$q$, $q$category$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$m = (harvests
     .merge(collectors[['collector_id', 'guild']], on='collector_id')
     .merge(...))
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-merge-m4-e2$q$, $q$py-merge-m4$q$, null, 2, $q$Quem colhe longe de casa? Junte harvests com collectors (name e home_zone) e calcule, para cada coletor, o percentual (0 a 100, 2 casas) das suas colheitas feitas numa zona diferente da sua home_zone. Devolva name e pct_fora.$q$, array[$q$name$q$, $q$pct_fora$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$m = harvests.merge(collectors[['collector_id', 'name', 'home_zone']], on='collector_id')
m['fora'] = ...
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.share-of-total$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-merge-m4-e3$q$, $q$py-merge-m4$q$, null, 3, $q$No reino, junte sales com sellers e com stores para ver o faturamento de cada vendedor com o nome da sua loja. sellers e stores têm a coluna name: use suffixes (ou renomeie) para não confundir. Devolva vendedor (nome do vendedor), loja (nome da loja) e faturamento (soma de total).$q$, array[$q$vendedor$q$, $q$loja$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$m = (sales
     .merge(sellers[['seller_id', 'name']], on='seller_id')
     .merge(stores[['store_id', 'name']], on='store_id', suffixes=(...)))
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-merge-m4-e4$q$, $q$py-merge-m4$q$, null, 4, $q$O tesoureiro quer saber qual tier de cliente mais devolve dinheiro. Junte sales com customers (tier) e, por tier, calcule o faturamento (soma de total) e, separadamente, as devoluções (returns ligadas às vendas): devolucoes (quantidade) e reembolso (soma de refund). Junte os dois resumos e devolva tier, devolucoes, reembolso e pct_reembolsado (reembolso / faturamento * 100, 2 casas).$q$, array[$q$tier$q$, $q$devolucoes$q$, $q$reembolso$q$, $q$pct_reembolsado$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$st = sales.merge(customers[['customer_id', 'tier']], on='customer_id')
fat = st.groupby('tier', as_index=False)['total'].sum()
dev = returns.merge(st[['sale_id', 'tier']], on='sale_id').groupby('tier', as_index=False).agg(...)
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.business-metric$q$, $q$py.named-agg$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-merge-m4-e5$q$, $q$py-merge-m4$q$, null, 5, $q$Quanto cada loja depende dos clientes "ouro"? Junte sales com customers (tier) e stores (name) e calcule, para cada loja, o percentual (0 a 100, 2 casas) do seu faturamento (soma de total) que veio de clientes do tier "ouro". Devolva name (nome da loja) e pct_ouro.$q$, array[$q$name$q$, $q$pct_ouro$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(stores[['store_id', 'name']], on='store_id')
m['ouro'] = m['total'].where(m['tier'] == 'ouro', 0)
resultado = ...$q$, null, null, array[$q$py.merge$q$, $q$py.share-of-total$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-merge-m4-e6$q$, $q$py-merge-m4$q$, null, 6, $q$Em cada region das lojas, qual category de produto mais fatura (soma de total)? Junte sales com products e stores e devolva region e category da categoria líder de cada região.$q$, array[$q$region$q$, $q$category$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.merge$q$, $q$py.groupby$q$, $q$py.top-n$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-merge-m5-e1$q$, $q$py-merge-m5$q$, null, 1, $q$Para pegar o nome do vendedor, um colega juntou sales com sellers usando só store_id (cada loja tem 2 vendedores) e o faturamento dobrou. Calcule total_errado (soma de total depois do merge por store_id) e total_certo (soma de total depois do merge pela chave certa, seller_id). Devolva um DataFrame de uma linha com total_errado e total_certo.$q$, array[$q$total_errado$q$, $q$total_certo$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$errado = sales.merge(sellers[['store_id', 'name']], on='store_id')
certo = sales.merge(sellers[['seller_id', 'name']], on=...)
resultado = pd.DataFrame({'total_errado': [...], 'total_certo': [...]})$q$, null, null, array[$q$py.merge-validate$q$, $q$py.merge$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-merge-m5-e2$q$, $q$py-merge-m5$q$, null, 2, $q$O merge interno de harvests com species some com as colheitas de espécies fora do catálogo, e o valor total da floresta encolhe. Calcule o valor colhido (soma de value, 2 casas) por category mantendo TODAS as colheitas: as que não têm espécie no catálogo entram na categoria "Sem catálogo". Devolva category e valor.$q$, array[$q$category$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$m = harvests.merge(species[['species_id', 'category']], on='species_id')  # o colega usou o merge interno
resultado = m.groupby('category', as_index=False)['value'].sum()$q$, null, null, array[$q$py.merge$q$, $q$py.nulls$q$, $q$py.anti-join$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-merge-m5-e3$q$, $q$py-merge-m5$q$, null, 3, $q$Chave suja não casa: juntar field_log direto com collectors pelo nome perde a maior parte dos registros, porque o caderno tem espaços e maiúsculas tortas. Sem as duplicatas exatas, padronize collector (strip + title), junte com collectors (left_on="collector", right_on="name") para obter a guild e conte os registros por guilda. Devolva guild e registros.$q$, array[$q$guild$q$, $q$registros$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
# sem padronizar, poucos nomes casam:
m = fl.merge(collectors[['name', 'guild']], left_on='collector', right_on='name')
resultado = m.groupby('guild').size().reset_index(name='registros')$q$, null, null, array[$q$py.merge$q$, $q$py.text-clean$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-merge-m5-e4$q$, $q$py-merge-m5$q$, null, 4, $q$A planilha de metas chegou com store_id como texto, e o merge com o faturamento falha ("You are trying to merge on int64 and object columns"). Use a tabela do código inicial, converta store_id para inteiro e compare com o faturamento real (soma de total por store_id). Devolva store_id, faturamento, meta e pct_meta (faturamento / meta * 100, 2 casas).$q$, array[$q$store_id$q$, $q$faturamento$q$, $q$meta$q$, $q$pct_meta$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, $q${"table":{"caption":"Metas do semestre (store_id veio como texto)","columns":["store_id","meta"],"rows":[["1",5000],["2",6500],["3",8000],["4",6000],["5",5500],["6",4500]]}}$q$::jsonb, null, $q$metas = pd.DataFrame({'store_id': ['1', '2', '3', '4', '5', '6'], 'meta': [5000, 6500, 8000, 6000, 5500, 4500]})
fat = sales.groupby('store_id', as_index=False)['total'].sum()
m = fat.merge(metas, on='store_id')  # erro: int64 x object
resultado = ...$q$, null, null, array[$q$py.type-convert$q$, $q$py.merge$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-merge-m5-e5$q$, $q$py-merge-m5$q$, null, 5, $q$Para TODOS os coletores de collectors, conte as colheitas de espécies da categoria "Resina" (quem não colheu resina aparece com 0). O colega fez o merge left e só DEPOIS filtrou category == "Resina", e o filtro apagou quem não tinha par. Filtre as colheitas antes e só então junte. Devolva collector_id, name e colheitas_resina.$q$, array[$q$collector_id$q$, $q$name$q$, $q$colheitas_resina$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$m = collectors[['collector_id', 'name']].merge(harvests, on='collector_id', how='left').merge(species[['species_id', 'category']], on='species_id', how='left')
m = m[m['category'] == 'Resina']  # o filtro depois do left some com quem tem 0
resultado = m.groupby(['collector_id', 'name']).size().reset_index(name='colheitas_resina')$q$, null, null, array[$q$py.merge$q$, $q$py.mask$q$, $q$py.nulls$q$]::text[], 3, 10, array[]::text[]),
  ($q$py-merge-m5-e6$q$, $q$py-merge-m5$q$, null, 6, $q$Compare o kg por zona e espécie entre os dois períodos: para cada combinação de zone e species_id que apareceu em harvests_2025 OU em harvests, devolva zone, species_id, kg_2025 e kg_2026 (somas de kg, 2 casas, 0 quando a combinação não existe no período).$q$, array[$q$zone$q$, $q$species_id$q$, $q$kg_2025$q$, $q$kg_2026$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.merge$q$, $q$py.merge-validate$q$, $q$py.nulls$q$]::text[], 3, 50, array[]::text[]),
  ($q$py-dates-m1-e1$q$, $q$py-dates-m1$q$, null, 1, $q$Calcule o faturamento (soma de total) de sales por número do mês de sale_date (1 a 6). Devolva mes e faturamento.$q$, array[$q$mes$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$sales['mes'] = sales['sale_date'].dt....
resultado = ...$q$, null, null, array[$q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-dates-m1-e2$q$, $q$py-dates-m1$q$, null, 2, $q$Conte as colheitas de harvests por dia da semana de harvest_date, usando o número do dia (0 = segunda, 6 = domingo, como em dt.dayofweek). Devolva dia_semana e colheitas.$q$, array[$q$dia_semana$q$, $q$colheitas$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$harvests['dia_semana'] = harvests['harvest_date'].dt....
resultado = ...$q$, null, null, array[$q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 7, array[]::text[]),
  ($q$py-dates-m1-e3$q$, $q$py-dates-m1$q$, null, 3, $q$Calcule o faturamento (soma de total) de sales por trimestre de sale_date (dt.quarter: 1 ou 2). Devolva trimestre e faturamento, arredondado a 2 casas.$q$, array[$q$trimestre$q$, $q$faturamento$q$]::text[], false, $q$kingdom$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$sales['trimestre'] = sales['sale_date'].dt....
resultado = ...$q$, null, null, array[$q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-dates-m1-e4$q$, $q$py-dates-m1$q$, null, 4, $q$Quantos coletores diferentes trabalharam em cada mês? Conte os collector_id distintos de harvests por número do mês de harvest_date (1 a 6). Devolva mes e coletores.$q$, array[$q$mes$q$, $q$coletores$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$harvests['mes'] = harvests['harvest_date'].dt.month
resultado = harvests.groupby('mes')['collector_id']....$q$, null, null, array[$q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-dates-m1-e5$q$, $q$py-dates-m1$q$, null, 5, $q$Os alquimistas encomendam mais caro no fim de semana? Classifique cada pedido de orders pelo dia da semana de ordered_on: "fim de semana" se for sábado ou domingo (dt.dayofweek 5 ou 6) e "dia útil" caso contrário. Devolva tipo, pedidos (quantidade) e ticket_medio (média de amount, 2 casas).$q$, array[$q$tipo$q$, $q$pedidos$q$, $q$ticket_medio$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fds = orders['ordered_on'].dt.dayofweek >= 5
orders['tipo'] = np.where(fds, ..., ...)
resultado = ...$q$, null, null, array[$q$py.datetime$q$, $q$py.named-agg$q$, $q$py.conditionals$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-dates-m1-e6$q$, $q$py-dates-m1$q$, null, 6, $q$Em que dia da semana a floresta colhe mais? Extraia o dia da semana de harvest_date (dt.dayofweek, 0 é segunda-feira) e devolva dia_semana e colheitas (quantidade de colheitas) para os sete dias.$q$, array[$q$dia_semana$q$, $q$colheitas$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 7, array[]::text[]),
  ($q$py-dates-m2-e1$q$, $q$py-dates-m2$q$, null, 1, $q$Calcule o valor colhido (soma de value) por mês de harvest_date, com o mês como texto no formato "AAAA-MM" (ex.: "2026-01"; dt.to_period("M") ou dt.strftime("%Y-%m")). Devolva mes e valor.$q$, array[$q$mes$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$harvests['mes'] = harvests['harvest_date'].dt.to_period('M')
resultado = ...$q$, null, null, array[$q$py.resample$q$, $q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-dates-m2-e2$q$, $q$py-dates-m2$q$, null, 2, $q$Use resample semanal ("W", semanas terminando no domingo) sobre ordered_on de orders para somar amount por semana. Devolva semana (a data do domingo que fecha a semana) e total, incluindo semanas sem pedidos com total 0.$q$, array[$q$semana$q$, $q$total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = orders.resample('W', on='ordered_on')['amount']...$q$, null, null, array[$q$py.resample$q$]::text[], 3, 24, array[]::text[]),
  ($q$py-dates-m2-e3$q$, $q$py-dates-m2$q$, null, 3, $q$Sem os pedidos cancelados (status "cancelado"), calcule por mês de ordered_on (texto "AAAA-MM") a quantidade de pedidos e o valor (soma de amount, 2 casas). Devolva mes, pedidos e valor.$q$, array[$q$mes$q$, $q$pedidos$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$o = orders[orders['status'] != 'cancelado'].copy()
o['mes'] = o['ordered_on'].dt.strftime(...)
resultado = ...$q$, null, null, array[$q$py.datetime$q$, $q$py.named-agg$q$, $q$py.mask$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-dates-m2-e4$q$, $q$py-dates-m2$q$, null, 4, $q$Use resample semanal ("W", semanas terminando no domingo) sobre harvest_date de harvests para contar as colheitas por semana, incluindo as semanas sem colheita (0). Devolva semana (o domingo que fecha a semana) e colheitas.$q$, array[$q$semana$q$, $q$colheitas$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = harvests.resample('W', on='harvest_date')....$q$, null, null, array[$q$py.resample$q$]::text[], 3, 26, array[]::text[]),
  ($q$py-dates-m2-e5$q$, $q$py-dates-m2$q$, null, 5, $q$Semanas fortes: some kg de harvests por semana (resample "W", semanas vazias contam 0) e devolva só as semanas cujo total supera a média semanal (a média inclui as semanas vazias). Colunas: semana e kg (arredondado a 2 casas).$q$, array[$q$semana$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$s = harvests.resample('W', on='harvest_date')['kg'].sum()
resultado = ...$q$, null, null, array[$q$py.resample$q$, $q$py.mask$q$]::text[], 3, 11, array[]::text[]),
  ($q$py-dates-m2-e6$q$, $q$py-dates-m2$q$, null, 6, $q$Variação semanal de kg: some kg de harvests por semana (resample "W") e devolva, para cada semana a partir da segunda, a diferença em kg para a semana anterior (diff). Colunas harvest_date (fim da semana) e variacao, 2 casas.$q$, array[$q$harvest_date$q$, $q$variacao$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.resample$q$, $q$py.datetime$q$, $q$py.date-math$q$]::text[], 3, 25, array[]::text[]),
  ($q$py-dates-m3-e1$q$, $q$py-dates-m3$q$, null, 1, $q$Para os pedidos entregues (status "entregue"), calcule em dias inteiros o tempo entre ordered_on e delivered_on. Devolva order_id e dias.$q$, array[$q$order_id$q$, $q$dias$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt....
resultado = ...$q$, null, null, array[$q$py.date-math$q$, $q$py.mask$q$]::text[], 3, 50, array[]::text[]),
  ($q$py-dates-m3-e2$q$, $q$py-dates-m3$q$, null, 2, $q$Para os pedidos entregues, calcule o prazo médio de entrega em dias (delivered_on - ordered_on) por client. Devolva client e media_dias, do cliente mais rápido (menor média) para o mais lento.$q$, array[$q$client$q$, $q$media_dias$q$]::text[], true, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$e = orders[orders['status'] == 'entregue'].copy()
# calcule os dias, agrupe por client e ordene
resultado = ...$q$, null, null, array[$q$py.date-math$q$, $q$py.groupby$q$, $q$py.sort$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-dates-m3-e3$q$, $q$py-dates-m3$q$, null, 3, $q$Pedidos em aberto: para os pedidos com status "pendente" ou "em trânsito", calcule há quantos dias inteiros estão abertos na data de referência 2026-06-30 (referência - ordered_on). Devolva order_id e dias_aberto.$q$, array[$q$order_id$q$, $q$dias_aberto$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$ref = pd.Timestamp('2026-06-30')
a = orders[orders['status'].isin([...])].copy()
a['dias_aberto'] = ...
resultado = ...$q$, null, null, array[$q$py.date-math$q$, $q$py.isin-between$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-dates-m3-e4$q$, $q$py-dates-m3$q$, null, 4, $q$Onde está a demora? Para os pedidos entregues, separe o prazo em duas partes: despacho (shipped_on - ordered_on) e transporte (delivered_on - shipped_on), em dias. Devolva um DataFrame de uma linha com despacho_medio e transporte_medio (médias em dias, 2 casas).$q$, array[$q$despacho_medio$q$, $q$transporte_medio$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$e = orders[orders['status'] == 'entregue'].copy()
despacho = (e['shipped_on'] - e['ordered_on']).dt.days
transporte = ...
resultado = pd.DataFrame({...})$q$, null, null, array[$q$py.date-math$q$, $q$py.dataframe$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-dates-m3-e5$q$, $q$py-dates-m3$q$, null, 5, $q$O contrato promete entrega em até 9 dias: o prazo de cada pedido é ordered_on + 9 dias (pd.Timedelta). Para os pedidos entregues depois do prazo, devolva order_id, client e dias_atraso (delivered_on - prazo, em dias inteiros).$q$, array[$q$order_id$q$, $q$client$q$, $q$dias_atraso$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$e = orders[orders['status'] == 'entregue'].copy()
e['prazo'] = e['ordered_on'] + pd.Timedelta(days=...)
resultado = ...$q$, null, null, array[$q$py.date-math$q$, $q$py.mask$q$]::text[], 3, 25, array[]::text[]),
  ($q$py-dates-m3-e6$q$, $q$py-dates-m3$q$, null, 6, $q$Classifique os pedidos entregues de orders por faixa de prazo (dias entre ordered_on e delivered_on): "até 7" (de 1 a 7 dias), "8 a 10" e "mais de 10". Use pd.cut e devolva faixa e pedidos (quantidade em cada faixa).$q$, array[$q$faixa$q$, $q$pedidos$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.date-math$q$, $q$py.groupby$q$, $q$py.new-columns$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-dates-m4-e1$q$, $q$py-dates-m4$q$, null, 1, $q$Pedir em certo dia da semana atrasa a entrega? Para os pedidos entregues de orders, calcule o prazo em dias (delivered_on - ordered_on) e a média por dia da semana de ordered_on (dt.dayofweek, 0 = segunda). Devolva dia_semana e prazo_medio (2 casas).$q$, array[$q$dia_semana$q$, $q$prazo_medio$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$e = orders[orders['status'] == 'entregue'].copy()
e['dia_semana'] = e['ordered_on'].dt....
e['dias'] = ...
resultado = ...$q$, null, null, array[$q$py.date-math$q$, $q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 7, array[]::text[]),
  ($q$py-dates-m4-e2$q$, $q$py-dates-m4$q$, null, 2, $q$Há quanto tempo cada coletor trabalha na temporada? Para cada coletor de harvests, ache a primeira e a última harvest_date e calcule dias_ativo (última - primeira, em dias). Junte com collectors para mostrar o nome. Devolva name, primeira, ultima e dias_ativo.$q$, array[$q$name$q$, $q$primeira$q$, $q$ultima$q$, $q$dias_ativo$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$g = harvests.groupby('collector_id', as_index=False).agg(primeira=('harvest_date', 'min'), ultima=(...))
g['dias_ativo'] = ...
resultado = ...$q$, null, null, array[$q$py.date-math$q$, $q$py.named-agg$q$, $q$py.merge$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-dates-m4-e3$q$, $q$py-dates-m4$q$, null, 3, $q$No caderno de campo, logged_on é texto. Sem as duplicatas exatas, padronize collector (strip + title), converta logged_on com pd.to_datetime (as datas vazias viram NaT) e calcule, para cada coletor, quantos dias se passaram do seu último registro até 2026-05-31. Devolva collector e dias_sem_registro.$q$, array[$q$collector$q$, $q$dias_sem_registro$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$fl = field_log.drop_duplicates()
fl['collector'] = fl['collector'].str.strip().str.title()
fl['logged_on'] = pd.to_datetime(fl['logged_on'])
ultimo = ...
resultado = ...$q$, null, null, array[$q$py.type-convert$q$, $q$py.text-clean$q$, $q$py.date-math$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-dates-m4-e4$q$, $q$py-dates-m4$q$, null, 4, $q$Quanto tempo os clientes levam para devolver? Junte returns com sales (sale_date) e products (category) e calcule, para cada devolução, os dias entre sale_date e returned_on. Devolva category e dias_medio (média por categoria, 2 casas).$q$, array[$q$category$q$, $q$dias_medio$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$m = (returns
     .merge(sales[['sale_id', 'sale_date', 'product_id']], on='sale_id')
     .merge(products[['product_id', 'category']], on='product_id'))
m['dias'] = ...
resultado = ...$q$, null, null, array[$q$py.date-math$q$, $q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 5, array[]::text[]),
  ($q$py-dates-m4-e5$q$, $q$py-dates-m4$q$, null, 5, $q$Recência por tier: para cada cliente que comprou, calcule há quantos dias foi a sua compra mais recente na data de referência 2026-06-30 (referência - última sale_date). Junte com customers e devolva tier e recencia_media (média em dias, 2 casas).$q$, array[$q$tier$q$, $q$recencia_media$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$u = sales.groupby('customer_id', as_index=False)['sale_date'].max()
u['recencia'] = ...
resultado = ...$q$, null, null, array[$q$py.date-math$q$, $q$py.merge$q$, $q$py.business-metric$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-dates-m4-e6$q$, $q$py-dates-m4$q$, null, 6, $q$Faturamento acumulado do reino: calcule o faturamento (soma de total) por mês de sale_date (texto "AAAA-MM", em ordem cronológica) e, ao lado, o acumulado desde janeiro. Devolva mes, faturamento e acumulado (2 casas).$q$, array[$q$mes$q$, $q$faturamento$q$, $q$acumulado$q$]::text[], false, $q$kingdom$q$, $q$hard$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.datetime$q$, $q$py.groupby$q$, $q$py.business-metric$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-dates-m5-e1$q$, $q$py-dates-m5$q$, null, 1, $q$Um colega contou as colheitas de fim de semana com dt.dayofweek em [6, 7], achando que a semana vai de 1 a 7. Em dt.dayofweek, segunda é 0 e domingo é 6. Conte as colheitas de harvests feitas no sábado ou no domingo do jeito certo e calcule o percentual (0 a 100, 2 casas) sobre o total de colheitas. Devolva um DataFrame de uma linha com colheitas_fds e pct_fds.$q$, array[$q$colheitas_fds$q$, $q$pct_fds$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$d = harvests['harvest_date'].dt.dayofweek
fds = d.isin([6, 7])  # o colega errou a numeração
resultado = pd.DataFrame({'colheitas_fds': [fds.sum()], 'pct_fds': [...]})$q$, null, null, array[$q$py.datetime$q$, $q$py.isin-between$q$, $q$py.share-of-total$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-dates-m5-e2$q$, $q$py-dates-m5$q$, null, 2, $q$Para filtrar março, um colega usou harvest_date > "2026-03-01" e harvest_date < "2026-03-31" e perdeu as colheitas dos dias 1 e 31. Filtre março inteiro (do dia 1 ao dia 31, inclusive) e devolva um DataFrame de uma linha com colheitas (quantidade) e valor (soma de value, 2 casas).$q$, array[$q$colheitas$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$h = harvests[(harvests['harvest_date'] > '2026-03-01') & (harvests['harvest_date'] < '2026-03-31')]  # limites errados
resultado = pd.DataFrame({'colheitas': [len(h)], 'valor': [round(h['value'].sum(), 2)]})$q$, null, null, array[$q$py.isin-between$q$, $q$py.datetime$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-dates-m5-e3$q$, $q$py-dates-m5$q$, null, 3, $q$Empilhe harvests_2025 (jul-dez/2025) e harvests (jan-jun/2026) e calcule o valor colhido (soma de value, 2 casas) por mês. Agrupar por dt.month poria janeiro de 2026 antes de julho de 2025: use o mês com ano (texto "AAAA-MM"). Devolva mes e valor em ordem cronológica.$q$, array[$q$mes$q$, $q$valor$q$]::text[], true, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$todas = pd.concat([harvests_2025, harvests], ignore_index=True)
todas['mes'] = todas['harvest_date'].dt.month  # perde o ano
resultado = todas.groupby('mes', as_index=False)['value'].sum()$q$, null, null, array[$q$py.resample$q$, $q$py.concat$q$, $q$py.sort$q$]::text[], 3, 12, array[]::text[]),
  ($q$py-dates-m5-e4$q$, $q$py-dates-m5$q$, null, 4, $q$Meses não têm todos 30 dias. Calcule, por mês de harvest_date (dt.to_period("M")), o kg colhido por dia: soma de kg dividida pelo número de dias daquele mês (dt.days_in_month: fevereiro de 2026 tem 28, janeiro tem 31), arredondado a 2 casas. Devolva mes (texto "AAAA-MM") e kg_por_dia.$q$, array[$q$mes$q$, $q$kg_por_dia$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$h = harvests.copy()
h['mes'] = h['harvest_date'].dt.to_period('M')
g = h.groupby('mes', as_index=False)['kg'].sum()
g['kg_por_dia'] = g['kg'] / 30  # nem todo mês tem 30 dias
resultado = ...$q$, null, null, array[$q$py.resample$q$, $q$py.date-math$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-dates-m5-e5$q$, $q$py-dates-m5$q$, null, 5, $q$Quantos pedidos os alquimistas fazem por semana, em média? Agrupar por semana só enxerga as semanas COM pedido e superestima a média. Use resample semanal ("W") sobre ordered_on de orders para contar os pedidos de cada semana, incluindo as semanas vazias com 0, e tire a média. Devolva um DataFrame de uma linha com media_semanal (2 casas).$q$, array[$q$media_semanal$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$semanas = orders.groupby(orders['ordered_on'].dt.to_period('W')).size()  # ignora semanas sem pedido
resultado = pd.DataFrame({'media_semanal': [round(semanas.mean(), 2)]})$q$, null, null, array[$q$py.resample$q$, $q$py.business-metric$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-dates-m5-e6$q$, $q$py-dates-m5$q$, null, 6, $q$O caderno traz as datas ["03/04/2026", "05/06/2026", "07/08/2026"] no formato dia/mês/ano. O código inicial leu como mês/dia e devolveu os meses 3, 5 e 7. Corrija e devolva uma coluna mes com o mês verdadeiro de cada data.$q$, array[$q$mes$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$datas = pd.Series(['03/04/2026', '05/06/2026', '07/08/2026'])
d = pd.to_datetime(datas, format='%m/%d/%Y')
resultado = pd.DataFrame({'mes': d.dt.month})$q$, null, null, array[$q$py.datetime$q$, $q$py.debug$q$, $q$py.type-convert$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m1-e1$q$, $q$py-io-m1$q$, null, 1, $q$O posto do Bosque enviou o arquivo abaixo (já guardado na variável dados no código inicial). Leia-o com pd.read_csv e io.StringIO e devolva zone e kg das colheitas com mais de 5 kg.$q$, array[$q$zone$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$import io
dados = """harvest_id,zone,kg,value
901,Bosque Norte,4.5,191.25
902,Vale Sombrio,7.2,633.60
903,Pântano Antigo,2.8,602.00
904,Bosque Norte,11.0,467.50
905,Clareira Dourada,6.4,
"""
df = ...
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.mask$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m1-e2$q$, $q$py-io-m1$q$, null, 2, $q$O posto do Vale grava o cadastro com ponto e vírgula entre os campos (texto na variável dados). Leia o arquivo e devolva um DataFrame de uma linha com as colunas colunas (quantas colunas o arquivo tem) e linhas (quantas linhas de dados).$q$, array[$q$colunas$q$, $q$linhas$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$import io
dados = """coletor_id;nome;guilda;entrada
1;Ayla Musgo;Raiz;2023-02-14
2;Bento Carvalho;Copa;2022-08-03
3;Cora Samambaia;Musgo;2024-01-20
4;Davi Junco;Raiz;2021-11-09
"""
df = pd.read_csv(io.StringIO(dados))
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.dataframe$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m1-e3$q$, $q$py-io-m1$q$, null, 3, $q$O arquivo de colheitas (variável dados) é grande demais para olhar tudo. Leia apenas as colunas harvest_id e kg e apenas as 3 primeiras linhas de dados, direto no read_csv (sem ler tudo e cortar depois).$q$, array[$q$harvest_id$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$import io
dados = """harvest_id,zone,kg,value
901,Bosque Norte,4.5,191.25
902,Vale Sombrio,7.2,633.60
903,Pântano Antigo,2.8,602.00
904,Bosque Norte,11.0,467.50
905,Clareira Dourada,6.4,
"""
resultado = pd.read_csv(io.StringIO(dados), ...)$q$, null, null, array[$q$py.io$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m1-e4$q$, $q$py-io-m1$q$, null, 4, $q$Um posto antigo manda o arquivo sem linha de cabeçalho e com ponto e vírgula (variável dados: harvest_id; zone; kg). Leia dando você mesmo os nomes harvest_id, zone e kg e devolva as colheitas com mais de 4 kg.$q$, array[$q$harvest_id$q$, $q$zone$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$import io
dados = """901;Bosque Norte;4.5
902;Vale Sombrio;7.2
903;Pântano Antigo;2.8
904;Bosque Norte;11.0
"""
df = pd.read_csv(io.StringIO(dados), sep=';', ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.mask$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m1-e5$q$, $q$py-io-m1$q$, null, 5, $q$Leia o arquivo de colheitas (variável dados) usando harvest_id como índice do DataFrame (parâmetro index_col) e use loc para devolver as colheitas 903 e 904 com todas as colunas.$q$, array[$q$harvest_id$q$, $q$zone$q$, $q$kg$q$, $q$value$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$import io
dados = """harvest_id,zone,kg,value
901,Bosque Norte,4.5,191.25
902,Vale Sombrio,7.2,633.60
903,Pântano Antigo,2.8,602.00
904,Bosque Norte,11.0,467.50
905,Clareira Dourada,6.4,
"""
df = pd.read_csv(io.StringIO(dados), ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.select$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-io-m1-e6$q$, $q$py-io-m1$q$, null, 6, $q$Um arquivo de campo tem uma localização com vírgula dentro de aspas. A linha 1 é: 1,"Bosque Norte, ala B",3.5. Quantos campos o pandas enxerga nela com pd.read_csv, e quantos obteria quem separasse o texto com linha.split(",")?$q$, array[]::text[], false, null, $q$easy$q$, $q$choice$q$, $q$["read_csv: 3 campos; split(\",\"): 4 pedaços","read_csv: 4 campos; split(\",\"): 3 pedaços","Os dois obtêm 3","Os dois obtêm 4"]$q$::jsonb, $q${"code":{"language":"text","source":"log_id,local,kg\n1,\"Bosque Norte, ala B\",3.5\n2,Vale Sombrio,4.0\n"}}$q$::jsonb, null, null, null, null, array[$q$py.io$q$, $q$py.strings$q$]::text[], 3, null, null),
  ($q$py-io-m2-e1$q$, $q$py-io-m2$q$, null, 1, $q$O posto envia pesos como "12,5" (vírgula decimal) e separa os campos com ponto e vírgula (variável dados). Leia o arquivo corretamente e devolva, por posto, o kg total (kg_total). Devolva posto e kg_total.$q$, array[$q$posto$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
dados = """posto;data;kg
Vale;03/06/2026;12,5
Vale;04/06/2026;7,25
Norte;04/06/2026;3,4
"""
df = pd.read_csv(io.StringIO(dados), sep=';')
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.groupby$q$, $q$py.type-convert$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-io-m2-e2$q$, $q$py-io-m2$q$, null, 2, $q$A tabela de preços usa o padrão brasileiro: "2.150,50" é duas mil, cento e cinquenta reais e cinquenta centavos (variável dados, separador ";"). Leia declarando as duas convenções e devolva o valor total dos três produtos, arredondado a 2 casas.$q$, array[$q$valor_total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
dados = """produto;valor
Trufa-sombria;2.150,50
Resina-âmbar;1.250,00
Seiva-azul;642,00
"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.type-convert$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m2-e3$q$, $q$py-io-m2$q$, null, 3, $q$No caderno do posto, "n/d" e "-" significam peso não medido (variável dados). Leia o arquivo tratando esses dois textos como nulos e devolva, para cada coluna, quantos nulos ela tem (colunas coluna e nulos).$q$, array[$q$coluna$q$, $q$nulos$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
dados = """especie,kg,nota
Musgo-lunar,4.2,A
Raiz-de-ferro,n/d,B
Baga-noturna,-,
Seiva-azul,3.0,n/d
"""
df = pd.read_csv(io.StringIO(dados))
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.nulls$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m2-e4$q$, $q$py-io-m2$q$, null, 4, $q$Os códigos de espécie têm sempre 3 caracteres, com zeros à esquerda ("007"), e o sistema rejeita códigos de outro tamanho (variável dados). Leia o arquivo mantendo codigo como texto e devolva codigo e tamanho (quantidade de caracteres do código lido).$q$, array[$q$codigo$q$, $q$tamanho$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
dados = """codigo,especie,kg
007,Musgo-lunar,4.2
012,Raiz-de-ferro,3.1
105,Baga-noturna,5.0
"""
df = pd.read_csv(io.StringIO(dados))
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.dtypes$q$, $q$py.strings$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m2-e5$q$, $q$py-io-m2$q$, null, 5, $q$As datas do posto estão no padrão brasileiro dia/mês/ano (variável dados). Leia o arquivo convertendo data para data de verdade já na leitura e devolva mes (número do mês) e kg (soma do mês).$q$, array[$q$mes$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
dados = """data,kg
03/04/2026,5.0
05/04/2026,6.5
02/05/2026,4.0
07/05/2026,8.0
11/06/2026,2.5
"""
df = pd.read_csv(io.StringIO(dados), ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m2-e6$q$, $q$py-io-m2$q$, null, 6, $q$Leia o relatório do posto Vale (variável dados: separador ";", vírgula decimal, ponto de milhar, "n/d" como nulo, datas dia/mês/ano). Calcule valor = kg x preco_kg de cada linha, ligue com species pelo nome da espécie (coluna especie do arquivo, name do catálogo) e devolva category e valor (soma, 2 casas). Linhas sem preço entram como valor nulo e não somam.$q$, array[$q$category$q$, $q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
dados = """data;especie;kg;preco_kg
03/06/2026;Sálvia-prateada;12,5;27,90
04/06/2026;Trufa-sombria;1,2;n/d
05/06/2026;Raiz-de-ferro;8,0;33,50
06/06/2026;Resina-âmbar;2,75;1.120,00
"""
df = pd.read_csv(io.StringIO(dados), ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m3-e1$q$, $q$py-io-m3$q$, null, 1, $q$O posto Sul grava em latin-1 (variável bruto, em bytes). Leia com io.BytesIO(bruto) informando o encoding certo e devolva zona e kg das zonas com mais de 2 kg.$q$, array[$q$zona$q$, $q$kg$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
bruto = """zona;kg
Pântano Antigo;2,8
Clareira Dourada;6,4
Vale Sombrio;7,2""".encode('latin-1')
df = pd.read_csv(io.BytesIO(bruto), sep=';', decimal=',', ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.strings$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m3-e2$q$, $q$py-io-m3$q$, null, 2, $q$Depois de uma leitura, a zona "Pântano Antigo" aparece como "PÃ¢ntano Antigo" no DataFrame. O que provavelmente aconteceu?$q$, array[]::text[], false, null, $q$medium$q$, $q$choice$q$, $q$["O arquivo estava corrompido e o texto original não existe mais","Faltou declarar o decimal na leitura","O arquivo foi gravado em UTF-8 e lido como latin-1","O arquivo foi gravado em latin-1 e lido como UTF-8"]$q$::jsonb, $q${"code":{"language":"python","source":"df = pd.read_csv(io.BytesIO(bruto), sep=';', encoding='latin-1')\nprint(df['zona'][0])   # PÃ¢ntano Antigo"}}$q$::jsonb, null, null, null, null, array[$q$py.io$q$, $q$py.interpretation$q$]::text[], 3, null, null),
  ($q$py-io-m3-e3$q$, $q$py-io-m3$q$, null, 3, $q$O relatório do posto Vale (variável dados) traz duas linhas de título antes do cabeçalho e uma linha "Total" no rodapé. Leia só a tabela, pulando o título e o rodapé (skiprows e skipfooter; skipfooter exige engine="python"), e devolva o kg total, arredondado a 2 casas.$q$, array[$q$kg_total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
dados = """Relatório do posto Vale
Emitido em 30/06/2026
especie;kg
Musgo-lunar;4,2
Baga-noturna;3,1
Total;7,3
"""
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.business-metric$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m3-e4$q$, $q$py-io-m3$q$, null, 4, $q$O arquivo do Pântano tem espaços depois das vírgulas e nos nomes das colunas (variável dados). Leia com skipinitialspace=True, limpe os nomes das colunas e devolva zona e kg_total (soma de kg por zona).$q$, array[$q$zona$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import io
dados = """zona , kg , qualidade
 Bosque Norte, 4.5, A
Vale Sombrio, 7.2, B
Bosque Norte, 3.5, A
 Pântano Antigo, 2.8, A
"""
df = pd.read_csv(io.StringIO(dados), ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.text-clean$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m3-e5$q$, $q$py-io-m3$q$, null, 5, $q$Sem usar pd.read_csv, transforme o texto do arquivo (variável dados) em uma lista de dicionários: use splitlines() para separar as linhas, ignore o cabeçalho, quebre cada linha em ";" e converta o kg (vírgula decimal) para float. Monte o DataFrame e devolva zona e kg_total (soma por zona).$q$, array[$q$zona$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$dados = """zona;kg
Bosque Norte;4,5
Vale Sombrio;7,2
Bosque Norte;3,5
"""
linhas = dados.strip().splitlines()
registros = []
for linha in linhas[1:]:
    ...
df = pd.DataFrame(registros)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.loops$q$, $q$py.strings$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-io-m3-e6$q$, $q$py-io-m3$q$, null, 6, $q$O arquivo abaixo é lido com pd.read_csv(io.StringIO(texto), comment="#"). Linhas em branco são ignoradas e linhas que começam com # são comentários. Quantas linhas de dados o DataFrame terá (sem contar o cabeçalho)?$q$, array[]::text[], false, null, $q$medium$q$, $q$answer$q$, null, $q${"code":{"language":"text","source":"# exportado do posto Norte\nzona,kg\nBosque Norte,4.5\n\nVale Sombrio,7.2\n# conferido por Ayla\nBosque Norte,3.5\nClareira Dourada,6.4\n"}}$q$::jsonb, $q$number$q$, null, null, null, array[$q$py.io$q$, $q$py.interpretation$q$]::text[], 3, null, null),
  ($q$py-io-m4-e1$q$, $q$py-io-m4$q$, null, 1, $q$Gere o conteúdo CSV (como texto, com to_csv sem caminho) das 3 primeiras colheitas do Bosque Norte em harvests, só com harvest_id, kg e value e sem a coluna de índice.$q$, array[$q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$resultado = harvests[harvests['zone'] == 'Bosque Norte']...$q$, null, null, array[$q$py.io$q$, $q$py.select$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m4-e2$q$, $q$py-io-m4$q$, null, 2, $q$O financeiro abre os arquivos no Excel em português: precisa de ponto e vírgula entre os campos e vírgula decimal. Gere o texto CSV das 3 primeiras linhas de harvests (harvest_id, kg, value), sem índice, nesse formato.$q$, array[$q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.io$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m4-e3$q$, $q$py-io-m4$q$, null, 3, $q$O sistema do armazém espera as colunas zone e kg das 3 primeiras colheitas de harvests, nessa ordem, sem linha de cabeçalho e sem índice. Gere o texto do CSV.$q$, array[$q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.io$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m4-e4$q$, $q$py-io-m4$q$, null, 4, $q$Gere o JSON (texto) dos coletores 8 e 9 de collectors, com as colunas collector_id e name, como lista de objetos (um por coletor) e sem transformar os acentos em códigos \uXXXX.$q$, array[$q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.io$q$, $q$py.isin-between$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m4-e5$q$, $q$py-io-m4$q$, null, 5, $q$A API da guilda devolveu o JSON abaixo (variável texto), com o coletor aninhado dentro de cada colheita. Abra com json.loads e pd.json_normalize (que achata os objetos aninhados em colunas como "coletor.nome") e devolva coletor e kg_total (soma por nome do coletor).$q$, array[$q$coletor$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$import json
texto = '[{"id": 901, "coletor": {"id": 3, "nome": "Cora Samambaia"}, "kg": 12.5}, {"id": 902, "coletor": {"id": 8, "nome": "Heron Seiva"}, "kg": 7.2}, {"id": 903, "coletor": {"id": 3, "nome": "Cora Samambaia"}, "kg": 4.0}]'
dados = json.loads(texto)
df = ...
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.groupby$q$, $q$py.dicts$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-io-m4-e6$q$, $q$py-io-m4$q$, null, 6, $q$Grave as colheitas de harvests como texto CSV (to_csv sem índice), leia esse texto de volta com read_csv convertendo harvest_date para data na leitura (parse_dates) e devolva mes (texto AAAA-MM) e colheitas (quantidade), ordenado por mes.$q$, array[$q$mes$q$, $q$colheitas$q$]::text[], true, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, null, null, null, array[$q$py.io$q$, $q$py.datetime$q$, $q$py.groupby$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-io-m5-e1$q$, $q$py-io-m5$q$, null, 1, $q$Um colega gravou o arquivo com to_csv() sem index=False e, ao ler, apareceu uma coluna "Unnamed: 0". O texto está na variável dados (gerado no código inicial). Corrija a LEITURA para que o índice gravado volte a ser índice e devolva a lista dos nomes de colunas lidos.$q$, array[$q$valor$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$import io
dados = harvests.head(3)[['harvest_id', 'zone', 'kg']].to_csv()
df = pd.read_csv(io.StringIO(dados))
resultado = list(df.columns)$q$, null, null, array[$q$py.io$q$, $q$py.debug$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-io-m5-e2$q$, $q$py-io-m5$q$, null, 2, $q$Os CEPs "01310-100" e os códigos "00123" foram lidos de um CSV e os zeros à esquerda de "00123" desapareceram (virou 123). Qual é a correção certa?$q$, array[]::text[], false, null, $q$hard$q$, $q$choice$q$, $q$["Ler a coluna como texto: dtype={\"codigo\": str}","Preencher com zeros depois, sempre com 5 dígitos, em todas as colunas numéricas","Usar decimal=\",\" na leitura","Converter a coluna com astype(float) para preservar o valor"]$q$::jsonb, null, null, null, null, null, array[$q$py.io$q$, $q$py.dtypes$q$]::text[], 3, null, null),
  ($q$py-io-m5-e3$q$, $q$py-io-m5$q$, null, 3, $q$O parceiro americano manda valores como "1,250.50" (vírgula de milhar e ponto decimal, entre aspas), e o campo é separado por vírgula (variável dados). Leia declarando o milhar e devolva o valor total, arredondado a 2 casas.$q$, array[$q$valor_total$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$import io
dados = """item,valor
Resina-âmbar,"1,250.50"
Trufa-sombria,"2,150.00"
Seiva-azul,642.20
"""
df = pd.read_csv(io.StringIO(dados))
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.type-convert$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m5-e4$q$, $q$py-io-m5$q$, null, 4, $q$Duas linhas do arquivo (variável dados) estão defeituosas: a 912 tem um campo a mais (o read_csv comum dá erro) e a 914 tem um campo a menos (o pandas completa com nulo). Leia pulando as linhas que não cabem na tabela (on_bad_lines="skip") e devolva um DataFrame de uma linha com lidas (linhas lidas), com_kg_nulo (lidas com kg nulo) e descartadas (linhas de dados do texto que não entraram).$q$, array[$q$lidas$q$, $q$com_kg_nulo$q$, $q$descartadas$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$import io
dados = """harvest_id,zone,kg
911,Bosque Norte,4.5
912,Vale Sombrio,7.2,extra
913,Pântano Antigo,2.8
914,Bosque Norte
915,Clareira Dourada,6.4
"""
total = len(dados.strip().splitlines()) - 1
df = pd.read_csv(io.StringIO(dados), ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.exceptions$q$, $q$py.validation$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-io-m5-e5$q$, $q$py-io-m5$q$, null, 5, $q$Depois de ler um arquivo, df["kg"].dtype é object (texto) e df["kg"].sum() devolve um texto enorme. O arquivo tem números como 4.5 e 7.2 e uma linha com "n/d". Qual é a melhor causa e correção?$q$, array[]::text[], false, null, $q$hard$q$, $q$choice$q$, $q$["A soma só funciona depois de ordenar a coluna","O \"n/d\" faz a coluna ser lida como texto; declare na_values=[\"n/d\"] na leitura","O pandas não sabe somar colunas lidas de CSV; use sum() duas vezes","O decimal está errado; use decimal=\"n\""]$q$::jsonb, null, null, null, null, null, array[$q$py.io$q$, $q$py.dtypes$q$, $q$py.debug$q$]::text[], 3, null, null),
  ($q$py-io-m5-e6$q$, $q$py-io-m5$q$, null, 6, $q$O relatório semanal do Vale (variável dados) chega em latin-1, com um título antes do cabeçalho, ";" e vírgula decimal, "n/d" como nulo e datas dia/mês/ano. Leia tudo certo (BytesIO + encoding), ligue coletor_id ao cadastro collectors e devolva guild e kg_total (soma de kg válido por guilda, 2 casas).$q$, array[$q$guild$q$, $q$kg_total$q$]::text[], false, $q$forest$q$, $q$hard$q$, $q$python$q$, null, null, null, $q$import io
dados = """Relatório semanal do posto Vale
coletor_id;data;zona;kg
3;01/06/2026;Pântano Antigo;12,5
8;02/06/2026;Clareira Dourada;n/d
3;02/06/2026;Pântano Antigo;7,25
8;03/06/2026;Vale Sombrio;4,0
"""
bruto = dados.encode('latin-1')
df = pd.read_csv(io.BytesIO(bruto), ...)
resultado = ...$q$, null, null, array[$q$py.io$q$, $q$py.merge$q$, $q$py.groupby$q$]::text[], 3, 2, array[]::text[]),
  ($q$py-exceptions-m1-e1$q$, $q$py-exceptions-m1$q$, null, 1, $q$A lista pesos tem textos digitados à mão: "4,5", "n/d", "7.2", " 3,1 ", "" e "12". Percorra a lista com for e converta cada texto para float (a vírgula decimal vira ponto). Quando a conversão levantar ValueError, ignore o texto. Guarde em resultado a lista com os pesos convertidos, na ordem.$q$, array[$q$valor$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$pesos = ['4,5', 'n/d', '7.2', ' 3,1 ', '', '12']
valores = []
for p in pesos:
    ...
resultado = valores$q$, null, null, array[$q$py.exceptions$q$, $q$py.loops$q$, $q$py.type-convert$q$]::text[], 3, 4, array[]::text[]),
  ($q$py-exceptions-m1-e2$q$, $q$py-exceptions-m1$q$, null, 2, $q$O código abaixo foi executado. Qual exceção ele levanta?$q$, array[]::text[], false, null, $q$easy$q$, $q$choice$q$, $q$["IndexError","TypeError","KeyError","ValueError"]$q$::jsonb, $q${"code":{"language":"python","source":"preco = {'Fungo': 120.0}\nvalor = preco['Erva']"}}$q$::jsonb, null, null, null, null, array[$q$py.exceptions$q$, $q$py.dicts$q$]::text[], 3, null, null),
  ($q$py-exceptions-m1-e3$q$, $q$py-exceptions-m1$q$, null, 3, $q$Para cada cliente de orders, calcule a razão entre pedidos entregues e cancelados (razao = entregues / cancelados). Clientes sem nenhum cancelamento levantam ZeroDivisionError: capture-o e use o status "sem cancelamento"; os demais têm status "ok". Use a tabela de contagem do código inicial e devolva client e status.$q$, array[$q$client$q$, $q$status$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$cont = orders.groupby(['client', 'status']).size().unstack(fill_value=0)
linhas = []
for cliente in cont.index:
    entregues = int(cont.loc[cliente, 'entregue'])
    cancelados = int(cont.loc[cliente, 'cancelado'])
    ...
resultado = pd.DataFrame(linhas)$q$, null, null, array[$q$py.exceptions$q$, $q$py.loops$q$, $q$py.dataframe$q$]::text[], 3, 6, array[]::text[]),
  ($q$py-exceptions-m1-e4$q$, $q$py-exceptions-m1$q$, null, 4, $q$O mapa de categorias conhece só quatro espécies: cat = {1: "Fungo", 2: "Fungo", 3: "Fungo", 4: "Erva"}. Percorra species_id de harvests e consulte o mapa com cat[sid]. Conte quantas colheitas têm categoria conhecida (conhecidas) e quantas levantam KeyError (desconhecidas). Devolva as duas contagens em um DataFrame de uma linha.$q$, array[$q$conhecidas$q$, $q$desconhecidas$q$]::text[], false, $q$forest$q$, $q$easy$q$, $q$python$q$, null, null, null, $q$cat = {1: 'Fungo', 2: 'Fungo', 3: 'Fungo', 4: 'Erva'}
conhecidas = 0
desconhecidas = 0
for sid in harvests['species_id']:
    ...
resultado = pd.DataFrame({'conhecidas': [conhecidas], 'desconhecidas': [desconhecidas]})$q$, null, null, array[$q$py.exceptions$q$, $q$py.dicts$q$, $q$py.loops$q$]::text[], 3, 1, array[]::text[]),
  ($q$py-exceptions-m1-e5$q$, $q$py-exceptions-m1$q$, null, 5, $q$Qual é o conteúdo final da lista log depois de executar o código?$q$, array[]::text[], false, null, $q$easy$q$, $q$choice$q$, $q$["['antes', 'depois', 'fim']","['antes', 'erro']","['antes', 'depois', 'erro', 'fim']","['antes', 'erro', 'fim']"]$q$::jsonb, $q${"code":{"language":"python","source":"log = []\ntry:\n    log.append('antes')\n    x = 1 / 0\n    log.append('depois')\nexcept ZeroDivisionError:\n    log.append('erro')\nfinally:\n    log.append('fim')"}}$q$::jsonb, null, null, null, null, array[$q$py.exceptions$q$, $q$py.interpretation$q$]::text[], 3, null, null),
  ($q$py-exceptions-m1-e6$q$, $q$py-exceptions-m1$q$, null, 6, $q$No código abaixo, qual é o valor de erros + total ao final?$q$, array[]::text[], false, null, $q$easy$q$, $q$answer$q$, null, $q${"code":{"language":"python","source":"itens = ['3', 'x', '5', '', '2.5', '7']\ntotal = 0\nerros = 0\nfor t in itens:\n    try:\n        total += int(t)\n    except ValueError:\n        erros += 1"}}$q$::jsonb, $q$number$q$, null, null, null, array[$q$py.exceptions$q$, $q$py.interpretation$q$, $q$py.loops$q$]::text[], 3, null, null),
  ($q$py-exceptions-m2-e1$q$, $q$py-exceptions-m2$q$, null, 1, $q$Audite a coluna kg de field_log (linhas originais, com as duplicatas): tente float(v.strip().replace(",", ".")) em cada valor e conte o resultado por tipo: "ok" quando converte, ou o nome do tipo da exceção (type(e).__name__). Devolva um DataFrame com tipo e linhas, uma linha por tipo observado.$q$, array[$q$tipo$q$, $q$linhas$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$cont = {}
for v in field_log['kg']:
    try:
        float(v.strip().replace(',', '.'))
        tipo = 'ok'
    except Exception as e:
        ...
    cont[tipo] = cont.get(tipo, 0) + 1
resultado = ...$q$, null, null, array[$q$py.exceptions$q$, $q$py.dicts$q$, $q$py.validation$q$]::text[], 3, 3, array[]::text[]),
  ($q$py-exceptions-m2-e2$q$, $q$py-exceptions-m2$q$, null, 2, $q$Uma tabela de preços de referência só conhece as espécies de 1 a 4: preco = {1: 42.5, 2: 88.0, 3: 215.0, 4: 18.4}. Percorra as colheitas de harvests e tente preco[sid]; no except KeyError as e, a chave que faltou está em e.args[0]. Devolva a lista (uma coluna) dos species_id sem preço, sem repetição e em ordem crescente.$q$, array[$q$valor$q$]::text[], false, $q$forest$q$, $q$medium$q$, $q$python$q$, null, null, null, $q$preco = {1: 42.5, 2: 88.0, 3: 215.0, 4: 18.4}
faltando = set()
for sid in harvests['species_id']:
    ...
resultado = sorted(faltando)$q$, null, null, array[$q$py.exceptions$q$, $q$py.sets$q$, $q$py.dicts$q$]::text[], 3, 9, array[]::text[]),
  ($q$py-exceptions-m2-e3$q$, $q$py-exceptions-m2$q$, null, 3, $q$Qual é o valor de resposta depois de executar o código abaixo?$q$, array[]::text[], false, null, $q$medium$q$, $q$choice$q$, $q$["'sem tratamento'","O código levanta ValueError","'genérico'","'conversão'"]$q$::jsonb, $q${"code":{"language":"python","source":"try:\n    float('abc')\nexcept Exception:\n    resposta = 'genérico'\nexcept ValueError:\n    resposta = 'conversão'"}}$q$::jsonb, null, null, null, null, array[$q$py.exceptions$q$, $q$py.interpretation$q$]::text[], 3, null, null)
on conflict (id) do update set mission_id = excluded.mission_id, drill_id = excluded.drill_id, position = excluded.position, prompt = excluded.prompt, expected_columns = excluded.expected_columns, ordered = excluded.ordered, dataset_id = excluded.dataset_id, difficulty = excluded.difficulty, kind = excluded.kind, options = excluded.options, context = excluded.context, answer_format = excluded.answer_format, starter_code = excluded.starter_code, checklist = excluded.checklist, archived_at = excluded.archived_at, skill_tags = excluded.skill_tags, hint_count = excluded.hint_count, expected_row_count = excluded.expected_row_count, expected_null_columns = excluded.expected_null_columns;
commit;
