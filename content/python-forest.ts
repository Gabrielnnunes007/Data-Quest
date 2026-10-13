import { pythonNightmare } from './bosses-nightmare.ts'
import type { CampaignDef, ExamQuestionDef, StageDef } from './types.ts'
import {
  serpentOfIndentation, columnGolem, sieveWitch, knightOfOrder, aggregatorAutomaton,
  swampWraith, twoFacedMask, sapSerpent, loomGolem, pythonFinalBoss,
} from './bosses-python.ts'

const K = 'kingdom'
const F = 'forest'

function exam(stage: string, items: Omit<ExamQuestionDef, 'id'>[]): ExamQuestionDef[] {
  return items.map((it, i) => ({ ...it, id: `${stage}-q${i + 1}` }))
}

// ---------------------------------------------------------------------------
// 1. Fundamentos
// ---------------------------------------------------------------------------
const basics: StageDef = {
  id: 'py-basics',
  name: 'PYTHON BASICS',
  subtitle: 'As Raízes da Linguagem',
  description: 'Variáveis, listas, dicionários, funções e list comprehensions, sempre aplicados aos registros da floresta.',
  narrative: 'Na entrada da Floresta Viva, as raízes sussurram em uma língua de recuos e dois-pontos. Quem não entende as raízes nunca chega à copa.',
  artKey: 'tree',
  published: true,
  xpReward: 80,
  coinReward: 30,
  boss: serpentOfIndentation,
  missions: [
    {
      id: 'py-basics-m1',
      title: 'O Primeiro Inventário',
      briefing: 'A Guilda dos Coletores guarda suas colheitas em harvests e o catálogo de espécies em species. O mestre da guilda quer números simples antes de qualquer decisão.',
      exercises: [
        {
          id: 'py-basics-m1-e1', kind: 'python', dataset: F,
          prompt: 'Crie a variável total_kg com a soma da coluna kg de harvests e a variável n com a quantidade de colheitas (linhas). Guarde em resultado a média de kg por colheita (total_kg / n). Resposta: um único número.',
          expectedColumns: ['valor'],
          starter: '# harvests já está carregado como DataFrame\ntotal_kg = ...\nn = ...\nresultado = ...',
          solution: "total_kg = harvests['kg'].sum()\nn = len(harvests)\nresultado = total_kg / n",
        },
        {
          id: 'py-basics-m1-e2', kind: 'python', dataset: F,
          prompt: 'Usando uma list comprehension sobre species["name"], crie uma lista com o nome de cada espécie em MAIÚSCULAS. Guarde a lista em resultado (uma coluna, uma linha por espécie).',
          expectedColumns: ['valor'],
          starter: "resultado = [nome for nome in species['name']]  # transforme cada nome",
          solution: "resultado = [nome.upper() for nome in species['name']]",
        },
      ],
    },
    {
      id: 'py-basics-m2',
      title: 'Os Dicionários da Guilda',
      briefing: 'O tesoureiro só confia em pares chave-valor. Ele quer consultar preços e contagens pelo nome, sem procurar linha por linha.',
      exercises: [
        {
          id: 'py-basics-m2-e1', kind: 'python', dataset: F,
          prompt: 'Monte um dicionário {nome da espécie: price_kg} apenas com as espécies das categorias "Fungo" e "Resina". Guarde o dicionário em resultado (o jogo mostra as colunas chave e valor).',
          expectedColumns: ['chave', 'valor'],
          starter: "precos = {}\nfor nome, categoria, preco in zip(species['name'], species['category'], species['price_kg']):\n    ...\nresultado = precos",
          solution: "resultado = {n: p for n, c, p in zip(species['name'], species['category'], species['price_kg']) if c in ('Fungo', 'Resina')}",
        },
        {
          id: 'py-basics-m2-e2', kind: 'python', dataset: F,
          prompt: 'Percorra a coluna zone de harvests com um laço for e conte quantas colheitas aconteceram em cada zona, acumulando em um dicionário {zona: quantidade}. Guarde o dicionário em resultado (colunas: zona e quantidade).',
          expectedColumns: ['chave', 'valor'],
          starter: "contagem = {}\nfor zona in harvests['zone']:\n    ...\nresultado = contagem",
          solution: "contagem = {}\nfor zona in harvests['zone']:\n    contagem[zona] = contagem.get(zona, 0) + 1\nresultado = contagem",
        },
      ],
    },
    {
      id: 'py-basics-m3',
      title: 'Feitiços Reutilizáveis',
      briefing: 'Regras de negócio repetidas viram funções. A guilda classifica colheitas por porte e o reino vizinho aplica descontos por categoria.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-basics-m3-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Escreva a função porte(kg) que devolve "pequena" se kg < 5, "média" se 5 <= kg < 10 e "grande" se kg >= 10. Aplique-a na coluna kg de harvests e devolva um DataFrame com harvest_id e porte.',
          expectedColumns: ['harvest_id', 'porte'],
          starter: "def porte(kg):\n    ...\n\nharvests['porte'] = harvests['kg'].apply(porte)\nresultado = harvests[['harvest_id', 'porte']]",
          solution: "def porte(kg):\n    if kg < 5:\n        return 'pequena'\n    if kg < 10:\n        return 'média'\n    return 'grande'\n\nharvests['porte'] = harvests['kg'].apply(porte)\nresultado = harvests[['harvest_id', 'porte']]",
        },
        {
          id: 'py-basics-m3-e2', kind: 'python', dataset: K, difficulty: 'medium',
          prompt: 'No reino vizinho (dataset kingdom), escreva a função preco_final(preco, categoria) que aplica 20% de desconto em "Armas" e 10% em todas as outras categorias. Devolva product_id e preco_final de todos os produtos (tabela products).',
          expectedColumns: ['product_id', 'preco_final'],
          starter: "def preco_final(preco, categoria):\n    ...\n\nresultado = ...",
          solution: "def preco_final(preco, categoria):\n    return preco * (0.8 if categoria == 'Armas' else 0.9)\n\nproducts['preco_final'] = [preco_final(p, c) for p, c in zip(products['unit_price'], products['category'])]\nresultado = products[['product_id', 'preco_final']]",
        },
      ],
    },
  ],
  exam: exam('py-basics', [
    { prompt: 'Qual expressão cria uma lista com o dobro de cada valor de numeros?', options: ['[n * 2 for n in numeros]', '(n * 2 in numeros)', '{numeros: n * 2}', 'for n in numeros: n * 2'], correct: 0, skill: 'List comprehension', explanation: 'A list comprehension [expressão for item in iterável] cria uma nova lista aplicando a expressão a cada item.' },
    { prompt: 'Você tem precos = {"Musgo-lunar": 42.5}. Como obter o preço de "Trufa" devolvendo 0 quando a chave não existe?', options: ['precos["Trufa"] or 0', 'precos.get("Trufa", 0)', 'precos.find("Trufa", 0)', 'precos["Trufa", 0]'], correct: 1, skill: 'Dicionários', explanation: 'dict.get(chave, padrão) devolve o padrão quando a chave não existe, sem levantar KeyError.' },
    { prompt: 'Uma função foi escrita sem a palavra return. O que ela devolve ao ser chamada?', options: ['O último valor calculado', 'Um erro de sintaxe', 'None', 'Zero'], correct: 2, skill: 'Funções', explanation: 'Sem return explícito, toda função Python devolve None; por isso .apply com uma função sem return gera uma coluna vazia.' },
    { prompt: 'Qual é a diferença prática entre lista e tupla em Python?', options: ['Tuplas só guardam números', 'Listas não aceitam índices negativos', 'Não existe diferença', 'Listas são mutáveis; tuplas são imutáveis'], correct: 3, skill: 'Tipos básicos', explanation: 'Listas podem ser alteradas (append, remoção); tuplas não, o que as torna boas para registros fixos como df.shape.' },
    { prompt: 'Por que em pandas costumamos preferir df["kg"].sum() a um laço for somando linha por linha?', options: ['O for não funciona com DataFrames', 'Operações vetorizadas são mais rápidas e mais legíveis', 'sum() arredonda os valores', 'O for altera o DataFrame original'], correct: 1, skill: 'Vetorização', explanation: 'Métodos vetorizados rodam em código otimizado e expressam a intenção em uma linha; laços são para lógica que não tem equivalente vetorizado.' },
  ]),
}

// ---------------------------------------------------------------------------
// 2. DataFrames
// ---------------------------------------------------------------------------
const dataframes: StageDef = {
  id: 'py-dataframes',
  name: 'DATAFRAMES',
  subtitle: 'A Clareira dos Quadros',
  description: 'Inspecione DataFrames (shape, nulos, tipos), selecione colunas com [], loc e iloc e crie colunas calculadas.',
  narrative: 'Numa clareira, os registros do reino vizinho aparecem como quadros de linhas e colunas. Os druidas chamam esses quadros de DataFrames e dizem que quem os lê bem nunca se perde.',
  artKey: 'grid',
  published: true,
  xpReward: 90,
  coinReward: 32,
  boss: columnGolem,
  missions: [
    {
      id: 'py-dataframes-m1',
      title: 'O Primeiro Olhar',
      briefing: 'Antes de analisar, todo analista inspeciona: quantas linhas, quantas colunas, onde faltam dados.',
      exercises: [
        {
          id: 'py-dataframes-m1-e1', kind: 'python', dataset: K,
          prompt: 'Guarde em resultado o formato (shape) do DataFrame sales: a quantidade de linhas e a quantidade de colunas.',
          expectedColumns: ['valor'],
          starter: '# sales, stores, sellers, products, customers e returns já estão carregados\nresultado = ...',
          solution: 'resultado = sales.shape',
        },
        {
          id: 'py-dataframes-m1-e2', kind: 'python', dataset: K,
          prompt: 'Quantos clientes (customers) não têm cidade registrada (city nula)? Guarde o número em resultado.',
          expectedColumns: ['valor'],
          starter: "resultado = customers['city']...",
          solution: "resultado = customers['city'].isna().sum()",
        },
      ],
    },
    {
      id: 'py-dataframes-m2',
      title: 'Recortes do Quadro',
      briefing: 'O escriba precisa de recortes precisos: algumas colunas inteiras, ou um trecho exato de linhas.',
      exercises: [
        {
          id: 'py-dataframes-m2-e1', kind: 'python', dataset: K,
          prompt: 'Selecione as colunas name, category e unit_price de products (todas as linhas).',
          expectedColumns: ['name', 'category', 'unit_price'],
          starter: 'resultado = products[...]',
          solution: "resultado = products[['name', 'category', 'unit_price']]",
        },
        {
          id: 'py-dataframes-m2-e2', kind: 'python', dataset: K, ordered: true,
          prompt: 'Com iloc, pegue da 11ª à 20ª linha de sales (posições 10 a 19, na ordem da tabela) e apenas as colunas sale_id e total, nessa ordem de linhas.',
          expectedColumns: ['sale_id', 'total'],
          starter: "resultado = sales.iloc[...][['sale_id', 'total']]",
          solution: "resultado = sales.iloc[10:20][['sale_id', 'total']]",
        },
      ],
    },
    {
      id: 'py-dataframes-m3',
      title: 'Colunas que Nascem',
      briefing: 'O tesoureiro quer novas colunas calculadas: comissões e a classificação de cada venda.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-dataframes-m3-e1', kind: 'python', dataset: K, difficulty: 'medium',
          prompt: 'Crie em sales a coluna comissao, igual a 8% do total. Devolva sale_id, total e comissao.',
          expectedColumns: ['sale_id', 'total', 'comissao'],
          starter: "sales['comissao'] = ...\nresultado = sales[['sale_id', 'total', 'comissao']]",
          solution: "sales['comissao'] = sales['total'] * 0.08\nresultado = sales[['sale_id', 'total', 'comissao']]",
        },
        {
          id: 'py-dataframes-m3-e2', kind: 'python', dataset: K, difficulty: 'medium',
          prompt: 'Crie a coluna tipo em sales: "atacado" quando quantity >= 4 e "varejo" caso contrário (dica: np.where). Devolva sale_id, quantity e tipo.',
          expectedColumns: ['sale_id', 'quantity', 'tipo'],
          starter: "sales['tipo'] = np.where(..., 'atacado', 'varejo')\nresultado = ...",
          solution: "sales['tipo'] = np.where(sales['quantity'] >= 4, 'atacado', 'varejo')\nresultado = sales[['sale_id', 'quantity', 'tipo']]",
        },
      ],
    },
  ],
  exam: exam('py-dataframes', [
    { prompt: 'df.shape devolve (120, 9). O que isso significa?', options: ['120 colunas e 9 linhas', '120 linhas e 9 colunas', '120 valores nulos em 9 colunas', '120 linhas, das quais 9 são duplicadas'], correct: 1, skill: 'Inspeção', explanation: 'shape é a tupla (linhas, colunas).' },
    { prompt: 'Qual é a diferença entre df.loc e df.iloc?', options: ['loc usa rótulos (índice e nomes de colunas); iloc usa posições inteiras', 'loc é mais rápido; iloc é mais lento', 'iloc só funciona com colunas', 'Não há diferença'], correct: 0, skill: 'loc vs iloc', explanation: 'loc seleciona por rótulo e inclui o limite final; iloc seleciona por posição e exclui o limite final, como fatias de lista.' },
    { prompt: 'df["name", "total"] dá erro. Qual é a forma correta de selecionar as duas colunas?', options: ['df.select("name", "total")', 'df("name", "total")', 'df[["name", "total"]]', 'df.columns["name", "total"]'], correct: 2, skill: 'Seleção de colunas', explanation: 'Para várias colunas, passe uma lista dentro dos colchetes: df[[...]] devolve um DataFrame.' },
    { prompt: 'Qual comando mostra, de uma vez, os tipos das colunas e a quantidade de valores não nulos?', options: ['df.head()', 'df.describe()', 'df.shape', 'df.info()'], correct: 3, skill: 'Inspeção', explanation: 'info() lista cada coluna com seu dtype e a contagem de não nulos; describe() resume estatísticas numéricas.' },
    { prompt: 'Você quer uma coluna que vale "alto" quando total > 500 e "baixo" caso contrário, sem laços. Qual recurso é o mais direto?', options: ['np.where(df["total"] > 500, "alto", "baixo")', 'df["total"].sum() > 500', 'df.sort_values("total")', 'df.groupby("total")'], correct: 0, skill: 'Colunas condicionais', explanation: 'np.where(condição, valor_se_verdadeiro, valor_se_falso) cria a coluna de forma vetorizada.' },
  ]),
}

// ---------------------------------------------------------------------------
// 3. Filtros
// ---------------------------------------------------------------------------
const filters: StageDef = {
  id: 'py-filters',
  name: 'FILTERS',
  subtitle: 'A Peneira de Folhas',
  description: 'Filtre linhas com máscaras booleanas, &, |, ~, isin, between, query e métodos de texto (str.contains).',
  narrative: 'No coração da mata, uma peneira gigante separa folhas úteis de folhas mortas. Só passa o que obedece às condições certas.',
  artKey: 'filter',
  published: true,
  xpReward: 95,
  coinReward: 34,
  boss: sieveWitch,
  missions: [
    {
      id: 'py-filters-m1',
      title: 'Máscaras Booleanas',
      briefing: 'O alquimista do reino quer poções baratas e o auditor procura vendas grandes ou de volume máximo.',
      exercises: [
        {
          id: 'py-filters-m1-e1', kind: 'python', dataset: K,
          prompt: 'Liste name e unit_price dos produtos da categoria "Poções" com unit_price abaixo de 50.',
          expectedColumns: ['name', 'unit_price'],
          starter: "filtro = (products['category'] == 'Poções') & (...)\nresultado = products[filtro][['name', 'unit_price']]",
          solution: "resultado = products[(products['category'] == 'Poções') & (products['unit_price'] < 50)][['name', 'unit_price']]",
        },
        {
          id: 'py-filters-m1-e2', kind: 'python', dataset: K,
          prompt: 'Liste sale_id, total e quantity das vendas com total acima de 700 OU com quantity igual a 5.',
          expectedColumns: ['sale_id', 'total', 'quantity'],
          starter: "resultado = sales[(...) | (...)][['sale_id', 'total', 'quantity']]",
          solution: "resultado = sales[(sales['total'] > 700) | (sales['quantity'] == 5)][['sale_id', 'total', 'quantity']]",
        },
      ],
    },
    {
      id: 'py-filters-m2',
      title: 'Listas e Intervalos',
      briefing: 'Em vez de encadear dezenas de OR, os sábios usam isin; para faixas, between.',
      exercises: [
        {
          id: 'py-filters-m2-e1', kind: 'python', dataset: K,
          prompt: 'Liste sale_id e store_id das vendas das lojas 1, 3 e 5 feitas em março de 2026 (de 2026-03-01 a 2026-03-31, inclusive).',
          expectedColumns: ['sale_id', 'store_id'],
          starter: "lojas = sales['store_id'].isin([...])\nmarco = sales['sale_date'].between(...)\nresultado = ...",
          solution: "f = sales['store_id'].isin([1, 3, 5]) & sales['sale_date'].between('2026-03-01', '2026-03-31')\nresultado = sales[f][['sale_id', 'store_id']]",
        },
        {
          id: 'py-filters-m2-e2', kind: 'python', dataset: F,
          prompt: 'Na floresta (harvests), liste harvest_id e kg das colheitas da zona "Pântano Antigo" com kg entre 5 e 10, inclusive.',
          expectedColumns: ['harvest_id', 'kg'],
          starter: "resultado = harvests[...][['harvest_id', 'kg']]",
          solution: "resultado = harvests[(harvests['zone'] == 'Pântano Antigo') & harvests['kg'].between(5, 10)][['harvest_id', 'kg']]",
        },
      ],
    },
    {
      id: 'py-filters-m3',
      title: 'Consultas e Palavras',
      briefing: 'Filtros longos ficam legíveis com query; nomes se encontram com os métodos .str.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-filters-m3-e1', kind: 'python', dataset: K, difficulty: 'medium',
          prompt: 'Use sales.query(...) para listar sale_id, quantity e total das vendas com quantity >= 3 e total < 200.',
          expectedColumns: ['sale_id', 'quantity', 'total'],
          starter: "resultado = sales.query('...')[['sale_id', 'quantity', 'total']]",
          solution: "resultado = sales.query('quantity >= 3 and total < 200')[['sale_id', 'quantity', 'total']]",
        },
        {
          id: 'py-filters-m3-e2', kind: 'python', dataset: K, difficulty: 'medium',
          prompt: 'Liste customer_id e name dos clientes sem cidade registrada OU cujo nome contém "vent" (sem diferenciar maiúsculas de minúsculas).',
          expectedColumns: ['customer_id', 'name'],
          starter: "sem_cidade = customers['city'].isna()\ntem_vent = customers['name'].str.contains(..., case=False)\nresultado = ...",
          solution: "f = customers['city'].isna() | customers['name'].str.contains('vent', case=False)\nresultado = customers[f][['customer_id', 'name']]",
        },
      ],
    },
  ],
  exam: exam('py-filters', [
    { prompt: 'Por que df[df["a"] > 1 and df["b"] < 5] dá erro?', options: ['and não funciona com Series; use & e parênteses em cada condição', 'Falta o método .filter()', 'Colchetes não aceitam condições', 'É preciso usar where'], correct: 0, skill: 'Operadores booleanos', explanation: 'Em pandas, combine máscaras com & (e), | (ou) e ~ (não), sempre com parênteses por causa da precedência.' },
    { prompt: 'df["kg"].between(5, 10) inclui as colheitas com exatamente 5 e 10 kg?', options: ['Não inclui nenhum dos dois', 'Inclui só o 5', 'Sim, por padrão inclui os dois limites', 'Inclui só o 10'], correct: 2, skill: 'between', explanation: 'O padrão é inclusive="both"; mude o parâmetro inclusive para excluir limites.' },
    { prompt: 'Qual filtro devolve as lojas que NÃO estão na lista [1, 3]?', options: ['df[df["store_id"].notin([1, 3])]', 'df[~df["store_id"].isin([1, 3])]', 'df[df["store_id"] != [1, 3]]', 'df[not df["store_id"].isin([1, 3])]'], correct: 1, skill: 'isin e negação', explanation: '~ inverte a máscara booleana; notin não existe e "not" não funciona elemento a elemento.' },
    { prompt: 'A coluna name tem alguns valores nulos e str.contains("ar") devolve NaN neles, quebrando o filtro. Qual ajuste resolve?', options: ['str.contains("ar", na=False)', 'str.contains("ar", case=False)', 'str.contains("ar").sum()', 'str.contains("ar", regex=False)'], correct: 0, skill: 'Texto com nulos', explanation: 'O parâmetro na define o valor da máscara para nulos; na=False exclui essas linhas sem erro.' },
    { prompt: 'Em df.query("total > @limite"), o que significa o @?', options: ['Uma coluna chamada limite', 'Um comentário', 'Uma expressão regular', 'Uma variável Python chamada limite'], correct: 3, skill: 'query', explanation: 'Dentro de query, @nome referencia uma variável do ambiente Python.' },
  ]),
}

// ---------------------------------------------------------------------------
// 4. Ordenação
// ---------------------------------------------------------------------------
const sorting: StageDef = {
  id: 'py-sorting',
  name: 'SORTING',
  subtitle: 'A Torre de Galhos',
  description: 'Ordene com sort_values (várias colunas e direções), pegue o top N com nlargest/nsmallest e crie rankings com rank.',
  narrative: 'Uma torre de galhos retorcidos sobe acima da copa. Cada andar só deixa subir quem chega com sua lista na ordem certa.',
  artKey: 'sort',
  published: true,
  xpReward: 100,
  coinReward: 35,
  boss: knightOfOrder,
  missions: [
    {
      id: 'py-sorting-m1',
      title: 'A Vitrine da Torre',
      briefing: 'Os guardiões da torre querem os produtos do reino do mais caro ao mais barato, e a lista de vendedores organizada por loja.',
      exercises: [
        {
          id: 'py-sorting-m1-e1', kind: 'python', dataset: K, ordered: true,
          prompt: 'Liste name e unit_price de todos os produtos, do mais caro para o mais barato.',
          expectedColumns: ['name', 'unit_price'],
          starter: "resultado = products.sort_values(...)[['name', 'unit_price']]",
          solution: "resultado = products.sort_values('unit_price', ascending=False)[['name', 'unit_price']]",
        },
        {
          id: 'py-sorting-m1-e2', kind: 'python', dataset: K, ordered: true,
          prompt: 'Liste seller_id, store_id e hired_on de todos os vendedores, ordenando por store_id crescente e, dentro de cada loja, do contratado mais recente para o mais antigo.',
          expectedColumns: ['seller_id', 'store_id', 'hired_on'],
          starter: "resultado = sellers.sort_values([...], ascending=[...])[['seller_id', 'store_id', 'hired_on']]",
          solution: "resultado = sellers.sort_values(['store_id', 'hired_on'], ascending=[True, False])[['seller_id', 'store_id', 'hired_on']]",
        },
      ],
    },
    {
      id: 'py-sorting-m2',
      title: 'Os Extremos',
      briefing: 'Às vezes só interessam as pontas: as maiores vendas de um mês, as menores colheitas da floresta.',
      exercises: [
        {
          id: 'py-sorting-m2-e1', kind: 'python', dataset: K, ordered: true,
          prompt: 'Mostre sale_id e total das 3 maiores vendas de abril de 2026, da maior para a menor (use nlargest).',
          expectedColumns: ['sale_id', 'total'],
          starter: "abril = sales[sales['sale_date'].dt.month == 4]\nresultado = abril.nlargest(...)[['sale_id', 'total']]",
          solution: "abril = sales[(sales['sale_date'] >= '2026-04-01') & (sales['sale_date'] < '2026-05-01')]\nresultado = abril.nlargest(3, 'total')[['sale_id', 'total']]",
        },
        {
          id: 'py-sorting-m2-e2', kind: 'python', dataset: F, ordered: true,
          prompt: 'Na floresta, mostre harvest_id e kg das 5 colheitas mais leves (menor kg primeiro).',
          expectedColumns: ['harvest_id', 'kg'],
          starter: "resultado = harvests.nsmallest(...)[['harvest_id', 'kg']]",
          solution: "resultado = harvests.nsmallest(5, 'kg')[['harvest_id', 'kg']]",
        },
      ],
    },
    {
      id: 'py-sorting-m3',
      title: 'O Pódio dos Coletores',
      briefing: 'Rankings com rank mantêm cada linha e dizem sua posição, inclusive dentro de grupos.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-sorting-m3-e1', kind: 'python', dataset: K, difficulty: 'medium',
          prompt: 'Para cada produto, mostre product_id e sua posição (posicao) no ranking de preço dentro da própria categoria (1 = mais caro da categoria).',
          expectedColumns: ['product_id', 'posicao'],
          starter: "products['posicao'] = products.groupby('category')['unit_price'].rank(...)\nresultado = products[['product_id', 'posicao']]",
          solution: "products['posicao'] = products.groupby('category')['unit_price'].rank(ascending=False)\nresultado = products[['product_id', 'posicao']]",
        },
        {
          id: 'py-sorting-m3-e2', kind: 'python', dataset: F, ordered: true, difficulty: 'hard',
          prompt: 'Calcule o valor total colhido (soma de value) por coletor e devolva collector_id, total e posicao (1 = maior total), ordenado pela posição.',
          expectedColumns: ['collector_id', 'total', 'posicao'],
          starter: "t = harvests.groupby('collector_id', as_index=False)['value'].sum()\n# crie a posição e ordene\nresultado = ...",
          solution: "t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'total'})\nt['posicao'] = t['total'].rank(ascending=False).astype(int)\nresultado = t.sort_values('posicao')",
        },
      ],
    },
  ],
  exam: exam('py-sorting', [
    { prompt: 'sort_values devolve um novo DataFrame. Por que df.sort_values("total") sozinho parece "não funcionar"?', options: ['Porque precisa de ascending=True', 'Porque o resultado não foi atribuído a nenhuma variável', 'Porque só ordena o índice', 'Porque só funciona com números'], correct: 1, skill: 'Imutabilidade', explanation: 'Sem atribuição (ou inplace=True), o DataFrame original continua igual.' },
    { prompt: 'Qual chamada ordena por loja crescente e, dentro dela, por total decrescente?', options: ['sort_values(["store_id", "total"], ascending=False)', 'sort_values("store_id").sort_values("total")', 'sort_values(["store_id", "total"], ascending=[True, False])', 'sort_index(["store_id", "total"])'], correct: 2, skill: 'Ordenação composta', explanation: 'ascending aceita uma lista com uma direção para cada coluna.' },
    { prompt: 'Três vendas empatam no maior valor. Qual método de rank dá 1, 1, 1 e depois 2?', options: ['method="min"', 'method="first"', 'method="average"', 'method="dense"'], correct: 3, skill: 'rank', explanation: 'dense não pula posições após empates; min daria 1, 1, 1, 4 e average daria 2, 2, 2, 4.' },
    { prompt: 'df.nlargest(3, "total") equivale a:', options: ['df.sort_values("total", ascending=False).head(3)', 'df.sort_values("total").head(3)', 'df["total"].max(3)', 'df.head(3).sort_values("total")'], correct: 0, skill: 'Top N', explanation: 'nlargest ordena de forma decrescente pela coluna e pega as primeiras n linhas, de forma mais eficiente.' },
    { prompt: 'Depois de ordenar, o índice ficou embaralhado (7, 2, 15...). Como renumerar de 0 a n-1?', options: ['df.sort_index()', 'df.reindex()', 'df.reset_index(drop=True)', 'df.index.sort()'], correct: 2, skill: 'Índice', explanation: 'reset_index(drop=True) descarta o índice antigo e cria um novo sequencial.' },
  ]),
}

// ---------------------------------------------------------------------------
// 5. GroupBy
// ---------------------------------------------------------------------------
const groupby: StageDef = {
  id: 'py-groupby',
  name: 'GROUPBY',
  subtitle: 'O Conselho das Árvores',
  description: 'Resuma dados com groupby, agg, named aggregation, várias chaves e transform.',
  narrative: 'As árvores mais antigas não falam de folhas soltas, só de florestas inteiras. No Conselho, cada número é um resumo de muitos.',
  artKey: 'sigma',
  published: true,
  xpReward: 110,
  coinReward: 38,
  boss: aggregatorAutomaton,
  missions: [
    {
      id: 'py-groupby-m1',
      title: 'Os Totais do Conselho',
      briefing: 'O Conselho quer números por loja do reino e por zona da floresta.',
      exercises: [
        {
          id: 'py-groupby-m1-e1', kind: 'python', dataset: K,
          prompt: 'Para cada store_id, mostre o faturamento (soma de total).',
          expectedColumns: ['store_id', 'faturamento'],
          starter: "resultado = sales.groupby('store_id')['total']...",
          solution: "resultado = sales.groupby('store_id', as_index=False)['total'].sum()\nresultado.columns = ['store_id', 'faturamento']",
        },
        {
          id: 'py-groupby-m1-e2', kind: 'python', dataset: F,
          prompt: 'Para cada zona (zone) de harvests, mostre a quantidade de colheitas (qtd).',
          expectedColumns: ['zone', 'qtd'],
          starter: "resultado = harvests.groupby('zone')...",
          solution: "resultado = harvests.groupby('zone').size().reset_index(name='qtd')",
        },
      ],
    },
    {
      id: 'py-groupby-m2',
      title: 'Várias Medidas de Uma Vez',
      briefing: 'Um relatório de verdade mostra várias métricas lado a lado, com nomes claros.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-groupby-m2-e1', kind: 'python', dataset: K, difficulty: 'medium',
          prompt: 'Para cada product_id, mostre as unidades vendidas (soma de quantity) e o ticket médio (média de total), nessa ordem de colunas: product_id, unidades, ticket_medio.',
          expectedColumns: ['product_id', 'unidades', 'ticket_medio'],
          starter: "resultado = sales.groupby('product_id').agg(\n    unidades=('quantity', 'sum'),\n    ticket_medio=...,\n)",
          solution: "resultado = sales.groupby('product_id').agg(unidades=('quantity', 'sum'), ticket_medio=('total', 'mean'))",
        },
        {
          id: 'py-groupby-m2-e2', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Com named aggregation, para cada species_id de harvests mostre kg_total (soma de kg), valor_total (soma de value) e colheitas (quantidade de linhas).',
          expectedColumns: ['species_id', 'kg_total', 'valor_total', 'colheitas'],
          starter: "resultado = harvests.groupby('species_id').agg(\n    kg_total=...,\n    valor_total=...,\n    colheitas=...,\n)",
          solution: "resultado = harvests.groupby('species_id').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'), colheitas=('harvest_id', 'count'))",
        },
      ],
    },
    {
      id: 'py-groupby-m3',
      title: 'Grupos Dentro de Grupos',
      briefing: 'O Conselho quer descer um nível: coletor por zona, e o peso de cada colheita no total do seu coletor.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'py-groupby-m3-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Para cada combinação de collector_id e zone, mostre o valor total colhido (valor). Uma linha por combinação existente.',
          expectedColumns: ['collector_id', 'zone', 'valor'],
          starter: "resultado = harvests.groupby([...], as_index=False)['value'].sum()",
          solution: "resultado = harvests.groupby(['collector_id', 'zone'], as_index=False)['value'].sum()\nresultado.columns = ['collector_id', 'zone', 'valor']",
        },
        {
          id: 'py-groupby-m3-e2', kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Para cada colheita, mostre harvest_id e pct_do_coletor: quanto o value dela representa (de 0 a 100) do valor total colhido pelo mesmo coletor. Use transform para manter uma linha por colheita.',
          expectedColumns: ['harvest_id', 'pct_do_coletor'],
          starter: "total_coletor = harvests.groupby('collector_id')['value'].transform(...)\nharvests['pct_do_coletor'] = ...\nresultado = harvests[['harvest_id', 'pct_do_coletor']]",
          solution: "total = harvests.groupby('collector_id')['value'].transform('sum')\nharvests['pct_do_coletor'] = 100 * harvests['value'] / total\nresultado = harvests[['harvest_id', 'pct_do_coletor']]",
        },
      ],
    },
  ],
  exam: exam('py-groupby', [
    { prompt: 'Qual é a diferença entre groupby(...).size() e groupby(...)["col"].count()?', options: ['size conta todas as linhas do grupo; count ignora os nulos da coluna', 'São idênticos sempre', 'count conta linhas; size soma valores', 'size só funciona com uma chave'], correct: 0, skill: 'Contagens', explanation: 'count desconsidera NaN da coluna escolhida, enquanto size conta linhas, com ou sem nulos.' },
    { prompt: 'Qual é a vantagem de .agg(total=("value", "sum"), media=("value", "mean"))?', options: ['Ordena o resultado', 'Remove nulos automaticamente', 'Dá nomes claros às colunas resultantes em uma única chamada', 'É a única forma de agrupar por duas colunas'], correct: 2, skill: 'Named aggregation', explanation: 'Named aggregation define nome, coluna de origem e função de uma vez, evitando colunas MultiIndex.' },
    { prompt: 'Você quer o total do coletor repetido em cada linha da colheita, sem reduzir o DataFrame. Qual método usar?', options: ['agg', 'apply com reset_index', 'pivot', 'transform'], correct: 3, skill: 'transform', explanation: 'transform devolve um resultado do mesmo tamanho do DataFrame original, alinhado ao índice.' },
    { prompt: 'Depois de groupby("store_id")["total"].sum(), store_id virou índice. Como deixá-lo como coluna?', options: ['.reset_index() ou as_index=False no groupby', '.set_index("store_id")', '.T', '.drop("store_id")'], correct: 0, skill: 'Índice após groupby', explanation: 'reset_index devolve as chaves do índice para colunas; as_index=False faz isso já no groupby.' },
    { prompt: 'Para manter só os coletores com mais de 15 colheitas, mantendo as linhas originais, qual recurso é o mais adequado?', options: ['groupby("collector_id").head(15)', 'groupby("collector_id").filter(lambda g: len(g) > 15)', 'groupby("collector_id").sum() > 15', 'value_counts() > 15'], correct: 1, skill: 'Filtrar grupos', explanation: 'groupby.filter avalia uma condição por grupo e devolve as linhas originais dos grupos aprovados.' },
  ]),
}

// ---------------------------------------------------------------------------
// 6. Limpeza
// ---------------------------------------------------------------------------
const cleaning: StageDef = {
  id: 'py-cleaning',
  name: 'DATA CLEANING',
  subtitle: 'O Pântano dos Registros',
  description: 'Limpe dados reais: nulos, duplicatas, textos com espaços e maiúsculas inconsistentes, categorias escritas de várias formas e números guardados como texto.',
  narrative: 'O caderno de campo da guilda caiu no pântano. As páginas voltaram borradas: nomes tortos, pesos com vírgula, linhas copiadas duas vezes. Nada se analisa antes de limpar.',
  artKey: 'broom',
  published: true,
  xpReward: 120,
  coinReward: 40,
  boss: swampWraith,
  missions: [
    {
      id: 'py-cleaning-m1',
      title: 'Diagnóstico do Caderno',
      briefing: 'O caderno bruto está em field_log. Antes de consertar, meça o estrago: onde faltam dados e quantas linhas foram copiadas.',
      exercises: [
        {
          id: 'py-cleaning-m1-e1', kind: 'python', dataset: F,
          prompt: 'Conte os valores nulos de cada coluna de field_log e devolva um DataFrame com as colunas coluna (nome da coluna) e nulos (quantidade), uma linha por coluna de field_log, inclusive as que têm 0 nulos.',
          expectedColumns: ['coluna', 'nulos'],
          starter: "nulos = field_log.isna().sum()\n# transforme a Series em DataFrame com as colunas coluna e nulos\nresultado = ...",
          solution: "resultado = field_log.isna().sum().rename_axis('coluna').reset_index(name='nulos')",
        },
        {
          id: 'py-cleaning-m1-e2', kind: 'python', dataset: F,
          prompt: 'Remova as linhas duplicadas (cópias exatas) de field_log, preencha quality nula com "sem nota" e conte os registros por quality. Devolva quality e registros.',
          expectedColumns: ['quality', 'registros'],
          starter: "fl = field_log.drop_duplicates()\nfl['quality'] = fl['quality'].fillna(...)\nresultado = ...",
          solution: "fl = field_log.drop_duplicates()\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality').size().reset_index(name='registros')",
        },
      ],
    },
    {
      id: 'py-cleaning-m2',
      title: 'Nomes Tortos',
      briefing: 'Cada coletor escreveu do seu jeito: "AYLA MUSGO", "  Ayla Musgo", "ayla musgo ". Para o computador, são três pessoas diferentes.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-cleaning-m2-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Padronize a coluna collector de field_log (remova espaços nas pontas e use a primeira letra de cada palavra em maiúscula, como "Ayla Musgo"). Remova as duplicatas exatas antes e devolva collector e registros (quantidade de registros por coletor já padronizado).',
          expectedColumns: ['collector', 'registros'],
          starter: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str....\nresultado = ...",
          solution: "fl = field_log.drop_duplicates()\nfl['collector'] = fl['collector'].str.strip().str.title()\nresultado = fl.groupby('collector').size().reset_index(name='registros')",
        },
        {
          id: 'py-cleaning-m2-e2', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'A coluna zone tem variações como " BOSQUE NORTE", "Vale  Sombrio" (dois espaços) e a abreviação "B. Norte". Padronize para os nomes oficiais (Bosque Norte, Vale Sombrio, Clareira Dourada, Pântano Antigo): tire espaços das pontas, troque espaços repetidos por um só, use title case e substitua "B. Norte" por "Bosque Norte". Sem as duplicatas exatas, devolva zone e registros.',
          expectedColumns: ['zone', 'registros'],
          starter: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({...})\nresultado = ...",
          solution: "fl = field_log.drop_duplicates()\nz = fl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title()\nfl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})\nresultado = fl.groupby('zone').size().reset_index(name='registros')",
        },
      ],
    },
    {
      id: 'py-cleaning-m3',
      title: 'Pesos de Barro',
      briefing: 'O peso (kg) foi digitado como texto: "12,5", " 8.0 ", "n/d". Sem convertê-lo, nenhuma soma é possível.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'py-cleaning-m3-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Sem as duplicatas exatas, converta kg de field_log para número: tire os espaços, troque vírgula por ponto e use pd.to_numeric com errors="coerce" (o que não for número vira nulo). Devolva log_id e kg (já numérico), uma linha por registro.',
          expectedColumns: ['log_id', 'kg'],
          starter: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(...), errors='coerce')\nresultado = fl[['log_id', 'kg']]",
          solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl[['log_id', 'kg']]",
        },
        {
          id: 'py-cleaning-m3-e2', kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Pipeline completo: remova duplicatas exatas, converta kg para número (como na missão anterior), descarte os registros sem kg válido e padronize species para o formato do catálogo (sem espaços nas pontas e só a primeira letra maiúscula, ex.: "Erva-de-orvalho"). Devolva species e kg_total (soma de kg por espécie).',
          expectedColumns: ['species', 'kg_total'],
          starter: "fl = field_log.drop_duplicates()\n# 1) kg numérico  2) dropna  3) species padronizada  4) groupby\nresultado = ...",
          solution: "fl = field_log.drop_duplicates()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl = fl.dropna(subset=['kg'])\nfl['species'] = fl['species'].str.strip().str.capitalize()\nresultado = fl.groupby('species', as_index=False)['kg'].sum()\nresultado.columns = ['species', 'kg_total']",
        },
      ],
    },
  ],
  exam: exam('py-cleaning', [
    { prompt: 'pd.to_numeric(df["kg"]) falha com "Unable to parse string n/d". Qual opção transforma valores inválidos em NaN?', options: ['errors="ignore"', 'downcast="float"', 'errors="coerce"', 'errors="raise"'], correct: 2, skill: 'Conversão de tipos', explanation: 'errors="coerce" converte o que der e transforma o resto em NaN, que depois pode ser tratado com dropna ou fillna.' },
    { prompt: 'df.drop_duplicates() sem argumentos remove:', options: ['Linhas com o mesmo valor na primeira coluna', 'Linhas idênticas em todas as colunas, mantendo a primeira ocorrência', 'Todas as ocorrências de linhas repetidas', 'Colunas repetidas'], correct: 1, skill: 'Duplicatas', explanation: 'O padrão compara todas as colunas e keep="first"; use subset para comparar só algumas.' },
    { prompt: 'Uma coluna de cidade tem "Eldoria", "eldoria " e " ELDORIA". Qual cadeia padroniza tudo para "Eldoria"?', options: ['.str.upper()', '.str.replace(" ", "")', '.str.lower().str.title()', '.str.strip().str.title()'], correct: 3, skill: 'Padronização de texto', explanation: 'strip remove espaços das pontas e title deixa a primeira letra de cada palavra maiúscula.' },
    { prompt: 'Faltam notas de qualidade em 10% dos registros. Por que preencher com "sem nota" pode ser melhor do que apagar essas linhas?', options: ['Porque preserva os outros dados do registro (kg, coletor) e deixa a ausência explícita na análise', 'Porque fillna é mais rápido que dropna', 'Porque linhas com nulo não podem ser apagadas', 'Porque o pandas exige'], correct: 0, skill: 'Tratamento de nulos', explanation: 'Apagar linhas descarta informação válida das outras colunas; marcar a ausência mantém o volume e a transparência.' },
    { prompt: 'Depois de df.dropna(subset=["kg"]), quantas linhas são removidas?', options: ['Todas as linhas com qualquer nulo', 'Nenhuma: subset só reordena', 'Apenas as linhas em que kg é nulo', 'Apenas a coluna kg'], correct: 2, skill: 'Nulos', explanation: 'subset limita a verificação de nulos às colunas indicadas.' },
  ]),
}

// ---------------------------------------------------------------------------
// 7. Merge
// ---------------------------------------------------------------------------
const merge: StageDef = {
  id: 'py-merge',
  name: 'MERGE & CONCAT',
  subtitle: 'A Ponte das Raízes',
  description: 'Junte tabelas com merge (inner, left, indicator), encontre registros órfãos e empilhe períodos com concat.',
  narrative: 'Debaixo da terra, raízes de árvores diferentes se entrelaçam e trocam seiva. Quem domina as junções enxerga a floresta inteira como um único organismo.',
  artKey: 'merge',
  published: true,
  xpReward: 125,
  coinReward: 42,
  boss: twoFacedMask,
  missions: [
    {
      id: 'py-merge-m1',
      title: 'Raízes Entrelaçadas',
      briefing: 'As vendas sabem o product_id, mas o relatório precisa do nome. As colheitas sabem o collector_id, mas a guilda quer saber quem é quem.',
      exercises: [
        {
          id: 'py-merge-m1-e1', kind: 'python', dataset: K,
          prompt: 'Junte sales com products e devolva sale_id, o nome do produto (name) e a category de cada venda.',
          expectedColumns: ['sale_id', 'name', 'category'],
          starter: "m = sales.merge(products[[...]], on='product_id')\nresultado = m[['sale_id', 'name', 'category']]",
          solution: "m = sales.merge(products[['product_id', 'name', 'category']], on='product_id')\nresultado = m[['sale_id', 'name', 'category']]",
        },
        {
          id: 'py-merge-m1-e2', kind: 'python', dataset: F,
          prompt: 'Junte harvests com collectors e devolva harvest_id, o nome do coletor (name) e a guild.',
          expectedColumns: ['harvest_id', 'name', 'guild'],
          starter: "m = harvests.merge(collectors, on=...)\nresultado = ...",
          solution: "m = harvests.merge(collectors, on='collector_id')\nresultado = m[['harvest_id', 'name', 'guild']]",
        },
      ],
    },
    {
      id: 'py-merge-m2',
      title: 'Quem Ficou de Fora',
      briefing: 'Um merge interno esconde quem não tem par. O mestre quer ver o coletor que nunca colheu e as colheitas de espécies fora do catálogo.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-merge-m2-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Para TODOS os coletores de collectors, mostre collector_id, name e colheitas (quantidade de colheitas em harvests). Quem não colheu nada deve aparecer com 0.',
          expectedColumns: ['collector_id', 'name', 'colheitas'],
          starter: "qtd = harvests.groupby('collector_id').size().reset_index(name='colheitas')\nm = collectors.merge(qtd, on='collector_id', how=...)\nresultado = ...",
          solution: "qtd = harvests.groupby('collector_id').size().reset_index(name='colheitas')\nm = collectors.merge(qtd, on='collector_id', how='left')\nm['colheitas'] = m['colheitas'].fillna(0)\nresultado = m[['collector_id', 'name', 'colheitas']]",
        },
        {
          id: 'py-merge-m2-e2', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Encontre as colheitas cujo species_id não existe no catálogo species (dica: merge com how="left" e indicator=True). Devolva harvest_id e species_id.',
          expectedColumns: ['harvest_id', 'species_id'],
          starter: "m = harvests.merge(species, on='species_id', how='left', indicator=True)\nresultado = ...",
          solution: "m = harvests.merge(species, on='species_id', how='left', indicator=True)\nresultado = m[m['_merge'] == 'left_only'][['harvest_id', 'species_id']]",
        },
      ],
    },
    {
      id: 'py-merge-m3',
      title: 'Um Só Registro',
      briefing: 'O arquivo de 2025 (harvests_2025) tem as mesmas colunas de harvests. E o reino quer cruzar três tabelas de uma vez.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'py-merge-m3-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Empilhe harvests_2025 e harvests com pd.concat e calcule, para cada collector_id, o valor total (soma de value) somando os dois períodos. Devolva collector_id e valor_total.',
          expectedColumns: ['collector_id', 'valor_total'],
          starter: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\nresultado = ...",
          solution: "todas = pd.concat([harvests_2025, harvests], ignore_index=True)\nresultado = todas.groupby('collector_id', as_index=False)['value'].sum()\nresultado.columns = ['collector_id', 'valor_total']",
        },
        {
          id: 'py-merge-m3-e2', kind: 'python', dataset: K, difficulty: 'hard',
          prompt: 'No reino, junte sales, stores e products para calcular o faturamento (soma de total) por region da loja e category do produto. Devolva region, category e faturamento, uma linha por combinação existente.',
          expectedColumns: ['region', 'category', 'faturamento'],
          starter: "m = (sales\n     .merge(stores[['store_id', 'region']], on='store_id')\n     .merge(...))\nresultado = ...",
          solution: "m = sales.merge(stores[['store_id', 'region']], on='store_id').merge(products[['product_id', 'category']], on='product_id')\nresultado = m.groupby(['region', 'category'], as_index=False)['total'].sum()\nresultado.columns = ['region', 'category', 'faturamento']",
        },
      ],
    },
  ],
  exam: exam('py-merge', [
    { prompt: 'Qual how do merge mantém todas as linhas da tabela da esquerda, com NaN onde não há par?', options: ['inner', 'left', 'outer', 'cross'], correct: 1, skill: 'Tipos de merge', explanation: 'how="left" preserva a tabela da esquerda inteira; inner mantém só as chaves presentes nas duas.' },
    { prompt: 'Após um merge, o total de vendas ficou maior do que o total da tabela sales. Qual é a causa mais provável?', options: ['A chave da tabela da direita tem valores repetidos e multiplicou as linhas', 'O merge arredondou os valores', 'Faltou indicator=True', 'O merge foi left'], correct: 0, skill: 'Fan-out', explanation: 'Chaves duplicadas do lado direito geram uma linha para cada par; use validate="many_to_one" para pegar isso cedo.' },
    { prompt: 'As duas tabelas têm uma coluna name. Como o pandas resolve o conflito no merge?', options: ['Dá erro', 'Mantém só a da esquerda', 'Cria name_x e name_y (personalizáveis com suffixes)', 'Concatena os textos'], correct: 2, skill: 'Colunas homônimas', explanation: 'Colunas repetidas que não são chave recebem sufixos; suffixes=("_loja", "_produto") deixa os nomes claros.' },
    { prompt: 'Você quer empilhar as vendas de janeiro e fevereiro, que têm as mesmas colunas. Qual operação?', options: ['merge com how="outer"', 'join no índice', 'pivot_table', 'pd.concat([jan, fev], ignore_index=True)'], correct: 3, skill: 'concat', explanation: 'concat empilha linhas (axis=0); merge combina colunas a partir de chaves.' },
    { prompt: 'As chaves se chamam customer_id de um lado e client_id do outro. Como fazer o merge?', options: ['merge(on="customer_id")', 'merge(left_on="customer_id", right_on="client_id")', 'Renomear não é possível', 'merge(how="cross")'], correct: 1, skill: 'Chaves com nomes diferentes', explanation: 'left_on e right_on indicam a chave de cada lado quando os nomes diferem.' },
  ]),
}

// ---------------------------------------------------------------------------
// 8. Datas
// ---------------------------------------------------------------------------
const dates: StageDef = {
  id: 'py-dates',
  name: 'DATES & TIME',
  subtitle: 'O Relógio de Seiva',
  description: 'Trabalhe com datas: acessor .dt, períodos mensais, resample semanal e diferenças entre datas (prazos de entrega).',
  narrative: 'No tronco do Relógio de Seiva, cada anel é um mês e cada gota é um dia. Os alquimistas cobram prazos, e a seiva nunca mente sobre o tempo.',
  artKey: 'clock',
  published: true,
  xpReward: 130,
  coinReward: 44,
  boss: sapSerpent,
  missions: [
    {
      id: 'py-dates-m1',
      title: 'Os Anéis do Tronco',
      briefing: 'Extrair partes de uma data (mês, dia da semana) é o primeiro passo para enxergar sazonalidade.',
      exercises: [
        {
          id: 'py-dates-m1-e1', kind: 'python', dataset: K,
          prompt: 'Calcule o faturamento (soma de total) de sales por número do mês de sale_date (1 a 6). Devolva mes e faturamento.',
          expectedColumns: ['mes', 'faturamento'],
          starter: "sales['mes'] = sales['sale_date'].dt....\nresultado = ...",
          solution: "sales['mes'] = sales['sale_date'].dt.month\nresultado = sales.groupby('mes', as_index=False)['total'].sum()\nresultado.columns = ['mes', 'faturamento']",
        },
        {
          id: 'py-dates-m1-e2', kind: 'python', dataset: F,
          prompt: 'Conte as colheitas de harvests por dia da semana de harvest_date, usando o número do dia (0 = segunda, 6 = domingo, como em dt.dayofweek). Devolva dia_semana e colheitas.',
          expectedColumns: ['dia_semana', 'colheitas'],
          starter: "harvests['dia_semana'] = harvests['harvest_date'].dt....\nresultado = ...",
          solution: "harvests['dia_semana'] = harvests['harvest_date'].dt.dayofweek\nresultado = harvests.groupby('dia_semana').size().reset_index(name='colheitas')",
        },
      ],
    },
    {
      id: 'py-dates-m2',
      title: 'Meses e Semanas',
      briefing: 'Para relatórios, o tempo é agrupado em períodos: meses no formato "AAAA-MM" e semanas fechadas no domingo.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-dates-m2-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Calcule o valor colhido (soma de value) por mês de harvest_date, com o mês como texto no formato "AAAA-MM" (ex.: "2026-01"; dt.to_period("M") ou dt.strftime("%Y-%m")). Devolva mes e valor.',
          expectedColumns: ['mes', 'valor'],
          starter: "harvests['mes'] = harvests['harvest_date'].dt.to_period('M')\nresultado = ...",
          solution: "harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')\nresultado = harvests.groupby('mes', as_index=False)['value'].sum()\nresultado.columns = ['mes', 'valor']",
        },
        {
          id: 'py-dates-m2-e2', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Use resample semanal ("W", semanas terminando no domingo) sobre ordered_on de orders para somar amount por semana. Devolva semana (a data do domingo que fecha a semana) e total, incluindo semanas sem pedidos com total 0.',
          expectedColumns: ['semana', 'total'],
          starter: "resultado = orders.resample('W', on='ordered_on')['amount']...",
          solution: "resultado = orders.resample('W', on='ordered_on')['amount'].sum().reset_index()\nresultado.columns = ['semana', 'total']",
        },
      ],
    },
    {
      id: 'py-dates-m3',
      title: 'Prazos dos Alquimistas',
      briefing: 'Os alquimistas cobram rapidez. Quanto tempo cada pedido entregue levou entre o pedido e a entrega?',
      difficulty: 'hard',
      exercises: [
        {
          id: 'py-dates-m3-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Para os pedidos entregues (status "entregue"), calcule em dias inteiros o tempo entre ordered_on e delivered_on. Devolva order_id e dias.',
          expectedColumns: ['order_id', 'dias'],
          starter: "e = orders[orders['status'] == 'entregue'].copy()\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt....\nresultado = ...",
          solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e[['order_id', 'dias']]",
        },
        {
          id: 'py-dates-m3-e2', kind: 'python', dataset: F, difficulty: 'hard', ordered: true,
          prompt: 'Para os pedidos entregues, calcule o prazo médio de entrega em dias (delivered_on - ordered_on) por client. Devolva client e media_dias, do cliente mais rápido (menor média) para o mais lento.',
          expectedColumns: ['client', 'media_dias'],
          starter: "e = orders[orders['status'] == 'entregue'].copy()\n# calcule os dias, agrupe por client e ordene\nresultado = ...",
          solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days\nresultado = e.groupby('client', as_index=False)['dias'].mean().sort_values('dias')\nresultado.columns = ['client', 'media_dias']",
        },
      ],
    },
  ],
  exam: exam('py-dates', [
    { prompt: 'A coluna data foi lida como texto (dtype object). O que fazer antes de usar .dt.month?', options: ['df["data"].astype(int)', 'df["data"] = pd.to_datetime(df["data"])', 'df["data"].str.month', 'Nada, .dt funciona com texto'], correct: 1, skill: 'Conversão de datas', explanation: 'O acessor .dt só existe em colunas datetime; pd.to_datetime faz a conversão.' },
    { prompt: '(entrega - pedido) entre duas colunas datetime resulta em quê?', options: ['Um número de dias (int)', 'Um texto', 'Um Timedelta; use .dt.days para obter os dias inteiros', 'Uma nova data'], correct: 2, skill: 'Diferença entre datas', explanation: 'A subtração gera timedelta64; .dt.days extrai a parte de dias.' },
    { prompt: 'Qual é a diferença entre agrupar por dt.month e por dt.to_period("M")?', options: ['dt.month junta meses de anos diferentes (jan/2025 e jan/2026); to_period mantém ano e mês', 'Não há diferença', 'to_period só funciona com resample', 'dt.month é mais preciso'], correct: 0, skill: 'Períodos', explanation: 'O número do mês ignora o ano; períodos mensais preservam a linha do tempo.' },
    { prompt: 'df.resample("W", on="data")["valor"].sum() devolve uma linha para uma semana sem nenhum registro?', options: ['Não, semanas vazias são omitidas', 'Sim, com NaN obrigatoriamente', 'Só se usar fill_value', 'Sim, com soma 0, porque resample cria a grade contínua de períodos'], correct: 3, skill: 'resample', explanation: 'resample gera todos os períodos entre a primeira e a última data; groupby por semana só gera as semanas existentes.' },
    { prompt: 'Para filtrar pedidos feitos nos últimos 30 dias até 2026-06-30, qual condição é correta?', options: ['df["ordered_on"] > 30', 'df["ordered_on"].dt.day <= 30', 'df["ordered_on"] >= pd.Timestamp("2026-06-30") - pd.Timedelta(days=30)', 'df["ordered_on"].between(30, "2026-06-30")'], correct: 2, skill: 'Janelas de tempo', explanation: 'Subtrair um Timedelta de uma data de referência cria o limite da janela.' },
  ]),
}

// ---------------------------------------------------------------------------
// 9. Reshape
// ---------------------------------------------------------------------------
const reshape: StageDef = {
  id: 'py-reshape',
  name: 'RESHAPE',
  subtitle: 'O Tear das Formas',
  description: 'Mude o formato das tabelas: pivot_table (longo para largo), melt (largo para longo) e crosstab, inclusive com percentuais.',
  narrative: 'Numa caverna de cipós, um tear antigo tece os mesmos fios em formas diferentes. A informação não muda; muda a forma como ela é lida.',
  artKey: 'pivot',
  published: true,
  xpReward: 140,
  coinReward: 46,
  boss: loomGolem,
  missions: [
    {
      id: 'py-reshape-m1',
      title: 'Do Longo ao Largo',
      briefing: 'O Conselho lê melhor uma matriz: uma linha por zona ou categoria e uma coluna por mês ou loja.',
      exercises: [
        {
          id: 'py-reshape-m1-e1', kind: 'python', dataset: F,
          prompt: 'Monte uma pivot_table de harvests com uma linha por zone e uma coluna por número do mês de harvest_date (1 a 6), com a soma de value e 0 onde não houver colheita. Colunas: zone, 1, 2, 3, 4, 5, 6.',
          expectedColumns: ['zone', '1', '2', '3', '4', '5', '6'],
          starter: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc=..., fill_value=0)",
          solution: "harvests['mes'] = harvests['harvest_date'].dt.month\nresultado = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0)",
        },
        {
          id: 'py-reshape-m1-e2', kind: 'python', dataset: K,
          prompt: 'No reino, junte sales e products e monte uma pivot_table com uma linha por category e uma coluna por store_id (1 a 6), com a soma de quantity (0 onde não houver venda). Colunas: category, 1, 2, 3, 4, 5, 6.',
          expectedColumns: ['category', '1', '2', '3', '4', '5', '6'],
          starter: "m = sales.merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(...)",
          solution: "m = sales.merge(products[['product_id', 'category']], on='product_id')\nresultado = m.pivot_table(index='category', columns='store_id', values='quantity', aggfunc='sum', fill_value=0)",
        },
      ],
    },
    {
      id: 'py-reshape-m2',
      title: 'Do Largo ao Longo',
      briefing: 'Ferramentas de BI e gráficos preferem o formato longo: uma linha por observação.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'py-reshape-m2-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Transforme orders em um log de eventos com melt: uma linha por pedido e evento, com as colunas order_id, evento (o nome da coluna de origem: ordered_on, shipped_on ou delivered_on) e data. Descarte os eventos sem data.',
          expectedColumns: ['order_id', 'evento', 'data'],
          starter: "resultado = orders.melt(id_vars='order_id', value_vars=[...], var_name='evento', value_name='data')",
          solution: "m = orders.melt(id_vars='order_id', value_vars=['ordered_on', 'shipped_on', 'delivered_on'], var_name='evento', value_name='data')\nresultado = m.dropna(subset=['data'])",
        },
        {
          id: 'py-reshape-m2-e2', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Para cada collector_id de harvests, calcule kg_total (soma de kg) e valor_total (soma de value) e depois use melt para deixar no formato longo: collector_id, metrica ("kg_total" ou "valor_total") e valor.',
          expectedColumns: ['collector_id', 'metrica', 'valor'],
          starter: "largo = harvests.groupby('collector_id', as_index=False).agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))\nresultado = largo.melt(...)",
          solution: "largo = harvests.groupby('collector_id', as_index=False).agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))\nresultado = largo.melt(id_vars='collector_id', var_name='metrica', value_name='valor')",
        },
      ],
    },
    {
      id: 'py-reshape-m3',
      title: 'Tabelas Cruzadas',
      briefing: 'crosstab conta combinações de duas categorias e pode mostrar a participação de cada uma.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'py-reshape-m3-e1', kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Com pd.crosstab, conte os pedidos de orders por client (linhas) e status (colunas). Colunas: client, cancelado, em trânsito, entregue, pendente.',
          expectedColumns: ['client', 'cancelado', 'em trânsito', 'entregue', 'pendente'],
          starter: "resultado = pd.crosstab(orders['client'], ...)",
          solution: "resultado = pd.crosstab(orders['client'], orders['status'])",
        },
        {
          id: 'py-reshape-m3-e2', kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Junte harvests com collectors e monte um crosstab de zone (linhas) por guild (colunas) com o percentual (0 a 100) das colheitas de cada zona feitas por cada guilda; cada linha soma 100. Colunas: zone, Copa, Musgo, Raiz.',
          expectedColumns: ['zone', 'Copa', 'Musgo', 'Raiz'],
          starter: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = pd.crosstab(m['zone'], m['guild'], normalize=...) * 100",
          solution: "m = harvests.merge(collectors[['collector_id', 'guild']], on='collector_id')\nresultado = pd.crosstab(m['zone'], m['guild'], normalize='index') * 100",
        },
      ],
    },
  ],
  exam: exam('py-reshape', [
    { prompt: 'Qual é a diferença entre pivot e pivot_table?', options: ['pivot_table agrega valores repetidos (aggfunc); pivot falha se houver combinações duplicadas', 'pivot é mais nova', 'pivot_table não aceita fill_value', 'Não há diferença'], correct: 0, skill: 'pivot vs pivot_table', explanation: 'pivot só reorganiza e exige pares únicos; pivot_table agrega com aggfunc (média por padrão).' },
    { prompt: 'Qual função faz o caminho inverso do pivot, levando colunas para linhas?', options: ['stack_table', 'crosstab', 'explode', 'melt'], correct: 3, skill: 'melt', explanation: 'melt transforma colunas em pares (variável, valor), gerando o formato longo.' },
    { prompt: 'Qual é o aggfunc padrão do pivot_table?', options: ['sum', 'count', 'mean', 'first'], correct: 2, skill: 'pivot_table', explanation: 'Sem aggfunc, pivot_table calcula a média; para totais, informe aggfunc="sum".' },
    { prompt: 'pd.crosstab(df["zona"], df["guilda"], normalize="index") faz o quê?', options: ['Cada linha passa a somar 1 (proporção dentro de cada zona)', 'Cada coluna passa a somar 1', 'A tabela inteira soma 1', 'Remove linhas vazias'], correct: 0, skill: 'crosstab', explanation: 'normalize="index" divide cada célula pelo total da sua linha; "columns" pela coluna; True pelo total geral.' },
    { prompt: 'Por que o formato longo costuma ser preferido para alimentar gráficos e ferramentas de BI?', options: ['Ocupa menos memória sempre', 'Cada linha é uma observação e cada coluna uma variável, o que facilita filtrar, agrupar e plotar', 'Porque o Excel exige', 'Porque não aceita nulos'], correct: 1, skill: 'Tidy data', explanation: 'Dados "tidy" permitem que a mesma tabela seja agrupada e filtrada por qualquer dimensão sem reescrever colunas.' },
  ]),
}

// ---------------------------------------------------------------------------
// 10. Final
// ---------------------------------------------------------------------------
const finalStage: StageDef = {
  id: 'py-final',
  name: 'PANDAS FINAL',
  subtitle: 'O Coração da Floresta',
  description: 'Missões de negócio de ponta a ponta, sem dica de técnica: receita líquida, clientes, crescimento, curva ABC e níveis de serviço.',
  narrative: 'No centro da Floresta Viva pulsa um coração de dados. Ele só se abre para quem transforma registros brutos em respostas que o Conselho pode usar para decidir.',
  artKey: 'crown',
  published: true,
  xpReward: 150,
  coinReward: 50,
  boss: pythonFinalBoss,
  nightmare: pythonNightmare,
  missions: [
    {
      id: 'py-final-m1',
      title: 'A Verdade do Caixa',
      briefing: 'O tesoureiro do reino quer saber quanto cada loja realmente ganhou depois das devoluções, e quem são os clientes que sustentam o caixa.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'py-final-m1-e1', kind: 'python', dataset: K, difficulty: 'hard',
          prompt: 'Para cada store_id, calcule a receita líquida: soma de total das vendas menos a soma dos reembolsos (refund de returns) das vendas daquela loja. Lojas sem devolução descontam 0. Devolva store_id e receita_liquida.',
          expectedColumns: ['store_id', 'receita_liquida'],
          starter: "# returns.refund se liga a sales por sale_id\nresultado = ...",
          solution: "bruto = sales.groupby('store_id')['total'].sum()\ndev = returns.merge(sales[['sale_id', 'store_id']], on='sale_id').groupby('store_id')['refund'].sum()\nresultado = (bruto - dev.reindex(bruto.index, fill_value=0)).rename('receita_liquida').reset_index()",
        },
        {
          id: 'py-final-m1-e2', kind: 'python', dataset: K, difficulty: 'hard',
          prompt: 'Para cada cliente que comprou, monte o perfil: customer_id, compras (quantidade de vendas), total (soma de total) e ultima_compra (data da compra mais recente, sale_date).',
          expectedColumns: ['customer_id', 'compras', 'total', 'ultima_compra'],
          starter: "resultado = sales.groupby('customer_id').agg(...)",
          solution: "resultado = sales.groupby('customer_id').agg(compras=('sale_id', 'count'), total=('total', 'sum'), ultima_compra=('sale_date', 'max'))",
        },
      ],
    },
    {
      id: 'py-final-m2',
      title: 'O Pulso da Floresta',
      briefing: 'A guilda quer entender a tendência da colheita mês a mês e qual espécie lidera em cada zona.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'py-final-m2-e1', kind: 'python', dataset: F, difficulty: 'hard', ordered: true,
          prompt: 'Calcule o valor colhido (soma de value) por mês de harvest_date (texto "AAAA-MM") e o crescimento percentual em relação ao mês anterior (crescimento_pct, em pontos percentuais: 25 significa +25% e pode ser negativo; no primeiro mês fica nulo). Devolva mes, valor e crescimento_pct em ordem cronológica.',
          expectedColumns: ['mes', 'valor', 'crescimento_pct'],
          starter: "harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')\nm = harvests.groupby('mes', as_index=False)['value'].sum()\nresultado = ...",
          solution: "harvests['mes'] = harvests['harvest_date'].dt.strftime('%Y-%m')\nm = harvests.groupby('mes', as_index=False)['value'].sum().sort_values('mes')\nm['crescimento_pct'] = m['value'].pct_change() * 100\nresultado = m\nresultado.columns = ['mes', 'valor', 'crescimento_pct']",
        },
        {
          id: 'py-final-m2-e2', kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Para cada zone, descubra o species_id com maior valor colhido (soma de value) naquela zona. Devolva zone e species_id (uma linha por zona).',
          expectedColumns: ['zone', 'species_id'],
          starter: "t = harvests.groupby(['zone', 'species_id'], as_index=False)['value'].sum()\nresultado = ...",
          solution: "t = harvests.groupby(['zone', 'species_id'], as_index=False)['value'].sum()\nresultado = t.loc[t.groupby('zone')['value'].idxmax(), ['zone', 'species_id']]",
        },
      ],
    },
    {
      id: 'py-final-m3',
      title: 'Decisões do Conselho',
      briefing: 'Dois pedidos do Conselho: classificar os produtos do reino pela curva ABC e medir o nível de serviço de entrega de cada alquimista.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'py-final-m3-e1', kind: 'python', dataset: K, difficulty: 'hard',
          prompt: 'Curva ABC: calcule o faturamento (soma de total) por product_id, ordene do maior para o menor e calcule o percentual acumulado do faturamento total. Classe "A" se o acumulado for até 80 (inclusive), "B" se for até 95 (inclusive) e "C" acima disso. Devolva product_id e classe.',
          expectedColumns: ['product_id', 'classe'],
          starter: "f = sales.groupby('product_id', as_index=False)['total'].sum().sort_values('total', ascending=False)\nf['acum'] = ...\nresultado = ...",
          solution: "f = sales.groupby('product_id', as_index=False)['total'].sum().sort_values('total', ascending=False)\nf['acum'] = 100 * f['total'].cumsum() / f['total'].sum()\nf['classe'] = np.select([f['acum'] <= 80, f['acum'] <= 95], ['A', 'B'], default='C')\nresultado = f[['product_id', 'classe']]",
        },
        {
          id: 'py-final-m3-e2', kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Nível de serviço: considerando só os pedidos entregues, calcule por client o percentual (0 a 100) de pedidos entregues em até 10 dias após ordered_on (delivered_on - ordered_on <= 10 dias). Devolva client e pct_no_prazo.',
          expectedColumns: ['client', 'pct_no_prazo'],
          starter: "e = orders[orders['status'] == 'entregue'].copy()\ne['no_prazo'] = ...\nresultado = ...",
          solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['no_prazo'] = (e['delivered_on'] - e['ordered_on']).dt.days <= 10\nresultado = e.groupby('client', as_index=False)['no_prazo'].mean().assign(no_prazo=lambda d: d['no_prazo'] * 100)\nresultado.columns = ['client', 'pct_no_prazo']",
        },
      ],
    },
  ],
  exam: exam('py-final', [
    { prompt: 'O faturamento por categoria, depois de um merge com a tabela de devoluções, ficou maior que o faturamento bruto. O que provavelmente aconteceu?', options: ['O groupby arredondou', 'Vendas com mais de uma devolução foram duplicadas pelo merge antes da soma', 'Faltou sort_values', 'O merge foi inner'], correct: 1, skill: 'Validação de resultados', explanation: 'Agregue cada tabela no nível certo antes de juntar, ou valide a cardinalidade com validate=.' },
    { prompt: 'pct_change() no primeiro período devolve:', options: ['0', '100', 'Um erro', 'NaN, porque não há período anterior'], correct: 3, skill: 'Crescimento', explanation: 'Sem valor anterior não há variação; decida explicitamente se o relatório mostra vazio ou 0.' },
    { prompt: 'Qual é o raciocínio da curva ABC?', options: ['Classificar pelo nome do produto', 'Dar a mesma classe a todos os produtos da categoria', 'Ordenar do maior para o menor faturamento e classificar pelo percentual acumulado do total', 'Dividir os produtos em três grupos de mesmo tamanho'], correct: 2, skill: 'Curva ABC', explanation: 'Poucos itens (classe A) concentram a maior parte do faturamento; o acumulado mostra onde cortar.' },
    { prompt: 'Para achar a espécie líder de cada zona, qual combinação é robusta?', options: ['Agrupar por zona e espécie, depois idxmax (ou sort + head(1)) dentro de cada zona', 'max() da coluna species_id', 'value_counts() de zona', 'drop_duplicates("zone") sem ordenar'], correct: 0, skill: 'Top 1 por grupo', explanation: 'Primeiro agregue no nível zona x espécie; depois escolha a linha de maior valor em cada zona.' },
    { prompt: 'A média de uma coluna booleana (True/False) representa:', options: ['A soma dos True', 'Nada, gera erro', 'A proporção de True', 'O valor mais comum'], correct: 2, skill: 'Proporções', explanation: 'True vale 1 e False vale 0, então a média é a proporção; multiplique por 100 para percentual.' },
  ]),
}

export const pythonForest: CampaignDef = {
  id: 'python-forest',
  subjectId: 'python',
  name: 'Python Forest',
  tagline: 'A floresta guarda dados vivos, mas eles estão emaranhados.',
  narrative:
    'A Floresta Viva cresce sobre camadas de registros: colheitas, catálogos, pedidos de alquimistas e um caderno de campo que caiu no pântano. Armado com Python e pandas, você vai aprender a ler, filtrar, limpar, juntar e remodelar esses dados, enfrentar os guardiões que se escondem entre as raízes e levar ao Conselho respostas que valem decisões.',
  stages: [basics, dataframes, filters, sorting, groupby, cleaning, merge, dates, reshape, finalStage],
}
