import type { AidMap } from '../types.ts'

export default {
  "py-groupby-m1-e1": {
    skills: ["py.groupby"],
    hints: [
      "Cada linha de sales é uma venda, e o Conselho quer um número por loja. A coluna que define a loja é store_id.",
      "groupby separa as linhas em grupos pela chave e uma agregação como sum() resume cada grupo num valor só.",
      "Agrupe por 'store_id', selecione a coluna ['total'] e aplique a soma. Depois renomeie a coluna do valor para faturamento.",
    ],
    explanation: "resultado = sales.groupby('store_id', as_index=False)['total'].sum()\nresultado.columns = ['store_id', 'faturamento']\n\nO groupby junta as vendas de cada loja e o sum() soma o total dentro de cada grupo. Com as_index=False, store_id volta como coluna comum, pronta para ser renomeada.",
    commonErrors: [
      { solution: "resultado = sales.groupby('store_id', as_index=False)['total'].count()", message: "count() conta quantas vendas cada loja tem, não quanto elas somam. Faturamento é a soma da coluna total." },
    ],
  },
  "py-groupby-m1-e2": {
    skills: ["py.groupby"],
    hints: [
      "O pedido é quantas colheitas há em cada zona, ou seja, quantas linhas de harvests caem em cada valor de zone.",
      "Para contar linhas por grupo, size() é o caminho direto: ele devolve o tamanho de cada grupo, sem depender de uma coluna.",
      "harvests.groupby('zone').size() devolve uma Series. Use reset_index(name='qtd') para virar DataFrame com a coluna qtd.",
    ],
    explanation: "resultado = harvests.groupby('zone').size().reset_index(name='qtd')\n\nsize() conta as linhas de cada grupo, inclusive as que têm nulos em alguma coluna. O reset_index(name=...) transforma o índice zone em coluna e dá nome à contagem.",
    commonErrors: [
      { solution: "resultado = harvests.groupby('zone')['kg'].sum().reset_index(name='qtd')", message: "Isso soma os quilos de cada zona. O pedido é a quantidade de colheitas, ou seja, contar linhas com size()." },
    ],
  },
  "py-groupby-m1-e3": {
    skills: ["py.groupby"],
    hints: [
      "O preço está em products, na coluna unit_price, e o grupo é a category de cada produto.",
      "Aqui a agregação é a média, mean(). Depois do groupby, rename troca o nome da coluna e round(2) arredonda.",
      "Encadeie: groupby('category', as_index=False)['unit_price'].mean(), depois .rename(columns={'unit_price': 'preco_medio'}) e .round(2).",
    ],
    explanation: "resultado = products.groupby('category', as_index=False)['unit_price'].mean().rename(columns={'unit_price': 'preco_medio'}).round(2)\n\nmean() calcula a média de unit_price dentro de cada categoria. O rename ajusta o nome pedido e o round(2) deixa duas casas, sem mexer na coluna de texto category.",
    commonErrors: [
      { solution: "resultado = products.groupby('category', as_index=False)['unit_price'].sum().rename(columns={'unit_price': 'preco_medio'}).round(2)", message: "sum() soma os preços da categoria inteira. Preço médio é a média, então a agregação certa é mean()." },
    ],
  },
  "py-groupby-m1-e4": {
    skills: ["py.groupby"],
    hints: [
      "O grupo é a espécie (species_id) e a medida é o peso, a coluna kg de harvests.",
      "A maior colheita de cada grupo é o máximo: a agregação max() devolve o maior valor da coluna dentro do grupo.",
      "Use groupby('species_id', as_index=False)['kg'].max() e renomeie kg para kg_max com rename(columns={...}).",
    ],
    explanation: "resultado = harvests.groupby('species_id', as_index=False)['kg'].max().rename(columns={'kg': 'kg_max'})\n\nmax() pega o maior kg de cada espécie. O rename só troca o nome da coluna para kg_max.",
    commonErrors: [
      { solution: "resultado = harvests.groupby('species_id', as_index=False)['kg'].sum().rename(columns={'kg': 'kg_max'})", message: "sum() soma todas as colheitas da espécie. O pedido é o peso da MAIOR colheita, que vem de max()." },
    ],
  },
  "py-groupby-m1-e5": {
    skills: ["py.groupby", "py.datetime"],
    hints: [
      "A data da venda está em sale_date, mas o agrupamento é pelo mês, não pelo dia. Primeiro você precisa da coluna mes.",
      "O acessor .dt extrai partes de uma data: .dt.month devolve o número do mês. Depois é um groupby comum pela nova coluna.",
      "Crie sales['mes'] = sales['sale_date'].dt.month, agrupe por 'mes' somando total e finalize com rename para faturamento e round(2).",
    ],
    explanation: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.groupby('mes', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)\n\nO .dt.month reduz cada data ao número do mês, e assim todas as vendas do mesmo mês caem no mesmo grupo. Agrupar direto por sale_date daria um grupo por dia.",
    commonErrors: [
      { solution: "resultado = sales.groupby('sale_date', as_index=False)['total'].sum().round(2)", message: "Agrupar por sale_date cria um grupo por dia. Extraia o mês com .dt.month numa coluna nova e agrupe por ela." },
    ],
  },
  "py-groupby-m2-e1": {
    skills: ["py.named-agg", "py.groupby"],
    hints: [
      "São duas medidas por produto: uma sobre quantity e outra sobre total. Ambas saem do mesmo groupby por product_id.",
      "Com named aggregation, agg recebe nome_da_saida=(coluna, função). Cada argumento vira uma coluna do resultado, na ordem escrita.",
      "No agg, escreva unidades=('quantity', 'sum') e ticket_medio=('total', ...) com a função de média.",
    ],
    explanation: "resultado = sales.groupby('product_id').agg(unidades=('quantity', 'sum'), ticket_medio=('total', 'mean'))\n\nNamed aggregation cria várias colunas de uma vez, já com o nome final e na ordem dos argumentos. Unidades é soma de quantity, ticket médio é a média de total por venda.",
    commonErrors: [
      { solution: "resultado = sales.groupby('product_id').agg(unidades=('quantity', 'sum'), ticket_medio=('total', 'sum'))", message: "ticket_medio com 'sum' vira o faturamento do produto. Ticket médio é a média de total por venda, ou seja, 'mean'." },
    ],
  },
  "py-groupby-m2-e2": {
    skills: ["py.named-agg", "py.groupby"],
    hints: [
      "As três medidas são por species_id: duas somas (kg e value) e uma contagem de linhas.",
      "Em named aggregation cada saída é uma tupla (coluna, função). Para contar linhas, use 'count' numa coluna que nunca é nula.",
      "kg_total=('kg', 'sum'), valor_total=('value', 'sum') e colheitas=('harvest_id', ...) com a função de contagem.",
    ],
    explanation: "resultado = harvests.groupby('species_id').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'), colheitas=('harvest_id', 'count'))\n\nCada tupla do agg diz qual coluna resumir e como. Contar harvest_id com 'count' dá o número de colheitas, porque o id nunca é nulo.",
    commonErrors: [
      { solution: "resultado = harvests.groupby('species_id').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'), colheitas=('harvest_id', 'sum'))", message: "colheitas=('harvest_id', 'sum') soma os números dos ids, o que não significa nada. Para quantidade de linhas, use 'count'." },
    ],
  },
  "py-groupby-m2-e3": {
    skills: ["py.named-agg", "py.groupby"],
    hints: [
      "As três medidas são por store_id: quantas vendas, quanto somam e qual foi a maior venda, todas olhando para sales.",
      "Named aggregation aceita a mesma coluna em várias saídas: total pode aparecer com 'sum' e também com 'max'.",
      "vendas=('sale_id', 'count'), faturamento=('total', 'sum') e maior_venda=('total', ...). Arredonde no fim com round(2).",
    ],
    explanation: "resultado = sales.groupby('store_id').agg(vendas=('sale_id', 'count'), faturamento=('total', 'sum'), maior_venda=('total', 'max')).round(2)\n\nA mesma coluna total alimenta duas métricas com funções diferentes. Contar sale_id dá o número de vendas de cada loja.",
    commonErrors: [
      { solution: "resultado = sales.groupby('store_id').agg(vendas=('sale_id', 'count'), faturamento=('total', 'sum'), maior_venda=('quantity', 'max')).round(2)", message: "maior_venda usou quantity, que é o número de itens. A maior venda é o maior valor da coluna total." },
    ],
  },
  "py-groupby-m2-e4": {
    skills: ["py.named-agg", "py.groupby"],
    hints: [
      "Para cada zone são três medidas diferentes: uma média, um máximo e uma contagem de coletores sem repetir.",
      "Contar valores distintos é trabalho de 'nunique'. 'count' contaria todas as colheitas, inclusive do mesmo coletor.",
      "kg_medio=('kg', 'mean'), valor_max=('value', 'max') e coletores=('collector_id', ...) com a função de distintos.",
    ],
    explanation: "resultado = harvests.groupby('zone').agg(kg_medio=('kg', 'mean'), valor_max=('value', 'max'), coletores=('collector_id', 'nunique')).round(2)\n\nnunique conta cada collector_id uma vez por zona, mesmo que ele tenha colhido várias vezes ali. O round(2) no fim arredonda as colunas numéricas.",
    commonErrors: [
      { solution: "resultado = harvests.groupby('zone').agg(kg_medio=('kg', 'mean'), valor_max=('value', 'max'), coletores=('collector_id', 'count')).round(2)", message: "'count' conta as colheitas da zona, repetindo o mesmo coletor. Para coletores distintos, use 'nunique'." },
    ],
  },
  "py-groupby-m2-e5": {
    skills: ["py.filter-groups", "py.named-agg"],
    hints: [
      "Primeiro resuma por customer_id. Só depois, com o resumo pronto, aplique o corte de 9 compras.",
      "Filtrar grupos pelo resultado da agregação é como o HAVING do SQL: uma máscara booleana sobre a tabela resumida.",
      "Depois do agg, use resumo[resumo['compras'] >= 9]. Atenção ao 'ou mais': o 9 também entra.",
    ],
    explanation: "resumo = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), gasto_total=('total', 'sum'), ticket_medio=('total', 'mean')).round(2)\nresultado = resumo[resumo['compras'] >= 9]\n\nO filtro vem depois do groupby porque compras só existe no resumo. O operador >= inclui os clientes com exatamente 9 compras.",
    commonErrors: [
      { solution: "resumo = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), gasto_total=('total', 'sum'), ticket_medio=('total', 'mean')).round(2)\nresultado = resumo[resumo['compras'] > 9]", message: "Com > 9 os clientes com exatamente 9 compras ficam de fora. '9 compras ou mais' pede >=." },
    ],
  },
  "py-groupby-m3-e1": {
    skills: ["py.groupby"],
    hints: [
      "O grupo agora é a combinação de duas colunas: o coletor e a zona onde ele colheu.",
      "groupby aceita uma lista de colunas. Cada combinação existente vira um grupo, com uma linha no resultado.",
      "Use groupby(['collector_id', 'zone'], as_index=False)['value'].sum() e depois renomeie a coluna value para valor.",
    ],
    explanation: "resultado = harvests.groupby(['collector_id', 'zone'], as_index=False)['value'].sum()\nresultado.columns = ['collector_id', 'zone', 'valor']\n\nCom duas chaves, o groupby cria um grupo por par (coletor, zona) que aparece nos dados. as_index=False devolve as duas chaves como colunas.",
    commonErrors: [
      { solution: "resultado = harvests.groupby('collector_id', as_index=False)['value'].sum()", message: "Agrupando só por collector_id você soma todas as zonas juntas. Passe uma lista com collector_id e zone para o groupby." },
    ],
  },
  "py-groupby-m3-e2": {
    skills: ["py.transform", "py.share-of-total"],
    hints: [
      "O resultado precisa de uma linha por colheita, mas o denominador é o total do coletor dela.",
      "transform('sum') calcula a soma do grupo e a repete em cada linha, mantendo o mesmo tamanho de harvests.",
      "total = harvests.groupby('collector_id')['value'].transform('sum') e então 100 * harvests['value'] / total.",
    ],
    explanation: "total = harvests.groupby('collector_id')['value'].transform('sum')\nharvests['pct_do_coletor'] = 100 * harvests['value'] / total\nresultado = harvests[['harvest_id', 'pct_do_coletor']]\n\nDiferente de sum(), que devolve uma linha por grupo, transform devolve uma Series alinhada com harvests. Assim cada colheita é dividida pelo total do seu próprio coletor.",
    commonErrors: [
      { solution: "harvests['pct_do_coletor'] = 100 * harvests['value'] / harvests['value'].sum()\nresultado = harvests[['harvest_id', 'pct_do_coletor']]", message: "Isso divide pelo total da floresta inteira. O denominador é o total do mesmo coletor: groupby por collector_id com transform." },
    ],
  },
  "py-groupby-m3-e3": {
    skills: ["py.groupby"],
    hints: [
      "O grupo é o par loja e vendedor, as colunas store_id e seller_id de sales.",
      "Passe uma lista de chaves ao groupby e some a coluna total. Cada par existente vira uma linha.",
      "groupby(['store_id', 'seller_id'], as_index=False)['total'].sum(), depois rename para faturamento e round(2).",
    ],
    explanation: "resultado = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)\n\nAs duas chaves formam o grupo, e a soma de total é calculada para cada par existente. rename e round só ajustam nome e casas decimais.",
    commonErrors: [
      { solution: "resultado = sales.groupby('store_id', as_index=False)['total'].sum().round(2)", message: "Agrupar só por store_id mistura todos os vendedores da loja. A chave precisa ter store_id e seller_id." },
    ],
  },
  "py-groupby-m3-e4": {
    skills: ["py.transform"],
    hints: [
      "Cada colheita é comparada com a média da SUA zona, não com a média geral de harvests.",
      "transform('mean') calcula a média de kg por zone e a repete em todas as linhas daquela zona.",
      "media_zona = harvests.groupby('zone')['kg'].transform('mean') e o desvio é harvests['kg'] - media_zona, com round(2).",
    ],
    explanation: "media_zona = harvests.groupby('zone')['kg'].transform('mean')\nharvests['desvio'] = (harvests['kg'] - media_zona).round(2)\nresultado = harvests[['harvest_id', 'desvio']]\n\nO transform mantém uma linha por colheita, cada uma com a média da própria zona ao lado. Subtrair a média geral ignoraria a diferença entre as zonas.",
    commonErrors: [
      { solution: "harvests['desvio'] = (harvests['kg'] - harvests['kg'].mean()).round(2)\nresultado = harvests[['harvest_id', 'desvio']]", message: "Você subtraiu a média de todas as colheitas. O pedido é a média da zona de cada colheita, que vem de groupby com transform." },
    ],
  },
  "py-groupby-m3-e5": {
    skills: ["py.transform", "py.share-of-total", "py.groupby"],
    hints: [
      "Há dois níveis: primeiro o faturamento de cada par loja e vendedor, depois o total de cada loja sobre essa tabela resumida.",
      "Com a tabela t pronta, um groupby por store_id com transform('sum') coloca o total da loja em cada linha de vendedor.",
      "total_loja = t.groupby('store_id')['total'].transform('sum') e pct_loja = (100 * t['total'] / total_loja).round(2).",
    ],
    explanation: "t = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum()\ntotal_loja = t.groupby('store_id')['total'].transform('sum')\nt['pct_loja'] = (100 * t['total'] / total_loja).round(2)\nresultado = t[['store_id', 'seller_id', 'pct_loja']]\n\nO primeiro groupby resume as vendas por vendedor. O transform sobre t devolve o total da loja alinhado a cada vendedor, então a divisão dá a participação dentro da loja.",
    commonErrors: [
      { solution: "t = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum()\nt['pct_loja'] = (100 * t['total'] / t['total'].sum()).round(2)\nresultado = t[['store_id', 'seller_id', 'pct_loja']]", message: "Dividir por t['total'].sum() dá a participação no reino inteiro. O denominador é o total da loja, com groupby por store_id e transform." },
    ],
  },
  "py-groupby-m4-e1": {
    skills: ["py.named-agg", "py.mask"],
    hints: [
      "Nem todo pedido conta: só os de orders com status igual a \"entregue\". Filtre antes de agrupar.",
      "Uma máscara booleana separa as linhas entregues. Depois, named aggregation monta as três medidas por client.",
      "Sobre entregues: pedidos=('order_id', 'count'), valor=('amount', 'sum') e ticket_medio=('amount', 'mean'), com round(2).",
    ],
    explanation: "entregues = orders[orders['status'] == 'entregue']\nresultado = entregues.groupby('client').agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ticket_medio=('amount', 'mean')).round(2)\n\nO filtro vem antes do groupby para que pedidos não entregues não entrem em nenhuma das três medidas. As três saem de um único agg.",
    commonErrors: [
      { solution: "resultado = orders.groupby('client').agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ticket_medio=('amount', 'mean')).round(2)", message: "Faltou filtrar status == \"entregue\". Sem a máscara, pedidos cancelados ou em trânsito entram nas contas." },
    ],
  },
  "py-groupby-m4-e2": {
    skills: ["py.filter-groups", "py.named-agg"],
    hints: [
      "Para cada collector_id são três medidas, e duas delas pedem valores distintos: espécies e zonas diferentes.",
      "'nunique' conta valores distintos dentro do grupo. Depois de resumir, filtre os coletores cujo número de zonas é 4.",
      "zonas=('zone', 'nunique') e especies=('species_id', 'nunique'); por fim, resumo[resumo['zonas'] == 4].",
    ],
    explanation: "resumo = harvests.groupby('collector_id').agg(colheitas=('harvest_id', 'count'), especies=('species_id', 'nunique'), zonas=('zone', 'nunique'))\nresultado = resumo[resumo['zonas'] == 4]\n\nnunique conta cada zona uma vez só, por isso zonas == 4 significa ter passado pelas quatro. Com 'count', o número seria de colheitas, não de zonas.",
    commonErrors: [
      { solution: "resumo = harvests.groupby('collector_id').agg(colheitas=('harvest_id', 'count'), especies=('species_id', 'count'), zonas=('zone', 'count'))\nresultado = resumo[resumo['zonas'] == 4]", message: "'count' conta colheitas, repetindo a mesma zona e a mesma espécie. Para quantas zonas e espécies diferentes, use 'nunique'." },
    ],
  },
  "py-groupby-m4-e3": {
    skills: ["py.business-metric", "py.apply-map", "py.named-agg"],
    hints: [
      "A categoria está em species, não em harvests. Primeiro leve a category para cada colheita, depois agrupe.",
      "Um dicionário {species_id: category} com .map cria a coluna. Preço por kg ponderado é soma de valor dividida por soma de peso.",
      "Agrupe por categoria com kg_total=('kg', 'sum') e valor_total=('value', 'sum'); depois g['valor_por_kg'] = g['valor_total'] / g['kg_total'].",
    ],
    explanation: "categoria = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(categoria)\ng = harvests.groupby('categoria').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))\ng['valor_por_kg'] = g['valor_total'] / g['kg_total']\nresultado = g.round(2)\n\nDividir os totais faz cada quilo pesar igual: colheitas grandes contam mais. A média dos preços de cada colheita daria o mesmo peso a 0,5 kg e a 12 kg. O groupby descarta sozinho as colheitas cujo .map deu nulo.",
    commonErrors: [
      { solution: "categoria = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(categoria)\nharvests['preco'] = harvests['value'] / harvests['kg']\nresultado = harvests.groupby('categoria').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'), valor_por_kg=('preco', 'mean')).round(2)", message: "Essa é a média dos preços por colheita, sem ponderar pelo peso. O pedido é valor_total / kg_total, calculado depois do agrupamento." },
    ],
  },
  "py-groupby-m4-e4": {
    skills: ["py.transform", "py.mask", "py.groupby"],
    hints: [
      "A comparação é com a média de value da própria zona, então cada linha precisa conhecer a média da sua zone.",
      "transform('mean') coloca a média da zona em cada colheita. Com ela, uma máscara separa quem está acima.",
      "Crie harvests['media_zona'] com transform, filtre harvests[harvests['value'] > harvests['media_zona']] e conte por zone com size().",
    ],
    explanation: "harvests['media_zona'] = harvests.groupby('zone')['value'].transform('mean')\nacima = harvests[harvests['value'] > harvests['media_zona']]\nresultado = acima.groupby('zone').size().reset_index(name='acima_da_media')\n\nCom transform, a média da zona fica lado a lado com cada value, e o filtro compara linha a linha. Usar a média geral misturaria zonas ricas e pobres.",
    commonErrors: [
      { solution: "acima = harvests[harvests['value'] > harvests['value'].mean()]\nresultado = acima.groupby('zone').size().reset_index(name='acima_da_media')", message: "Você comparou com a média de toda a floresta. O pedido é a média da PRÓPRIA zona: groupby por zone com transform." },
    ],
  },
  "py-groupby-m4-e5": {
    skills: ["py.transform", "py.apply-map", "py.filter-groups"],
    hints: [
      "São três etapas: total por coletor, a guilda de cada coletor e a média desses totais dentro da guilda.",
      "Um dicionário {collector_id: guild} com .map traz a guilda. Depois, transform sobre a tabela de totais coloca a média da guilda em cada linha.",
      "t['guild'] = t['collector_id'].map(guilda), t['media_guilda'] = t.groupby('guild')['valor'].transform('mean') e filtre valor > media_guilda.",
    ],
    explanation: "t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nguilda = dict(zip(collectors['collector_id'], collectors['guild']))\nt['guild'] = t['collector_id'].map(guilda)\nt['media_guilda'] = t.groupby('guild')['valor'].transform('mean')\nresultado = t[t['valor'] > t['media_guilda']][['collector_id', 'guild', 'valor']].round(2)\n\nA média é calculada sobre os totais por coletor, não sobre colheitas, porque o transform roda na tabela t. Comparar com a média geral ignoraria que cada guilda tem um patamar diferente.",
    commonErrors: [
      { solution: "t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nguilda = dict(zip(collectors['collector_id'], collectors['guild']))\nt['guild'] = t['collector_id'].map(guilda)\nharvests['guild'] = harvests['collector_id'].map(guilda)\nt['media_guilda'] = harvests.groupby('guild')['value'].transform('mean')\nresultado = t[t['valor'] > t['media_guilda']][['collector_id', 'guild', 'valor']].round(2)", message: "Aqui a média foi calculada sobre as colheitas de harvests, e o transform devolve uma linha por colheita, que se alinha pelo índice com os coletores errados. Faça o transform sobre t, a tabela de totais." },
    ],
  },
  "py-groupby-m5-e1": {
    skills: ["py.groupby", "py.nulls"],
    hints: [
      "O problema está na coluna escolhida: delivered_on fica vazia nos pedidos que ainda não foram entregues.",
      "count() de uma coluna ignora os nulos. Para contar linhas, independentemente dos valores, use size().",
      "orders.groupby('client').size() e depois reset_index(name='pedidos').",
    ],
    explanation: "resultado = orders.groupby('client').size().reset_index(name='pedidos')\n\nsize() conta todas as linhas do grupo, enquanto count() numa coluna só conta os valores não nulos. Pedidos sem data de entrega sumiam da conta.",
    commonErrors: [
      { solution: "resultado = orders.groupby('client')['delivered_on'].count().reset_index(name='pedidos')", message: "Esse é o código do conselheiro: count() em delivered_on pula os pedidos sem entrega. Conte as linhas do grupo com size()." },
    ],
  },
  "py-groupby-m5-e2": {
    skills: ["py.business-metric", "py.groupby"],
    hints: [
      "A pergunta é sobre um número só: o ticket médio de todos os pedidos entregues juntos, sem separar por cliente.",
      "Média de médias dá o mesmo peso a cada cliente. A média direta da coluna dá o mesmo peso a cada pedido.",
      "Depois do filtro, basta entregues['amount'].mean(), arredondado com round(..., 2).",
    ],
    explanation: "entregues = orders[orders['status'] == 'entregue']\nresultado = round(entregues['amount'].mean(), 2)\n\nA média direta de amount pondera cada pedido igualmente. A média das médias por cliente supervaloriza quem fez poucos pedidos.",
    commonErrors: [
      { solution: "entregues = orders[orders['status'] == 'entregue']\nresultado = round(entregues.groupby('client')['amount'].mean().mean(), 2)", message: "Esse é o cálculo do conselheiro: média das médias por cliente. Tire a média de amount direto sobre todos os pedidos entregues." },
    ],
  },
  "py-groupby-m5-e3": {
    skills: ["py.groupby", "py.nulls", "py.apply-map"],
    hints: [
      "Alguns clientes não têm city. Quando a cidade é nula, a venda some do groupby e o total não fecha.",
      "Por padrão o groupby usa dropna=True e descarta as chaves nulas. Passe dropna=False para manter esse grupo.",
      "sales.groupby('cidade', as_index=False, dropna=False)['total'].sum(), depois rename para faturamento e round(2).",
    ],
    explanation: "cidade = dict(zip(customers['customer_id'], customers['city']))\nsales['cidade'] = sales['customer_id'].map(cidade)\nresultado = sales.groupby('cidade', as_index=False, dropna=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)\n\nCom dropna=False o groupby cria um grupo para a chave nula, e a soma dos grupos volta a bater com o total de sales.",
    commonErrors: [
      { solution: "cidade = dict(zip(customers['customer_id'], customers['city']))\nsales['cidade'] = sales['customer_id'].map(cidade)\nresultado = sales.groupby('cidade', as_index=False)['total'].sum().round(2)", message: "Sem dropna=False, o groupby descarta as vendas de clientes sem cidade. Inclua esse grupo para o total fechar." },
    ],
  },
  "py-groupby-m5-e4": {
    skills: ["py.groupby", "py.nulls"],
    hints: [
      "O primeiro pedido de cada cliente precisa ser uma linha real de orders, com order_id e shipped_on do mesmo pedido.",
      "first() pula nulos coluna a coluna. head(1) depois do groupby devolve a primeira linha inteira de cada grupo.",
      "orders.groupby('client').head(1) e selecione as colunas ['client', 'order_id', 'shipped_on'].",
    ],
    explanation: "resultado = orders.groupby('client').head(1)[['client', 'order_id', 'shipped_on']]\n\nhead(1) mantém linhas originais, então os três campos vêm do mesmo pedido. first() podia pegar o shipped_on de um pedido posterior quando o primeiro não tinha envio.",
    commonErrors: [
      { solution: "resultado = orders.groupby('client').first()[['order_id', 'shipped_on']]", message: "first() pega o primeiro valor não nulo de cada coluna em separado e mistura pedidos. Use head(1) para pegar a linha inteira." },
    ],
  },
  "py-groupby-m5-e5": {
    skills: ["py.transform", "py.debug"],
    hints: [
      "groupby(...).median() devolve uma linha por coletor, indexada por collector_id, e não uma por colheita.",
      "Ao atribuir essa Series a harvests, o pandas alinha pelo índice. transform('median') devolve o resultado já alinhado às linhas.",
      "Troque .median() por .transform('median') na criação de harvests['mediana'] e mantenha o resto do cálculo.",
    ],
    explanation: "harvests['mediana'] = harvests.groupby('collector_id')['kg'].transform('median')\nharvests['diferenca'] = (harvests['kg'] - harvests['mediana']).round(2)\nresultado = harvests[['harvest_id', 'diferenca']]\n\ntransform devolve uma Series do mesmo tamanho e índice de harvests, com a mediana do coletor em cada linha. A versão com median() casava o índice do coletor com o índice da colheita.",
    commonErrors: [
      { solution: "harvests['mediana'] = harvests.groupby('collector_id')['kg'].median()\nharvests['diferenca'] = (harvests['kg'] - harvests['mediana']).round(2)\nresultado = harvests[['harvest_id', 'diferenca']]", message: "median() devolve uma linha por coletor e o pandas alinha pelo índice com as colheitas erradas. Use transform para repetir a mediana em cada linha." },
    ],
  },
} satisfies AidMap
