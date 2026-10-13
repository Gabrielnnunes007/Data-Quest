import type { AidMap } from '../types.ts'

export default {
  'py-final-m1-e1': {
    skills: ['py.business-metric', 'py.merge', 'py.groupby'],
    hints: [
      'O reembolso está em returns, mas returns não tem store_id: a loja de cada devolução vem da venda original em sales.',
      'Calcule duas Series indexadas por store_id, o bruto (soma de total) e as devoluções (soma de refund após um merge por sale_id), e subtraia uma da outra.',
      "Com bruto = sales.groupby('store_id')['total'].sum() e dev = returns.merge(sales[['sale_id', 'store_id']], on='sale_id').groupby('store_id')['refund'].sum(), use dev.reindex(bruto.index, fill_value=0) antes de subtrair.",
    ],
    explanation: "bruto = sales.groupby('store_id')['total'].sum()\ndev = returns.merge(sales[['sale_id', 'store_id']], on='sale_id').groupby('store_id')['refund'].sum()\nresultado = (bruto - dev.reindex(bruto.index, fill_value=0)).rename('receita_liquida').reset_index()\n\nAgregar cada lado separadamente evita que o merge multiplique ou perca vendas. O reindex com fill_value=0 garante que uma loja sem devolução desconte 0 em vez de virar NaN na subtração.",
    commonErrors: [
      { solution: "m = sales.merge(returns[['sale_id', 'refund']], on='sale_id', how='left')\nm['liquido'] = m['total'] - m['refund']\nresultado = m.groupby('store_id')['liquido'].sum().rename('receita_liquida').reset_index()", message: 'Nas vendas sem devolução, refund é NaN, e total - NaN também vira NaN; o sum() pula essas linhas e a receita só considera as vendas devolvidas. Preencha refund com 0 (fillna) ou agregue cada lado separadamente.' },
    ],
  },
  'py-final-m1-e2': {
    skills: ['py.named-agg', 'py.groupby'],
    hints: [
      'Tudo o que o perfil pede está em sales: uma linha por customer_id com três medidas diferentes.',
      'As agregações nomeadas do agg permitem uma função por coluna: count para as vendas, sum para o valor e max para a data mais recente.',
      "Use sales.groupby('customer_id').agg(compras=('sale_id', 'count'), total=('total', 'sum'), ultima_compra=(...)), escolhendo a agregação de sale_date que dá a data mais recente.",
    ],
    explanation: "resultado = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), total=('total', 'sum'), ultima_compra=('sale_date', 'max'))\n\nCada par (coluna, função) do agg vira uma coluna com o nome dado. Em datas, o max é a mais recente; o customer_id sai como índice e vira coluna no resultado.",
    commonErrors: [
      { solution: "resultado = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), total=('total', 'sum'), ultima_compra=('sale_date', 'min'))", message: 'O min de sale_date é a primeira compra do cliente. A compra mais recente é a data máxima: use max.' },
    ],
  },
  'py-final-m1-e3': {
    skills: ['py.anti-join', 'py.merge'],
    hints: [
      'A lista sai de customers, e a condição é não ter nenhuma linha correspondente em sales.',
      'Isso é um anti-join: um merge com how="left" e indicator=True marca com "left_only" quem não achou par. Outra saída é uma máscara com ~isin.',
      "Faça customers.merge(sales[['customer_id']].drop_duplicates(), on='customer_id', how='left', indicator=True) e filtre _merge == 'left_only'.",
    ],
    explanation: "m = customers.merge(sales[['customer_id']].drop_duplicates(), on='customer_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'left_only'][['customer_id', 'name', 'tier']]\n\nO indicator cria a coluna _merge dizendo de onde veio cada linha; left_only são os clientes sem venda. O drop_duplicates evita que o merge repita clientes que compraram várias vezes.",
    commonErrors: [
      { solution: "resultado = customers[customers['customer_id'].isin(sales['customer_id'])][['customer_id', 'name', 'tier']]", message: 'Esse filtro pega exatamente o contrário: os clientes que aparecem em sales. Negue a máscara com ~ ou use o anti-join com indicator.' },
    ],
  },
  'py-final-m1-e4': {
    skills: ['py.share-of-total', 'py.merge', 'py.business-metric'],
    hints: [
      'O denominador é o faturamento de TODAS as vendas da categoria, não só das vendas que foram devolvidas.',
      'Junte sales com products para ter a category de cada venda; agregue o bruto por categoria e, separadamente, os reembolsos (returns ligado por sale_id).',
      "Use .reindex(bruto.index, fill_value=0) nos reembolsos para que categorias sem devolução fiquem com 0, e calcule (100 * dev / bruto).round(2).",
    ],
    explanation: "v = sales.merge(products[['product_id', 'category']], on='product_id')\nbruto = v.groupby('category')['total'].sum()\ndev = returns.merge(v[['sale_id', 'category']], on='sale_id').groupby('category')['refund'].sum().reindex(bruto.index, fill_value=0)\nresultado = (100 * dev / bruto).round(2).rename('pct_devolvido').reset_index()\n\nAs duas Series ficam com o mesmo índice (category), então a divisão se alinha sozinha. O reindex mantém as categorias sem devolução com 0 em vez de sumirem.",
    commonErrors: [
      { solution: "v = sales.merge(products[['product_id', 'category']], on='product_id')\nx = returns.merge(v[['sale_id', 'category', 'total']], on='sale_id').groupby('category')[['refund', 'total']].sum()\nresultado = (100 * x['refund'] / x['total']).round(2).rename('pct_devolvido').reset_index()", message: 'O denominador ficou só com as vendas devolvidas, e as categorias sem devolução sumiram. Divida pelo faturamento de todas as vendas da categoria.' },
    ],
  },
  'py-final-m1-e5': {
    skills: ['py.business-metric', 'py.merge', 'py.datetime'],
    hints: [
      'O reembolso entra no mês da VENDA. A data de returned_on não decide o mês: a sale_date da venda original decide.',
      'Leve a coluna mes de sales para returns com um merge por sale_id, agregue os reembolsos por esse mês e subtraia do bruto mensal.',
      "Com bruto = sales.groupby('mes')['total'].sum(), faça returns.merge(sales[['sale_id', 'mes']], on='sale_id').groupby('mes')['refund'].sum() e reindexe pelo índice do bruto com fill_value=0.",
    ],
    explanation: "sales['mes'] = sales['sale_date'].dt.strftime('%Y-%m')\nbruto = sales.groupby('mes')['total'].sum()\ndev = returns.merge(sales[['sale_id', 'mes']], on='sale_id').groupby('mes')['refund'].sum().reindex(bruto.index, fill_value=0)\nresultado = (bruto - dev).round(2).rename('receita_liquida').reset_index()\n\nO merge por sale_id carrega o mês da venda para cada devolução, então uma venda de janeiro devolvida em fevereiro desconta de janeiro. O reindex alinha os meses e preenche com 0 os que não tiveram devolução.",
    commonErrors: [
      { solution: "sales['mes'] = sales['sale_date'].dt.strftime('%Y-%m')\nbruto = sales.groupby('mes')['total'].sum()\ndev = returns.assign(mes=returns['returned_on'].dt.strftime('%Y-%m')).groupby('mes')['refund'].sum().reindex(bruto.index, fill_value=0)\nresultado = (bruto - dev).round(2).rename('receita_liquida').reset_index()", message: 'Você agrupou os reembolsos pelo mês da devolução (returned_on). O enunciado pede o mês da venda: traga a coluna mes de sales com um merge por sale_id.' },
    ],
  },
  'py-final-m2-e1': {
    skills: ['py.business-metric', 'py.datetime', 'py.sort'],
    hints: [
      'O crescimento compara cada mês com o anterior, então a ordem cronológica dos meses tem que estar certa antes da conta.',
      'O método pct_change() de uma Series calcula (atual / anterior - 1) linha a linha; o primeiro fica NaN. Para virar percentual, multiplique por 100.',
      "Ordene m por 'mes', crie m['crescimento_pct'] = m['value'].pct_change() * 100 e renomeie as colunas para mes, valor e crescimento_pct.",
    ],
    explanation: "harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')\nm = harvests.groupby('mes', as_index=False)['value'].sum().sort_values('mes')\nm['crescimento_pct'] = m['value'].pct_change() * 100\nresultado = m\nresultado.columns = ['mes', 'valor', 'crescimento_pct']\n\nO pct_change compara cada linha com a de cima, por isso a série precisa estar em ordem de mês. O texto \"AAAA-MM\" ordena cronologicamente, e o primeiro mês fica nulo por não ter anterior.",
    commonErrors: [
      { solution: "harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')\nm = harvests.groupby('mes', as_index=False)['value'].sum().sort_values('mes')\nm['crescimento_pct'] = m['value'].pct_change()\nresultado = m\nresultado.columns = ['mes', 'valor', 'crescimento_pct']", message: 'O pct_change() devolve uma fração (0,12 para 12%). O enunciado pede o percentual: multiplique por 100.' },
    ],
  },
  'py-final-m2-e2': {
    skills: ['py.top-n', 'py.groupby'],
    hints: [
      'Primeiro some value por zona e espécie (o código inicial já faz isso). Depois, em cada zona, fique só com a linha de maior soma.',
      'O groupby("zone")["value"].idxmax() devolve o rótulo da linha de maior valor em cada zona, e o loc busca essas linhas.',
      "Use t.loc[t.groupby('zone')['value'].idxmax(), ['zone', 'species_id']].",
    ],
    explanation: "t = harvests.groupby(['zone', 'species_id'], as_index=False)['value'].sum()\nresultado = t.loc[t.groupby('zone')['value'].idxmax(), ['zone', 'species_id']]\n\nO idxmax por grupo aponta a linha campeã de cada zona, e o loc as recupera. A agregação vem antes: a espécie líder é a de maior soma, não a da maior colheita isolada.",
    commonErrors: [
      { solution: "resultado = harvests.loc[harvests.groupby('zone')['value'].idxmax(), ['zone', 'species_id']]", message: 'Você pegou a espécie da maior colheita individual de cada zona. A pergunta é sobre o maior valor somado: agregue por zone e species_id antes do idxmax.' },
    ],
  },
  'py-final-m2-e3': {
    skills: ['py.share-of-total', 'py.sort', 'py.groupby'],
    hints: [
      'Participação é a parte dividida pelo todo: a soma de value de cada zona sobre a soma de value de todas as colheitas.',
      'Depois de um groupby por zone, divida a coluna pela sua própria soma e multiplique por 100. A ordem do resultado conta.',
      "Calcule z['pct_valor'] = (100 * z['value'] / z['value'].sum()).round(2) e ordene com sort_values('pct_valor', ascending=False).",
    ],
    explanation: "z = harvests.groupby('zone', as_index=False)['value'].sum()\nz['pct_valor'] = (100 * z['value'] / z['value'].sum()).round(2)\nresultado = z.sort_values('pct_valor', ascending=False)[['zone', 'pct_valor']]\n\nO z['value'].sum() é o total geral, o mesmo denominador para todas as zonas, então as participações somam 100. O ascending=False põe a maior primeiro.",
    commonErrors: [
      { solution: "z = harvests.groupby('zone', as_index=False)['value'].sum()\nz['pct_valor'] = (100 * z['value'] / z['value'].sum()).round(2)\nresultado = z.sort_values('pct_valor')[['zone', 'pct_valor']]", message: 'O sort_values padrão é crescente, então a menor zona veio primeiro. O enunciado pede da maior participação para a menor: ascending=False.' },
    ],
  },
  'py-final-m2-e4': {
    skills: ['py.business-metric', 'py.merge', 'py.groupby'],
    hints: [
      'São duas tabelas com o mesmo formato, uma por período. Cada uma vira um total por zone, e as duas colunas precisam ficar lado a lado.',
      'Agregue cada tabela por zone, renomeie value para valor_2025 e valor_2026 e junte com merge on="zone". O crescimento é atual sobre anterior, menos 1.',
      "Depois do merge, calcule m['crescimento_pct'] = (m['valor_2026'] / m['valor_2025'] - 1) * 100 e arredonde tudo com m.round(2).",
    ],
    explanation: "a = harvests_2025.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2025'})\nb = harvests.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2026'})\nm = a.merge(b, on='zone', how='outer')\nm['crescimento_pct'] = (m['valor_2026'] / m['valor_2025'] - 1) * 100\nresultado = m.round(2)\n\nRenomear antes do merge evita colunas value_x e value_y. O how='outer' garante que uma zona presente em só um dos períodos não suma.",
    commonErrors: [
      { solution: "a = harvests_2025.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2025'})\nb = harvests.groupby('zone', as_index=False)['value'].sum().rename(columns={'value': 'valor_2026'})\nm = a.merge(b, on='zone', how='outer')\nm['crescimento_pct'] = (m['valor_2026'] / m['valor_2025']) * 100\nresultado = m.round(2)", message: 'Faltou o - 1: valor_2026 / valor_2025 * 100 é o índice (100 = estável), não o crescimento. Use (valor_2026 / valor_2025 - 1) * 100.' },
    ],
  },
  'py-final-m2-e5': {
    skills: ['py.top-n', 'py.merge', 'py.datetime'],
    hints: [
      'A category vem de species; as colheitas de espécies que não estão no catálogo saem com um merge interno. A medida é kg, não value.',
      'Some kg por category e mês "AAAA-MM" e, dentro de cada categoria, pegue a linha de maior soma com idxmax e loc.',
      "Com t = m.groupby(['category', 'mes'], as_index=False)['kg'].sum(), use t.loc[t.groupby('category')['kg'].idxmax(), ['category', 'mes']].",
    ],
    explanation: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nm['mes'] = m['harvest_date'].dt.strftime('%Y-%m')\nt = m.groupby(['category', 'mes'], as_index=False)['kg'].sum()\nresultado = t.loc[t.groupby('category')['kg'].idxmax(), ['category', 'mes']]\n\nO merge interno descarta as colheitas fora do catálogo. Somar por categoria e mês e depois aplicar o idxmax por categoria é o padrão \"campeão de cada grupo\".",
    commonErrors: [
      { solution: "m = harvests.merge(species[['species_id', 'category']], on='species_id')\nm['mes'] = m['harvest_date'].dt.strftime('%Y-%m')\nt = m.groupby(['category', 'mes'], as_index=False)['value'].sum()\nresultado = t.loc[t.groupby('category')['value'].idxmax(), ['category', 'mes']]", message: 'Você escolheu o mês de maior valor (value). A sazonalidade pedida é pelo peso colhido: some kg.' },
    ],
  },
  'py-final-m3-e1': {
    skills: ['py.business-metric', 'py.sort', 'py.conditionals'],
    hints: [
      'A classe de cada produto depende da posição dele no ranking de faturamento, por isso a ordem decrescente vem antes do acumulado.',
      'O cumsum() acumula os totais na ordem atual; dividindo pelo total geral e multiplicando por 100 você tem o percentual acumulado. O np.select escolhe a classe por faixas.',
      "Com f['acum'] = 100 * f['total'].cumsum() / f['total'].sum(), use np.select([f['acum'] <= 80, f['acum'] <= 95], ['A', 'B'], default='C').",
    ],
    explanation: "f = sales.groupby('product_id', as_index=False)['total'].sum().sort_values('total', ascending=False)\nf['acum'] = 100 * f['total'].cumsum() / f['total'].sum()\nf['classe'] = np.select([f['acum'] <= 80, f['acum'] <= 95], ['A', 'B'], default='C')\nresultado = f[['product_id', 'classe']]\n\nO np.select testa as condições em ordem e usa a primeira verdadeira, então quem tem acumulado até 80 é A antes de chegar no teste do B. Sem ordenar, o acumulado seguiria a ordem dos ids e as classes sairiam erradas.",
    commonErrors: [
      { solution: "f = sales.groupby('product_id', as_index=False)['total'].sum()\nf['acum'] = 100 * f['total'].cumsum() / f['total'].sum()\nf['classe'] = np.select([f['acum'] <= 80, f['acum'] <= 95], ['A', 'B'], default='C')\nresultado = f[['product_id', 'classe']]", message: 'O acumulado foi calculado na ordem de product_id. Na curva ABC ele precisa seguir a ordem do maior para o menor faturamento: ordene antes do cumsum.' },
    ],
  },
  'py-final-m3-e2': {
    skills: ['py.date-math', 'py.business-metric', 'py.groupby'],
    hints: [
      'Para cada pedido entregue, a pergunta é sim ou não: chegou em até 10 dias? O percentual por cliente sai dessas respostas.',
      'Uma comparação gera uma coluna booleana; a média de booleanos é a proporção de True. O "até 10" inclui o próprio 10.',
      "Crie e['no_prazo'] = (e['delivered_on'] - e['ordered_on']).dt.days <= 10, tire a média por client e multiplique por 100.",
    ],
    explanation: "e = orders[orders['status'] == 'entregue'].copy()\ne['no_prazo'] = (e['delivered_on'] - e['ordered_on']).dt.days <= 10\nresultado = e.groupby('client', as_index=False)['no_prazo'].mean().assign(no_prazo=lambda d: d['no_prazo'] * 100)\nresultado.columns = ['client', 'pct_no_prazo']\n\nA média de uma coluna True/False é a fração de True, então mean() por cliente já é o nível de serviço. O <= é essencial: entregar no 10º dia ainda está no prazo.",
    commonErrors: [
      { solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['no_prazo'] = (e['delivered_on'] - e['ordered_on']).dt.days < 10\nresultado = e.groupby('client', as_index=False)['no_prazo'].mean().assign(no_prazo=lambda d: d['no_prazo'] * 100)\nresultado.columns = ['client', 'pct_no_prazo']", message: 'Com < 10, os pedidos entregues exatamente em 10 dias contam como atrasados. "Em até 10 dias" inclui o 10: use <= 10.' },
    ],
  },
  'py-final-m3-e3': {
    skills: ['py.conditionals', 'py.groupby', 'py.business-metric'],
    hints: [
      'O segmento é do cliente, não da venda: primeiro some o gasto de cada customer_id, depois classifique e conte.',
      'Depois do groupby por customer_id, o np.select classifica por faixas, testando a maior primeiro. Um segundo groupby conta os clientes por segmento.',
      "Use np.select([c['total'] >= 3000, c['total'] >= 1000], ['VIP', 'Regular'], default='Ocasional') e termine com groupby('segmento').size().reset_index(name='clientes').",
    ],
    explanation: "c = sales.groupby('customer_id', as_index=False)['total'].sum()\nc['segmento'] = np.select([c['total'] >= 3000, c['total'] >= 1000], ['VIP', 'Regular'], default='Ocasional')\nresultado = c.groupby('segmento').size().reset_index(name='clientes')\n\nSão dois níveis de agregação: vendas viram clientes (soma) e clientes viram segmentos (contagem). O np.select usa a primeira condição verdadeira, por isso a faixa de 3000 vem antes da de 1000.",
    commonErrors: [
      { solution: "s = sales.copy()\ns['segmento'] = np.select([s['total'] >= 3000, s['total'] >= 1000], ['VIP', 'Regular'], default='Ocasional')\nresultado = s.groupby('segmento').size().reset_index(name='clientes')", message: 'Você classificou cada venda, não cada cliente, e contou vendas. Some o total por customer_id antes de aplicar as faixas.' },
    ],
  },
  'py-final-m3-e4': {
    skills: ['py.share-of-total', 'py.groupby', 'py.business-metric'],
    hints: [
      'O denominador é o total de pedidos de cada cliente, cancelados ou não. Filtrar só os cancelados antes perde esse total.',
      'Crie uma coluna booleana status == "cancelado" e tire a média por client: a média de booleanos é a proporção, e quem nunca cancelou fica com 0.',
      "Use orders.assign(cancelado=orders['status'] == 'cancelado'), depois groupby('client', as_index=False)['cancelado'].mean() e multiplique por 100 com round(2).",
    ],
    explanation: "o = orders.assign(cancelado=orders['status'] == 'cancelado')\nr = o.groupby('client', as_index=False)['cancelado'].mean()\nr['pct_cancelado'] = (r['cancelado'] * 100).round(2)\nresultado = r[['client', 'pct_cancelado']]\n\nA média da coluna booleana divide os cancelados pelo total de pedidos de cada cliente de uma vez. Como todos os pedidos ficam na tabela, os clientes sem cancelamento aparecem com 0.",
    commonErrors: [
      { solution: "c = orders[orders['status'] == 'cancelado'].groupby('client').size()\nresultado = (100 * c / len(orders)).round(2).rename('pct_cancelado').reset_index()", message: 'Você dividiu pelo total de pedidos de todos os clientes e, ao filtrar os cancelados antes, perdeu quem nunca cancelou. O denominador é o total de pedidos de cada cliente.' },
    ],
  },
  'py-final-m3-e5': {
    skills: ['py.share-of-total', 'py.business-metric', 'py.sort'],
    hints: [
      'Com os clientes do maior para o menor gasto, a pergunta é em qual posição o percentual acumulado alcança 50.',
      'O cumsum() dividido pela soma total dá o percentual acumulado. Contar quantos ficam abaixo de 50 diz quantos clientes ainda não bastam.',
      "Com acum = 100 * c.cumsum() / c.sum(), os clientes abaixo de 50 são (acum < 50).sum(); o próximo cliente é o que faz cruzar a marca.",
    ],
    explanation: "c = sales.groupby('customer_id')['total'].sum().sort_values(ascending=False)\nacum = 100 * c.cumsum() / c.sum()\nn = int((acum < 50).sum()) + 1\nresultado = pd.DataFrame({'clientes': [n]})\n\nOs clientes com acumulado abaixo de 50 ainda não chegam lá; o seguinte é o primeiro a atingir 50%, por isso o + 1. Ordenar do maior para o menor garante o MENOR número de clientes.",
    commonErrors: [
      { solution: "c = sales.groupby('customer_id')['total'].sum().sort_values(ascending=False)\nacum = 100 * c.cumsum() / c.sum()\nn = int((acum < 50).sum())\nresultado = pd.DataFrame({'clientes': [n]})", message: 'Erro de um: (acum < 50).sum() conta os clientes que ainda NÃO chegaram a 50%. Falta o cliente seguinte, o que faz o acumulado cruzar a marca.' },
    ],
  },
  'py-final-m4-e1': {
    skills: ['py.named-agg', 'py.filter-groups', 'py.merge'],
    hints: [
      'Fidelidade aqui é contar em quantos meses DIFERENTES cada cliente comprou, não quantas compras fez.',
      'Crie o mês de sale_date e, num groupby por customer_id, use nunique para os meses e sum para o total. Filtre e depois junte com customers.',
      "Use agg(meses=('mes', 'nunique'), total=('total', 'sum')), mantenha g[g['meses'] >= 5] e faça merge com customers[['customer_id', 'name', 'tier']].",
    ],
    explanation: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.month\ng = s.groupby('customer_id', as_index=False).agg(meses=('mes', 'nunique'), total=('total', 'sum'))\ng = g[g['meses'] >= 5]\nresultado = g.merge(customers[['customer_id', 'name', 'tier']], on='customer_id')[['name', 'tier', 'meses', 'total']]\n\nO nunique conta meses distintos, então duas compras no mesmo mês valem um mês só. O filtro é feito depois da agregação, como um HAVING.",
    commonErrors: [
      { solution: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.month\ng = s.groupby('customer_id', as_index=False).agg(meses=('mes', 'count'), total=('total', 'sum'))\ng = g[g['meses'] >= 5]\nresultado = g.merge(customers[['customer_id', 'name', 'tier']], on='customer_id')[['name', 'tier', 'meses', 'total']]", message: 'O count conta compras, e duas compras no mesmo mês contam 2. Para meses distintos, use nunique.' },
    ],
  },
  'py-final-m4-e2': {
    skills: ['py.pivot-table', 'py.business-metric', 'py.merge'],
    hints: [
      'Você precisa de dois totais por coletor, um por trimestre, lado a lado na mesma linha para poder comparar.',
      'O .dt.quarter separa os trimestres; uma pivot_table com collector_id nas linhas e o trimestre nas colunas (soma de value) monta a comparação. O nome vem de collectors.',
      "Depois de renomear as colunas da pivot para collector_id, valor_t1 e valor_t2, calcule variacao_pct = (valor_t2 / valor_t1 - 1) * 100 e filtre valor_t2 < valor_t1.",
    ],
    explanation: "h = harvests.copy()\nh['tri'] = h['harvest_date'].dt.quarter\np = h.pivot_table(index='collector_id', columns='tri', values='value', aggfunc='sum', fill_value=0).reset_index()\np.columns = ['collector_id', 'valor_t1', 'valor_t2']\np = p.merge(collectors[['collector_id', 'name']], on='collector_id')\np['variacao_pct'] = (p['valor_t2'] / p['valor_t1'] - 1) * 100\nresultado = p[p['valor_t2'] < p['valor_t1']][['name', 'valor_t1', 'valor_t2', 'variacao_pct']].round(2)\n\nA pivot_table põe os dois trimestres na mesma linha, e aí a comparação vira conta entre colunas. O filtro valor_t2 < valor_t1 fica só com quem caiu, e a variação sai negativa.",
    commonErrors: [
      { solution: "h = harvests.copy()\nh['tri'] = h['harvest_date'].dt.quarter\np = h.pivot_table(index='collector_id', columns='tri', values='value', aggfunc='sum', fill_value=0).reset_index()\np.columns = ['collector_id', 'valor_t1', 'valor_t2']\np = p.merge(collectors[['collector_id', 'name']], on='collector_id')\np['variacao_pct'] = p['valor_t2'] - p['valor_t1']\nresultado = p[p['valor_t2'] < p['valor_t1']][['name', 'valor_t1', 'valor_t2', 'variacao_pct']].round(2)", message: 'valor_t2 - valor_t1 é a variação absoluta. O enunciado pede a variação percentual: (valor_t2 / valor_t1 - 1) * 100.' },
    ],
  },
  'py-final-m4-e3': {
    skills: ['py.named-agg', 'py.date-math', 'py.mask'],
    hints: [
      'Os pedidos cancelados saem antes de tudo. Depois, cada client precisa de uma contagem, uma soma e a data do pedido mais recente.',
      'Um agg com nomes calcula pedidos (count), valor (sum) e o último ordered_on (max) de uma vez. Os dias saem de um pd.Timestamp fixo menos essa data.',
      "Com g = o.groupby('client', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ultimo=('ordered_on', 'max')), calcule (pd.Timestamp('2026-06-30') - g['ultimo']).dt.days.",
    ],
    explanation: "o = orders[orders['status'] != 'cancelado']\ng = o.groupby('client', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ultimo=('ordered_on', 'max'))\ng['valor'] = g['valor'].round(2)\ng['dias_sem_pedido'] = (pd.Timestamp('2026-06-30') - g['ultimo']).dt.days\nresultado = g[['client', 'pedidos', 'valor', 'dias_sem_pedido']]\n\nO filtro vem antes da agregação, então os cancelados não entram em nenhuma das três medidas. O max de ordered_on é o pedido mais recente, e a diferença até a referência mede há quanto tempo o cliente sumiu.",
    commonErrors: [
      { solution: "g = orders.groupby('client', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ultimo=('ordered_on', 'max'))\ng['valor'] = g['valor'].round(2)\ng['dias_sem_pedido'] = (pd.Timestamp('2026-06-30') - g['ultimo']).dt.days\nresultado = g[['client', 'pedidos', 'valor', 'dias_sem_pedido']]", message: 'Os pedidos cancelados ficaram na conta e inflam pedidos e valor. Filtre status != "cancelado" antes de agrupar.' },
    ],
  },
  'py-final-m4-e4': {
    skills: ['py.text-clean', 'py.type-convert', 'py.merge'],
    hints: [
      'Em field_log, kg é texto (com espaços, vírgula decimal e "n/d"), species e zone têm maiúsculas e espaços variados, e há uma zona abreviada.',
      'Para kg: strip, troca de vírgula por ponto e pd.to_numeric com errors="coerce". Para species: strip e capitalize, no formato do catálogo. Para zone: strip, espaços duplos viram um, title e um replace para a abreviação.',
      "Depois de limpar, faça fl.merge(species[['name', 'price_kg']], left_on='species', right_on='name'), calcule kg * price_kg e some por zone com round(2).",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['species'] = fl['species'].str.strip().str.capitalize()\nfl['zone'] = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})\nm = fl.merge(species[['name', 'price_kg']], left_on='species', right_on='name')\nm['valor'] = m['kg'] * m['price_kg']\nresultado = m.groupby('zone', as_index=False)['valor'].sum().round(2)\nresultado.columns = ['zone', 'valor_estimado']\n\nCada coluna tem o seu defeito: kg precisa virar número (vírgula decimal e \"n/d\" viram NaN com coerce), species precisa casar com o nome do catálogo e zone precisa dos nomes oficiais. O sum ignora os NaN, então registros sem kg válido não somam.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip(), errors='coerce')\nfl['species'] = fl['species'].str.strip().str.capitalize()\nfl['zone'] = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})\nm = fl.merge(species[['name', 'price_kg']], left_on='species', right_on='name')\nm['valor'] = m['kg'] * m['price_kg']\nresultado = m.groupby('zone', as_index=False)['valor'].sum().round(2)\nresultado.columns = ['zone', 'valor_estimado']", message: 'Os kg escritos com vírgula decimal (como "4,1") viraram NaN no to_numeric e saíram da soma. Troque a vírgula por ponto antes de converter.' },
    ],
  },
  'py-final-m4-e5': {
    skills: ['py.transform', 'py.top-n', 'py.share-of-total'],
    hints: [
      'O percentual é sobre o total da PRÓPRIA loja no semestre, não sobre o faturamento do reino inteiro.',
      'Some total por store_id e mês; o groupby("store_id")["total"].transform("sum") repete o total da loja em cada linha, e idxmax por loja acha o melhor mês.',
      "Calcule t['pct_loja'] = 100 * t['total'] / t.groupby('store_id')['total'].transform('sum') e use t.loc[t.groupby('store_id')['total'].idxmax(), ['store_id', 'mes', 'pct_loja']].",
    ],
    explanation: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.strftime('%Y-%m')\nt = s.groupby(['store_id', 'mes'], as_index=False)['total'].sum()\nt['pct_loja'] = 100 * t['total'] / t.groupby('store_id')['total'].transform('sum')\nresultado = t.loc[t.groupby('store_id')['total'].idxmax(), ['store_id', 'mes', 'pct_loja']].round(2)\n\nO transform devolve o total da loja alinhado a cada linha, o que permite dividir sem merge. O idxmax por loja escolhe o mês de maior faturamento.",
    commonErrors: [
      { solution: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.strftime('%Y-%m')\nt = s.groupby(['store_id', 'mes'], as_index=False)['total'].sum()\nt['pct_loja'] = 100 * t['total'] / t['total'].sum()\nresultado = t.loc[t.groupby('store_id')['total'].idxmax(), ['store_id', 'mes', 'pct_loja']].round(2)", message: 'O denominador t["total"].sum() é o faturamento de todas as lojas. O percentual é sobre o total da própria loja: use groupby("store_id")["total"].transform("sum").' },
    ],
  },
  'py-final-m5-e1': {
    skills: ['py.business-metric', 'py.named-agg', 'py.merge'],
    hints: [
      'As duas médias usam as mesmas vendas, mas uma pondera pela quantidade e a outra não. O código inicial já tem media_simples.',
      'O preço médio ponderado é uma razão entre somas: some total e quantity por categoria no agg e divida uma pela outra.',
      "Complete o agg com total=('total', 'sum') e qtd=('quantity', 'sum'), crie g['preco_medio'] = g['total'] / g['qtd'] e devolva as três colunas com round(2).",
    ],
    explanation: "m = sales.merge(products[['product_id', 'category']], on='product_id')\ng = m.groupby('category', as_index=False).agg(media_simples=('unit_price', 'mean'), total=('total', 'sum'), qtd=('quantity', 'sum'))\ng['preco_medio'] = g['total'] / g['qtd']\nresultado = g[['category', 'media_simples', 'preco_medio']].round(2)\n\nSoma de total sobre soma de quantity faz cada unidade pesar igual, então vendas grandes pesam mais. A média de unit_price dá o mesmo peso a cada venda, por isso as duas colunas diferem.",
    commonErrors: [
      { solution: "m = sales.merge(products[['product_id', 'category']], on='product_id')\nm['preco'] = m['total'] / m['quantity']\ng = m.groupby('category', as_index=False).agg(media_simples=('unit_price', 'mean'), preco_medio=('preco', 'mean'))\nresultado = g[['category', 'media_simples', 'preco_medio']].round(2)", message: 'A média de total / quantity linha a linha é de novo uma média simples por venda. O preço médio certo é a soma de total dividida pela soma de quantity.' },
    ],
  },
  'py-final-m5-e2': {
    skills: ['py.merge', 'py.nulls', 'py.groupby'],
    hints: [
      'A lista final precisa partir de sellers, que tem todos os vendedores, e não das devoluções.',
      'Agregue os reembolsos por seller_id e faça um merge com how="left" a partir de sellers; quem não teve devolução fica com NaN, que fillna(0) transforma em 0.',
      "Com r = returns.merge(sales[['sale_id', 'seller_id']], on='sale_id').groupby('seller_id', as_index=False)['refund'].sum(), faça sellers[['seller_id', 'name']].merge(r, on='seller_id', how='left') e preencha refund.",
    ],
    explanation: "r = returns.merge(sales[['sale_id', 'seller_id']], on='sale_id').groupby('seller_id', as_index=False)['refund'].sum()\nm = sellers[['seller_id', 'name']].merge(r, on='seller_id', how='left')\nm['refund'] = m['refund'].fillna(0)\nresultado = m[['name', 'refund']]\nresultado.columns = ['name', 'reembolso']\n\nO merge interno só mantém vendedores com devolução. Com sellers à esquerda e how='left' todos ficam, e o fillna(0) troca a ausência de devolução por zero.",
    commonErrors: [
      { solution: "r = returns.merge(sales[['sale_id', 'seller_id']], on='sale_id')\nm = r.merge(sellers[['seller_id', 'name']], on='seller_id')\nresultado = m.groupby('name', as_index=False)['refund'].sum()", message: 'Esse é o relatório do colega: o merge interno a partir de returns some com os vendedores sem devolução. Parta de sellers com how="left" e preencha com 0.' },
    ],
  },
  'py-final-m5-e3': {
    skills: ['py.named-agg', 'py.groupby'],
    hints: [
      'Vendas e clientes são contagens diferentes: o mesmo customer_id aparece em várias vendas do mês.',
      'No agg, count conta linhas e nunique conta valores distintos. Clientes ativos pedem a segunda.',
      "Mantenha vendas=('sale_id', 'count') e troque para clientes=('customer_id', 'nunique').",
    ],
    explanation: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.strftime('%Y-%m')\nresultado = s.groupby('mes', as_index=False).agg(vendas=('sale_id', 'count'), clientes=('customer_id', 'nunique'))\n\nO count de customer_id conta as vendas de novo (cada venda tem um cliente). O nunique conta cada cliente uma vez por mês, que é o significado de \"clientes ativos\".",
    commonErrors: [
      { solution: "s = sales.copy()\ns['mes'] = s['sale_date'].dt.strftime('%Y-%m')\nresultado = s.groupby('mes', as_index=False).agg(vendas=('sale_id', 'count'), clientes=('customer_id', 'count'))", message: 'Esse é o painel com defeito: count de customer_id conta vendas, e quem comprou 3 vezes vale 3. Use nunique para contar clientes distintos.' },
    ],
  },
  'py-final-m5-e4': {
    skills: ['py.concat', 'py.top-n', 'py.debug'],
    hints: [
      'As duas tabelas começam com o índice em 0. Empilhadas, os mesmos rótulos aparecem duas vezes, e o loc devolve todas as linhas com aquele rótulo.',
      'O parâmetro ignore_index=True do pd.concat cria um índice novo, de 0 até o fim, sem repetições.',
      "Acrescente ignore_index=True no pd.concat([harvests_2025, harvests]); a linha do idxmax + loc pode ficar igual.",
    ],
    explanation: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\nresultado = todas.loc[todas.groupby('zone')['value'].idxmax(), ['zone', 'harvest_id', 'value']]\n\nO idxmax devolve rótulos de índice, não posições. Com rótulos repetidos, o loc traz uma linha de cada tabela para o mesmo rótulo; com ignore_index=True cada rótulo é único e sai uma linha por zona.",
    commonErrors: [
      { solution: "todas = pd.concat([harvests_2025, harvests])\nresultado = todas.loc[todas.groupby('zone')['value'].idxmax(), ['zone', 'harvest_id', 'value']]", message: 'Esse é o código inicial: sem ignore_index=True os rótulos se repetem e o loc devolve linhas a mais. Recrie o índice no concat.' },
    ],
  },
  'py-final-m5-e5': {
    skills: ['py.business-metric', 'py.resample', 'py.isin-between'],
    hints: [
      'A média do código inicial divide só pelos dias que tiveram venda. Março tem 31 dias, e os dias sem venda contam como 0.',
      'Média diária com dias vazios valendo 0 é o faturamento total do mês dividido pelo número de dias do mês.',
      "Mantenha o filtro de março com between e calcule round(marco['total'].sum() / 31, 2) dentro do DataFrame de uma linha.",
    ],
    explanation: "marco = sales[sales['sale_date'].between('2026-03-01', '2026-03-31')]\nresultado = pd.DataFrame({'media_diaria': [round(marco['total'].sum() / 31, 2)]})\n\nCom os dias vazios valendo 0, a soma não muda e só o denominador cresce para 31. O groupby por data (e até um resample sobre o recorte) só enxerga os dias entre a primeira e a última venda, inflando a média.",
    commonErrors: [
      { solution: "marco = sales[sales['sale_date'].between('2026-03-01', '2026-03-31')]\npor_dia = marco.groupby('sale_date')['total'].sum()\nresultado = pd.DataFrame({'media_diaria': [round(por_dia.mean(), 2)]})", message: 'Esse é o código inicial: a média só divide pelos dias com venda. Os dias sem venda contam 0, então divida a soma de março pelos 31 dias.' },
    ],
  },
} satisfies AidMap
