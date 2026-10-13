import type { NewStage } from './helpers.ts'

const F = 'forest'

const HINT_COSTS = [10, 20, 30, 60] as const
const hints = (...items: [string, string][]) => items.map(([title, body], i) => ({ title, body, cost: HINT_COSTS[i] }))

const stage: NewStage = {
  id: 'py-apply',
  name: 'APPLY & MAP',
  subtitle: 'O Moinho das Mil Linhas',
  description: 'Transforme colunas com apply, map e operações vetorizadas (np.where, np.select, acessor .str, map com dicionário) e aprenda quando usar cada um e por quê.',
  narrative: 'À beira do rio da floresta gira um moinho antigo. Cada pá carrega uma linha da tabela, uma de cada vez, e o moinho range devagar. Os aprendizes descobriram que a correnteza inteira pode girar tudo de uma vez, desde que se saiba conduzir a água.',
  artKey: 'alchemy',
  published: true,
  xpReward: 136,
  coinReward: 45,
  missions: [
    // -----------------------------------------------------------------------
    // M1: combina com a fase anterior (funções e exceções) usando apply e map
    // -----------------------------------------------------------------------
    {
      title: 'A Pá que Gira Linha a Linha',
      briefing: 'O moleiro guarda funções antigas, escritas com try/except, que tratam um valor por vez. O apply e o map levam essas funções para cada linha da tabela. Comece por elas antes de aprender a correnteza vetorizada.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'A coluna kg de field_log é texto: tem vírgula decimal ("12,5"), espaços, "n/d" e valores nulos. Escreva a função para_kg(texto) que devolve o número (float) e, se a conversão falhar por qualquer um desses motivos, devolve None. Aplique-a com .apply na coluna kg e devolva log_id e kg_num.',
          expectedColumns: ['log_id', 'kg_num'],
          starter: "def para_kg(texto):\n    try:\n        ...\n    except (...):\n        return None\n\nfield_log['kg_num'] = field_log['kg'].apply(para_kg)\nresultado = field_log[['log_id', 'kg_num']]",
          solution: "def para_kg(texto):\n    try:\n        return float(texto.strip().replace(',', '.'))\n    except (AttributeError, ValueError):\n        return None\n\nfield_log['kg_num'] = field_log['kg'].apply(para_kg)\nresultado = field_log[['log_id', 'kg_num']]",
          skills: ['py.apply-map', 'py.exceptions', 'py.type-convert'],
          hints: [
            'Olhe os três tipos de problema da coluna: separador decimal, espaços sobrando e valores que não são número (inclusive None).',
            'float("n/d") levanta ValueError; chamar .strip() em None levanta AttributeError. O except precisa capturar os dois.',
            'Dentro do try, faça float(texto.strip().replace(",", ".")). O .apply chama a função uma vez para cada valor da coluna.',
          ],
          explanation: "def para_kg(texto):\n    try:\n        return float(texto.strip().replace(',', '.'))\n    except (AttributeError, ValueError):\n        return None\n\nfield_log['kg_num'] = field_log['kg'].apply(para_kg)\nresultado = field_log[['log_id', 'kg_num']]\n\nSeries.apply chama a função para cada valor, como um laço escondido. A vírgula precisa virar ponto antes do float, e o None (sem .strip) e o \"n/d\" (sem número) caem no except e viram nulo.",
          commonErrors: [
            { solution: "def para_kg(texto):\n    try:\n        return float(texto.strip())\n    except (AttributeError, ValueError):\n        return None\n\nfield_log['kg_num'] = field_log['kg'].apply(para_kg)\nresultado = field_log[['log_id', 'kg_num']]", message: 'Sem trocar a vírgula por ponto, "12,5" levanta ValueError e vira None. Esses pesos são válidos: substitua "," por "." antes do float.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Conte as colheitas de harvests por categoria de espécie. Monte o dicionário {species_id: category} a partir de species, crie a coluna categoria com .map e marque as espécies fora do catálogo como "Fora do catálogo". Colunas: categoria e colheitas.',
          expectedColumns: ['categoria', 'colheitas'],
          starter: "cat = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(cat)...\nresultado = harvests.groupby('categoria').size().reset_index(name='colheitas')",
          solution: "cat = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(cat).fillna('Fora do catálogo')\nresultado = harvests.groupby('categoria').size().reset_index(name='colheitas')",
          skills: ['py.apply-map', 'py.nulls', 'py.groupby'],
          hints: [
            'Uma das espécies colhidas não existe no catálogo species. Veja o que o map faz com uma chave que não está no dicionário.',
            'O map devolve NaN para chaves ausentes, e o groupby descarta NaN. Preencha esses casos antes de agrupar.',
            'Encadeie .fillna("Fora do catálogo") logo depois do .map(cat) e depois conte com groupby(...).size().',
          ],
          explanation: "cat = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(cat).fillna('Fora do catálogo')\nresultado = harvests.groupby('categoria').size().reset_index(name='colheitas')\n\nO map com dicionário troca cada chave pelo valor correspondente e devolve NaN quando a chave não existe. O fillna transforma esse buraco num rótulo explícito, e as 3 colheitas da espécie 13 deixam de sumir da contagem.",
          commonErrors: [
            { solution: "cat = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].replace(cat).fillna('Fora do catálogo')\nresultado = harvests.groupby('categoria').size().reset_index(name='colheitas')", message: 'O replace troca só as chaves que encontra e mantém o resto como estava: a espécie 13 continuou como o número 13 e virou um grupo próprio. O map devolve NaN para chaves ausentes, que o fillna rotula.' },
            { solution: "cat = dict(zip(species['species_id'], species['category']))\nharvests['categoria'] = harvests['species_id'].map(cat)\nresultado = harvests.groupby('categoria').size().reset_index(name='colheitas')", message: 'As colheitas da espécie fora do catálogo ficaram com NaN e o groupby as descartou. Preencha com "Fora do catálogo" antes de agrupar.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'A guilda cobra uma taxa por colheita: 10% do value se a zona for "Pântano Antigo" (área de risco); fora dela, 5% do value se kg passar de 10; nos demais casos, 0. Escreva a função taxa(linha), aplique-a a cada linha de harvests e devolva harvest_id e taxa (2 casas).',
          expectedColumns: ['harvest_id', 'taxa'],
          starter: "def taxa(linha):\n    ...\n\nharvests['taxa'] = harvests.apply(taxa, ...).round(2)\nresultado = harvests[['harvest_id', 'taxa']]",
          solution: "def taxa(linha):\n    if linha['zone'] == 'Pântano Antigo':\n        return linha['value'] * 0.10\n    if linha['kg'] > 10:\n        return linha['value'] * 0.05\n    return 0.0\n\nharvests['taxa'] = harvests.apply(taxa, axis=1).round(2)\nresultado = harvests[['harvest_id', 'taxa']]",
          skills: ['py.apply-map', 'py.functions', 'py.conditionals'],
          hints: [
            'A regra usa duas colunas da mesma linha (zone e kg) e tem uma prioridade: a zona de risco vem primeiro.',
            'DataFrame.apply com axis=1 entrega cada linha como uma Series; dentro da função você acessa linha["zone"], linha["kg"], linha["value"].',
            'Teste a zona primeiro e retorne; só depois teste kg > 10; o último return devolve 0.0. Não esqueça axis=1 no apply.',
          ],
          explanation: "def taxa(linha):\n    if linha['zone'] == 'Pântano Antigo':\n        return linha['value'] * 0.10\n    if linha['kg'] > 10:\n        return linha['value'] * 0.05\n    return 0.0\n\nharvests['taxa'] = harvests.apply(taxa, axis=1).round(2)\nresultado = harvests[['harvest_id', 'taxa']]\n\nCom axis=1 a função recebe uma linha por vez e pode combinar várias colunas. A ordem dos testes é a regra de negócio: uma colheita pesada no Pântano paga 10%, não 5%.",
          commonErrors: [
            { solution: "def taxa(linha):\n    if linha['kg'] > 10:\n        return linha['value'] * 0.05\n    if linha['zone'] == 'Pântano Antigo':\n        return linha['value'] * 0.10\n    return 0.0\n\nharvests['taxa'] = harvests.apply(taxa, axis=1).round(2)\nresultado = harvests[['harvest_id', 'taxa']]", message: 'O teste de kg veio antes do teste da zona, então colheitas pesadas do Pântano Antigo pagaram 5% em vez de 10%. A zona de risco tem prioridade: teste-a primeiro.' },
          ],
        },
        {
          kind: 'choice', difficulty: 'medium',
          prompt: 'Um colega escreveu a função abaixo e rodou harvests.apply(taxa). O código parou com KeyError: \'value\', embora harvests tenha a coluna value. Por quê?',
          context: { code: { language: 'python', source: "def taxa(linha):\n    return linha['value'] * 0.05 if linha['kg'] > 10 else 0\n\nharvests['taxa'] = harvests.apply(taxa)" } },
          options: [
            'Sem axis=1, o apply passa cada COLUNA para a função; o índice dessa Series são os rótulos das linhas (0, 1, 2...), e não existe uma linha chamada "value"',
            'O apply só aceita funções lambda; uma função com def precisa de .map',
            'A expressão condicional numa linha só não funciona dentro de apply; é preciso usar np.where',
            'A coluna value é numérica e o apply converte tudo para texto antes de chamar a função',
          ],
          correct: 0,
          explanation: 'O padrão do DataFrame.apply é axis=0: a função recebe uma coluna inteira por vez. Dentro dela, linha["value"] procura o rótulo de LINHA "value" e levanta KeyError. Com axis=1 a função recebe cada linha e o acesso por nome de coluna funciona.',
          skills: ['py.apply-map', 'py.exceptions'],
          hints: [
            'Pense no que a função recebe a cada chamada quando o apply é usado sobre um DataFrame sem nenhum outro argumento.',
            'O DataFrame.apply tem um parâmetro axis. O valor padrão define se a função recebe linhas ou colunas.',
            'Se a função recebe uma coluna, o índice dessa Series são os rótulos das linhas. Que rótulo linha["value"] procuraria?',
          ],
          commonErrors: [{ option: 2, message: 'Expressões condicionais funcionam normalmente dentro de funções usadas no apply. O problema é o que a função recebe: sem axis=1, ela recebe colunas, não linhas.' }],
        },
        {
          kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Classifique cada pedido de orders pelo prazo de entrega em dias (delivered_on menos ordered_on): "sem entrega" quando não houver data de entrega, "rápido" até 7 dias, "normal" de 8 a 12 dias e "atrasado" acima de 12. Escreva a função prazo(dias), aplique-a e conte os pedidos de cada classe. Colunas: classe e pedidos.',
          expectedColumns: ['classe', 'pedidos'],
          starter: "dias = (orders['delivered_on'] - orders['ordered_on']).dt.days\n\ndef prazo(d):\n    ...\n\norders['classe'] = dias.apply(prazo)\nresultado = orders.groupby('classe').size().reset_index(name='pedidos')",
          solution: "dias = (orders['delivered_on'] - orders['ordered_on']).dt.days\n\ndef prazo(d):\n    if pd.isna(d):\n        return 'sem entrega'\n    if d <= 7:\n        return 'rápido'\n    if d <= 12:\n        return 'normal'\n    return 'atrasado'\n\norders['classe'] = dias.apply(prazo)\nresultado = orders.groupby('classe').size().reset_index(name='pedidos')",
          skills: ['py.apply-map', 'py.date-math', 'py.nulls'],
          hints: [
            'Os pedidos sem delivered_on geram uma diferença vazia (NaN). Veja como uma comparação como d <= 7 se comporta com NaN.',
            'Qualquer comparação com NaN dá False, então um NaN escorrega por todos os ifs e cai no último caso. Trate o nulo primeiro, com pd.isna.',
            'Comece a função com if pd.isna(d): return "sem entrega" e depois teste d <= 7 e d <= 12, nessa ordem.',
          ],
          explanation: "dias = (orders['delivered_on'] - orders['ordered_on']).dt.days\n\ndef prazo(d):\n    if pd.isna(d):\n        return 'sem entrega'\n    if d <= 7:\n        return 'rápido'\n    if d <= 12:\n        return 'normal'\n    return 'atrasado'\n\norders['classe'] = dias.apply(prazo)\nresultado = orders.groupby('classe').size().reset_index(name='pedidos')\n\nNaN comparado com qualquer número dá False. Sem o teste de nulo no início, os 10 pedidos não entregues seriam contados como \"atrasado\", inflando o problema de prazo.",
          commonErrors: [
            { solution: "dias = (orders['delivered_on'] - orders['ordered_on']).dt.days\n\ndef prazo(d):\n    if d <= 7:\n        return 'rápido'\n    if d <= 12:\n        return 'normal'\n    return 'atrasado'\n\norders['classe'] = dias.apply(prazo)\nresultado = orders.groupby('classe').size().reset_index(name='pedidos')", message: 'Os pedidos sem entrega têm dias = NaN, e toda comparação com NaN é False: eles caíram em "atrasado". Teste pd.isna(d) antes das faixas.' },
          ],
        },
        {
          kind: 'answer', format: 'number', difficulty: 'medium',
          prompt: 'Rode mentalmente (ou no editor de outro exercício) a função para_kg sobre a coluna kg de field_log, que tem 53 linhas. Em quantas linhas o resultado fica nulo?',
          context: {
            text: 'Valores problemáticos de field_log.kg: três linhas com "n/d", duas linhas nulas (None), várias com vírgula decimal ("6,4") e várias com espaços (" 8.0 "). Nenhuma das linhas problemáticas está entre as duplicadas.',
            code: { language: 'python', source: "def para_kg(texto):\n    try:\n        return float(texto.strip().replace(',', '.'))\n    except (AttributeError, ValueError):\n        return None" },
          },
          answers: [5],
          explanation: 'A função converte corretamente vírgulas e espaços. Ficam nulos apenas os 3 "n/d" (ValueError) e os 2 None (AttributeError no .strip), total 5. Contar quantos valores viraram nulo depois de uma conversão é a checagem básica para saber quanto dado se perdeu.',
          skills: ['py.apply-map', 'py.exceptions', 'py.interpretation'],
          hints: [
            'Separe os valores do contexto em dois grupos: os que a função consegue converter e os que caem no except.',
            'Vírgula e espaços são tratados pelo replace e pelo strip. Sobram os valores que não são número e os que nem são texto.',
            'Some as linhas com "n/d" e as linhas com None; as duplicadas não mudam essa conta.',
          ],
          commonErrors: [{ answer: 3, message: 'Os 3 "n/d" ficam nulos, mas os 2 valores None também: .strip() em None levanta AttributeError, que cai no except. São 5 nulos.' }],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M2: requisito de negócio com operações vetorizadas
    // -----------------------------------------------------------------------
    {
      title: 'A Correnteza do Conselho',
      briefing: 'O Conselho mandou uma lista de regras de negócio para o fechamento do mês. O moleiro avisa: nada de girar a pá linha por linha. Cada regra vira uma operação sobre a coluna inteira, com np.where, .str, map e clip.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Colheita "premium" é a que tem value de 600 ou mais. Para cada zone, mostre colheitas (total de colheitas da zona), premium (quantas são premium) e pct_premium (premium / colheitas x 100, 2 casas). Marque o premium com np.where.',
          expectedColumns: ['zone', 'colheitas', 'premium', 'pct_premium'],
          starter: "harvests['premium'] = np.where(..., 1, 0)\nr = harvests.groupby('zone').agg(colheitas=..., premium=...)\nr['pct_premium'] = ...\nresultado = r",
          solution: "harvests['premium'] = np.where(harvests['value'] >= 600, 1, 0)\nr = harvests.groupby('zone').agg(colheitas=('harvest_id', 'count'), premium=('premium', 'sum'))\nr['pct_premium'] = (100 * r['premium'] / r['colheitas']).round(2)\nresultado = r",
          skills: ['py.vectorize', 'py.named-agg', 'py.share-of-total'],
          hints: [
            'Cada colheita precisa de um marcador 1 ou 0 antes de agrupar; depois a soma do marcador conta as premium.',
            'np.where(condição, valor_se_sim, valor_se_não) avalia a coluna inteira de uma vez. O percentual usa o total DA ZONA no denominador.',
            "Use np.where(harvests['value'] >= 600, 1, 0), agregue com count e sum, e calcule 100 * premium / colheitas com round(2).",
          ],
          explanation: "harvests['premium'] = np.where(harvests['value'] >= 600, 1, 0)\nr = harvests.groupby('zone').agg(colheitas=('harvest_id', 'count'), premium=('premium', 'sum'))\nr['pct_premium'] = (100 * r['premium'] / r['colheitas']).round(2)\nresultado = r\n\nO np.where cria o marcador para as 140 linhas de uma vez, sem função por linha. Somar um marcador 0/1 conta os casos; dividir pela contagem do mesmo grupo dá a proporção dentro da zona.",
          commonErrors: [
            { solution: "harvests['premium'] = np.where(harvests['value'] >= 600, 1, 0)\nr = harvests.groupby('zone').agg(colheitas=('harvest_id', 'count'), premium=('premium', 'sum'))\nr['pct_premium'] = (100 * r['premium'] / len(harvests)).round(2)\nresultado = r", message: 'O percentual foi calculado sobre as 140 colheitas da floresta, não sobre as colheitas da zona. O denominador é a coluna colheitas do próprio grupo.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'A comissão da guilda depende da categoria da espécie: Fungo 12%, Resina 10%, Erva 6% e Fruto 6%. Colheitas de espécies fora do catálogo pagam 8%. Calcule a comissão (value x taxa) de cada colheita sem apply e devolva, por collector_id, a comissao total (2 casas).',
          expectedColumns: ['collector_id', 'comissao'],
          starter: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06}\ncat = dict(zip(species['species_id'], species['category']))\ntaxa = harvests['species_id'].map(cat).map(taxas)...\nharvests['comissao'] = ...\nresultado = ...",
          solution: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06}\ncat = dict(zip(species['species_id'], species['category']))\ntaxa = harvests['species_id'].map(cat).map(taxas).fillna(0.08)\nharvests['comissao'] = harvests['value'] * taxa\nresultado = harvests.groupby('collector_id', as_index=False)['comissao'].sum().round(2)",
          skills: ['py.apply-map', 'py.vectorize', 'py.business-metric'],
          hints: [
            'São duas traduções em sequência: species_id para categoria e categoria para taxa. As duas são tabelas de consulta.',
            'Dois .map encadeados fazem as duas traduções. A espécie fora do catálogo chega ao fim como NaN e precisa da taxa padrão.',
            'Complete com .fillna(0.08) depois do segundo map, multiplique value pela taxa e some por collector_id.',
          ],
          explanation: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06}\ncat = dict(zip(species['species_id'], species['category']))\ntaxa = harvests['species_id'].map(cat).map(taxas).fillna(0.08)\nharvests['comissao'] = harvests['value'] * taxa\nresultado = harvests.groupby('collector_id', as_index=False)['comissao'].sum().round(2)\n\nUm map com dicionário é uma consulta vetorizada: resolve a coluna inteira sem laço. A espécie 13 vira NaN no primeiro map; sem o fillna, a comissão dela seria NaN e o sum a ignoraria.",
          commonErrors: [
            { solution: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06}\ncat = dict(zip(species['species_id'], species['category']))\ntaxa = harvests['species_id'].map(cat).map(taxas)\nharvests['comissao'] = harvests['value'] * taxa\nresultado = harvests.groupby('collector_id', as_index=False)['comissao'].sum().round(2)", message: 'As colheitas fora do catálogo ficaram com taxa NaN, a comissão delas virou NaN e o sum as ignorou. Aplique a taxa padrão de 8% com fillna(0.08).' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Os crachás da guilda mostram a inicial do primeiro nome, um ponto, um espaço e o sobrenome em maiúsculas: "Ayla Musgo" vira "A. MUSGO". Use o acessor .str (sem apply) e devolva collector_id e cracha para todos os coletores.',
          expectedColumns: ['collector_id', 'cracha'],
          starter: "inicial = collectors['name'].str[0]\nsobrenome = collectors['name'].str.split().str[...]...\ncollectors['cracha'] = ...\nresultado = collectors[['collector_id', 'cracha']]",
          solution: "inicial = collectors['name'].str[0]\nsobrenome = collectors['name'].str.split().str[-1].str.upper()\ncollectors['cracha'] = inicial + '. ' + sobrenome\nresultado = collectors[['collector_id', 'cracha']]",
          skills: ['py.vectorize', 'py.strings'],
          hints: [
            'O crachá junta três pedaços: a primeira letra, o texto fixo ". " e a última palavra do nome em maiúsculas.',
            'O acessor .str aplica métodos de string à coluna inteira: .str[0] pega o primeiro caractere, .str.split() quebra em palavras.',
            'Depois de .str.split(), use .str[-1] para a última palavra e .str.upper(); concatene as Series com +.',
          ],
          explanation: "inicial = collectors['name'].str[0]\nsobrenome = collectors['name'].str.split().str[-1].str.upper()\ncollectors['cracha'] = inicial + '. ' + sobrenome\nresultado = collectors[['collector_id', 'cracha']]\n\nO acessor .str é a forma vetorizada dos métodos de texto: cada chamada vale para a coluna toda e devolve outra Series. Somar Series de texto com + concatena linha a linha.",
          commonErrors: [
            { solution: "inicial = collectors['name'].str[0]\nsobrenome = collectors['name'].str.split().str[-1]\ncollectors['cracha'] = inicial + '. ' + sobrenome\nresultado = collectors[['collector_id', 'cracha']]", message: 'O sobrenome ficou como no cadastro ("Musgo"). O crachá pede o sobrenome em maiúsculas: encadeie .str.upper().' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'O bônus de cada colheita é 5% do value, mas limitado a no máximo 40 por colheita. Calcule o bônus de forma vetorizada (o método .clip(upper=...) corta os valores acima de um teto) e devolva, por collector_id, o bonus total (2 casas).',
          expectedColumns: ['collector_id', 'bonus'],
          starter: "harvests['bonus'] = (harvests['value'] * 0.05).clip(...)\nresultado = ...",
          solution: "harvests['bonus'] = (harvests['value'] * 0.05).clip(upper=40)\nresultado = harvests.groupby('collector_id', as_index=False)['bonus'].sum().round(2)",
          skills: ['py.vectorize', 'py.groupby', 'py.business-metric'],
          hints: [
            'O teto vale para cada colheita, antes da soma por coletor; limitar o total do coletor seria outra regra.',
            'clip(upper=40) troca por 40 todo valor acima de 40 e mantém os outros. Ele funciona na coluna inteira, como np.minimum.',
            'Calcule (value * 0.05).clip(upper=40) numa coluna e some por collector_id com groupby.',
          ],
          explanation: "harvests['bonus'] = (harvests['value'] * 0.05).clip(upper=40)\nresultado = harvests.groupby('collector_id', as_index=False)['bonus'].sum().round(2)\n\nO clip é um teto vetorizado: equivale a min(x, 40) em cada linha, sem função própria. A ordem importa: o limite é por colheita, então ele vem antes do groupby.",
          commonErrors: [
            { solution: "harvests['bonus'] = (harvests['value'] * 0.05).clip(lower=40)\nresultado = harvests.groupby('collector_id', as_index=False)['bonus'].sum().round(2)", message: 'clip(lower=40) é um piso: todo bônus abaixo de 40 subiu para 40. O enunciado pede um teto, clip(upper=40).' },
            { solution: "harvests['bonus'] = harvests['value'] * 0.05\nresultado = harvests.groupby('collector_id', as_index=False)['bonus'].sum().clip(upper=40).round(2)", message: 'O teto foi aplicado no total de cada coletor, não em cada colheita. Corte o bônus linha a linha antes de somar.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Um pedido entregue está atrasado quando delivered_on chega mais de 10 dias depois de ordered_on. Considerando só os pedidos com status "entregue", mostre por client: entregues, atrasados e pct_atraso (atrasados / entregues x 100, 2 casas). Marque o atraso de forma vetorizada.',
          expectedColumns: ['client', 'entregues', 'atrasados', 'pct_atraso'],
          starter: "e = orders[orders['status'] == 'entregue'].copy()\ne['atrasado'] = np.where(..., 1, 0)\nr = e.groupby('client').agg(entregues=..., atrasados=...)\nr['pct_atraso'] = ...\nresultado = r",
          solution: "e = orders[orders['status'] == 'entregue'].copy()\ne['atrasado'] = np.where((e['delivered_on'] - e['ordered_on']).dt.days > 10, 1, 0)\nr = e.groupby('client').agg(entregues=('order_id', 'count'), atrasados=('atrasado', 'sum'))\nr['pct_atraso'] = (100 * r['atrasados'] / r['entregues']).round(2)\nresultado = r",
          skills: ['py.vectorize', 'py.date-math', 'py.share-of-total'],
          hints: [
            'Primeiro restrinja aos pedidos entregues; o denominador do percentual é só esse conjunto.',
            'A diferença de duas colunas de data é um Timedelta; .dt.days transforma em número e np.where vira a condição em 1/0.',
            'Use np.where((e["delivered_on"] - e["ordered_on"]).dt.days > 10, 1, 0), agregue com count e sum por client e calcule o percentual.',
          ],
          explanation: "e = orders[orders['status'] == 'entregue'].copy()\ne['atrasado'] = np.where((e['delivered_on'] - e['ordered_on']).dt.days > 10, 1, 0)\nr = e.groupby('client').agg(entregues=('order_id', 'count'), atrasados=('atrasado', 'sum'))\nr['pct_atraso'] = (100 * r['atrasados'] / r['entregues']).round(2)\nresultado = r\n\nFiltrar antes garante o denominador certo: um pedido cancelado não é um pedido entregue no prazo. O .copy() deixa claro que e é uma tabela nova, e a coluna criada não esbarra em orders.",
          commonErrors: [
            { solution: "e = orders.copy()\ne['atrasado'] = np.where((e['delivered_on'] - e['ordered_on']).dt.days > 10, 1, 0)\nr = e.groupby('client').agg(entregues=('order_id', 'count'), atrasados=('atrasado', 'sum'))\nr['pct_atraso'] = (100 * r['atrasados'] / r['entregues']).round(2)\nresultado = r", message: 'Sem filtrar o status, pedidos cancelados e pendentes entraram no denominador (e como "não atrasados", porque NaN > 10 é False). O percentual ficou menor que o real.' },
          ],
        },
        {
          kind: 'choice', difficulty: 'medium',
          prompt: 'Regra nova de frete: pedidos com amount de 500 ou mais têm frete 0; os outros pagam 35. Qual linha cria a coluna frete corretamente para todos os pedidos de orders?',
          options: [
            "orders['frete'] = 0 if orders['amount'] >= 500 else 35",
            "orders['frete'] = np.where(orders['amount'] >= 500, 35, 0)",
            "orders['frete'] = np.where(orders['amount'] >= 500, 0, 35)",
            "orders['frete'] = orders['amount'].map({500: 0}).fillna(35)",
          ],
          correct: 2,
          explanation: 'np.where(condição, se_verdadeiro, se_falso) avalia a coluna inteira: amount >= 500 recebe 0 e o resto 35. O if/else de Python precisa de UM booleano e levanta "truth value of a Series is ambiguous"; o map com {500: 0} só reconhece o valor exato 500; a segunda opção inverte os valores.',
          skills: ['py.vectorize', 'py.conditionals'],
          hints: [
            'Compare o que cada linha faz com uma coluna inteira de valores, e não com um único número.',
            'Um if de Python precisa decidir entre True e False uma vez só; uma Series tem 60 valores. O np.where decide linha a linha.',
            'Entre as opções com np.where, confira a ordem dos argumentos: primeiro o valor quando a condição é verdadeira.',
          ],
          commonErrors: [{ option: 0, message: 'O if/else de Python não funciona com uma Series inteira: ele levanta ValueError ("truth value of a Series is ambiguous"). Para decidir linha a linha, use np.where.' }],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M3: diagnosticar e corrigir
    // -----------------------------------------------------------------------
    {
      title: 'Engrenagens Emperradas',
      briefing: 'Alguém mexeu no moinho durante a noite. Os números saem, mas saem tortos, e às vezes a pá trava de vez. Cada código abaixo tem um defeito; encontre o motivo antes de trocar a peça.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'O código do colega soma o value de harvests por categoria de espécie, mas os totais não batem com o catálogo: ele passou para o .map uma Series cujo índice é a posição da linha (0 a 11), e não o species_id. Corrija o map e devolva categoria e valor (soma de value, 2 casas). Espécies fora do catálogo ficam de fora.',
          context: { code: { language: 'python', source: "harvests['categoria'] = harvests['species_id'].map(species['category'])\nresultado = harvests.groupby('categoria', as_index=False)['value'].sum().round(2)\nresultado.columns = ['categoria', 'valor']" } },
          expectedColumns: ['categoria', 'valor'],
          starter: "harvests['categoria'] = harvests['species_id'].map(species['category'])\nresultado = harvests.groupby('categoria', as_index=False)['value'].sum().round(2)\nresultado.columns = ['categoria', 'valor']",
          solution: "por_id = species.set_index('species_id')['category']\nharvests['categoria'] = harvests['species_id'].map(por_id)\nresultado = harvests.groupby('categoria', as_index=False)['value'].sum().round(2)\nresultado.columns = ['categoria', 'valor']",
          skills: ['py.apply-map', 'py.debug'],
          hints: [
            'Quando o map recebe uma Series, ele procura cada valor no ÍNDICE dessa Series. Qual é o índice de species["category"]?',
            'O índice de species é 0..11, então species_id 1 encontrou a categoria da linha 1, que é a espécie 2. Tudo ficou deslocado.',
            'Monte a Series de consulta com species.set_index("species_id")["category"] e passe essa Series para o map.',
          ],
          explanation: "por_id = species.set_index('species_id')['category']\nharvests['categoria'] = harvests['species_id'].map(por_id)\nresultado = harvests.groupby('categoria', as_index=False)['value'].sum().round(2)\nresultado.columns = ['categoria', 'valor']\n\nSeries.map(outra_series) usa o índice da outra Series como chave. Com set_index('species_id') a chave passa a ser o id da espécie; antes, cada colheita recebia a categoria da espécie seguinte, sem nenhum erro aparente.",
          commonErrors: [
            { solution: "harvests['categoria'] = harvests['species_id'].map(species['category'])\nresultado = harvests.groupby('categoria', as_index=False)['value'].sum().round(2)\nresultado.columns = ['categoria', 'valor']", message: 'Esse é o código original: o map consultou o índice posicional de species (0 a 11) e cada colheita recebeu a categoria da espécie seguinte. Use species.set_index("species_id")["category"].' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Uma colheita é "destaque" quando tem kg acima de 10 E foi feita no "Bosque Norte". O código do colega quebra com erro de tipo por causa da precedência do &. Corrija e devolva, para cada collector_id que colheu, destaques (quantas colheitas destaque ele tem, inclusive 0).',
          context: { code: { language: 'python', source: "harvests['destaque'] = np.where(harvests['kg'] > 10 & harvests['zone'] == 'Bosque Norte', 1, 0)\nresultado = harvests.groupby('collector_id', as_index=False)['destaque'].sum()" } },
          expectedColumns: ['collector_id', 'destaque'],
          starter: "harvests['destaque'] = np.where(harvests['kg'] > 10 & harvests['zone'] == 'Bosque Norte', 1, 0)\nresultado = harvests.groupby('collector_id', as_index=False)['destaque'].sum()",
          solution: "harvests['destaque'] = np.where((harvests['kg'] > 10) & (harvests['zone'] == 'Bosque Norte'), 1, 0)\nresultado = harvests.groupby('collector_id', as_index=False)['destaque'].sum()",
          skills: ['py.vectorize', 'py.mask', 'py.debug'],
          hints: [
            'Leia a mensagem do erro: ele acontece antes mesmo do np.where, ao montar a condição.',
            'Em Python o & tem precedência maior que > e ==, então 10 & harvests["zone"] é calculado primeiro, misturando número e texto.',
            'Coloque cada comparação entre parênteses: (harvests["kg"] > 10) & (harvests["zone"] == "Bosque Norte").',
          ],
          explanation: "harvests['destaque'] = np.where((harvests['kg'] > 10) & (harvests['zone'] == 'Bosque Norte'), 1, 0)\nresultado = harvests.groupby('collector_id', as_index=False)['destaque'].sum()\n\nO & é um operador bit a bit e é avaliado antes das comparações. Os parênteses fazem cada comparação virar uma Series booleana antes de combiná-las. Somar o marcador mantém os coletores com 0 destaques.",
          commonErrors: [
            { solution: "harvests['destaque'] = np.where((harvests['kg'] > 10) | (harvests['zone'] == 'Bosque Norte'), 1, 0)\nresultado = harvests.groupby('collector_id', as_index=False)['destaque'].sum()", message: 'O | significa OU: contou colheitas pesadas de qualquer zona e todas as do Bosque Norte. A regra exige as duas condições ao mesmo tempo, com &.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'A função faixa(valor) devolve "alto" para value de 800 ou mais, "médio" de 300 a 800 e "baixo" abaixo de 300. O colega chamou faixa(harvests["value"]) e recebeu "ValueError: The truth value of a Series is ambiguous". Aplique a função corretamente e conte as colheitas de cada faixa. Colunas: faixa e colheitas.',
          context: { code: { language: 'python', source: "def faixa(valor):\n    if valor >= 800:\n        return 'alto'\n    if valor >= 300:\n        return 'médio'\n    return 'baixo'\n\nharvests['faixa'] = faixa(harvests['value'])" } },
          expectedColumns: ['faixa', 'colheitas'],
          starter: "def faixa(valor):\n    if valor >= 800:\n        return 'alto'\n    if valor >= 300:\n        return 'médio'\n    return 'baixo'\n\nharvests['faixa'] = faixa(harvests['value'])\nresultado = harvests.groupby('faixa').size().reset_index(name='colheitas')",
          solution: "def faixa(valor):\n    if valor >= 800:\n        return 'alto'\n    if valor >= 300:\n        return 'médio'\n    return 'baixo'\n\nharvests['faixa'] = harvests['value'].apply(faixa)\nresultado = harvests.groupby('faixa').size().reset_index(name='colheitas')",
          skills: ['py.apply-map', 'py.functions', 'py.debug'],
          hints: [
            'A função foi escrita para receber UM número. O que ela recebeu de fato na chamada do colega?',
            'Um if com uma Series inteira não sabe se deve considerar todos os valores, algum deles ou nenhum: por isso o erro de ambiguidade.',
            'Passe a função para o .apply da coluna value, que a chama uma vez por valor, e conte por faixa com groupby(...).size().',
          ],
          explanation: "def faixa(valor):\n    if valor >= 800:\n        return 'alto'\n    if valor >= 300:\n        return 'médio'\n    return 'baixo'\n\nharvests['faixa'] = harvests['value'].apply(faixa)\nresultado = harvests.groupby('faixa').size().reset_index(name='colheitas')\n\nFunções com if são escalares: decidem sobre um valor. O .apply leva a função a cada elemento. Para regras simples como esta, np.select faria o mesmo de forma vetorizada.",
          commonErrors: [
            { solution: "def faixa(valor):\n    if valor >= 300:\n        return 'médio'\n    if valor >= 800:\n        return 'alto'\n    return 'baixo'\n\nharvests['faixa'] = harvests['value'].apply(faixa)\nresultado = harvests.groupby('faixa').size().reset_index(name='colheitas')", message: 'Com o teste de 300 primeiro, todo valor de 800 ou mais já sai como "médio" e a faixa "alto" some. Teste do limite maior para o menor.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'O colega quer o collector_id de cada registro de field_log usando o dicionário {nome: collector_id} de collectors, mas quase tudo virou NaN: os nomes do caderno têm espaços sobrando e letras trocadas de caixa. Padronize os nomes com o acessor .str antes do map e devolva collector_id e registros (quantas linhas de field_log cada coletor tem, contando as duplicadas).',
          context: { code: { language: 'python', source: "ids = dict(zip(collectors['name'], collectors['collector_id']))\nfield_log['collector_id'] = field_log['collector'].map(ids)\nresultado = field_log.groupby('collector_id').size().reset_index(name='registros')" } },
          expectedColumns: ['collector_id', 'registros'],
          starter: "ids = dict(zip(collectors['name'], collectors['collector_id']))\nnomes = field_log['collector']...\nfield_log['collector_id'] = nomes.map(ids)\nresultado = field_log.groupby('collector_id').size().reset_index(name='registros')",
          solution: "ids = dict(zip(collectors['name'], collectors['collector_id']))\nnomes = field_log['collector'].str.strip().str.title()\nfield_log['collector_id'] = nomes.map(ids)\nresultado = field_log.groupby('collector_id').size().reset_index(name='registros')",
          skills: ['py.apply-map', 'py.text-clean', 'py.debug'],
          hints: [
            'Compare alguns valores de field_log["collector"] com os nomes de collectors: o dicionário só encontra chaves idênticas.',
            'Há dois problemas no texto: espaços nas pontas e caixa diferente ("ELORA CIPRESTE", "elora cipreste "). O acessor .str resolve os dois.',
            'Encadeie .str.strip().str.title() na coluna collector antes do .map(ids).',
          ],
          explanation: "ids = dict(zip(collectors['name'], collectors['collector_id']))\nnomes = field_log['collector'].str.strip().str.title()\nfield_log['collector_id'] = nomes.map(ids)\nresultado = field_log.groupby('collector_id').size().reset_index(name='registros')\n\nO map com dicionário exige igualdade exata da chave. Normalizar o texto antes (strip para espaços, title para a caixa) faz os 53 registros encontrarem seu coletor.",
          commonErrors: [
            { solution: "ids = dict(zip(collectors['name'], collectors['collector_id']))\nnomes = field_log['collector'].str.strip()\nfield_log['collector_id'] = nomes.map(ids)\nresultado = field_log.groupby('collector_id').size().reset_index(name='registros')", message: 'O strip tirou os espaços, mas os nomes em MAIÚSCULAS ou minúsculas continuam diferentes das chaves do dicionário e viraram NaN. Padronize também a caixa com .str.title().' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'A função nivel(kg) do colega devolve "leve" abaixo de 4 kg e "médio" abaixo de 10 kg, mas esqueceu o caso restante: as colheitas de 10 kg ou mais receberam None e sumiram da contagem. Corrija a função para devolver "pesado" nesses casos e conte as colheitas de cada nivel.',
          context: { code: { language: 'python', source: "def nivel(kg):\n    if kg < 4:\n        return 'leve'\n    elif kg < 10:\n        return 'médio'\n\nharvests['nivel'] = harvests['kg'].apply(nivel)\nresultado = harvests.groupby('nivel').size().reset_index(name='colheitas')" } },
          expectedColumns: ['nivel', 'colheitas'],
          starter: "def nivel(kg):\n    if kg < 4:\n        return 'leve'\n    elif kg < 10:\n        return 'médio'\n\nharvests['nivel'] = harvests['kg'].apply(nivel)\nresultado = harvests.groupby('nivel').size().reset_index(name='colheitas')",
          solution: "def nivel(kg):\n    if kg < 4:\n        return 'leve'\n    elif kg < 10:\n        return 'médio'\n    return 'pesado'\n\nharvests['nivel'] = harvests['kg'].apply(nivel)\nresultado = harvests.groupby('nivel').size().reset_index(name='colheitas')",
          skills: ['py.apply-map', 'py.functions', 'py.debug'],
          hints: [
            'Some as contagens do resultado do colega: o total não chega a 140. Para onde foram as outras colheitas?',
            'Uma função Python que termina sem return devolve None, e o groupby descarta as chaves None.',
            'Acrescente um return "pesado" no fim da função, fora dos ifs, para cobrir todo o resto.',
          ],
          explanation: "def nivel(kg):\n    if kg < 4:\n        return 'leve'\n    elif kg < 10:\n        return 'médio'\n    return 'pesado'\n\nharvests['nivel'] = harvests['kg'].apply(nivel)\nresultado = harvests.groupby('nivel').size().reset_index(name='colheitas')\n\nToda função usada no apply deve ter um retorno para qualquer entrada. O None silencioso não gera erro: as colheitas pesadas simplesmente desapareceram do relatório.",
          commonErrors: [
            { solution: "def nivel(kg):\n    if kg < 4:\n        return 'leve'\n    elif kg < 10:\n        return 'médio'\n\nharvests['nivel'] = harvests['kg'].apply(nivel)\nresultado = harvests.groupby('nivel').size().reset_index(name='colheitas')", message: 'É o código original: as colheitas de 10 kg ou mais recebem None e o groupby as descarta. Inclua o retorno "pesado" para o caso restante.' },
          ],
        },
        {
          kind: 'choice', difficulty: 'hard',
          prompt: "Para arredondar o peso ao quilo inteiro, um colega usou harvests['kg_int'] = harvests['kg'].apply(int). A soma de kg_int deu 1039, enquanto a soma de harvests['kg'].round(0) deu 1102 (e a soma real de kg é 1107,59). O que explica a diferença?",
          options: [
            'O apply ignora as linhas com valores decimais e elas ficam fora da soma',
            'int() corta a parte decimal (7,9 vira 7) em vez de arredondar; cada colheita perde em média meio quilo, e isso se acumula nas 140 colheitas',
            'round(0) arredonda sempre para cima, por isso a soma dele é maior',
            'O apply converte a coluna para texto e a soma concatena os valores',
          ],
          correct: 1,
          explanation: 'int(7.9) devolve 7: a função trunca, não arredonda. Cada colheita perde a parte decimal inteira, em média meio quilo, o que dá cerca de 70 kg a menos que o peso real nas 140 linhas. round(0) vai para o inteiro mais próximo, ora para cima, ora para baixo, e os erros se compensam.',
          skills: ['py.apply-map', 'py.type-convert', 'py.debug'],
          hints: [
            'Experimente mentalmente as duas operações com 7,9 e com 7,2.',
            'int() e round() fazem coisas diferentes com a parte decimal. Uma delas sempre descarta, a outra escolhe o inteiro mais próximo.',
            'Se cada colheita perde algo entre 0 e 1 kg, quanto se perde em média por linha? Compare isso com a distância entre 1039 e 1107,59.',
          ],
          commonErrors: [{ option: 2, message: 'round(0) não arredonda sempre para cima: vai para o inteiro mais próximo. Quem distorce a soma é o int(), que sempre corta a parte decimal.' }],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M4: escolher e comparar abordagens
    // -----------------------------------------------------------------------
    {
      title: 'Pá ou Correnteza',
      briefing: 'O moleiro coloca duas soluções lado a lado e pergunta qual você manteria no moinho. As duas podem dar o mesmo número; uma delas quebra com nulos, outra demora cem vezes mais, outra lê melhor. Escolha com motivo.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'choice', difficulty: 'medium',
          prompt: 'Você precisa da categoria de cada uma das 140 colheitas de harvests, consultando species pelo species_id. Qual abordagem é a mais adequada?',
          options: [
            "Um for sobre harvests.index que faz species.loc[species['species_id'] == sid, 'category'] linha a linha",
            "harvests.apply(lambda r: species[species['species_id'] == r['species_id']]['category'].iloc[0], axis=1)",
            "harvests['species_id'].map(species.set_index('species_id')['category']), ou um merge com species[['species_id', 'category']]",
            'Doze np.where encadeados, um para cada species_id do catálogo',
          ],
          correct: 2,
          explanation: 'O map com uma Series indexada pelo id (ou o merge) faz a consulta da coluna inteira de uma vez e devolve NaN para a espécie fora do catálogo. O laço e o apply filtram species 140 vezes; o apply ainda quebra com IndexError na espécie 13 (iloc[0] de uma seleção vazia). Doze np.where são frágeis: cada espécie nova exige mudar o código.',
          skills: ['py.apply-map', 'py.vectorize'],
          hints: [
            'Compare as opções por três critérios: quantas vezes species é filtrada, o que acontece com a espécie que não está no catálogo e quanto código muda se o catálogo crescer.',
            'Uma consulta por chave é exatamente o que map com Series indexada (ou merge) faz, de forma vetorizada.',
            'Pense no que iloc[0] faz quando a seleção de species volta vazia, como acontece com species_id 13.',
          ],
          commonErrors: [{ option: 1, message: 'O apply com filtro por linha funciona para as espécies do catálogo, mas filtra species 140 vezes e quebra com IndexError na espécie 13. O map com Series indexada pelo id resolve tudo de uma vez.' }],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Colheitas do Pântano Antigo têm desconto de 10% no valor líquido por causa do risco. O colega calcula isso com harvests.apply(lambda r: r["value"] * 0.9 if r["zone"] == "Pântano Antigo" else r["value"], axis=1). Reescreva a conta de forma vetorizada e devolva, por zone, valor_liquido (soma, 2 casas).',
          context: { code: { language: 'python', source: "harvests['liquido'] = harvests.apply(lambda r: r['value'] * 0.9 if r['zone'] == 'Pântano Antigo' else r['value'], axis=1)" } },
          expectedColumns: ['zone', 'valor_liquido'],
          starter: "harvests['liquido'] = np.where(...)\nresultado = harvests.groupby('zone', as_index=False).agg(valor_liquido=('liquido', 'sum')).round(2)",
          solution: "harvests['liquido'] = np.where(harvests['zone'] == 'Pântano Antigo', harvests['value'] * 0.9, harvests['value'])\nresultado = harvests.groupby('zone', as_index=False).agg(valor_liquido=('liquido', 'sum')).round(2)",
          skills: ['py.vectorize', 'py.apply-map', 'py.groupby'],
          hints: [
            'A lambda tem uma única condição com dois resultados possíveis, ambos calculados a partir de colunas da mesma linha.',
            'Uma condição com dois resultados é exatamente o formato de np.where; os dois resultados podem ser Series inteiras, não só constantes.',
            'Use np.where(zone == "Pântano Antigo", value * 0.9, value) e some por zone.',
          ],
          explanation: "harvests['liquido'] = np.where(harvests['zone'] == 'Pântano Antigo', harvests['value'] * 0.9, harvests['value'])\nresultado = harvests.groupby('zone', as_index=False).agg(valor_liquido=('liquido', 'sum')).round(2)\n\nO np.where aceita arrays nos dois ramos: para cada linha, pega o valor com desconto ou o valor cheio. O apply com axis=1 monta uma Series por linha e chama Python 140 vezes para chegar aos mesmos números.",
          commonErrors: [
            { solution: "harvests['liquido'] = np.where(harvests['zone'] == 'Pântano Antigo', harvests['value'], harvests['value'] * 0.9)\nresultado = harvests.groupby('zone', as_index=False).agg(valor_liquido=('liquido', 'sum')).round(2)", message: 'Os ramos do np.where ficaram invertidos: o desconto foi aplicado em todas as zonas menos no Pântano Antigo. O segundo argumento é o resultado quando a condição é verdadeira.' },
          ],
        },
        {
          kind: 'choice', difficulty: 'hard',
          prompt: 'O colega escreveu a classificação abaixo com np.select. Que faixa recebe uma colheita com value 1500?',
          context: { code: { language: 'python', source: "condicoes = [harvests['value'] >= 300, harvests['value'] >= 800]\nescolhas = ['médio', 'alto']\nharvests['faixa'] = np.select(condicoes, escolhas, default='baixo')" } },
          options: ['"alto", porque é a condição mais restritiva', '"médio", porque o np.select usa a primeira condição verdadeira da lista', '"baixo", porque com duas condições verdadeiras o np.select usa o default', 'As duas faixas, separadas por vírgula'],
          correct: 1,
          explanation: 'O np.select percorre as condições na ordem da lista e, para cada linha, usa a escolha da PRIMEIRA condição verdadeira. 1500 >= 300 já é verdadeiro, então a linha vira "médio" e nenhuma colheita chega a "alto". As condições devem ir da mais restritiva para a menos restritiva.',
          skills: ['py.vectorize', 'py.conditionals'],
          hints: [
            'Avalie as duas condições para o valor 1500 e veja quantas são verdadeiras.',
            'Quando mais de uma condição é verdadeira, o np.select não combina nada: ele escolhe uma pela posição na lista.',
            'A regra é a mesma de uma cadeia if/elif: vence quem aparece primeiro.',
          ],
          commonErrors: [{ option: 0, message: 'O np.select não procura a condição mais restritiva: usa a primeira verdadeira da lista. Como >= 300 vem antes, 1500 vira "médio".' }],
        },
        {
          kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Compare: field_log["kg"].apply(lambda s: s.strip()) quebra com AttributeError nas linhas nulas, enquanto o acessor .str devolve NaN e segue em frente. Remova as linhas duplicadas de field_log, converta kg para número só com o acessor .str e pd.to_numeric(errors="coerce") (vírgula vira ponto) e devolva, por quality (nulos como "sem nota"), kg_total (2 casas).',
          expectedColumns: ['quality', 'kg_total'],
          starter: "fl = field_log.drop_duplicates().copy()\nfl['kg_num'] = pd.to_numeric(fl['kg'].str..., errors='coerce')\nfl['quality'] = ...\nresultado = ...",
          solution: "fl = field_log.drop_duplicates().copy()\nfl['kg_num'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality', as_index=False).agg(kg_total=('kg_num', 'sum')).round(2)",
          skills: ['py.vectorize', 'py.type-convert', 'py.nulls'],
          hints: [
            'São três etapas: tirar as duplicadas, transformar o texto em número e dar um rótulo aos registros sem nota.',
            'Os métodos do acessor .str pulam os nulos (devolvem NaN); o pd.to_numeric com errors="coerce" transforma "n/d" em NaN.',
            'Use .str.strip().str.replace(",", ".") dentro do pd.to_numeric, preencha quality com fillna("sem nota") e some kg_num por quality.',
          ],
          explanation: "fl = field_log.drop_duplicates().copy()\nfl['kg_num'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality', as_index=False).agg(kg_total=('kg_num', 'sum')).round(2)\n\nO acessor .str é vetorizado e seguro com nulos; a lambda com .strip() precisa de try/except para não quebrar. O to_numeric com coerce faz em uma linha o que a função para_kg fazia com apply.",
          commonErrors: [
            { solution: "fl = field_log.drop_duplicates().copy()\nfl['kg_num'] = pd.to_numeric(fl['kg'].str.strip(), errors='coerce')\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality', as_index=False).agg(kg_total=('kg_num', 'sum')).round(2)", message: 'Sem trocar a vírgula por ponto, valores como "6,4" viraram NaN no to_numeric e saíram da soma. Inclua .str.replace(",", ".").' },
            { solution: "fl = field_log.copy()\nfl['kg_num'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['quality'] = fl['quality'].fillna('sem nota')\nresultado = fl.groupby('quality', as_index=False).agg(kg_total=('kg_num', 'sum')).round(2)", message: 'As linhas duplicadas do caderno foram somadas duas vezes. Remova as duplicatas exatas com drop_duplicates() antes de somar.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Para cada guild, qual percentual das colheitas aconteceu na zona de casa do coletor (zone igual a home_zone)? Você precisa de DUAS colunas de collectors (guild e home_zone), então prefira um merge a dois map. Devolva guild e pct_em_casa (0 a 100, 2 casas).',
          expectedColumns: ['guild', 'pct_em_casa'],
          starter: "m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')\nm['em_casa'] = ...\nresultado = ...",
          solution: "m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')\nm['em_casa'] = m['zone'] == m['home_zone']\nresultado = m.groupby('guild', as_index=False).agg(pct_em_casa=('em_casa', 'mean'))\nresultado['pct_em_casa'] = (100 * resultado['pct_em_casa']).round(2)",
          skills: ['py.merge', 'py.vectorize', 'py.share-of-total'],
          hints: [
            'Cada colheita precisa saber a guilda e a zona de casa do seu coletor; as duas informações estão em collectors.',
            'Um merge traz as duas colunas de uma vez. A comparação zone == home_zone é vetorizada e dá True/False por linha.',
            'A média de uma coluna booleana é a proporção de True. Agrupe por guild, tire a média e multiplique por 100.',
          ],
          explanation: "m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')\nm['em_casa'] = m['zone'] == m['home_zone']\nresultado = m.groupby('guild', as_index=False).agg(pct_em_casa=('em_casa', 'mean'))\nresultado['pct_em_casa'] = (100 * resultado['pct_em_casa']).round(2)\n\nmap é ótimo para trazer UMA coluna por chave; para várias, o merge evita montar um dicionário por coluna. A média de um booleano já é a proporção, sem precisar contar e dividir.",
          commonErrors: [
            { solution: "m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')\nm['em_casa'] = m['zone'] == m['home_zone']\nresultado = m.groupby('guild', as_index=False).agg(pct_em_casa=('em_casa', 'sum'))", message: 'A soma dos True conta quantas colheitas foram em casa, mas o enunciado pede o percentual. Use a média do booleano e multiplique por 100.' },
          ],
        },
        {
          kind: 'choice', difficulty: 'medium',
          prompt: "harvests['value'].apply(lambda v: v * 1.1) e harvests['value'] * 1.1 produzem a mesma coluna. Por que a segunda forma é a preferida?",
          options: [
            'Porque o apply trata NaN de forma diferente e pode gerar zeros',
            'Porque a operação vetorizada roda sobre o array inteiro em código compilado, sem chamar uma função Python por valor; é mais rápida e mais curta',
            'Porque a forma vetorizada altera harvests no lugar e economiza memória',
            'Não há diferença real; é só uma questão de estilo',
          ],
          correct: 1,
          explanation: 'Os dois resultados são idênticos, inclusive com NaN (que se propaga nas duas). A diferença é como a conta é feita: o apply chama a lambda uma vez por linha, em Python; a multiplicação vetorizada é executada pelo NumPy sobre o array inteiro, muito mais rápida em tabelas grandes. Nenhuma das duas altera harvests sem atribuição.',
          skills: ['py.vectorize', 'py.apply-map'],
          hints: [
            'As duas formas devolvem os mesmos números; a diferença está em quem executa a conta e quantas vezes.',
            'Conte quantas chamadas de função Python cada forma faz para uma coluna de 1 milhão de linhas.',
            'Nenhuma das duas muda harvests sozinha: o resultado só fica guardado se você atribuir a uma coluna.',
          ],
          commonErrors: [{ option: 3, message: 'Em tabelas pequenas a diferença não aparece, mas ela existe: o apply chama Python uma vez por valor e a operação vetorizada roda em código compilado. Em milhões de linhas, isso muda o tempo de minutos para frações de segundo.' }],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M5: caso aplicado em várias etapas
    // -----------------------------------------------------------------------
    {
      title: 'O Fechamento do Moinho',
      briefing: 'Fim de semestre. O Conselho quer o fechamento completo da guilda: comissões por categoria, faixas de peso, bônus de quem trabalhou longe de casa e uma tabela final por guilda. Cada etapa reaproveita a anterior; escolha a ferramenta certa em cada uma.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Etapa 1. Comissões por categoria: Fungo 12%, Resina 10%, Erva 6%, Fruto 6% e 8% para espécies fora do catálogo (rotuladas "Fora do catálogo"). Traga a categoria com map usando uma Series de species indexada pelo species_id. Devolva categoria, valor (soma de value) e comissao (soma de value x taxa), 2 casas.',
          expectedColumns: ['categoria', 'valor', 'comissao'],
          starter: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06, 'Fora do catálogo': 0.08}\nharvests['categoria'] = ...\nharvests['comissao'] = ...\nresultado = ...",
          solution: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06, 'Fora do catálogo': 0.08}\nharvests['categoria'] = harvests['species_id'].map(species.set_index('species_id')['category']).fillna('Fora do catálogo')\nharvests['comissao'] = harvests['value'] * harvests['categoria'].map(taxas)\nresultado = harvests.groupby('categoria', as_index=False).agg(valor=('value', 'sum'), comissao=('comissao', 'sum')).round(2)",
          skills: ['py.apply-map', 'py.named-agg', 'py.business-metric'],
          hints: [
            'O dicionário de taxas já tem uma chave para "Fora do catálogo"; a categoria precisa chegar com esse rótulo para encontrar a taxa.',
            'Primeiro o map da categoria (com fillna para a espécie ausente), depois o map da taxa sobre a categoria.',
            'Com categoria e comissao prontas, agrupe por categoria com agg(valor=("value", "sum"), comissao=("comissao", "sum")).',
          ],
          explanation: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06, 'Fora do catálogo': 0.08}\nharvests['categoria'] = harvests['species_id'].map(species.set_index('species_id')['category']).fillna('Fora do catálogo')\nharvests['comissao'] = harvests['value'] * harvests['categoria'].map(taxas)\nresultado = harvests.groupby('categoria', as_index=False).agg(valor=('value', 'sum'), comissao=('comissao', 'sum')).round(2)\n\nRotular a espécie ausente antes do segundo map faz a taxa padrão sair do próprio dicionário, sem caso especial no código. A Series indexada pelo id garante que cada colheita receba a categoria certa.",
          commonErrors: [
            { solution: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06, 'Fora do catálogo': 0.08}\nharvests['categoria'] = harvests['species_id'].map(species['category']).fillna('Fora do catálogo')\nharvests['comissao'] = harvests['value'] * harvests['categoria'].map(taxas)\nresultado = harvests.groupby('categoria', as_index=False).agg(valor=('value', 'sum'), comissao=('comissao', 'sum')).round(2)", message: 'species["category"] tem índice 0 a 11, então o map deslocou as categorias (a espécie 1 recebeu a categoria da espécie 2). Use species.set_index("species_id")["category"].' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Etapa 2. Faixas de peso com np.select: "leve" abaixo de 4 kg, "médio" de 4 até menos de 10 kg, "pesado" de 10 kg em diante. Conte as colheitas de cada combinação de zone e faixa existente. Colunas: zone, faixa e colheitas.',
          expectedColumns: ['zone', 'faixa', 'colheitas'],
          starter: "condicoes = [...]\nescolhas = [...]\nharvests['faixa'] = np.select(condicoes, escolhas, default=...)\nresultado = harvests.groupby(['zone', 'faixa']).size().reset_index(name='colheitas')",
          solution: "condicoes = [harvests['kg'] < 4, harvests['kg'] < 10]\nescolhas = ['leve', 'médio']\nharvests['faixa'] = np.select(condicoes, escolhas, default='pesado')\nresultado = harvests.groupby(['zone', 'faixa']).size().reset_index(name='colheitas')",
          skills: ['py.vectorize', 'py.groupby'],
          hints: [
            'São três faixas com limites encadeados; a última é tudo o que sobra.',
            'No np.select vale a primeira condição verdadeira: comece pelo limite menor (kg < 4) e use o default para a última faixa.',
            'condicoes = [kg < 4, kg < 10], escolhas = ["leve", "médio"], default="pesado"; depois agrupe por zone e faixa com size().',
          ],
          explanation: "condicoes = [harvests['kg'] < 4, harvests['kg'] < 10]\nescolhas = ['leve', 'médio']\nharvests['faixa'] = np.select(condicoes, escolhas, default='pesado')\nresultado = harvests.groupby(['zone', 'faixa']).size().reset_index(name='colheitas')\n\nComo o np.select usa a primeira condição verdadeira, kg < 10 só é testado para quem já não é leve, sem precisar escrever 4 <= kg < 10. O default cobre o restante e garante que nenhuma linha fique sem faixa.",
          commonErrors: [
            { solution: "condicoes = [harvests['kg'] < 10, harvests['kg'] < 4]\nescolhas = ['médio', 'leve']\nharvests['faixa'] = np.select(condicoes, escolhas, default='pesado')\nresultado = harvests.groupby(['zone', 'faixa']).size().reset_index(name='colheitas')", message: 'Com kg < 10 primeiro, toda colheita leve também satisfaz essa condição e vira "médio": a faixa "leve" desaparece. Ordene as condições do limite menor para o maior.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Etapa 3. Trabalhar longe de casa paga mais: o bônus de cada colheita é 5% do value quando zone é diferente da home_zone do coletor e 3% quando é igual. Traga a home_zone com um dicionário {collector_id: home_zone} e .map, calcule o bônus com np.where e devolva, por nome do coletor (coluna nome), o bonus total (2 casas).',
          expectedColumns: ['nome', 'bonus'],
          starter: "casa = dict(zip(collectors['collector_id'], collectors['home_zone']))\nnome = dict(zip(collectors['collector_id'], collectors['name']))\nharvests['home_zone'] = ...\nharvests['bonus'] = np.where(...)\nharvests['nome'] = ...\nresultado = ...",
          solution: "casa = dict(zip(collectors['collector_id'], collectors['home_zone']))\nnome = dict(zip(collectors['collector_id'], collectors['name']))\nharvests['home_zone'] = harvests['collector_id'].map(casa)\nharvests['bonus'] = np.where(harvests['zone'] != harvests['home_zone'], 0.05, 0.03) * harvests['value']\nharvests['nome'] = harvests['collector_id'].map(nome)\nresultado = harvests.groupby('nome', as_index=False)['bonus'].sum().round(2)",
          skills: ['py.apply-map', 'py.vectorize', 'py.business-metric'],
          hints: [
            'Cada colheita precisa de duas informações do seu coletor: a zona de casa (para a regra) e o nome (para o relatório).',
            'Dois dicionários com map trazem as duas colunas; np.where escolhe a taxa (0.05 ou 0.03) linha a linha e a multiplicação aplica ao value.',
            'Calcule np.where(zone != home_zone, 0.05, 0.03) * value, crie a coluna nome com map e some o bônus por nome.',
          ],
          explanation: "casa = dict(zip(collectors['collector_id'], collectors['home_zone']))\nnome = dict(zip(collectors['collector_id'], collectors['name']))\nharvests['home_zone'] = harvests['collector_id'].map(casa)\nharvests['bonus'] = np.where(harvests['zone'] != harvests['home_zone'], 0.05, 0.03) * harvests['value']\nharvests['nome'] = harvests['collector_id'].map(nome)\nresultado = harvests.groupby('nome', as_index=False)['bonus'].sum().round(2)\n\nO np.where devolve um array de taxas que multiplica a coluna value elemento a elemento. Comparar duas colunas (zone != home_zone) também é vetorizado.",
          commonErrors: [
            { solution: "casa = dict(zip(collectors['collector_id'], collectors['home_zone']))\nnome = dict(zip(collectors['collector_id'], collectors['name']))\nharvests['home_zone'] = harvests['collector_id'].map(casa)\nharvests['bonus'] = np.where(harvests['zone'] == harvests['home_zone'], 0.05, 0.03) * harvests['value']\nharvests['nome'] = harvests['collector_id'].map(nome)\nresultado = harvests.groupby('nome', as_index=False)['bonus'].sum().round(2)", message: 'As taxas ficaram trocadas: 5% foi para quem colheu em casa. A regra paga mais (5%) quando zone é DIFERENTE de home_zone.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Etapa 4. O relatório identifica cada coletor pelo rótulo "NOME EM MAIÚSCULAS (GUILDA EM MAIÚSCULAS)", por exemplo "AYLA MUSGO (RAIZ)". Monte o rótulo com o acessor .str, sem apply, só para os coletores que aparecem em harvests. Colunas: collector_id e rotulo.',
          expectedColumns: ['collector_id', 'rotulo'],
          starter: "c = collectors[collectors['collector_id'].isin(harvests['collector_id'])].copy()\nc['rotulo'] = ...\nresultado = c[['collector_id', 'rotulo']]",
          solution: "c = collectors[collectors['collector_id'].isin(harvests['collector_id'])].copy()\nc['rotulo'] = c['name'].str.upper() + ' (' + c['guild'].str.upper() + ')'\nresultado = c[['collector_id', 'rotulo']]",
          skills: ['py.vectorize', 'py.strings', 'py.isin-between'],
          hints: [
            'Um dos coletores do cadastro nunca colheu e não deve aparecer no relatório. Filtre antes de montar o rótulo.',
            'isin compara o collector_id com a lista de ids de harvests. Depois, .str.upper() e a concatenação com + montam o texto.',
            'O rótulo é name em maiúsculas + " (" + guild em maiúsculas + ")".',
          ],
          explanation: "c = collectors[collectors['collector_id'].isin(harvests['collector_id'])].copy()\nc['rotulo'] = c['name'].str.upper() + ' (' + c['guild'].str.upper() + ')'\nresultado = c[['collector_id', 'rotulo']]\n\nConcatenar Series de texto com + é vetorizado, como a soma de números. O isin remove o coletor 10, que nunca colheu.",
          commonErrors: [
            { solution: "c = collectors.copy()\nc['rotulo'] = c['name'].str.upper() + ' (' + c['guild'].str.upper() + ')'\nresultado = c[['collector_id', 'rotulo']]", message: 'O coletor 10 nunca colheu, mas entrou no relatório. Filtre collectors pelos ids que aparecem em harvests com isin.' },
          ],
        },
        {
          kind: 'answer', format: 'text', difficulty: 'medium',
          prompt: 'Rode a etapa 3 (bônus de 5% longe de casa e 3% em casa). Qual coletor recebe o maior bônus total? Digite o nome completo como está em collectors.',
          answers: ['Iris Bétula', 'iris bétula', 'Iris Betula', 'iris betula'],
          explanation: 'Ordenando o resultado da etapa 3 pelo bônus em ordem decrescente, Iris Bétula aparece no topo. Rodar a solução e ordenar o resultado é a forma segura de responder: o coletor que mais colhe em valor não é necessariamente o de maior bônus, porque a taxa depende de onde ele colheu.',
          skills: ['py.vectorize', 'py.interpretation'],
          hints: [
            'Use o resultado da etapa anterior do bônus: uma linha por nome com o total.',
            'Ordene o resultado pelo bônus em ordem decrescente ou use nlargest(1, "bonus").',
            'O nome que aparece na primeira linha é a resposta; digite-o como está em collectors.',
          ],
          commonErrors: [{ answer: 'Gaia Orvalho', message: 'Gaia Orvalho tem a colheita mais valiosa da floresta, mas o bônus total depende de todas as colheitas e da taxa de cada uma. Ordene o total da etapa 3.' }],
        },
        {
          kind: 'python', dataset: F, difficulty: 'hard',
          prompt: 'Etapa final. Monte a tabela do Conselho por guild: colheitas (quantidade), valor (soma de value), bonus (soma do bônus da etapa 3: 5% longe de casa, 3% em casa) e pct_bonus (bonus / valor x 100). Tudo com 2 casas, sem apply.',
          expectedColumns: ['guild', 'colheitas', 'valor', 'bonus', 'pct_bonus'],
          starter: "m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')\nm['bonus'] = ...\nr = m.groupby('guild').agg(...)\nr['pct_bonus'] = ...\nresultado = r.round(2)",
          solution: "m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')\nm['bonus'] = np.where(m['zone'] != m['home_zone'], 0.05, 0.03) * m['value']\nr = m.groupby('guild').agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum'), bonus=('bonus', 'sum'))\nr['pct_bonus'] = 100 * r['bonus'] / r['valor']\nresultado = r.round(2)",
          skills: ['py.vectorize', 'py.merge', 'py.named-agg'],
          hints: [
            'Você precisa de duas colunas de collectors (guild e home_zone): é caso de merge, não de dois map.',
            'Calcule o bônus por linha com np.where antes de agrupar; depois uma agregação nomeada produz colheitas, valor e bonus juntos.',
            'O pct_bonus é calculado depois do groupby, dividindo bonus por valor do próprio grupo; arredonde só no final.',
          ],
          explanation: "m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')\nm['bonus'] = np.where(m['zone'] != m['home_zone'], 0.05, 0.03) * m['value']\nr = m.groupby('guild').agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum'), bonus=('bonus', 'sum'))\nr['pct_bonus'] = 100 * r['bonus'] / r['valor']\nresultado = r.round(2)\n\nA razão é calculada sobre os totais do grupo (soma do bônus / soma do valor), o que pondera cada colheita pelo seu valor. Arredondar só no fim evita acumular erro de arredondamento no percentual.",
          commonErrors: [
            { solution: "m = harvests.merge(collectors[['collector_id', 'guild', 'home_zone']], on='collector_id')\nm['taxa'] = np.where(m['zone'] != m['home_zone'], 0.05, 0.03)\nm['bonus'] = m['taxa'] * m['value']\nr = m.groupby('guild').agg(colheitas=('harvest_id', 'count'), valor=('value', 'sum'), bonus=('bonus', 'sum'), pct_bonus=('taxa', 'mean'))\nr['pct_bonus'] = 100 * r['pct_bonus']\nresultado = r.round(2)", message: 'A média das taxas trata uma colheita de 20 e uma de 2.000 com o mesmo peso. O percentual do Conselho é bônus total sobre valor total do grupo.' },
          ],
        },
      ],
    },
  ],
  exam: [
    {
      prompt: 'Qual é a diferença entre Series.map(dicionario) e Series.replace(dicionario) quando um valor da coluna NÃO está no dicionário?',
      options: ['map devolve NaN para esse valor; replace mantém o valor original', 'map mantém o valor original; replace devolve NaN', 'Os dois levantam KeyError', 'Os dois devolvem NaN'],
      correct: 0, skill: 'map com dicionário',
      explanation: 'O map é uma tradução completa: o que não está no dicionário vira NaN (e pode ser tratado com fillna). O replace só substitui o que encontra e deixa o resto como estava.',
    },
    {
      prompt: 'Você chamou df.apply(f) num DataFrame sem passar axis. O que a função f recebe a cada chamada?',
      options: ['Cada linha, como uma Series indexada pelos nomes das colunas', 'Cada coluna, como uma Series indexada pelos rótulos das linhas', 'Cada célula, como um valor escalar', 'O DataFrame inteiro, uma única vez'],
      correct: 1, skill: 'apply e axis',
      explanation: 'O padrão é axis=0: a função recebe uma coluna por vez. Para receber linhas, e acessar várias colunas da mesma linha, use axis=1.',
    },
    {
      prompt: "Qual expressão cria corretamente a coluna status_peso com 'pesado' para kg >= 10 e 'normal' nos outros casos?",
      options: ["np.where(harvests['kg'] >= 10, 'pesado', 'normal')", "'pesado' if harvests['kg'] >= 10 else 'normal'", "harvests['kg'].map({10: 'pesado'}).fillna('normal')", "np.where(harvests['kg'] >= 10, 'normal', 'pesado')"],
      correct: 0, skill: 'np.where',
      explanation: 'np.where(condição, se_verdadeiro, se_falso) decide linha a linha. O if/else de Python não aceita uma Series inteira; o map com {10: ...} só reconhece o valor exato 10.',
    },
    {
      prompt: 'No np.select, mais de uma condição é verdadeira para a mesma linha. Qual escolha é usada?',
      options: ['A última condição verdadeira da lista', 'A primeira condição verdadeira da lista', 'O default', 'O np.select levanta erro de ambiguidade'],
      correct: 1, skill: 'np.select',
      explanation: 'O np.select funciona como if/elif: vale a primeira condição verdadeira na ordem da lista. Por isso as condições mais restritivas devem vir antes.',
    },
    {
      prompt: "Por que species['category'] NÃO serve como tabela de consulta em harvests['species_id'].map(species['category'])?",
      options: ['Porque map só aceita dicionários', 'Porque o map consulta o índice da Series (posições 0 a 11), e não a coluna species_id', 'Porque category é texto e species_id é número', 'Porque a Series tem nome e o map exige uma Series sem nome'],
      correct: 1, skill: 'map com Series',
      explanation: 'Series.map(outra) usa o índice de outra como chave. É preciso indexar pela chave certa: species.set_index("species_id")["category"].',
    },
    {
      prompt: 'Qual das opções transforma a coluna name de collectors em maiúsculas de forma vetorizada e segura com nulos?',
      options: ["collectors['name'].apply(lambda s: s.upper())", "collectors['name'].str.upper()", "[s.upper() for s in collectors['name']]", "collectors['name'].upper()"],
      correct: 1, skill: 'Acessor .str',
      explanation: 'O acessor .str aplica o método à coluna toda e devolve NaN para nulos. A lambda e a list comprehension quebram com AttributeError num None; Series não tem método upper().',
    },
    {
      prompt: 'Uma regra aplica 10% para Fungo, 6% para Erva e 8% para qualquer outra categoria. Qual é a forma mais simples e vetorizada?',
      options: ["harvests['categoria'].map({'Fungo': 0.10, 'Erva': 0.06}).fillna(0.08)", "harvests.apply(lambda r: 0.10 if r['categoria'] == 'Fungo' else 0.06, axis=1)", "Um for que percorre as linhas e grava a taxa com loc", "harvests['categoria'].replace({'Fungo': 0.10, 'Erva': 0.06})"],
      correct: 0, skill: 'map com dicionário',
      explanation: 'O map traduz as categorias conhecidas e o fillna aplica a taxa padrão ao resto. A lambda esquece o caso de 8%; o replace deixaria os textos das outras categorias no lugar das taxas.',
    },
    {
      prompt: 'Uma função usada em .apply tem if e elif mas nenhum return para o caso restante. O que acontece com as linhas desse caso?',
      options: ['O apply levanta erro', 'Recebem None, e somem de um groupby posterior sem nenhum aviso', 'Recebem o valor da linha anterior', 'Recebem 0'],
      correct: 1, skill: 'Funções no apply',
      explanation: 'Uma função Python que termina sem return devolve None. Não há erro; as linhas ficam sem valor e o groupby as descarta silenciosamente.',
    },
    {
      prompt: 'Quando apply com axis=1 é uma escolha razoável?',
      options: ['Sempre que a conta usar duas colunas', 'Para somar ou multiplicar colunas', 'Quando a regra é complexa demais para np.where/np.select e a tabela é pequena, priorizando legibilidade', 'Nunca; apply com axis=1 sempre dá resultado errado'],
      correct: 2, skill: 'Quando usar apply',
      explanation: 'Aritmética e condições simples têm forma vetorizada mais rápida. O apply por linha é aceitável para lógica difícil de vetorizar em tabelas pequenas, onde a clareza vale mais que a velocidade.',
    },
    {
      prompt: "(harvests['value'] * 0.05).clip(upper=40) faz o quê?",
      options: ['Remove as linhas com bônus acima de 40', 'Troca por 40 os bônus acima de 40 e mantém os outros', 'Troca por 40 os bônus abaixo de 40', 'Divide os bônus acima de 40 por 40'],
      correct: 1, skill: 'Vetorização (clip)',
      explanation: 'clip(upper=40) é um teto: cada valor acima de 40 vira 40 e o resto fica igual, sem remover linhas. clip(lower=...) seria o piso.',
    },
  ],
  boss: {
    id: 'py-apply-boss',
    kind: 'python',
    name: 'O Autômato do Moinho',
    epithet: 'Aquele que Gira Linha por Linha',
    theme: 'apply, map, np.where, np.select e acessor .str',
    artKey: 'automaton:python:λ',
    dataset: F,
    difficulty: 'medium',
    xpReward: 285,
    coinReward: 108,
    description: 'Um autômato de madeira e engrenagens que só sabe girar uma pá de cada vez. Ele range, mas não para, e desafia quem acha que existe caminho mais rápido.',
    lore: 'Construído pelo primeiro moleiro da floresta, o Autômato trata cada linha como um grão separado. Ele só cede a quem mostra que a correnteza inteira pode moer tudo de uma vez, sem perder um único grão.',
    problem: `O Autômato quer ver o moinho inteiro funcionando sobre harvests, species, collectors e field_log.

• Por colheita (harvest_id): a categoria da espécie (category de species), com "Fora do catálogo" para espécies ausentes.
• Por colheita (harvest_id): a faixa de value: "alto" de 800 em diante, "médio" de 300 até menos de 800, "baixo" abaixo de 300.
• Por registro do caderno (log_id, contando cada registro duplicado uma vez): kg como número; vírgula vira ponto, "n/d" e nulos ficam nulos.
• Por coletor (collector_id): o crachá no formato "A. MUSGO" (inicial do nome, ponto, espaço, sobrenome em maiúsculas).
• Por coletor (collector_id, só quem colheu): a comissão total, com taxas Fungo 12%, Resina 10%, Erva 6%, Fruto 6% e 8% fora do catálogo.`,
    objectives: [
      { id: 'py-apply-boss-categoria', label: 'Categoria de cada colheita', description: 'category por harvest_id, "Fora do catálogo" quando ausente.', damage: 20, mode: 'column', keyColumns: ['harvest_id'], skill: 'map com Series indexada', recoveryStage: 'py-apply', solution: "resultado = harvests.assign(v=harvests['species_id'].map(species.set_index('species_id')['category']).fillna('Fora do catálogo'))[['harvest_id', 'v']]", solutionColumn: 'v' },
      { id: 'py-apply-boss-faixa', label: 'Faixa de valor', description: 'alto / médio / baixo, por harvest_id.', damage: 20, mode: 'column', keyColumns: ['harvest_id'], skill: 'np.select', recoveryStage: 'py-apply', solution: "v = np.select([harvests['value'] >= 800, harvests['value'] >= 300], ['alto', 'médio'], default='baixo')\nresultado = harvests.assign(v=v)[['harvest_id', 'v']]", solutionColumn: 'v' },
      { id: 'py-apply-boss-kg', label: 'Peso legível', description: 'kg numérico, por log_id.', damage: 20, mode: 'column', keyColumns: ['log_id'], skill: 'Acessor .str + to_numeric', recoveryStage: 'py-apply', solution: "fl = field_log.drop_duplicates().copy()\nfl['v'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = fl[['log_id', 'v']]", solutionColumn: 'v' },
      { id: 'py-apply-boss-cracha', label: 'Crachás', description: '"A. MUSGO", por collector_id.', damage: 20, mode: 'column', keyColumns: ['collector_id'], skill: 'Acessor .str', recoveryStage: 'py-apply', solution: "v = collectors['name'].str[0] + '. ' + collectors['name'].str.split().str[-1].str.upper()\nresultado = collectors.assign(v=v)[['collector_id', 'v']]", solutionColumn: 'v' },
      { id: 'py-apply-boss-comissao', label: 'Comissão por coletor', description: 'Soma de value x taxa da categoria, por collector_id.', damage: 20, mode: 'column', keyColumns: ['collector_id'], skill: 'map encadeado', recoveryStage: 'py-apply', solution: "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06}\ntaxa = harvests['species_id'].map(species.set_index('species_id')['category']).map(taxas).fillna(0.08)\nresultado = harvests.assign(c=harvests['value'] * taxa).groupby('collector_id', as_index=False).agg(v=('c', 'sum'))", solutionColumn: 'v' },
    ],
    hints: hints(
      ['Consulta por chave', 'Para trazer a categoria, use uma Series indexada pelo species_id: species.set_index("species_id")["category"]. O map devolve NaN para a espécie 13; o fillna dá o rótulo.'],
      ['Faixas em ordem', 'No np.select vence a primeira condição verdadeira: liste value >= 800 antes de value >= 300 e use default="baixo".'],
      ['Texto sem apply', 'O acessor .str resolve crachás e pesos: .str[0], .str.split().str[-1], .str.upper(), .str.strip(), .str.replace(",", "."). Para o peso, finalize com pd.to_numeric(..., errors="coerce").'],
      ['Solução parcial', "taxas = {'Fungo': 0.12, 'Resina': 0.10, 'Erva': 0.06, 'Fruto': 0.06}\ncat = harvests['species_id'].map(species.set_index('species_id')['category'])\nharvests['comissao'] = harvests['value'] * cat.map(taxas).fillna(0.08)\nresultado = harvests.groupby('collector_id', as_index=False)['comissao'].sum()"],
    ),
  },
}

export default stage
