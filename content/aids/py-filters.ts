import type { AidMap } from '../types.ts'

export default {
  "py-filters-m1-e1": {
    skills: ["py.mask"],
    hints: [
      "Duas condições sobre products precisam valer ao mesmo tempo: a categoria e o preço.",
      "Máscaras booleanas se combinam com & (e), e cada comparação vai entre parênteses.",
      "Monte (products['category'] == 'Poções') & (products['unit_price'] < 50) e depois selecione name e unit_price.",
    ],
    explanation: "resultado = products[(products['category'] == 'Poções') & (products['unit_price'] < 50)][['name', 'unit_price']]\n\nCada comparação gera uma máscara, e o & exige as duas verdadeiras. Os parênteses são obrigatórios porque & tem precedência maior que ==.",
    commonErrors: [
      { solution: "resultado = products[(products['category'] == 'Poções') | (products['unit_price'] < 50)][['name', 'unit_price']]", message: "Com | basta uma das condições, e entram produtos de outras categorias. O pedido exige as duas ao mesmo tempo: use &." },
    ],
  },
  "py-filters-m1-e2": {
    skills: ["py.mask"],
    hints: [
      "Aqui basta uma das duas condições sobre sales ser verdadeira para a venda entrar.",
      "O operador | (ou) combina máscaras; cada comparação vai entre parênteses.",
      "Monte (sales['total'] > 700) | (sales['quantity'] == 5) e selecione as três colunas.",
    ],
    explanation: "resultado = sales[(sales['total'] > 700) | (sales['quantity'] == 5)][['sale_id', 'total', 'quantity']]\n\nO | aceita a linha quando qualquer uma das máscaras é True. Comparar igualdade usa ==, não =.",
    commonErrors: [
      { solution: "resultado = sales[(sales['total'] > 700) & (sales['quantity'] == 5)][['sale_id', 'total', 'quantity']]", message: "Com & a venda precisa cumprir as duas condições. O pedido é OU: use |." },
    ],
  },
  "py-filters-m1-e3": {
    skills: ["py.mask"],
    hints: [
      "Os clientes precisam ser do tier ouro e, ao mesmo tempo, não ser de uma cidade específica.",
      "O operador ~ inverte uma máscara: o que era True vira False.",
      "Combine (customers['tier'] == 'ouro') com & ~(customers['city'] == 'Myrr').",
    ],
    explanation: "f = (customers['tier'] == 'ouro') & ~(customers['city'] == 'Myrr')\nresultado = customers[f][['customer_id', 'name', 'city']]\n\n~ nega a máscara da cidade, e o & mantém só os clientes ouro fora de Myrr.",
    commonErrors: [
      { solution: "resultado = customers[customers['tier'] == 'ouro'][['customer_id', 'name', 'city']]", message: "Faltou excluir a cidade Myrr. Combine a máscara do tier com a negação (~) da máscara da cidade." },
    ],
  },
  "py-filters-m1-e4": {
    skills: ["py.mask"],
    hints: [
      "Há um OU entre duas categorias e um E com o preço: a ordem de avaliação importa.",
      "Em pandas, & é avaliado antes de |, então o OU das categorias precisa de parênteses próprios.",
      "Agrupe ((cat == 'Armas') | (cat == 'Armaduras')) antes de aplicar & (products['unit_price'] >= 100).",
    ],
    explanation: "f = ((products['category'] == 'Armas') | (products['category'] == 'Armaduras')) & (products['unit_price'] >= 100)\nresultado = products[f][['product_id', 'name', 'unit_price']]\n\nSem os parênteses externos, o & se liga só a Armaduras e as Armas baratas entram. Agrupar o OU garante que o preço vale para as duas categorias.",
    commonErrors: [
      { solution: "f = (products['category'] == 'Armas') | (products['category'] == 'Armaduras') & (products['unit_price'] >= 100)\nresultado = products[f][['product_id', 'name', 'unit_price']]", message: "Sem parênteses em volta do OU, o & é avaliado primeiro e o filtro de preço vale só para Armaduras. Agrupe as duas categorias." },
    ],
  },
  "py-filters-m1-e5": {
    skills: ["py.mask", "py.eda"],
    hints: [
      "O limite não é um número fixo: ele vem da média da coluna total de sales.",
      "Calcule a média com .mean() antes, guarde numa variável e use nas máscaras.",
      "Combine (sales['total'] > media) & (sales['quantity'] <= 2): no máximo 2 inclui o 2.",
    ],
    explanation: "media = sales['total'].mean()\nresultado = sales[(sales['total'] > media) & (sales['quantity'] <= 2)][['sale_id', 'quantity', 'total']]\n\nA média é calculada uma vez sobre todas as vendas e vira o limite. \"No máximo 2\" é <= 2, então vendas de 2 unidades entram.",
    commonErrors: [
      { solution: "media = sales['total'].mean()\nresultado = sales[(sales['total'] > media) & (sales['quantity'] < 2)][['sale_id', 'quantity', 'total']]", message: "Com < 2 as vendas de exatamente 2 unidades ficam de fora. \"No máximo 2\" pede <= 2." },
    ],
  },
  "py-filters-m2-e1": {
    skills: ["py.isin-between", "py.datetime"],
    hints: [
      "Dois filtros sobre sales: uma lista de lojas e um intervalo de datas em sale_date.",
      "isin([...]) testa se o valor está numa lista, e between(inicio, fim) é inclusivo nas duas pontas.",
      "Combine sales['store_id'].isin([1, 3, 5]) & sales['sale_date'].between('2026-03-01', ...).",
    ],
    explanation: "f = sales['store_id'].isin([1, 3, 5]) & sales['sale_date'].between('2026-03-01', '2026-03-31')\nresultado = sales[f][['sale_id', 'store_id']]\n\nisin substitui uma cadeia de OR, e between inclui as duas pontas, então 1º e 31 de março entram.",
    commonErrors: [
      { solution: "f = sales['store_id'].isin([1, 3, 5]) & (sales['sale_date'] > '2026-03-01') & (sales['sale_date'] < '2026-03-31')\nresultado = sales[f][['sale_id', 'store_id']]", message: "Com > e < o primeiro e o último dia de março ficam de fora. O intervalo é inclusivo: use between ou >= e <=." },
    ],
  },
  "py-filters-m2-e2": {
    skills: ["py.isin-between", "py.mask"],
    hints: [
      "Duas condições sobre harvests: a zona exata e uma faixa de kg.",
      "between(5, 10) é inclusivo nas duas pontas e devolve uma máscara que se combina com &.",
      "Combine (harvests['zone'] == 'Pântano Antigo') & harvests['kg'].between(5, 10).",
    ],
    explanation: "resultado = harvests[(harvests['zone'] == 'Pântano Antigo') & harvests['kg'].between(5, 10)][['harvest_id', 'kg']]\n\nbetween cobre a faixa inclusiva de kg e o & restringe à zona pedida.",
    commonErrors: [
      { solution: "resultado = harvests[harvests['kg'].between(5, 10)][['harvest_id', 'kg']]", message: "Faltou o filtro da zona: vieram colheitas de todas as zonas. Combine com a condição zone == Pântano Antigo." },
    ],
  },
  "py-filters-m2-e3": {
    skills: ["py.isin-between"],
    hints: [
      "O filtro é só sobre a coluna category de products, com dois valores aceitos.",
      "isin recebe uma lista e marca True quando o valor está nela.",
      "Passe ['Poções', 'Artefatos'] para products['category'].isin(...).",
    ],
    explanation: "resultado = products[products['category'].isin(['Poções', 'Artefatos'])][['name', 'category']]\n\nisin aceita uma lista de valores e evita encadear (cat == a) | (cat == b).",
    commonErrors: [
      { solution: "resultado = products[products['category'].isin(['Poções'])][['name', 'category']]", message: "Faltou a categoria Artefatos na lista do isin. Inclua as duas categorias pedidas." },
    ],
  },
  "py-filters-m2-e4": {
    skills: ["py.isin-between", "py.datetime"],
    hints: [
      "Um filtro é de data (harvest_date) e o outro é uma lista de espécies (species_id).",
      "between serve para faixas contínuas, como datas; isin serve para valores soltos, como os ids 3 e 8.",
      "Use harvest_date.between('2026-02-01', '2026-02-28') e species_id.isin([3, 8]), combinados com &.",
    ],
    explanation: "fev = harvests['harvest_date'].between('2026-02-01', '2026-02-28')\nesp = harvests['species_id'].isin([3, 8])\nresultado = harvests[fev & esp][['harvest_id', 'harvest_date', 'species_id']]\n\nbetween pega o intervalo de fevereiro com as pontas inclusas, e isin pega exatamente as espécies 3 e 8, sem as que estão entre elas.",
    commonErrors: [
      { solution: "fev = harvests['harvest_date'].between('2026-02-01', '2026-02-28')\nesp = harvests['species_id'].between(3, 8)\nresultado = harvests[fev & esp][['harvest_id', 'harvest_date', 'species_id']]", message: "between(3, 8) pega todas as espécies de 3 a 8, inclusive 4, 5, 6 e 7. Para valores soltos use isin([3, 8])." },
    ],
  },
  "py-filters-m2-e5": {
    skills: ["py.isin-between", "py.mask"],
    hints: [
      "A loja precisa estar FORA de uma lista, e o total dentro de uma faixa.",
      "O ~ na frente de isin inverte a máscara: True para quem não está na lista.",
      "Combine ~sales['store_id'].isin([2, 4]) & sales['total'].between(300, 500).",
    ],
    explanation: "f = ~sales['store_id'].isin([2, 4]) & sales['total'].between(300, 500)\nresultado = sales[f][['sale_id', 'store_id', 'total']]\n\n~isin nega a pertença à lista, e between cobre a faixa inclusiva. O ~ tem precedência maior que &, então se aplica só ao isin.",
    commonErrors: [
      { solution: "f = sales['store_id'].isin([2, 4]) & sales['total'].between(300, 500)\nresultado = sales[f][['sale_id', 'store_id', 'total']]", message: "Sem o ~ você pegou justamente as lojas 2 e 4. Negue o isin para excluí-las." },
    ],
  },
  "py-filters-m3-e1": {
    skills: ["py.query"],
    hints: [
      "As duas condições usam colunas de sales: quantity e total.",
      "query recebe uma string com a expressão, e nela você usa and e or em vez de & e |.",
      "Escreva sales.query('quantity >= 3 and ...') e complete com a condição do total.",
    ],
    explanation: "resultado = sales.query('quantity >= 3 and total < 200')[['sale_id', 'quantity', 'total']]\n\nDentro de query as colunas são referidas pelo nome e and junta as condições. É o mesmo filtro com máscaras, mais legível.",
    commonErrors: [
      { solution: "resultado = sales.query('quantity >= 3 or total < 200')[['sale_id', 'quantity', 'total']]", message: "Com or basta uma das condições. O pedido exige as duas: use and." },
    ],
  },
  "py-filters-m3-e2": {
    skills: ["py.str-filter", "py.nulls", "py.mask"],
    hints: [
      "Há duas formas de o cliente entrar: city vazia, ou o name contendo um pedaço de texto.",
      "isna() marca os nulos e str.contains(texto, case=False) procura o texto sem diferenciar maiúsculas.",
      "Combine customers['city'].isna() | customers['name'].str.contains('vent', case=False).",
    ],
    explanation: "f = customers['city'].isna() | customers['name'].str.contains('vent', case=False)\nresultado = customers[f][['customer_id', 'name']]\n\nO | junta as duas máscaras. case=False faz \"vent\" achar Ventoforte, que começa com V maiúsculo.",
    commonErrors: [
      { solution: "f = customers['city'].isna() | customers['name'].str.contains('vent')\nresultado = customers[f][['customer_id', 'name']]", message: "Sem case=False a busca diferencia maiúsculas e não acha nomes com \"Vent\". Ignore a caixa com case=False." },
    ],
  },
  "py-filters-m3-e3": {
    skills: ["py.str-filter"],
    hints: [
      "O filtro olha só o começo do texto em name de products.",
      "str.startswith(texto) devolve True quando o texto começa com aquele prefixo, e diferencia maiúsculas.",
      "Use products['name'].str.startswith('E') como máscara.",
    ],
    explanation: "resultado = products[products['name'].str.startswith('E')][['name', 'category']]\n\nstartswith testa só o início da string. contains acharia o E em qualquer posição.",
  },
  "py-filters-m3-e4": {
    skills: ["py.query", "py.eda"],
    hints: [
      "O limite é a média geral de total, calculada em todas as vendas, não só da loja 6.",
      "Dentro da string do query, @nome_da_variavel usa uma variável do Python.",
      "Escreva sales.query('total > @limite and store_id == 6').",
    ],
    explanation: "limite = sales['total'].mean()\nresultado = sales.query('total > @limite and store_id == 6')[['sale_id', 'store_id', 'total']]\n\nO @ leva a variável limite para dentro da expressão do query. A média é de todas as vendas, então o limite é o mesmo para qualquer loja.",
    commonErrors: [
      { solution: "limite = sales[sales['store_id'] == 6]['total'].mean()\nresultado = sales.query('total > @limite and store_id == 6')[['sale_id', 'store_id', 'total']]", message: "Você usou a média só da loja 6. O enunciado pede a média geral de total de sales." },
    ],
  },
  "py-filters-m3-e5": {
    skills: ["py.str-filter", "py.mask"],
    hints: [
      "O filtro de zona aceita dois pedaços de texto diferentes, e há também um filtro de kg.",
      "Em uma expressão regular, a barra vertical significa OU: \"Vale|Bosque\" casa com qualquer um.",
      "Combine harvests['zone'].str.contains('Vale|Bosque') com (harvests['kg'] > 13).",
    ],
    explanation: "zonas = harvests['zone'].str.contains('Vale|Bosque')\nresultado = harvests[zonas & (harvests['kg'] > 13)][['harvest_id', 'zone', 'kg']]\n\nA regex \"Vale|Bosque\" faz um único contains aceitar as duas palavras, e o & aplica o filtro de peso.",
    commonErrors: [
      { solution: "zonas = harvests['zone'].str.contains('Vale')\nresultado = harvests[zonas & (harvests['kg'] > 13)][['harvest_id', 'zone', 'kg']]", message: "Faltaram as zonas com \"Bosque\". Use a regex com a barra vertical para aceitar as duas palavras." },
    ],
  },
  "py-filters-m4-e1": {
    skills: ["py.isin-between", "py.mask"],
    hints: [
      "Duas condições sobre orders: o status (dois valores aceitos) e o amount.",
      "isin cobre os dois status, e & exige também o amount acima do limite.",
      "A máscara tem a forma orders['status'].isin([...]) & (orders['amount'] ...), com a lista dos dois status e a comparação do valor.",
    ],
    explanation: "f = orders['status'].isin(['cancelado', 'pendente']) & (orders['amount'] > 400)\nresultado = orders[f][['order_id', 'client', 'status', 'amount']]\n\nisin aceita os dois status e o & restringe aos pedidos acima de 400, que são os que pesam no caixa.",
    commonErrors: [
      { solution: "f = orders['status'].isin(['cancelado', 'pendente']) | (orders['amount'] > 400)\nresultado = orders[f][['order_id', 'client', 'status', 'amount']]", message: "Com | entram também pedidos entregues caros e cancelados baratos. As duas condições valem juntas: use &." },
    ],
  },
  "py-filters-m4-e2": {
    skills: ["py.isin-between", "py.mask", "py.datetime"],
    hints: [
      "São três condições sobre orders: o cliente, o período de ordered_on e o status.",
      "isin para os dois clientes, between para o trimestre (inclusivo) e == para o status.",
      "Falta só a máscara entregue = orders['status'] == 'entregue'; as três se combinam com &.",
    ],
    explanation: "clientes = orders['client'].isin(['Botica do Corvo', 'Ordem da Névoa'])\ntrimestre = orders['ordered_on'].between('2026-04-01', '2026-06-30')\nentregue = orders['status'] == 'entregue'\nresultado = orders[clientes & trimestre & entregue][['order_id', 'client', 'ordered_on', 'amount']]\n\nCada máscara cuida de uma regra, e o & exige todas. between inclui 2026-04-01 e 2026-06-30.",
    commonErrors: [
      { solution: "clientes = orders['client'].isin(['Botica do Corvo', 'Ordem da Névoa'])\ntrimestre = orders['ordered_on'].between('2026-04-01', '2026-06-30')\nresultado = orders[clientes & trimestre][['order_id', 'client', 'ordered_on', 'amount']]", message: "Faltou o filtro de status: vieram pedidos não entregues. Acrescente a condição status == entregue." },
    ],
  },
  "py-filters-m4-e3": {
    skills: ["py.str-filter", "py.isin-between"],
    hints: [
      "O nome do cliente em orders deve conter uma de duas palavras, e o amount fica numa faixa.",
      "Na regex, a barra vertical é OU; between(100, 300) inclui as pontas.",
      "Use orders['client'].str.contains('Alquimista|Laboratório') & orders['amount'].between(100, 300).",
    ],
    explanation: "bancada = orders['client'].str.contains('Alquimista|Laboratório')\nresultado = orders[bancada & orders['amount'].between(100, 300)][['order_id', 'client', 'amount']]\n\nUm único contains com a regex aceita as duas palavras, e between filtra a faixa de amount inclusiva.",
    commonErrors: [
      { solution: "bancada = orders['client'].str.contains('Alquimista')\nresultado = orders[bancada & orders['amount'].between(100, 300)][['order_id', 'client', 'amount']]", message: "Faltaram os clientes com \"Laboratório\" no nome. Use a regex com as duas palavras separadas pela barra vertical." },
    ],
  },
  "py-filters-m4-e4": {
    skills: ["py.isin-between", "py.mask"],
    hints: [
      "A categoria está em species; em harvests você filtra pelos species_id que são fungos.",
      "Filtre species pela categoria, pegue a coluna species_id e use em isin; a média vem de todas as colheitas.",
      "Combine harvests['species_id'].isin(fungos), zone != 'Pântano Antigo' e value > media com &.",
    ],
    explanation: "fungos = species[species['category'] == 'Fungo']['species_id']\nmedia = harvests['value'].mean()\nf = harvests['species_id'].isin(fungos) & (harvests['zone'] != 'Pântano Antigo') & (harvests['value'] > media)\nresultado = harvests[f][['harvest_id', 'species_id', 'zone', 'value']]\n\nOs ids dos fungos viram uma lista para o isin, e a média geral é o limite de valor. A terceira máscara exclui o pântano.",
    commonErrors: [
      { solution: "fungos = species[species['category'] == 'Fungo']['species_id']\nmedia = harvests['value'].mean()\nf = harvests['species_id'].isin(fungos) & (harvests['value'] > media)\nresultado = harvests[f][['harvest_id', 'species_id', 'zone', 'value']]", message: "Faltou excluir a zona Pântano Antigo. Acrescente a condição zone diferente dela." },
    ],
  },
  "py-filters-m4-e5": {
    skills: ["py.mask", "py.apply-map"],
    hints: [
      "A zona de origem está em collectors; harvests precisa dessa informação em cada linha.",
      "map com o dicionário {collector_id: home_zone} cria a coluna casa; depois compare duas colunas.",
      "A máscara é (harvests['zone'] != harvests['casa']) & (harvests['value'] > 1000).",
    ],
    explanation: "casa = dict(zip(collectors['collector_id'], collectors['home_zone']))\nharvests['casa'] = harvests['collector_id'].map(casa)\nf = (harvests['zone'] != harvests['casa']) & (harvests['value'] > 1000)\nresultado = harvests[f][['harvest_id', 'collector_id', 'zone', 'value']]\n\nO map traz a zona de origem para cada colheita, e comparar coluna com coluna marca as colheitas feitas fora de casa.",
    commonErrors: [
      { solution: "casa = dict(zip(collectors['collector_id'], collectors['home_zone']))\nharvests['casa'] = harvests['collector_id'].map(casa)\nf = harvests['value'] > 1000\nresultado = harvests[f][['harvest_id', 'collector_id', 'zone', 'value']]", message: "Você criou a coluna casa mas não a usou: vieram colheitas feitas na zona de origem. Compare zone com casa." },
    ],
  },
  "py-filters-m5-e1": {
    skills: ["py.nulls", "py.mask"],
    hints: [
      "Os clientes sem cidade passam no filtro city != \"Myrr\", mas não deveriam.",
      "notna() marca os valores preenchidos; combine com a comparação usando &.",
      "Use customers['city'].notna() & (customers['city'] != 'Myrr').",
    ],
    explanation: "f = customers['city'].notna() & (customers['city'] != 'Myrr')\nresultado = customers[f][['customer_id', 'name', 'city']]\n\nNaN != \"Myrr\" é True, então os nulos passam. Exigir notna() junto tira os clientes sem cidade.",
    commonErrors: [
      { solution: "resultado = customers[customers['city'] != 'Myrr'][['customer_id', 'name', 'city']]", message: "Esse é o filtro original: NaN é diferente de Myrr, então os clientes sem cidade entram. Exija também notna()." },
    ],
  },
  "py-filters-m5-e2": {
    skills: ["py.nulls", "py.datetime", "py.mask"],
    hints: [
      "Os pedidos sem delivered_on viram True quando você nega uma comparação.",
      "Uma comparação direta com NaT dá False; por isso é melhor escrever a condição positiva em vez de negar.",
      "Troque ~(delivered_on <= '2026-05-31') por orders['delivered_on'] > '2026-05-31'.",
    ],
    explanation: "resultado = orders[orders['delivered_on'] > '2026-05-31'][['order_id', 'delivered_on']]\n\nNaT comparado com qualquer data dá False. Com > direto os nulos ficam fora; com ~(<=) eles viram True e entram.",
    commonErrors: [
      { solution: "resultado = orders[~(orders['delivered_on'] <= '2026-05-31')][['order_id', 'delivered_on']]", message: "Esse é o filtro do aprendiz: a negação transforma o False dos NaT em True. Escreva a condição positiva com >." },
    ],
  },
  "py-filters-m5-e3": {
    skills: ["py.isin-between", "py.datetime"],
    hints: [
      "As colheitas de 1º e de 31 de março estão sumindo do relatório.",
      "between(inicio, fim) inclui as duas pontas; > e < excluem.",
      "Use harvests['harvest_date'].between('2026-03-01', '2026-03-31').",
    ],
    explanation: "f = harvests['harvest_date'].between('2026-03-01', '2026-03-31')\nresultado = harvests[f][['harvest_id', 'harvest_date']]\n\nbetween é inclusivo nas duas pontas, então o primeiro e o último dia do mês voltam ao relatório.",
    commonErrors: [
      { solution: "f = (harvests['harvest_date'] > '2026-03-01') & (harvests['harvest_date'] < '2026-03-31')\nresultado = harvests[f][['harvest_id', 'harvest_date']]", message: "Esse é o filtro original: > e < deixam de fora os dias 1 e 31. Use between ou >= e <=." },
    ],
  },
  "py-filters-m5-e4": {
    skills: ["py.type-convert", "py.isin-between"],
    hints: [
      "A coluna species_id é número, mas a lista escolhidas tem textos como \"3\".",
      "Para o isin encontrar, a lista precisa ter o mesmo tipo da coluna: converta cada item com int.",
      "Crie ids = [int(x) for x in escolhidas] e use isin(ids).",
    ],
    explanation: "escolhidas = ['3', '8', '11']\nids = [int(x) for x in escolhidas]\nresultado = harvests[harvests['species_id'].isin(ids)][['harvest_id', 'species_id', 'kg']]\n\nPara o isin, o texto \"3\" e o número 3 são valores diferentes. Convertendo a lista para inteiros, os tipos batem.",
    commonErrors: [
      { solution: "escolhidas = ['3', '8', '11']\nresultado = harvests[harvests['species_id'].isin(escolhidas)][['harvest_id', 'species_id', 'kg']]", message: "Esse é o código original: isin com textos não encontra números. Converta a lista para int antes." },
    ],
  },
  "py-filters-m5-e5": {
    skills: ["py.str-filter", "py.text-clean"],
    hints: [
      "A coluna zone de field_log tem a mesma zona escrita de vários jeitos.",
      "str.contains com case=False procura um pedaço do texto em qualquer posição, sem diferenciar maiúsculas de minúsculas.",
      "Use field_log['zone'].str.contains('norte', case=False) como máscara.",
    ],
    explanation: "resultado = field_log[field_log['zone'].str.contains('norte', case=False)][['log_id', 'zone']]\n\nProcurar o pedaço \"norte\" sem diferenciar maiúsculas pega todas as variações, inclusive \"B. Norte\" e as com espaços.",
    commonErrors: [
      { solution: "resultado = field_log[field_log['zone'] == 'Bosque Norte'][['log_id', 'zone']]", message: "Esse é o filtro original: a igualdade exata só pega uma grafia. Use str.contains com case=False." },
      { solution: "resultado = field_log[field_log['zone'].str.contains('Norte')][['log_id', 'zone']]", message: "Sem case=False, as grafias em maiúsculas como \"BOSQUE NORTE\" ficam de fora." },
    ],
  },
} satisfies AidMap
