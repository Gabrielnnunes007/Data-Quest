import type { AidMap } from '../types.ts'

export default {
  "py-basics-m1-e1": {
    skills: ["py.types"],
    hints: [
      "Você precisa de dois números da tabela harvests: o peso total colhido e quantas colheitas existem.",
      "Uma coluna do DataFrame tem o método .sum(), e len(DataFrame) devolve a quantidade de linhas.",
      "Faça total_kg = harvests['kg'].sum() e n = len(harvests); a média é a divisão real entre os dois.",
    ],
    explanation: "total_kg = harvests['kg'].sum()\nn = len(harvests)\nresultado = total_kg / n\n\nA média é a soma dividida pela quantidade. O operador / faz divisão real; com // você perderia as casas decimais.",
    commonErrors: [
      { solution: "total_kg = harvests['kg'].sum()\nn = len(harvests)\nresultado = total_kg // n", message: "O operador // faz divisão inteira e corta as casas decimais. Para a média use a divisão real, com /." },
    ],
  },
  "py-basics-m1-e2": {
    skills: ["py.comprehension", "py.strings"],
    hints: [
      "Cada elemento da coluna name de species é um texto. O que muda é a forma de cada nome.",
      "Strings têm métodos de transformação; um deles devolve o texto todo em maiúsculas.",
      "Dentro da list comprehension, aplique o método ao nome: [nome.metodo() for nome in species['name']].",
    ],
    explanation: "resultado = [nome.upper() for nome in species['name']]\n\nA list comprehension percorre cada nome e aplica .upper(), que devolve uma nova string em maiúsculas. O resultado é uma lista com um item por espécie.",
    commonErrors: [
      { solution: "resultado = [nome for nome in species['name']]", message: "A lista copia os nomes sem transformar nada. Aplique o método de string que converte para maiúsculas em cada nome." },
    ],
  },
  "py-basics-m1-e3": {
    skills: ["py.types"],
    hints: [
      "A amplitude depende só de dois valores da coluna kg de harvests: o maior e o menor.",
      "Colunas do DataFrame têm os métodos .max() e .min(); a função round(x, 2) arredonda.",
      "Guarde harvests['kg'].max() e harvests['kg'].min() nas variáveis e passe a diferença para round com 2 casas.",
    ],
    explanation: "maior_kg = harvests['kg'].max()\nmenor_kg = harvests['kg'].min()\nresultado = round(maior_kg - menor_kg, 2)\n\nAmplitude é maior menos menor. Guardar cada extremo numa variável deixa o cálculo legível, e o round(..., 2) fixa as casas decimais.",
    commonErrors: [
      { solution: "maior_kg = harvests['kg'].max()\nmenor_kg = harvests['kg'].min()\nresultado = round(maior_kg - harvests['kg'].mean(), 2)", message: "Você subtraiu a média, não o menor valor. A amplitude é a distância entre o maior e o menor kg." },
    ],
  },
  "py-basics-m1-e4": {
    skills: ["py.comprehension", "py.conditionals"],
    hints: [
      "Você precisa caminhar por duas colunas de species ao mesmo tempo: o nome e o preço por kg.",
      "zip junta as colunas em pares, e uma list comprehension aceita um if no final para filtrar.",
      "Use [nome for nome, preco in zip(species['name'], species['price_kg']) if ...] com a comparação do preço contra 50.",
    ],
    explanation: "resultado = [nome for nome, preco in zip(species['name'], species['price_kg']) if preco > 50]\n\nO zip entrega nome e preço lado a lado, e o if no fim da comprehension só deixa passar as espécies que satisfazem a condição. Maior que 50 é estrito: 50 exatos não entra.",
    commonErrors: [
      { solution: "resultado = [nome for nome, preco in zip(species['name'], species['price_kg']) if preco < 50]", message: "A comparação está invertida: você pegou as espécies baratas. O pedido é price_kg maior que 50." },
    ],
  },
  "py-basics-m1-e5": {
    skills: ["py.comprehension", "py.conditionals"],
    hints: [
      "Você precisa de três colunas de harvests juntas: zone para filtrar, kg e value para o cálculo.",
      "Na comprehension, o if filtra a zona e a expressão do início calcula o valor por quilo com round.",
      "Desempacote z, k, v no zip e use round(v / k, 2) como expressão, filtrando com if z == 'Vale Sombrio'.",
    ],
    explanation: "resultado = [round(v / k, 2) for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']) if z == 'Vale Sombrio']\n\nO zip percorre as três colunas em paralelo, o if mantém só a zona Vale Sombrio e round(v / k, 2) calcula o valor por quilo de cada colheita. A ordem da divisão importa: valor sobre peso.",
    commonErrors: [
      { solution: "resultado = [round(k / v, 2) for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']) if z == 'Vale Sombrio']", message: "A divisão está invertida: kg / value dá quilos por moeda. Valor por quilo é value dividido por kg." },
    ],
  },
  "py-basics-m2-e1": {
    skills: ["py.dicts", "py.comprehension"],
    hints: [
      "O dicionário usa duas colunas de species (name e price_kg), e category decide quem entra.",
      "Uma dict comprehension tem a forma {chave: valor for ... if condição}; o operador in testa se um valor está numa tupla.",
      "Faça zip de name, category e price_kg e filtre com if c in ('Fungo', 'Resina').",
    ],
    explanation: "resultado = {n: p for n, c, p in zip(species['name'], species['category'], species['price_kg']) if c in ('Fungo', 'Resina')}\n\nA dict comprehension monta os pares nome: preço e o if com in aceita as duas categorias de uma vez, sem encadear or.",
    commonErrors: [
      { solution: "resultado = {n: p for n, c, p in zip(species['name'], species['category'], species['price_kg']) if c == 'Fungo'}", message: "Faltou a categoria Resina. Para aceitar duas categorias, teste se c está em uma tupla com as duas." },
    ],
  },
  "py-basics-m2-e2": {
    skills: ["py.dicts", "py.loops"],
    hints: [
      "Só a coluna zone de harvests importa: cada linha é uma colheita naquela zona.",
      "Para contar com dicionário, a cada volta do for some 1 ao valor da chave; dict.get(chave, 0) evita erro na primeira vez.",
      "Dentro do laço escreva contagem[zona] = contagem.get(zona, 0) + 1.",
    ],
    explanation: "contagem = {}\nfor zona in harvests['zone']:\n    contagem[zona] = contagem.get(zona, 0) + 1\nresultado = contagem\n\nO get devolve 0 quando a zona ainda não apareceu, e a cada colheita o contador daquela zona cresce 1. É o padrão de contagem com dicionário.",
    commonErrors: [
      { solution: "contagem = {}\nfor zona in harvests['zone']:\n    contagem[zona] = 1\nresultado = contagem", message: "Atribuir 1 sobrescreve o valor a cada volta, então toda zona termina com 1. Some 1 ao valor anterior (use get com padrão 0)." },
    ],
  },
  "py-basics-m2-e3": {
    skills: ["py.dicts", "py.loops"],
    hints: [
      "Agora a coluna percorrida é category de species: cada linha é uma espécie daquela categoria.",
      "É o mesmo padrão de contagem: ler o valor atual da chave com get e somar 1.",
      "Dentro do laço: contagem[categoria] = contagem.get(categoria, 0) + 1.",
    ],
    explanation: "contagem = {}\nfor categoria in species['category']:\n    contagem[categoria] = contagem.get(categoria, 0) + 1\nresultado = contagem\n\nCada espécie soma 1 ao contador da sua categoria. O valor padrão 0 no get garante que a primeira ocorrência vire 1.",
    commonErrors: [
      { solution: "contagem = {}\nfor categoria in species['category']:\n    contagem[categoria] = contagem.get(categoria, 1) + 1\nresultado = contagem", message: "O padrão do get está em 1, então a primeira espécie de cada categoria já conta 2. O contador deve começar em 0." },
    ],
  },
  "py-basics-m2-e4": {
    skills: ["py.dicts", "py.loops"],
    hints: [
      "Você precisa de zone para saber o grupo e de kg para o valor somado, as duas de harvests.",
      "É o padrão de acumulação: em vez de somar 1, some o kg da colheita ao total da zona.",
      "Dentro do laço: kg_zona[zona] = kg_zona.get(zona, 0) + kg. O arredondamento fica para o final.",
    ],
    explanation: "kg_zona = {}\nfor zona, kg in zip(harvests['zone'], harvests['kg']):\n    kg_zona[zona] = kg_zona.get(zona, 0) + kg\nresultado = {z: round(t, 2) for z, t in kg_zona.items()}\n\nO dicionário acumula o peso por zona e só no fim cada total é arredondado. Arredondar no fim evita somar erros de arredondamento.",
    commonErrors: [
      { solution: "kg_zona = {}\nfor zona, kg in zip(harvests['zone'], harvests['kg']):\n    kg_zona[zona] = kg_zona.get(zona, 0) + 1\nresultado = {z: round(t, 2) for z, t in kg_zona.items()}", message: "Somar 1 conta colheitas, não quilos. Para o peso total, some o kg de cada colheita." },
    ],
  },
  "py-basics-m2-e5": {
    skills: ["py.dicts", "py.loops"],
    hints: [
      "harvests só tem collector_id; o nome do coletor está em collectors. Você precisa ligar os dois.",
      "Um dicionário {collector_id: name} funciona como tabela de consulta: nomes[cid] devolve o nome.",
      "No laço, pegue nome = nomes[cid] e use esse nome como chave da contagem, com get e + 1.",
    ],
    explanation: "nomes = dict(zip(collectors['collector_id'], collectors['name']))\ncontagem = {}\nfor cid in harvests['collector_id']:\n    nome = nomes[cid]\n    contagem[nome] = contagem.get(nome, 0) + 1\nresultado = contagem\n\nO dicionário nomes traduz cada id em nome, e a contagem usa o nome como chave. É um join feito à mão com dicionário.",
    commonErrors: [
      { solution: "nomes = dict(zip(collectors['collector_id'], collectors['name']))\ncontagem = {}\nfor cid in harvests['collector_id']:\n    contagem[cid] = contagem.get(cid, 0) + 1\nresultado = contagem", message: "A contagem ficou por collector_id. O pedido é usar o NOME como chave: consulte nomes[cid] antes de contar." },
    ],
  },
  "py-basics-m3-e1": {
    skills: ["py.functions", "py.conditionals", "py.apply-map"],
    hints: [
      "A função recebe um único kg e devolve um texto; são três faixas com limites 5 e 10.",
      "Use if em sequência com return: quando um return acontece, a função para, então a ordem das condições importa.",
      "Teste primeiro kg < 5 (pequena), depois kg < 10 (média) e, se nada valer, devolva 'grande'. Aplique com .apply(porte).",
    ],
    explanation: "def porte(kg):\n    if kg < 5:\n        return 'pequena'\n    if kg < 10:\n        return 'média'\n    return 'grande'\n\nharvests['porte'] = harvests['kg'].apply(porte)\nresultado = harvests[['harvest_id', 'porte']]\n\nCada return encerra a função, então depois de passar por kg < 5 só sobra testar kg < 10. O .apply chama porte para cada valor da coluna kg.",
    commonErrors: [
      { solution: "def porte(kg):\n    if kg < 5:\n        return 'pequena'\n    if kg >= 5:\n        return 'média'\n    return 'grande'\n\nharvests['porte'] = harvests['kg'].apply(porte)\nresultado = harvests[['harvest_id', 'porte']]", message: "A condição kg >= 5 pega tudo que não é pequeno, então o return 'grande' nunca é alcançado. Limite a faixa média a kg < 10." },
    ],
  },
  "py-basics-m3-e2": {
    skills: ["py.functions", "py.conditionals"],
    hints: [
      "A função precisa de dois dados de products: o unit_price e a category do produto.",
      "Desconto de 20% significa pagar 80% do preço. Uma expressão condicional (a if cond else b) escolhe o fator.",
      "Devolva preco * (0.8 if categoria == 'Armas' else 0.9) e aplique com zip(products['unit_price'], products['category']).",
    ],
    explanation: "def preco_final(preco, categoria):\n    return preco * (0.8 if categoria == 'Armas' else 0.9)\n\nproducts['preco_final'] = [preco_final(p, c) for p, c in zip(products['unit_price'], products['category'])]\nresultado = products[['product_id', 'preco_final']]\n\nAplicar um desconto é multiplicar pelo que sobra (1 menos o desconto). A função recebe preço e categoria, e a list comprehension com zip a chama para cada produto.",
    commonErrors: [
      { solution: "def preco_final(preco, categoria):\n    return preco * (0.2 if categoria == 'Armas' else 0.1)\n\nproducts['preco_final'] = [preco_final(p, c) for p, c in zip(products['unit_price'], products['category'])]\nresultado = products[['product_id', 'preco_final']]", message: "Multiplicar por 0.2 calcula o valor do desconto, não o preço final. O preço final é o preço vezes 1 menos o desconto." },
    ],
  },
  "py-basics-m3-e3": {
    skills: ["py.functions", "py.conditionals", "py.apply-map"],
    hints: [
      "A função recebe um price_kg de species e devolve uma das três faixas, com limites 30 e 100.",
      "Encadeie if com return do menor limite para o maior; o último return cobre o que sobrou.",
      "Teste preco < 30, depois preco < 100, e termine com return 'cara'. Aplique com species['price_kg'].apply(faixa).",
    ],
    explanation: "def faixa(preco):\n    if preco < 30:\n        return 'barata'\n    if preco < 100:\n        return 'média'\n    return 'cara'\n\nspecies['faixa'] = species['price_kg'].apply(faixa)\nresultado = species[['name', 'faixa']]\n\nComo cada return sai da função, testar os limites em ordem crescente garante que cada preço caia numa só faixa.",
    commonErrors: [
      { solution: "def faixa(preco):\n    if preco < 30:\n        return 'barata'\n    if preco >= 30:\n        return 'média'\n    return 'cara'\n\nspecies['faixa'] = species['price_kg'].apply(faixa)\nresultado = species[['name', 'faixa']]", message: "Com preco >= 30 a faixa média engole tudo e 'cara' nunca aparece. A faixa média vai só até preco < 100." },
    ],
  },
  "py-basics-m3-e4": {
    skills: ["py.functions", "py.apply-map"],
    hints: [
      "A coluna de entrada é total de sales; a função recebe cada total e devolve o valor com imposto.",
      "Um parâmetro com valor padrão (taxa=0.1) é usado quando ninguém informa outro valor na chamada.",
      "Dentro da função: return round(valor * (1 + taxa), 2). O apply chama a função só com o valor.",
    ],
    explanation: "def com_imposto(valor, taxa=0.1):\n    return round(valor * (1 + taxa), 2)\n\nsales['total_com_imposto'] = sales['total'].apply(com_imposto)\nresultado = sales[['sale_id', 'total_com_imposto']]\n\nSomar 10% é multiplicar por 1.1. Como o apply passa só um argumento, a taxa usa o padrão definido na assinatura.",
    commonErrors: [
      { solution: "def com_imposto(valor, taxa=0.1):\n    return round(valor * taxa, 2)\n\nsales['total_com_imposto'] = sales['total'].apply(com_imposto)\nresultado = sales[['sale_id', 'total_com_imposto']]", message: "valor * taxa calcula só o imposto. O total com imposto é o valor mais o imposto: multiplique por (1 + taxa)." },
    ],
  },
  "py-basics-m3-e5": {
    skills: ["py.functions", "py.loops", "py.comprehension"],
    hints: [
      "Para cada zona você precisa de duas somas sobre harvests: o kg e o value daquela zona.",
      "Acumule as duas somas no laço e divida só no final: valor por kg de uma zona é a razão das somas, não a média das razões.",
      "No laço: if z == zona: kg += k e valor += v. Depois use {z: valor_por_kg(z) for z in zonas}.",
    ],
    explanation: "def valor_por_kg(zona):\n    kg = 0\n    valor = 0\n    for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']):\n        if z == zona:\n            kg += k\n            valor += v\n    return round(valor / kg, 2)\n\nzonas = ['Bosque Norte', 'Pântano Antigo', 'Vale Sombrio', 'Clareira Dourada']\nresultado = {z: valor_por_kg(z) for z in zonas}\n\nO valor por kg da zona é soma de value dividida por soma de kg. Fazer a média dos value / kg de cada colheita daria peso igual a colheitas pequenas e grandes, e o número muda.",
    commonErrors: [
      { solution: "def valor_por_kg(zona):\n    razoes = [v / k for z, k, v in zip(harvests['zone'], harvests['kg'], harvests['value']) if z == zona]\n    return round(sum(razoes) / len(razoes), 2)\n\nzonas = ['Bosque Norte', 'Pântano Antigo', 'Vale Sombrio', 'Clareira Dourada']\nresultado = {z: valor_por_kg(z) for z in zonas}", message: "Você fez a média das razões de cada colheita. O pedido é a razão das somas: some value e kg da zona e divida no final." },
    ],
  },
  "py-basics-m4-e1": {
    skills: ["py.comprehension", "py.lists"],
    hints: [
      "Só duas colunas de harvests importam: zone para filtrar e value para somar.",
      "A comprehension filtra os valores da zona, e a função sum soma a lista resultante.",
      "Use if z == 'Clareira Dourada' na comprehension e depois round(sum(valores), 2).",
    ],
    explanation: "valores = [v for z, v in zip(harvests['zone'], harvests['value']) if z == 'Clareira Dourada']\nresultado = round(sum(valores), 2)\n\nA comprehension separa os valores da zona pedida e sum soma a lista. O round no fim deixa duas casas.",
    commonErrors: [
      { solution: "valores = [v for z, v in zip(harvests['zone'], harvests['value'])]\nresultado = round(sum(valores), 2)", message: "Sem o if, a lista tem o value de todas as zonas. Filtre só as colheitas da Clareira Dourada." },
    ],
  },
  "py-basics-m4-e2": {
    skills: ["py.dicts", "py.loops"],
    hints: [
      "A guild está em collectors e o value em harvests; o collector_id liga as duas tabelas.",
      "Use o dicionário guilda como consulta (guilda[cid]) e acumule o value na chave da guild.",
      "No laço: g = guilda[cid] e totais[g] = totais.get(g, 0) + valor.",
    ],
    explanation: "guilda = dict(zip(collectors['collector_id'], collectors['guild']))\ntotais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    g = guilda[cid]\n    totais[g] = totais.get(g, 0) + valor\nresultado = {g: round(t, 2) for g, t in totais.items()}\n\nO dicionário traduz cada coletor na sua guild e o acumulador soma o value por guild. O arredondamento acontece só no final.",
    commonErrors: [
      { solution: "guilda = dict(zip(collectors['collector_id'], collectors['guild']))\ntotais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    g = guilda[cid]\n    totais[g] = totais.get(g, 0) + 1\nresultado = {g: round(t, 2) for g, t in totais.items()}", message: "Somar 1 conta colheitas por guild. O tesoureiro quer o valor colhido: some o value de cada colheita." },
    ],
  },
  "py-basics-m4-e3": {
    skills: ["py.functions", "py.dicts", "py.conditionals"],
    hints: [
      "O bônus é calculado colheita a colheita, sobre o value de cada linha de harvests, e depois somado por coletor.",
      "Escreva bonus com if e return em faixas crescentes e acumule bonus(valor) num dicionário por nome.",
      "No laço: nome = nomes[cid] e pagar[nome] = pagar.get(nome, 0) + bonus(valor).",
    ],
    explanation: "def bonus(valor):\n    if valor < 300:\n        return 0\n    if valor < 600:\n        return valor * 0.05\n    return valor * 0.08\n\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\npagar = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    nome = nomes[cid]\n    pagar[nome] = pagar.get(nome, 0) + bonus(valor)\nresultado = {n: round(b, 2) for n, b in pagar.items()}\n\nA faixa do bônus vale para cada colheita isolada, então a função é aplicada em cada value antes de somar. Aplicar sobre o total do coletor mudaria as faixas.",
    commonErrors: [
      { solution: "def bonus(valor):\n    if valor < 300:\n        return 0\n    if valor < 600:\n        return valor * 0.05\n    return valor * 0.08\n\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\ntotais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    totais[nomes[cid]] = totais.get(nomes[cid], 0) + valor\nresultado = {n: round(bonus(t), 2) for n, t in totais.items()}", message: "Você aplicou bonus ao total de cada coletor. A regra vale por colheita: calcule bonus(valor) em cada colheita e some os bônus." },
    ],
  },
  "py-basics-m4-e4": {
    skills: ["py.sets", "py.dicts"],
    hints: [
      "Todos os coletores de collectors devem aparecer, mesmo os que não estão em harvests.",
      "Um set guarda cada species_id uma vez só; começar com um set vazio para cada coletor garante o 0.",
      "No laço, faça especies[cid].add(sid); no fim, use len(s) para cada coletor, trocando o id pelo nome.",
    ],
    explanation: "especies = {cid: set() for cid in collectors['collector_id']}\nfor cid, sid in zip(harvests['collector_id'], harvests['species_id']):\n    especies[cid].add(sid)\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\nresultado = {nomes[cid]: len(s) for cid, s in especies.items()}\n\nPré-criar um set vazio por coletor garante que quem nunca colheu apareça com 0, e o set descarta espécies repetidas, então len conta só as distintas.",
    commonErrors: [
      { solution: "especies = {}\nfor cid, sid in zip(harvests['collector_id'], harvests['species_id']):\n    especies.setdefault(cid, set()).add(sid)\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\nresultado = {nomes[cid]: len(s) for cid, s in especies.items()}", message: "Começando com um dicionário vazio, quem nunca colheu fica de fora. Crie um set vazio para cada coletor de collectors antes do laço." },
    ],
  },
  "py-basics-m4-e5": {
    skills: ["py.dicts", "py.comprehension"],
    hints: [
      "São três etapas: total por coletor (só quem colheu), a média desses totais e o filtro dos nomes.",
      "A média dos totais é sum(totais.values()) dividido pela quantidade de coletores que estão em totais.",
      "Com a média pronta, use [nomes[cid] for cid, t in totais.items() if t > media].",
    ],
    explanation: "totais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    totais[cid] = totais.get(cid, 0) + valor\nmedia = sum(totais.values()) / len(totais)\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\nresultado = [nomes[cid] for cid, t in totais.items() if t > media]\n\nA média considera só quem colheu (len(totais)). A comprehension percorre os pares do dicionário e troca o id pelo nome dos que superam a média.",
    commonErrors: [
      { solution: "totais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    totais[cid] = totais.get(cid, 0) + valor\nmedia = sum(totais.values()) / len(collectors)\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\nresultado = [nomes[cid] for cid, t in totais.items() if t > media]", message: "Dividir por len(collectors) inclui quem nunca colheu e baixa a média. A média é dos totais de quem colheu: divida por len(totais)." },
    ],
  },
  "py-basics-m5-e1": {
    skills: ["py.types", "py.sets", "py.debug"],
    hints: [
      "Há dois problemas: o operador da divisão e o divisor, que conta coletores que nunca colheram.",
      "O operador / faz divisão real; set(harvests[\"collector_id\"]) guarda cada coletor que colheu uma vez só.",
      "Monte coletores = set(harvests['collector_id']) e divida len(harvests) por len(coletores), com round de 2 casas.",
    ],
    explanation: "coletores = set(harvests['collector_id'])\nresultado = round(len(harvests) / len(coletores), 2)\n\n// corta as casas decimais, e dividir por len(collectors) conta quem nunca colheu. O set de collector_id de harvests dá exatamente os coletores ativos.",
    commonErrors: [
      { solution: "resultado = len(harvests) // len(collectors)", message: "Esse é o código original: o divisor len(collectors) inclui quem nunca colheu, e // cortaria as casas decimais. Corrija os dois pontos." },
    ],
  },
  "py-basics-m5-e2": {
    skills: ["py.dicts", "py.loops", "py.debug"],
    hints: [
      "Pense no que acontece com o coletor 5 quando ele aparece em várias linhas de harvests: qual kg fica guardado na chave dele?",
      "Troque por um laço for que só atualiza a chave quando o kg novo é maior do que o guardado.",
      "No laço: if kg > maior.get(cid, 0): maior[cid] = kg.",
    ],
    explanation: "maior = {}\nfor cid, kg in zip(harvests['collector_id'], harvests['kg']):\n    if kg > maior.get(cid, 0):\n        maior[cid] = kg\nresultado = maior\n\nUma chave de dicionário guarda um valor só, então atribuir direto mantém o último. O if compara com o valor atual e só troca quando encontra um kg maior.",
    commonErrors: [
      { solution: "maior = {cid: kg for cid, kg in zip(harvests['collector_id'], harvests['kg'])}\nresultado = maior", message: "Esse é o código do aprendiz: cada chave repetida sobrescreve a anterior e sobra a última colheita. Compare antes de atribuir." },
    ],
  },
  "py-basics-m5-e3": {
    skills: ["py.dicts", "py.debug"],
    hints: [
      "O KeyError aparece quando um species_id de harvests não existe no dicionário nomes.",
      "dict.get(chave, padrão) devolve o padrão quando a chave não existe, em vez de quebrar.",
      "Troque nomes[sid] por nomes.get(sid, 'desconhecida'); o resto da contagem continua igual.",
    ],
    explanation: "nomes = dict(zip(species['species_id'], species['name']))\ncontagem = {}\nfor sid in harvests['species_id']:\n    nome = nomes.get(sid, 'desconhecida')\n    contagem[nome] = contagem.get(nome, 0) + 1\nresultado = contagem\n\nO get com padrão transforma a chave ausente em desconhecida, e essas colheitas entram na contagem como um grupo próprio em vez de derrubar o código.",
    commonErrors: [
      { solution: "nomes = dict(zip(species['species_id'], species['name']))\ncontagem = {}\nfor sid in harvests['species_id']:\n    if sid in nomes:\n        contagem[nomes[sid]] = contagem.get(nomes[sid], 0) + 1\nresultado = contagem", message: "Pular as espécies fora do catálogo evita o erro, mas some com essas colheitas. Elas devem ser contadas como 'desconhecida'." },
    ],
  },
  "py-basics-m5-e4": {
    skills: ["py.type-convert", "py.strings", "py.comprehension"],
    hints: [
      "A coluna kg de field_log é texto: tem nulos, o marcador 'n/d' e números com vírgula decimal.",
      "Filtre com isinstance(k, str) e k != 'n/d', troque a vírgula por ponto com replace e converta com float.",
      "Monte pesos = [float(k.replace(',', '.')) for k in field_log['kg'] if ...] e use max(pesos).",
    ],
    explanation: "pesos = [float(k.replace(',', '.')) for k in field_log['kg'] if isinstance(k, str) and k != 'n/d']\nresultado = max(pesos)\n\nmax sobre textos compara letra a letra, e 'n' vem depois dos dígitos. Convertendo para float, a comparação passa a ser numérica.",
    commonErrors: [
      { solution: "resultado = max(k for k in field_log['kg'] if isinstance(k, str))", message: "Esse é o código do aprendiz: max sobre textos compara em ordem alfabética e devolve 'n/d'. Converta para float antes de comparar." },
    ],
  },
  "py-basics-m5-e5": {
    skills: ["py.strings", "py.text-clean"],
    hints: [
      "A coluna collector de field_log tem o mesmo nome escrito com maiúsculas, minúsculas e espaços diferentes.",
      "strip() tira espaços das pontas e lower() deixa tudo minúsculo: aplique os dois antes de comparar.",
      "Compare nome.strip().lower() com 'ayla musgo', tudo em minúsculas, dentro do sum(1 for ...).",
    ],
    explanation: "resultado = sum(1 for nome in field_log['collector'] if nome.strip().lower() == 'ayla musgo')\n\nNormalizar o texto (strip e lower) faz todas as variações virarem a mesma string, então a comparação encontra todas as linhas da coletora.",
    commonErrors: [
      { solution: "resultado = sum(1 for nome in field_log['collector'] if nome == 'Ayla Musgo')", message: "Comparar o texto exato só acha a grafia perfeita. Normalize com strip() e lower() antes de comparar." },
      { solution: "resultado = sum(1 for nome in field_log['collector'] if nome.lower() == 'ayla musgo')", message: "O lower() resolve as maiúsculas, mas os espaços sobrando nas pontas continuam. Use também strip()." },
    ],
  },
} satisfies AidMap
