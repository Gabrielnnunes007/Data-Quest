import type { ContentExtra } from './apply.ts'

const K = 'kingdom'
const F = 'forest'

/** Two new missions per stage: an applied business case and a pitfalls mission. */
export const extra: ContentExtra = {
  missions: {
    // -----------------------------------------------------------------------
    // PYTHON BASICS
    // -----------------------------------------------------------------------
    'py-basics': [
      {
        title: 'O Livro-Caixa da Guilda',
        briefing: 'O tesoureiro precisa fechar o semestre e pagar os coletores, mas o grande ábaco quebrou. Só restam listas, dicionários e funções para montar o livro-caixa.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Com uma list comprehension sobre zip(harvests["zone"], harvests["value"]), some o value de todas as colheitas da zona "Clareira Dourada". Guarde em resultado o total arredondado a 2 casas com round. Resposta: um único número.',
            expectedColumns: ['valor'],
            starter: "valores = [v for z, v in zip(harvests['zone'], harvests['value']) if ...]\nresultado = round(..., 2)",
            solution: "valores = [v for z, v in zip(harvests['zone'], harvests['value']) if z == 'Clareira Dourada']\nresultado = round(sum(valores), 2)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'O tesoureiro paga por guild. Monte o dicionário guilda {collector_id: guild} a partir de collectors, percorra collector_id e value de harvests e acumule o valor colhido por guild. Guarde {guild: valor total arredondado a 2 casas} em resultado.',
            expectedColumns: ['chave', 'valor'],
            starter: "guilda = dict(zip(collectors['collector_id'], collectors['guild']))\ntotais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    ...\nresultado = {g: round(t, 2) for g, t in totais.items()}",
            solution: "guilda = dict(zip(collectors['collector_id'], collectors['guild']))\ntotais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    g = guilda[cid]\n    totais[g] = totais.get(g, 0) + valor\nresultado = {g: round(t, 2) for g, t in totais.items()}",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Cada colheita rende um bônus ao coletor. Escreva a função bonus(valor): 0 se valor < 300, 5% do valor se 300 <= valor < 600 e 8% do valor se valor >= 600. Some o bônus de todas as colheitas de cada coletor e guarde em resultado o dicionário {nome do coletor: bônus total arredondado a 2 casas} (só aparecem coletores que colheram).',
            expectedColumns: ['chave', 'valor'],
            starter: "def bonus(valor):\n    ...\n\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\npagar = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    ...\nresultado = {n: round(b, 2) for n, b in pagar.items()}",
            solution: "def bonus(valor):\n    if valor < 300:\n        return 0\n    if valor < 600:\n        return valor * 0.05\n    return valor * 0.08\n\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\npagar = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    nome = nomes[cid]\n    pagar[nome] = pagar.get(nome, 0) + bonus(valor)\nresultado = {n: round(b, 2) for n, b in pagar.items()}",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'O mestre quer saber quem diversifica. Para TODOS os coletores do cadastro collectors (inclusive quem nunca colheu, que fica com 0), conte quantas espécies diferentes (species_id distintos) cada um colheu em harvests. Use um conjunto (set) por coletor e guarde {nome do coletor: quantidade de espécies} em resultado.',
            expectedColumns: ['chave', 'valor'],
            starter: "especies = {cid: set() for cid in collectors['collector_id']}\nfor cid, sid in zip(harvests['collector_id'], harvests['species_id']):\n    ...\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\nresultado = {...}",
            solution: "especies = {cid: set() for cid in collectors['collector_id']}\nfor cid, sid in zip(harvests['collector_id'], harvests['species_id']):\n    especies[cid].add(sid)\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\nresultado = {nomes[cid]: len(s) for cid, s in especies.items()}",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Quadro de destaque: calcule o valor total colhido por cada coletor que colheu (dicionário {collector_id: soma de value}), depois a média desses totais. Com uma list comprehension, guarde em resultado a lista com o NOME dos coletores cujo total supera essa média.',
            expectedColumns: ['valor'],
            starter: "totais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    ...\nmedia = ...\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\nresultado = [...]",
            solution: "totais = {}\nfor cid, valor in zip(harvests['collector_id'], harvests['value']):\n    totais[cid] = totais.get(cid, 0) + valor\nmedia = sum(totais.values()) / len(totais)\nnomes = dict(zip(collectors['collector_id'], collectors['name']))\nresultado = [nomes[cid] for cid, t in totais.items() if t > media]",
          },
        ],
      },
      {
        title: 'Espinhos nas Raízes',
        briefing: 'As raízes da linguagem escondem espinhos: divisões que cortam casas, chaves que se apagam, textos que fingem ser números. O aprendiz da guilda pisou em todos; conserte o código dele.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'O aprendiz calculou a média de colheitas por coletor com len(harvests) // len(collectors) e chegou a um número redondo demais. Corrija os dois erros: use divisão real (/) e divida só pelos coletores que realmente colheram (collector_id distintos de harvests, com set). Guarde a média arredondada a 2 casas em resultado.',
            expectedColumns: ['valor'],
            starter: "resultado = len(harvests) // len(collectors)  # o aprendiz jura que está certo",
            solution: "coletores = set(harvests['collector_id'])\nresultado = round(len(harvests) / len(coletores), 2)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'O aprendiz quis o MAIOR kg colhido por cada coletor com uma dict comprehension direta sobre zip, mas cada chave repetida sobrescreve a anterior e só sobra a última colheita. Corrija: guarde {collector_id: maior kg} em resultado.',
            expectedColumns: ['chave', 'valor'],
            starter: "maior = {cid: kg for cid, kg in zip(harvests['collector_id'], harvests['kg'])}\nresultado = maior",
            solution: "maior = {}\nfor cid, kg in zip(harvests['collector_id'], harvests['kg']):\n    if kg > maior.get(cid, 0):\n        maior[cid] = kg\nresultado = maior",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'O código abaixo conta as colheitas pelo nome da espécie, mas quebra com KeyError: há colheitas de uma espécie que não está no catálogo species. Corrija com dict.get para que essas colheitas sejam contadas como "desconhecida". Guarde {nome da espécie: quantidade} em resultado.',
            expectedColumns: ['chave', 'valor'],
            starter: "nomes = dict(zip(species['species_id'], species['name']))\ncontagem = {}\nfor sid in harvests['species_id']:\n    nome = nomes[sid]\n    contagem[nome] = contagem.get(nome, 0) + 1\nresultado = contagem",
            solution: "nomes = dict(zip(species['species_id'], species['name']))\ncontagem = {}\nfor sid in harvests['species_id']:\n    nome = nomes.get(sid, 'desconhecida')\n    contagem[nome] = contagem.get(nome, 0) + 1\nresultado = contagem",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'No caderno de campo (field_log), kg está guardado como TEXTO, e max sobre textos compara letra por letra: o aprendiz recebeu "n/d" como maior peso. Considere só os valores que são texto (isinstance(k, str)) e diferentes de "n/d", troque vírgula por ponto, converta com float e guarde em resultado o maior peso. Resposta: um único número.',
            expectedColumns: ['valor'],
            starter: "resultado = max(k for k in field_log['kg'] if isinstance(k, str))  # devolveu 'n/d'?!",
            solution: "pesos = [float(k.replace(',', '.')) for k in field_log['kg'] if isinstance(k, str) and k != 'n/d']\nresultado = max(pesos)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Quantas linhas do caderno de campo (field_log, contando todas as linhas) são da coletora Ayla Musgo? O aprendiz comparou o texto exato e achou só 1, mas o nome foi escrito com maiúsculas, minúsculas e espaços sobrando. Compare depois de strip() e lower() e guarde a contagem em resultado.',
            expectedColumns: ['valor'],
            starter: "resultado = sum(1 for nome in field_log['collector'] if nome == 'Ayla Musgo')",
            solution: "resultado = sum(1 for nome in field_log['collector'] if nome.strip().lower() == 'ayla musgo')",
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // DATAFRAMES
    // -----------------------------------------------------------------------
    'py-dataframes': [
      {
        title: 'A Ficha dos Alquimistas',
        briefing: 'A Ordem dos Alquimistas vai renovar o contrato com a guilda e exige uma ficha dos pedidos (orders) e das colheitas. O escriba tem uma tarde para inspecionar, recortar e criar as colunas certas.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Primeira pergunta da Ordem: que percentual dos pedidos de orders ainda não tem data de entrega (delivered_on nula)? Guarde em resultado o percentual de 0 a 100, arredondado a 2 casas.',
            expectedColumns: ['valor'],
            starter: "resultado = round(orders['delivered_on']... * 100, 2)",
            solution: "resultado = round(orders['delivered_on'].isna().mean() * 100, 2)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'A ficha precisa estar em português. Renomeie em harvests harvest_id para colheita e value para valor (rename), crie valor_kg = valor / kg arredondado a 2 casas e devolva colheita, valor e valor_kg.',
            expectedColumns: ['colheita', 'valor', 'valor_kg'],
            starter: "ficha = harvests.rename(columns={...})\nficha['valor_kg'] = ...\nresultado = ficha[['colheita', 'valor', 'valor_kg']]",
            solution: "ficha = harvests.rename(columns={'harvest_id': 'colheita', 'value': 'valor'})\nficha['valor_kg'] = (ficha['valor'] / ficha['kg']).round(2)\nresultado = ficha[['colheita', 'valor', 'valor_kg']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Classifique cada pedido de orders pelo amount com np.select: "pequeno" quando amount < 200, "médio" quando 200 <= amount < 500 e "grande" quando amount >= 500, na coluna faixa. Depois conte quantos pedidos há em cada faixa com value_counts (colunas faixa e count).',
            expectedColumns: ['faixa', 'count'],
            starter: "condicoes = [...]\nescolhas = ['pequeno', 'médio']\norders['faixa'] = np.select(condicoes, escolhas, default='grande')\nresultado = orders['faixa'].value_counts()",
            solution: "condicoes = [orders['amount'] < 200, orders['amount'] < 500]\nescolhas = ['pequeno', 'médio']\norders['faixa'] = np.select(condicoes, escolhas, default='grande')\nresultado = orders['faixa'].value_counts()",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'A Ordem quer saber quantas colheitas houve de cada categoria. Monte o dicionário {species_id: category} a partir de species, crie em harvests a coluna categoria com .map(dicionario) e conte com value_counts (colunas categoria e count). As colheitas de espécies fora do catálogo ficam sem categoria e, por isso, fora da contagem.',
            expectedColumns: ['categoria', 'count'],
            starter: "categoria = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(...)\nresultado = ...",
            solution: "categoria = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(categoria)\nresultado = harvests['categoria'].value_counts()",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Como andam os pedidos mais novos? Com iloc, pegue as 10 últimas linhas de orders (na ordem da tabela) e calcule o percentual (0 a 100) de cada status entre elas com value_counts(normalize=True). Dê à Series o nome pct (.rename("pct")): colunas status e pct.',
            expectedColumns: ['status', 'pct'],
            starter: "ultimos = orders.iloc[...]\nresultado = (ultimos['status'].value_counts(normalize=True) * 100).rename('pct')",
            solution: "ultimos = orders.iloc[-10:]\nresultado = (ultimos['status'].value_counts(normalize=True) * 100).rename('pct')",
          },
        ],
      },
      {
        title: 'Miragens da Clareira',
        briefing: 'Na clareira, os quadros pregam peças: um número parece contar linhas e conta células, uma contagem esconde os vazios, uma igualdade falha por um fio de poeira. Desfaça cada miragem.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'Quantas devoluções existem na tabela returns? O escriba usou returns.size e anunciou um número cinco vezes maior que o real: size conta CÉLULAS (linhas × colunas). Guarde em resultado a quantidade de linhas.',
            expectedColumns: ['valor'],
            starter: "resultado = returns.size",
            solution: "resultado = len(returns)",
          },
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'Em quantas cidades diferentes moram os clientes de customers? O escriba fez len(customers["city"].unique()), que conta o vazio (NaN) como se fosse uma cidade. Guarde em resultado a quantidade de cidades distintas registradas, sem contar os nulos.',
            expectedColumns: ['valor'],
            starter: "resultado = len(customers['city'].unique())",
            solution: "resultado = customers['city'].nunique()",
          },
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'A contagem de clientes por cidade "some" com os clientes sem cidade, porque value_counts ignora nulos por padrão. Conte os clientes de customers por city INCLUINDO uma linha para os sem cidade (colunas city e count).',
            expectedColumns: ['city', 'count'],
            starter: "resultado = customers['city'].value_counts()",
            solution: "resultado = customers['city'].value_counts(dropna=False)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'O escriba classificou as colheitas com np.select ("leve" quando kg < 3, "média" quando 3 <= kg < 8, "pesada" quando kg >= 8), mas nenhuma saiu "pesada": np.select escolhe a PRIMEIRA condição verdadeira, e a ordem está errada. Corrija e devolva harvest_id, kg e faixa.',
            expectedColumns: ['harvest_id', 'kg', 'faixa'],
            starter: "condicoes = [harvests['kg'] >= 3, harvests['kg'] >= 8]\nescolhas = ['média', 'pesada']\nharvests['faixa'] = np.select(condicoes, escolhas, default='leve')\nresultado = harvests[['harvest_id', 'kg', 'faixa']]",
            solution: "condicoes = [harvests['kg'] >= 8, harvests['kg'] >= 3]\nescolhas = ['pesada', 'média']\nharvests['faixa'] = np.select(condicoes, escolhas, default='leve')\nresultado = harvests[['harvest_id', 'kg', 'faixa']]",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'O auditor compara total com quantity * unit_price usando == e acusa vendas "divergentes", mas é só a imprecisão dos números de ponto flutuante. Crie em sales a coluna confere com np.where: "ok" quando os dois valores são iguais depois de arredondar o produto a 2 casas (ou com np.isclose) e "diverge" caso contrário. Conte com value_counts (colunas confere e count).',
            expectedColumns: ['confere', 'count'],
            starter: "sales['confere'] = np.where(sales['total'] == sales['quantity'] * sales['unit_price'], 'ok', 'diverge')\nresultado = sales['confere'].value_counts()",
            solution: "calculado = (sales['quantity'] * sales['unit_price']).round(2)\nsales['confere'] = np.where(sales['total'] == calculado, 'ok', 'diverge')\nresultado = sales['confere'].value_counts()",
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // FILTERS
    // -----------------------------------------------------------------------
    'py-filters': [
      {
        title: 'A Auditoria da Peneira',
        briefing: 'A Ordem dos Alquimistas reclamou de pedidos esquecidos e o mestre desconfia de colheitas fora do lugar. O auditor da guilda quer listas precisas para cobrar cada caso.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Liste order_id, client, status e amount dos pedidos de orders com status "cancelado" ou "pendente" (use isin) e amount acima de 400: são os que mais doem no caixa.',
            expectedColumns: ['order_id', 'client', 'status', 'amount'],
            starter: "f = orders['status'].isin([...]) & (...)\nresultado = orders[f][['order_id', 'client', 'status', 'amount']]",
            solution: "f = orders['status'].isin(['cancelado', 'pendente']) & (orders['amount'] > 400)\nresultado = orders[f][['order_id', 'client', 'status', 'amount']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Liste order_id, client, ordered_on e amount dos pedidos ENTREGUES (status "entregue") da "Botica do Corvo" ou da "Ordem da Névoa" feitos no segundo trimestre de 2026 (ordered_on de 2026-04-01 a 2026-06-30, inclusive).',
            expectedColumns: ['order_id', 'client', 'ordered_on', 'amount'],
            starter: "clientes = orders['client'].isin([...])\ntrimestre = orders['ordered_on'].between(...)\nentregue = ...\nresultado = orders[clientes & trimestre & entregue][['order_id', 'client', 'ordered_on', 'amount']]",
            solution: "clientes = orders['client'].isin(['Botica do Corvo', 'Ordem da Névoa'])\ntrimestre = orders['ordered_on'].between('2026-04-01', '2026-06-30')\nentregue = orders['status'] == 'entregue'\nresultado = orders[clientes & trimestre & entregue][['order_id', 'client', 'ordered_on', 'amount']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Os clientes de bancada (cujo nome contém "Alquimista" ou "Laboratório") pedem pouco por vez. Com um único str.contains com a expressão regular "Alquimista|Laboratório", liste order_id, client e amount dos pedidos desses clientes com amount entre 100 e 300, inclusive.',
            expectedColumns: ['order_id', 'client', 'amount'],
            starter: "bancada = orders['client'].str.contains(...)\nresultado = orders[bancada & orders['amount'].between(...)][['order_id', 'client', 'amount']]",
            solution: "bancada = orders['client'].str.contains('Alquimista|Laboratório')\nresultado = orders[bancada & orders['amount'].between(100, 300)][['order_id', 'client', 'amount']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'O mestre quer as colheitas valiosas de fungos fora do pântano. Pegue os species_id da categoria "Fungo" filtrando species, calcule a média geral de value de harvests e liste harvest_id, species_id, zone e value das colheitas desses fungos fora da zona "Pântano Antigo" com value acima dessa média.',
            expectedColumns: ['harvest_id', 'species_id', 'zone', 'value'],
            starter: "fungos = species[...]['species_id']\nmedia = harvests['value'].mean()\nf = harvests['species_id'].isin(fungos) & (...) & (...)\nresultado = harvests[f][['harvest_id', 'species_id', 'zone', 'value']]",
            solution: "fungos = species[species['category'] == 'Fungo']['species_id']\nmedia = harvests['value'].mean()\nf = harvests['species_id'].isin(fungos) & (harvests['zone'] != 'Pântano Antigo') & (harvests['value'] > media)\nresultado = harvests[f][['harvest_id', 'species_id', 'zone', 'value']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Colheitas longe de casa: monte o dicionário {collector_id: home_zone} a partir de collectors, crie em harvests a coluna casa com .map, e liste harvest_id, collector_id, zone e value das colheitas feitas FORA da zona de origem do coletor (zone diferente de casa) com value acima de 1000.',
            expectedColumns: ['harvest_id', 'collector_id', 'zone', 'value'],
            starter: "casa = dict(zip(collectors['collector_id'], collectors['home_zone']))\nharvests['casa'] = harvests['collector_id'].map(casa)\nf = ...\nresultado = harvests[f][['harvest_id', 'collector_id', 'zone', 'value']]",
            solution: "casa = dict(zip(collectors['collector_id'], collectors['home_zone']))\nharvests['casa'] = harvests['collector_id'].map(casa)\nf = (harvests['zone'] != harvests['casa']) & (harvests['value'] > 1000)\nresultado = harvests[f][['harvest_id', 'collector_id', 'zone', 'value']]",
          },
        ],
      },
      {
        title: 'Peneiras Furadas',
        briefing: 'Toda peneira tem furos: nulos que escapam pela negação, limites de data que caem fora, números que chegam como texto. A bruxa da peneira deixou cinco armadilhas no caminho.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: K, difficulty: 'medium',
            prompt: 'O marketing pediu "clientes com cidade registrada que NÃO são de Myrr". O filtro city != "Myrr" deixa passar os clientes sem cidade, porque NaN é diferente de tudo. Corrija e devolva customer_id, name e city.',
            expectedColumns: ['customer_id', 'name', 'city'],
            starter: "resultado = customers[customers['city'] != 'Myrr'][['customer_id', 'name', 'city']]",
            solution: "f = customers['city'].notna() & (customers['city'] != 'Myrr')\nresultado = customers[f][['customer_id', 'name', 'city']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Queremos os pedidos de orders ENTREGUES depois de 2026-05-31. O aprendiz negou a condição com ~(delivered_on <= "2026-05-31") e trouxe junto os pedidos sem data de entrega: a comparação com NaT dá False, e a negação vira True. Corrija e devolva order_id e delivered_on.',
            expectedColumns: ['order_id', 'delivered_on'],
            starter: "resultado = orders[~(orders['delivered_on'] <= '2026-05-31')][['order_id', 'delivered_on']]",
            solution: "resultado = orders[orders['delivered_on'] > '2026-05-31'][['order_id', 'delivered_on']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'O relatório de março de harvests perdeu colheitas: o filtro usa > e < e deixa de fora o primeiro e o último dia do mês. Liste harvest_id e harvest_date de TODAS as colheitas de março de 2026 (2026-03-01 a 2026-03-31, inclusive).',
            expectedColumns: ['harvest_id', 'harvest_date'],
            starter: "f = (harvests['harvest_date'] > '2026-03-01') & (harvests['harvest_date'] < '2026-03-31')\nresultado = harvests[f][['harvest_id', 'harvest_date']]",
            solution: "f = harvests['harvest_date'].between('2026-03-01', '2026-03-31')\nresultado = harvests[f][['harvest_id', 'harvest_date']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'As espécies escolhidas pelo alquimista chegaram de uma planilha como TEXTO: escolhidas = ["3", "8", "11"]. O isin com essa lista não encontra nada, porque species_id é número. Converta a lista para inteiros e devolva harvest_id, species_id e kg das colheitas dessas espécies.',
            expectedColumns: ['harvest_id', 'species_id', 'kg'],
            starter: "escolhidas = ['3', '8', '11']\nresultado = harvests[harvests['species_id'].isin(escolhidas)][['harvest_id', 'species_id', 'kg']]",
            solution: "escolhidas = ['3', '8', '11']\nids = [int(x) for x in escolhidas]\nresultado = harvests[harvests['species_id'].isin(ids)][['harvest_id', 'species_id', 'kg']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'No caderno de campo (field_log), a zona Bosque Norte foi escrita de vários jeitos (maiúsculas, minúsculas, espaços e até "B. Norte"), e o filtro zone == "Bosque Norte" pega só uma parte. Use str.contains com "norte" e case=False para pegar todas as variações e devolva log_id e zone (todas as linhas, inclusive as repetidas).',
            expectedColumns: ['log_id', 'zone'],
            starter: "resultado = field_log[field_log['zone'] == 'Bosque Norte'][['log_id', 'zone']]",
            solution: "resultado = field_log[field_log['zone'].str.contains('norte', case=False)][['log_id', 'zone']]",
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // SORTING
    // -----------------------------------------------------------------------
    'py-sorting': [
      {
        title: 'O Quadro de Honra',
        briefing: 'A assembleia da guilda vai pendurar o Quadro de Honra no alto da torre. Cada lista precisa subir na ordem exata, sem um galho fora do lugar.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, ordered: true, difficulty: 'medium',
            prompt: 'Entre os pedidos ENTREGUES de orders (status "entregue"), mostre order_id, client e amount dos 5 de maior amount, do maior para o menor.',
            expectedColumns: ['order_id', 'client', 'amount'],
            starter: "entregues = orders[...]\nresultado = entregues.nlargest(...)[['order_id', 'client', 'amount']]",
            solution: "entregues = orders[orders['status'] == 'entregue']\nresultado = entregues.nlargest(5, 'amount')[['order_id', 'client', 'amount']]",
          },
          {
            kind: 'python', dataset: F, ordered: true, difficulty: 'medium',
            prompt: 'O histórico da "Botica do Corvo": liste order_id, ordered_on e amount de todos os pedidos desse cliente, do pedido mais recente para o mais antigo e, no mesmo dia, do maior amount para o menor.',
            expectedColumns: ['order_id', 'ordered_on', 'amount'],
            starter: "botica = orders[orders['client'] == 'Botica do Corvo']\nresultado = botica.sort_values([...], ascending=[...])[['order_id', 'ordered_on', 'amount']]",
            solution: "botica = orders[orders['client'] == 'Botica do Corvo']\nresultado = botica.sort_values(['ordered_on', 'amount'], ascending=[False, False])[['order_id', 'ordered_on', 'amount']]",
          },
          {
            kind: 'python', dataset: F, ordered: true, difficulty: 'medium',
            prompt: 'A placa dos veteranos: crie em collectors a coluna antiguidade com o rank de joined_on (1 = quem entrou primeiro na guilda), convertido para inteiro. Devolva collector_id, name e antiguidade, ordenado pela antiguidade.',
            expectedColumns: ['collector_id', 'name', 'antiguidade'],
            starter: "collectors['antiguidade'] = collectors['joined_on'].rank().astype(int)\nresultado = ...",
            solution: "collectors['antiguidade'] = collectors['joined_on'].rank().astype(int)\nresultado = collectors.sort_values('antiguidade')[['collector_id', 'name', 'antiguidade']]",
          },
          {
            kind: 'python', dataset: F, ordered: true, difficulty: 'hard',
            prompt: 'Cada zona ganha duas medalhas: ranqueie o value das colheitas dentro de cada zone (1 = mais valiosa) e fique com as posições 1 e 2. Mostre zone, harvest_id e value, ordenado por zone em ordem alfabética e, dentro dela, do maior value para o menor.',
            expectedColumns: ['zone', 'harvest_id', 'value'],
            starter: "harvests['posicao'] = harvests.groupby('zone')['value'].rank(...)\nmedalhas = harvests[...]\nresultado = medalhas.sort_values([...], ascending=[...])[['zone', 'harvest_id', 'value']]",
            solution: "harvests['posicao'] = harvests.groupby('zone')['value'].rank(ascending=False)\nmedalhas = harvests[harvests['posicao'] <= 2]\nresultado = medalhas.sort_values(['zone', 'value'], ascending=[True, False])[['zone', 'harvest_id', 'value']]",
          },
          {
            kind: 'python', dataset: F, ordered: true, difficulty: 'hard',
            prompt: 'O campeão do segundo trimestre já tem estátua; a assembleia quer o 2º, o 3º e o 4º lugares. Some o value das colheitas de abril a junho de 2026 (harvest_date a partir de 2026-04-01) por collector_id, ordene do maior total para o menor e, com iloc, pegue as posições 2 a 4. Devolva collector_id e valor, nessa ordem.',
            expectedColumns: ['collector_id', 'valor'],
            starter: "tri = harvests[harvests['harvest_date'] >= '2026-04-01']\nt = tri.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nresultado = t.sort_values(...).iloc[...]",
            solution: "tri = harvests[harvests['harvest_date'] >= '2026-04-01']\nt = tri.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nresultado = t.sort_values('valor', ascending=False).iloc[1:4]",
          },
        ],
      },
      {
        title: 'Degraus Traiçoeiros',
        briefing: 'Os degraus da torre parecem firmes, mas cedem sob quem esquece um empate, um nulo ou uma atribuição. O Cavaleiro da Ordem espera lá em cima por quem não escorrega.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, ordered: true, difficulty: 'medium',
            prompt: 'O aprendiz quis os 5 pedidos de MENOR amount de orders, mas chamou sort_values sem guardar o resultado e pegou as 5 primeiras linhas da tabela original. Corrija e devolva order_id e amount, do menor para o maior.',
            expectedColumns: ['order_id', 'amount'],
            starter: "orders.sort_values('amount')\nresultado = orders.head(5)[['order_id', 'amount']]",
            solution: "ordenado = orders.sort_values('amount')\nresultado = ordenado.head(5)[['order_id', 'amount']]",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'O rei vai premiar as 5 maiores vendas de sales, mas há empate no 5º lugar e nlargest(5, "total") corta empatadas sem avisar. Todas as vendas empatadas na última posição também devem ser premiadas: use keep="all" e devolva sale_id e total.',
            expectedColumns: ['sale_id', 'total'],
            starter: "resultado = sales.nlargest(5, 'total')[['sale_id', 'total']]",
            solution: "resultado = sales.nlargest(5, 'total', keep='all')[['sale_id', 'total']]",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'Classifique cada venda de sales por nível de volume: nivel 1 para a maior quantity, 2 para a seguinte e assim por diante, com empates dividindo o mesmo nível e SEM pular números (o rank padrão dá médias como 57.5). Converta para inteiro e devolva sale_id, quantity e nivel.',
            expectedColumns: ['sale_id', 'quantity', 'nivel'],
            starter: "sales['nivel'] = sales['quantity'].rank(ascending=False)\nresultado = sales[['sale_id', 'quantity', 'nivel']]",
            solution: "sales['nivel'] = sales['quantity'].rank(method='dense', ascending=False).astype(int)\nresultado = sales[['sale_id', 'quantity', 'nivel']]",
          },
          {
            kind: 'python', dataset: F, ordered: true, difficulty: 'hard',
            prompt: 'Fila do despacho: os pedidos ainda NÃO despachados (shipped_on nula) devem vir no topo, mas sort_values joga os nulos para o fim por padrão. Ordene orders por shipped_on crescente com os nulos primeiro (na_position="first"), desempatando por order_id, e devolva order_id, ordered_on e shipped_on das 12 primeiras linhas.',
            expectedColumns: ['order_id', 'ordered_on', 'shipped_on'],
            starter: "fila = orders.sort_values(['shipped_on', 'order_id'])\nresultado = fila.head(12)[['order_id', 'ordered_on', 'shipped_on']]",
            solution: "fila = orders.sort_values(['shipped_on', 'order_id'], na_position='first')\nresultado = fila.head(12)[['order_id', 'ordered_on', 'shipped_on']]",
          },
          {
            kind: 'python', dataset: F, ordered: true, difficulty: 'hard',
            prompt: 'O relatório mensal saiu na ordem abril, fevereiro, janeiro, junho, maio, março: o aprendiz ordenou pelo NOME do mês, que é texto e segue a ordem alfabética. Corrija para a ordem cronológica e devolva nome e valor (soma de value de harvests no mês).',
            expectedColumns: ['nome', 'valor'],
            starter: "nomes = {1: 'janeiro', 2: 'fevereiro', 3: 'março', 4: 'abril', 5: 'maio', 6: 'junho'}\nharvests['mes'] = harvests['harvest_date'].dt.month\nt = harvests.groupby('mes', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nt['nome'] = t['mes'].map(nomes)\nresultado = t.sort_values('nome')[['nome', 'valor']]",
            solution: "nomes = {1: 'janeiro', 2: 'fevereiro', 3: 'março', 4: 'abril', 5: 'maio', 6: 'junho'}\nharvests['mes'] = harvests['harvest_date'].dt.month\nt = harvests.groupby('mes', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nt['nome'] = t['mes'].map(nomes)\nresultado = t.sort_values('mes')[['nome', 'valor']]",
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // GROUPBY
    // -----------------------------------------------------------------------
    'py-groupby': [
      {
        title: 'O Balanço do Semestre',
        briefing: 'O Conselho das Árvores vai votar o orçamento do próximo semestre e pede o balanço completo: clientes, coletores, categorias e zonas, cada número resumindo muitos.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Considerando só os pedidos ENTREGUES de orders (status "entregue"), mostre para cada client: pedidos (quantidade), valor (soma de amount) e ticket_medio (média de amount), arredondados a 2 casas.',
            expectedColumns: ['client', 'pedidos', 'valor', 'ticket_medio'],
            starter: "entregues = orders[orders['status'] == 'entregue']\nresultado = entregues.groupby('client').agg(\n    pedidos=...,\n    valor=...,\n    ticket_medio=...,\n).round(2)",
            solution: "entregues = orders[orders['status'] == 'entregue']\nresultado = entregues.groupby('client').agg(pedidos=('order_id', 'count'), valor=('amount', 'sum'), ticket_medio=('amount', 'mean')).round(2)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Quem circula mais pela floresta? Para cada collector_id de harvests, calcule colheitas (quantidade), especies (species_id distintos) e zonas (zone distintas). Mostre só os coletores que colheram nas 4 zonas.',
            expectedColumns: ['collector_id', 'colheitas', 'especies', 'zonas'],
            starter: "resumo = harvests.groupby('collector_id').agg(\n    colheitas=...,\n    especies=...,\n    zonas=...,\n)\nresultado = resumo[...]",
            solution: "resumo = harvests.groupby('collector_id').agg(colheitas=('harvest_id', 'count'), especies=('species_id', 'nunique'), zonas=('zone', 'nunique'))\nresultado = resumo[resumo['zonas'] == 4]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Preço médio real por categoria: crie em harvests a coluna categoria (dicionário {species_id: category} de species com .map; colheitas fora do catálogo ficam de fora do agrupamento). Para cada categoria, calcule kg_total, valor_total e valor_por_kg = valor_total / kg_total (média ponderada pelo peso, não a média dos preços). Arredonde tudo a 2 casas.',
            expectedColumns: ['categoria', 'kg_total', 'valor_total', 'valor_por_kg'],
            starter: "categoria = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(categoria)\ng = harvests.groupby('categoria').agg(kg_total=..., valor_total=...)\ng['valor_por_kg'] = ...\nresultado = g.round(2)",
            solution: "categoria = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(categoria)\ng = harvests.groupby('categoria').agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))\ng['valor_por_kg'] = g['valor_total'] / g['kg_total']\nresultado = g.round(2)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Em cada zona, quantas colheitas superam a média de value da PRÓPRIA zona? Use transform para colocar a média da zona em cada linha, filtre as colheitas acima dela e conte por zone. Colunas: zone e acima_da_media.',
            expectedColumns: ['zone', 'acima_da_media'],
            starter: "harvests['media_zona'] = harvests.groupby('zone')['value'].transform(...)\nacima = harvests[...]\nresultado = acima.groupby('zone').size().reset_index(name='acima_da_media')",
            solution: "harvests['media_zona'] = harvests.groupby('zone')['value'].transform('mean')\nacima = harvests[harvests['value'] > harvests['media_zona']]\nresultado = acima.groupby('zone').size().reset_index(name='acima_da_media')",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'Destaques de cada guilda: some o value por collector_id (só quem colheu), traga a guild de cada coletor com um dicionário {collector_id: guild} e .map, calcule com transform a média desses totais dentro de cada guild e mantenha os coletores acima da média da própria guilda. Devolva collector_id, guild e valor (o total do coletor, 2 casas).',
            expectedColumns: ['collector_id', 'guild', 'valor'],
            starter: "t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nguilda = dict(zip(collectors['collector_id'], collectors['guild']))\nt['guild'] = ...\nt['media_guilda'] = ...\nresultado = t[...][['collector_id', 'guild', 'valor']].round(2)",
            solution: "t = harvests.groupby('collector_id', as_index=False)['value'].sum().rename(columns={'value': 'valor'})\nguilda = dict(zip(collectors['collector_id'], collectors['guild']))\nt['guild'] = t['collector_id'].map(guilda)\nt['media_guilda'] = t.groupby('guild')['valor'].transform('mean')\nresultado = t[t['valor'] > t['media_guilda']][['collector_id', 'guild', 'valor']].round(2)",
          },
        ],
      },
      {
        title: 'Os Falsos Conselheiros',
        briefing: 'Alguns conselheiros resumem errado e ninguém percebe: contam só o que não é nulo, tiram média de médias, perdem grupos inteiros. Desmascare cada um antes da votação.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Quantos pedidos cada client fez em orders? O conselheiro contou com ["delivered_on"].count(), que ignora os pedidos sem data de entrega. Conte TODAS as linhas de cada cliente e devolva client e pedidos.',
            expectedColumns: ['client', 'pedidos'],
            starter: "resultado = orders.groupby('client')['delivered_on'].count().reset_index(name='pedidos')",
            solution: "resultado = orders.groupby('client').size().reset_index(name='pedidos')",
          },
          {
            kind: 'python', dataset: F, difficulty: 'medium',
            prompt: 'Qual é o ticket médio dos pedidos ENTREGUES de orders? O conselheiro calculou a média das médias de cada cliente, o que dá o mesmo peso a quem fez 6 pedidos entregues e a quem fez 12. Calcule a média de amount sobre todos os pedidos entregues e guarde em resultado, arredondada a 2 casas.',
            expectedColumns: ['valor'],
            starter: "entregues = orders[orders['status'] == 'entregue']\nresultado = round(entregues.groupby('client')['amount'].mean().mean(), 2)",
            solution: "entregues = orders[orders['status'] == 'entregue']\nresultado = round(entregues['amount'].mean(), 2)",
          },
          {
            kind: 'python', dataset: K, difficulty: 'hard',
            prompt: 'No reino, o faturamento por cidade do cliente não fecha com o total: groupby descarta por padrão as chaves nulas, e alguns clientes não têm cidade. Traga a city de cada venda com um dicionário {customer_id: city} e .map na coluna cidade, agrupe com dropna=False e devolva cidade e faturamento (soma de total, 2 casas), incluindo a linha dos sem cidade.',
            expectedColumns: ['cidade', 'faturamento'],
            starter: "cidade = dict(zip(customers['customer_id'], customers['city']))\nsales['cidade'] = sales['customer_id'].map(cidade)\nresultado = sales.groupby('cidade', as_index=False)['total'].sum()",
            solution: "cidade = dict(zip(customers['customer_id'], customers['city']))\nsales['cidade'] = sales['customer_id'].map(cidade)\nresultado = sales.groupby('cidade', as_index=False, dropna=False)['total'].sum().rename(columns={'total': 'faturamento'}).round(2)",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'O conselheiro usou groupby("client").first() para ver o primeiro pedido de cada cliente, mas first() pega o primeiro valor NÃO nulo de cada coluna separadamente e mistura pedidos diferentes na mesma linha. Pegue a primeira LINHA de cada cliente (orders já está em ordem de ordered_on) com groupby(...).head(1) e devolva client, order_id e shipped_on.',
            expectedColumns: ['client', 'order_id', 'shipped_on'],
            starter: "resultado = orders.groupby('client').first()[['order_id', 'shipped_on']]",
            solution: "resultado = orders.groupby('client').head(1)[['client', 'order_id', 'shipped_on']]",
          },
          {
            kind: 'python', dataset: F, difficulty: 'hard',
            prompt: 'O conselheiro gravou a mediana de kg de cada coletor direto numa coluna com groupby(...).median(): o resultado tem uma linha por coletor e se alinha pelo índice com as linhas erradas. Use transform para ter a mediana do coletor em cada colheita e devolva harvest_id e diferenca (kg menos a mediana do coletor, 2 casas).',
            expectedColumns: ['harvest_id', 'diferenca'],
            starter: "harvests['mediana'] = harvests.groupby('collector_id')['kg'].median()\nharvests['diferenca'] = (harvests['kg'] - harvests['mediana']).round(2)\nresultado = harvests[['harvest_id', 'diferenca']]",
            solution: "harvests['mediana'] = harvests.groupby('collector_id')['kg'].transform('median')\nharvests['diferenca'] = (harvests['kg'] - harvests['mediana']).round(2)\nresultado = harvests[['harvest_id', 'diferenca']]",
          },
        ],
      },
    ],
  },
}
