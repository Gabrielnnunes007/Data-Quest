import type { ContentExtra } from './apply.ts'

const K = 'kingdom'
const F = 'forest'

export const extra: ContentExtra = {
  exercises: {
    // -----------------------------------------------------------------------
    // PYTHON BASICS
    // -----------------------------------------------------------------------
    'py-basics-m1': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Crie a variável maior_kg com o maior kg de harvests e a variável menor_kg com o menor. Guarde em resultado a amplitude (maior_kg - menor_kg), arredondada a 2 casas com round. Resposta: um único número.',
        expectedColumns: ['valor'],
        starter: "maior_kg = ...\nmenor_kg = ...\nresultado = round(..., 2)",
        solution: "maior_kg = harvests['kg'].max()\nmenor_kg = harvests['kg'].min()\nresultado = round(maior_kg - menor_kg, 2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Com uma list comprehension com if, crie a lista com o nome das espécies (species) cujo price_kg é maior que 50. Guarde a lista em resultado (uma coluna, uma linha por espécie).',
        expectedColumns: ['valor'],
        starter: "resultado = [nome for nome, preco in zip(species['name'], species['price_kg']) if ...]",
        solution: "resultado = [nome for nome, preco in zip(species['name'], species['price_kg']) if preco > 50]",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Com uma única list comprehension sobre zip(harvests["zone"], harvests["kg"], harvests["value"]), crie a lista com o valor por quilo (value / kg, arredondado a 2 casas) de cada colheita da zona "Vale Sombrio". Guarde a lista em resultado.',
        expectedColumns: ['valor'],
        starter: "resultado = [... for zona, kg, valor in zip(harvests['zone'], harvests['kg'], harvests['value']) if ...]",
        solution: "resultado = [round(v / k, 2) for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']) if z == 'Vale Sombrio']",
      },
    ],
    'py-basics-m2': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Percorra a coluna category de species com um laço for e conte quantas espécies existem em cada categoria, em um dicionário {categoria: quantidade}. Guarde o dicionário em resultado.',
        expectedColumns: ['chave', 'valor'],
        starter: "contagem = {}\nfor categoria in species['category']:\n    ...\nresultado = contagem",
        solution: "contagem = {}\nfor categoria in species['category']:\n    contagem[categoria] = contagem.get(categoria, 0) + 1\nresultado = contagem",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Percorra zone e kg de harvests juntos (zip) e acumule o total de kg de cada zona em um dicionário {zona: kg total}. No final, arredonde cada total a 2 casas e guarde o dicionário em resultado.',
        expectedColumns: ['chave', 'valor'],
        starter: "kg_zona = {}\nfor zona, kg in zip(harvests['zone'], harvests['kg']):\n    ...\nresultado = {z: round(t, 2) for z, t in kg_zona.items()}",
        solution: "kg_zona = {}\nfor zona, kg in zip(harvests['zone'], harvests['kg']):\n    kg_zona[zona] = kg_zona.get(zona, 0) + kg\nresultado = {z: round(t, 2) for z, t in kg_zona.items()}",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Monte o dicionário nomes {collector_id: name} a partir de collectors. Depois percorra harvests["collector_id"] e conte as colheitas de cada coletor, usando como chave o NOME do coletor (consultado em nomes). Guarde o dicionário {nome: quantidade} em resultado.',
        expectedColumns: ['chave', 'valor'],
        starter: "nomes = dict(zip(collectors['collector_id'], collectors['name']))\ncontagem = {}\nfor cid in harvests['collector_id']:\n    ...\nresultado = contagem",
        solution: "nomes = dict(zip(collectors['collector_id'], collectors['name']))\ncontagem = {}\nfor cid in harvests['collector_id']:\n    nome = nomes[cid]\n    contagem[nome] = contagem.get(nome, 0) + 1\nresultado = contagem",
      },
    ],
    'py-basics-m3': [
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Escreva a função faixa(preco) que devolve "barata" se preco < 30, "média" se 30 <= preco < 100 e "cara" se preco >= 100. Aplique-a em price_kg de species e devolva um DataFrame com name e faixa.',
        expectedColumns: ['name', 'faixa'],
        starter: "def faixa(preco):\n    ...\n\nspecies['faixa'] = species['price_kg'].apply(faixa)\nresultado = species[['name', 'faixa']]",
        solution: "def faixa(preco):\n    if preco < 30:\n        return 'barata'\n    if preco < 100:\n        return 'média'\n    return 'cara'\n\nspecies['faixa'] = species['price_kg'].apply(faixa)\nresultado = species[['name', 'faixa']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'No reino (dataset kingdom), escreva a função com_imposto(valor, taxa=0.1) que devolve valor * (1 + taxa) arredondado a 2 casas. Aplique-a no total de cada venda usando a taxa padrão e devolva sale_id e total_com_imposto.',
        expectedColumns: ['sale_id', 'total_com_imposto'],
        starter: "def com_imposto(valor, taxa=0.1):\n    ...\n\nsales['total_com_imposto'] = sales['total'].apply(com_imposto)\nresultado = sales[['sale_id', 'total_com_imposto']]",
        solution: "def com_imposto(valor, taxa=0.1):\n    return round(valor * (1 + taxa), 2)\n\nsales['total_com_imposto'] = sales['total'].apply(com_imposto)\nresultado = sales[['sale_id', 'total_com_imposto']]",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Escreva a função valor_por_kg(zona) que percorre harvests (zip de zone, kg e value), soma kg e value apenas das colheitas daquela zona e devolve soma de value / soma de kg arredondado a 2 casas. Com uma dict comprehension, aplique a função às 4 zonas ("Bosque Norte", "Pântano Antigo", "Vale Sombrio", "Clareira Dourada") e guarde {zona: valor por kg} em resultado.',
        expectedColumns: ['chave', 'valor'],
        starter: "def valor_por_kg(zona):\n    kg = 0\n    valor = 0\n    for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']):\n        ...\n    return ...\n\nzonas = ['Bosque Norte', 'Pântano Antigo', 'Vale Sombrio', 'Clareira Dourada']\nresultado = {...}",
        solution: "def valor_por_kg(zona):\n    kg = 0\n    valor = 0\n    for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']):\n        if z == zona:\n            kg += k\n            valor += v\n    return round(valor / kg, 2)\n\nzonas = ['Bosque Norte', 'Pântano Antigo', 'Vale Sombrio', 'Clareira Dourada']\nresultado = {z: valor_por_kg(z) for z in zonas}",
      },
    ],

    // -----------------------------------------------------------------------
    // DATAFRAMES
    // -----------------------------------------------------------------------
    'py-dataframes-m1': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Quantos clientes existem em cada tier? Use value_counts na coluna tier de customers e guarde a Series em resultado (colunas tier e count).',
        expectedColumns: ['tier', 'count'],
        starter: "resultado = customers['tier']...",
        solution: "resultado = customers['tier'].value_counts()",
      },
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Conte os valores nulos de cada coluna de returns e guarde em resultado um dicionário {coluna: quantidade de nulos}, incluindo as colunas sem nulos (dica: isna().sum() e depois .to_dict()).',
        expectedColumns: ['chave', 'valor'],
        starter: "resultado = returns...",
        solution: "resultado = returns.isna().sum().to_dict()",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Quantas colunas de sales são numéricas (inteiros ou decimais)? Use select_dtypes para separá-las e guarde a quantidade de colunas em resultado.',
        expectedColumns: ['valor'],
        starter: "numericas = sales.select_dtypes(...)\nresultado = ...",
        solution: "numericas = sales.select_dtypes('number')\nresultado = numericas.shape[1]",
      },
    ],
    'py-dataframes-m2': [
      {
        kind: 'python', dataset: K, ordered: true, difficulty: 'medium',
        prompt: 'Com loc, pegue as linhas de rótulo 5 a 9 de products (lembre: loc inclui o limite final) e apenas as colunas name e unit_price, na ordem da tabela.',
        expectedColumns: ['name', 'unit_price'],
        starter: "resultado = products.loc[..., [...]]",
        solution: "resultado = products.loc[5:9, ['name', 'unit_price']]",
      },
      {
        kind: 'python', dataset: K, ordered: true, difficulty: 'medium',
        prompt: 'Com iloc e um índice negativo, pegue as 5 últimas linhas de sales (na ordem da tabela) e apenas as colunas sale_id, sale_date e total.',
        expectedColumns: ['sale_id', 'sale_date', 'total'],
        starter: "resultado = sales.iloc[...][['sale_id', 'sale_date', 'total']]",
        solution: "resultado = sales.iloc[-5:][['sale_id', 'sale_date', 'total']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Transforme customer_id no índice de customers (set_index) e, com loc, pegue os clientes 3, 8 e 15 com as colunas name e tier. O resultado mostra customer_id, name e tier.',
        expectedColumns: ['customer_id', 'name', 'tier'],
        starter: "clientes = customers.set_index(...)\nresultado = clientes.loc[[...], [...]]",
        solution: "clientes = customers.set_index('customer_id')\nresultado = clientes.loc[[3, 8, 15], ['name', 'tier']]",
      },
    ],
    'py-dataframes-m3': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Crie em products a coluna preco_promo, igual a unit_price com 15% de desconto, arredondada a 2 casas (.round(2)). Devolva product_id, unit_price e preco_promo.',
        expectedColumns: ['product_id', 'unit_price', 'preco_promo'],
        starter: "products['preco_promo'] = ...\nresultado = products[['product_id', 'unit_price', 'preco_promo']]",
        solution: "products['preco_promo'] = (products['unit_price'] * 0.85).round(2)\nresultado = products[['product_id', 'unit_price', 'preco_promo']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Crie em sales a coluna mes (número do mês de sale_date, com .dt.month) e a coluna trimestre, calculada como (mes - 1) // 3 + 1. Devolva sale_id, mes e trimestre.',
        expectedColumns: ['sale_id', 'mes', 'trimestre'],
        starter: "sales['mes'] = sales['sale_date'].dt.month\nsales['trimestre'] = ...\nresultado = sales[['sale_id', 'mes', 'trimestre']]",
        solution: "sales['mes'] = sales['sale_date'].dt.month\nsales['trimestre'] = (sales['mes'] - 1) // 3 + 1\nresultado = sales[['sale_id', 'mes', 'trimestre']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Crie em sales a coluna faixa com três níveis usando np.select: "pequena" quando total < 200, "média" quando 200 <= total < 600 e "grande" quando total >= 600. Devolva sale_id, total e faixa.',
        expectedColumns: ['sale_id', 'total', 'faixa'],
        starter: "condicoes = [sales['total'] < 200, ...]\nescolhas = ['pequena', 'média']\nsales['faixa'] = np.select(condicoes, escolhas, default='grande')\nresultado = sales[['sale_id', 'total', 'faixa']]",
        solution: "condicoes = [sales['total'] < 200, sales['total'] < 600]\nescolhas = ['pequena', 'média']\nsales['faixa'] = np.select(condicoes, escolhas, default='grande')\nresultado = sales[['sale_id', 'total', 'faixa']]",
      },
    ],

    // -----------------------------------------------------------------------
    // FILTERS
    // -----------------------------------------------------------------------
    'py-filters-m1': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Liste customer_id, name e city dos clientes do tier "ouro" que NÃO são da cidade "Myrr".',
        expectedColumns: ['customer_id', 'name', 'city'],
        starter: "f = (customers['tier'] == 'ouro') & ~(...)\nresultado = customers[f][['customer_id', 'name', 'city']]",
        solution: "f = (customers['tier'] == 'ouro') & ~(customers['city'] == 'Myrr')\nresultado = customers[f][['customer_id', 'name', 'city']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Liste product_id, name e unit_price dos produtos das categorias "Armas" OU "Armaduras" que custam 100 ou mais. Atenção aos parênteses ao misturar | e &.',
        expectedColumns: ['product_id', 'name', 'unit_price'],
        starter: "f = ((...) | (...)) & (...)\nresultado = products[f][['product_id', 'name', 'unit_price']]",
        solution: "f = ((products['category'] == 'Armas') | (products['category'] == 'Armaduras')) & (products['unit_price'] >= 100)\nresultado = products[f][['product_id', 'name', 'unit_price']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Calcule a média geral de total em sales e liste sale_id, quantity e total das vendas com total acima dessa média feitas com quantity de no máximo 2 unidades.',
        expectedColumns: ['sale_id', 'quantity', 'total'],
        starter: "media = sales['total'].mean()\nresultado = sales[(...) & (...)][['sale_id', 'quantity', 'total']]",
        solution: "media = sales['total'].mean()\nresultado = sales[(sales['total'] > media) & (sales['quantity'] <= 2)][['sale_id', 'quantity', 'total']]",
      },
    ],
    'py-filters-m2': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Com isin, liste name e category dos produtos das categorias "Poções" e "Artefatos".',
        expectedColumns: ['name', 'category'],
        starter: "resultado = products[products['category'].isin([...])][['name', 'category']]",
        solution: "resultado = products[products['category'].isin(['Poções', 'Artefatos'])][['name', 'category']]",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Na floresta (harvests), liste harvest_id, harvest_date e species_id das colheitas de fevereiro de 2026 (2026-02-01 a 2026-02-28, inclusive) das espécies 3 e 8.',
        expectedColumns: ['harvest_id', 'harvest_date', 'species_id'],
        starter: "fev = harvests['harvest_date'].between(...)\nesp = harvests['species_id'].isin(...)\nresultado = harvests[fev & esp][['harvest_id', 'harvest_date', 'species_id']]",
        solution: "fev = harvests['harvest_date'].between('2026-02-01', '2026-02-28')\nesp = harvests['species_id'].isin([3, 8])\nresultado = harvests[fev & esp][['harvest_id', 'harvest_date', 'species_id']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Liste sale_id, store_id e total das vendas que NÃO são das lojas 2 e 4 e cujo total está entre 300 e 500, inclusive.',
        expectedColumns: ['sale_id', 'store_id', 'total'],
        starter: "f = ~sales['store_id'].isin(...) & sales['total'].between(...)\nresultado = sales[f][['sale_id', 'store_id', 'total']]",
        solution: "f = ~sales['store_id'].isin([2, 4]) & sales['total'].between(300, 500)\nresultado = sales[f][['sale_id', 'store_id', 'total']]",
      },
    ],
    'py-filters-m3': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Com str.startswith, liste name e category dos produtos cujo nome começa com a letra "E" maiúscula.',
        expectedColumns: ['name', 'category'],
        starter: "resultado = products[products['name'].str.startswith(...)][['name', 'category']]",
        solution: "resultado = products[products['name'].str.startswith('E')][['name', 'category']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Guarde a média de total de sales na variável limite e use sales.query com @limite para listar sale_id, store_id e total das vendas da loja 6 com total acima dessa média.',
        expectedColumns: ['sale_id', 'store_id', 'total'],
        starter: "limite = sales['total'].mean()\nresultado = sales.query('...')[['sale_id', 'store_id', 'total']]",
        solution: "limite = sales['total'].mean()\nresultado = sales.query('total > @limite and store_id == 6')[['sale_id', 'store_id', 'total']]",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Na floresta, liste harvest_id, zone e kg das colheitas com kg acima de 13 em zonas cujo nome contém "Vale" ou "Bosque" (use um único str.contains com a expressão regular "Vale|Bosque").',
        expectedColumns: ['harvest_id', 'zone', 'kg'],
        starter: "zonas = harvests['zone'].str.contains(...)\nresultado = harvests[zonas & (...)][['harvest_id', 'zone', 'kg']]",
        solution: "zonas = harvests['zone'].str.contains('Vale|Bosque')\nresultado = harvests[zonas & (harvests['kg'] > 13)][['harvest_id', 'zone', 'kg']]",
      },
    ],

    // -----------------------------------------------------------------------
    // SORTING
    // -----------------------------------------------------------------------
    'py-sorting-m1': [
      {
        kind: 'python', dataset: K, ordered: true, difficulty: 'medium',
        prompt: 'Liste customer_id, name e joined_on de todos os clientes, do que entrou mais recentemente para o mais antigo.',
        expectedColumns: ['customer_id', 'name', 'joined_on'],
        starter: "resultado = customers.sort_values(...)[['customer_id', 'name', 'joined_on']]",
        solution: "resultado = customers.sort_values('joined_on', ascending=False)[['customer_id', 'name', 'joined_on']]",
      },
      {
        kind: 'python', dataset: K, ordered: true, difficulty: 'medium',
        prompt: 'Liste category, name e unit_price de todos os produtos, ordenando por category em ordem alfabética e, dentro de cada categoria, do mais caro para o mais barato.',
        expectedColumns: ['category', 'name', 'unit_price'],
        starter: "resultado = products.sort_values([...], ascending=[...])[['category', 'name', 'unit_price']]",
        solution: "resultado = products.sort_values(['category', 'unit_price'], ascending=[True, False])[['category', 'name', 'unit_price']]",
      },
      {
        kind: 'python', dataset: F, ordered: true, difficulty: 'hard',
        prompt: 'Na floresta, ordene harvests por harvest_date (mais antiga primeiro) e, na mesma data, por kg decrescente. Mostre harvest_id, harvest_date e kg apenas das 10 primeiras linhas dessa ordem.',
        expectedColumns: ['harvest_id', 'harvest_date', 'kg'],
        starter: "ordenado = harvests.sort_values([...], ascending=[...])\nresultado = ordenado.head(...)[['harvest_id', 'harvest_date', 'kg']]",
        solution: "ordenado = harvests.sort_values(['harvest_date', 'kg'], ascending=[True, False])\nresultado = ordenado.head(10)[['harvest_id', 'harvest_date', 'kg']]",
      },
    ],
    'py-sorting-m2': [
      {
        kind: 'python', dataset: K, ordered: true, difficulty: 'medium',
        prompt: 'Mostre name e unit_price dos 3 produtos mais baratos, do mais barato para o mais caro (use nsmallest).',
        expectedColumns: ['name', 'unit_price'],
        starter: "resultado = products.nsmallest(...)[['name', 'unit_price']]",
        solution: "resultado = products.nsmallest(3, 'unit_price')[['name', 'unit_price']]",
      },
      {
        kind: 'python', dataset: F, ordered: true, difficulty: 'medium',
        prompt: 'Na floresta, mostre harvest_id e value das 4 colheitas mais valiosas da zona "Pântano Antigo", da maior para a menor.',
        expectedColumns: ['harvest_id', 'value'],
        starter: "pantano = harvests[harvests['zone'] == 'Pântano Antigo']\nresultado = pantano.nlargest(...)[['harvest_id', 'value']]",
        solution: "pantano = harvests[harvests['zone'] == 'Pântano Antigo']\nresultado = pantano.nlargest(4, 'value')[['harvest_id', 'value']]",
      },
      {
        kind: 'python', dataset: K, ordered: true, difficulty: 'hard',
        prompt: 'Pegue as 5 vendas de maior total da loja 2 (nlargest) e depois reordene essas 5 por sale_date, da mais antiga para a mais recente. Mostre sale_id, sale_date e total.',
        expectedColumns: ['sale_id', 'sale_date', 'total'],
        starter: "loja2 = sales[sales['store_id'] == 2]\ntop = loja2.nlargest(...)\nresultado = top.sort_values(...)[['sale_id', 'sale_date', 'total']]",
        solution: "loja2 = sales[sales['store_id'] == 2]\ntop = loja2.nlargest(5, 'total')\nresultado = top.sort_values('sale_date')[['sale_id', 'sale_date', 'total']]",
      },
    ],
    'py-sorting-m3': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Crie em products a coluna posicao com o ranking geral de preço (1 = produto mais caro), convertida para inteiro com astype(int). Devolva product_id, name e posicao.',
        expectedColumns: ['product_id', 'name', 'posicao'],
        starter: "products['posicao'] = products['unit_price'].rank(...).astype(int)\nresultado = products[['product_id', 'name', 'posicao']]",
        solution: "products['posicao'] = products['unit_price'].rank(ascending=False).astype(int)\nresultado = products[['product_id', 'name', 'posicao']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Ranqueie as vendas pelo total (1 = maior) com method="min", para que empates dividam a mesma posição, e converta para inteiro. Devolva sale_id, total e posicao apenas das vendas com posicao até 5.',
        expectedColumns: ['sale_id', 'total', 'posicao'],
        starter: "sales['posicao'] = sales['total'].rank(method=..., ascending=...).astype(int)\nresultado = sales[...][['sale_id', 'total', 'posicao']]",
        solution: "sales['posicao'] = sales['total'].rank(method='min', ascending=False).astype(int)\nresultado = sales[sales['posicao'] <= 5][['sale_id', 'total', 'posicao']]",
      },
      {
        kind: 'python', dataset: F, ordered: true, difficulty: 'hard',
        prompt: 'Na floresta, ranqueie o value de cada colheita dentro do seu coletor (1 = mais valiosa do coletor) e fique só com a colheita de posição 1 de cada um. Mostre collector_id, harvest_id e value, ordenado por collector_id.',
        expectedColumns: ['collector_id', 'harvest_id', 'value'],
        starter: "harvests['posicao'] = harvests.groupby('collector_id')['value'].rank(...)\nmelhores = harvests[...]\nresultado = melhores.sort_values('collector_id')[['collector_id', 'harvest_id', 'value']]",
        solution: "harvests['posicao'] = harvests.groupby('collector_id')['value'].rank(ascending=False)\nmelhores = harvests[harvests['posicao'] == 1]\nresultado = melhores.sort_values('collector_id')[['collector_id', 'harvest_id', 'value']]",
      },
    ],

    // -----------------------------------------------------------------------
    // GROUPBY
    // -----------------------------------------------------------------------
    'py-groupby-m1': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Para cada category de products, mostre o preço médio (preco_medio, média de unit_price arredondada a 2 casas).',
        expectedColumns: ['category', 'preco_medio'],
        starter: "resultado = products.groupby('category', as_index=False)['unit_price'].mean()\n# renomeie e arredonde",
        solution: "resultado = products.groupby('category', as_index=False)['unit_price'].mean().rename(columns={'unit_price': 'preco_medio'}).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Para cada species_id de harvests, mostre o peso da maior colheita (kg_max, o máximo de kg).',
        expectedColumns: ['species_id', 'kg_max'],
        starter: "resultado = harvests.groupby('species_id', as_index=False)['kg']...",
        solution: "resultado = harvests.groupby('species_id', as_index=False)['kg'].max().rename(columns={'kg': 'kg_max'})",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Crie em sales a coluna mes (sale_date.dt.month) e mostre, para cada mes, o faturamento (soma de total arredondada a 2 casas). Colunas: mes e faturamento.',
        expectedColumns: ['mes', 'faturamento'],
        starter: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.groupby(...)...",
        solution: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.groupby('mes', as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)",
      },
    ],
    'py-groupby-m2': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'Para cada store_id, mostre vendas (quantidade de vendas), faturamento (soma de total) e maior_venda (maior total), nessa ordem de colunas.',
        expectedColumns: ['store_id', 'vendas', 'faturamento', 'maior_venda'],
        starter: "resultado = sales.groupby('store_id').agg(\n    vendas=...,\n    faturamento=...,\n    maior_venda=...,\n)",
        solution: "resultado = sales.groupby('store_id').agg(vendas=('sale_id', 'count'), faturamento=('total', 'sum'), maior_venda=('total', 'max')).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'medium',
        prompt: 'Para cada zone de harvests, mostre kg_medio (média de kg), valor_max (maior value) e coletores (quantidade de collector_id distintos, com nunique). Arredonde o resultado a 2 casas.',
        expectedColumns: ['zone', 'kg_medio', 'valor_max', 'coletores'],
        starter: "resultado = harvests.groupby('zone').agg(\n    kg_medio=...,\n    valor_max=...,\n    coletores=...,\n).round(2)",
        solution: "resultado = harvests.groupby('zone').agg(kg_medio=('kg', 'mean'), valor_max=('value', 'max'), coletores=('collector_id', 'nunique')).round(2)",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Para cada customer_id de sales, calcule compras (quantidade de vendas), gasto_total (soma de total) e ticket_medio (média de total), arredondando a 2 casas. Mostre apenas os clientes com 9 compras ou mais.',
        expectedColumns: ['customer_id', 'compras', 'gasto_total', 'ticket_medio'],
        starter: "resumo = sales.groupby('customer_id').agg(\n    compras=...,\n    gasto_total=...,\n    ticket_medio=...,\n).round(2)\nresultado = resumo[...]",
        solution: "resumo = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), gasto_total=('total', 'sum'), ticket_medio=('total', 'mean')).round(2)\nresultado = resumo[resumo['compras'] >= 9]",
      },
    ],
    'py-groupby-m3': [
      {
        kind: 'python', dataset: K, difficulty: 'medium',
        prompt: 'No reino, para cada combinação de store_id e seller_id em sales, mostre o faturamento (soma de total, arredondada a 2 casas). Uma linha por combinação existente.',
        expectedColumns: ['store_id', 'seller_id', 'faturamento'],
        starter: "resultado = sales.groupby([...], as_index=False)['total'].sum()\n# renomeie e arredonde",
        solution: "resultado = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)",
      },
      {
        kind: 'python', dataset: F, difficulty: 'hard',
        prompt: 'Para cada colheita, mostre harvest_id e desvio: kg da colheita menos a média de kg da sua zona, arredondado a 2 casas. Use transform para manter uma linha por colheita.',
        expectedColumns: ['harvest_id', 'desvio'],
        starter: "media_zona = harvests.groupby('zone')['kg'].transform(...)\nharvests['desvio'] = ...\nresultado = harvests[['harvest_id', 'desvio']]",
        solution: "media_zona = harvests.groupby('zone')['kg'].transform('mean')\nharvests['desvio'] = (harvests['kg'] - media_zona).round(2)\nresultado = harvests[['harvest_id', 'desvio']]",
      },
      {
        kind: 'python', dataset: K, difficulty: 'hard',
        prompt: 'Calcule o faturamento (soma de total) de cada vendedor por loja (store_id e seller_id) e, com transform, a participação de cada vendedor no faturamento da sua loja: pct_loja, de 0 a 100, arredondado a 2 casas. Devolva store_id, seller_id e pct_loja.',
        expectedColumns: ['store_id', 'seller_id', 'pct_loja'],
        starter: "t = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum()\ntotal_loja = t.groupby('store_id')['total'].transform(...)\nt['pct_loja'] = ...\nresultado = t[['store_id', 'seller_id', 'pct_loja']]",
        solution: "t = sales.groupby(['store_id', 'seller_id'], as_index=False)['total'].sum()\ntotal_loja = t.groupby('store_id')['total'].transform('sum')\nt['pct_loja'] = (100 * t['total'] / total_loja).round(2)\nresultado = t[['store_id', 'seller_id', 'pct_loja']]",
      },
    ],
  },

  exam: {
    'py-basics': [
      { prompt: 'Qual é o resultado de range(2, 8, 2) convertido em lista?', options: ['[2, 4, 6, 8]', '[2, 4, 6]', '[2, 3, 4, 5, 6, 7]', '[4, 6, 8]'], correct: 1, skill: 'Laços e range', explanation: 'range(início, fim, passo) começa no início e para antes do fim: 2, 4 e 6.' },
      { prompt: 'Dado nomes = ["Musgo", "Trufa", "Seiva", "Baga"], o que devolve nomes[-2:]?', options: ['["Musgo", "Trufa"]', '["Trufa", "Seiva"]', '["Seiva", "Baga"]', '["Baga"]'], correct: 2, skill: 'Fatiamento', explanation: 'Índices negativos contam do fim: -2 é o penúltimo item, e a fatia [-2:] vai até o final.' },
      { prompt: 'Qual código percorre um dicionário precos mostrando chave e valor ao mesmo tempo?', options: ['for k, v in precos:', 'for k, v in precos.items():', 'for k in precos.values():', 'for k, v in enumerate(precos):'], correct: 1, skill: 'Dicionários', explanation: 'items() devolve pares (chave, valor); iterar o dicionário direto devolve só as chaves.' },
      { prompt: 'Uma função tem a assinatura def desconto(preco, taxa=0.1). O que acontece em desconto(100)?', options: ['Erro: falta o argumento taxa', 'taxa fica None', 'taxa assume o valor padrão 0.1', 'taxa vale 100'], correct: 2, skill: 'Funções', explanation: 'Parâmetros com valor padrão são opcionais: se não forem passados, usam o padrão definido na assinatura.' },
      { prompt: 'Qual expressão dá o mesmo resultado de [x for x in kgs if x > 10]?', options: ['kgs > 10', 'list(filter(lambda x: x > 10, kgs))', 'kgs.remove(10)', 'sorted(kgs)[10:]'], correct: 1, skill: 'List comprehension', explanation: 'filter mantém os itens em que a função devolve True; a list comprehension com if faz o mesmo de forma mais legível.' },
    ],
    'py-dataframes': [
      { prompt: 'df["total"] e df[["total"]] devolvem objetos diferentes. Quais?', options: ['Ambos devolvem DataFrame', 'O primeiro devolve uma Series; o segundo, um DataFrame de uma coluna', 'O primeiro devolve uma lista; o segundo, uma Series', 'Ambos devolvem Series'], correct: 1, skill: 'Series vs DataFrame', explanation: 'Um nome entre colchetes simples devolve a Series da coluna; uma lista de nomes devolve sempre um DataFrame.' },
      { prompt: 'Qual comando mostra as 5 primeiras linhas de um DataFrame?', options: ['df.head()', 'df.top(5)', 'df.first()', 'df.iloc[5]'], correct: 0, skill: 'Inspeção', explanation: 'head() mostra as primeiras linhas (5 por padrão); tail() mostra as últimas.' },
      { prompt: 'Com o índice padrão (0, 1, 2...), quantas linhas devolve df.loc[0:4] e quantas devolve df.iloc[0:4]?', options: ['4 e 4', '5 e 5', '4 e 5', '5 e 4'], correct: 3, skill: 'loc vs iloc', explanation: 'loc inclui o rótulo final (0 a 4 = 5 linhas); iloc segue as fatias do Python e exclui a posição final (0 a 3 = 4 linhas).' },
      { prompt: 'Como renomear a coluna unit_price para preco em um DataFrame?', options: ['df.rename(columns={"unit_price": "preco"})', 'df["unit_price"] = "preco"', 'df.columns("unit_price", "preco")', 'df.rename("unit_price", "preco", axis=0)'], correct: 0, skill: 'Renomear colunas', explanation: 'rename recebe um dicionário {nome antigo: nome novo} no parâmetro columns e devolve um novo DataFrame.' },
      { prompt: 'df.dtypes mostra a coluna total como object, embora ela tenha números. Qual é o problema mais provável?', options: ['A coluna tem valores nulos inteiros', 'Os números foram lidos como texto e precisam de conversão (pd.to_numeric)', 'object é o tipo normal de números decimais', 'O DataFrame está ordenado de forma errada'], correct: 1, skill: 'Tipos de coluna', explanation: 'object indica texto ou tipos mistos; contas sobre essa coluna falham ou concatenam strings até convertê-la com pd.to_numeric ou astype.' },
    ],
    'py-filters': [
      { prompt: 'O que devolve df["total"] > 500, sem colchetes externos?', options: ['As linhas com total acima de 500', 'Uma Series de True/False, uma por linha', 'A quantidade de linhas acima de 500', 'Um erro'], correct: 1, skill: 'Máscaras booleanas', explanation: 'A comparação gera uma máscara booleana; só ao passá-la dentro de df[...] as linhas são filtradas.' },
      { prompt: 'Como contar quantas vendas têm total acima de 500 sem criar um novo DataFrame?', options: ['(df["total"] > 500).sum()', 'df["total"].count(500)', 'len(df["total"] > 500)', 'df.count(df["total"] > 500)'], correct: 0, skill: 'Contagem com máscara', explanation: 'True vale 1 e False vale 0, então somar a máscara conta as linhas que atendem à condição.' },
      { prompt: 'Qual filtro seleciona os clientes cuja cidade NÃO é nula?', options: ['df[df["city"] != None]', 'df[df["city"].notna()]', 'df[df["city"] == "NaN"]', 'df[~df["city"]]'], correct: 1, skill: 'Filtros com nulos', explanation: 'Comparar com None não funciona elemento a elemento; use isna() ou notna() para testar valores ausentes.' },
      { prompt: 'df["name"].str.contains("ar", case=False) faz o quê?', options: ['Procura "ar" apenas no começo do nome', 'Procura "ar" em qualquer posição do nome, ignorando maiúsculas e minúsculas', 'Procura exatamente o nome "ar"', 'Remove "ar" dos nomes'], correct: 1, skill: 'Filtros de texto', explanation: 'contains testa se o trecho aparece em qualquer posição; case=False ignora a caixa. Para o começo, use str.startswith.' },
      { prompt: 'Depois de filtrar, você quer alterar uma coluna do recorte sem o aviso SettingWithCopyWarning. Qual é a prática recomendada?', options: ['Usar inplace=True no filtro', 'Criar o recorte com .copy() ou alterar o original com df.loc[mascara, "col"] = valor', 'Converter o DataFrame em lista', 'Filtrar duas vezes'], correct: 1, skill: 'loc com máscara', explanation: 'Um recorte pode ser uma visão do original; .copy() deixa explícito que é independente e loc com máscara altera o original de forma segura.' },
    ],
    'py-sorting': [
      { prompt: 'Onde ficam os valores nulos quando você usa df.sort_values("city")?', options: ['No início', 'No final, por padrão (na_position="last")', 'São removidos', 'Causam erro'], correct: 1, skill: 'Ordenação com nulos', explanation: 'Por padrão os NaN vão para o fim; use na_position="first" para colocá-los no início.' },
      { prompt: 'Como ordenar um DataFrame pelo índice, e não por uma coluna?', options: ['df.sort_values("index")', 'df.sort_index()', 'df.reset_index()', 'df.order()'], correct: 1, skill: 'sort_index', explanation: 'sort_index ordena pelos rótulos do índice; é útil, por exemplo, depois de um groupby ou para voltar à ordem original.' },
      { prompt: 'Com valores 300, 200, 200 e 100, quais posições dá rank(ascending=False, method="min")?', options: ['1, 2, 3, 4', '1, 2, 2, 3', '1, 2, 2, 4', '1, 2.5, 2.5, 4'], correct: 2, skill: 'rank', explanation: 'method="min" dá aos empatados a menor posição do grupo e pula a seguinte; dense daria 1, 2, 2, 3 e average daria 1, 2.5, 2.5, 4.' },
      { prompt: 'nlargest(3, "total") encontra 5 vendas empatadas no maior valor. O que acontece com keep="first" (o padrão)?', options: ['Devolve as 5 empatadas', 'Devolve 3, priorizando as que aparecem primeiro no DataFrame', 'Dá erro por causa do empate', 'Devolve só 1'], correct: 1, skill: 'Top N com empates', explanation: 'O padrão keep="first" corta em n linhas pela ordem de aparição; keep="all" manteria todos os empatados.' },
      { prompt: 'Qual é a forma de ordenar produtos por nome sem diferenciar maiúsculas de minúsculas?', options: ['df.sort_values("name", key=lambda s: s.str.lower())', 'df.sort_values("name", case=False)', 'df.sort_values("name".lower())', 'df["name"].lower().sort()'], correct: 0, skill: 'Ordenação com key', explanation: 'O parâmetro key recebe uma função aplicada à coluna antes de comparar, sem alterar os valores exibidos.' },
    ],
    'py-groupby': [
      { prompt: 'groupby(["store_id", "seller_id"])["total"].sum() devolve um índice com dois níveis. Como se chama isso?', options: ['MultiIndex', 'DatetimeIndex', 'Pivot', 'Categorical'], correct: 0, skill: 'Várias chaves', explanation: 'Agrupar por várias chaves gera um MultiIndex; reset_index ou as_index=False transforma os níveis em colunas.' },
      { prompt: 'Qual é a diferença entre groupby(...).agg e groupby(...).transform no tamanho do resultado?', options: ['Ambos devolvem uma linha por grupo', 'agg devolve uma linha por grupo; transform devolve uma linha por linha original', 'transform devolve uma linha por grupo; agg uma por linha', 'Ambos mantêm o tamanho original'], correct: 1, skill: 'agg vs transform', explanation: 'agg resume cada grupo em uma linha; transform repete o resultado do grupo em cada linha, alinhado ao índice original.' },
      { prompt: 'Como contar quantos coletores distintos colheram em cada zona?', options: ['groupby("zone")["collector_id"].count()', 'groupby("zone")["collector_id"].nunique()', 'groupby("zone").size()', 'groupby("collector_id")["zone"].sum()'], correct: 1, skill: 'Contagem distinta', explanation: 'nunique conta valores distintos; count contaria todas as colheitas, repetindo o mesmo coletor.' },
      { prompt: 'Por padrão, como groupby trata linhas cuja chave de agrupamento é NaN?', options: ['Cria um grupo NaN', 'Ignora essas linhas (dropna=True)', 'Dá erro', 'Junta ao primeiro grupo'], correct: 1, skill: 'Grupos com nulos', explanation: 'O padrão dropna=True descarta chaves nulas; use groupby(..., dropna=False) para manter um grupo para elas.' },
      { prompt: 'Você quer o total por loja (linhas) e por mês (colunas), em formato de tabela cruzada. Qual recurso faz isso diretamente?', options: ['df.pivot_table(index="store_id", columns="mes", values="total", aggfunc="sum")', 'df.groupby("store_id").transform("sum")', 'df.sort_values(["store_id", "mes"])', 'df.groupby("mes").size()'], correct: 0, skill: 'pivot_table', explanation: 'pivot_table agrupa por duas chaves e espalha uma delas em colunas; equivale a groupby([...]).sum().unstack().' },
    ],
  },
}
