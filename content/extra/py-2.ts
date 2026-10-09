import type { ContentExtra } from './apply.ts'

const K = 'kingdom'
const F = 'forest'

export const extra: ContentExtra = {
  exercises: {
    // -------------------------------------------------------------------------
    // 6. Limpeza
    // -------------------------------------------------------------------------
    'py-cleaning-m1': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Meça o tamanho do problema das cópias: conte quantas linhas de field_log são cópias exatas de uma linha anterior (df.duplicated()) e quantos log_id distintos existem. Devolva um DataFrame de uma linha com as colunas duplicadas e log_ids.',
        expectedColumns: ['duplicadas', 'log_ids'],
        starter: "duplicadas = field_log.duplicated()....\nlog_ids = field_log['log_id']....\nresultado = pd.DataFrame({'duplicadas': [duplicadas], 'log_ids': [log_ids]})",
        solution: "duplicadas = field_log.duplicated().sum()\nlog_ids = field_log['log_id'].nunique()\nresultado = pd.DataFrame({'duplicadas': [duplicadas], 'log_ids': [log_ids]})",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Calcule o percentual (0 a 100, arredondado a 1 casa) de valores nulos de cada coluna de field_log, considerando todas as linhas (inclusive as duplicadas). Devolva só as colunas que têm algum nulo, com as colunas coluna e pct_nulos.',
        expectedColumns: ['coluna', 'pct_nulos'],
        starter: "pct = (field_log.isna().mean() * 100).round(1)\n# mantenha só as colunas com nulos e transforme em DataFrame\nresultado = ...",
        solution: "pct = (field_log.isna().mean() * 100).round(1)\npct = pct[pct > 0]\nresultado = pct.rename_axis('coluna').reset_index(name='pct_nulos')",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Sem as duplicatas exatas, encontre os registros incompletos de field_log (com pelo menos um nulo em qualquer coluna). Devolva log_id e faltando (quantos campos nulos aquele registro tem), uma linha por registro incompleto.',
        expectedColumns: ['log_id', 'faltando'],
        starter: "fl = field_log.drop_duplicates()\nfl['faltando'] = fl.isna().sum(axis=...)\nresultado = ...",
        solution: "fl = field_log.drop_duplicates()\nfl['faltando'] = fl.isna().sum(axis=1)\nresultado = fl[fl['faltando'] > 0][['log_id', 'faltando']]",
      },
    ],
    'py-cleaning-m2': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Quantos coletores "diferentes" o computador enxerga em field_log antes e depois da padronização? Conte os valores distintos de collector como estão (antes) e depois de aplicar strip() e title() (depois). Devolva um DataFrame de uma linha com as colunas antes e depois.',
        expectedColumns: ['antes', 'depois'],
        starter: "antes = field_log['collector'].nunique()\ndepois = ...\nresultado = pd.DataFrame({'antes': [antes], 'depois': [depois]})",
        solution: "antes = field_log['collector'].nunique()\ndepois = field_log['collector'].str.strip().str.title().nunique()\nresultado = pd.DataFrame({'antes': [antes], 'depois': [depois]})",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Descubra quantas grafias diferentes cada espécie recebeu no caderno. Sem as duplicatas exatas, crie a espécie padronizada (strip() e capitalize(), ex.: "Erva-de-orvalho") e conte, para cada uma, quantos textos originais distintos de species existem. Devolva species (padronizada) e grafias.',
        expectedColumns: ['species', 'grafias'],
        starter: "fl = field_log.drop_duplicates()\nfl['padrao'] = fl['species'].str.strip().str.capitalize()\nresultado = fl.groupby('padrao')['species']....",
        solution: "fl = field_log.drop_duplicates()\nfl['padrao'] = fl['species'].str.strip().str.capitalize()\nresultado = fl.groupby('padrao')['species'].nunique().rename_axis('species').reset_index(name='grafias')",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Sem as duplicatas exatas, padronize collector (strip + title) e zone (strip, espaços repetidos viram um só, title e "B. Norte" vira "Bosque Norte") e conte em quantas zonas distintas cada coletor registrou colheitas. Devolva collector e zonas.',
        expectedColumns: ['collector', 'zonas'],
        starter: "fl = field_log.drop_duplicates()\nfl['collector'] = ...\nfl['zone'] = ...\nresultado = ...",
        solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nresultado = fl.groupby('collector')['zone'].nunique().reset_index(name='zonas')",
      },
    ],
    'py-cleaning-m3': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Encontre os pesos que nem a limpeza salva: sem as duplicatas exatas, liste os registros cujo kg está preenchido (não nulo) mas continua inválido depois de tirar espaços, trocar vírgula por ponto e aplicar pd.to_numeric(errors="coerce"). Devolva log_id e kg_original (o texto original de kg).',
        expectedColumns: ['log_id', 'kg_original'],
        starter: "fl = field_log.drop_duplicates()\nnum = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nmask = ...\nresultado = ...",
        solution: "fl = field_log.drop_duplicates()\nnum = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nmask = fl['kg'].notna() & num.isna()\nresultado = fl[mask][['log_id', 'kg']].rename(columns={'kg': 'kg_original'})",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Sem as duplicatas exatas, converta kg para número (strip, vírgula vira ponto, errors="coerce"), descarte os registros sem kg válido e preencha quality nula com "sem nota". Calcule o peso médio por quality, arredondado a 2 casas. Devolva quality e kg_medio.',
        expectedColumns: ['quality', 'kg_medio'],
        starter: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(..., errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = ...",
        solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality', as_index=False)['kg'].mean().rename(columns={'kg': 'kg_medio'}).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Relatório limpo de ponta a ponta: remova duplicatas exatas, converta kg para número (como antes) e descarte os sem kg válido, padronize collector (strip + title) e mantenha só os registros com quality "A" ou "B" (os nulos ficam de fora). Devolva collector e kg_total (soma de kg por coletor, arredondada a 2 casas).',
        expectedColumns: ['collector', 'kg_total'],
        starter: "fl = field_log.drop_duplicates()\n# 1) kg numérico + dropna  2) collector padronizado  3) quality A ou B  4) groupby\nresultado = ...",
        solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl = fl[fl['quality'].isin(['A', 'B'])]\nresultado = fl.groupby('collector', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_total'}).round(2)",
      },
    ],

    // -------------------------------------------------------------------------
    // 7. Merge
    // -------------------------------------------------------------------------
    'py-merge-m1': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Junte harvests com o catálogo species (merge interno pela chave species_id) e devolva harvest_id, especie (o name da espécie, renomeado) e category.',
        expectedColumns: ['harvest_id', 'especie', 'category'],
        starter: "m = harvests.merge(species, on='species_id')\nm = m.rename(columns={...})\nresultado = ...",
        solution: "m = harvests.merge(species, on='species_id')\nm = m.rename(columns={'name': 'especie'})\nresultado = m[['harvest_id', 'especie', 'category']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'No reino, junte sales com customers para descobrir quanto cada tier de cliente gera. Devolva tier e faturamento (soma de total, arredondada a 2 casas).',
        expectedColumns: ['tier', 'faturamento'],
        starter: "m = sales.merge(customers[['customer_id', 'tier']], on=...)\nresultado = ...",
        solution: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id')\nresultado = m.groupby('tier', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Junte harvests com collectors e com species. As duas tabelas têm a coluna name: renomeie ou use suffixes para chamá-las de coletor e especie. Devolva coletor, especie e kg_total (soma de kg por coletor e espécie, arredondada a 2 casas), uma linha por combinação existente.',
        expectedColumns: ['coletor', 'especie', 'kg_total'],
        starter: "m = (harvests\n     .merge(collectors[['collector_id', 'name']], on='collector_id')\n     .merge(species[['species_id', 'name']], on='species_id', suffixes=(...)))\nresultado = ...",
        solution: "m = harvests.merge(collectors[['collector_id', 'name']], on='collector_id').merge(species[['species_id', 'name']], on='species_id', suffixes=('_c', '_s'))\nm = m.rename(columns={'name_c': 'coletor', 'name_s': 'especie'})\nresultado = m.groupby(['coletor', 'especie'], as_index=False)['kg'].sum().rename(columns={'kg': 'kg_total'}).round(2)",
      },
    ],
    'py-merge-m2': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Quais espécies do catálogo species não aparecem em nenhuma colheita do arquivo de 2025 (harvests_2025)? Use merge com how="left" e indicator=True a partir de species. Devolva species_id e name.',
        expectedColumns: ['species_id', 'name'],
        starter: "usadas = harvests_2025[['species_id']].drop_duplicates()\nm = species.merge(usadas, on='species_id', how='left', indicator=True)\nresultado = ...",
        solution: "usadas = harvests_2025[['species_id']].drop_duplicates()\nm = species.merge(usadas, on='species_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'left_only'][['species_id', 'name']]",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Qual é o valor médio colhido por coletor em cada guild? Some value de harvests por collector_id, junte a TODOS os coletores de collectors (quem não colheu conta como 0) e calcule a média por guild. Devolva guild e media_valor (arredondada a 2 casas).',
        expectedColumns: ['guild', 'media_valor'],
        starter: "v = harvests.groupby('collector_id', as_index=False)['value'].sum()\nm = collectors.merge(v, on='collector_id', how=...)\nm['value'] = ...\nresultado = ...",
        solution: "v = harvests.groupby('collector_id', as_index=False)['value'].sum()\nm = collectors.merge(v, on='collector_id', how='left')\nm['value'] = m['value'].fillna(0)\nresultado = m.groupby('guild', as_index=False)['value'].mean().rename(columns={'value': 'media_valor'}).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Compare os dois períodos para TODAS as espécies do catálogo species: kg_2025 (soma de kg em harvests_2025) e kg_2026 (soma de kg em harvests), com 0 quando a espécie não foi colhida no período. Devolva species_id, name, kg_2025 e kg_2026, arredondados a 2 casas.',
        expectedColumns: ['species_id', 'name', 'kg_2025', 'kg_2026'],
        starter: "k25 = harvests_2025.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2025'})\nk26 = ...\nm = species[['species_id', 'name']].merge(k25, ...).merge(k26, ...)\nresultado = ...",
        solution: "k25 = harvests_2025.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2025'})\nk26 = harvests.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2026'})\nm = species[['species_id', 'name']].merge(k25, on='species_id', how='left').merge(k26, on='species_id', how='left')\nm[['kg_2025', 'kg_2026']] = m[['kg_2025', 'kg_2026']].fillna(0).round(2)\nresultado = m",
      },
    ],
    'py-merge-m3': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Empilhe harvests_2025 e harvests com pd.concat, marcando cada linha com a coluna periodo ("2025" para harvests_2025 e "2026" para harvests, como texto). Devolva periodo, colheitas (quantidade de linhas) e valor (soma de value, arredondada a 2 casas).',
        expectedColumns: ['periodo', 'colheitas', 'valor'],
        starter: "todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo=...)], ignore_index=True)\nresultado = todas.groupby('periodo', as_index=False).agg(...)",
        solution: "todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo='2026')], ignore_index=True)\nresultado = todas.groupby('periodo', as_index=False).agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum')).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Empilhe harvests_2025 e harvests, junte com species (merge interno: colheitas fora do catálogo ficam de fora) e calcule o valor total dos dois períodos por category. Devolva category e valor (arredondado a 2 casas).',
        expectedColumns: ['category', 'valor'],
        starter: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\nm = todas.merge(species[['species_id', 'category']], on='species_id')\nresultado = ...",
        solution: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\nm = todas.merge(species[['species_id', 'category']], on='species_id')\nresultado = m.groupby('category', as_index=False)['value'].sum().rename(columns={'value': 'valor'}).round(2)",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'No reino, junte sales com customers e stores (as duas têm city e name: cuidado com os sufixos) e calcule, por region da loja, o percentual (0 a 100, 2 casas) das vendas em que a cidade do cliente é a mesma cidade da loja. Clientes sem cidade contam como venda não local. Devolva region e pct_local.',
        expectedColumns: ['region', 'pct_local'],
        starter: "m = (sales\n     .merge(customers[['customer_id', 'city']], on='customer_id')\n     .merge(stores[['store_id', 'city', 'region']], on='store_id', suffixes=('_cliente', '_loja')))\nm['local'] = ...\nresultado = ...",
        solution: "m = sales.merge(customers[['customer_id', 'city']], on='customer_id').merge(stores[['store_id', 'city', 'region']], on='store_id', suffixes=('_cliente', '_loja'))\nm['local'] = m['city_cliente'] == m['city_loja']\nr = m.groupby('region', as_index=False)['local'].mean()\nr['pct_local'] = (r['local'] * 100).round(2)\nresultado = r[['region', 'pct_local']]",
      },
    ],

    // -------------------------------------------------------------------------
    // 8. Datas
    // -------------------------------------------------------------------------
    'py-dates-m1': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Calcule o faturamento (soma de total) de sales por trimestre de sale_date (dt.quarter: 1 ou 2). Devolva trimestre e faturamento, arredondado a 2 casas.',
        expectedColumns: ['trimestre', 'faturamento'],
        starter: "sales['trimestre'] = sales['sale_date'].dt....\nresultado = ...",
        solution: "sales['trimestre'] = sales['sale_date'].dt.quarter\nresultado = sales.groupby('trimestre', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Quantos coletores diferentes trabalharam em cada mês? Conte os collector_id distintos de harvests por número do mês de harvest_date (1 a 6). Devolva mes e coletores.',
        expectedColumns: ['mes', 'coletores'],
        starter: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.groupby('mes')['collector_id']....",
        solution: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.groupby('mes')['collector_id'].nunique().reset_index(name='coletores')",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Os alquimistas encomendam mais caro no fim de semana? Classifique cada pedido de orders pelo dia da semana de ordered_on: "fim de semana" se for sábado ou domingo (dt.dayofweek 5 ou 6) e "dia útil" caso contrário. Devolva tipo, pedidos (quantidade) e ticket_medio (média de amount, 2 casas).',
        expectedColumns: ['tipo', 'pedidos', 'ticket_medio'],
        starter: "fds = orders['ordered_on'].dt.dayofweek >= 5\norders['tipo'] = np.where(fds, ..., ...)\nresultado = ...",
        solution: "fds = orders['ordered_on'].dt.dayofweek >= 5\norders['tipo'] = np.where(fds, 'fim de semana', 'dia útil')\nresultado = orders.groupby('tipo', as_index=False).agg(pedidos=('order_id', 'count'), ticket_medio=('amount', 'mean')).round(2)",
      },
    ],
    'py-dates-m2': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Sem os pedidos cancelados (status "cancelado"), calcule por mês de ordered_on (texto "AAAA-MM") a quantidade de pedidos e o valor (soma de amount, 2 casas). Devolva mes, pedidos e valor.',
        expectedColumns: ['mes', 'pedidos', 'valor'],
        starter: "o = orders[orders['status'] != 'cancelado'].copy()\no['mes'] = o['ordered_on'].dt.strftime(...)\nresultado = ...",
        solution: "o = orders[orders['status'] != 'cancelado'].copy()\no['mes'] = o['ordered_on'].dt.strftime('%Y-%m')\nresultado = o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum')).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Use resample semanal ("W", semanas terminando no domingo) sobre harvest_date de harvests para contar as colheitas por semana, incluindo as semanas sem colheita (0). Devolva semana (o domingo que fecha a semana) e colheitas.',
        expectedColumns: ['semana', 'colheitas'],
        starter: "resultado = harvests.resample('W', on='harvest_date')....",
        solution: "resultado = harvests.resample('W', on='harvest_date').size().rename_axis('semana').reset_index(name='colheitas')",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Semanas fortes: some kg de harvests por semana (resample "W", semanas vazias contam 0) e devolva só as semanas cujo total supera a média semanal (a média inclui as semanas vazias). Colunas: semana e kg (arredondado a 2 casas).',
        expectedColumns: ['semana', 'kg'],
        starter: "s = harvests.resample('W', on='harvest_date')['kg'].sum()\nresultado = ...",
        solution: "s = harvests.resample('W', on='harvest_date')['kg'].sum()\nfortes = s[s > s.mean()].round(2)\nresultado = fortes.rename_axis('semana').reset_index(name='kg')",
      },
    ],
    'py-dates-m3': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Pedidos em aberto: para os pedidos com status "pendente" ou "em trânsito", calcule há quantos dias inteiros estão abertos na data de referência 2026-06-30 (referência - ordered_on). Devolva order_id e dias_aberto.',
        expectedColumns: ['order_id', 'dias_aberto'],
        starter: "ref = pd.Timestamp('2026-06-30')\na = orders[orders['status'].isin([...])].copy()\na['dias_aberto'] = ...\nresultado = ...",
        solution: "ref = pd.Timestamp('2026-06-30')\na = orders[orders['status'].isin(['pendente', 'em trânsito'])].copy()\na['dias_aberto'] = (ref - a['ordered_on']).dt.days\nresultado = a[['order_id', 'dias_aberto']]",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Onde está a demora? Para os pedidos entregues, separe o prazo em duas partes: despacho (shipped_on - ordered_on) e transporte (delivered_on - shipped_on), em dias. Devolva um DataFrame de uma linha com despacho_medio e transporte_medio (médias em dias, 2 casas).',
        expectedColumns: ['despacho_medio', 'transporte_medio'],
        starter: "e = orders[orders['status'] == 'entregue'].copy()\ndespacho = (e['shipped_on'] - e['ordered_on']).dt.days\ntransporte = ...\nresultado = pd.DataFrame({...})",
        solution: "e = orders[orders['status'] == 'entregue'].copy()\ndespacho = (e['shipped_on'] - e['ordered_on']).dt.days\ntransporte = (e['delivered_on'] - e['shipped_on']).dt.days\nresultado = pd.DataFrame({'despacho_medio': [round(despacho.mean(), 2)], 'transporte_medio': [round(transporte.mean(), 2)]})",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'O contrato promete entrega em até 9 dias: o prazo de cada pedido é ordered_on + 9 dias (pd.Timedelta). Para os pedidos entregues depois do prazo, devolva order_id, client e dias_atraso (delivered_on - prazo, em dias inteiros).',
        expectedColumns: ['order_id', 'client', 'dias_atraso'],
        starter: "e = orders[orders['status'] == 'entregue'].copy()\ne['prazo'] = e['ordered_on'] + pd.Timedelta(days=...)\nresultado = ...",
        solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['prazo'] = e['ordered_on'] + pd.Timedelta(days=9)\ne['dias_atraso'] = (e['delivered_on'] - e['prazo']).dt.days\nresultado = e[e['dias_atraso'] > 0][['order_id', 'client', 'dias_atraso']]",
      },
    ],

    // -------------------------------------------------------------------------
    // 9. Reshape
    // -------------------------------------------------------------------------
    'py-reshape-m1': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Monte uma pivot_table de orders com uma linha por client e uma coluna por status, com a soma de amount (0 onde não houver pedido), arredondada a 2 casas. Colunas: client, cancelado, em trânsito, entregue, pendente.',
        expectedColumns: ['client', 'cancelado', 'em trânsito', 'entregue', 'pendente'],
        starter: "resultado = orders.pivot_table(index='client', columns=..., values='amount', aggfunc='sum', fill_value=0).round(2)",
        solution: "resultado = orders.pivot_table(index='client', columns='status', values='amount', aggfunc='sum', fill_value=0).round(2)",
      },
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'No reino, monte uma pivot_table com uma linha por store_id e uma coluna por número do mês de sale_date (1 a 6), contando as vendas (aggfunc="count" sobre sale_id, 0 onde não houver). Colunas: store_id, 1, 2, 3, 4, 5, 6.',
        expectedColumns: ['store_id', '1', '2', '3', '4', '5', '6'],
        starter: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.pivot_table(index='store_id', columns='mes', values='sale_id', aggfunc=..., fill_value=0)",
        solution: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.pivot_table(index='store_id', columns='mes', values='sale_id', aggfunc='count', fill_value=0)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Junte harvests com species e monte uma pivot_table de kg com uma linha por category e uma coluna por zone (soma), incluindo os totais de linha e de coluna com margins=True e margins_name="Total". Arredonde a 2 casas. Colunas: category, Bosque Norte, Clareira Dourada, Pântano Antigo, Vale Sombrio, Total (e uma linha Total).',
        expectedColumns: ['category', 'Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio', 'Total'],
        starter: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = m.pivot_table(index='category', columns='zone', values='kg', aggfunc='sum', margins=..., margins_name=...).round(2)",
        solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = m.pivot_table(index='category', columns='zone', values='kg', aggfunc='sum', margins=True, margins_name='Total').round(2)",
      },
    ],
    'py-reshape-m2': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Para cada client de orders, calcule pedido_min, pedido_medio e pedido_max (mínimo, média e máximo de amount, 2 casas) e use melt para o formato longo: client, estatistica (o nome da coluna de origem) e valor.',
        expectedColumns: ['client', 'estatistica', 'valor'],
        starter: "largo = orders.groupby('client', as_index=False).agg(pedido_min=('amount', 'min'), pedido_medio=('amount', 'mean'), pedido_max=('amount', 'max')).round(2)\nresultado = largo.melt(...)",
        solution: "largo = orders.groupby('client', as_index=False).agg(pedido_min=('amount', 'min'), pedido_medio=('amount', 'mean'), pedido_max=('amount', 'max')).round(2)\nresultado = largo.melt(id_vars='client', var_name='estatistica', value_name='valor')",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Transforme orders em log de eventos com melt (ordered_on, shipped_on e delivered_on viram a coluna evento e a data vai para data), descarte os eventos sem data e conte quantos eventos de cada tipo aconteceram em cada mês (texto "AAAA-MM"). Devolva evento, mes e eventos.',
        expectedColumns: ['evento', 'mes', 'eventos'],
        starter: "log = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data').dropna(subset=['data'])\nlog['mes'] = ...\nresultado = ...",
        solution: "log = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data').dropna(subset=['data'])\nlog['mes'] = log['data'].dt.strftime('%Y-%m')\nresultado = log.groupby(['evento', 'mes']).size().reset_index(name='eventos')",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Ida e volta: monte a matriz larga de harvests (pivot_table com uma linha por zone, uma coluna por número do mês de harvest_date e a soma de value) e depois use melt para voltar ao formato longo (zone, mes, valor). Devolva só as células "fracas", com valor abaixo de 1000, arredondado a 2 casas. Colunas: zone, mes, valor.',
        expectedColumns: ['zone', 'mes', 'valor'],
        starter: "harvests['mes'] = harvests['harvest_date'].dt.month\nlargo = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum').reset_index()\nlongo = largo.melt(...)\nresultado = ...",
        solution: "harvests['mes'] = harvests['harvest_date'].dt.month\nlargo = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum').reset_index()\nlongo = largo.melt(id_vars='zone', var_name='mes', value_name='valor')\nlongo['valor'] = longo['valor'].round(2)\nresultado = longo[longo['valor'] < 1000][['zone', 'mes', 'valor']]",
      },
    ],
    'py-reshape-m3': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Junte harvests com species e use pd.crosstab para contar as colheitas por zone (linhas) e category (colunas). Colunas: zone, Erva, Fruto, Fungo, Resina.',
        expectedColumns: ['zone', 'Erva', 'Fruto', 'Fungo', 'Resina'],
        starter: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = pd.crosstab(...)",
        solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = pd.crosstab(m['zone'], m['category'])",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Junte harvests com collectors e monte um crosstab de guild (linhas) por zone (colunas) contando colheitas, com totais de linha e coluna (margins=True, margins_name="Total"). Colunas: guild, Bosque Norte, Clareira Dourada, Pântano Antigo, Vale Sombrio, Total (e uma linha Total).',
        expectedColumns: ['guild', 'Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio', 'Total'],
        starter: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = pd.crosstab(m['guild'], m['zone'], margins=..., margins_name=...)",
        solution: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = pd.crosstab(m['guild'], m['zone'], margins=True, margins_name='Total')",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Que fatia do valor da floresta está em cada combinação? Junte harvests com species e monte um crosstab de zone (linhas) por category (colunas) somando value (values= e aggfunc="sum") e normalizado pelo total geral (normalize="all"), em percentual de 0 a 100 com 2 casas; a tabela inteira soma 100. Colunas: zone, Erva, Fruto, Fungo, Resina.',
        expectedColumns: ['zone', 'Erva', 'Fruto', 'Fungo', 'Resina'],
        starter: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = (pd.crosstab(m['zone'], m['category'], values=m['value'], aggfunc='sum', normalize=...) * 100).round(2)",
        solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = (pd.crosstab(m['zone'], m['category'], values=m['value'], aggfunc='sum', normalize='all') * 100).round(2)",
      },
    ],

    // -------------------------------------------------------------------------
    // 10. Final
    // -------------------------------------------------------------------------
    'py-final-m1': [
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Quais clientes do cadastro nunca compraram nada? Devolva customer_id, name e tier dos clientes de customers que não aparecem em sales.',
        expectedColumns: ['customer_id', 'name', 'tier'],
        starter: "resultado = ...",
        solution: "m = customers.merge(sales[['customer_id']].drop_duplicates(), on='customer_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'left_only'][['customer_id', 'name', 'tier']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Para cada category de produto, calcule o percentual (0 a 100, 2 casas) do faturamento (soma de total) que voltou como reembolso (soma de refund de returns das vendas daquela categoria). Categorias sem devolução ficam com 0. Devolva category e pct_devolvido.',
        expectedColumns: ['category', 'pct_devolvido'],
        starter: "# returns.refund se liga a sales por sale_id; sales se liga a products por product_id\nresultado = ...",
        solution: "v = sales.merge(products[['product_id', 'category']], on='product_id')\nbruto = v.groupby('category')['total'].sum()\ndev = returns.merge(v[['sale_id', 'category']], on='sale_id').groupby('category')['refund'].sum().reindex(bruto.index, fill_value=0)\nresultado = (100 * dev / bruto).round(2).rename('pct_devolvido').reset_index()",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Calcule a receita líquida por mês da venda: para cada mês de sale_date (texto "AAAA-MM"), a soma de total menos os reembolsos (refund) das vendas feitas naquele mês (o mês da venda, não o da devolução). Devolva mes e receita_liquida (2 casas).',
        expectedColumns: ['mes', 'receita_liquida'],
        starter: "sales['mes'] = sales['sale_date'].dt.strftime('%Y-%m')\nresultado = ...",
        solution: "sales['mes'] = sales['sale_date'].dt.strftime('%Y-%m')\nbruto = sales.groupby('mes')['total'].sum()\ndev = returns.merge(sales[['sale_id', 'mes']], on='sale_id').groupby('mes')['refund'].sum().reindex(bruto.index, fill_value=0)\nresultado = (bruto - dev).round(2).rename('receita_liquida').reset_index()",
      },
    ],
    'py-final-m2': [
      {
        kind: 'python', dataset: F, difficulty: 'hard', ordered: true,
        prompt: 'Qual é a participação de cada zone no valor total colhido em harvests? Devolva zone e pct_valor (0 a 100, 2 casas), da zona com maior participação para a menor.',
        expectedColumns: ['zone', 'pct_valor'],
        starter: "resultado = ...",
        solution: "z = harvests.groupby('zone', as_index=False)['value'].sum()\nz['pct_valor'] = (100 * z['value'] / z['value'].sum()).round(2)\nresultado = z.sort_values('pct_valor', ascending=False)[['zone', 'pct_valor']]",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Compare o segundo semestre de 2025 (harvests_2025) com o primeiro de 2026 (harvests) por zone: valor_2025, valor_2026 (somas de value) e crescimento_pct ((valor_2026 / valor_2025 - 1) * 100). Arredonde tudo a 2 casas. Devolva zone, valor_2025, valor_2026 e crescimento_pct.',
        expectedColumns: ['zone', 'valor_2025', 'valor_2026', 'crescimento_pct'],
        starter: "resultado = ...",
        solution: "a = harvests_2025.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2025'})\nb = harvests.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2026'})\nm = a.merge(b, on='zone', how='outer')\nm['crescimento_pct'] = (m['valor_2026'] / m['valor_2025'] - 1) * 100\nresultado = m.round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Sazonalidade: para cada category de espécie, descubra o mês (texto "AAAA-MM" de harvest_date) com maior kg colhido em harvests. Colheitas fora do catálogo ficam de fora. Devolva category e mes (uma linha por categoria).',
        expectedColumns: ['category', 'mes'],
        starter: "resultado = ...",
        solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nm['mes'] = m['harvest_date'].dt.strftime('%Y-%m')\nt = m.groupby(['category', 'mes'], as_index=False)['kg'].sum()\nresultado = t.loc[t.groupby('category')['kg'].idxmax(), ['category', 'mes']]",
      },
    ],
    'py-final-m3': [
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Segmente os clientes que compraram pelo total gasto (soma de total em sales): "VIP" se o total for de 3000 ou mais, "Regular" se for de 1000 ou mais e "Ocasional" abaixo disso. Devolva segmento e clientes (quantidade de clientes em cada segmento).',
        expectedColumns: ['segmento', 'clientes'],
        starter: "resultado = ...",
        solution: "c = sales.groupby('customer_id', as_index=False)['total'].sum()\nc['segmento'] = np.select([c['total'] >= 3000, c['total'] >= 1000], ['VIP', 'Regular'], default='Ocasional')\nresultado = c.groupby('segmento').size().reset_index(name='clientes')",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Taxa de cancelamento: para cada client de orders, calcule o percentual (0 a 100, 2 casas) dos seus pedidos com status "cancelado", considerando todos os pedidos do cliente. Clientes sem cancelamento ficam com 0. Devolva client e pct_cancelado.',
        expectedColumns: ['client', 'pct_cancelado'],
        starter: "resultado = ...",
        solution: "o = orders.assign(cancelado=orders['status'] == 'cancelado')\nr = o.groupby('client', as_index=False)['cancelado'].mean()\nr['pct_cancelado'] = (r['cancelado'] * 100).round(2)\nresultado = r[['client', 'pct_cancelado']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Concentração do caixa: qual é o menor número de clientes que, somados, chegam a pelo menos 50% do faturamento total do reino (soma de total em sales)? Ordene os clientes pelo total gasto, do maior para o menor, e use o percentual acumulado. Devolva um DataFrame de uma linha com a coluna clientes.',
        expectedColumns: ['clientes'],
        starter: "c = sales.groupby('customer_id')['total'].sum().sort_values(ascending=False)\nacum = ...\nresultado = pd.DataFrame({'clientes': [...]})",
        solution: "c = sales.groupby('customer_id')['total'].sum().sort_values(ascending=False)\nacum = 100 * c.cumsum() / c.sum()\nn = int((acum < 50).sum()) + 1\nresultado = pd.DataFrame({'clientes': [n]})",
      },
    ],
  },

  exam: {
    'py-cleaning': [
      { prompt: 'df["kg"].str.replace(",", ".") devolve os valores certos, mas df["kg"].sum() ainda concatena textos. O que falta?', options: ['Usar .str.strip() de novo', 'Converter para número com pd.to_numeric (ou astype(float))', 'Aplicar drop_duplicates()', 'Usar fillna(0)'], correct: 1, skill: 'Conversão de tipos', explanation: 'Trocar a vírgula só muda o texto; a coluna continua com dtype de texto até ser convertida para número.' },
      { prompt: 'Qual expressão conta quantas linhas são cópias exatas de uma linha anterior?', options: ['df.duplicated().sum()', 'df.drop_duplicates().sum()', 'df.nunique()', 'df.isna().sum()'], correct: 0, skill: 'Duplicatas', explanation: 'duplicated() marca com True cada repetição (keep="first"); somar os True conta as cópias.' },
      { prompt: 'Para remover registros repetidos considerando só log_id e mantendo a última versão de cada um, qual chamada usar?', options: ['df.drop_duplicates(keep="first")', 'df.drop_duplicates("log_id", keep=False)', 'df.drop_duplicates(subset="log_id", keep="last")', 'df.duplicated("log_id")'], correct: 2, skill: 'Duplicatas', explanation: 'subset define as colunas comparadas e keep="last" preserva a última ocorrência; keep=False apagaria todas as cópias.' },
      { prompt: 'Uma coluna de zona tem "Vale  Sombrio" (dois espaços no meio). Qual operação resolve?', options: ['.str.strip()', '.str.title()', '.str.lower()', '.str.replace(r"\\s+", " ", regex=True)'], correct: 3, skill: 'Padronização de texto', explanation: 'strip só remove espaços das pontas; a regex \\s+ troca qualquer sequência de espaços por um só.' },
      { prompt: 'Por que é recomendado padronizar textos (strip, title) ANTES de agrupar ou contar valores distintos?', options: ['Porque groupby ignora maiúsculas automaticamente', 'Porque variações de grafia viram grupos separados e inflam as contagens', 'Porque nunique não funciona com texto', 'Porque padronizar remove os nulos'], correct: 1, skill: 'Padronização de texto', explanation: 'Para o pandas, "Ayla Musgo" e "ayla musgo " são valores diferentes; sem padronizar, uma pessoa vira vários grupos.' },
    ],
    'py-merge': [
      { prompt: 'Depois de um merge com how="left" e indicator=True, o que significa _merge == "left_only"?', options: ['A linha só existe na tabela da esquerda: não encontrou par na direita', 'A linha só existe na tabela da direita', 'A linha tem par nas duas tabelas', 'A linha tem chave nula'], correct: 0, skill: 'Registros órfãos', explanation: 'indicator=True cria _merge com both, left_only ou right_only; left_only é o anti-join usado para achar órfãos.' },
      { prompt: 'Qual parâmetro faz o merge falhar se a tabela da direita tiver chaves repetidas, evitando a multiplicação de linhas?', options: ['how="inner"', 'indicator=True', 'validate="many_to_one"', 'sort=True'], correct: 2, skill: 'Fan-out', explanation: 'validate confere a cardinalidade esperada e levanta erro se a chave da direita não for única.' },
      { prompt: 'Após um merge com how="left", a coluna de contagem tem NaN para quem não teve par. O que fazer para mostrar 0?', options: ['dropna()', 'Trocar para how="inner"', 'astype(int) direto', 'fillna(0) na coluna'], correct: 3, skill: 'Tipos de merge', explanation: 'O left preserva as linhas sem par com NaN; fillna(0) transforma a ausência em zero. dropna ou inner descartariam essas linhas.' },
      { prompt: 'Você quer empilhar harvests_2025 e harvests e saber de que período veio cada linha. Qual abordagem é adequada?', options: ['pd.concat([a.assign(periodo="2025"), b.assign(periodo="2026")])', 'a.merge(b, how="outer")', 'pd.concat([a, b], axis=1)', 'a.join(b)'], correct: 0, skill: 'concat', explanation: 'Marcar cada parte com assign (ou usar keys=) antes do concat preserva a origem; axis=1 colocaria as tabelas lado a lado.' },
      { prompt: 'O que acontece com o índice ao concatenar duas tabelas sem ignore_index=True?', options: ['É recriado de 0 a n-1', 'Os índices originais são mantidos e podem se repetir', 'O pandas dá erro', 'O índice vira uma coluna'], correct: 1, skill: 'concat', explanation: 'concat preserva os índices de cada parte; ignore_index=True gera um índice novo e contínuo.' },
    ],
    'py-dates': [
      { prompt: 'Qual atributo do acessor .dt devolve o trimestre (1 a 4) de uma data?', options: ['.dt.month', '.dt.week', '.dt.quarter', '.dt.period'], correct: 2, skill: 'Partes de datas', explanation: 'dt.quarter devolve o trimestre; dt.month, o mês; dt.dayofweek, o dia da semana.' },
      { prompt: 'Em dt.dayofweek, quais valores representam sábado e domingo?', options: ['0 e 6', '1 e 7', '6 e 7', '5 e 6'], correct: 3, skill: 'Partes de datas', explanation: 'dayofweek começa em 0 = segunda-feira, então sábado é 5 e domingo é 6.' },
      { prompt: 'Qual é o resultado de dt.strftime("%Y-%m") para a data 2026-03-09?', options: ['"2026-03"', '"03-2026"', '"2026-3"', '"2026-03-09"'], correct: 0, skill: 'Formatação de datas', explanation: '%Y é o ano com 4 dígitos e %m o mês com 2 dígitos; o texto "AAAA-MM" ordena corretamente em ordem cronológica.' },
      { prompt: 'Como calcular a data de vencimento 9 dias depois de ordered_on?', options: ['df["ordered_on"] + 9', 'df["ordered_on"] + pd.Timedelta(days=9)', 'df["ordered_on"].dt.day + 9', 'pd.to_datetime(df["ordered_on"] + "9d")'], correct: 1, skill: 'Aritmética de datas', explanation: 'Somar um Timedelta a uma coluna datetime gera outra data; somar um inteiro não tem unidade definida.' },
      { prompt: 'Pedidos não entregues têm delivered_on vazio (NaT). O que acontece com (delivered_on - ordered_on).dt.days nessas linhas?', options: ['Vira 0', 'Gera erro', 'Fica nulo (NaN), e é ignorado por mean()', 'Vira um número negativo'], correct: 2, skill: 'Datas ausentes', explanation: 'Operações com NaT resultam em NaT/NaN; agregações como mean ignoram esses valores, por isso filtre o status se quiser deixar a regra explícita.' },
    ],
    'py-reshape': [
      { prompt: 'Em uma pivot_table, o que margins=True adiciona?', options: ['Bordas na impressão', 'Uma coluna de índice', 'Arredondamento automático', 'Uma linha e uma coluna de totais (nomeadas por margins_name, "All" por padrão)'], correct: 3, skill: 'pivot_table', explanation: 'margins aplica a mesma agregação a cada linha e coluna inteira, gerando os totais; margins_name muda o rótulo.' },
      { prompt: 'Em df.melt(id_vars="client", var_name="estatistica", value_name="valor"), o que vai para a coluna estatistica?', options: ['Os nomes das colunas que foram derretidas', 'Os valores de client', 'A posição de cada linha', 'Os valores numéricos'], correct: 0, skill: 'melt', explanation: 'var_name recebe o nome da coluna de origem de cada valor; value_name recebe o conteúdo da célula.' },
      { prompt: 'Uma pivot_table com columns="zone" tem 4 zonas e 3 categorias no índice. Ao fazer melt de volta (sem margens), quantas linhas resultam?', options: ['4', '7', '12', '3'], correct: 2, skill: 'melt', explanation: 'O formato longo tem uma linha por célula da matriz: 3 categorias x 4 zonas = 12.' },
      { prompt: 'Como fazer pd.crosstab somar uma coluna numérica em vez de contar ocorrências?', options: ['normalize=True', 'Informar values=df["value"] e aggfunc="sum"', 'margins=True', 'Não é possível; use só pivot_table'], correct: 1, skill: 'crosstab', explanation: 'Por padrão crosstab conta; com values e aggfunc ele agrega a coluna informada, como uma pivot_table.' },
      { prompt: 'Em pd.crosstab(..., normalize="all"), qual é a soma de todas as células?', options: ['O número de linhas', '100', 'Depende da coluna', '1'], correct: 3, skill: 'crosstab', explanation: 'normalize="all" divide cada célula pelo total geral, então a tabela inteira soma 1; multiplique por 100 para percentuais.' },
    ],
    'py-final': [
      { prompt: 'Para listar os clientes do cadastro que nunca compraram, qual abordagem é correta?', options: ['Merge interno de customers com sales', 'Merge left de customers com sales e filtrar _merge == "left_only" (ou ~isin)', 'sales.groupby("customer_id").size() == 0', 'customers.dropna()'], correct: 1, skill: 'Anti-join', explanation: 'Quem nunca comprou não aparece em sales, então o groupby nunca gera zero; é preciso partir do cadastro e achar quem ficou sem par.' },
      { prompt: 'Ao calcular a receita líquida por mês, por que agregar devoluções e vendas separadamente antes de subtrair?', options: ['Porque subtrair Series é proibido', 'Porque groupby não aceita duas colunas', 'Para evitar que o merge duplique vendas com mais de uma devolução e garantir o mesmo nível de detalhe nos dois lados', 'Porque é mais rápido de digitar'], correct: 2, skill: 'Validação de resultados', explanation: 'Agregar cada tabela no nível do relatório (mês) antes de juntar evita fan-out e soma dupla.' },
      { prompt: 'np.select([t >= 3000, t >= 1000], ["VIP", "Regular"], default="Ocasional") com t = 3500 resulta em:', options: ['"VIP", porque a primeira condição verdadeira vence', '"Regular", porque a última condição verdadeira vence', '["VIP", "Regular"]', '"Ocasional"'], correct: 0, skill: 'Segmentação', explanation: 'np.select avalia as condições em ordem e usa a primeira verdadeira; por isso as faixas vão da mais restritiva para a mais ampla.' },
      { prompt: 'O crescimento percentual de 1200 para 1500 é:', options: ['20%', '300%', '125%', '25%'], correct: 3, skill: 'Crescimento', explanation: '(1500 / 1200 - 1) * 100 = 25%; o denominador é sempre o período anterior.' },
      { prompt: 'Um relatório mostra a "participação" de cada zona, mas os percentuais somam 140. Qual é a causa mais provável?', options: ['Arredondamento a 2 casas', 'O denominador foi calculado depois de um merge que duplicou linhas, ou cada zona foi dividida por um total diferente', 'A zona tem nome com acento', 'Faltou sort_values'], correct: 1, skill: 'Validação de resultados', explanation: 'Participações sobre o mesmo total geral sempre somam 100 (a menos de arredondamento); somas muito diferentes indicam denominador errado ou linhas duplicadas.' },
    ],
  },
}
