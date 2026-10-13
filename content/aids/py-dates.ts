import type { AidMap } from '../types.ts'

export default {
  'py-dates-m1-e1': {
    skills: ['py.datetime', 'py.groupby'],
    hints: [
      'A coluna sale_date já é do tipo data. O que você precisa é só do número do mês dela, de 1 a 6.',
      'O acessor .dt extrai partes de uma data: .dt.month devolve o mês. Depois é um groupby com soma.',
      "Crie sales['mes'] com .dt.month, agrupe por 'mes' com as_index=False, some 'total' e renomeie as colunas para mes e faturamento.",
    ],
    explanation: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.groupby('mes', as_index=False)['total'].sum()\nresultado.columns = ['mes', 'faturamento']\n\nO .dt.month tira o mês de cada data e vira a chave do groupby. A soma de total por mês é o faturamento; a última linha só renomeia as colunas para o formato pedido.",
    commonErrors: [
      { solution: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.groupby('mes', as_index=False)['total'].count()\nresultado.columns = ['mes', 'faturamento']", message: 'O count() conta quantas vendas houve em cada mês. Faturamento é a soma dos valores de total, então a agregação certa é sum().' },
    ],
  },
  'py-dates-m1-e2': {
    skills: ['py.datetime', 'py.groupby'],
    hints: [
      'A pergunta é sobre o dia da semana de harvest_date, e não sobre o dia do mês.',
      'O .dt.dayofweek devolve 0 para segunda e 6 para domingo. Depois, conte as linhas de cada grupo com size().',
      "Faça harvests['dia_semana'] = harvests['harvest_date'].dt.dayofweek e termine com groupby('dia_semana').size().reset_index(name='colheitas').",
    ],
    explanation: "harvests['dia_semana'] = harvests['harvest_date'].dt.dayofweek\nresultado = harvests.groupby('dia_semana').size().reset_index(name='colheitas')\n\nO dayofweek numera a semana de 0 (segunda) a 6 (domingo). O size() conta as linhas de cada grupo e o reset_index(name=...) transforma a Series em DataFrame com o nome de coluna pedido.",
    commonErrors: [
      { solution: "harvests['dia_semana'] = harvests['harvest_date'].dt.day\nresultado = harvests.groupby('dia_semana').size().reset_index(name='colheitas')", message: 'O .dt.day é o dia do mês (1 a 31), não o dia da semana. Para segunda = 0 e domingo = 6, use .dt.dayofweek.' },
    ],
  },
  'py-dates-m1-e3': {
    skills: ['py.datetime', 'py.groupby'],
    hints: [
      'O semestre tem dois trimestres: janeiro a março e abril a junho. A chave do agrupamento sai de sale_date.',
      'O acessor .dt.quarter devolve o trimestre de cada data (1 a 4). Agrupe por ele e some total.',
      "Crie sales['trimestre'] com .dt.quarter, faça groupby('trimestre', as_index=False)['total'].sum(), renomeie total para faturamento e arredonde com round(2).",
    ],
    explanation: "sales['trimestre'] = sales['sale_date'].dt.quarter\nresultado = sales.groupby('trimestre', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)\n\nO .dt.quarter agrupa os meses de três em três. Com as_index=False o trimestre já vira coluna, e o rename deixa o nome que o enunciado pede.",
    commonErrors: [
      { solution: "sales['trimestre'] = sales['sale_date'].dt.month\nresultado = sales.groupby('trimestre', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)", message: 'Com .dt.month você agrupou por mês e ficou com seis linhas. O trimestre vem de .dt.quarter, que junta os meses em 1 (jan-mar) e 2 (abr-jun).' },
    ],
  },
  'py-dates-m1-e4': {
    skills: ['py.datetime', 'py.groupby'],
    hints: [
      'A pergunta é sobre pessoas, não sobre colheitas: um coletor que colheu várias vezes no mesmo mês conta uma vez só.',
      'Para contar valores distintos dentro de cada grupo, use nunique() em vez de count().',
      "Depois de criar a coluna mes, faça harvests.groupby('mes')['collector_id'].nunique() e transforme em DataFrame com reset_index(name='coletores').",
    ],
    explanation: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.groupby('mes')['collector_id'].nunique().reset_index(name='coletores')\n\nO nunique() conta quantos collector_id diferentes aparecem em cada mês. O count() contaria as colheitas, repetindo quem colheu mais de uma vez.",
    commonErrors: [
      { solution: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.groupby('mes')['collector_id'].count().reset_index(name='coletores')", message: 'O count() conta colheitas: um coletor com três colheitas no mês vale 3. Para contar coletores diferentes, use nunique().' },
    ],
  },
  'py-dates-m1-e5': {
    skills: ['py.datetime', 'py.named-agg', 'py.conditionals'],
    hints: [
      'Primeiro classifique cada pedido de orders pelo dia da semana de ordered_on; só depois agrupe pela classificação.',
      'Sábado e domingo são 5 e 6 em .dt.dayofweek. O np.where escolhe entre dois textos a partir de uma máscara, e as agregações nomeadas dão nome às colunas.',
      "Com orders['tipo'] = np.where(fds, 'fim de semana', 'dia útil'), use groupby('tipo', as_index=False).agg(pedidos=('order_id', 'count'), ticket_medio=('amount', 'mean')) e arredonde.",
    ],
    explanation: "fds = orders['ordered_on'].dt.dayofweek >= 5\norders['tipo'] = np.where(fds, 'fim de semana', 'dia útil')\nresultado = orders.groupby('tipo', as_index=False).agg(pedidos=('order_id', 'count'), ticket_medio=('amount', 'mean')).round(2)\n\nA máscara dayofweek >= 5 pega sábado (5) e domingo (6). O np.where transforma a máscara em rótulos, e o agg com nomes calcula a quantidade e a média em uma passada.",
    commonErrors: [
      { solution: "fds = orders['ordered_on'].dt.dayofweek > 5\norders['tipo'] = np.where(fds, 'fim de semana', 'dia útil')\nresultado = orders.groupby('tipo', as_index=False).agg(pedidos=('order_id', 'count'), ticket_medio=('amount', 'mean')).round(2)", message: 'Com > 5 só o domingo (6) entra como fim de semana e o sábado (5) vai para dia útil. Use >= 5 ou isin([5, 6]).' },
    ],
  },
  'py-dates-m2-e1': {
    skills: ['py.resample', 'py.datetime', 'py.groupby'],
    hints: [
      'O mês precisa carregar o ano junto, no formato "AAAA-MM". Um número de 1 a 6 não serve.',
      'O .dt.strftime("%Y-%m") formata a data como texto com ano e mês; o .dt.to_period("M") dá o período mensal, que também vira "2026-01".',
      "Crie harvests['mes'] com .dt.strftime('%Y-%m'), agrupe por mes somando value e renomeie as colunas para mes e valor.",
    ],
    explanation: "harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')\nresultado = harvests.groupby('mes', as_index=False)['value'].sum()\nresultado.columns = ['mes', 'valor']\n\nO strftime('%Y-%m') transforma cada data no texto do mês com ano, que é a chave do groupby. Diferente de .dt.month, ele não mistura o mesmo mês de anos diferentes.",
    commonErrors: [
      { solution: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.groupby('mes', as_index=False)['value'].sum()\nresultado.columns = ['mes', 'valor']", message: 'O .dt.month devolve só o número do mês (1, 2, ...). O enunciado pede o texto "AAAA-MM": use .dt.strftime("%Y-%m") ou .dt.to_period("M").' },
    ],
  },
  'py-dates-m2-e2': {
    skills: ['py.resample'],
    hints: [
      'Cada linha do resultado é uma semana do calendário, inclusive as semanas em que nenhum pedido foi feito.',
      'O resample("W", on="ordered_on") cria todas as semanas do intervalo, rotuladas pelo domingo que as fecha, e as vazias recebem 0 na soma.',
      "Comece com orders.resample('W', on='ordered_on')['amount'].sum(), depois reset_index() e renomeie as colunas para semana e total.",
    ],
    explanation: "resultado = orders.resample('W', on='ordered_on')['amount'].sum().reset_index()\nresultado.columns = ['semana', 'total']\n\nO resample('W') monta a grade completa de semanas terminando no domingo, então uma semana sem pedido aparece com soma 0. Um groupby comum só criaria as semanas que têm linhas.",
    commonErrors: [
      { solution: "resultado = orders.resample('W', on='ordered_on')['amount'].count().reset_index()\nresultado.columns = ['semana', 'total']", message: 'O count() conta quantos pedidos houve na semana. O total pedido é a soma de amount: troque a agregação por sum().' },
    ],
  },
  'py-dates-m2-e3': {
    skills: ['py.datetime', 'py.named-agg', 'py.mask'],
    hints: [
      'Antes de agrupar, tire os pedidos cancelados. A chave do agrupamento é o mês de ordered_on como texto com ano.',
      'Filtre com uma máscara em status, crie o mês com .dt.strftime e use agregações nomeadas para calcular duas colunas de uma vez.',
      "Depois de o['mes'] = o['ordered_on'].dt.strftime('%Y-%m'), faça o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum')) e arredonde.",
    ],
    explanation: "o = orders[orders['status'] != 'cancelado'].copy()\no['mes'] = o['ordered_on'].dt.strftime('%Y-%m')\nresultado = o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum')).round(2)\n\nO filtro vem antes do groupby para que os cancelados não entrem nem na contagem nem na soma. O .copy() evita o aviso de alterar uma fatia de orders.",
    commonErrors: [
      { solution: "o = orders.copy()\no['mes'] = o['ordered_on'].dt.strftime('%Y-%m')\nresultado = o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), valor=('amount', 'sum')).round(2)", message: 'Os pedidos cancelados ficaram na conta. Filtre status != "cancelado" antes de agrupar.' },
    ],
  },
  'py-dates-m2-e4': {
    skills: ['py.resample'],
    hints: [
      'O resultado tem uma linha por semana de harvest_date, mesmo que a semana não tenha nenhuma colheita.',
      'O resample("W", on="harvest_date") cria a grade de semanas fechadas no domingo, e size() conta as linhas de cada uma (0 nas vazias).',
      "Use harvests.resample('W', on='harvest_date').size(), dê o nome semana ao índice com rename_axis e termine com reset_index(name='colheitas').",
    ],
    explanation: "resultado = harvests.resample('W', on='harvest_date').size().rename_axis('semana').reset_index(name='colheitas')\n\nO resample rotula cada semana pelo domingo que a fecha e inclui as semanas sem linhas. O size() conta as colheitas, e rename_axis/reset_index dão os nomes pedidos.",
    commonErrors: [
      { solution: "resultado = harvests.groupby(harvests['harvest_date'].dt.to_period('W')).size().rename_axis('semana').reset_index(name='colheitas')", message: 'Agrupar por dt.to_period("W") rotula a semana como um intervalo de datas e só cria as semanas que têm colheita. O resample("W") usa o domingo como rótulo e preenche as semanas vazias.' },
    ],
  },
  'py-dates-m2-e5': {
    skills: ['py.resample', 'py.mask'],
    hints: [
      'São duas etapas: primeiro o total de kg de cada semana, depois a comparação de cada semana com a média desses totais semanais.',
      'O resample("W") devolve uma Series com uma linha por semana. A média dessa Series é a média semanal, e uma máscara s > s.mean() filtra as fortes.',
      "Com s = harvests.resample('W', on='harvest_date')['kg'].sum(), faça s[s > s.mean()], arredonde e transforme em DataFrame com rename_axis('semana').reset_index(name='kg').",
    ],
    explanation: "s = harvests.resample('W', on='harvest_date')['kg'].sum()\nfortes = s[s > s.mean()].round(2)\nresultado = fortes.rename_axis('semana').reset_index(name='kg')\n\nA média certa é a dos totais semanais (incluindo semanas vazias, que o resample cria com 0), e não a média de kg por colheita. A máscara compara cada semana com essa média.",
    commonErrors: [
      { solution: "s = harvests.resample('W', on='harvest_date')['kg'].sum()\nfortes = s[s > harvests['kg'].mean()].round(2)\nresultado = fortes.rename_axis('semana').reset_index(name='kg')", message: 'harvests["kg"].mean() é a média de uma colheita, não de uma semana, e quase toda semana passa dela. Compare com a média da própria série semanal, s.mean().' },
    ],
  },
  'py-dates-m3-e1': {
    skills: ['py.date-math', 'py.mask'],
    hints: [
      'Só os pedidos com status "entregue" entram, e o prazo é a distância entre duas colunas de data de orders.',
      'Subtrair duas datas gera um Timedelta; o .dt.days extrai o número inteiro de dias.',
      "Filtre orders['status'] == 'entregue', calcule (e['delivered_on'] - e['ordered_on']).dt.days numa coluna dias e devolva e[['order_id', 'dias']].",
    ],
    explanation: "e = orders[orders['status'] == 'entregue'].copy()\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e[['order_id', 'dias']]\n\nA subtração de datas devolve uma duração (Timedelta), e o .dt.days a converte em dias inteiros. Sem o filtro, pedidos sem delivered_on apareceriam com dias vazio.",
    commonErrors: [
      { solution: "e = orders.copy()\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e[['order_id', 'dias']]", message: 'Faltou filtrar os pedidos entregues: os pendentes, cancelados e em trânsito entram com dias vazio. Filtre status == "entregue" primeiro.' },
    ],
  },
  'py-dates-m3-e2': {
    skills: ['py.date-math', 'py.groupby', 'py.sort'],
    hints: [
      'Primeiro o prazo de cada pedido entregue, depois a média por client e por fim a ordem, que faz parte da resposta.',
      'Calcule os dias com .dt.days, agrupe por client com mean() e ordene com sort_values. O mais rápido é a menor média.',
      "Depois de e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days, faça e.groupby('client', as_index=False)['dias'].mean() e ordene por 'dias' em ordem crescente.",
    ],
    explanation: "e = orders[orders['status'] == 'entregue'].copy()\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e.groupby('client', as_index=False)['dias'].mean().sort_values('dias')\nresultado.columns = ['client', 'media_dias']\n\nA média por cliente sai de um groupby comum; o sort_values padrão é crescente, então o cliente com menor média (o mais rápido) fica no topo.",
    commonErrors: [
      { solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e.groupby('client', as_index=False)['dias'].mean().sort_values('dias', ascending=False)\nresultado.columns = ['client', 'media_dias']", message: 'A ordem está invertida: com ascending=False o mais lento vem primeiro. O enunciado pede do mais rápido (menor média) para o mais lento.' },
    ],
  },
  'py-dates-m3-e3': {
    skills: ['py.date-math', 'py.isin-between'],
    hints: [
      'Dois status contam como "em aberto", e a conta é feita contra uma data fixa, 2026-06-30, não contra outra coluna.',
      'O isin filtra vários status de uma vez. Uma data fixa vira pd.Timestamp, e subtrair uma coluna dela também gera Timedelta.',
      "Filtre orders['status'].isin(['pendente', 'em trânsito']) e calcule (ref - a['ordered_on']).dt.days na coluna dias_aberto.",
    ],
    explanation: "ref = pd.Timestamp('2026-06-30')\na = orders[orders['status'].isin(['pendente', 'em trânsito'])].copy()\na['dias_aberto'] = (ref - a['ordered_on']).dt.days\nresultado = a[['order_id', 'dias_aberto']]\n\nO isin aceita a lista de status em aberto. Subtrair a coluna de um Timestamp fixo dá a idade de cada pedido, e o .dt.days a deixa em dias inteiros.",
    commonErrors: [
      { solution: "ref = pd.Timestamp('2026-06-30')\na = orders[orders['status'] == 'pendente'].copy()\na['dias_aberto'] = (ref - a['ordered_on']).dt.days\nresultado = a[['order_id', 'dias_aberto']]", message: 'Faltaram os pedidos "em trânsito", que também estão em aberto. Use isin com os dois status.' },
    ],
  },
  'py-dates-m3-e4': {
    skills: ['py.date-math', 'py.dataframe'],
    hints: [
      'O prazo total se divide em dois trechos: até o envio (shipped_on) e do envio até a entrega (delivered_on).',
      'Cada trecho é uma subtração de datas com .dt.days. A resposta é um DataFrame de uma linha montado com pd.DataFrame a partir das duas médias.',
      "Com transporte = (e['delivered_on'] - e['shipped_on']).dt.days, monte pd.DataFrame({'despacho_medio': [round(despacho.mean(), 2)], 'transporte_medio': [...]}).",
    ],
    explanation: "e = orders[orders['status'] == 'entregue'].copy()\ndespacho = (e['shipped_on'] - e['ordered_on']).dt.days\ntransporte = (e['delivered_on'] - e['shipped_on']).dt.days\nresultado = pd.DataFrame({'despacho_medio': [round(despacho.mean(), 2)], 'transporte_medio': [round(transporte.mean(), 2)]})\n\nCada trecho usa a data de início e a de fim dele: despacho termina no envio e transporte começa no envio. Os valores vão entre colchetes para formar uma linha no DataFrame.",
    commonErrors: [
      { solution: "e = orders[orders['status'] == 'entregue'].copy()\ndespacho = (e['shipped_on'] - e['ordered_on']).dt.days\ntransporte = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = pd.DataFrame({'despacho_medio': [round(despacho.mean(), 2)], 'transporte_medio': [round(transporte.mean(), 2)]})", message: 'O transporte começa no envio, não no pedido. Subtraindo ordered_on você mediu o prazo total; use delivered_on - shipped_on.' },
    ],
  },
  'py-dates-m3-e5': {
    skills: ['py.date-math', 'py.mask'],
    hints: [
      'O prazo de cada pedido é uma data calculada: ordered_on mais 9 dias. O atraso é quanto a entrega passou dessa data.',
      'Somar pd.Timedelta(days=9) a uma coluna de datas desloca todas elas. Depois, delivered_on - prazo com .dt.days dá o atraso.',
      "Calcule e['dias_atraso'] = (e['delivered_on'] - e['prazo']).dt.days e mantenha só as linhas com dias_atraso > 0, devolvendo order_id, client e dias_atraso.",
    ],
    explanation: "e = orders[orders['status'] == 'entregue'].copy()\ne['prazo'] = e['ordered_on'] + pd.Timedelta(days=9)\ne['dias_atraso'] = (e['delivered_on'] - e['prazo']).dt.days\nresultado = e[e['dias_atraso'] > 0][['order_id', 'client', 'dias_atraso']]\n\nO Timedelta move a data do pedido para a data limite. Atrasado é só quem passou do limite: entregar exatamente no 9º dia dá atraso 0 e está dentro do contrato.",
    commonErrors: [
      { solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['prazo'] = e['ordered_on'] + pd.Timedelta(days=9)\ne['dias_atraso'] = (e['delivered_on'] - e['prazo']).dt.days\nresultado = e[e['dias_atraso'] >= 0][['order_id', 'client', 'dias_atraso']]", message: 'Com >= 0 entram os pedidos entregues exatamente no prazo, com atraso 0. Atrasado é quem passou do prazo: use > 0.' },
    ],
  },
  'py-dates-m4-e1': {
    skills: ['py.date-math', 'py.datetime', 'py.groupby'],
    hints: [
      'Duas colunas novas por pedido entregue: o dia da semana em que ele foi feito e o prazo até a entrega.',
      'O .dt.dayofweek de ordered_on é a chave do groupby; o prazo é a diferença de datas com .dt.days, e a agregação é mean().',
      "Crie e['dia_semana'] e e['dias'], depois e.groupby('dia_semana', as_index=False)['dias'].mean().round(2) e renomeie as colunas para dia_semana e prazo_medio.",
    ],
    explanation: "e = orders[orders['status'] == 'entregue'].copy()\ne['dia_semana'] = e['ordered_on'].dt.dayofweek\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e.groupby('dia_semana', as_index=False)['dias'].mean().round(2)\nresultado.columns = ['dia_semana', 'prazo_medio']\n\nUma coluna categoriza (dia da semana do pedido) e a outra mede (prazo). O groupby cruza as duas, e a média por dia mostra se algum dia da semana atrasa mais.",
    commonErrors: [
      { solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['dia_semana'] = e['ordered_on'].dt.day\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e.groupby('dia_semana', as_index=False)['dias'].mean().round(2)\nresultado.columns = ['dia_semana', 'prazo_medio']", message: 'O .dt.day é o dia do mês (1 a 31). O dia da semana, com segunda = 0, vem de .dt.dayofweek.' },
    ],
  },
  'py-dates-m4-e2': {
    skills: ['py.date-math', 'py.named-agg', 'py.merge'],
    hints: [
      'Para cada collector_id você precisa da menor e da maior harvest_date. O nome do coletor está em outra tabela, collectors.',
      'Use agregações nomeadas com min e max, subtraia as duas datas com .dt.days e junte com collectors usando merge.',
      "Com g = harvests.groupby('collector_id', as_index=False).agg(primeira=('harvest_date', 'min'), ultima=('harvest_date', 'max')), calcule g['dias_ativo'] e faça g.merge(collectors[['collector_id', 'name']], on='collector_id').",
    ],
    explanation: "g = harvests.groupby('collector_id', as_index=False).agg(primeira=('harvest_date', 'min'), ultima=('harvest_date', 'max'))\ng['dias_ativo'] = (g['ultima'] - g['primeira']).dt.days\nm = g.merge(collectors[['collector_id', 'name']], on='collector_id')\nresultado = m[['name', 'primeira', 'ultima', 'dias_ativo']]\n\nO min e o max de uma coluna de data dão a primeira e a última colheita. A diferença entre elas é o tempo ativo, e o merge troca o id pelo nome.",
    commonErrors: [
      { solution: "g = harvests.groupby('collector_id', as_index=False).agg(primeira=('harvest_date', 'min'), ultima=('harvest_date', 'max'))\ng['dias_ativo'] = (g['ultima'] - g['primeira']).dt.days + 1\nm = g.merge(collectors[['collector_id', 'name']], on='collector_id')\nresultado = m[['name', 'primeira', 'ultima', 'dias_ativo']]", message: 'O + 1 conta os dias do calendário de forma inclusiva. O enunciado pede a diferença última - primeira em dias, sem somar 1.' },
    ],
  },
  'py-dates-m4-e3': {
    skills: ['py.type-convert', 'py.text-clean', 'py.date-math'],
    hints: [
      'O mesmo coletor aparece escrito de jeitos diferentes em collector, com espaços e maiúsculas variadas, e logged_on ainda é texto.',
      'Padronize com str.strip().str.title(), converta logged_on com pd.to_datetime e pegue o max() da data por coletor. Depois subtraia de um pd.Timestamp fixo.',
      "Com u = fl.groupby('collector', as_index=False)['logged_on'].max(), calcule (pd.Timestamp('2026-05-31') - u['logged_on']).dt.days na coluna dias_sem_registro.",
    ],
    explanation: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nfl['logged_on'] = pd.to_datetime(fl['logged_on'])\nu = fl.groupby('collector', as_index=False)['logged_on'].max()\nu['dias_sem_registro'] = (pd.Timestamp('2026-05-31') - u['logged_on']).dt.days\nresultado = u[['collector', 'dias_sem_registro']]\n\nSem padronizar o nome, \"bento carvalho \" e \"Bento Carvalho\" virariam grupos diferentes. O max() ignora as datas NaT, então o último registro válido de cada coletor é usado.",
    commonErrors: [
      { solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip()\nfl['logged_on'] = pd.to_datetime(fl['logged_on'])\nu = fl.groupby('collector', as_index=False)['logged_on'].max()\nu['dias_sem_registro'] = (pd.Timestamp('2026-05-31') - u['logged_on']).dt.days\nresultado = u[['collector', 'dias_sem_registro']]", message: 'O strip() tira os espaços, mas "bento carvalho" e "Bento Carvalho" continuam diferentes. Acrescente .str.title() para unificar as maiúsculas.' },
    ],
  },
  'py-dates-m4-e4': {
    skills: ['py.date-math', 'py.merge', 'py.groupby'],
    hints: [
      'A data da devolução está em returns, a data da venda em sales e a categoria em products: são três tabelas ligadas por sale_id e product_id.',
      'Encadeie dois merges, calcule returned_on - sale_date com .dt.days e tire a média por category.',
      "Com m['dias'] = (m['returned_on'] - m['sale_date']).dt.days, faça m.groupby('category', as_index=False)['dias'].mean().round(2) e renomeie para category e dias_medio.",
    ],
    explanation: "m = returns.merge(sales[['sale_id', 'sale_date', 'product_id']], on='sale_id').merge(products[['product_id', 'category']], on='product_id')\nm['dias'] = (m['returned_on'] - m['sale_date']).dt.days\nresultado = m.groupby('category', as_index=False)['dias'].mean().round(2)\nresultado.columns = ['category', 'dias_medio']\n\nO primeiro merge traz a data da venda e o produto; o segundo traz a categoria. Depois é só a diferença de datas e uma média por grupo.",
    commonErrors: [
      { solution: "m = returns.merge(sales[['sale_id', 'sale_date', 'product_id']], on='sale_id').merge(products[['product_id', 'category']], on='product_id')\nm['dias'] = (m['returned_on'] - m['sale_date']).dt.days\nresultado = m.groupby('category', as_index=False)['dias'].sum().round(2)\nresultado.columns = ['category', 'dias_medio']", message: 'O sum() soma os dias de todas as devoluções da categoria. O enunciado pede o tempo médio: use mean().' },
    ],
  },
  'py-dates-m4-e5': {
    skills: ['py.date-math', 'py.merge', 'py.business-metric'],
    hints: [
      'Recência olha a compra MAIS RECENTE de cada cliente. Só depois disso entra o tier, que mora em customers.',
      'Pegue o max() de sale_date por customer_id, subtraia de um pd.Timestamp fixo com .dt.days, junte com customers e tire a média por tier.',
      "Com u['recencia'] = (pd.Timestamp('2026-06-30') - u['sale_date']).dt.days, faça u.merge(customers[['customer_id', 'tier']], on='customer_id') e groupby('tier') com mean().",
    ],
    explanation: "u = sales.groupby('customer_id', as_index=False)['sale_date'].max()\nu['recencia'] = (pd.Timestamp('2026-06-30') - u['sale_date']).dt.days\nm = u.merge(customers[['customer_id', 'tier']], on='customer_id')\nresultado = m.groupby('tier', as_index=False)['recencia'].mean().round(2)\nresultado.columns = ['tier', 'recencia_media']\n\nA recência é calculada por cliente (um valor cada) antes de ir para o tier, assim cada cliente pesa igual na média, não importa quantas compras fez.",
    commonErrors: [
      { solution: "u = sales.groupby('customer_id', as_index=False)['sale_date'].min()\nu['recencia'] = (pd.Timestamp('2026-06-30') - u['sale_date']).dt.days\nm = u.merge(customers[['customer_id', 'tier']], on='customer_id')\nresultado = m.groupby('tier', as_index=False)['recencia'].mean().round(2)\nresultado.columns = ['tier', 'recencia_media']", message: 'O min() pega a primeira compra do cliente. Recência mede há quanto tempo foi a compra mais recente: use max().' },
    ],
  },
  'py-dates-m5-e1': {
    skills: ['py.datetime', 'py.isin-between', 'py.share-of-total'],
    hints: [
      'O erro do colega está na numeração: em dt.dayofweek a semana vai de 0 a 6, e não de 1 a 7.',
      'Sábado é 5 e domingo é 6. A soma de uma máscara booleana conta os True, e a média dá a proporção.',
      "Troque para d.isin([5, 6]); colheitas_fds é fds.sum() e pct_fds é round(fds.mean() * 100, 2).",
    ],
    explanation: "d = harvests['harvest_date'].dt.dayofweek\nfds = d.isin([5, 6])\nresultado = pd.DataFrame({'colheitas_fds': [fds.sum()], 'pct_fds': [round(fds.mean() * 100, 2)]})\n\nNo dayofweek, segunda é 0, então sábado e domingo são 5 e 6; o 7 nunca aparece. A média de uma máscara booleana é a fração de True, que vezes 100 vira percentual.",
    commonErrors: [
      { solution: "d = harvests['harvest_date'].dt.dayofweek\nfds = d.isin([6, 7])\nresultado = pd.DataFrame({'colheitas_fds': [fds.sum()], 'pct_fds': [round(fds.mean() * 100, 2)]})", message: 'Esse é o erro do colega: em dayofweek o 7 não existe e o 6 é domingo. Com [6, 7] você contou só os domingos. Sábado é 5.' },
    ],
  },
  'py-dates-m5-e2': {
    skills: ['py.isin-between', 'py.datetime'],
    hints: [
      'O filtro do colega usa > e <, que deixam de fora exatamente as datas dos limites, os dias 1 e 31.',
      'O between(início, fim) inclui os dois limites por padrão. Outra saída é usar >= e <=.',
      "Filtre harvests['harvest_date'].between('2026-03-01', '2026-03-31') e mantenha o mesmo DataFrame de uma linha com len(h) e a soma de value arredondada.",
    ],
    explanation: "h = harvests[harvests['harvest_date'].between('2026-03-01', '2026-03-31')]\nresultado = pd.DataFrame({'colheitas': [len(h)], 'valor': [round(h['value'].sum(), 2)]})\n\nO between é inclusivo nas duas pontas, então os dias 1 e 31 entram. Como harvest_date não tem hora, comparar com '2026-03-31' pega o dia 31 inteiro.",
    commonErrors: [
      { solution: "h = harvests[(harvests['harvest_date'] > '2026-03-01') & (harvests['harvest_date'] < '2026-03-31')]\nresultado = pd.DataFrame({'colheitas': [len(h)], 'valor': [round(h['value'].sum(), 2)]})", message: 'Esse é o filtro do colega: > e < excluem os dias 1 e 31. Use between, que inclui os limites, ou >= e <=.' },
    ],
  },
  'py-dates-m5-e3': {
    skills: ['py.resample', 'py.concat', 'py.sort'],
    hints: [
      'As duas tabelas cobrem anos diferentes. Se a chave do mês não tiver o ano, julho de 2025 e janeiro de 2026 se misturam na ordem.',
      'Depois do concat, use .dt.strftime("%Y-%m"): o texto "AAAA-MM" ordena cronologicamente por ordem alfabética.',
      "Troque dt.month por todas['harvest_date'].dt.strftime('%Y-%m'), agrupe somando value, ordene por mes, arredonde e renomeie para mes e valor.",
    ],
    explanation: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\ntodas['mes'] = todas['harvest_date'].dt.strftime('%Y-%m')\nresultado = todas.groupby('mes', as_index=False)['value'].sum().sort_values('mes')\nresultado['value'] = resultado['value'].round(2)\nresultado.columns = ['mes', 'valor']\n\nCom o ano na frente, a ordem do texto é a ordem do tempo: 2025-07 vem antes de 2026-01. Com dt.month, o mês 1 viria antes do 7 e o resultado sairia fora da ordem cronológica.",
    commonErrors: [
      { solution: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\ntodas['mes'] = todas['harvest_date'].dt.month\nresultado = todas.groupby('mes', as_index=False)['value'].sum().round(2)\nresultado.columns = ['mes', 'valor']", message: 'O dt.month perde o ano: janeiro de 2026 aparece antes de julho de 2025 e o mês fica sem o formato "AAAA-MM". Use dt.strftime("%Y-%m").' },
    ],
  },
  'py-dates-m5-e4': {
    skills: ['py.resample', 'py.date-math'],
    hints: [
      'O divisor não é fixo: cada mês tem a sua quantidade de dias, e é isso que o código inicial erra ao dividir por 30.',
      'Uma coluna de períodos mensais (to_period("M")) tem o acessor .dt.days_in_month, que dá 28, 30 ou 31 conforme o mês.',
      "Calcule g['kg_por_dia'] = (g['kg'] / g['mes'].dt.days_in_month).round(2) e converta g['mes'] para texto com astype(str) antes de devolver mes e kg_por_dia.",
    ],
    explanation: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.to_period('M')\ng = h.groupby('mes', as_index=False)['kg'].sum()\ng['kg_por_dia'] = (g['kg'] / g['mes'].dt.days_in_month).round(2)\ng['mes'] = g['mes'].astype(str)\nresultado = g[['mes', 'kg_por_dia']]\n\nCom o mês como Period, o days_in_month sabe que fevereiro de 2026 tem 28 dias e janeiro tem 31. Dividir por 30 subestima os meses longos e superestima fevereiro.",
    commonErrors: [
      { solution: "h = harvests.copy()\nh['mes'] = h['harvest_date'].dt.to_period('M')\ng = h.groupby('mes', as_index=False)['kg'].sum()\ng['kg_por_dia'] = (g['kg'] / 30).round(2)\ng['mes'] = g['mes'].astype(str)\nresultado = g[['mes', 'kg_por_dia']]", message: 'Dividir por 30 trata todo mês como igual. Use g["mes"].dt.days_in_month, que dá 28 para fevereiro e 31 para janeiro.' },
    ],
  },
  'py-dates-m5-e5': {
    skills: ['py.resample', 'py.business-metric'],
    hints: [
      'A média do código inicial só divide pelas semanas que tiveram pedido. Uma semana sem nenhum pedido precisa entrar como 0.',
      'O resample("W", on="ordered_on") cria todas as semanas do intervalo, inclusive as vazias, e size() conta os pedidos de cada uma.',
      "Troque o groupby por orders.resample('W', on='ordered_on').size() e mantenha round(semanas.mean(), 2) dentro do DataFrame de uma linha.",
    ],
    explanation: "semanas = orders.resample('W', on='ordered_on').size()\nresultado = pd.DataFrame({'media_semanal': [round(semanas.mean(), 2)]})\n\nO groupby só cria grupos para semanas com linhas, então as semanas vazias somem e a média sobe. O resample monta a grade completa e as semanas vazias entram com 0 no denominador.",
    commonErrors: [
      { solution: "semanas = orders.groupby(orders['ordered_on'].dt.to_period('W')).size()\nresultado = pd.DataFrame({'media_semanal': [round(semanas.mean(), 2)]})", message: 'Esse é o código inicial: o groupby ignora as semanas sem pedido e a média fica alta demais. Use resample("W"), que inclui as semanas vazias com 0.' },
    ],
  },
} satisfies AidMap
