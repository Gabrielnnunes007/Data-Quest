import type { AidMap } from '../types.ts'

export default {
  "py-merge-m1-e1": {
    skills: ["py.merge"],
    hints: [
      "sales só tem o product_id. O nome e a categoria do produto estão em products.",
      "merge junta duas tabelas pelas linhas que têm o mesmo valor numa coluna-chave, passada em on=.",
      "sales.merge(products[['product_id', 'name', 'category']], on='product_id') e depois selecione as três colunas pedidas.",
    ],
    explanation: "m = sales.merge(products[['product_id', 'name', 'category']], on='product_id')\nresultado = m[['sale_id', 'name', 'category']]\n\nO merge procura, para cada venda, o produto com o mesmo product_id e traz as colunas dele. Selecionar só as colunas necessárias de products evita conflito com a coluna unit_price, que existe nas duas tabelas.",
  },
  "py-merge-m1-e2": {
    skills: ["py.merge"],
    hints: [
      "harvests sabe o collector_id de cada colheita. O nome e a guilda do coletor moram em collectors.",
      "A coluna comum às duas tabelas, collector_id, é a chave do merge.",
      "harvests.merge(collectors, on='collector_id') e selecione harvest_id, name e guild.",
    ],
    explanation: "m = harvests.merge(collectors, on='collector_id')\nresultado = m[['harvest_id', 'name', 'guild']]\n\nO merge interno casa cada colheita com o coletor de mesmo collector_id. Depois é só escolher as colunas.",
  },
  "py-merge-m1-e3": {
    skills: ["py.merge"],
    hints: [
      "O nome da espécie e a categoria estão em species. A chave em comum com harvests é species_id.",
      "O merge padrão é interno (how=\"inner\"): só ficam as colheitas cuja espécie existe no catálogo. Depois, rename troca name por especie.",
      "harvests.merge(species, on='species_id'), depois rename(columns={'name': 'especie'}) e selecione as três colunas.",
    ],
    explanation: "m = harvests.merge(species, on='species_id')\nm = m.rename(columns={'name': 'especie'})\nresultado = m[['harvest_id', 'especie', 'category']]\n\nO merge interno descarta as colheitas sem par no catálogo, que é o que o enunciado pede. O rename dá o nome final à coluna name vinda de species.",
    commonErrors: [
      { solution: "m = harvests.merge(species, on='species_id', how='left')\nm = m.rename(columns={'name': 'especie'})\nresultado = m[['harvest_id', 'especie', 'category']]", message: "how=\"left\" mantém as colheitas de espécies fora do catálogo, com especie e category vazias. O pedido é o merge interno." },
    ],
  },
  "py-merge-m1-e4": {
    skills: ["py.merge", "py.groupby"],
    hints: [
      "O tier está em customers, e o faturamento vem de sales. Primeiro leve o tier para cada venda.",
      "Depois do merge por customer_id, cada venda carrega o tier do cliente e um groupby comum resolve.",
      "m.groupby('tier', as_index=False)['total'].sum(), com rename para faturamento e round(2).",
    ],
    explanation: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id')\nresultado = m.groupby('tier', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)\n\nO merge traz o tier para cada linha de sales, e só então o groupby consegue somar por tier. Trazer apenas customer_id e tier deixa a junção enxuta.",
    commonErrors: [
      { solution: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id')\nresultado = m.groupby('tier', as_index=False)['total'].mean().round(2)", message: "mean() dá o ticket médio de cada tier. Faturamento é a soma de total." },
    ],
  },
  "py-merge-m1-e5": {
    skills: ["py.merge", "py.groupby"],
    hints: [
      "São dois merges em sequência, e collectors e species têm a coluna name. Sem cuidado, os nomes se confundem.",
      "O parâmetro suffixes=(\"_c\", \"_s\") diferencia colunas de mesmo nome. Depois, rename dá os nomes finais.",
      "Renomeie name_c para coletor e name_s para especie, e agrupe por ['coletor', 'especie'] somando kg.",
    ],
    explanation: "m = harvests.merge(collectors[['collector_id', 'name']], on='collector_id').merge(species[['species_id', 'name']], on='species_id', suffixes=('_c', '_s'))\nm = m.rename(columns={'name_c': 'coletor', 'name_s': 'especie'})\nresultado = m.groupby(['coletor', 'especie'], as_index=False)['kg'].sum().rename(columns={'kg': 'kg_total'}).round(2)\n\nQuando as duas tabelas têm name, o pandas acrescenta sufixos para não perder nenhuma. Agrupar pelas duas chaves dá uma linha por par coletor e espécie.",
    commonErrors: [
      { solution: "m = harvests.merge(collectors[['collector_id', 'name']], on='collector_id').merge(species[['species_id', 'name']], on='species_id', suffixes=('_c', '_s'))\nm = m.rename(columns={'name_c': 'coletor', 'name_s': 'especie'})\nresultado = m.groupby('coletor', as_index=False)['kg'].sum().round(2)", message: "Agrupar só por coletor junta todas as espécies dele. O pedido é uma linha por combinação de coletor e especie." },
    ],
  },
  "py-merge-m2-e1": {
    skills: ["py.merge", "py.nulls"],
    hints: [
      "Todos os coletores precisam aparecer, inclusive quem não tem nenhuma linha em harvests. A tabela da esquerda é collectors.",
      "how=\"left\" mantém todas as linhas da esquerda. Quem não tem par fica com NaN, que precisa virar 0.",
      "collectors.merge(qtd, on='collector_id', how='left') e depois m['colheitas'].fillna(0).",
    ],
    explanation: "qtd = harvests.groupby('collector_id').size().reset_index(name='colheitas')\nm = collectors.merge(qtd, on='collector_id', how='left')\nm['colheitas'] = m['colheitas'].fillna(0)\nresultado = m[['collector_id', 'name', 'colheitas']]\n\nO merge interno apagaria o coletor sem colheitas. Com how=\"left\" ele fica, com NaN em colheitas, e o fillna(0) transforma isso em zero.",
    commonErrors: [
      { solution: "qtd = harvests.groupby('collector_id').size().reset_index(name='colheitas')\nm = collectors.merge(qtd, on='collector_id')\nresultado = m[['collector_id', 'name', 'colheitas']]", message: "O merge interno some com o coletor que não colheu nada. Use how=\"left\" a partir de collectors e preencha o NaN com 0." },
    ],
  },
  "py-merge-m2-e2": {
    skills: ["py.anti-join", "py.merge"],
    hints: [
      "Você procura colheitas sem par em species, ou seja, as que um merge interno descartaria.",
      "Com indicator=True, o merge cria a coluna _merge dizendo se a linha veio das duas tabelas ou só de uma.",
      "Depois do merge left com indicator, filtre m[m['_merge'] == 'left_only'] e selecione harvest_id e species_id.",
    ],
    explanation: "m = harvests.merge(species, on='species_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'left_only'][['harvest_id', 'species_id']]\n\n'left_only' marca as linhas de harvests que não encontraram espécie no catálogo. Esse é o anti-join do pandas.",
    commonErrors: [
      { solution: "m = harvests.merge(species, on='species_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'both'][['harvest_id', 'species_id']]", message: "'both' são as colheitas que CASARAM com o catálogo. As órfãs são as marcadas como 'left_only'." },
    ],
  },
  "py-merge-m2-e3": {
    skills: ["py.anti-join", "py.merge"],
    hints: [
      "Agora a tabela da esquerda é o catálogo species, e o lado de referência é harvests_2025.",
      "É um anti-join: a coluna _merge, criada pelo indicator, diz para cada espécie se ela encontrou par em usadas ou ficou sozinha.",
      "Depois do merge, filtre m[m['_merge'] == 'left_only'] e devolva species_id e name.",
    ],
    explanation: "usadas = harvests_2025[['species_id']].drop_duplicates()\nm = species.merge(usadas, on='species_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'left_only'][['species_id', 'name']]\n\nO drop_duplicates em usadas evita repetir espécies no merge. left_only são as espécies do catálogo sem nenhum par em 2025.",
    commonErrors: [
      { solution: "usadas = harvests_2025[['species_id']].drop_duplicates()\nm = species.merge(usadas, on='species_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'both'][['species_id', 'name']]", message: "'both' lista as espécies que APARECEM em 2025. As que não aparecem estão marcadas como 'left_only'." },
    ],
  },
  "py-merge-m2-e4": {
    skills: ["py.merge", "py.nulls", "py.groupby"],
    hints: [
      "O coletor que não colheu nada também entra na média da sua guilda, com valor 0.",
      "Some value por coletor, junte a collectors com how=\"left\" e preencha o NaN com 0 antes de tirar a média.",
      "m['value'] = m['value'].fillna(0) e depois m.groupby('guild', as_index=False)['value'].mean().",
    ],
    explanation: "v = harvests.groupby('collector_id', as_index=False)['value'].sum()\nm = collectors.merge(v, on='collector_id', how='left')\nm['value'] = m['value'].fillna(0)\nresultado = m.groupby('guild', as_index=False)['value'].mean().rename(columns={'value': 'media_valor'}).round(2)\n\nCom o merge left e o fillna(0), o coletor sem colheitas entra no denominador da média da guilda. Um merge interno o ignoraria e inflaria a média.",
    commonErrors: [
      { solution: "v = harvests.groupby('collector_id', as_index=False)['value'].sum()\nm = collectors.merge(v, on='collector_id')\nresultado = m.groupby('guild', as_index=False)['value'].mean().round(2)", message: "O merge interno deixa de fora o coletor sem colheitas, e a média da guilda dele sobe. Use how=\"left\" e fillna(0)." },
    ],
  },
  "py-merge-m2-e5": {
    skills: ["py.merge", "py.nulls"],
    hints: [
      "Todas as espécies do catálogo aparecem, mesmo as que não foram colhidas em algum dos períodos.",
      "Resuma cada período por species_id e faça dois merges left a partir de species. As ausências viram NaN.",
      "species[['species_id', 'name']].merge(k25, on='species_id', how='left').merge(k26, ..., how='left') e fillna(0) nas duas colunas.",
    ],
    explanation: "k25 = harvests_2025.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2025'})\nk26 = harvests.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2026'})\nm = species[['species_id', 'name']].merge(k25, on='species_id', how='left').merge(k26, on='species_id', how='left')\nm[['kg_2025', 'kg_2026']] = m[['kg_2025', 'kg_2026']].fillna(0).round(2)\nresultado = m\n\nPartir de species com merges left garante uma linha por espécie do catálogo. O fillna(0) transforma \"não colhida\" em 0 kg.",
    commonErrors: [
      { solution: "k25 = harvests_2025.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2025'})\nk26 = harvests.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_2026'})\nm = species[['species_id', 'name']].merge(k25, on='species_id').merge(k26, on='species_id')\nresultado = m.round(2)", message: "Os merges internos apagam as espécies que não foram colhidas em algum período. Use how=\"left\" e preencha com 0." },
    ],
  },
  "py-merge-m3-e1": {
    skills: ["py.concat", "py.groupby"],
    hints: [
      "harvests_2025 e harvests têm as mesmas colunas. A ideia é colocar uma embaixo da outra, não lado a lado.",
      "pd.concat recebe uma lista de DataFrames e empilha as linhas. ignore_index=True refaz o índice.",
      "Com todas = pd.concat([...], ignore_index=True), faça todas.groupby('collector_id', as_index=False)['value'].sum().",
    ],
    explanation: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\nresultado = todas.groupby('collector_id', as_index=False)['value'].sum()\nresultado.columns = ['collector_id', 'valor_total']\n\nconcat empilha linhas de tabelas com as mesmas colunas, sem precisar de chave. Depois o groupby soma os dois períodos juntos.",
    commonErrors: [
      { solution: "resultado = harvests.groupby('collector_id', as_index=False)['value'].sum()", message: "Isso soma só as colheitas de harvests. Empilhe harvests_2025 junto com pd.concat antes de agrupar." },
    ],
  },
  "py-merge-m3-e2": {
    skills: ["py.merge", "py.groupby"],
    hints: [
      "region está em stores e category está em products. sales tem as duas chaves: store_id e product_id.",
      "Encadeie dois merges a partir de sales, cada um com sua chave, e agrupe pelas duas colunas trazidas.",
      "Depois do segundo merge com products[['product_id', 'category']], agrupe por ['region', 'category'] somando total.",
    ],
    explanation: "m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.groupby(['region', 'category'], as_index=False)['total'].sum()\nresultado.columns = ['region', 'category', 'faturamento']\n\nCada merge traz uma dimensão para as vendas, e o groupby com duas chaves cria uma linha por combinação existente de região e categoria.",
    commonErrors: [
      { solution: "m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.groupby('region', as_index=False)['total'].sum()", message: "Agrupar só por region mistura todas as categorias. A chave do groupby precisa ter region e category." },
    ],
  },
  "py-merge-m3-e3": {
    skills: ["py.concat", "py.named-agg"],
    hints: [
      "Depois de empilhar, você precisa saber de qual tabela veio cada linha. Por isso a coluna periodo.",
      "assign(periodo=\"...\") cria a coluna com um valor fixo em cada tabela, antes do concat.",
      "harvests_2025.assign(periodo='2025') e harvests.assign(periodo='2026'); depois agg com colheitas=('harvest_id', 'count') e valor=('value', 'sum').",
    ],
    explanation: "todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo='2026')], ignore_index=True)\nresultado = todas.groupby('periodo', as_index=False).agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum')).round(2)\n\nMarcar cada parte antes de empilhar preserva a origem das linhas. Os textos \"2025\" e \"2026\" precisam corresponder às tabelas certas.",
    commonErrors: [
      { solution: "todas = pd.concat([harvests_2025.assign(periodo='2026'), harvests.assign(periodo='2025')], ignore_index=True)\nresultado = todas.groupby('periodo', as_index=False).agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum')).round(2)", message: "Os rótulos estão trocados: harvests_2025 é o período \"2025\" e harvests é o \"2026\"." },
    ],
  },
  "py-merge-m3-e4": {
    skills: ["py.concat", "py.merge"],
    hints: [
      "São dois passos: empilhar os dois períodos e só então buscar a category de cada colheita em species.",
      "pd.concat junta as linhas. Depois um merge interno por species_id traz a categoria e descarta quem está fora do catálogo.",
      "todas.merge(species[['species_id', 'category']], on='species_id') e groupby('category') somando value.",
    ],
    explanation: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\nm = todas.merge(species[['species_id', 'category']], on='species_id')\nresultado = m.groupby('category', as_index=False)['value'].sum().rename(columns={'value': 'valor'}).round(2)\n\nEmpilhar antes do merge evita repetir a junção duas vezes. O merge interno deixa de fora as colheitas sem espécie no catálogo, como pedido.",
    commonErrors: [
      { solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = m.groupby('category', as_index=False)['value'].sum().round(2)", message: "Faltou o período de 2025: empilhe harvests_2025 e harvests com pd.concat antes do merge." },
    ],
  },
  "py-merge-m3-e5": {
    skills: ["py.merge", "py.share-of-total"],
    hints: [
      "customers e stores têm city. Depois dos dois merges, você precisa comparar a cidade do cliente com a da loja.",
      "suffixes=(\"_cliente\", \"_loja\") separa as duas colunas city. A comparação == gera True/False, e a média disso é a proporção.",
      "m['local'] = m['city_cliente'] == m['city_loja'], depois groupby('region')['local'].mean() vezes 100, com round(2).",
    ],
    explanation: "m = sales.merge(customers[['customer_id', 'city']], on='customer_id').merge(stores[['store_id', 'city', 'region']], on='store_id', suffixes=('_cliente', '_loja'))\nm['local'] = m['city_cliente'] == m['city_loja']\nr = m.groupby('region', as_index=False)['local'].mean()\nr['pct_local'] = (r['local'] * 100).round(2)\nresultado = r[['region', 'pct_local']]\n\nComparar NaN com um texto dá False, então clientes sem cidade contam como não locais automaticamente. A média do booleano é a fração de vendas locais.",
    commonErrors: [
      { solution: "m = sales.merge(customers[['customer_id', 'city']], on='customer_id').merge(stores[['store_id', 'city', 'region']], on='store_id', suffixes=('_cliente', '_loja'))\nm['local'] = m['city_cliente'] == m['city_loja']\nresultado = m.groupby('region', as_index=False)['local'].sum()", message: "sum() dá a quantidade de vendas locais, não o percentual. Use mean() sobre o booleano e multiplique por 100." },
    ],
  },
  "py-merge-m4-e1": {
    skills: ["py.merge", "py.groupby"],
    hints: [
      "guild vem de collectors e category vem de species. harvests tem as duas chaves.",
      "Encadeie dois merges internos a partir de harvests e agrupe pelas duas colunas trazidas.",
      "Depois do merge com species[['species_id', 'category']], agrupe por ['guild', 'category'] e some value.",
    ],
    explanation: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id').merge(species[['species_id', 'category']], on='species_id')\nresultado = m.groupby(['guild', 'category'], as_index=False)['value'].sum().round(2)\nresultado.columns = ['guild', 'category', 'valor']\n\nCada merge acrescenta uma dimensão às colheitas, e o groupby com duas chaves gera uma linha por par existente de guilda e categoria.",
    commonErrors: [
      { solution: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id').merge(species[['species_id', 'category']], on='species_id')\nresultado = m.groupby('guild', as_index=False)['value'].sum().round(2)", message: "Agrupar só por guild junta todas as categorias. Use as duas chaves: guild e category." },
    ],
  },
  "py-merge-m4-e2": {
    skills: ["py.merge", "py.share-of-total"],
    hints: [
      "home_zone está em collectors e zone está em harvests. Depois do merge, as duas ficam na mesma linha.",
      "A comparação zone != home_zone gera True para colheitas fora de casa. A média desse booleano por coletor é a fração.",
      "m['fora'] = m['zone'] != m['home_zone'], depois groupby('name')['fora'].mean() vezes 100 e round(2).",
    ],
    explanation: "m = harvests.merge(collectors[['collector_id', 'name', 'home_zone']], on='collector_id')\nm['fora'] = m['zone'] != m['home_zone']\nresultado = m.groupby('name', as_index=False)['fora'].mean()\nresultado['fora'] = (resultado['fora'] * 100).round(2)\nresultado.columns = ['name', 'pct_fora']\n\nCom as duas zonas na mesma linha, a comparação é direta. mean() sobre True/False dá a proporção de colheitas fora de casa.",
    commonErrors: [
      { solution: "m = harvests.merge(collectors[['collector_id', 'name', 'home_zone']], on='collector_id')\nm['fora'] = m['zone'] == m['home_zone']\nresultado = m.groupby('name', as_index=False)['fora'].mean()\nresultado['fora'] = (resultado['fora'] * 100).round(2)", message: "A comparação está invertida: == marca as colheitas EM casa. Fora de casa é zone != home_zone." },
    ],
  },
  "py-merge-m4-e3": {
    skills: ["py.merge", "py.groupby"],
    hints: [
      "O nome do vendedor está em sellers e o nome da loja em stores. As duas tabelas chamam essa coluna de name.",
      "No segundo merge, suffixes=(\"_vendedor\", \"_loja\") cria name_vendedor e name_loja sem confusão.",
      "Agrupe por ['name_vendedor', 'name_loja'] somando total e renomeie as colunas para vendedor, loja e faturamento.",
    ],
    explanation: "m = sales.merge(sellers[['seller_id', 'name']], on='seller_id').merge(stores[['store_id', 'name']], on='store_id', suffixes=('_vendedor', '_loja'))\nresultado = m.groupby(['name_vendedor', 'name_loja'], as_index=False)['total'].sum()\nresultado.columns = ['vendedor', 'loja', 'faturamento']\n\nOs sufixos mantêm os dois name lado a lado, e o groupby pelo par vendedor e loja soma o faturamento de cada vendedor com a loja ao lado.",
    commonErrors: [
      { solution: "m = sales.merge(sellers[['seller_id', 'name']], on='seller_id').merge(stores[['store_id', 'name']], on='store_id', suffixes=('_vendedor', '_loja'))\nresultado = m.groupby('name_loja', as_index=False)['total'].sum()", message: "Agrupar só pela loja junta os vendedores dela. O pedido é por vendedor, com o nome da loja ao lado." },
    ],
  },
  "py-merge-m4-e4": {
    skills: ["py.merge", "py.business-metric", "py.named-agg"],
    hints: [
      "São dois resumos por tier com bases diferentes: o faturamento vem de todas as vendas, as devoluções só das vendas devolvidas.",
      "Resuma cada base separadamente e só depois junte os dois resumos por tier. Juntar as tabelas brutas antes encolhe o faturamento.",
      "dev = returns.merge(st[['sale_id', 'tier']], on='sale_id') com agg de return_id e refund; depois fat.merge(dev, on='tier', how='left').",
    ],
    explanation: "st = sales.merge(customers[['customer_id', 'tier']], on='customer_id')\nfat = st.groupby('tier', as_index=False)['total'].sum()\ndev = returns.merge(st[['sale_id', 'tier']], on='sale_id').groupby('tier', as_index=False).agg(devolucoes=('return_id', 'count'), reembolso=('refund', 'sum'))\nm = fat.merge(dev, on='tier', how='left')\nm['pct_reembolsado'] = (100 * m['reembolso'] / m['total']).round(2)\nresultado = m[['tier', 'devolucoes', 'reembolso', 'pct_reembolsado']]\n\nO faturamento precisa de todas as vendas do tier no denominador. Resumir antes e juntar os resumos evita que o merge com returns filtre as vendas sem devolução.",
    commonErrors: [
      { solution: "st = sales.merge(customers[['customer_id', 'tier']], on='customer_id')\nm = st.merge(returns, on='sale_id')\nr = m.groupby('tier', as_index=False).agg(devolucoes=('return_id', 'count'), reembolso=('refund', 'sum'), total=('total', 'sum'))\nr['pct_reembolsado'] = (100 * r['reembolso'] / r['total']).round(2)\nresultado = r[['tier', 'devolucoes', 'reembolso', 'pct_reembolsado']]", message: "Depois do merge interno com returns, só sobram as vendas devolvidas, e o total vira o faturamento delas. Calcule o faturamento por tier sobre todas as vendas." },
    ],
  },
  "py-merge-m4-e5": {
    skills: ["py.merge", "py.share-of-total"],
    hints: [
      "O percentual é dentro de cada loja: o faturamento de clientes ouro dividido pelo faturamento total da mesma loja.",
      "A coluna ouro já guarda o total só das vendas de tier ouro (0 nas demais). Some ouro e total por loja.",
      "g = m.groupby('name', as_index=False)[['ouro', 'total']].sum() e pct_ouro = 100 * g['ouro'] / g['total'], com round(2).",
    ],
    explanation: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(stores[['store_id', 'name']], on='store_id')\nm['ouro'] = m['total'].where(m['tier'] == 'ouro', 0)\ng = m.groupby('name', as_index=False)[['ouro', 'total']].sum()\ng['pct_ouro'] = (100 * g['ouro'] / g['total']).round(2)\nresultado = g[['name', 'pct_ouro']]\n\nSomar ouro e total no mesmo groupby dá numerador e denominador da mesma loja. Dividir pelo faturamento do reino inteiro mediria outra coisa.",
    commonErrors: [
      { solution: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(stores[['store_id', 'name']], on='store_id')\nm['ouro'] = m['total'].where(m['tier'] == 'ouro', 0)\ng = m.groupby('name', as_index=False)['ouro'].sum()\ng['pct_ouro'] = (100 * g['ouro'] / m['total'].sum()).round(2)\nresultado = g[['name', 'pct_ouro']]", message: "O denominador é o faturamento do reino inteiro. O pedido é a participação dentro de cada loja: divida pelo total da própria loja." },
    ],
  },
  "py-merge-m5-e1": {
    skills: ["py.merge-validate", "py.merge"],
    hints: [
      "Cada loja tem 2 vendedores. Juntar pela loja faz cada venda casar com os dois e aparecer duas vezes.",
      "Esse é o fan-out: uma chave que não é única no lado direito multiplica as linhas. A chave certa identifica um vendedor só.",
      "certo = sales.merge(sellers[['seller_id', 'name']], on='seller_id') e some total em cada versão.",
    ],
    explanation: "errado = sales.merge(sellers[['store_id', 'name']], on='store_id')\ncerto = sales.merge(sellers[['seller_id', 'name']], on='seller_id')\nresultado = pd.DataFrame({'total_errado': [errado['total'].sum()], 'total_certo': [certo['total'].sum()]})\n\nseller_id é único em sellers, então cada venda casa com uma linha só. store_id se repete em sellers e duplica as vendas. merge(..., validate=\"many_to_one\") teria acusado o problema.",
    commonErrors: [
      { solution: "errado = sales['total'].sum()\ncerto = sales.merge(sellers[['seller_id', 'name']], on='seller_id')\nresultado = pd.DataFrame({'total_errado': [errado], 'total_certo': [certo['total'].sum()]})", message: "total_errado deve reproduzir o erro do colega: some total depois do merge por store_id, que duplica as vendas." },
    ],
  },
  "py-merge-m5-e2": {
    skills: ["py.merge", "py.nulls", "py.anti-join"],
    hints: [
      "O merge interno descarta as colheitas cujo species_id não está no catálogo, e o valor delas some.",
      "how=\"left\" mantém todas as colheitas. As sem par ficam com category NaN, que você pode preencher.",
      "Use how='left' e m['category'].fillna('Sem catálogo') antes do groupby por category.",
    ],
    explanation: "m = harvests.merge(species[['species_id', 'category']], on='species_id', how='left')\nm['category'] = m['category'].fillna('Sem catálogo')\nresultado = m.groupby('category', as_index=False)['value'].sum().round(2)\nresultado.columns = ['category', 'valor']\n\nCom o merge left nenhuma colheita se perde, e o fillna dá um rótulo para as órfãs. Assim a soma das categorias bate com o valor total de harvests.",
    commonErrors: [
      { solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = m.groupby('category', as_index=False)['value'].sum().round(2)", message: "Esse é o merge interno do colega: as colheitas fora do catálogo somem. Use how=\"left\" e rotule as órfãs como \"Sem catálogo\"." },
    ],
  },
  "py-merge-m5-e3": {
    skills: ["py.merge", "py.text-clean"],
    hints: [
      "Os nomes de field_log têm espaços e maiúsculas tortas, e os de collectors estão no formato \"Ayla Musgo\".",
      "Uma chave de texto só casa se for idêntica. Padronize collector com strip() e title() antes do merge.",
      "fl['collector'] = fl['collector'].str.strip().str.title() e depois o mesmo merge com left_on='collector', right_on='name'.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nm = fl.merge(collectors[['name', 'guild']], left_on='collector', right_on='name')\nresultado = m.groupby('guild').size().reset_index(name='registros')\n\nO merge compara textos exatamente. Depois da padronização, os nomes do caderno passam a ser iguais aos de collectors e os registros voltam a casar.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nm = fl.merge(collectors[['name', 'guild']], left_on='collector', right_on='name')\nresultado = m.groupby('guild').size().reset_index(name='registros')", message: "Sem padronizar collector, só casam os nomes já escritos certinho. Aplique strip() e title() antes do merge." },
    ],
  },
  "py-merge-m5-e4": {
    skills: ["py.type-convert", "py.merge"],
    hints: [
      "O erro diz que uma chave é int64 e a outra é object (texto). As duas colunas store_id precisam ter o mesmo tipo.",
      "astype(int) converte a coluna de texto para inteiro. Depois disso o merge funciona normalmente.",
      "metas['store_id'] = metas['store_id'].astype(int) antes do merge, e pct_meta = 100 * faturamento / meta, com round(2).",
    ],
    explanation: "metas = pd.DataFrame({'store_id': ['1', '2', '3', '4', '5', '6'], 'meta': [5000, 6500, 8000, 6000, 5500, 4500]})\nmetas['store_id'] = metas['store_id'].astype(int)\nfat = sales.groupby('store_id', as_index=False)['total'].sum()\nm = fat.merge(metas, on='store_id')\nm['pct_meta'] = (100 * m['total'] / m['meta']).round(2)\nresultado = m[['store_id', 'total', 'meta', 'pct_meta']]\nresultado.columns = ['store_id', 'faturamento', 'meta', 'pct_meta']\n\nO merge só casa chaves do mesmo tipo: \"1\" e 1 são valores diferentes. Converter a coluna de metas resolve a junção.",
    commonErrors: [
      { solution: "metas = pd.DataFrame({'store_id': ['1', '2', '3', '4', '5', '6'], 'meta': [5000, 6500, 8000, 6000, 5500, 4500]})\nmetas['store_id'] = metas['store_id'].astype(int)\nfat = sales.groupby('store_id', as_index=False)['total'].sum()\nm = fat.merge(metas, on='store_id')\nm['pct_meta'] = (100 * m['meta'] / m['total']).round(2)\nresultado = m[['store_id', 'total', 'meta', 'pct_meta']]", message: "A divisão está invertida: pct_meta é faturamento dividido pela meta, vezes 100." },
    ],
  },
  "py-merge-m5-e5": {
    skills: ["py.merge", "py.mask", "py.nulls"],
    hints: [
      "Filtrar depois do merge left apaga as linhas sem par, porque a category delas é NaN e não é igual a \"Resina\".",
      "A ordem importa: filtre as colheitas de Resina primeiro, conte por coletor e só depois faça o merge left a partir de collectors.",
      "r = colheitas de category 'Resina', qtd = r.groupby('collector_id').size(), collectors[['collector_id', 'name']].merge(qtd, how='left') e fillna(0).",
    ],
    explanation: "r = harvests.merge(species[['species_id', 'category']], on='species_id')\nr = r[r['category'] == 'Resina']\nqtd = r.groupby('collector_id').size().reset_index(name='colheitas_resina')\nm = collectors[['collector_id', 'name']].merge(qtd, on='collector_id', how='left')\nm['colheitas_resina'] = m['colheitas_resina'].fillna(0)\nresultado = m\n\nO merge left só protege as linhas sem par se nenhum filtro vier depois. Filtrando antes, quem não colheu resina continua na tabela com NaN, que vira 0.",
    commonErrors: [
      { solution: "m = collectors[['collector_id', 'name']].merge(harvests, on='collector_id', how='left').merge(species[['species_id', 'category']], on='species_id', how='left')\nm = m[m['category'] == 'Resina']\nresultado = m.groupby(['collector_id', 'name']).size().reset_index(name='colheitas_resina')", message: "Esse é o código do colega: o filtro depois do merge left apaga quem não colheu resina. Filtre as colheitas antes e faça o merge left depois." },
    ],
  },
} satisfies AidMap
