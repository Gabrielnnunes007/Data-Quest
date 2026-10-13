import type { AidMap } from '../types.ts'

export default {
  'py-reshape-m1-e1': {
    skills: ['py.pivot-table', 'py.datetime'],
    hints: [
      'A matriz tem zone nas linhas e o número do mês de harvest_date nas colunas. Cada célula é um total de value.',
      'A pivot_table recebe index (linhas), columns (colunas), values (o que agregar) e aggfunc. O fill_value=0 preenche as combinações sem colheita.',
      "Com a coluna mes criada, use harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0).",
    ],
    explanation: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0)\n\nA pivot_table leva a tabela do formato longo para o largo: cada valor distinto de mes vira uma coluna. O aggfunc='sum' é obrigatório aqui, porque o padrão da pivot_table é a média.",
    commonErrors: [
      { solution: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.pivot_table(index='zone', columns='mes', values='value', fill_value=0)", message: 'Sem aggfunc, a pivot_table calcula a média de value em cada célula. O enunciado pede a soma: passe aggfunc="sum".' },
    ],
  },
  'py-reshape-m1-e2': {
    skills: ['py.pivot-table', 'py.merge'],
    hints: [
      'A categoria não está em sales: ela vem de products. A matriz cruza category com store_id.',
      'Depois do merge, a pivot_table usa category como index, store_id como columns e quantity como values, somando.',
      "Use m.pivot_table(index='category', columns='store_id', values='quantity', aggfunc='sum', fill_value=0).",
    ],
    explanation: "m = sales.merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='category', columns='store_id', values='quantity', aggfunc='sum', fill_value=0)\n\nO merge traz a categoria para cada venda; a pivot_table soma as unidades por categoria e loja e o fill_value=0 marca as combinações sem venda.",
    commonErrors: [
      { solution: "m = sales.merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='category', columns='store_id', values='quantity', aggfunc='count', fill_value=0)", message: 'O aggfunc="count" conta quantas vendas houve, não quantas unidades saíram. Para o total de quantity, use aggfunc="sum".' },
    ],
  },
  'py-reshape-m1-e3': {
    skills: ['py.pivot-table'],
    hints: [
      'Uma linha por client e uma coluna para cada valor distinto de status. Cada célula soma amount.',
      'A coluna que vira cabeçalho vai no parâmetro columns da pivot_table. As combinações sem pedido precisam aparecer como 0.',
      "Complete com columns='status' e mantenha values='amount', aggfunc='sum', fill_value=0 e o .round(2) no final.",
    ],
    explanation: "resultado = orders.pivot_table(index='client', columns='status', values='amount', aggfunc='sum', fill_value=0).round(2)\n\nOs valores distintos de status viram as colunas. Sem fill_value=0, um cliente sem pedido cancelado ficaria com NaN nessa coluna em vez de 0.",
    commonErrors: [
      { solution: "resultado = orders.pivot_table(index='client', columns='status', values='amount', aggfunc='sum').round(2)", message: 'Sem fill_value=0, as combinações sem pedido ficam vazias (NaN). O enunciado pede 0 nessas células.' },
    ],
  },
  'py-reshape-m1-e4': {
    skills: ['py.pivot-table', 'py.datetime'],
    hints: [
      'Aqui cada célula é uma contagem de vendas, por loja e por mês de sale_date, e não uma soma de valores.',
      'Com values="sale_id", o aggfunc="count" conta as linhas de cada combinação. Somar sale_id somaria números de identificação.',
      "Complete o aggfunc com 'count' na pivot_table de index='store_id' e columns='mes', mantendo fill_value=0.",
    ],
    explanation: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.pivot_table(index='store_id', columns='mes', values='sale_id', aggfunc='count', fill_value=0)\n\nO count conta quantos sale_id existem em cada célula, ou seja, quantas vendas. Um id não é uma medida: somar ou tirar média dele não tem significado.",
    commonErrors: [
      { solution: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.pivot_table(index='store_id', columns='mes', values='sale_id', aggfunc='sum', fill_value=0)", message: 'O aggfunc="sum" somou os números de sale_id, que são identificadores. Para contar as vendas, use aggfunc="count".' },
    ],
  },
  'py-reshape-m1-e5': {
    skills: ['py.pivot-table', 'py.merge'],
    hints: [
      'Além da matriz de category por zone, o Conselho quer uma coluna e uma linha extras com os totais.',
      'O parâmetro margins=True da pivot_table acrescenta os totais de linha e de coluna; margins_name define o rótulo deles.',
      "Complete com margins=True e margins_name='Total' na pivot_table de kg, e mantenha o .round(2).",
    ],
    explanation: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = m.pivot_table(index='category', columns='zone', values='kg', aggfunc='sum', margins=True, margins_name='Total').round(2)\n\nO margins aplica a mesma agregação (soma) nas linhas e nas colunas inteiras, criando a coluna Total e a linha Total. O margins_name troca o rótulo padrão \"All\".",
    commonErrors: [
      { solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = m.pivot_table(index='category', columns='zone', values='kg', aggfunc='sum').round(2)", message: 'Faltaram os totais: sem margins=True não aparecem a coluna nem a linha Total. Use margins=True com margins_name="Total".' },
    ],
  },
  'py-reshape-m2-e1': {
    skills: ['py.reshape', 'py.nulls'],
    hints: [
      'As três colunas de data de orders viram linhas: cada pedido gera até três eventos. order_id fica fixo.',
      'O melt recebe id_vars (o que se repete), value_vars (as colunas que viram linhas), var_name e value_name. Eventos que não aconteceram ficam com data vazia.',
      "Use orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data') e depois dropna(subset=['data']).",
    ],
    explanation: "m = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data')\nresultado = m.dropna(subset=['data'])\n\nO melt empilha as três colunas de data: o nome da coluna de origem vai para evento e o valor para data. Pedidos não enviados ou não entregues geram linhas com data NaT, que o dropna remove.",
    commonErrors: [
      { solution: "resultado = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data')", message: 'Ficaram os eventos sem data: pedidos ainda não enviados ou não entregues geram linhas vazias. Remova-as com dropna(subset=["data"]).' },
    ],
  },
  'py-reshape-m2-e2': {
    skills: ['py.reshape', 'py.named-agg'],
    hints: [
      'O código inicial já monta a tabela larga com kg_total e valor_total. Falta empilhar essas duas colunas.',
      'No melt, id_vars é a coluna que se repete em cada linha. Sem value_vars, todas as outras colunas são empilhadas.',
      "Use largo.melt(id_vars='collector_id', var_name='metrica', value_name='valor').",
    ],
    explanation: "largo = harvests.groupby('collector_id', as_index=False).agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))\nresultado = largo.melt(id_vars='collector_id', var_name='metrica', value_name='valor')\n\nO collector_id fica como identificador e as duas métricas viram linhas, com o nome da coluna em metrica. Sem id_vars, o próprio collector_id seria empilhado como se fosse uma métrica.",
    commonErrors: [
      { solution: "largo = harvests.groupby('collector_id', as_index=False).agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))\nresultado = largo.melt(var_name='metrica', value_name='valor')", message: 'Sem id_vars, o collector_id também foi empilhado como uma métrica e a coluna de identificação sumiu. Passe id_vars="collector_id".' },
    ],
  },
  'py-reshape-m2-e3': {
    skills: ['py.reshape', 'py.named-agg'],
    hints: [
      'A tabela larga com as três estatísticas por client já está pronta no código inicial. Falta levá-la ao formato longo.',
      'O melt com id_vars="client" empilha todas as outras colunas; var_name e value_name dão os nomes pedidos.',
      "Use largo.melt(id_vars='client', var_name='estatistica', value_name='valor').",
    ],
    explanation: "largo = orders.groupby('client', as_index=False).agg(pedido_min=('amount', 'min'), pedido_medio=('amount', 'mean'), pedido_max=('amount', 'max')).round(2)\nresultado = largo.melt(id_vars='client', var_name='estatistica', value_name='valor')\n\nCada cliente vira três linhas, uma por estatística. O nome da coluna de origem (pedido_min, pedido_medio, pedido_max) vai para estatistica.",
    commonErrors: [
      { solution: "largo = orders.groupby('client', as_index=False).agg(pedido_min=('amount', 'min'), pedido_medio=('amount', 'mean'), pedido_max=('amount', 'max')).round(2)\nresultado = largo.melt(id_vars='client', value_vars=['pedido_medio'], var_name='estatistica', value_name='valor')", message: 'Com value_vars=["pedido_medio"] só a média foi empilhada. O enunciado quer as três estatísticas: deixe value_vars de fora ou liste as três.' },
    ],
  },
  'py-reshape-m2-e4': {
    skills: ['py.reshape', 'py.datetime', 'py.groupby'],
    hints: [
      'O log de eventos já vem pronto do código inicial. A contagem é por duas chaves: o tipo do evento e o mês da data.',
      'O mês com ano sai de .dt.strftime("%Y-%m") sobre a coluna data. Um groupby com duas chaves e size() conta as linhas.',
      "Crie log['mes'] = log['data'].dt.strftime('%Y-%m') e faça log.groupby(['evento', 'mes']).size().reset_index(name='eventos').",
    ],
    explanation: "log = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data').dropna(subset=['data'])\nlog['mes'] = log['data'].dt.strftime('%Y-%m')\nresultado = log.groupby(['evento', 'mes']).size().reset_index(name='eventos')\n\nNo formato longo, todas as datas estão numa coluna só, então um único strftime e um único groupby contam os três tipos de evento de uma vez.",
    commonErrors: [
      { solution: "log = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data').dropna(subset=['data'])\nlog['mes'] = log['data'].dt.month\nresultado = log.groupby(['evento', 'mes']).size().reset_index(name='eventos')", message: 'O dt.month devolve só o número do mês, sem o ano. O enunciado pede o mês como texto "AAAA-MM": use dt.strftime("%Y-%m").' },
    ],
  },
  'py-reshape-m2-e5': {
    skills: ['py.reshape', 'py.pivot-table', 'py.mask'],
    hints: [
      'São três passos: largo com pivot_table, de volta ao longo com melt e, por fim, um filtro nas células com valor abaixo de 1000.',
      'A pivot_table precisa de aggfunc="sum". No melt, zone é o id_vars e as colunas de mês viram a coluna mes.',
      "Use largo.melt(id_vars='zone', var_name='mes', value_name='valor'), arredonde valor e filtre longo[longo['valor'] < 1000].",
    ],
    explanation: "harvests['mes'] = harvests['harvest_date'].dt.month\nlargo = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum').reset_index()\nlongo = largo.melt(id_vars='zone', var_name='mes', value_name='valor')\nlongo['valor'] = longo['valor'].round(2)\nresultado = longo[longo['valor'] < 1000][['zone', 'mes', 'valor']]\n\nO melt desfaz a pivot_table: cada célula da matriz vira uma linha (zone, mes, valor). No formato longo, filtrar células é uma máscara comum.",
    commonErrors: [
      { solution: "harvests['mes'] = harvests['harvest_date'].dt.month\nlargo = harvests.pivot_table(index='zone', columns='mes', values='value').reset_index()\nlongo = largo.melt(id_vars='zone', var_name='mes', value_name='valor')\nlongo['valor'] = longo['valor'].round(2)\nresultado = longo[longo['valor'] < 1000][['zone', 'mes', 'valor']]", message: 'Sem aggfunc, a pivot_table calcula a média de value por célula, e quase todas ficam abaixo de 1000. O enunciado pede a soma: aggfunc="sum".' },
    ],
  },
  'py-reshape-m3-e1': {
    skills: ['py.pivot-table'],
    hints: [
      'É uma contagem de pedidos de orders cruzando duas colunas de texto: client e status.',
      'O pd.crosstab recebe primeiro a Series das linhas e depois a Series das colunas, e conta as combinações.',
      "Complete com pd.crosstab(orders['client'], orders['status']).",
    ],
    explanation: "resultado = pd.crosstab(orders['client'], orders['status'])\n\nO crosstab conta quantas vezes cada par (client, status) aparece. Combinações sem pedido já saem com 0, sem precisar de fill_value.",
    commonErrors: [
      { solution: "resultado = pd.crosstab(orders['status'], orders['client'])", message: 'Linhas e colunas trocadas: o primeiro argumento do crosstab vira as linhas. O enunciado quer client nas linhas e status nas colunas.' },
    ],
  },
  'py-reshape-m3-e2': {
    skills: ['py.pivot-table', 'py.share-of-total', 'py.merge'],
    hints: [
      'A guilda não está em harvests: ela vem de collectors. E o percentual é dentro de cada zona, então cada linha soma 100.',
      'O parâmetro normalize do crosstab transforma contagens em proporções: "index" divide pelo total da linha, "columns" pelo da coluna e "all" pelo total geral.',
      "Use pd.crosstab(m['zone'], m['guild'], normalize='index') e multiplique por 100.",
    ],
    explanation: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = pd.crosstab(m['zone'], m['guild'], normalize='index') * 100\n\nCom normalize='index', cada contagem é dividida pelo total da sua linha (a zona), então cada linha soma 1, ou 100 depois da multiplicação.",
    commonErrors: [
      { solution: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = pd.crosstab(m['zone'], m['guild'], normalize='columns') * 100", message: 'Com normalize="columns", cada guilda soma 100. A pergunta é sobre a composição de cada zona, então cada linha deve somar 100: use normalize="index".' },
    ],
  },
  'py-reshape-m3-e3': {
    skills: ['py.pivot-table', 'py.merge'],
    hints: [
      'A category de cada colheita está em species. Junte as tabelas antes de cruzar zone com category.',
      'Depois do merge por species_id, o pd.crosstab conta as combinações de duas colunas.',
      "Use pd.crosstab(m['zone'], m['category']), com zone primeiro porque ela vira as linhas.",
    ],
    explanation: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = pd.crosstab(m['zone'], m['category'])\n\nO merge traz a categoria para cada colheita e o crosstab conta as colheitas de cada par zona e categoria.",
    commonErrors: [
      { solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = pd.crosstab(m['category'], m['zone'])", message: 'Linhas e colunas trocadas: o primeiro argumento do crosstab vira as linhas. Ponha zone primeiro e category depois.' },
    ],
  },
  'py-reshape-m3-e4': {
    skills: ['py.pivot-table', 'py.merge'],
    hints: [
      'A matriz conta colheitas por guild e zone, e precisa da linha e da coluna de totais.',
      'O crosstab também aceita margins=True, que soma as linhas e as colunas; margins_name dá o rótulo.',
      "No código inicial, troque as reticências: os dois parâmetros recebem True e o texto 'Total', ficando pd.crosstab(m['guild'], m['zone'], margins=True, margins_name='Total').",
    ],
    explanation: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = pd.crosstab(m['guild'], m['zone'], margins=True, margins_name='Total')\n\nO margins acrescenta a coluna Total (colheitas de cada guilda) e a linha Total (colheitas de cada zona), com o total geral no canto.",
    commonErrors: [
      { solution: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = pd.crosstab(m['guild'], m['zone'])", message: 'Faltaram os totais. Sem margins=True não aparecem a coluna nem a linha Total; use margins=True e margins_name="Total".' },
    ],
  },
  'py-reshape-m3-e5': {
    skills: ['py.pivot-table', 'py.share-of-total', 'py.merge'],
    hints: [
      'Aqui as células não são contagens: são somas de value. E o percentual é sobre o valor da floresta inteira.',
      'O crosstab com values= e aggfunc="sum" soma uma coluna. O normalize="all" divide cada célula pelo total geral.',
      "Complete o normalize com 'all', multiplique por 100 e arredonde a 2 casas, como no código inicial.",
    ],
    explanation: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = (pd.crosstab(m['zone'], m['category'], values=m['value'], aggfunc='sum', normalize='all') * 100).round(2)\n\nCom normalize='all', o denominador é a soma de todas as células, então a tabela inteira soma 100. Com 'index' cada linha somaria 100, o que responde a outra pergunta.",
    commonErrors: [
      { solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nresultado = (pd.crosstab(m['zone'], m['category'], values=m['value'], aggfunc='sum', normalize='index') * 100).round(2)", message: 'Com normalize="index", cada zona soma 100. A pergunta é a fatia de cada combinação no valor total da floresta: use normalize="all".' },
    ],
  },
  'py-reshape-m4-e1': {
    skills: ['py.pivot-table', 'py.merge'],
    hints: [
      'O tier vem de customers e a category de products: são dois merges a partir de sales.',
      'Com as duas colunas no mesmo DataFrame, a pivot_table usa tier no index, category nas columns e soma total.',
      "Use m.pivot_table(index='tier', columns='category', values='total', aggfunc='sum', fill_value=0) e arredonde com round(2).",
    ],
    explanation: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='tier', columns='category', values='total', aggfunc='sum', fill_value=0).round(2)\n\nOs dois merges colocam o tier e a categoria em cada venda; a pivot_table soma o faturamento de cada cruzamento.",
    commonErrors: [
      { solution: "m = sales.merge(customers[['customer_id', 'tier']], on='customer_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='tier', columns='category', values='total', fill_value=0).round(2)", message: 'Sem aggfunc, a pivot_table calcula a média de total por célula, o ticket médio. Faturamento é a soma: aggfunc="sum".' },
    ],
  },
  'py-reshape-m4-e2': {
    skills: ['py.pivot-table', 'py.nulls', 'py.merge'],
    hints: [
      'Algumas devoluções não têm reason. Elas precisam virar uma coluna própria, "não informado", e a region vem de stores, passando por sales.',
      'O fillna troca os nulos antes do crosstab, que descarta NaN sem avisar. Depois, dois merges: returns com sales por sale_id e com stores por store_id.',
      "Faça r.merge(sales[['sale_id', 'store_id']], on='sale_id').merge(stores[['store_id', 'region']], on='store_id') e depois pd.crosstab(m['region'], m['reason']).",
    ],
    explanation: "r = returns.copy()\nr['reason'] = r['reason'].fillna('não informado')\nm = r.merge(sales[['sale_id', 'store_id']], on='sale_id').merge(stores[['store_id', 'region']], on='store_id')\nresultado = pd.crosstab(m['region'], m['reason'])\n\nO crosstab ignora valores nulos, então sem o fillna as devoluções sem motivo sumiriam da matriz. Preenchidas, elas ganham a coluna \"não informado\".",
    commonErrors: [
      { solution: "m = returns.merge(sales[['sale_id', 'store_id']], on='sale_id').merge(stores[['store_id', 'region']], on='store_id')\nresultado = pd.crosstab(m['region'], m['reason'])", message: 'Sem o fillna, as devoluções com reason nula somem: o crosstab descarta NaN. Preencha com "não informado" antes de cruzar.' },
    ],
  },
  'py-reshape-m4-e3': {
    skills: ['py.pivot-table', 'py.new-columns', 'py.datetime'],
    hints: [
      'A pivot_table já dá uma coluna por trimestre. O crescimento compara a coluna 2 com a coluna 1 de cada vendedor.',
      'As colunas da pivot_table se chamam 1 e 2 (números), então você as acessa com p[1] e p[2]. Crescimento é atual sobre anterior, menos 1.',
      "Calcule p['crescimento_pct'] = ((p[2] / p[1] - 1) * 100).round(2).",
    ],
    explanation: "s = sales.copy()\ns['trimestre'] = s['sale_date'].dt.quarter\np = s.pivot_table(index='seller_id', columns='trimestre', values='total', aggfunc='sum', fill_value=0)\np['crescimento_pct'] = ((p[2] / p[1] - 1) * 100).round(2)\nresultado = p\n\nNo formato largo, comparar períodos é uma conta entre colunas da mesma linha. O trimestre 2 vai no numerador porque o crescimento parte do trimestre 1.",
    commonErrors: [
      { solution: "s = sales.copy()\ns['trimestre'] = s['sale_date'].dt.quarter\np = s.pivot_table(index='seller_id', columns='trimestre', values='total', aggfunc='sum', fill_value=0)\np['crescimento_pct'] = ((p[1] / p[2] - 1) * 100).round(2)\nresultado = p", message: 'A divisão está invertida. O crescimento mede o trimestre 2 em relação ao 1: p[2] / p[1] - 1.' },
    ],
  },
  'py-reshape-m4-e4': {
    skills: ['py.reshape', 'py.merge', 'py.datetime'],
    hints: [
      'As metas estão largas (uma coluna por mês) e o valor real precisa ser calculado de harvests. Para comparar, as duas tabelas precisam do mesmo formato longo e das mesmas chaves.',
      'O melt com id_vars="zone" leva as metas para (zone, mes, meta). O real é um groupby por zone e mês "AAAA-MM" somando value; depois um merge pelas duas chaves.',
      "Depois de h['mes'] = h['harvest_date'].dt.strftime('%Y-%m') e do groupby(['zone', 'mes']), faça real.merge(longo, on=['zone', 'mes']) e filtre valor >= meta.",
    ],
    explanation: "metas = pd.DataFrame({\n    'zone': ['Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio'],\n    '2026-01': [4000, 1500, 3000, 2000],\n    '2026-02': [3500, 4000, 5000, 1000],\n    '2026-03': [4500, 2000, 4000, 2000],\n    '2026-04': [2500, 1500, 1500, 1000],\n    '2026-05': [3000, 3000, 2000, 2000],\n    '2026-06': [2000, 4000, 2000, 3000],\n})\nlongo = metas.melt(id_vars='zone', var_name='mes', value_name='meta')\nh = harvests.copy()\nh['mes'] = h['harvest_date'].dt.strftime('%Y-%m')\nreal = h.groupby(['zone', 'mes'], as_index=False)['value'].sum()\nm = real.merge(longo, on=['zone', 'mes'])\nm['valor'] = m['value'].round(2)\nresultado = m[m['valor'] >= m['meta']][['zone', 'mes', 'valor', 'meta']]\n\nOs nomes das colunas de meta já estão no formato \"AAAA-MM\", então depois do melt eles casam com o mês calculado por strftime. O merge por zone e mes alinha cada meta ao seu valor real.",
    commonErrors: [
      { solution: "metas = pd.DataFrame({\n    'zone': ['Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio'],\n    '2026-01': [4000, 1500, 3000, 2000],\n    '2026-02': [3500, 4000, 5000, 1000],\n    '2026-03': [4500, 2000, 4000, 2000],\n    '2026-04': [2500, 1500, 1500, 1000],\n    '2026-05': [3000, 3000, 2000, 2000],\n    '2026-06': [2000, 4000, 2000, 3000],\n})\nlongo = metas.melt(id_vars='zone', var_name='mes', value_name='meta')\nh = harvests.copy()\nh['mes'] = h['harvest_date'].dt.strftime('%Y-%m')\nreal = h.groupby(['zone', 'mes'], as_index=False)['value'].mean()\nm = real.merge(longo, on=['zone', 'mes'])\nm['valor'] = m['value'].round(2)\nresultado = m[m['valor'] >= m['meta']][['zone', 'mes', 'valor', 'meta']]", message: 'O mean() dá o valor médio de uma colheita, que nunca chega perto das metas. A meta é do valor colhido no mês inteiro: use sum().' },
    ],
  },
  'py-reshape-m4-e5': {
    skills: ['py.pivot-table', 'py.merge', 'py.business-metric'],
    hints: [
      'O preço realizado de uma célula é o total de value dividido pelo total de kg daquela zona e categoria, e não a média dos preços de cada colheita.',
      'Uma pivot_table com values=["value", "kg"] e aggfunc="sum" cria duas matrizes lado a lado; p["value"] e p["kg"] acessam cada uma.',
      "Com p já calculado no código inicial, divida p['value'] / p['kg'] e arredonde com round(2).",
    ],
    explanation: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\np = m.pivot_table(index='zone', columns='category', values=['value', 'kg'], aggfunc='sum')\nresultado = (p['value'] / p['kg']).round(2)\n\nAs duas matrizes têm o mesmo formato, então a divisão é feita célula a célula. Dividir as somas pondera cada colheita pelo seu peso; a média de value/kg linha a linha daria o mesmo peso a uma colheita de 0,5 kg e a uma de 12 kg.",
    commonErrors: [
      { solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nm['preco'] = m['value'] / m['kg']\nresultado = m.pivot_table(index='zone', columns='category', values='preco', aggfunc='mean').round(2)", message: 'Essa é a média dos preços de cada colheita, que dá o mesmo peso a colheitas grandes e pequenas. O preço realizado é soma de value dividida pela soma de kg.' },
    ],
  },
  'py-reshape-m5-e1': {
    skills: ['py.pivot-table', 'py.merge'],
    hints: [
      'O merge do código inicial está certo. O problema é a agregação que a pivot_table usou sem ninguém pedir.',
      'O aggfunc padrão da pivot_table é a média. Para totais, informe aggfunc="sum"; o fill_value=0 cuida das células sem venda.',
      "Acrescente aggfunc='sum' e fill_value=0 na pivot_table de index='region', columns='category' e values='quantity'.",
    ],
    explanation: "m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='region', columns='category', values='quantity', aggfunc='sum', fill_value=0)\n\nSem aggfunc, a pivot_table tira a média, então cada célula mostra a quantidade média por venda. Declarar aggfunc='sum' sempre evita essa armadilha silenciosa.",
    commonErrors: [
      { solution: "m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='region', columns='category', values='quantity')", message: 'Esse é o relatório do colega: sem aggfunc, cada célula é a média de quantity por venda. Passe aggfunc="sum" (e fill_value=0).' },
    ],
  },
  'py-reshape-m5-e2': {
    skills: ['py.pivot-table', 'py.nulls'],
    hints: [
      'Algumas espécies não têm colheita em todos os meses. Na matriz, essas células ficam vazias, e a média de cada linha as pula.',
      'O fill_value=0 na pivot_table transforma as células vazias em 0, e aí o mean(axis=1) divide pelos 6 meses.',
      "Acrescente fill_value=0 na pivot_table de species_id por mes; o resto do código inicial pode ficar igual.",
    ],
    explanation: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.month\np = h.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum', fill_value=0)\nresultado = p.mean(axis=1).round(2).rename('kg_medio_mensal').reset_index()\n\nO mean ignora NaN, então um mês sem colheita sairia do denominador e a média subiria. Com fill_value=0 o mês vazio conta como zero, que é o que a pergunta pede.",
    commonErrors: [
      { solution: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.month\np = h.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum')\nresultado = p.mean(axis=1).round(2).rename('kg_medio_mensal').reset_index()", message: 'Esse é o código inicial: os meses sem colheita ficam NaN e o mean os ignora, inflando a média. Use fill_value=0 para que contem como 0.' },
    ],
  },
  'py-reshape-m5-e3': {
    skills: ['py.pivot-table', 'py.share-of-total'],
    hints: [
      'A pergunta parte de cada guilda: dentre as colheitas dela, quanto foi em cada zona. Então o total de referência é o da coluna.',
      'No crosstab, normalize="index" faz cada linha somar 1 e normalize="columns" faz cada coluna somar 1.',
      "Troque normalize='index' por normalize='columns', mantendo o * 100 e o round(2).",
    ],
    explanation: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = (pd.crosstab(m['zone'], m['guild'], normalize='columns') * 100).round(2)\n\nA direção do normalize é a direção do denominador. \"De todas as colheitas de cada guilda\" põe a guilda no denominador, e as guildas estão nas colunas.",
    commonErrors: [
      { solution: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = (pd.crosstab(m['zone'], m['guild'], normalize='index') * 100).round(2)", message: 'Essa é a direção errada do código inicial: com normalize="index" cada zona soma 100. A pergunta pede que cada guilda (coluna) some 100.' },
    ],
  },
  'py-reshape-m5-e4': {
    skills: ['py.pivot-table', 'py.groupby'],
    hints: [
      'O crosstab conta linhas, ou seja, colheitas. Um coletor que colheu cinco vezes na mesma zona e mês vale 5, mas deveria valer 1.',
      'A pivot_table aceita aggfunc="nunique", que conta valores distintos de values em cada célula.',
      "Use h.pivot_table(index='zone', columns='mes', values='collector_id', aggfunc='nunique', fill_value=0).",
    ],
    explanation: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.month\nresultado = h.pivot_table(index='zone', columns='mes', values='collector_id', aggfunc='nunique', fill_value=0)\n\nO nunique conta pessoas diferentes em cada célula, enquanto o crosstab conta registros. Quando a pergunta é sobre \"quantos diferentes\", a agregação precisa ser distinta.",
    commonErrors: [
      { solution: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.month\nresultado = pd.crosstab(h['zone'], h['mes'])", message: 'Esse é o código inicial: o crosstab conta colheitas, e quem colheu várias vezes é contado várias vezes. Use pivot_table com aggfunc="nunique" sobre collector_id.' },
    ],
  },
  'py-reshape-m5-e5': {
    skills: ['py.pivot-table', 'py.nulls'],
    hints: [
      'Há clientes em customers com city vazia, e o crosstab os descarta sem aviso.',
      'Preencha os nulos de city com fillna antes de cruzar; trabalhe numa cópia para não alterar customers.',
      "Faça c = customers.copy(), c['city'] = c['city'].fillna('sem cidade') e depois pd.crosstab(c['city'], c['tier']).",
    ],
    explanation: "c = customers.copy()\nc['city'] = c['city'].fillna('sem cidade')\nresultado = pd.crosstab(c['city'], c['tier'])\n\nO crosstab, como o groupby, ignora chaves nulas. Com a cidade preenchida, os clientes sem cidade ganham a própria linha e a matriz volta a somar o cadastro inteiro.",
    commonErrors: [
      { solution: "resultado = pd.crosstab(customers['city'], customers['tier'])", message: 'Esse é o código inicial: os clientes com city nula somem da matriz. Preencha city com "sem cidade" usando fillna antes do crosstab.' },
    ],
  },
} satisfies AidMap
