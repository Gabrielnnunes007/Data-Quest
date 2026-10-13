import type { NewStage } from './helpers.ts'

const F = 'forest'

const HINT_COSTS = [10, 20, 30, 60] as const
const hints = (...items: [string, string][]) => items.map(([title, body], i) => ({ title, body, cost: HINT_COSTS[i] }))

const MOVES = "totais = [('jan', 0.0, 320.0), ('fev', 320.0, 410.0), ('mar', 410.0, 369.0), ('abr', 369.0, 369.0)]"

const stage: NewStage = {
  id: 'py-functions',
  name: 'FUNÇÕES',
  subtitle: 'Os Feitiços Reutilizáveis',
  description: 'Parâmetros, valores padrão, argumentos nomeados, retorno de vários valores e funções que usam outras funções.',
  narrative: 'No coração do bosque, os alquimistas guardam receitas em pergaminhos com nome. Quem escreve a receita uma vez e a reaproveita cem vezes nunca erra a mesma conta duas vezes.',
  artKey: 'alchemy',
  published: true,
  xpReward: 85,
  coinReward: 31,
  missions: [
    // -----------------------------------------------------------------------
    // M1: conceito e sintaxe
    // -----------------------------------------------------------------------
    {
      title: 'Receitas com Nome',
      briefing: 'A alquimista-chefe exige que toda conta repetida vire uma receita com nome, ingredientes (parâmetros) e um frasco de saída (return). Comece pelas receitas mais simples do laboratório.',
      difficulty: 'easy',
      exercises: [
        {
          kind: 'python', dataset: F,
          prompt: 'Escreva a função resumo(valores) que recebe uma lista de números e devolve, de uma vez, três valores: o mínimo, o máximo e a média arredondada a 2 casas. Chame-a com a lista de kg de harvests e guarde em resultado a lista [mínimo, máximo, média].',
          expectedColumns: ['valor'],
          starter: "def resumo(valores):\n    ...\n    return ...\n\nminimo, maximo, media = resumo(list(harvests['kg']))\nresultado = [minimo, maximo, media]",
          solution: "def resumo(valores):\n    media = round(sum(valores) / len(valores), 2)\n    return min(valores), max(valores), media\n\nminimo, maximo, media = resumo(list(harvests['kg']))\nresultado = [minimo, maximo, media]",
          skills: ['py.functions'],
          hints: [
            'Uma função pode devolver mais de um valor no mesmo return; quem chama recebe tudo junto.',
            'return a, b, c devolve uma tupla. Na chamada, x, y, z = funcao(...) desempacota a tupla em três variáveis.',
            'Dentro da função use min(valores), max(valores) e round(sum(valores) / len(valores), 2), separados por vírgula no return.',
          ],
          explanation: "def resumo(valores):\n    media = round(sum(valores) / len(valores), 2)\n    return min(valores), max(valores), media\n\nminimo, maximo, media = resumo(list(harvests['kg']))\nresultado = [minimo, maximo, media]\n\nO return com vírgulas devolve uma tupla e a chamada desempacota os três valores na ordem em que foram devolvidos. Trocar a ordem no return troca o significado das variáveis de quem chama.",
          commonErrors: [
            { solution: "def resumo(valores):\n    media = round(sum(valores) // len(valores), 2)\n    return min(valores), max(valores), media\n\nminimo, maximo, media = resumo(list(harvests['kg']))\nresultado = [minimo, maximo, media]", message: 'A média saiu inteira: // é divisão inteira e descarta a parte decimal. Para a média real, use /.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'A função preco_lote(kg, preco_kg, taxa=0.05) devolve kg x preco_kg x (1 + taxa), arredondado a 2 casas. Escreva-a e calcule três pedidos: 3 kg de Musgo-lunar (42.5 por kg) com a taxa padrão; 2 kg de Trufa-sombria (215 por kg), pedido isento de taxa; 5.5 kg de Seiva-azul (64.2 por kg) com taxa de 12%. Guarde em resultado a lista dos três preços, na ordem.',
          expectedColumns: ['valor'],
          starter: "def preco_lote(kg, preco_kg, taxa=0.05):\n    ...\n\nresultado = [\n    preco_lote(...),\n    preco_lote(...),\n    preco_lote(...),\n]",
          solution: "def preco_lote(kg, preco_kg, taxa=0.05):\n    return round(kg * preco_kg * (1 + taxa), 2)\n\nresultado = [\n    preco_lote(3, 42.5),\n    preco_lote(2, 215, taxa=0),\n    preco_lote(5.5, 64.2, taxa=0.12),\n]",
          skills: ['py.functions'],
          hints: [
            'Os três pedidos usam a mesma receita; o que muda é se a taxa padrão vale ou não.',
            'Um parâmetro com valor padrão pode ser omitido na chamada. Para trocá-lo, passe o novo valor, de preferência pelo nome: taxa=...',
            'O primeiro pedido é preco_lote(3, 42.5). O isento precisa de taxa=0; o terceiro, de taxa=0.12.',
          ],
          explanation: "def preco_lote(kg, preco_kg, taxa=0.05):\n    return round(kg * preco_kg * (1 + taxa), 2)\n\nresultado = [preco_lote(3, 42.5), preco_lote(2, 215, taxa=0), preco_lote(5.5, 64.2, taxa=0.12)]\n\nO valor padrão só é usado quando a chamada não informa a taxa. Um pedido isento precisa dizer isso de forma explícita com taxa=0; se você omitir, ele paga os 5% padrão.",
          commonErrors: [
            { solution: "def preco_lote(kg, preco_kg, taxa=0.05):\n    return round(kg * preco_kg * (1 + taxa), 2)\n\nresultado = [preco_lote(3, 42.5), preco_lote(2, 215), preco_lote(5.5, 64.2, taxa=0.12)]", message: 'O pedido de Trufa-sombria ficou com a taxa padrão de 5%. Isento significa taxa zero, e isso precisa ser passado na chamada: taxa=0.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Um aprendiz escreveu a função abaixo e depois fez x = media_kg([4.0, 6.0]). O que fica guardado em x?',
          context: { code: { language: 'python', source: 'def media_kg(pesos):\n    m = sum(pesos) / len(pesos)\n    print(m)' } },
          options: ['None', '5.0', 'O texto "5.0"', 'Dá erro, porque a função não tem return'],
          correct: 0,
          explanation: 'print só mostra o valor na tela; ele não devolve nada para quem chamou. Sem return, toda função devolve None, então x fica None mesmo que 5.0 apareça no console.',
          skills: ['py.functions'],
          hints: [
            'Separe o que a função MOSTRA do que ela DEVOLVE para quem chamou.',
            'Só o return manda um valor de volta. print escreve na saída e segue em frente.',
            'Quando uma função termina sem passar por um return, o Python devolve um valor especial que representa "nada".',
          ],
          commonErrors: [
            { option: 1, message: '5.0 aparece na tela por causa do print, mas não é devolvido. Sem return a função devolve None, e é isso que vai para x.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'Escreva a função variacao(antes, depois) que devolve a variação percentual ((depois - antes) / antes x 100, arredondada a 1 casa), mas devolve None logo no início quando antes for 0, já que não existe variação sobre zero. Aplique-a aos meses da lista totais (no código) e guarde em resultado a lista de tuplas (mes, variação).',
          expectedColumns: ['c1', 'c2'],
          starter: `def variacao(antes, depois):\n    ...\n\n${MOVES}\nresultado = [(mes, variacao(a, d)) for mes, a, d in totais]`,
          solution: `def variacao(antes, depois):\n    if antes == 0:\n        return None\n    return round((depois - antes) / antes * 100, 1)\n\n${MOVES}\nresultado = [(mes, variacao(a, d)) for mes, a, d in totais]`,
          skills: ['py.functions', 'py.conditionals'],
          hints: [
            'Um dos meses começa com total zero e quebraria a divisão. A função precisa tratar esse caso antes de calcular.',
            'Um return dentro de um if encerra a função na hora (retorno antecipado); o cálculo normal fica depois, sem else.',
            'Comece com if antes == 0: return None e depois return round((depois - antes) / antes * 100, 1).',
          ],
          explanation: `def variacao(antes, depois):\n    if antes == 0:\n        return None\n    return round((depois - antes) / antes * 100, 1)\n\n${MOVES}\nresultado = [(mes, variacao(a, d)) for mes, a, d in totais]\n\nO retorno antecipado protege a divisão: em janeiro a função sai com None antes de dividir por zero. A base da variação é o valor ANTES; dividir pelo depois mede outra coisa.`,
          commonErrors: [
            { solution: `def variacao(antes, depois):\n    if antes == 0:\n        return None\n    return round((depois - antes) / depois * 100, 1)\n\n${MOVES}\nresultado = [(mes, variacao(a, d)) for mes, a, d in totais]`, message: 'A variação foi dividida pelo valor de depois. A variação percentual se mede sobre o ponto de partida: (depois - antes) / antes.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'Escreva duas funções: media(valores), que devolve a média de uma lista, e classifica(preco, referencia), que devolve "acima" se preco > referencia e "abaixo" caso contrário. Use media para obter a referência (a média de species["price_kg"]) e classifica para cada espécie. Guarde em resultado o dicionário {nome da espécie: classe}.',
          expectedColumns: ['chave', 'valor'],
          starter: "def media(valores):\n    ...\n\ndef classifica(preco, referencia):\n    ...\n\nref = media(list(species['price_kg']))\nresultado = {...}",
          solution: "def media(valores):\n    return sum(valores) / len(valores)\n\ndef classifica(preco, referencia):\n    if preco > referencia:\n        return 'acima'\n    return 'abaixo'\n\nref = media(list(species['price_kg']))\nresultado = {nome: classifica(p, ref) for nome, p in zip(species['name'], species['price_kg'])}",
          skills: ['py.functions', 'py.comprehension'],
          hints: [
            'São duas receitas pequenas: uma calcula a referência uma única vez, a outra é usada para cada espécie.',
            'Calcule ref = media(...) fora da comprehension, para não recalcular a média a cada espécie, e passe ref como argumento de classifica.',
            'Monte {nome: classifica(p, ref) for nome, p in zip(species["name"], species["price_kg"])}.',
          ],
          explanation: "def media(valores):\n    return sum(valores) / len(valores)\n\ndef classifica(preco, referencia):\n    if preco > referencia:\n        return 'acima'\n    return 'abaixo'\n\nref = media(list(species['price_kg']))\nresultado = {nome: classifica(p, ref) for nome, p in zip(species['name'], species['price_kg'])}\n\nCada função tem uma responsabilidade e uma alimenta a outra. A referência vem dos dados (cerca de 61.22), e não de um número escolhido a olho, então a regra continua certa se o catálogo mudar.",
          commonErrors: [
            { solution: "def classifica(preco, referencia):\n    if preco > referencia:\n        return 'acima'\n    return 'abaixo'\n\nresultado = {nome: classifica(p, 50) for nome, p in zip(species['name'], species['price_kg'])}", message: 'A referência foi fixada em 50 em vez de ser a média dos preços (cerca de 61.22). A Pinha-de-cristal, de 51 por kg, ficou "acima" sem estar acima da média.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M2: aplicação direta e completar uma solução
    // -----------------------------------------------------------------------
    {
      title: 'Receitas Reaproveitadas',
      briefing: 'O laboratório não aceita duas receitas para a mesma conta. Escreva uma vez, chame várias: com listas diferentes, com argumentos nomeados e até passando uma receita para dentro de outra.',
      difficulty: 'easy',
      exercises: [
        {
          kind: 'python', dataset: F,
          prompt: 'Escreva soma_se(rotulos, valores, alvo), que soma os valores cujo rótulo é igual a alvo. Reaproveite a MESMA função para obter, de cada zona, o kg total e o value total de harvests, e guarde em resultado a lista de tuplas (zona, kg total, value total), com os totais arredondados a 2 casas.',
          expectedColumns: ['c1', 'c2', 'c3'],
          starter: "def soma_se(rotulos, valores, alvo):\n    ...\n\nzonas = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']\nresultado = []\nfor z in zonas:\n    resultado.append((z, ..., ...))",
          solution: "def soma_se(rotulos, valores, alvo):\n    total = 0\n    for r, v in zip(rotulos, valores):\n        if r == alvo:\n            total += v\n    return round(total, 2)\n\nzonas = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']\nresultado = []\nfor z in zonas:\n    resultado.append((z, soma_se(harvests['zone'], harvests['kg'], z), soma_se(harvests['zone'], harvests['value'], z)))",
          skills: ['py.functions', 'py.loops'],
          hints: [
            'A função não sabe nada de kg ou value: ela recebe uma lista de rótulos, uma lista de números e qual rótulo somar.',
            'O mesmo código serve para as duas colunas; só muda a lista passada como segundo argumento em cada chamada.',
            'Dentro da função, percorra zip(rotulos, valores) somando quando r == alvo. Na tupla, chame soma_se(harvests["zone"], harvests["kg"], z) e depois com harvests["value"].',
          ],
          explanation: "def soma_se(rotulos, valores, alvo):\n    total = 0\n    for r, v in zip(rotulos, valores):\n        if r == alvo:\n            total += v\n    return round(total, 2)\n\nfor z in zonas:\n    resultado.append((z, soma_se(harvests['zone'], harvests['kg'], z), soma_se(harvests['zone'], harvests['value'], z)))\n\nComo a função recebe as listas por parâmetro, a mesma lógica serve para kg e para value. Isso evita copiar e colar o laço, que é onde um ajuste feito em uma cópia costuma ser esquecido na outra.",
          commonErrors: [
            { solution: "def soma_se(rotulos, valores, alvo):\n    total = 0\n    for r, v in zip(rotulos, valores):\n        if r == alvo:\n            total += v\n    return round(total, 2)\n\nzonas = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']\nresultado = []\nfor z in zonas:\n    resultado.append((z, soma_se(harvests['zone'], harvests['kg'], z), soma_se(harvests['zone'], harvests['kg'], z)))", message: 'As duas chamadas receberam harvests["kg"], então as duas colunas trazem o peso. A segunda chamada precisa da lista de value.' },
          ],
        },
        {
          kind: 'python', dataset: F, ordered: true,
          prompt: 'O mural da guilda lista os coletores em ordem alfabética de SOBRENOME (a última palavra do nome). Escreva a função sobrenome(nome) e use-a como key do sorted sobre collectors["name"]. Guarde a lista ordenada em resultado.',
          expectedColumns: ['valor'],
          starter: "def sobrenome(nome):\n    ...\n\nresultado = sorted(collectors['name'], key=...)",
          solution: "def sobrenome(nome):\n    return nome.split()[-1]\n\nresultado = sorted(collectors['name'], key=sobrenome)",
          skills: ['py.functions', 'py.strings', 'py.lists'],
          hints: [
            'O sorted normal compara o nome inteiro, que começa pelo primeiro nome. Você precisa dizer a ele por qual parte comparar.',
            'O parâmetro key recebe uma FUNÇÃO (sem parênteses) que o sorted chama para cada item e usa o resultado como critério.',
            'nome.split() separa as palavras e [-1] pega a última. Passe key=sobrenome, sem chamar a função.',
          ],
          explanation: "def sobrenome(nome):\n    return nome.split()[-1]\n\nresultado = sorted(collectors['name'], key=sobrenome)\n\nFunções também são valores: o sorted recebe sobrenome e a chama para cada nome. Escrever key=sobrenome() daria erro, porque você estaria passando o resultado de uma chamada, e não a função.",
          commonErrors: [
            { solution: "resultado = sorted(collectors['name'])", message: 'Sem key, o sorted compara o nome inteiro e ordena pelo primeiro nome. O mural pede o sobrenome: passe key=sobrenome.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'Complete a função resumo_coletor(cid), que percorre harvests e devolve um dicionário com três chaves para o coletor informado: "colheitas" (quantidade), "kg" e "valor" (somas arredondadas a 2 casas). Chame-a para o coletor 4 e guarde o dicionário em resultado.',
          expectedColumns: ['chave', 'valor'],
          starter: "def resumo_coletor(cid):\n    n = 0\n    kg = 0\n    valor = 0\n    for c, k, v in zip(harvests['collector_id'], harvests['kg'], harvests['value']):\n        ...\n    return {...}\n\nresultado = resumo_coletor(4)",
          solution: "def resumo_coletor(cid):\n    n = 0\n    kg = 0\n    valor = 0\n    for c, k, v in zip(harvests['collector_id'], harvests['kg'], harvests['value']):\n        if c == cid:\n            n += 1\n            kg += k\n            valor += v\n    return {'colheitas': n, 'kg': round(kg, 2), 'valor': round(valor, 2)}\n\nresultado = resumo_coletor(4)",
          skills: ['py.functions', 'py.dicts', 'py.loops'],
          hints: [
            'O parâmetro cid diz de quem é o resumo; as colheitas de outros coletores precisam ficar de fora.',
            'Compare c com cid antes de atualizar os três acumuladores. O return só acontece depois do laço, fora do for.',
            "Dentro do for: if c == cid: n += 1, kg += k e valor += v. No return: {'colheitas': n, 'kg': round(kg, 2), 'valor': round(valor, 2)}.",
          ],
          explanation: "def resumo_coletor(cid):\n    n = 0\n    kg = 0\n    valor = 0\n    for c, k, v in zip(harvests['collector_id'], harvests['kg'], harvests['value']):\n        if c == cid:\n            n += 1\n            kg += k\n            valor += v\n    return {'colheitas': n, 'kg': round(kg, 2), 'valor': round(valor, 2)}\n\nUma função pode devolver um dicionário para entregar vários resultados com nome. Com o parâmetro, resumo_coletor(7) ou resumo_coletor(2) funcionam sem mudar uma linha.",
          commonErrors: [
            { solution: "def resumo_coletor(cid):\n    n = 0\n    kg = 0\n    valor = 0\n    for c, k, v in zip(harvests['collector_id'], harvests['kg'], harvests['value']):\n        n += 1\n        kg += k\n        valor += v\n    return {'colheitas': n, 'kg': round(kg, 2), 'valor': round(valor, 2)}\n\nresultado = resumo_coletor(4)", message: 'O parâmetro cid nunca foi usado: o resumo somou todas as colheitas da tabela. Compare c == cid antes de acumular.' },
          ],
        },
        {
          kind: 'answer',
          prompt: 'Qual é o valor de x + y ao final do código abaixo?',
          context: { code: { language: 'python', source: 'taxa = 0.1\n\ndef aplica(valor, taxa=0.05):\n    return valor * (1 + taxa)\n\nx = aplica(200)\ny = aplica(200, taxa)' } },
          answers: [430],
          format: 'number',
          explanation: 'Em aplica(200) a função usa o próprio parâmetro taxa, que vale o padrão 0.05: x = 210. Em aplica(200, taxa) a variável global taxa (0.1) é passada como argumento: y = 220. Dentro da função, o parâmetro taxa esconde a variável global de mesmo nome. Total: 430.',
          skills: ['py.functions'],
          hints: [
            'Existem duas coisas chamadas taxa: uma variável fora da função e um parâmetro dentro dela.',
            'Dentro da função vale o parâmetro. A variável de fora só entra quando é passada na chamada.',
            'x usa o valor padrão do parâmetro (0.05); y recebe 0.1 como argumento. Calcule cada um e some.',
          ],
          commonErrors: [
            { answer: 440, message: 'Em aplica(200) a função não enxerga a taxa global: o parâmetro taxa tem valor padrão 0.05 e é ele que vale. x é 210, não 220.' },
            { answer: 420, message: 'Em aplica(200, taxa) a variável global 0.1 é passada como argumento e substitui o padrão. y é 220.' },
          ],
        },
        {
          kind: 'python', dataset: F,
          prompt: 'A função eh_destaque(kg, valor, kg_min=8, valor_min=800) devolve True quando kg >= kg_min e valor >= valor_min. Escreva-a e use-a, passando os limites PELO NOME, para listar os harvest_id das colheitas com pelo menos 12 kg e 1500 de value. Guarde a lista em resultado.',
          expectedColumns: ['valor'],
          starter: "def eh_destaque(kg, valor, kg_min=8, valor_min=800):\n    ...\n\nresultado = [hid for hid, kg, v in zip(harvests['harvest_id'], harvests['kg'], harvests['value']) if ...]",
          solution: "def eh_destaque(kg, valor, kg_min=8, valor_min=800):\n    return kg >= kg_min and valor >= valor_min\n\nresultado = [hid for hid, kg, v in zip(harvests['harvest_id'], harvests['kg'], harvests['value']) if eh_destaque(kg, v, kg_min=12, valor_min=1500)]",
          skills: ['py.functions', 'py.comprehension'],
          hints: [
            'Os limites padrão (8 kg e 800) não servem aqui. Você vai substituir os dois na chamada.',
            'Argumentos nomeados (kg_min=..., valor_min=...) deixam claro qual número vai para qual parâmetro, sem depender da posição.',
            'A função pode devolver diretamente a expressão kg >= kg_min and valor >= valor_min. No if da comprehension, chame eh_destaque(kg, v, kg_min=12, valor_min=1500).',
          ],
          explanation: "def eh_destaque(kg, valor, kg_min=8, valor_min=800):\n    return kg >= kg_min and valor >= valor_min\n\nresultado = [hid for hid, kg, v in zip(harvests['harvest_id'], harvests['kg'], harvests['value']) if eh_destaque(kg, v, kg_min=12, valor_min=1500)]\n\nA função devolve um booleano, que serve direto como filtro. Nomear os argumentos evita o erro de passar 1500 e 12 na ordem trocada, o que exigiria 1500 kg e não acharia nada.",
          commonErrors: [
            { solution: "def eh_destaque(kg, valor, kg_min=8, valor_min=800):\n    return kg >= kg_min and valor >= valor_min\n\nresultado = [hid for hid, kg, v in zip(harvests['harvest_id'], harvests['kg'], harvests['value']) if eh_destaque(kg, v)]", message: 'A chamada usou os limites padrão (8 kg e 800) e trouxe colheitas demais. Passe kg_min=12 e valor_min=1500 pelo nome.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M3: corrigir um erro simples e caso curto
    // -----------------------------------------------------------------------
    {
      title: 'Receitas Rachadas',
      briefing: 'Alguns frascos do laboratório saem com a poção errada: uma receita devolve cedo demais, outra guarda restos da poção anterior. Conserte as receitas e depois monte uma pequena linha de produção com elas.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'A função soma_kg deveria devolver a soma de uma lista de pesos, mas o total do Vale Sombrio saiu igual ao peso de uma única colheita. Corrija a função e guarde em resultado a soma dos kg das colheitas da zona "Vale Sombrio", arredondada a 2 casas.',
          expectedColumns: ['valor'],
          starter: "def soma_kg(pesos):\n    total = 0\n    for p in pesos:\n        total += p\n        return total\n\npesos_vale = [k for k, z in zip(harvests['kg'], harvests['zone']) if z == 'Vale Sombrio']\nresultado = round(soma_kg(pesos_vale), 2)",
          solution: "def soma_kg(pesos):\n    total = 0\n    for p in pesos:\n        total += p\n    return total\n\npesos_vale = [k for k, z in zip(harvests['kg'], harvests['zone']) if z == 'Vale Sombrio']\nresultado = round(soma_kg(pesos_vale), 2)",
          skills: ['py.functions', 'py.loops'],
          hints: [
            'Olhe a indentação da linha do return em relação ao for.',
            'Um return dentro do laço encerra a função na primeira volta, levando só o primeiro peso.',
            'Recue o return um nível, para que ele fique alinhado com o for e só rode depois que o laço terminar.',
          ],
          explanation: "def soma_kg(pesos):\n    total = 0\n    for p in pesos:\n        total += p\n    return total\n\nO return encerra a função no momento em que é executado. Indentado dentro do for, ele saía na primeira volta; alinhado com o for, ele só roda depois de todas as somas.",
          commonErrors: [
            { solution: "def soma_kg(pesos):\n    total = 0\n    for p in pesos:\n        total += p\n        return total\n\npesos_vale = [k for k, z in zip(harvests['kg'], harvests['zone']) if z == 'Vale Sombrio']\nresultado = round(soma_kg(pesos_vale), 2)", message: 'O return ainda está dentro do for, então a função sai na primeira volta com o peso da primeira colheita. Alinhe o return com o for.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'A função registra(item, lista=[]) deveria criar uma lista nova a cada uso quando nenhuma lista é passada, mas a lista de resinas saiu com fungos misturados. Corrija a função (use None como padrão e crie a lista dentro dela) e guarde em resultado a lista resinas.',
          expectedColumns: ['valor'],
          starter: "def registra(item, lista=[]):\n    lista.append(item)\n    return lista\n\nfungos = None\nfor nome, cat in zip(species['name'], species['category']):\n    if cat == 'Fungo':\n        fungos = registra(nome) if fungos is None else registra(nome, fungos)\n\nresinas = None\nfor nome, cat in zip(species['name'], species['category']):\n    if cat == 'Resina':\n        resinas = registra(nome) if resinas is None else registra(nome, resinas)\n\nresultado = resinas",
          solution: "def registra(item, lista=None):\n    if lista is None:\n        lista = []\n    lista.append(item)\n    return lista\n\nfungos = None\nfor nome, cat in zip(species['name'], species['category']):\n    if cat == 'Fungo':\n        fungos = registra(nome) if fungos is None else registra(nome, fungos)\n\nresinas = None\nfor nome, cat in zip(species['name'], species['category']):\n    if cat == 'Resina':\n        resinas = registra(nome) if resinas is None else registra(nome, resinas)\n\nresultado = resinas",
          skills: ['py.functions', 'py.lists'],
          hints: [
            'O problema não está nos laços: está no valor padrão do parâmetro lista.',
            'O valor padrão é criado UMA vez, quando a função é definida. Uma lista padrão é a mesma em todas as chamadas, e o que foi adicionado antes continua lá.',
            'Troque lista=[] por lista=None e, na primeira linha da função, faça if lista is None: lista = [].',
          ],
          explanation: "def registra(item, lista=None):\n    if lista is None:\n        lista = []\n    lista.append(item)\n    return lista\n\nO Python avalia o valor padrão uma única vez, na definição da função. Com lista=[], todas as chamadas sem lista dividem o mesmo objeto, e as resinas herdaram os fungos. Com None, cada chamada cria uma lista nova.",
          commonErrors: [
            { solution: "def registra(item, lista=[]):\n    lista.append(item)\n    return lista\n\nfungos = None\nfor nome, cat in zip(species['name'], species['category']):\n    if cat == 'Fungo':\n        fungos = registra(nome) if fungos is None else registra(nome, fungos)\n\nresinas = None\nfor nome, cat in zip(species['name'], species['category']):\n    if cat == 'Resina':\n        resinas = registra(nome) if resinas is None else registra(nome, resinas)\n\nresultado = resinas", message: 'A lista padrão ainda é compartilhada entre as chamadas: as resinas saíram junto com os três fungos. Use lista=None e crie a lista dentro da função.' },
          ],
        },
        {
          kind: 'choice', difficulty: 'medium',
          prompt: 'Com a função abaixo, um aprendiz chamou desconto(0.1, 500) querendo 10% de desconto sobre 500. O que acontece e como evitar?',
          context: { code: { language: 'python', source: 'def desconto(valor, taxa):\n    return valor * (1 - taxa)' } },
          options: [
            'Devolve -49.9, porque 0.1 entrou como valor e 500 como taxa; chamar desconto(valor=500, taxa=0.1) evita a troca',
            'Devolve 450.0, porque o Python reconhece que 0.1 só pode ser uma taxa',
            'Dá erro, porque os argumentos estão fora de ordem',
            'Devolve 50.0, porque a taxa é aplicada sobre 500 e o resultado é o desconto',
          ],
          correct: 0,
          explanation: 'Argumentos posicionais são ligados aos parâmetros pela ordem: valor = 0.1 e taxa = 500, o que dá 0.1 x (1 - 500) = -49.9, sem nenhum erro. Passar os argumentos pelo nome deixa a chamada imune à ordem.',
          skills: ['py.functions'],
          hints: [
            'O Python não olha o tamanho dos números para decidir qual é qual.',
            'Sem nomes, o primeiro argumento vai para o primeiro parâmetro e o segundo para o segundo.',
            'Substitua valor = 0.1 e taxa = 500 na fórmula e veja se o resultado faz sentido. Depois pense em como a chamada poderia deixar explícito qual é qual.',
          ],
          commonErrors: [
            { option: 1, message: 'O Python não adivinha papéis pelo valor. Na ordem posicional, 0.1 vira valor e 500 vira taxa, e a conta dá -49.9.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Caso do relatório semestral: escreva total_por(chaves, valores), que devolve um dicionário {chave: soma dos valores}. Reaproveite-a para somar value por zona e por collector_id em harvests, e encontre a zona e o coletor de maior total com max(..., key=...). Guarde em resultado o dicionário {"zona_lider": zona, "coletor_lider": collector_id}.',
          expectedColumns: ['chave', 'valor'],
          starter: "def total_por(chaves, valores):\n    ...\n\npor_zona = total_por(harvests['zone'], harvests['value'])\npor_coletor = ...\nresultado = {'zona_lider': ..., 'coletor_lider': ...}",
          solution: "def total_por(chaves, valores):\n    totais = {}\n    for c, v in zip(chaves, valores):\n        totais[c] = totais.get(c, 0) + v\n    return totais\n\npor_zona = total_por(harvests['zone'], harvests['value'])\npor_coletor = total_por(harvests['collector_id'], harvests['value'])\nresultado = {'zona_lider': max(por_zona, key=por_zona.get), 'coletor_lider': max(por_coletor, key=por_coletor.get)}",
          skills: ['py.functions', 'py.dicts'],
          hints: [
            'A mesma função serve duas vezes; só mudam as chaves passadas (zona ou coletor).',
            'max sobre um dicionário percorre as CHAVES. Com key=dicionario.get, ele compara pelos valores e devolve a chave do maior.',
            'Dentro de total_por, acumule com totais[c] = totais.get(c, 0) + v. Depois use max(por_zona, key=por_zona.get) e o equivalente para por_coletor.',
          ],
          explanation: "def total_por(chaves, valores):\n    totais = {}\n    for c, v in zip(chaves, valores):\n        totais[c] = totais.get(c, 0) + v\n    return totais\n\nresultado = {'zona_lider': max(por_zona, key=por_zona.get), 'coletor_lider': max(por_coletor, key=por_coletor.get)}\n\nmax(dicionario) sozinho compara as chaves (o maior texto ou o maior id), não os totais. Com key=por_zona.get, cada chave é comparada pelo total que guarda.",
          commonErrors: [
            { solution: "def total_por(chaves, valores):\n    totais = {}\n    for c, v in zip(chaves, valores):\n        totais[c] = totais.get(c, 0) + v\n    return totais\n\npor_zona = total_por(harvests['zone'], harvests['value'])\npor_coletor = total_por(harvests['collector_id'], harvests['value'])\nresultado = {'zona_lider': max(por_zona), 'coletor_lider': max(por_coletor)}", message: 'max sem key compara as chaves: devolveu a zona de nome alfabeticamente maior e o maior collector_id. Passe key=por_zona.get para comparar pelos totais.' },
          ],
        },
        {
          kind: 'python', dataset: F, difficulty: 'medium',
          prompt: 'Caso do caderno de campo: os nomes de field_log["collector"] foram digitados com espaços sobrando e maiúsculas aleatórias. Escreva limpa_nome(texto), que tira os espaços das pontas e deixa cada palavra com inicial maiúscula, e conta(itens), que devolve {item: ocorrências}. Combine as duas e guarde em resultado a contagem de registros por nome padronizado (contando todas as linhas).',
          expectedColumns: ['chave', 'valor'],
          starter: "def limpa_nome(texto):\n    ...\n\ndef conta(itens):\n    ...\n\nresultado = conta([limpa_nome(n) for n in field_log['collector']])",
          solution: "def limpa_nome(texto):\n    return texto.strip().title()\n\ndef conta(itens):\n    contagem = {}\n    for item in itens:\n        contagem[item] = contagem.get(item, 0) + 1\n    return contagem\n\nresultado = conta([limpa_nome(n) for n in field_log['collector']])",
          skills: ['py.functions', 'py.strings', 'py.dicts'],
          hints: [
            'São duas etapas independentes: primeiro padronizar cada nome, depois contar os nomes já padronizados.',
            'strip() tira os espaços das pontas e title() deixa a primeira letra de cada palavra maiúscula. Contar é o padrão de dicionário com get.',
            'limpa_nome devolve texto.strip().title(). conta percorre itens e faz contagem[item] = contagem.get(item, 0) + 1.',
          ],
          explanation: "def limpa_nome(texto):\n    return texto.strip().title()\n\ndef conta(itens):\n    contagem = {}\n    for item in itens:\n        contagem[item] = contagem.get(item, 0) + 1\n    return contagem\n\nresultado = conta([limpa_nome(n) for n in field_log['collector']])\n\nCada função faz uma coisa e elas se encaixam: a saída de limpa_nome é a entrada de conta. Sem o strip, \" ayla musgo\" e \"Ayla Musgo\" virariam chaves diferentes mesmo com o title.",
          commonErrors: [
            { solution: "def limpa_nome(texto):\n    return texto.title()\n\ndef conta(itens):\n    contagem = {}\n    for item in itens:\n        contagem[item] = contagem.get(item, 0) + 1\n    return contagem\n\nresultado = conta([limpa_nome(n) for n in field_log['collector']])", message: 'Sem strip(), os espaços nas pontas continuam lá e " Ayla Musgo" vira uma chave diferente de "Ayla Musgo". Tire os espaços antes de padronizar as maiúsculas.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: 'O que uma função devolve quando termina sem executar nenhum return?', options: ['None', 'O valor da última linha', 'Zero', 'Uma string vazia'], correct: 0, skill: 'return', explanation: 'Sem return, a função devolve None. Por isso x = f() fica vazio quando f só usa print.' },
    { prompt: 'Em def preco(kg, preco_kg, taxa=0.05), o que significa taxa=0.05?', options: ['Se a chamada não informar taxa, ela vale 0.05', 'A taxa nunca pode ser diferente de 0.05', 'A taxa precisa ser passada sempre pelo nome', 'A função só aceita taxas menores que 0.05'], correct: 0, skill: 'Valores padrão', explanation: 'Valor padrão é usado quando o argumento é omitido. Ele pode ser substituído passando outro valor, por posição ou pelo nome.' },
    { prompt: 'Qual é a vantagem de chamar preco(kg=2, preco_kg=215) em vez de preco(2, 215)?', options: ['A chamada fica independente da ordem dos parâmetros e mais legível', 'A função roda mais rápido', 'Os valores passam a ser obrigatórios', 'A função passa a devolver um dicionário'], correct: 0, skill: 'Argumentos nomeados', explanation: 'Argumentos nomeados deixam explícito qual valor vai para qual parâmetro, evitando trocas silenciosas como valor e taxa invertidos.' },
    { prompt: 'Uma função faz return minimo, maximo. O que ela devolve?', options: ['Uma tupla com os dois valores', 'Só o minimo; o maximo é ignorado', 'Uma lista com os dois valores', 'Um erro: só pode haver um valor no return'], correct: 0, skill: 'Retorno de vários valores', explanation: 'Valores separados por vírgula formam uma tupla. Quem chama pode desempacotar: a, b = f().' },
    { prompt: 'Por que def registra(item, lista=[]) é perigoso?', options: ['A lista padrão é criada uma vez e compartilhada entre as chamadas', 'Listas não podem ser parâmetros', 'O append não funciona em parâmetros', 'A função sempre devolve uma lista vazia'], correct: 0, skill: 'Padrão mutável', explanation: 'O valor padrão é avaliado na definição da função. Uma lista padrão acumula itens de chamadas anteriores; o padrão seguro é None e criar a lista dentro da função.' },
    { prompt: 'Qual chamada ordena nomes pelo comprimento usando a função tamanho(nome)?', options: ['sorted(nomes, key=tamanho)', 'sorted(nomes, key=tamanho())', 'sorted(tamanho(nomes))', 'nomes.sort(tamanho)'], correct: 0, skill: 'Funções como argumento', explanation: 'key recebe a função em si, sem parênteses. O sorted a chama para cada item; tamanho() chamaria a função uma vez, sem argumento, e daria erro.' },
    { prompt: 'Dentro de uma função existe um parâmetro taxa e fora dela uma variável global taxa. Qual delas a função usa?', options: ['O parâmetro, que esconde a variável global de mesmo nome', 'A global, porque foi criada antes', 'A soma das duas', 'Dá erro de nome duplicado'], correct: 0, skill: 'Escopo', explanation: 'Nomes locais (parâmetros e variáveis criadas na função) têm prioridade sobre os globais. A global só entra se for passada como argumento.' },
    { prompt: 'Uma função tem return dentro de um for. O que acontece na primeira volta em que o return é executado?', options: ['A função termina ali e devolve o valor daquele momento', 'O laço continua e o return guarda o último valor', 'O return é ignorado até o laço acabar', 'O Python gera um erro de sintaxe'], correct: 0, skill: 'return', explanation: 'return encerra a função imediatamente. É útil para retorno antecipado, mas indentado por engano dentro de um laço devolve só o resultado parcial.' },
    { prompt: 'Você precisa somar kg e value por zona. Qual abordagem é melhor?', options: ['Uma função soma_por(rotulos, valores) chamada duas vezes com listas diferentes', 'Dois laços copiados, um para kg e outro para value', 'Uma função para kg e outra quase igual para value', 'Uma variável global atualizada dentro de uma função sem parâmetros'], correct: 0, skill: 'Reutilização', explanation: 'Parametrizar o que muda (a lista de valores) permite escrever a lógica uma vez. Cópias quase iguais tendem a divergir quando uma é corrigida e a outra não.' },
    { prompt: 'A função variacao(antes, depois) começa com if antes == 0: return None. Qual é o papel dessa linha?', options: ['Evitar a divisão por zero devolvendo um valor que representa "sem variação calculável"', 'Transformar todas as variações em None', 'Fazer a função ignorar o parâmetro depois', 'Arredondar o resultado'], correct: 0, skill: 'Retorno antecipado', explanation: 'É um retorno antecipado (guarda): trata o caso especial e sai antes do cálculo que quebraria com ZeroDivisionError.' },
  ],
  boss: {
    id: 'py-functions-boss',
    kind: 'python',
    name: 'A Alquimista das Receitas Gêmeas',
    epithet: 'Senhora do Copia e Cola',
    theme: 'Funções, parâmetros, valores padrão e reutilização',
    artKey: 'witch:python:def',
    dataset: F,
    difficulty: 'easy',
    xpReward: 210,
    coinReward: 84,
    description: 'Uma alquimista que escreve a mesma receita dez vezes, cada uma com um erro diferente. Ela se alimenta de código repetido.',
    lore: 'A Alquimista das Receitas Gêmeas nunca escreveu uma função na vida: copia o mesmo caldeirão de linhas para cada pedido. Ela só se desfaz diante de quem resolve tudo com poucas receitas bem parametrizadas.',
    problem: `A Alquimista lança quatro encomendas sobre os dados da floresta (harvests, harvests_2025, collectors, species, field_log). Escreva funções e reaproveite-as; cada resposta vai em \`resultado\`.

• Um dicionário {guild: kg total colhido em harvests}, usando collectors para saber a guild de cada coletor.
• A comissão total da guilda sobre as colheitas de harvests, arredondada a 2 casas, com uma função comissao(valor, limite=1000, taxa_alta=0.07, taxa_baixa=0.04): 7% para value acima de limite e 4% nos outros casos.
• Um dicionário {collector_id: variação percentual do value total de harvests_2025 para harvests}, arredondada a 1 casa, para os coletores que aparecem em harvests_2025.
• Um dicionário {espécie padronizada: registros} contando as linhas de field_log, com o nome da espécie padronizado por uma função que tira os espaços das pontas e deixa tudo em minúsculas.`,
    objectives: [
      { id: 'py-functions-boss-guild', label: 'Peso por guild', description: '{guild: kg total}.', damage: 25, mode: 'resultset', skill: 'Funções e dicionários', recoveryStage: 'py-functions', solution: "def total_por(chaves, valores):\n    totais = {}\n    for c, v in zip(chaves, valores):\n        totais[c] = totais.get(c, 0) + v\n    return totais\n\nguilda = dict(zip(collectors['collector_id'], collectors['guild']))\nresultado = {g: round(t, 2) for g, t in total_por([guilda[c] for c in harvests['collector_id']], harvests['kg']).items()}" },
      { id: 'py-functions-boss-fee', label: 'Comissão da guilda', description: 'Soma de comissao(value) com os padrões.', damage: 25, mode: 'resultset', skill: 'Valores padrão', recoveryStage: 'py-functions', solution: "def comissao(valor, limite=1000, taxa_alta=0.07, taxa_baixa=0.04):\n    if valor > limite:\n        return valor * taxa_alta\n    return valor * taxa_baixa\n\nresultado = round(sum(comissao(v) for v in harvests['value']), 2)" },
      { id: 'py-functions-boss-growth', label: 'Variação por coletor', description: '{collector_id: variação % 2025 para 2026}.', damage: 25, mode: 'resultset', skill: 'Funções que usam funções', recoveryStage: 'py-functions', solution: "def total_por(chaves, valores):\n    totais = {}\n    for c, v in zip(chaves, valores):\n        totais[c] = totais.get(c, 0) + v\n    return totais\n\ndef variacao(antes, depois):\n    if antes == 0:\n        return None\n    return round((depois - antes) / antes * 100, 1)\n\nantes = total_por(harvests_2025['collector_id'], harvests_2025['value'])\ndepois = total_por(harvests['collector_id'], harvests['value'])\nresultado = {c: variacao(antes[c], depois.get(c, 0)) for c in antes}" },
      { id: 'py-functions-boss-species', label: 'Espécies do caderno', description: '{espécie padronizada: registros}.', damage: 25, mode: 'resultset', skill: 'Composição de funções', recoveryStage: 'py-functions', solution: "def padroniza(texto):\n    return texto.strip().lower()\n\ndef conta(itens):\n    contagem = {}\n    for item in itens:\n        contagem[item] = contagem.get(item, 0) + 1\n    return contagem\n\nresultado = conta([padroniza(s) for s in field_log['species']])" },
    ],
    hints: hints(
      ['Uma receita, várias encomendas', 'Uma função total_por(chaves, valores) que devolve {chave: soma} resolve a guild e as duas pontas da variação. Escreva-a primeiro.'],
      ['Traduza antes de somar', 'Para somar por guild, transforme cada collector_id em guild com um dicionário {collector_id: guild} e passe essa lista de guilds como chaves.'],
      ['Padrões que valem', 'comissao(v) sem outros argumentos usa limite=1000, taxa_alta=0.07 e taxa_baixa=0.04. Some com sum(comissao(v) for v in harvests["value"]).'],
      ['Solução parcial', "def variacao(antes, depois):\n    if antes == 0:\n        return None\n    return round((depois - antes) / antes * 100, 1)\n\nantes = total_por(harvests_2025['collector_id'], harvests_2025['value'])\ndepois = total_por(harvests['collector_id'], harvests['value'])"],
    ),
  },
}

export default stage
