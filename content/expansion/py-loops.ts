import type { NewStage } from './helpers.ts'

const F = 'forest'

const HINT_COSTS = [10, 20, 30, 60] as const
const hints = (...items: [string, string][]) => items.map(([title, body], i) => ({ title, body, cost: HINT_COSTS[i] }))

const stage: NewStage = {
  id: 'py-loops',
  name: 'LAÇOS E COLEÇÕES',
  subtitle: 'As Trilhas que se Repetem',
  description: 'for, while, range, enumerate, break e continue sobre listas, dicionários e conjuntos, antes de qualquer DataFrame.',
  narrative: 'Depois das raízes, a floresta se abre em trilhas circulares. Quem aprende a percorrê-las sem se perder conta, separa e compara os registros da guilda um a um.',
  artKey: 'compass',
  published: true,
  xpReward: 82,
  coinReward: 30,
  missions: [
    // -----------------------------------------------------------------------
    // M1: conceito e sintaxe
    // -----------------------------------------------------------------------
    {
      title: 'O Compasso das Voltas',
      briefing: 'O guarda-trilhas da guilda conta tudo andando em círculos: um passo por colheita, uma volta por mês. Aprenda o compasso dele com for, range, while e enumerate.',
      difficulty: 'easy',
      exercises: [
        {
          kind: 'python', dataset: F,
          prompt: 'Percorra harvests["kg"] com um laço for e, para as colheitas com kg maior ou igual a 10, conte quantas são e some o kg delas. Guarde em resultado o dicionário {"colheitas": quantidade, "kg": soma arredondada a 2 casas}.',
          expectedColumns: ['chave', 'valor'],
          starter: "n = 0\ntotal = 0\nfor kg in harvests['kg']:\n    ...\nresultado = {'colheitas': n, 'kg': round(total, 2)}",
          solution: "n = 0\ntotal = 0\nfor kg in harvests['kg']:\n    if kg >= 10:\n        n += 1\n        total += kg\nresultado = {'colheitas': n, 'kg': round(total, 2)}",
          skills: ['py.loops', 'py.conditionals'],
          hints: [
            'São dois acumuladores que começam em zero antes do laço e só mudam dentro dele.',
            'Dentro do for, um if decide se a colheita entra na conta; as duas atualizações ficam indentadas dentro desse if.',
            'Dentro do if kg >= 10: faça n += 1 e total += kg. Fora do laço, monte o dicionário com round(total, 2).',
          ],
          explanation: "n = 0\ntotal = 0\nfor kg in harvests['kg']:\n    if kg >= 10:\n        n += 1\n        total += kg\nresultado = {'colheitas': n, 'kg': round(total, 2)}\n\nO laço visita cada peso uma vez e o if filtra as colheitas pesadas. A armadilha é a indentação: se total += kg ficar fora do if, você soma o peso de todas as colheitas.",
          commonErrors: [
            { solution: "n = 0\ntotal = 0\nfor kg in harvests['kg']:\n    if kg >= 10:\n        n += 1\n    total += kg\nresultado = {'colheitas': n, 'kg': round(total, 2)}", message: 'A contagem está certa, mas total += kg ficou fora do if e somou o peso de todas as colheitas. As duas atualizações precisam estar dentro do bloco do if.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'A guilda definiu metas mensais de colheita: 50 kg no mês 1 e mais 8 kg a cada mês seguinte. Com for e range, gere a lista de tuplas (mes, meta) para os meses 1 a 6 e guarde-a em resultado (colunas c1 = mês, c2 = meta).',
          expectedColumns: ['c1', 'c2'],
          starter: "metas = []\nfor mes in range(...):\n    metas.append((mes, ...))\nresultado = metas",
          solution: "metas = []\nfor mes in range(1, 7):\n    metas.append((mes, 50 + 8 * (mes - 1)))\nresultado = metas",
          skills: ['py.loops', 'py.lists'],
          hints: [
            'Repare em quais números de mês precisam aparecer: começa em 1 e termina em 6, incluindo o 6.',
            'range(inicio, fim) para antes de fim. Para incluir o 6, o fim precisa ser um a mais.',
            'Use range(1, 7). A meta do mês é 50 mais 8 vezes a quantidade de meses que já passaram desde o mês 1, ou seja, 8 * (mes - 1).',
          ],
          explanation: "metas = []\nfor mes in range(1, 7):\n    metas.append((mes, 50 + 8 * (mes - 1)))\nresultado = metas\n\nrange(1, 7) gera 1, 2, 3, 4, 5 e 6: o fim nunca entra. A meta cresce 8 kg por mês decorrido, por isso o fator é mes - 1 (no mês 1 ainda não houve aumento).",
          commonErrors: [
            { solution: "metas = []\nfor mes in range(1, 6):\n    metas.append((mes, 50 + 8 * (mes - 1)))\nresultado = metas", message: 'Faltou o mês 6: range(1, 6) para no 5, porque o valor final nunca é incluído. Use range(1, 7).' },
            { solution: "metas = []\nfor mes in range(1, 7):\n    metas.append((mes, 50 + 8 * mes))\nresultado = metas", message: 'Com 8 * mes o mês 1 já começa em 58 kg. O aumento conta os meses passados desde o primeiro, então o fator é mes - 1.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'As colheitas de harvests estão em ordem de data. Use um laço while para somar o value das colheitas, na ordem, até o acumulado passar de 5000. Guarde em resultado quantas colheitas foram somadas, contando a que fez o acumulado passar de 5000.',
          expectedColumns: ['valor'],
          starter: "valores = list(harvests['value'])\nacum = 0\ni = 0\nwhile ...:\n    ...\nresultado = i",
          solution: "valores = list(harvests['value'])\nacum = 0\ni = 0\nwhile acum <= 5000:\n    acum += valores[i]\n    i += 1\nresultado = i",
          skills: ['py.loops', 'py.lists'],
          hints: [
            'O laço deve continuar enquanto o acumulado ainda não passou do limite; ele para sozinho quando a condição deixa de valer.',
            'A condição do while é testada antes de cada volta. Dentro dele, some o valor da posição i e avance i, senão o laço nunca termina.',
            'Use while acum <= 5000: com acum += valores[i] e i += 1 dentro. Quando o laço termina, i já é a quantidade de colheitas somadas.',
          ],
          explanation: "valores = list(harvests['value'])\nacum = 0\ni = 0\nwhile acum <= 5000:\n    acum += valores[i]\n    i += 1\nresultado = i\n\nO while repete enquanto a condição for verdadeira e i avança uma posição por volta. Como i é incrementado logo depois da soma, ao sair ele já conta a colheita que cruzou o limite.",
          commonErrors: [
            { solution: "valores = list(harvests['value'])\nacum = 0\nn = 0\nfor v in valores:\n    acum += v\n    if acum > 5000:\n        break\n    n += 1\nresultado = n", message: 'O break saiu antes de contar a colheita que fez o acumulado passar de 5000, então faltou uma. Conte a colheita no mesmo passo em que soma o valor dela.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Quais números o laço for n in range(2, 11, 3) percorre?',
          options: ['2, 5 e 8', '2, 5, 8 e 11', '3, 6 e 9', '2, 3 e 4'],
          correct: 0,
          explanation: 'range(inicio, fim, passo) começa em 2 e soma 3 a cada volta: 2, 5, 8. O próximo seria 11, mas o fim nunca é incluído, então o laço para no 8.',
          skills: ['py.loops'],
          hints: [
            'range recebe três números aqui: onde começa, onde para e de quanto em quanto anda.',
            'O primeiro valor é o início exato; o terceiro é o tamanho do passo, não a quantidade de elementos.',
            'Comece em 2 e vá somando 3. Pare antes de chegar ao 11, porque o fim de um range nunca entra.',
          ],
          commonErrors: [
            { option: 1, message: 'O 11 não entra: em range o valor final é exclusivo, assim como em range(1, 7) que vai só até 6.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'O quadro de avisos lista as 5 primeiras espécies do catálogo numeradas a partir de 1, no formato "1. Musgo-lunar". Use enumerate sobre os 5 primeiros nomes de species["name"] (fatiamento de lista) e guarde em resultado a lista desses textos.',
          expectedColumns: ['valor'],
          starter: "nomes = list(species['name'])\nrotulos = []\nfor pos, nome in enumerate(...):\n    rotulos.append(...)\nresultado = rotulos",
          solution: "nomes = list(species['name'])\nrotulos = []\nfor pos, nome in enumerate(nomes[:5], start=1):\n    rotulos.append(f'{pos}. {nome}')\nresultado = rotulos",
          skills: ['py.loops', 'py.lists', 'py.strings'],
          hints: [
            'Duas coisas: separar só os 5 primeiros nomes e numerar cada um a partir de 1, não de 0.',
            'O fatiamento lista[:5] pega as posições 0 a 4. O enumerate devolve pares (posição, item) e aceita o parâmetro start.',
            "Use enumerate(nomes[:5], start=1) e monte o texto com f'{pos}. {nome}'.",
          ],
          explanation: "nomes = list(species['name'])\nrotulos = []\nfor pos, nome in enumerate(nomes[:5], start=1):\n    rotulos.append(f'{pos}. {nome}')\nresultado = rotulos\n\nO fatiamento nomes[:5] corta a lista antes do laço e o enumerate entrega a posição junto do nome. Sem start=1 a numeração começaria em 0, o padrão do Python.",
          commonErrors: [
            { solution: "nomes = list(species['name'])\nrotulos = []\nfor pos, nome in enumerate(nomes[:5]):\n    rotulos.append(f'{pos}. {nome}')\nresultado = rotulos", message: 'A numeração começou em 0. O enumerate conta a partir de zero por padrão; passe start=1 para o quadro começar em "1.".' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M2: aplicação direta e completar uma solução
    // -----------------------------------------------------------------------
    {
      title: 'Trilhas com Atalhos',
      briefing: 'Nem toda trilha precisa ser percorrida até o fim. O guarda-trilhas ensina a pular galhos podres, parar quando acha o que procura e comparar o que dois mapas têm em comum.',
      difficulty: 'easy',
      exercises: [
        {
          kind: 'python', dataset: F,
          prompt: 'O mestre quer saber quais espécies apareceram nas colheitas de 2026 (harvests) e não apareceram em nenhuma colheita do arquivo de 2025 (harvests_2025). Complete o código com uma operação de conjuntos e guarde em resultado a lista ordenada desses species_id.',
          expectedColumns: ['valor'],
          starter: "atual = set(harvests['species_id'])\nanterior = set(harvests_2025['species_id'])\nnovas = ...\nresultado = sorted(novas)",
          solution: "atual = set(harvests['species_id'])\nanterior = set(harvests_2025['species_id'])\nnovas = atual - anterior\nresultado = sorted(novas)",
          skills: ['py.sets'],
          hints: [
            'Você quer o que está em um conjunto e falta no outro. A ordem dos conjuntos na operação importa.',
            'Conjuntos têm operadores próprios: & (interseção), | (união) e - (diferença).',
            'A diferença atual - anterior guarda só os ids de 2026 que não estão em 2025. Depois, sorted transforma o conjunto em lista ordenada.',
          ],
          explanation: "atual = set(harvests['species_id'])\nanterior = set(harvests_2025['species_id'])\nnovas = atual - anterior\nresultado = sorted(novas)\n\nO set elimina repetições e a diferença atual - anterior mantém só o que é novo. A interseção (&) responderia outra pergunta: o que aparece nos dois períodos.",
          commonErrors: [
            { solution: "atual = set(harvests['species_id'])\nanterior = set(harvests_2025['species_id'])\nnovas = atual & anterior\nresultado = sorted(novas)", message: 'O & devolve a interseção, as espécies colhidas nos dois períodos. Para as que só aparecem em 2026, use a diferença atual - anterior.' },
            { solution: "atual = set(harvests['species_id'])\nanterior = set(harvests_2025['species_id'])\nnovas = atual | anterior\nresultado = sorted(novas)", message: 'O | junta os dois conjuntos (união) e devolve todas as espécies. A pergunta pede só as que faltam em 2025, ou seja, atual - anterior.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'Um alquimista quer a PRIMEIRA colheita de Trufa-sombria (species_id 3) com mais de 5 kg, na ordem em que as colheitas aparecem em harvests. Percorra harvest_id, species_id e kg juntos, pare o laço assim que encontrar a colheita e guarde o harvest_id dela em resultado.',
          expectedColumns: ['valor'],
          starter: "achou = None\nfor hid, sid, kg in zip(harvests['harvest_id'], harvests['species_id'], harvests['kg']):\n    ...\nresultado = achou",
          solution: "achou = None\nfor hid, sid, kg in zip(harvests['harvest_id'], harvests['species_id'], harvests['kg']):\n    if sid == 3 and kg > 5:\n        achou = hid\n        break\nresultado = achou",
          skills: ['py.loops', 'py.conditionals'],
          hints: [
            'Várias colheitas atendem às duas condições; a pergunta quer só a que aparece primeiro.',
            'Guardar o id dentro do if não basta: as colheitas seguintes sobrescrevem o valor. A palavra break encerra o laço na hora.',
            'Dentro do for, use if sid == 3 and kg > 5: seguido de achou = hid e break, nessa ordem.',
          ],
          explanation: "achou = None\nfor hid, sid, kg in zip(harvests['harvest_id'], harvests['species_id'], harvests['kg']):\n    if sid == 3 and kg > 5:\n        achou = hid\n        break\nresultado = achou\n\nO break interrompe o for no primeiro acerto, então achou guarda a primeira colheita que satisfaz a regra. Sem o break, o laço continua e termina com a ÚLTIMA colheita que satisfaz a regra.",
          commonErrors: [
            { solution: "achou = None\nfor hid, sid, kg in zip(harvests['harvest_id'], harvests['species_id'], harvests['kg']):\n    if sid == 3 and kg > 5:\n        achou = hid\nresultado = achou", message: 'Sem break o laço seguiu até o fim e cada nova Trufa pesada sobrescreveu achou: você ficou com a última, não com a primeira.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'O tesoureiro soma o value das colheitas, mas quer pular dois tipos de registro: colheitas da espécie 13 (fora do catálogo) e amostras com menos de 1 kg. Use continue para pular esses casos e guarde em resultado o total arredondado a 2 casas.',
          expectedColumns: ['valor'],
          starter: "total = 0\nfor sid, kg, v in zip(harvests['species_id'], harvests['kg'], harvests['value']):\n    if ...:\n        continue\n    total += v\nresultado = round(total, 2)",
          solution: "total = 0\nfor sid, kg, v in zip(harvests['species_id'], harvests['kg'], harvests['value']):\n    if sid == 13 or kg < 1:\n        continue\n    total += v\nresultado = round(total, 2)",
          skills: ['py.loops', 'py.conditionals'],
          hints: [
            'Uma colheita deve ser pulada se for da espécie 13, e também se for leve demais. Basta um dos dois motivos.',
            'O continue volta para o início do laço sem executar o resto do bloco. A condição dele precisa juntar os dois motivos com o operador lógico certo.',
            'Use if sid == 13 or kg < 1: continue. Com and, só seria pulada uma colheita que tivesse os dois problemas ao mesmo tempo.',
          ],
          explanation: "total = 0\nfor sid, kg, v in zip(harvests['species_id'], harvests['kg'], harvests['value']):\n    if sid == 13 or kg < 1:\n        continue\n    total += v\nresultado = round(total, 2)\n\nO continue descarta a colheita atual e segue para a próxima, então total += v só roda para os registros válidos. A armadilha é o and: nenhuma colheita é ao mesmo tempo da espécie 13 e menor que 1 kg, então nada seria pulado.",
          commonErrors: [
            { solution: "total = 0\nfor sid, kg, v in zip(harvests['species_id'], harvests['kg'], harvests['value']):\n    if sid == 13 and kg < 1:\n        continue\n    total += v\nresultado = round(total, 2)", message: 'Com and, a colheita só é pulada quando tem os dois problemas juntos, o que não acontece. Cada motivo basta sozinho: use or.' },
          ],
        },
        {
          kind: 'python', dataset: F, ordered: true,
          prompt: 'Monte o pódio das 3 colheitas mais pesadas: uma lista de tuplas (harvest_id, kg), da mais pesada para a menos pesada. Use sorted com reverse e fatiamento, sem pandas, e guarde a lista em resultado (c1 = harvest_id, c2 = kg).',
          expectedColumns: ['c1', 'c2'],
          starter: "pares = list(zip(harvests['kg'], harvests['harvest_id']))\nordenados = sorted(...)\nresultado = [(hid, kg) for kg, hid in ...]",
          solution: "pares = list(zip(harvests['kg'], harvests['harvest_id']))\nordenados = sorted(pares, reverse=True)\nresultado = [(hid, kg) for kg, hid in ordenados[:3]]",
          skills: ['py.lists', 'py.loops'],
          hints: [
            'As tuplas começam pelo kg de propósito: é o primeiro elemento que decide a ordenação.',
            'sorted devolve uma nova lista em ordem crescente; reverse=True inverte para decrescente. Depois, [:3] corta as três primeiras.',
            'Faça sorted(pares, reverse=True)[:3] e, na list comprehension, troque a ordem para (hid, kg).',
          ],
          explanation: "pares = list(zip(harvests['kg'], harvests['harvest_id']))\nordenados = sorted(pares, reverse=True)\nresultado = [(hid, kg) for kg, hid in ordenados[:3]]\n\nTuplas são comparadas elemento a elemento, por isso colocar kg na frente faz o sorted ordenar pelo peso. O reverse=True deixa o mais pesado no início e o fatiamento [:3] fica só com o pódio.",
          commonErrors: [
            { solution: "pares = list(zip(harvests['kg'], harvests['harvest_id']))\nordenados = sorted(pares)\nresultado = [(hid, kg) for kg, hid in ordenados[:3]]", message: 'Sem reverse=True a ordem é crescente e o [:3] pegou as três colheitas mais LEVES. Inverta a ordenação antes de fatiar.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'O estoque de Resina-âmbar do armazém é controlado pelo código abaixo. Qual é o valor de dias quando o laço termina?',
          context: { code: { language: 'python', source: 'estoque = 100\ndias = 0\nwhile estoque > 30:\n    estoque -= 15\n    dias += 1' } },
          answers: [5],
          format: 'number',
          explanation: 'O estoque passa por 85, 70, 55, 40 e 25. Antes de cada volta o while testa estoque > 30: com 40 ainda entra mais uma vez e chega a 25, que interrompe o laço. Foram 5 voltas.',
          skills: ['py.loops'],
          hints: [
            'Simule o laço à mão: anote o estoque e os dias a cada volta.',
            'A condição é testada ANTES de cada volta, com o valor que o estoque tem naquele momento.',
            'Depois de 4 voltas o estoque está em 40. Como 40 > 30, o laço roda mais uma vez antes de parar.',
          ],
          commonErrors: [
            { answer: 4, message: 'Com estoque 40 a condição 40 > 30 ainda é verdadeira, então o laço roda mais uma vez e só para em 25. São 5 dias.' },
            { answer: 7, message: '100 / 15 dá cerca de 6,7, mas o laço não vai até zerar: ele para quando o estoque fica em 30 ou menos. Simule as voltas uma a uma.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M3: corrigir um erro simples e caso curto
    // -----------------------------------------------------------------------
    {
      title: 'Galhos Tortos',
      briefing: 'O aprendiz do guarda-trilhas escreveu laços que quase funcionam. Um índice fora do lugar, uma lista que nasce de novo a cada volta, uma conta de estoque sem freio. Endireite os galhos.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'O aprendiz somou o kg das colheitas da zona "Bosque Norte" percorrendo os índices das listas, mas o total ficou menor que o do relatório. Encontre o erro no range e corrija. Guarde em resultado o total arredondado a 2 casas.',
          expectedColumns: ['valor'],
          starter: "kgs = list(harvests['kg'])\nzonas = list(harvests['zone'])\ntotal = 0\nfor i in range(1, len(kgs)):\n    if zonas[i] == 'Bosque Norte':\n        total += kgs[i]\nresultado = round(total, 2)",
          solution: "kgs = list(harvests['kg'])\nzonas = list(harvests['zone'])\ntotal = 0\nfor i in range(len(kgs)):\n    if zonas[i] == 'Bosque Norte':\n        total += kgs[i]\nresultado = round(total, 2)",
          skills: ['py.loops', 'py.lists'],
          hints: [
            'Confira quais posições da lista o laço visita. A primeira colheita de harvests é justamente do Bosque Norte.',
            'Listas começam na posição 0. range(1, n) começa na posição 1 e pula o primeiro elemento.',
            'Troque range(1, len(kgs)) por range(len(kgs)), que vai de 0 até a última posição.',
          ],
          explanation: "kgs = list(harvests['kg'])\nzonas = list(harvests['zone'])\ntotal = 0\nfor i in range(len(kgs)):\n    if zonas[i] == 'Bosque Norte':\n        total += kgs[i]\nresultado = round(total, 2)\n\nrange(len(kgs)) gera 0, 1, ..., len - 1, exatamente as posições válidas. Começar em 1 é o erro clássico de quem conta a partir de 1: a colheita da posição 0 nunca entra na soma.",
          commonErrors: [
            { solution: "kgs = list(harvests['kg'])\nzonas = list(harvests['zone'])\ntotal = 0\nfor i in range(1, len(kgs)):\n    if zonas[i] == 'Bosque Norte':\n        total += kgs[i]\nresultado = round(total, 2)", message: 'Esse é o código original: range(1, ...) pula a posição 0, que é uma colheita do Bosque Norte. Os índices de lista começam em 0.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'O aprendiz queria a lista dos harvest_id com value acima de 1500, mas o código devolve só um id. Corrija o laço e guarde a lista completa em resultado.',
          expectedColumns: ['valor'],
          starter: "for hid, v in zip(harvests['harvest_id'], harvests['value']):\n    caras = []\n    if v > 1500:\n        caras.append(hid)\nresultado = caras",
          solution: "caras = []\nfor hid, v in zip(harvests['harvest_id'], harvests['value']):\n    if v > 1500:\n        caras.append(hid)\nresultado = caras",
          skills: ['py.loops', 'py.lists'],
          hints: [
            'Observe em que momento a lista caras é criada e quantas vezes isso acontece.',
            'Uma variável acumuladora precisa existir antes do laço. Se ela for criada dentro do for, é zerada a cada volta.',
            'Mova caras = [] para antes do for; o resto do código pode ficar igual.',
          ],
          explanation: "caras = []\nfor hid, v in zip(harvests['harvest_id'], harvests['value']):\n    if v > 1500:\n        caras.append(hid)\nresultado = caras\n\nCom caras = [] dentro do laço, cada volta jogava fora o que tinha sido guardado e só sobrava a última colheita. O acumulador nasce uma vez, antes do for, e só recebe append dentro dele.",
          commonErrors: [
            { solution: "for hid, v in zip(harvests['harvest_id'], harvests['value']):\n    caras = []\n    if v > 1500:\n        caras.append(hid)\nresultado = caras", message: 'A lista continua sendo recriada a cada volta, então só sobra a última colheita. Crie caras = [] uma única vez, antes do for.' },
          ],
        },
        {
          kind: 'choice', difficulty: 'medium',
          prompt: 'Uma balança registrou pesos inválidos (zero e negativo). Compare as duas versões abaixo. Qual é o valor final de total em cada uma?',
          context: { code: { language: 'python', source: 'pesos = [4.2, 0.0, 7.5, -1.0, 3.3]\n\n# Versão A\ntotal = 0\nfor p in pesos:\n    if p <= 0:\n        break\n    total += p\n\n# Versão B\ntotal = 0\nfor p in pesos:\n    if p <= 0:\n        continue\n    total += p' } },
          options: ['A = 4.2 e B = 15.0', 'A = 15.0 e B = 4.2', 'A = 15.0 e B = 15.0', 'A = 4.2 e B = 11.7'],
          correct: 0,
          explanation: 'O break encerra o laço inteiro no primeiro peso inválido (0.0), então A só somou 4.2. O continue pula apenas o item inválido e segue: B soma 4.2 + 7.5 + 3.3 = 15.0. Para descartar registros ruins e continuar, use continue.',
          skills: ['py.loops', 'py.interpretation'],
          hints: [
            'As versões só diferem em uma palavra. Simule cada uma com a lista de pesos.',
            'break sai do laço de vez; continue pula só a volta atual e segue para o próximo item.',
            'Na versão A, o laço termina ao encontrar o 0.0, logo na segunda posição. Na B, só 0.0 e -1.0 ficam de fora.',
          ],
          commonErrors: [
            { option: 2, message: 'break não pula só o item: ele encerra o laço. Na versão A, nada depois do 0.0 é somado.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Para as rondas em dupla, a guilda quer todas as duplas de coletores da MESMA guild (collectors), sem repetir a dupla invertida e sem parear alguém consigo mesmo. Use dois laços com range sobre as posições e guarde em resultado a lista de tuplas (nome1, nome2), com nome1 vindo antes de nome2 no cadastro.',
          expectedColumns: ['c1', 'c2'],
          starter: "nomes = list(collectors['name'])\nguildas = list(collectors['guild'])\nduplas = []\nfor i in range(len(nomes)):\n    for j in range(...):\n        ...\nresultado = duplas",
          solution: "nomes = list(collectors['name'])\nguildas = list(collectors['guild'])\nduplas = []\nfor i in range(len(nomes)):\n    for j in range(i + 1, len(nomes)):\n        if guildas[i] == guildas[j]:\n            duplas.append((nomes[i], nomes[j]))\nresultado = duplas",
          skills: ['py.loops', 'py.lists', 'py.conditionals'],
          hints: [
            'Cada dupla deve aparecer uma vez só. Pense em quais posições j fazem sentido para um i fixo.',
            'Se j começar depois de i, você nunca repete (i, i) nem gera (j, i) depois de já ter gerado (i, j).',
            'O laço interno é for j in range(i + 1, len(nomes)) e, dentro dele, um if compara guildas[i] com guildas[j] antes do append.',
          ],
          explanation: "nomes = list(collectors['name'])\nguildas = list(collectors['guild'])\nduplas = []\nfor i in range(len(nomes)):\n    for j in range(i + 1, len(nomes)):\n        if guildas[i] == guildas[j]:\n            duplas.append((nomes[i], nomes[j]))\nresultado = duplas\n\nO laço interno começa em i + 1, então cada par de posições é visitado uma vez e sempre com i < j. Com range(len(nomes)) nos dois laços, cada dupla apareceria duas vezes e ainda surgiriam pares de uma pessoa com ela mesma.",
          commonErrors: [
            { solution: "nomes = list(collectors['name'])\nguildas = list(collectors['guild'])\nduplas = []\nfor i in range(len(nomes)):\n    for j in range(len(nomes)):\n        if guildas[i] == guildas[j]:\n            duplas.append((nomes[i], nomes[j]))\nresultado = duplas", message: 'O laço interno percorreu todas as posições: surgiram duplas de uma pessoa com ela mesma e cada dupla apareceu duas vezes, em ordem invertida. Comece j em i + 1.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Caso do armazém: o código traz o estoque inicial (kg por espécie) e a lista de movimentos do dia. Regras: uma "entrada" soma ao estoque (e cria a espécie se ela não existir); uma "saida" só acontece se houver estoque suficiente, senão é recusada e o estoque fica como estava. Processe os movimentos em ordem e guarde em resultado o dicionário do estoque final.',
          expectedColumns: ['chave', 'valor'],
          starter: "estoque = {'Musgo-lunar': 12.0, 'Resina-âmbar': 4.5, 'Seiva-azul': 7.0}\nmovimentos = [\n    ('Musgo-lunar', 'saida', 5.0),\n    ('Seiva-azul', 'entrada', 3.5),\n    ('Resina-âmbar', 'saida', 6.0),\n    ('Trufa-sombria', 'entrada', 2.0),\n    ('Musgo-lunar', 'saida', 4.0),\n]\nfor especie, tipo, kg in movimentos:\n    ...\nresultado = estoque",
          solution: "estoque = {'Musgo-lunar': 12.0, 'Resina-âmbar': 4.5, 'Seiva-azul': 7.0}\nmovimentos = [\n    ('Musgo-lunar', 'saida', 5.0),\n    ('Seiva-azul', 'entrada', 3.5),\n    ('Resina-âmbar', 'saida', 6.0),\n    ('Trufa-sombria', 'entrada', 2.0),\n    ('Musgo-lunar', 'saida', 4.0),\n]\nfor especie, tipo, kg in movimentos:\n    if tipo == 'entrada':\n        estoque[especie] = estoque.get(especie, 0) + kg\n    elif estoque.get(especie, 0) >= kg:\n        estoque[especie] -= kg\nresultado = estoque",
          skills: ['py.loops', 'py.dicts', 'py.conditionals'],
          hints: [
            'Cada movimento é uma tupla com três partes. Separe os dois tipos e pense no que fazer quando a saída é maior que o estoque.',
            'Para entradas, dict.get(especie, 0) evita KeyError com espécies novas. Para saídas, compare o estoque atual com o kg antes de subtrair.',
            'Use if tipo == "entrada": somar com get; elif estoque.get(especie, 0) >= kg: subtrair. Uma saída recusada não precisa de else.',
          ],
          explanation: "for especie, tipo, kg in movimentos:\n    if tipo == 'entrada':\n        estoque[especie] = estoque.get(especie, 0) + kg\n    elif estoque.get(especie, 0) >= kg:\n        estoque[especie] -= kg\nresultado = estoque\n\nA entrada usa get com padrão 0, o que cria a Trufa-sombria. A saída de 6 kg de Resina-âmbar é recusada porque só há 4.5 kg; sem essa checagem o estoque ficaria negativo, algo impossível no armazém.",
          commonErrors: [
            { solution: "estoque = {'Musgo-lunar': 12.0, 'Resina-âmbar': 4.5, 'Seiva-azul': 7.0}\nmovimentos = [\n    ('Musgo-lunar', 'saida', 5.0),\n    ('Seiva-azul', 'entrada', 3.5),\n    ('Resina-âmbar', 'saida', 6.0),\n    ('Trufa-sombria', 'entrada', 2.0),\n    ('Musgo-lunar', 'saida', 4.0),\n]\nfor especie, tipo, kg in movimentos:\n    if tipo == 'entrada':\n        estoque[especie] = estoque.get(especie, 0) + kg\n    else:\n        estoque[especie] -= kg\nresultado = estoque", message: 'A Resina-âmbar ficou com estoque negativo: a saída de 6 kg foi aplicada sobre 4.5 kg. Teste se há estoque suficiente antes de subtrair e recuse a saída quando não houver.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: 'Quantas vezes o corpo de for i in range(5) é executado?', options: ['5', '4', '6', 'Depende do valor de i'], correct: 0, skill: 'range', explanation: 'range(5) gera 0, 1, 2, 3 e 4: cinco valores. O 5 é o limite e não é incluído.' },
    { prompt: 'Qual é a diferença entre break e continue dentro de um laço?', options: ['break encerra o laço; continue pula só a volta atual', 'break pula só a volta atual; continue encerra o laço', 'Os dois encerram o laço, mas continue não executa o else', 'Os dois só funcionam em while'], correct: 0, skill: 'break e continue', explanation: 'break sai do laço imediatamente. continue interrompe apenas a volta corrente e segue para o próximo item.' },
    { prompt: 'Um laço while nunca termina. Qual é a causa mais provável?', options: ['A variável testada na condição não muda dentro do laço', 'O laço usa uma lista em vez de um range', 'Faltou um else depois do while', 'A condição usa o operador <='], correct: 0, skill: 'while', explanation: 'O while repete enquanto a condição for verdadeira. Se nada no corpo altera a variável da condição, ela continua verdadeira para sempre.' },
    { prompt: 'Você tem a = {1, 2, 3} e b = {2, 3, 4}. Qual expressão devolve {1}?', options: ['a - b', 'a & b', 'a | b', 'b - a'], correct: 0, skill: 'Conjuntos', explanation: 'A diferença a - b mantém o que está em a e não está em b. a & b daria {2, 3}, a | b daria {1, 2, 3, 4} e b - a daria {4}.' },
    { prompt: 'O que for i, nome in enumerate(["Ayla", "Bento"]) entrega na primeira volta?', options: ['i = 0 e nome = "Ayla"', 'i = 1 e nome = "Ayla"', 'i = "Ayla" e nome = 0', 'Apenas a tupla (0, "Ayla") em i'], correct: 0, skill: 'enumerate', explanation: 'enumerate devolve pares (posição, item) começando em 0, salvo quando você passa start. O desempacotamento coloca a posição em i e o item em nome.' },
    { prompt: 'Para percorrer chave e valor de um dicionário estoque ao mesmo tempo, qual laço usar?', options: ['for especie, kg in estoque.items():', 'for especie, kg in estoque:', 'for especie, kg in estoque.keys():', 'for especie, kg in range(estoque):'], correct: 0, skill: 'Dicionários', explanation: '.items() devolve pares (chave, valor). Percorrer o dicionário diretamente, ou .keys(), entrega só as chaves.' },
    { prompt: 'Qual é a diferença entre lista.sort() e sorted(lista)?', options: ['sort() altera a própria lista e devolve None; sorted() devolve uma nova lista', 'sorted() altera a lista original; sort() devolve uma cópia', 'sort() só ordena números; sorted() ordena qualquer tipo', 'Não há diferença'], correct: 0, skill: 'Ordenação de listas', explanation: 'sort() ordena no lugar e retorna None, por isso x = lista.sort() deixa x vazio. sorted() cria uma nova lista e mantém a original.' },
    { prompt: 'Você quer contar ocorrências em um dicionário contagem dentro de um laço. Onde deve ficar contagem = {}?', options: ['Antes do laço, uma única vez', 'Dentro do laço, na primeira linha', 'Depois do laço', 'Tanto faz, o Python preserva o valor'], correct: 0, skill: 'Acumuladores', explanation: 'Um acumulador criado dentro do laço é zerado a cada volta. Ele precisa existir antes do for para guardar o resultado de todas as voltas.' },
    { prompt: 'O que lista[-3:] devolve para lista = [5, 8, 13, 21, 34]?', options: ['[13, 21, 34]', '[5, 8, 13]', '[21, 34]', '[34, 21, 13]'], correct: 0, skill: 'Fatiamento', explanation: 'Índices negativos contam a partir do fim. [-3:] começa no terceiro elemento de trás para frente e vai até o final, mantendo a ordem original.' },
    { prompt: 'Por que set(harvests["zone"]) é uma boa forma de listar as zonas existentes?', options: ['Um conjunto guarda cada valor uma única vez', 'Um conjunto mantém as zonas na ordem em que aparecem', 'Um conjunto conta quantas vezes cada zona aparece', 'Um conjunto só aceita textos'], correct: 0, skill: 'Conjuntos', explanation: 'O set descarta repetições. Ele não garante ordem nem guarda contagens; para contar, use um dicionário.' },
  ],
  boss: {
    id: 'py-loops-boss',
    kind: 'python',
    name: 'O Autômato das Voltas',
    epithet: 'O Que Nunca Sai do Círculo',
    theme: 'Laços, conjuntos e acumuladores',
    artKey: 'automaton:python:for',
    dataset: F,
    difficulty: 'easy',
    xpReward: 205,
    coinReward: 82,
    description: 'Um autômato de engrenagens de madeira que anda em círculos pela trilha, contando passos que ninguém pediu.',
    lore: 'O Autômato foi construído para contar colheitas, mas perdeu o comando de parada. Ele só para de girar quando alguém mostra que sabe quando um laço deve começar, pular e terminar.',
    problem: `O Autômato desafia você com perguntas que se resolvem percorrendo os registros da floresta (harvests, harvests_2025). Use laços, conjuntos e dicionários; cada resposta vai em \`resultado\`.

• Percorrendo harvests na ordem, quantas colheitas são necessárias para o kg acumulado passar de 300 (contando a que passa do limite).
• A lista de species_id que aparecem tanto em harvests quanto em harvests_2025.
• Um dicionário {zona: quantidade de coletores diferentes} com os coletores que colheram em cada zona em harvests.
• A lista com os harvest_id das 3 colheitas de maior value.
• O harvest_id da primeira colheita de harvests (na ordem da tabela) da zona "Pântano Antigo" com value acima de 1000.`,
    objectives: [
      { id: 'py-loops-boss-while', label: 'Limite de peso', description: 'Colheitas até o kg acumulado passar de 300.', damage: 20, mode: 'resultset', skill: 'while e acumuladores', recoveryStage: 'py-loops', solution: "kgs = list(harvests['kg'])\nacum = 0\ni = 0\nwhile acum <= 300:\n    acum += kgs[i]\n    i += 1\nresultado = i" },
      { id: 'py-loops-boss-common', label: 'Espécies dos dois anos', description: 'species_id presentes nos dois períodos.', damage: 20, mode: 'resultset', skill: 'Interseção de conjuntos', recoveryStage: 'py-loops', solution: "resultado = sorted(set(harvests['species_id']) & set(harvests_2025['species_id']))" },
      { id: 'py-loops-boss-zones', label: 'Coletores por zona', description: '{zona: coletores distintos}.', damage: 20, mode: 'resultset', skill: 'Dicionário de conjuntos', recoveryStage: 'py-loops', solution: "por_zona = {}\nfor zona, cid in zip(harvests['zone'], harvests['collector_id']):\n    if zona not in por_zona:\n        por_zona[zona] = set()\n    por_zona[zona].add(cid)\nresultado = {z: len(c) for z, c in por_zona.items()}" },
      { id: 'py-loops-boss-top', label: 'Pódio de valor', description: 'harvest_id das 3 colheitas de maior value.', damage: 20, mode: 'resultset', skill: 'sorted e fatiamento', recoveryStage: 'py-loops', solution: "pares = sorted(zip(harvests['value'], harvests['harvest_id']), reverse=True)\nresultado = [hid for v, hid in pares[:3]]" },
      { id: 'py-loops-boss-first', label: 'Primeiro tesouro do pântano', description: 'Primeira colheita do Pântano Antigo acima de 1000.', damage: 20, mode: 'resultset', skill: 'for com break', recoveryStage: 'py-loops', solution: "achou = None\nfor hid, zona, v in zip(harvests['harvest_id'], harvests['zone'], harvests['value']):\n    if zona == 'Pântano Antigo' and v > 1000:\n        achou = hid\n        break\nresultado = achou" },
    ],
    hints: hints(
      ['Percorra junto', 'zip(harvests["harvest_id"], harvests["zone"], harvests["value"]) entrega uma tupla por colheita. Desempacote no próprio for.'],
      ['Saber parar', 'Para "a primeira que...", use break logo depois de guardar o valor. Para "até passar de...", um while com a condição de continuar resolve.'],
      ['Conjuntos ajudam', 'set elimina repetições: & dá a interseção entre dois conjuntos. Um dicionário {zona: set()} guarda os coletores distintos de cada zona; no fim, len de cada conjunto.'],
      ['Solução parcial', "pares = sorted(zip(harvests['value'], harvests['harvest_id']), reverse=True)\nresultado = [hid for v, hid in pares[:3]]\n\nA mesma ideia de sorted + fatiamento serve para outros pódios."],
    ),
  },
}

export default stage
