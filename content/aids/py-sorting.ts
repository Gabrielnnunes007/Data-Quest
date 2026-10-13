import type { AidMap } from '../types.ts'

export default {
  "py-sorting-m1-e1": {
    skills: ["py.sort"],
    hints: [
      "A ordem depende só da coluna unit_price de products.",
      "sort_values ordena de forma crescente por padrão; o parâmetro ascending muda a direção.",
      "Use products.sort_values('unit_price', ascending=False) antes de selecionar as colunas.",
    ],
    explanation: "resultado = products.sort_values('unit_price', ascending=False)[['name', 'unit_price']]\n\nascending=False inverte a ordem padrão, colocando o mais caro primeiro. A seleção de colunas depois mantém a ordem das linhas.",
    commonErrors: [
      { solution: "resultado = products.sort_values('unit_price')[['name', 'unit_price']]", message: "sort_values é crescente por padrão, então o mais barato veio primeiro. Use ascending=False." },
    ],
  },
  "py-sorting-m1-e2": {
    skills: ["py.sort"],
    hints: [
      "São dois critérios de ordem em sellers: primeiro a loja, depois a data de contratação.",
      "sort_values aceita uma lista de colunas e uma lista de direções em ascending, uma para cada coluna.",
      "Use sort_values(['store_id', 'hired_on'], ascending=[True, ...]); o mais recente primeiro é decrescente.",
    ],
    explanation: "resultado = sellers.sort_values(['store_id', 'hired_on'], ascending=[True, False])[['seller_id', 'store_id', 'hired_on']]\n\nA primeira coluna da lista define a ordem principal e a segunda desempata. Cada coluna tem sua própria direção em ascending.",
    commonErrors: [
      { solution: "resultado = sellers.sort_values(['store_id', 'hired_on'])[['seller_id', 'store_id', 'hired_on']]", message: "Dentro de cada loja a ordem saiu do mais antigo para o mais recente. Dê ascending=False só para hired_on." },
    ],
  },
  "py-sorting-m1-e3": {
    skills: ["py.sort", "py.datetime"],
    hints: [
      "A ordem vem da data de entrada dos clientes, joined_on.",
      "Datas também se ordenam com sort_values; mais recente primeiro é ordem decrescente.",
      "Use customers.sort_values('joined_on', ascending=False).",
    ],
    explanation: "resultado = customers.sort_values('joined_on', ascending=False)[['customer_id', 'name', 'joined_on']]\n\nDatas são comparáveis como números: a mais recente é a maior. ascending=False põe a maior no topo.",
    commonErrors: [
      { solution: "resultado = customers.sort_values('joined_on')[['customer_id', 'name', 'joined_on']]", message: "Em ordem crescente o cliente mais antigo vem primeiro. O pedido é do mais recente para o mais antigo." },
    ],
  },
  "py-sorting-m1-e4": {
    skills: ["py.sort"],
    hints: [
      "Dois critérios em products: a categoria na ordem alfabética e o preço dentro dela.",
      "Passe duas colunas para sort_values e duas direções diferentes em ascending.",
      "Use sort_values(['category', 'unit_price'], ascending=[True, False]).",
    ],
    explanation: "resultado = products.sort_values(['category', 'unit_price'], ascending=[True, False])[['category', 'name', 'unit_price']]\n\ncategory crescente organiza as categorias de A a Z, e unit_price decrescente coloca o mais caro primeiro dentro de cada uma.",
    commonErrors: [
      { solution: "resultado = products.sort_values(['category', 'unit_price'], ascending=False)[['category', 'name', 'unit_price']]", message: "Com ascending=False único, as categorias também ficaram de Z a A. Use uma lista com uma direção para cada coluna." },
    ],
  },
  "py-sorting-m1-e5": {
    skills: ["py.sort", "py.top-n"],
    hints: [
      "Ordene harvests por dois critérios e só depois pegue o começo da lista.",
      "sort_values com lista de colunas e de direções, seguido de head(10) para as 10 primeiras linhas.",
      "Use sort_values(['harvest_date', 'kg'], ascending=[True, False]) e depois .head(10).",
    ],
    explanation: "ordenado = harvests.sort_values(['harvest_date', 'kg'], ascending=[True, False])\nresultado = ordenado.head(10)[['harvest_id', 'harvest_date', 'kg']]\n\nA data crescente é o critério principal e o kg decrescente desempata colheitas do mesmo dia. head(10) corta depois de ordenar.",
    commonErrors: [
      { solution: "ordenado = harvests.sort_values(['harvest_date', 'kg'])\nresultado = ordenado.head(10)[['harvest_id', 'harvest_date', 'kg']]", message: "Na mesma data, o kg ficou em ordem crescente. O desempate pede kg decrescente: ascending=[True, False]." },
    ],
  },
  "py-sorting-m2-e1": {
    skills: ["py.top-n", "py.datetime"],
    hints: [
      "Primeiro restrinja sales a abril de 2026; só então escolha as maiores.",
      "nlargest(n, coluna) devolve as n linhas de maior valor já em ordem decrescente.",
      "Filtre sale_date entre 2026-04-01 (inclusive) e 2026-05-01 (exclusive) e use nlargest(3, 'total').",
    ],
    explanation: "abril = sales[(sales['sale_date'] >= '2026-04-01') & (sales['sale_date'] < '2026-05-01')]\nresultado = abril.nlargest(3, 'total')[['sale_id', 'total']]\n\nO filtro de datas limita ao mês e nlargest pega as 3 maiores já ordenadas. Sem o filtro, as maiores do ano inteiro apareceriam.",
    commonErrors: [
      { solution: "resultado = sales.nlargest(3, 'total')[['sale_id', 'total']]", message: "Faltou restringir a abril: vieram as maiores vendas de todo o período. Filtre o mês antes do nlargest." },
    ],
  },
  "py-sorting-m2-e2": {
    skills: ["py.top-n"],
    hints: [
      "Interessam as colheitas de menor kg em harvests.",
      "nsmallest(n, coluna) devolve as n menores, da menor para a maior.",
      "Use harvests.nsmallest(5, 'kg').",
    ],
    explanation: "resultado = harvests.nsmallest(5, 'kg')[['harvest_id', 'kg']]\n\nnsmallest equivale a ordenar crescente e pegar as primeiras linhas, em um passo só.",
    commonErrors: [
      { solution: "resultado = harvests.nlargest(5, 'kg')[['harvest_id', 'kg']]", message: "nlargest pega as mais pesadas. Para as mais leves use nsmallest." },
    ],
  },
  "py-sorting-m2-e3": {
    skills: ["py.top-n"],
    hints: [
      "O critério é o unit_price de products, e interessam os menores.",
      "nsmallest devolve as menores linhas já em ordem crescente.",
      "Use products.nsmallest(3, 'unit_price') e selecione name e unit_price.",
    ],
    explanation: "resultado = products.nsmallest(3, 'unit_price')[['name', 'unit_price']]\n\nnsmallest(3, ...) traz os 3 menores preços em ordem crescente, exatamente a ordem pedida.",
    commonErrors: [
      { solution: "resultado = products.nlargest(3, 'unit_price')[['name', 'unit_price']]", message: "nlargest trouxe os mais caros. Os mais baratos saem com nsmallest." },
    ],
  },
  "py-sorting-m2-e4": {
    skills: ["py.top-n", "py.mask"],
    hints: [
      "Só as colheitas de uma zona de harvests entram na disputa.",
      "Filtre a zona com uma máscara e aplique nlargest no recorte.",
      "Depois do filtro da zona, use nlargest(4, 'value').",
    ],
    explanation: "pantano = harvests[harvests['zone'] == 'Pântano Antigo']\nresultado = pantano.nlargest(4, 'value')[['harvest_id', 'value']]\n\nO filtro vem antes do nlargest, então o top 4 é calculado só dentro do Pântano Antigo.",
    commonErrors: [
      { solution: "resultado = harvests.nlargest(4, 'value')[['harvest_id', 'value']]", message: "Faltou filtrar a zona: o top 4 saiu de todas as zonas. Filtre Pântano Antigo antes." },
    ],
  },
  "py-sorting-m2-e5": {
    skills: ["py.top-n", "py.sort"],
    hints: [
      "São duas etapas em sequência: escolher as 5 maiores da loja 2 e depois mudar a ordem delas.",
      "nlargest escolhe as linhas; sort_values reordena só as escolhidas.",
      "Guarde top = loja2.nlargest(5, 'total') e depois top.sort_values('sale_date').",
    ],
    explanation: "loja2 = sales[sales['store_id'] == 2]\ntop = loja2.nlargest(5, 'total')\nresultado = top.sort_values('sale_date')[['sale_id', 'sale_date', 'total']]\n\nA ordem das operações importa: nlargest decide quais vendas entram e sort_values só reorganiza essas 5 por data.",
    commonErrors: [
      { solution: "loja2 = sales[sales['store_id'] == 2]\nresultado = loja2.sort_values('sale_date').head(5)[['sale_id', 'sale_date', 'total']]", message: "Ordenar por data e pegar head(5) traz as 5 vendas mais antigas, não as 5 maiores. Escolha com nlargest antes de reordenar." },
    ],
  },
  "py-sorting-m3-e1": {
    skills: ["py.rank", "py.groupby"],
    hints: [
      "O ranking é reiniciado em cada category de products.",
      "groupby(...)[coluna].rank() ranqueia dentro de cada grupo; ascending=False faz 1 ser o maior.",
      "Use products.groupby('category')['unit_price'].rank(ascending=False).",
    ],
    explanation: "products['posicao'] = products.groupby('category')['unit_price'].rank(ascending=False)\nresultado = products[['product_id', 'posicao']]\n\nrank depois de groupby calcula a posição dentro de cada categoria, mantendo uma linha por produto. ascending=False dá 1 ao mais caro.",
    commonErrors: [
      { solution: "products['posicao'] = products.groupby('category')['unit_price'].rank()\nresultado = products[['product_id', 'posicao']]", message: "rank é crescente por padrão, então 1 ficou com o mais barato. Use ascending=False." },
    ],
  },
  "py-sorting-m3-e2": {
    skills: ["py.rank", "py.groupby", "py.sort"],
    hints: [
      "Primeiro some value por collector_id; o ranking é sobre esses totais.",
      "Depois do groupby, rank(ascending=False) dá 1 ao maior total; sort_values ordena pela posição.",
      "Renomeie value para total, crie t['posicao'] = t['total'].rank(ascending=False).astype(int) e ordene por posicao.",
    ],
    explanation: "t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'total'})\nt['posicao'] = t['total'].rank(ascending=False).astype(int)\nresultado = t.sort_values('posicao')\n\nO groupby gera um total por coletor, o rank decrescente dá as posições e a ordenação por posição deixa o pódio na ordem pedida.",
    commonErrors: [
      { solution: "t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'total'})\nt['posicao'] = t['total'].rank().astype(int)\nresultado = t.sort_values('posicao')", message: "rank crescente dá a posição 1 ao menor total. O pódio pede 1 = maior total: ascending=False." },
    ],
  },
  "py-sorting-m3-e3": {
    skills: ["py.rank"],
    hints: [
      "O ranking é sobre todos os produtos juntos, pela coluna unit_price.",
      "rank devolve números decimais; astype(int) converte para inteiro.",
      "Use products['unit_price'].rank(ascending=False).astype(int).",
    ],
    explanation: "products['posicao'] = products['unit_price'].rank(ascending=False).astype(int)\nresultado = products[['product_id', 'name', 'posicao']]\n\nrank decrescente dá 1 ao mais caro. Como rank devolve float, o astype(int) deixa a posição como inteiro.",
    commonErrors: [
      { solution: "products['posicao'] = products['unit_price'].rank().astype(int)\nresultado = products[['product_id', 'name', 'posicao']]", message: "rank crescente dá 1 ao produto mais barato. Inverta com ascending=False." },
    ],
  },
  "py-sorting-m3-e4": {
    skills: ["py.rank", "py.mask"],
    hints: [
      "Ranqueie total de sales, maior primeiro, e depois filtre pela posição.",
      "method='min' dá a todas as empatadas a menor posição do empate, sem médias.",
      "Use sales['total'].rank(method='min', ascending=False).astype(int) e filtre sales['posicao'] <= 5.",
    ],
    explanation: "sales['posicao'] = sales['total'].rank(method='min', ascending=False).astype(int)\nresultado = sales[sales['posicao'] <= 5][['sale_id', 'total', 'posicao']]\n\nCom method='min' as vendas empatadas dividem a mesma posição, e o filtro <= 5 mantém todas que alcançam o top 5.",
    commonErrors: [
      { solution: "sales['posicao'] = sales['total'].rank(method='min').astype(int)\nresultado = sales[sales['posicao'] <= 5][['sale_id', 'total', 'posicao']]", message: "Sem ascending=False, a posição 1 é a menor venda e o filtro trouxe as menores. Ranqueie do maior para o menor." },
    ],
  },
  "py-sorting-m3-e5": {
    skills: ["py.rank", "py.groupby"],
    hints: [
      "O ranking de value recomeça para cada collector_id de harvests.",
      "groupby(collector_id)[value].rank(ascending=False) dá 1 à colheita mais valiosa de cada coletor.",
      "Filtre harvests['posicao'] == 1 e ordene o resultado por collector_id.",
    ],
    explanation: "harvests['posicao'] = harvests.groupby('collector_id')['value'].rank(ascending=False)\nmelhores = harvests[harvests['posicao'] == 1]\nresultado = melhores.sort_values('collector_id')[['collector_id', 'harvest_id', 'value']]\n\nO rank por grupo mantém todas as linhas com sua posição; filtrar a posição 1 deixa a melhor colheita de cada coletor.",
    commonErrors: [
      { solution: "harvests['posicao'] = harvests.groupby('collector_id')['value'].rank()\nmelhores = harvests[harvests['posicao'] == 1]\nresultado = melhores.sort_values('collector_id')[['collector_id', 'harvest_id', 'value']]", message: "rank crescente dá 1 à colheita MENOS valiosa. Use ascending=False." },
    ],
  },
  "py-sorting-m4-e1": {
    skills: ["py.top-n", "py.mask"],
    hints: [
      "Só os pedidos de orders com status entregue entram na disputa.",
      "Filtre com uma máscara de status e aplique nlargest no recorte.",
      "Depois do filtro, use entregues.nlargest(5, 'amount').",
    ],
    explanation: "entregues = orders[orders['status'] == 'entregue']\nresultado = entregues.nlargest(5, 'amount')[['order_id', 'client', 'amount']]\n\nFiltrar antes garante que o top 5 seja só entre os entregues; nlargest já devolve do maior para o menor.",
    commonErrors: [
      { solution: "entregues = orders[orders['status'] == 'entregue']\nresultado = entregues.sort_values('amount').tail(5)[['order_id', 'client', 'amount']]", message: "Os 5 pedidos certos estão aí, mas do menor para o maior. O quadro pede do maior para o menor: use nlargest ou ascending=False." },
    ],
  },
  "py-sorting-m4-e2": {
    skills: ["py.sort", "py.mask"],
    hints: [
      "Filtre os pedidos de um único client de orders e ordene por dois critérios.",
      "Os dois critérios (data e valor) são decrescentes: ascending recebe uma lista com duas direções.",
      "Use sort_values(['ordered_on', 'amount'], ascending=[False, False]).",
    ],
    explanation: "botica = orders[orders['client'] == 'Botica do Corvo']\nresultado = botica.sort_values(['ordered_on', 'amount'], ascending=[False, False])[['order_id', 'ordered_on', 'amount']]\n\nA data decrescente põe o pedido mais recente primeiro e o amount decrescente desempata pedidos do mesmo dia.",
    commonErrors: [
      { solution: "botica = orders[orders['client'] == 'Botica do Corvo']\nresultado = botica.sort_values(['ordered_on', 'amount'])[['order_id', 'ordered_on', 'amount']]", message: "A ordem saiu do pedido mais antigo para o mais recente. As duas colunas são decrescentes." },
    ],
  },
  "py-sorting-m4-e3": {
    skills: ["py.rank", "py.sort"],
    hints: [
      "A antiguidade vem do joined_on de collectors: quem entrou primeiro tem a data menor.",
      "rank crescente dá 1 à menor data; depois ordene o DataFrame pela nova coluna.",
      "Mantenha o rank do starter e termine com collectors.sort_values('antiguidade').",
    ],
    explanation: "collectors['antiguidade'] = collectors['joined_on'].rank().astype(int)\nresultado = collectors.sort_values('antiguidade')[['collector_id', 'name', 'antiguidade']]\n\nNa ordem crescente, a data mais antiga recebe 1. Ordenar pela antiguidade coloca a placa de cima para baixo, do veterano ao novato.",
    commonErrors: [
      { solution: "collectors['antiguidade'] = collectors['joined_on'].rank(ascending=False).astype(int)\nresultado = collectors.sort_values('antiguidade')[['collector_id', 'name', 'antiguidade']]", message: "Com ascending=False o 1 vai para quem entrou por último. Antiguidade 1 é a data mais antiga: rank crescente." },
    ],
  },
  "py-sorting-m4-e4": {
    skills: ["py.rank", "py.groupby", "py.sort"],
    hints: [
      "O ranking de value recomeça em cada zone de harvests; interessam as duas primeiras posições.",
      "rank por grupo com ascending=False, filtro posicao <= 2 e depois sort_values com duas direções.",
      "Ordene as medalhas com sort_values(['zone', 'value'], ascending=[True, False]).",
    ],
    explanation: "harvests['posicao'] = harvests.groupby('zone')['value'].rank(ascending=False)\nmedalhas = harvests[harvests['posicao'] <= 2]\nresultado = medalhas.sort_values(['zone', 'value'], ascending=[True, False])[['zone', 'harvest_id', 'value']]\n\nO rank por zona marca as duas mais valiosas de cada uma, o filtro <= 2 mantém só elas e a ordenação final segue zona A-Z e valor decrescente.",
    commonErrors: [
      { solution: "harvests['posicao'] = harvests.groupby('zone')['value'].rank()\nmedalhas = harvests[harvests['posicao'] <= 2]\nresultado = medalhas.sort_values(['zone', 'value'], ascending=[True, False])[['zone', 'harvest_id', 'value']]", message: "rank crescente deu as medalhas às colheitas menos valiosas. Use ascending=False no rank." },
    ],
  },
  "py-sorting-m4-e5": {
    skills: ["py.top-n", "py.groupby", "py.select"],
    hints: [
      "Filtre harvests a partir de abril, some por coletor e ordene do maior total para o menor.",
      "iloc corta por posição, começa em 0 e exclui o fim: o 2º lugar está na posição 1.",
      "Depois de sort_values('valor', ascending=False), use .iloc[1:4].",
    ],
    explanation: "tri = harvests[harvests['harvest_date'] >= '2026-04-01']\nt = tri.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nresultado = t.sort_values('valor', ascending=False).iloc[1:4]\n\nA posição 0 é o campeão; iloc[1:4] pega as posições 1, 2 e 3, que são o 2º, o 3º e o 4º lugares.",
    commonErrors: [
      { solution: "tri = harvests[harvests['harvest_date'] >= '2026-04-01']\nt = tri.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nresultado = t.sort_values('valor', ascending=False).iloc[2:5]", message: "iloc começa em 0: a posição 2 já é o 3º lugar. O 2º lugar está na posição 1." },
    ],
  },
  "py-sorting-m5-e1": {
    skills: ["py.sort", "py.debug"],
    hints: [
      "A linha orders.sort_values(...) do aprendiz calcula a ordem e joga o resultado fora.",
      "sort_values devolve um DataFrame novo e não altera o original; guarde o retorno numa variável.",
      "Faça ordenado = orders.sort_values('amount') e use ordenado.head(5).",
    ],
    explanation: "ordenado = orders.sort_values('amount')\nresultado = ordenado.head(5)[['order_id', 'amount']]\n\nMétodos do pandas devolvem um objeto novo. Sem atribuir o retorno, orders continua na ordem original e head(5) pega as primeiras linhas da tabela.",
    commonErrors: [
      { solution: "orders.sort_values('amount')\nresultado = orders.head(5)[['order_id', 'amount']]", message: "Esse é o código do aprendiz: o resultado do sort_values não foi guardado. Atribua o retorno a uma variável." },
    ],
  },
  "py-sorting-m5-e2": {
    skills: ["py.top-n"],
    hints: [
      "Há vendas de sales com o mesmo total na última vaga do top 5.",
      "nlargest tem o parâmetro keep, que decide o que fazer com empates na última posição.",
      "Passe keep='all' para nlargest(5, 'total').",
    ],
    explanation: "resultado = sales.nlargest(5, 'total', keep='all')[['sale_id', 'total']]\n\nCom keep='all', nlargest mantém todas as linhas empatadas no corte, então o resultado pode ter mais de 5 vendas.",
    commonErrors: [
      { solution: "resultado = sales.nlargest(5, 'total')[['sale_id', 'total']]", message: "Esse é o código original: nlargest corta os empates da última posição. Use keep='all'." },
    ],
  },
  "py-sorting-m5-e3": {
    skills: ["py.rank"],
    hints: [
      "Muitas vendas de sales têm a mesma quantity, e o rank padrão dá a média das posições empatadas.",
      "O parâmetro method do rank controla os empates; 'dense' não pula números depois de um empate.",
      "Use rank(method='dense', ascending=False).astype(int).",
    ],
    explanation: "sales['nivel'] = sales['quantity'].rank(method='dense', ascending=False).astype(int)\nresultado = sales[['sale_id', 'quantity', 'nivel']]\n\nmethod='dense' dá o mesmo nível aos empatados e o próximo valor recebe o nível seguinte, sem saltos. method='min' também empata, mas pula números.",
    commonErrors: [
      { solution: "sales['nivel'] = sales['quantity'].rank(ascending=False)\nresultado = sales[['sale_id', 'quantity', 'nivel']]", message: "Esse é o código original: o rank padrão faz a média das posições empatadas. Use um method que não gere médias nem saltos." },
      { solution: "sales['nivel'] = sales['quantity'].rank(method='min', ascending=False).astype(int)\nresultado = sales[['sale_id', 'quantity', 'nivel']]", message: "method='min' empata, mas pula números depois do empate. Para níveis sem saltos use method='dense'." },
    ],
  },
  "py-sorting-m5-e4": {
    skills: ["py.sort", "py.nulls"],
    hints: [
      "Os pedidos com shipped_on vazio precisam ir para o topo da lista de orders.",
      "sort_values tem um parâmetro que decide onde os nulos ficam: no começo ou no fim.",
      "Mantenha a lista de colunas do starter e passe na_position com o valor que manda os vazios para cima.",
    ],
    explanation: "fila = orders.sort_values(['shipped_on', 'order_id'], na_position='first')\nresultado = fila.head(12)[['order_id', 'ordered_on', 'shipped_on']]\n\nPor padrão os nulos vão para o fim. na_position='first' os coloca no topo, e order_id desempata dentro dos nulos.",
    commonErrors: [
      { solution: "fila = orders.sort_values(['shipped_on', 'order_id'])\nresultado = fila.head(12)[['order_id', 'ordered_on', 'shipped_on']]", message: "Esse é o código original: os nulos ficaram no fim. Use na_position='first'." },
    ],
  },
  "py-sorting-m5-e5": {
    skills: ["py.sort", "py.datetime"],
    hints: [
      "A coluna nome é texto, e a ordem alfabética dos meses não é a do calendário.",
      "A tabela t ainda tem a coluna numérica mes, que segue a ordem cronológica.",
      "Troque t.sort_values('nome') por t.sort_values('mes') e mantenha a seleção de nome e valor.",
    ],
    explanation: "nomes = {1: 'janeiro', 2: 'fevereiro', 3: 'março', 4: 'abril', 5: 'maio', 6: 'junho'}\nharvests['mes'] = harvests['harvest_date'].dt.month\nt = harvests.groupby('mes', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nt['nome'] = t['mes'].map(nomes)\nresultado = t.sort_values('mes')[['nome', 'valor']]\n\nTextos se ordenam letra por letra (abril antes de fevereiro). Ordenar pelo número do mês dá a ordem cronológica.",
    commonErrors: [
      { solution: "nomes = {1: 'janeiro', 2: 'fevereiro', 3: 'março', 4: 'abril', 5: 'maio', 6: 'junho'}\nharvests['mes'] = harvests['harvest_date'].dt.month\nt = harvests.groupby('mes', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nt['nome'] = t['mes'].map(nomes)\nresultado = t.sort_values('nome')[['nome', 'valor']]", message: "Esse é o código original: ordenar pelo nome segue a ordem alfabética. Ordene pelo número do mês." },
    ],
  },
} satisfies AidMap
