import type { NewStage } from './helpers.ts'
import { F, bossHints, code, num, pick, py, q, snippet } from './py-kit.ts'

/**
 * py-exceptions (intermediario): try/except/else/finally, exceções
 * específicas, levantar erros com mensagens úteis e validar entradas antes
 * que o dado ruim chegue à análise.
 */

const CONTAGEM_PEDIDOS = py`cont = orders.groupby(['client', 'status']).size().unstack(fill_value=0)`

const stage: NewStage = {
  id: 'py-exceptions',
  name: 'EXCEÇÕES',
  subtitle: 'A Clareira dos Imprevistos',
  description: 'Use try, except, else e finally, capture exceções específicas, levante erros com mensagens úteis e valide entradas antes que o dado ruim contamine a análise.',
  narrative: 'No meio da floresta há uma clareira onde nada sai como no mapa: pontes quebram, trilhas somem, pesos chegam escritos em línguas estranhas. Os guias antigos não evitam os imprevistos; eles os esperam, dão nome a cada um e decidem de antemão o que fazer. Quem aprende o ofício continua caminhando quando o chão cede.',
  artKey: 'flag',
  published: true,
  xpReward: 118,
  coinReward: 40,
  missions: [
    // -----------------------------------------------------------------------
    // M1: conceito
    // -----------------------------------------------------------------------
    {
      title: 'Quando o Chão Cede',
      briefing: 'Uma exceção é um aviso de que algo deu errado: float("n/d") levanta ValueError, um dicionário sem a chave levanta KeyError, dividir por zero levanta ZeroDivisionError. Com try/except o programa captura o aviso e segue em frente em vez de parar. Cada tipo de erro tem nome: capturar o certo é metade do ofício.',
      difficulty: 'easy',
      exercises: [
        code(
          'A lista pesos tem textos digitados à mão: "4,5", "n/d", "7.2", " 3,1 ", "" e "12". Percorra a lista com for e converta cada texto para float (a vírgula decimal vira ponto). Quando a conversão levantar ValueError, ignore o texto. Guarde em resultado a lista com os pesos convertidos, na ordem.',
          ['valor'],
          py`pesos = ['4,5', 'n/d', '7.2', ' 3,1 ', '', '12']
valores = []
for p in pesos:
    try:
        valores.append(float(p.replace(',', '.')))
    except ValueError:
        pass
resultado = valores`,
          ['py.exceptions', 'py.loops', 'py.type-convert'],
          [
            'Alguns textos não são número, e float() não aceita "n/d" nem texto vazio.',
            'Coloque a conversão dentro de try e trate o ValueError em except. O resto do laço continua normalmente.',
            'Dentro do try: valores.append(float(p.replace(",", "."))); no except ValueError: pass.',
          ],
          'O try tenta a conversão; se ela levantar ValueError, o fluxo vai direto ao except e o laço segue para o próximo texto. O float aceita espaços nas pontas (" 3.1 "), então só "n/d" e "" são ignorados.',
          {
            starter: "pesos = ['4,5', 'n/d', '7.2', ' 3,1 ', '', '12']\nvalores = []\nfor p in pesos:\n    ...\nresultado = valores",
            errs: [[py`pesos = ['4,5', 'n/d', '7.2', ' 3,1 ', '', '12']
valores = []
for p in pesos:
    try:
        valores.append(float(p.replace(',', '.')))
    except ValueError:
        valores.append(0.0)
resultado = valores`, 'Os textos inválidos viraram 0.0 em vez de serem ignorados. Um zero inventado entra nas médias e somas como se fosse um peso real: ignore o texto no except.']],
          },
        ),
        pick(
          'O código abaixo foi executado. Qual exceção ele levanta?',
          ['KeyError', 'ValueError', 'IndexError', 'TypeError'],
          0,
          ['py.exceptions', 'py.dicts'],
          [
            'Identifique o que está sendo acessado: uma lista ou um dicionário?',
            'Em dicionários, uma chave que não existe levanta uma exceção própria; em listas, é um índice fora do alcance.',
            'O nome da exceção costuma ser o nome da coisa que faltou: a chave.',
          ],
          'preco["Erva"] procura a chave "Erva" num dicionário que só tem "Fungo". Uma chave ausente levanta KeyError. IndexError seria um índice de lista fora do alcance, e ValueError, um valor com formato inválido (como float("x")).',
          [[2, 'IndexError acontece em listas, quando o índice passa do tamanho. Aqui o acesso é por chave em um dicionário.'], [1, 'ValueError é para valores com formato inválido, como int("abc"). Aqui o problema é uma chave que não existe.']],
          { ctx: snippet("preco = {'Fungo': 120.0}\nvalor = preco['Erva']") },
        ),
        code(
          'Para cada cliente de orders, calcule a razão entre pedidos entregues e cancelados (razao = entregues / cancelados). Clientes sem nenhum cancelamento levantam ZeroDivisionError: capture-o e use o status "sem cancelamento"; os demais têm status "ok". Use a tabela de contagem do código inicial e devolva client e status.',
          ['client', 'status'],
          py`${CONTAGEM_PEDIDOS}
linhas = []
for cliente in cont.index:
    entregues = int(cont.loc[cliente, 'entregue'])
    cancelados = int(cont.loc[cliente, 'cancelado'])
    try:
        razao = entregues / cancelados
        status = 'ok'
    except ZeroDivisionError:
        status = 'sem cancelamento'
    linhas.append({'client': cliente, 'status': status})
resultado = pd.DataFrame(linhas)`,
          ['py.exceptions', 'py.loops', 'py.dataframe'],
          [
            'A conta que falha é a divisão; o problema só aparece para quem tem cancelados igual a zero.',
            'Use try em volta da divisão e except ZeroDivisionError para o caso sem cancelamentos. Converta os valores com int() para obter números do Python.',
            'Monte uma lista de dicionários {"client": ..., "status": ...} dentro do laço e transforme em DataFrame no final.',
          ],
          'A divisão de inteiros do Python levanta ZeroDivisionError quando o divisor é 0, e o except transforma o caso em um status legível. Os dois clientes sem cancelamento ficam com "sem cancelamento".',
          {
            starter: `${CONTAGEM_PEDIDOS}\nlinhas = []\nfor cliente in cont.index:\n    entregues = int(cont.loc[cliente, 'entregue'])\n    cancelados = int(cont.loc[cliente, 'cancelado'])\n    ...\nresultado = pd.DataFrame(linhas)`,
            errs: [[py`${CONTAGEM_PEDIDOS}
linhas = []
for cliente in cont.index:
    cancelados = int(cont.loc[cliente, 'cancelado'])
    status = 'ok' if cancelados > 0 else 'sem cancelamento'
    if cliente == 'Torre de Ébano':
        status = 'sem cancelamento'
    linhas.append({'client': cliente, 'status': status})
resultado = pd.DataFrame(linhas)`, 'A Torre de Ébano tem um pedido cancelado e foi marcada como sem cancelamento. Não force casos na mão: deixe o ZeroDivisionError decidir.']],
          },
        ),
        code(
          'O mapa de categorias conhece só quatro espécies: cat = {1: "Fungo", 2: "Fungo", 3: "Fungo", 4: "Erva"}. Percorra species_id de harvests e consulte o mapa com cat[sid]. Conte quantas colheitas têm categoria conhecida (conhecidas) e quantas levantam KeyError (desconhecidas). Devolva as duas contagens em um DataFrame de uma linha.',
          ['conhecidas', 'desconhecidas'],
          py`cat = {1: 'Fungo', 2: 'Fungo', 3: 'Fungo', 4: 'Erva'}
conhecidas = 0
desconhecidas = 0
for sid in harvests['species_id']:
    try:
        cat[sid]
        conhecidas += 1
    except KeyError:
        desconhecidas += 1
resultado = pd.DataFrame({'conhecidas': [conhecidas], 'desconhecidas': [desconhecidas]})`,
          ['py.exceptions', 'py.dicts', 'py.loops'],
          [
            'Consultar uma chave que o dicionário não tem não devolve vazio: interrompe o programa.',
            'Use try em volta da consulta cat[sid]; quando ela funciona, some em conhecidas; no except KeyError, some em desconhecidas.',
            'As duas contagens começam em 0 antes do laço; no fim, monte pd.DataFrame com listas de um elemento.',
          ],
          'O try separa os dois caminhos sem precisar testar "sid in cat" antes. As duas contagens somam 140, o total de colheitas, o que é uma boa conferência de que nenhuma linha escapou.',
          {
            starter: "cat = {1: 'Fungo', 2: 'Fungo', 3: 'Fungo', 4: 'Erva'}\nconhecidas = 0\ndesconhecidas = 0\nfor sid in harvests['species_id']:\n    ...\nresultado = pd.DataFrame({'conhecidas': [conhecidas], 'desconhecidas': [desconhecidas]})",
            errs: [[py`cat = {1: 'Fungo', 2: 'Fungo', 3: 'Fungo', 4: 'Erva'}
conhecidas = 0
desconhecidas = 0
for sid in harvests['species_id'].unique():
    try:
        cat[sid]
        conhecidas += 1
    except KeyError:
        desconhecidas += 1
resultado = pd.DataFrame({'conhecidas': [conhecidas], 'desconhecidas': [desconhecidas]})`, 'Você percorreu as espécies distintas, não as colheitas. A pergunta é sobre colheitas: percorra a coluna species_id inteira.']],
          },
        ),
        pick(
          'Qual é o conteúdo final da lista log depois de executar o código?',
          [
            "['antes', 'erro', 'fim']",
            "['antes', 'depois', 'fim']",
            "['antes', 'erro']",
            "['antes', 'depois', 'erro', 'fim']",
          ],
          0,
          ['py.exceptions', 'py.interpretation'],
          [
            'Acompanhe linha a linha e pare no ponto onde o Python levanta a exceção.',
            'Depois de uma exceção, o resto do bloco try não é executado; o fluxo vai ao except e, por fim, ao finally.',
            'O finally roda sempre, com ou sem erro.',
          ],
          'A divisão 1 / 0 levanta ZeroDivisionError antes de "depois" ser registrado. O except registra "erro" e o finally, que sempre roda, registra "fim".',
          [[1, '"depois" só seria registrado se a divisão desse certo. A exceção interrompe o try antes dessa linha.'], [2, 'O finally roda sempre, inclusive depois do except: "fim" também entra na lista.']],
          { ctx: snippet("log = []\ntry:\n    log.append('antes')\n    x = 1 / 0\n    log.append('depois')\nexcept ZeroDivisionError:\n    log.append('erro')\nfinally:\n    log.append('fim')") },
        ),
        num(
          'No código abaixo, qual é o valor de erros + total ao final?',
          [18],
          ['py.exceptions', 'py.interpretation', 'py.loops'],
          [
            'Descubra, texto por texto, quais passam por int() e quais levantam ValueError.',
            'int("2.5") falha: int só aceita texto de número inteiro. Texto vazio também falha.',
            'Os que funcionam somam em total; cada falha soma 1 em erros. Depois, some os dois resultados.',
          ],
          'Passam: "3", "5" e "7" (total = 15). Falham: "x", "" e "2.5" (erros = 3). A soma é 18. Note que int("2.5") levanta ValueError mesmo o texto parecendo um número.',
          [[15, 'Esse é só o valor de total. A pergunta é erros + total.'], [17, 'Você contou "2.5" como uma conversão válida. int("2.5") levanta ValueError: int não aceita casas decimais.']],
          { ctx: snippet("itens = ['3', 'x', '5', '', '2.5', '7']\ntotal = 0\nerros = 0\nfor t in itens:\n    try:\n        total += int(t)\n    except ValueError:\n        erros += 1") },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M2: capturar o erro certo
    // -----------------------------------------------------------------------
    {
      title: 'Capturando o Erro Certo',
      briefing: 'Cada exceção tem um tipo (ValueError, KeyError, TypeError, AttributeError...) e uma mensagem. Dá para capturar vários tipos com except (A, B), usar except X as e para ler a mensagem, e escrever vários blocos except em sequência. Um except sem tipo (ou com Exception) captura tudo, inclusive os seus próprios erros de digitação: evite-o.',
      difficulty: 'medium',
      exercises: [
        code(
          'Audite a coluna kg de field_log (linhas originais, com as duplicatas): tente float(v.strip().replace(",", ".")) em cada valor e conte o resultado por tipo: "ok" quando converte, ou o nome do tipo da exceção (type(e).__name__). Devolva um DataFrame com tipo e linhas, uma linha por tipo observado.',
          ['tipo', 'linhas'],
          py`cont = {}
for v in field_log['kg']:
    try:
        float(v.strip().replace(',', '.'))
        tipo = 'ok'
    except Exception as e:
        tipo = type(e).__name__
    cont[tipo] = cont.get(tipo, 0) + 1
resultado = pd.DataFrame({'tipo': list(cont), 'linhas': list(cont.values())})`,
          ['py.exceptions', 'py.dicts', 'py.validation'],
          [
            'Os nulos e os "n/d" não quebram do mesmo jeito: o tipo da exceção distingue os dois problemas.',
            'except Exception as e guarda o erro em e; type(e).__name__ dá o nome do tipo, como "ValueError".',
            'Use um dicionário de contagem com cont.get(tipo, 0) + 1 e monte o DataFrame com list(cont) e list(cont.values()).',
          ],
          'Aqui o except Exception é aceitável porque o objetivo é auditar: nada é ignorado, tudo é classificado. Os 3 "n/d" levantam ValueError e os 2 None levantam AttributeError (.strip em None); 48 valores convertem. Dois tipos diferentes pedem dois tratamentos diferentes.',
          {
            starter: "cont = {}\nfor v in field_log['kg']:\n    try:\n        float(v.strip().replace(',', '.'))\n        tipo = 'ok'\n    except Exception as e:\n        ...\n    cont[tipo] = cont.get(tipo, 0) + 1\nresultado = ...",
            errs: [[py`cont = {}
for v in field_log['kg'].drop_duplicates():
    try:
        float(v.strip().replace(',', '.'))
        tipo = 'ok'
    except Exception as e:
        tipo = type(e).__name__
    cont[tipo] = cont.get(tipo, 0) + 1
resultado = pd.DataFrame({'tipo': list(cont), 'linhas': list(cont.values())})`, 'Você percorreu os valores distintos de kg, e não as linhas do caderno: valores repetidos foram contados uma vez só. Percorra a coluna inteira.']],
          },
        ),
        code(
          'Uma tabela de preços de referência só conhece as espécies de 1 a 4: preco = {1: 42.5, 2: 88.0, 3: 215.0, 4: 18.4}. Percorra as colheitas de harvests e tente preco[sid]; no except KeyError as e, a chave que faltou está em e.args[0]. Devolva a lista (uma coluna) dos species_id sem preço, sem repetição e em ordem crescente.',
          ['valor'],
          py`preco = {1: 42.5, 2: 88.0, 3: 215.0, 4: 18.4}
faltando = set()
for sid in harvests['species_id']:
    try:
        preco[sid]
    except KeyError as e:
        faltando.add(e.args[0])
resultado = sorted(faltando)`,
          ['py.exceptions', 'py.sets', 'py.dicts'],
          [
            'O KeyError carrega consigo a chave que não foi encontrada.',
            'except KeyError as e dá acesso ao erro; e.args[0] é a chave. Um conjunto (set) elimina repetições.',
            'Acumule e.args[0] num set e termine com sorted(...) para a ordem crescente.',
          ],
          'O objeto da exceção guarda informação útil: em KeyError, a chave ausente. Registrar o que faltou é muito mais valioso do que apenas saber que algo faltou. O conjunto evita repetir a mesma espécie para cada colheita.',
          {
            starter: "preco = {1: 42.5, 2: 88.0, 3: 215.0, 4: 18.4}\nfaltando = set()\nfor sid in harvests['species_id']:\n    ...\nresultado = sorted(faltando)",
            errs: [[py`preco = {1: 42.5, 2: 88.0, 3: 215.0, 4: 18.4}
faltando = []
for sid in harvests['species_id']:
    try:
        preco[sid]
    except KeyError as e:
        faltando.append(e.args[0])
resultado = sorted(faltando)`, 'A lista repete a mesma espécie para cada colheita sem preço. O pedido é uma lista sem repetição: use um set (ou verifique antes de acrescentar).']],
          },
        ),
        pick(
          'Qual é o valor de resposta depois de executar o código abaixo?',
          ["'genérico'", "'conversão'", "'sem tratamento'", 'O código levanta ValueError'],
          0,
          ['py.exceptions', 'py.interpretation'],
          [
            'Quando há vários except, o Python usa o primeiro cujo tipo combina com a exceção levantada.',
            'ValueError é um tipo mais específico, mas Exception descreve quase qualquer erro.',
            'A ordem dos blocos importa: um except amplo antes de um específico "rouba" o erro.',
          ],
          'float("abc") levanta ValueError. Como "except Exception" vem antes, ele combina primeiro (ValueError é um tipo de Exception) e o bloco de ValueError nunca é executado. A regra é colocar os tipos específicos antes dos genéricos.',
          [[1, 'O bloco "except ValueError" nunca é alcançado: o "except Exception" que vem antes já captura o erro.'], [3, 'A exceção é capturada, então o código não termina com erro.']],
          { ctx: snippet("try:\n    float('abc')\nexcept Exception:\n    resposta = 'genérico'\nexcept ValueError:\n    resposta = 'conversão'") },
        ),
        code(
          'Escreva a função ler_peso(texto) que converte o texto para float (vírgula decimal vira ponto) e levanta ValueError("peso não positivo: X") quando o peso for menor ou igual a zero (X é o número convertido). Aplique-a às entradas ["4,5", "-2", "0", "abc", "7"] e registre, para cada entrada, o kg (None se deu erro) e o erro (str(e), ou None). Devolva entrada, kg e erro.',
          ['entrada', 'kg', 'erro'],
          py`def ler_peso(texto):
    kg = float(texto.replace(',', '.'))
    if kg <= 0:
        raise ValueError(f'peso não positivo: {kg}')
    return kg

linhas = []
for t in ['4,5', '-2', '0', 'abc', '7']:
    try:
        linhas.append({'entrada': t, 'kg': ler_peso(t), 'erro': None})
    except ValueError as e:
        linhas.append({'entrada': t, 'kg': None, 'erro': str(e)})
resultado = pd.DataFrame(linhas)`,
          ['py.exceptions', 'py.functions', 'py.validation'],
          [
            'Há dois tipos de falha: as que o Python levanta sozinho (float("abc")) e a regra de negócio, que você precisa levantar.',
            'raise ValueError("mensagem") interrompe a função com a sua mensagem. No chamador, except ValueError as e dá acesso a str(e).',
            'Dentro do laço, o try em volta de ler_peso(t) preenche kg ou erro, e o outro campo fica None.',
          ],
          'A função separa duas responsabilidades: converter e validar a regra. Quem chama decide o que fazer com o erro, e a mensagem ("peso não positivo: -2.0") diz o que deu errado e com que valor, sem precisar depurar.',
          {
            starter: "def ler_peso(texto):\n    ...\n\nlinhas = []\nfor t in ['4,5', '-2', '0', 'abc', '7']:\n    ...\nresultado = pd.DataFrame(linhas)",
            d: 'medium',
            errs: [[py`def ler_peso(texto):
    kg = float(texto.replace(',', '.'))
    if kg < 0:
        raise ValueError(f'peso não positivo: {kg}')
    return kg

linhas = []
for t in ['4,5', '-2', '0', 'abc', '7']:
    try:
        linhas.append({'entrada': t, 'kg': ler_peso(t), 'erro': None})
    except ValueError as e:
        linhas.append({'entrada': t, 'kg': None, 'erro': str(e)})
resultado = pd.DataFrame(linhas)`, 'A entrada "0" passou: a regra era peso maior que zero, então o teste deve rejeitar também o zero (kg <= 0).']],
          },
        ),
        code(
          'Para cada colheita de uma lista de pedidos, calcule o preço por kg (valor / kg) e compare com a referência da categoria. Pedidos: [("Fungo", 600.0, 5.0), ("Erva", 90.0, 0), ("Pedra", 50.0, 2.0), ("Resina", 180.0, 2.0)]; referências: {"Fungo": 100, "Erva": 30, "Resina": 80}. Status: "acima" (preço maior que a referência), "ok" (não maior), "kg zero" (ZeroDivisionError) ou "sem referência" (KeyError). Use dois except separados e devolva categoria e status.',
          ['categoria', 'status'],
          py`pedidos = [('Fungo', 600.0, 5.0), ('Erva', 90.0, 0), ('Pedra', 50.0, 2.0), ('Resina', 180.0, 2.0)]
ref = {'Fungo': 100, 'Erva': 30, 'Resina': 80}
linhas = []
for cat, valor, kg in pedidos:
    try:
        preco = valor / kg
        status = 'acima' if preco > ref[cat] else 'ok'
    except ZeroDivisionError:
        status = 'kg zero'
    except KeyError:
        status = 'sem referência'
    linhas.append({'categoria': cat, 'status': status})
resultado = pd.DataFrame(linhas)`,
          ['py.exceptions', 'py.conditionals', 'py.business-metric'],
          [
            'Há dois erros possíveis na mesma conta e cada um pede uma mensagem diferente.',
            'Escreva dois blocos except, um para cada tipo de exceção, cada um definindo o status.',
            'A divisão e a consulta ao dicionário ficam dentro do mesmo try; "acima" ou "ok" vem de uma condição simples.',
          ],
          'Com um except por tipo, cada problema recebe o tratamento certo: kg zero aponta um dado ruim, e a falta de referência aponta uma categoria nova sem cadastro. Um único except genérico misturaria os dois.',
          {
            starter: "pedidos = [('Fungo', 600.0, 5.0), ('Erva', 90.0, 0), ('Pedra', 50.0, 2.0), ('Resina', 180.0, 2.0)]\nref = {'Fungo': 100, 'Erva': 30, 'Resina': 80}\nlinhas = []\nfor cat, valor, kg in pedidos:\n    ...\nresultado = pd.DataFrame(linhas)",
            errs: [[py`pedidos = [('Fungo', 600.0, 5.0), ('Erva', 90.0, 0), ('Pedra', 50.0, 2.0), ('Resina', 180.0, 2.0)]
ref = {'Fungo': 100, 'Erva': 30, 'Resina': 80}
linhas = []
for cat, valor, kg in pedidos:
    try:
        preco = valor / kg
        status = 'acima' if preco > ref[cat] else 'ok'
    except Exception:
        status = 'erro'
    linhas.append({'categoria': cat, 'status': status})
resultado = pd.DataFrame(linhas)`, 'Um except genérico deu o mesmo status "erro" para dois problemas diferentes (kg zero e categoria sem referência). Capture cada tipo separadamente para dizer o que aconteceu.']],
          },
        ),
        pick(
          'Quero capturar, num único except, tanto uma consulta a dicionário com chave ausente (KeyError) quanto uma lista com índice inválido (IndexError), mas nenhum outro tipo de erro. Qual opção usar?',
          ['except LookupError', 'except Exception', 'except ValueError', 'except:'],
          0,
          ['py.exceptions', 'py.dicts', 'py.lists'],
          [
            'Algumas exceções têm um "pai" comum que agrupa tipos parecidos.',
            'KeyError e IndexError são variações de falha em consulta (lookup).',
            'Quanto mais amplo o except, mais erros alheios ele engole: escolha o mais estreito que cobre os dois.',
          ],
          'LookupError é a classe-mãe de KeyError e IndexError, então cobre os dois sem engolir outros problemas (como TypeError ou NameError). Exception e o except vazio pegariam quase tudo; ValueError não tem relação com consultas.',
          [[1, 'Exception captura quase tudo, inclusive erros de digitação do seu código. LookupError cobre só os dois casos pedidos.'], [3, 'O except vazio é o mais perigoso: pega qualquer coisa, até erros que você não previu.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M3: validar entradas
    // -----------------------------------------------------------------------
    {
      title: 'Validando a Entrada',
      briefing: 'Em vez de esperar o dado ruim estragar uma conta, valide antes: raise levanta um erro com uma mensagem clara, assert interrompe quando uma condição esperada é falsa e classes de erro próprias (class MeuErro(ValueError)) deixam o chamador tratar cada caso separadamente. Mensagens úteis dizem qual regra foi violada e com qual valor.',
      difficulty: 'medium',
      exercises: [
        code(
          'Os registros abaixo chegam do campo (zona, kg como texto). Escreva valida(r), que levanta ValueError com uma mensagem específica: "zona desconhecida: X" quando a zona não está nas 4 zonas oficiais, "kg não numérico" quando o kg não vira número e "kg fora da faixa: X" quando o kg convertido não está entre 0 (exclusivo) e 50 (inclusive). Aplique a todos e devolva id e motivo apenas dos registros inválidos.',
          ['id', 'motivo'],
          py`ZONAS = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
registros = [
    {'id': 1, 'zona': 'Bosque Norte', 'kg': '4,5'},
    {'id': 2, 'zona': 'Mata Seca', 'kg': '3'},
    {'id': 3, 'zona': 'Vale Sombrio', 'kg': '-2'},
    {'id': 4, 'zona': 'Vale Sombrio', 'kg': 'abc'},
    {'id': 5, 'zona': 'Pântano Antigo', 'kg': '80'},
    {'id': 6, 'zona': 'Bosque Norte', 'kg': '50'},
]

def valida(r):
    if r['zona'] not in ZONAS:
        raise ValueError(f"zona desconhecida: {r['zona']}")
    try:
        kg = float(r['kg'].replace(',', '.'))
    except ValueError:
        raise ValueError('kg não numérico') from None
    if not 0 < kg <= 50:
        raise ValueError(f'kg fora da faixa: {kg}')

invalidos = []
for r in registros:
    try:
        valida(r)
    except ValueError as e:
        invalidos.append({'id': r['id'], 'motivo': str(e)})
resultado = pd.DataFrame(invalidos)`,
          ['py.exceptions', 'py.validation', 'py.functions'],
          [
            'Cada regra violada precisa de uma mensagem diferente, e a função valida só verifica: não devolve nada quando está tudo certo.',
            'raise ValueError(f"...") levanta o erro com a sua mensagem. Para o kg não numérico, capture o ValueError do float e levante o seu.',
            'Fora da função, percorra os registros com try/except ValueError as e e guarde id e str(e) só dos que falham.',
          ],
          'Uma função de validação que levanta exceções separa "verificar" de "decidir o que fazer": o laço de fora coleta todos os motivos de uma vez. "from None" esconde a mensagem técnica do float e deixa só a mensagem do domínio.',
          {
            starter: "ZONAS = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']\nregistros = [\n    {'id': 1, 'zona': 'Bosque Norte', 'kg': '4,5'},\n    {'id': 2, 'zona': 'Mata Seca', 'kg': '3'},\n    {'id': 3, 'zona': 'Vale Sombrio', 'kg': '-2'},\n    {'id': 4, 'zona': 'Vale Sombrio', 'kg': 'abc'},\n    {'id': 5, 'zona': 'Pântano Antigo', 'kg': '80'},\n    {'id': 6, 'zona': 'Bosque Norte', 'kg': '50'},\n]\n\ndef valida(r):\n    ...\n\ninvalidos = []\nfor r in registros:\n    ...\nresultado = pd.DataFrame(invalidos)",
            d: 'medium',
            errs: [[py`ZONAS = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
registros = [
    {'id': 1, 'zona': 'Bosque Norte', 'kg': '4,5'},
    {'id': 2, 'zona': 'Mata Seca', 'kg': '3'},
    {'id': 3, 'zona': 'Vale Sombrio', 'kg': '-2'},
    {'id': 4, 'zona': 'Vale Sombrio', 'kg': 'abc'},
    {'id': 5, 'zona': 'Pântano Antigo', 'kg': '80'},
    {'id': 6, 'zona': 'Bosque Norte', 'kg': '50'},
]

def valida(r):
    if r['zona'] not in ZONAS:
        raise ValueError(f"zona desconhecida: {r['zona']}")
    try:
        kg = float(r['kg'].replace(',', '.'))
    except ValueError:
        raise ValueError('kg não numérico') from None
    if not 0 < kg < 50:
        raise ValueError(f'kg fora da faixa: {kg}')

invalidos = []
for r in registros:
    try:
        valida(r)
    except ValueError as e:
        invalidos.append({'id': r['id'], 'motivo': str(e)})
resultado = pd.DataFrame(invalidos)`, 'O limite superior é inclusivo (até 50, inclusive), mas o teste usou < 50. O registro 6 (exatamente 50 kg) foi reprovado indevidamente: o limite superior é inclusivo.']],
          },
        ),
        code(
          'Antes da análise, o lote de harvests precisa passar por checagens. Escreva checar(nome, condicao), que usa assert condicao, nome dentro de um try e devolve a mensagem (str(e)) quando o AssertionError acontece, ou None se passar. Rode: "valor positivo" (todo value > 0), "kg até 15" (todo kg <= 15), "ids únicos" (harvest_id sem repetição) e "espécie no catálogo" (todo species_id existe em species). Devolva, em uma coluna, os nomes das checagens que falharam.',
          ['valor'],
          py`def checar(nome, condicao):
    try:
        assert condicao, nome
        return None
    except AssertionError as e:
        return str(e)

testes = [
    checar('valor positivo', (harvests['value'] > 0).all()),
    checar('kg até 15', (harvests['kg'] <= 15).all()),
    checar('ids únicos', harvests['harvest_id'].is_unique),
    checar('espécie no catálogo', harvests['species_id'].isin(species['species_id']).all()),
]
resultado = [t for t in testes if t]`,
          ['py.exceptions', 'py.validation', 'py.comprehension'],
          [
            'A frase que acompanha o assert vira o texto da exceção quando a verificação não passa, e nada acontece quando passa.',
            'Fora do assert, um bloco except específico pega a falha, e a exceção guarda o texto que você escreveu depois da vírgula.',
            'Cada condição é uma Series booleana resumida com .all(); a lista final filtra os resultados que não são None.',
          ],
          'Uma checagem que falha não precisa derrubar o programa inteiro: ao capturar o AssertionError, o código junta todas as falhas num relatório. Aqui só a "espécie no catálogo" falha: três colheitas têm a espécie 13, que não está em species.',
          {
            starter: "def checar(nome, condicao):\n    ...\n\ntestes = [\n    checar('valor positivo', (harvests['value'] > 0).all()),\n    ...\n]\nresultado = [t for t in testes if t]",
            errs: [[py`def checar(nome, condicao):
    try:
        assert condicao, nome
        return None
    except AssertionError as e:
        return str(e)

testes = [
    checar('valor positivo', (harvests['value'] > 0).all()),
    checar('kg até 15', (harvests['kg'] < 14).all()),
    checar('ids únicos', harvests['harvest_id'].is_unique),
    checar('espécie no catálogo', harvests['species_id'].isin(species['species_id']).all()),
]
resultado = [t for t in testes if t]`, 'O limite de kg foi apertado para menos de 14, e a checagem "kg até 15" falhou à toa. Reproduza exatamente a regra do enunciado (kg <= 15).']],
          },
        ),
        code(
          'Percorra field_log sem as duplicatas exatas e converta o kg de cada registro com float(v.strip().replace(",", ".")). Há dois defeitos diferentes: o valor ausente (None) e o texto que não é número (como "n/d"). Use dois except, um para cada tipo de exceção que o seu código realmente produz, com os motivos "ausente" e "texto". Devolva log_id, kg (número ou None) e motivo (None quando converteu) de todos os registros.',
          ['log_id', 'kg', 'motivo'],
          py`fl = field_log.drop_duplicates()
linhas = []
for log_id, v in zip(fl['log_id'], fl['kg']):
    try:
        kg = float(v.strip().replace(',', '.'))
        motivo = None
    except AttributeError:
        kg, motivo = None, 'ausente'
    except ValueError:
        kg, motivo = None, 'texto'
    linhas.append({'log_id': log_id, 'kg': kg, 'motivo': motivo})
resultado = pd.DataFrame(linhas)`,
          ['py.exceptions', 'py.validation', 'py.text-clean'],
          [
            'Teste os dois defeitos à mão: que erro aparece ao chamar .strip() em None, e qual ao fazer float("n/d")?',
            'Um erro vem de chamar método em None (AttributeError); o outro, de float() recusando letras (ValueError). Cada tipo ganha seu bloco.',
            'Dois except: AttributeError define motivo "ausente" e ValueError define "texto"; no sucesso, motivo é None.',
          ],
          'O tipo da exceção depende do que o código faz: v.strip() em None levanta AttributeError, enquanto float(None) levantaria TypeError. Ler a mensagem do erro e testar com os dados reais é como se descobre o tipo certo.',
          {
            d: 'medium',
            errs: [[py`fl = field_log.drop_duplicates()
linhas = []
for log_id, v in zip(fl['log_id'], fl['kg']):
    try:
        kg = float(v.strip().replace(',', '.'))
        motivo = None
    except (AttributeError, ValueError):
        kg, motivo = None, 'texto'
    linhas.append({'log_id': log_id, 'kg': kg, 'motivo': motivo})
resultado = pd.DataFrame(linhas)`, 'Os valores ausentes (None) foram classificados como "texto". Separe os dois tipos de erro em dois except para dar o motivo certo a cada um.']],
          },
        ),
        pick(
          'Uma função de leitura de peso encontra um texto que não é número. Em qual situação é melhor LEVANTAR uma exceção (raise) em vez de devolver None?',
          [
            'Quando quem chama não pode continuar sem o peso e precisa decidir o que fazer com a falha',
            'Sempre; devolver None nunca é adequado',
            'Quando o peso for zero',
            'Quando a função é chamada dentro de um laço',
          ],
          0,
          ['py.exceptions', 'py.functions', 'py.validation'],
          [
            'Pense em quem usa o resultado: o que acontece com um None que passa sem ser notado?',
            'Um None silencioso pode seguir adiante e virar uma média errada lá na frente.',
            'Levantar uma exceção força o chamador a tratar a falha; devolver None é uma escolha explícita para quando "sem valor" é um resultado normal.',
          ],
          'Não há regra absoluta. Se a ausência de valor é um resultado esperado (um campo opcional), None comunica isso bem. Se a falha impede o trabalho, uma exceção com mensagem clara evita que o erro se propague sem ser percebido.',
          [[1, '"Sempre" e "nunca" raramente valem: quando a ausência é normal (um campo opcional), devolver None é uma boa escolha.'], [3, 'O laço não muda a escolha: o que importa é se quem chama pode continuar sem o valor.']],
        ),
        code(
          'Defina a classe PesoInvalido(ValueError) (uma exceção própria) e a função peso(t), que converte o texto (vírgula decimal) e levanta PesoInvalido("peso <= 0") se o resultado for menor ou igual a zero. Aplique a ["4,5", "0", "x", "12"] com dois except na ordem certa: PesoInvalido gera o status "peso inválido" e ValueError gera "não numérico". Devolva entrada e status ("ok" quando converte).',
          ['entrada', 'status'],
          py`class PesoInvalido(ValueError):
    pass

def peso(t):
    kg = float(t.replace(',', '.'))
    if kg <= 0:
        raise PesoInvalido('peso <= 0')
    return kg

linhas = []
for t in ['4,5', '0', 'x', '12']:
    try:
        peso(t)
        status = 'ok'
    except PesoInvalido:
        status = 'peso inválido'
    except ValueError:
        status = 'não numérico'
    linhas.append({'entrada': t, 'status': status})
resultado = pd.DataFrame(linhas)`,
          ['py.exceptions', 'py.functions', 'py.validation'],
          [
            'Uma exceção própria é uma classe que herda de uma exceção existente.',
            'PesoInvalido é um tipo de ValueError, então o except ValueError também a captura: a ordem dos blocos decide quem responde.',
            'Coloque except PesoInvalido antes de except ValueError; o texto "x" vai para o segundo.',
          ],
          'Herdar de ValueError permite capturar PesoInvalido de forma específica (regra de negócio) ou genérica (qualquer valor inválido). Se except ValueError viesse primeiro, ele pegaria também o PesoInvalido e o status "peso inválido" nunca apareceria.',
          {
            starter: "class PesoInvalido(ValueError):\n    pass\n\ndef peso(t):\n    ...\n\nlinhas = []\nfor t in ['4,5', '0', 'x', '12']:\n    ...\nresultado = pd.DataFrame(linhas)",
            d: 'hard',
            errs: [[py`class PesoInvalido(ValueError):
    pass

def peso(t):
    kg = float(t.replace(',', '.'))
    if kg <= 0:
        raise PesoInvalido('peso <= 0')
    return kg

linhas = []
for t in ['4,5', '0', 'x', '12']:
    try:
        peso(t)
        status = 'ok'
    except ValueError:
        status = 'não numérico'
    except PesoInvalido:
        status = 'peso inválido'
    linhas.append({'entrada': t, 'status': status})
resultado = pd.DataFrame(linhas)`, 'Com except ValueError primeiro, o PesoInvalido (que é um ValueError) foi capturado ali e a entrada "0" ficou "não numérico". Coloque o tipo específico antes do genérico.']],
          },
        ),
        pick(
          'Um assert é adequado para qual finalidade numa análise de dados?',
          [
            'Conferir uma condição que deve ser verdadeira no seu código (por exemplo, que o merge não duplicou linhas), parando cedo se não for',
            'Tratar entradas inválidas digitadas por usuários finais em produção',
            'Substituir todos os try/except do programa',
            'Corrigir automaticamente dados inconsistentes',
          ],
          0,
          ['py.validation', 'py.exceptions'],
          [
            'Um assert expressa uma crença do programador sobre o estado do programa.',
            'Python pode desativar os asserts (com a opção -O), então eles não devem ser a única defesa contra dados ruins vindos de fora.',
            'Pense em "isto não pode acontecer; se acontecer, o código está errado".',
          ],
          'asserts são ótimos como checagens de sanidade durante a análise (o total fecha? o merge manteve as linhas?). Para dados de fora que podem ser inválidos legitimamente, use validações explícitas com raise ou tratamento com try/except.',
          [[1, 'Asserts podem ser desativados e não substituem a validação de dados externos, que deve usar raise ou if.'], [3, 'Um assert só detecta e interrompe. Ele não corrige nada.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M4: else, finally, tentar de novo
    // -----------------------------------------------------------------------
    {
      title: 'Depois do Susto',
      briefing: 'O bloco else roda só quando o try não levantou nada; o finally roda sempre, ocorrendo erro ou não, e serve para arrumar a casa. Combinados com um laço, permitem tentar de novo, processar um lote inteiro sem parar na primeira falha e ainda registrar o que aconteceu.',
      difficulty: 'medium',
      exercises: [
        code(
          'Escreva processar(item), que registra "início X" na lista log, calcula 10 / item, e: em caso de ZeroDivisionError registra "erro X" e devolve None; em qualquer caso registra "fim X" no finally. Chame para [5, 0, 2] e devolva o log (uma coluna, na ordem em que as mensagens foram registradas).',
          ['valor'],
          py`log = []

def processar(item):
    try:
        log.append(f'início {item}')
        return 10 / item
    except ZeroDivisionError:
        log.append(f'erro {item}')
        return None
    finally:
        log.append(f'fim {item}')

for i in [5, 0, 2]:
    processar(i)
resultado = log`,
          ['py.exceptions', 'py.functions', 'py.lists'],
          [
            'Uma das mensagens deve aparecer sempre, e outra só quando algo dá errado.',
            'O finally executa mesmo quando o try faz return. É o lugar de registrar o "fim".',
            'Estruture com try (início e a conta), except ZeroDivisionError (erro) e finally (fim).',
          ],
          'O finally roda depois do return do try e depois do except: para o item 0, a ordem é início, erro, fim. Esse bloco é ideal para fechar arquivos, soltar conexões ou registrar o fim de uma etapa.',
          {
            starter: "log = []\n\ndef processar(item):\n    ...\n\nfor i in [5, 0, 2]:\n    processar(i)\nresultado = log",
            errs: [[py`log = []

def processar(item):
    try:
        log.append(f'início {item}')
        return 10 / item
    except ZeroDivisionError:
        log.append(f'erro {item}')
        log.append(f'fim {item}')
        return None

for i in [5, 0, 2]:
    processar(i)
resultado = log`, 'O "fim" só foi registrado no caminho do erro: os itens 5 e 2 não têm a mensagem final. Coloque o registro no finally para valer sempre.']],
          },
        ),
        pick(
          'O que a chamada f() devolve?',
          ['"finally"', '"try"', 'None', 'Levanta ZeroDivisionError'],
          0,
          ['py.exceptions', 'py.functions', 'py.interpretation'],
          [
            'Siga a ordem: o return do try prepara um valor, mas o finally ainda precisa rodar.',
            'O finally tem um return próprio. O que acontece quando há return nos dois blocos?',
            'O return do finally substitui o do try (e até engole exceções): por isso evite return dentro de finally.',
          ],
          'O Python executa o finally antes de devolver o valor do try, e o return do finally prevalece. Por isso, return dentro de finally é considerado má prática: ele pode esconder o resultado (e erros) do restante do código.',
          [[1, 'O return do try fica "pendente" até o finally rodar, e o return do finally o substitui.']],
          { ctx: snippet("def f():\n    try:\n        return 'try'\n    finally:\n        return 'finally'") },
        ),
        code(
          'A função buscar(tentativa) simula um serviço instável: levanta ConnectionError("fora do ar") nas tentativas 1 e 2 e devolve "ok" a partir da 3ª. Escreva um laço que tenta de 1 a 5 e para (break) na primeira tentativa bem sucedida. Devolva uma linha com tentativas (quantas foram feitas) e status ("ok" ou "falhou" se acabaram as 5).',
          ['tentativas', 'status'],
          py`def buscar(tentativa):
    if tentativa < 3:
        raise ConnectionError('fora do ar')
    return 'ok'

status = 'falhou'
feitas = 0
for tentativa in range(1, 6):
    feitas += 1
    try:
        buscar(tentativa)
    except ConnectionError:
        continue
    else:
        status = 'ok'
        break
resultado = pd.DataFrame({'tentativas': [feitas], 'status': [status]})`,
          ['py.exceptions', 'py.loops', 'py.functions'],
          [
            'A ideia é repetir até funcionar, mas com um número máximo de tentativas.',
            'O bloco else do try só roda quando nada foi levantado: é o lugar certo para marcar o sucesso e dar o break.',
            'No except ConnectionError, continue passa para a próxima volta; no else, defina status = "ok" e interrompa.',
          ],
          'Tentar de novo é um padrão comum com serviços externos. O else deixa claro o caminho feliz sem misturá-lo com o código protegido pelo try. Sem o break, o laço continuaria chamando o serviço à toa.',
          {
            starter: "def buscar(tentativa):\n    if tentativa < 3:\n        raise ConnectionError('fora do ar')\n    return 'ok'\n\nstatus = 'falhou'\nfeitas = 0\nfor tentativa in range(1, 6):\n    ...\nresultado = pd.DataFrame({'tentativas': [feitas], 'status': [status]})",
            errs: [[py`def buscar(tentativa):
    if tentativa < 3:
        raise ConnectionError('fora do ar')
    return 'ok'

status = 'falhou'
feitas = 0
for tentativa in range(1, 6):
    feitas += 1
    try:
        buscar(tentativa)
        status = 'ok'
    except ConnectionError:
        continue
resultado = pd.DataFrame({'tentativas': [feitas], 'status': [status]})`, 'Faltou o break depois do sucesso: o laço continuou até a 5ª tentativa e contou 5 tentativas. Pare na primeira que funciona.']],
          },
        ),
        code(
          'O caderno de campo (field_log, sem as linhas duplicadas) tem pesos que não viram número. Percorra as linhas na ordem e encontre a primeira cujo kg quebra a conversão float(v.replace(",", ".")). Capture ValueError e AttributeError, guarde o log_id e o kg bruto e pare (break). Devolva log_id e kg.',
          ['log_id', 'kg'],
          py`fl = field_log.drop_duplicates()
achado = None
for log_id, v in zip(fl['log_id'], fl['kg']):
    try:
        float(v.replace(',', '.'))
    except (ValueError, AttributeError):
        achado = {'log_id': log_id, 'kg': v}
        break
resultado = pd.DataFrame([achado])`,
          ['py.exceptions', 'py.loops', 'py.validation'],
          [
            'Você quer localizar o primeiro erro, e não corrigir todos.',
            'Dentro do except, guarde a informação do registro e use break para parar de procurar.',
            'Os erros possíveis são ValueError (texto não numérico) e AttributeError (valor ausente): capture os dois numa tupla.',
          ],
          'Parar no primeiro erro é útil para depurar: o log_id aponta a linha exata do problema. O mesmo padrão, sem o break, serve para listar todos os problemas.',
          {
            errs: [[py`fl = field_log.drop_duplicates()
achado = None
for log_id, v in zip(fl['log_id'], fl['kg']):
    try:
        float(v.replace(',', '.'))
    except (ValueError, AttributeError):
        achado = {'log_id': log_id, 'kg': v}
resultado = pd.DataFrame([achado])`, 'Sem o break o laço seguiu até o fim e guardou o ÚLTIMO registro problemático. O pedido é o primeiro.']],
          },
        ),
        code(
          'Chegaram cinco linhas de JSON de postos diferentes (lista linhas). Algumas estão malformadas. Use json.loads dentro de um try (a exceção é json.JSONDecodeError, um tipo de ValueError) e, no else, acumule o kg por zona. Devolva zona e kg_total das linhas válidas.',
          ['zona', 'kg_total'],
          py`import json
linhas = [
    '{"zona": "Bosque Norte", "kg": 4.5}',
    '{"zona": "Vale Sombrio", "kg": }',
    '{"zona": "Vale Sombrio", "kg": 7.2}',
    'sem json',
    '{"zona": "Bosque Norte", "kg": 3.5}',
]
totais = {}
for texto in linhas:
    try:
        r = json.loads(texto)
    except json.JSONDecodeError:
        continue
    else:
        totais[r['zona']] = totais.get(r['zona'], 0) + r['kg']
resultado = pd.DataFrame({'zona': list(totais), 'kg_total': list(totais.values())})`,
          ['py.exceptions', 'py.io', 'py.dicts'],
          [
            'json.loads levanta uma exceção quando o texto não é um JSON válido.',
            'Capture json.JSONDecodeError; o else só roda para as linhas que foram lidas com sucesso.',
            'No else, some r["kg"] em um dicionário de totais indexado por r["zona"].',
          ],
          'Tratar a falha por linha permite aproveitar o que é válido em vez de perder o lote inteiro. Nesse exemplo, duas das cinco linhas são descartadas (uma boa prática seria contá-las e registrar quais foram).',
          {
            starter: "import json\nlinhas = [\n    '{\"zona\": \"Bosque Norte\", \"kg\": 4.5}',\n    '{\"zona\": \"Vale Sombrio\", \"kg\": }',\n    '{\"zona\": \"Vale Sombrio\", \"kg\": 7.2}',\n    'sem json',\n    '{\"zona\": \"Bosque Norte\", \"kg\": 3.5}',\n]\ntotais = {}\nfor texto in linhas:\n    ...\nresultado = ...",
            errs: [[py`import json
linhas = [
    '{"zona": "Bosque Norte", "kg": 4.5}',
    '{"zona": "Vale Sombrio", "kg": }',
    '{"zona": "Vale Sombrio", "kg": 7.2}',
    'sem json',
    '{"zona": "Bosque Norte", "kg": 3.5}',
]
totais = {}
for texto in linhas:
    try:
        r = json.loads(texto)
    except json.JSONDecodeError:
        continue
    totais[r['zona']] = totais.get(r['zona'], 0) + 1
resultado = pd.DataFrame({'zona': list(totais), 'kg_total': list(totais.values())})`, 'Você contou linhas válidas (somou 1) em vez de somar o kg. Some r["kg"] ao total da zona.']],
          },
        ),
        pick(
          'Um lote tem 10.000 registros e alguns poucos vêm com defeito. Onde colocar o try/except para aproveitar o máximo do lote?',
          [
            'Em volta do processamento de cada registro, dentro do laço',
            'Em volta do laço inteiro, para tratar tudo de uma vez',
            'Só no início do programa',
            'Não usar try; é melhor o programa parar na primeira falha',
          ],
          0,
          ['py.exceptions', 'py.loops', 'py.validation'],
          [
            'O que acontece com os registros que ainda não foram processados quando uma exceção interrompe o laço?',
            'Se o try envolve o laço, a primeira falha abandona o resto do lote.',
            'Dentro do laço, cada registro é isolado: a falha de um não impede os outros.',
          ],
          'Com o try dentro do laço, a exceção termina apenas a volta atual, e o resto do lote segue. Em volta do laço, uma única falha jogaria fora todo o restante. A última opção só faz sentido quando qualquer defeito invalida o lote inteiro, o que não é o caso aqui.',
          [[1, 'Se o try envolve o laço inteiro, a primeira falha interrompe o processamento e os registros seguintes nem são tentados.'], [3, 'Parar na primeira falha só é adequado quando um defeito invalida todo o lote; aqui poucos registros ruins não deveriam impedir o resto.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M5: armadilhas
    // -----------------------------------------------------------------------
    {
      title: 'Armadilhas do Tratamento',
      briefing: 'Tratar erros também pode causar erros: o except que devolve zero e distorce a média, o numpy que divide por zero sem reclamar, o tipo errado de exceção, o nome da variável que some depois do bloco. Aqui você enxerga o que o código realmente faz.',
      difficulty: 'hard',
      exercises: [
        code(
          'O colega tentou capturar a divisão por zero com numpy: lê os números da tabela de contagem direto com cont.loc[...] (inteiros do numpy) e esperava ZeroDivisionError, mas o status saiu "ok" para todos. Corrija para que clientes sem cancelamentos recebam "sem cancelamento" e devolva client e status. A tabela cont já está montada no código inicial.',
          ['client', 'status'],
          py`${CONTAGEM_PEDIDOS}
linhas = []
for cliente in cont.index:
    try:
        razao = int(cont.loc[cliente, 'entregue']) / int(cont.loc[cliente, 'cancelado'])
        status = 'ok'
    except ZeroDivisionError:
        status = 'sem cancelamento'
    linhas.append({'client': cliente, 'status': status})
resultado = pd.DataFrame(linhas)`,
          ['py.exceptions', 'py.vectorize', 'py.debug'],
          [
            'Rode a divisão mentalmente com o tipo do numpy: ele avisa com exceção ou devolve outro valor?',
            'Divisão por zero entre inteiros do numpy não levanta ZeroDivisionError: devolve inf (e só emite um aviso). Já a divisão de ints do Python levanta.',
            'Converta os dois operandos com int() antes da divisão para voltar ao comportamento do Python.',
          ],
          'numpy e Python tratam a divisão por zero de formas diferentes. Com numpy, o resultado é inf ou nan, sem exceção, e o except nunca é acionado. Com int() (ou float()) a conta volta a ser do Python, que levanta ZeroDivisionError.',
          {
            starter: `${CONTAGEM_PEDIDOS}\nlinhas = []\nfor cliente in cont.index:\n    try:\n        razao = cont.loc[cliente, 'entregue'] / cont.loc[cliente, 'cancelado']\n        status = 'ok'\n    except ZeroDivisionError:\n        status = 'sem cancelamento'\n    linhas.append({'client': cliente, 'status': status})\nresultado = pd.DataFrame(linhas)`,
            errs: [[py`${CONTAGEM_PEDIDOS}
linhas = []
for cliente in cont.index:
    try:
        razao = cont.loc[cliente, 'entregue'] / cont.loc[cliente, 'cancelado']
        status = 'ok'
    except ZeroDivisionError:
        status = 'sem cancelamento'
    linhas.append({'client': cliente, 'status': status})
resultado = pd.DataFrame(linhas)`, 'Esse é o código do colega: com inteiros do numpy a divisão por zero devolve inf e não levanta exceção, então o except nunca roda e todos ficam "ok". Converta com int().']],
          },
        ),
        code(
          'Uma função do colega devolve 0 quando a conversão do kg falha. O peso médio do caderno (field_log sem duplicatas exatas) saiu baixo demais. Escreva a versão correta: converta o kg devolvendo None nas falhas (ValueError ou AttributeError) e calcule a média apenas dos pesos válidos. Devolva uma linha com media_kg (2 casas) e validos (quantidade de pesos válidos).',
          ['media_kg', 'validos'],
          py`fl = field_log.drop_duplicates()

def para_kg(v):
    try:
        return float(v.strip().replace(',', '.'))
    except (ValueError, AttributeError):
        return None

pesos = [para_kg(v) for v in fl['kg']]
validos = [p for p in pesos if p is not None]
resultado = pd.DataFrame({'media_kg': [round(sum(validos) / len(validos), 2)], 'validos': [len(validos)]})`,
          ['py.exceptions', 'py.nulls', 'py.business-metric'],
          [
            'Um zero inventado entra na conta como se fosse um peso real: o que isso faz com uma média?',
            'Para uma falha, devolva None; antes de calcular a média, deixe só os valores que não são None.',
            'Divida a soma dos válidos pela quantidade de válidos (e não pelo total de linhas).',
          ],
          'Substituir o erro por 0 troca "não sei" por "pesou nada", e a média cai (6,94 em vez de 7,75). None preserva a ideia de ausência e permite excluí-la explicitamente do cálculo.',
          {
            starter: "fl = field_log.drop_duplicates()\n\ndef para_kg(v):\n    try:\n        return float(v.strip().replace(',', '.'))\n    except (ValueError, AttributeError):\n        return 0\n\npesos = [para_kg(v) for v in fl['kg']]\nresultado = ...",
            errs: [[py`fl = field_log.drop_duplicates()

def para_kg(v):
    try:
        return float(v.strip().replace(',', '.'))
    except (ValueError, AttributeError):
        return 0

pesos = [para_kg(v) for v in fl['kg']]
resultado = pd.DataFrame({'media_kg': [round(sum(pesos) / len(pesos), 2)], 'validos': [len(pesos)]})`, 'Os pesos que falharam viraram 0 e entraram na média: ela caiu e a contagem de "válidos" ficou com todas as linhas. Descarte as falhas em vez de zerá-las.']],
          },
        ),
        pick(
          'Depois do bloco abaixo, a linha print(e) levanta NameError. Por quê?',
          [
            'A variável do "as e" é apagada ao final do bloco except',
            'Porque a exceção foi um KeyError',
            'Porque print não pode mostrar exceções',
            'Porque faltou um bloco finally',
          ],
          0,
          ['py.exceptions', 'py.debug'],
          [
            'Observe onde a variável e existe: dentro do except, depois dele?',
            'O Python apaga o nome vinculado por "as e" quando o bloco except termina, para evitar referências circulares.',
            'Se precisar da mensagem depois, copie-a para outra variável dentro do bloco.',
          ],
          'O nome depois de "as" só existe dentro do bloco except. Para usar a mensagem depois, guarde-a numa variável que sobreviva (msg = str(e)). O tipo da exceção, o finally e o print não têm nada a ver com isso.',
          [[1, 'O tipo da exceção não importa: o nome "e" some ao final de qualquer bloco except.']],
          { ctx: snippet("try:\n    {}['x']\nexcept KeyError as e:\n    pass\nprint(e)") },
        ),
        code(
          'A lista codigos mistura textos, números e None: ["007", 12, None, "105"]. Calcule len(c) de cada um dentro de um try. O Python levanta TypeError quando o objeto não tem tamanho (int e None). Capture-o e use None como tamanho. Devolva um DataFrame com item (texto de cada entrada, str(c)) e tamanho.',
          ['item', 'tamanho'],
          py`codigos = ['007', 12, None, '105']
linhas = []
for c in codigos:
    try:
        tamanho = len(c)
    except TypeError:
        tamanho = None
    linhas.append({'item': str(c), 'tamanho': tamanho})
resultado = pd.DataFrame(linhas)`,
          ['py.exceptions', 'py.types', 'py.validation'],
          [
            'Nem todo objeto tem len(): números e None não são sequências.',
            'A exceção para operação em tipo inadequado é TypeError, e não ValueError.',
            'try: tamanho = len(c); except TypeError: tamanho = None.',
          ],
          'ValueError é para o valor errado de um tipo certo (float("x")); TypeError é para o tipo errado (len(12)). Escolher a exceção errada deixa o erro passar: o except ValueError não teria capturado nenhum dos dois casos.',
          {
            starter: "codigos = ['007', 12, None, '105']\nlinhas = []\nfor c in codigos:\n    ...\nresultado = pd.DataFrame(linhas)",
            errs: [[py`codigos = ['007', 12, None, '105']
linhas = []
for c in codigos:
    tamanho = len(str(c))
    linhas.append({'item': str(c), 'tamanho': tamanho})
resultado = pd.DataFrame(linhas)`, 'Converter tudo para texto antes de medir esconde o problema e inventa tamanhos: 12 ficou com tamanho 2 e None com 4 ("None"). Os dados sem tamanho devem ficar None.']],
          },
        ),
        code(
          'Execute a operação float(t.replace(",", ".")) / d sobre as entradas [("4,5", 2), ("x", 1), ("7", 0), (None, 3), ("6", 3), ("9", "a")] e conte o resultado por tipo: "sucesso" ou o nome do tipo da exceção (type(e).__name__). Devolva tipo e ocorrencias, ordenado por tipo.',
          ['tipo', 'ocorrencias'],
          py`entradas = [('4,5', 2), ('x', 1), ('7', 0), (None, 3), ('6', 3), ('9', 'a')]
cont = {}
for t, d in entradas:
    try:
        float(t.replace(',', '.')) / d
        tipo = 'sucesso'
    except Exception as e:
        tipo = type(e).__name__
    cont[tipo] = cont.get(tipo, 0) + 1
resultado = pd.DataFrame({'tipo': list(cont), 'ocorrencias': list(cont.values())}).sort_values('tipo')`,
          ['py.exceptions', 'py.dicts', 'py.interpretation'],
          [
            'Quatro entradas falham, cada uma por um motivo diferente: pense em qual operação falha em cada uma.',
            'except Exception as e permite classificar sem decidir antes o tipo; type(e).__name__ dá o nome.',
            'Monte o DataFrame com os nomes e as contagens e use sort_values("tipo") para a ordem alfabética.',
          ],
          'Cada entrada falha de um jeito: "x" (ValueError), 7/0 (ZeroDivisionError), None (AttributeError no replace) e "9"/"a" (TypeError na divisão). Contar por tipo é uma forma de descobrir quais problemas o lote realmente tem antes de decidir como tratá-los.',
          {
            ordered: true,
            errs: [[py`entradas = [('4,5', 2), ('x', 1), ('7', 0), (None, 3), ('6', 3), ('9', 'a')]
cont = {}
for t, d in entradas:
    try:
        float(t.replace(',', '.')) / d
        tipo = 'sucesso'
    except ValueError:
        tipo = 'ValueError'
    except Exception:
        tipo = 'erro'
    cont[tipo] = cont.get(tipo, 0) + 1
resultado = pd.DataFrame({'tipo': list(cont), 'ocorrencias': list(cont.values())}).sort_values('tipo')`, 'Os três erros que não são ValueError ficaram todos no rótulo "erro". Use type(e).__name__ para separar ZeroDivisionError, AttributeError e TypeError.']],
          },
        ),
        num(
          'Quantas vezes a mensagem "erro" é registrada na lista log pelo código abaixo?',
          [2],
          ['py.exceptions', 'py.interpretation', 'py.loops'],
          [
            'Para cada valor da lista, decida se a divisão 12 / v funciona ou falha.',
            'Divisão por zero levanta ZeroDivisionError; dividir por um texto levanta TypeError.',
            'Confira qual exceção o except captura e se algum valor da lista poderia levantar um tipo diferente.',
          ],
          'Os valores [4, 0, 3, 0, 6] levantam ZeroDivisionError nas duas posições com 0, e cada uma registra "erro": são 2 mensagens. Não há texto na lista, então o TypeError não ocorre.',
          [[1, 'Há dois zeros na lista, e cada um levanta ZeroDivisionError e registra "erro".'], [3, 'Só os dois zeros falham. 4, 3 e 6 dividem normalmente.']],
          { ctx: snippet("log = []\nfor v in [4, 0, 3, 0, 6]:\n    try:\n        12 / v\n    except ZeroDivisionError:\n        log.append('erro')") },
        ),
      ],
    },
  ],
  exam: [
    q('Qual exceção float("n/d") levanta?', ['ValueError', 'TypeError', 'KeyError', 'AttributeError'], 0, 'ValueError', 'O tipo (str) é aceito por float, mas o valor não tem formato de número: ValueError. TypeError seria para um tipo inadequado, como float(None).'),
    q('Quando o código dentro do try levanta uma exceção, o que acontece com as linhas seguintes do mesmo bloco try?', ['Não são executadas; o fluxo vai para o except correspondente', 'São executadas normalmente', 'São executadas depois do except', 'O Python as repete até funcionar'], 0, 'fluxo do try', 'A exceção interrompe o bloco no ponto em que ocorre. O resto do try é ignorado e o Python procura um except que combine.'),
    q('Para que serve o bloco finally?', ['Rodar um código sempre, haja ou não exceção', 'Rodar só se houve exceção', 'Rodar só se NÃO houve exceção', 'Repetir o try'], 0, 'finally', 'O finally roda em todos os casos, ideal para fechar recursos e registrar o fim. O bloco que roda só se não houve erro é o else.'),
    q('Qual exceção é levantada em d["Erva"] quando a chave "Erva" não existe em d?', ['KeyError', 'IndexError', 'NameError', 'ValueError'], 0, 'KeyError', 'Chave ausente em dicionário é KeyError. IndexError é para listas, e NameError para variáveis que não existem.'),
    q('Qual é o perigo de usar "except:" sem informar o tipo da exceção?', ['Captura qualquer erro, inclusive os seus próprios erros de digitação', 'Não captura nada', 'Captura só ValueError', 'O Python não permite'], 0, 'except genérico', 'Um except vazio engole tudo e esconde bugs (como um nome de variável digitado errado). Capture o tipo que você espera.'),
    q('Com os blocos "except Exception" antes de "except ValueError", e um float("abc"), qual deles responde?', ['except Exception, o primeiro que combina', 'except ValueError, o mais específico', 'Os dois', 'Nenhum'], 0, 'ordem dos except', 'O Python usa o primeiro except que combina, e ValueError é uma Exception. Tipos específicos devem vir antes dos genéricos.'),
    q('Como acessar a mensagem de um erro capturado?', ['except ValueError as e: str(e)', 'except ValueError: e.message', 'except ValueError(e):', 'error = ValueError'], 0, 'as e', '"as e" liga o erro ao nome e dentro do bloco. str(e) devolve a mensagem.'),
    q('Qual comando levanta uma exceção com a sua mensagem?', ['raise ValueError("peso inválido")', 'return ValueError("peso inválido")', 'except ValueError("peso inválido")', 'throw ValueError("peso inválido")'], 0, 'raise', 'raise cria e levanta a exceção. throw não existe em Python, e return apenas devolve o objeto sem interromper nada.'),
    q('O que o bloco else de um try faz?', ['Executa só quando o try terminou sem levantar exceção', 'Executa só quando houve exceção', 'Executa sempre', 'Substitui o finally'], 0, 'else', 'O else é o caminho feliz separado do código protegido: só roda se nada foi levantado.'),
    q('Por que a divisão por zero entre inteiros do numpy não aciona um except ZeroDivisionError?', ['O numpy devolve inf (com aviso) em vez de levantar a exceção', 'Porque numpy não divide', 'Porque o except exige finally', 'Porque o zero do numpy é diferente de 0'], 0, 'numpy e divisão por zero', 'O comportamento é do numpy: resultado inf/nan e um aviso, sem exceção. Converta para int/float do Python se quiser a exceção.'),
    q('Uma função devolve 0 quando a conversão do peso falha. Qual é o risco numa análise?', ['Zeros inventados entram nas médias e somas como se fossem pesos reais', 'Nenhum, 0 é neutro', 'O Python levanta erro na soma', 'A coluna muda de tipo para texto'], 0, 'falha silenciosa', 'Zero é um valor válido: ele distorce a média. Uma falha deve virar ausência (None/NaN) e ser tratada de forma explícita.'),
    q('Qual exceção "pai" cobre KeyError e IndexError?', ['LookupError', 'ValueError', 'ArithmeticError', 'OSError'], 0, 'hierarquia', 'LookupError agrupa os erros de consulta. ArithmeticError agrupa erros de conta, como ZeroDivisionError.'),
    q('Onde colocar o try quando se processa um lote e a falha de um registro não deve impedir os demais?', ['Dentro do laço, em volta de cada registro', 'Em volta do laço inteiro', 'Fora da função', 'Não colocar try'], 0, 'try por registro', 'Dentro do laço, uma exceção termina só a volta atual. Em volta do laço inteiro, a primeira falha interrompe o resto do lote.'),
  ],
  boss: {
    id: 'py-exceptions-boss',
    kind: 'python',
    name: 'O Espectro dos Imprevistos',
    epithet: 'Aquele que Nunca Avisa',
    theme: 'try/except, exceções específicas, mensagens de erro, validação e contagem de falhas',
    artKey: 'wraith:python:try',
    dataset: F,
    difficulty: 'medium',
    xpReward: 255,
    coinReward: 96,
    description: 'Uma névoa que toma forma na clareira e testa quem confia demais no chão. Cada passo em falso vira uma nova sombra: só quem espera o erro e dá nome a ele atravessa.',
    lore: 'O Espectro dos Imprevistos nasceu do primeiro programa que parou sem explicar por quê. Desde então persegue quem usa except vazios e zeros no lugar de erros. Só recua diante de quem classifica cada falha.',
    problem: `O Espectro quer a auditoria do caderno (field_log) e um conferente de preços das colheitas (harvests). Sempre use laços com try/except (não a conversão vetorizada do pandas).

Para o caderno, use as linhas sem duplicatas exatas e converta cada kg com float(v.strip().replace(",", ".")).

Para as colheitas, o mapa de preços é preco = dict(zip(species["species_id"], species["price_kg"])) e o valor de referência de uma colheita é kg x preco[species_id].

• Por registro (log_id): o kg como número, ou nulo se a conversão falhar.
• Por tipo de erro (tipo): quantos registros falharam, com o nome da exceção (type(e).__name__). Só os que falharam.
• Uma linha (uma coluna): a média de kg dos registros válidos.
• Lista (uma coluna, harvest_id): as colheitas cuja espécie não tem preço no mapa (KeyError).
• Por coletor (collector_id): a soma do valor de referência das colheitas que têm preço.`,
    objectives: [
      { id: 'py-exceptions-boss-kg', label: 'Pesos do caderno', description: 'kg numérico (ou nulo) por log_id.', damage: 20, mode: 'column', keyColumns: ['log_id'], skill: 'try/except em conversão', recoveryStage: 'py-exceptions', solution: py`fl = field_log.drop_duplicates()
linhas = []
for log_id, v in zip(fl['log_id'], fl['kg']):
    try:
        kg = float(v.strip().replace(',', '.'))
    except (ValueError, AttributeError):
        kg = None
    linhas.append({'log_id': log_id, 'v': kg})
resultado = pd.DataFrame(linhas)`, solutionColumn: 'v' },
      { id: 'py-exceptions-boss-tipos', label: 'Tipos de falha', description: 'Registros que falharam, por nome de exceção.', damage: 20, mode: 'column', keyColumns: ['tipo'], skill: 'Classificar exceções', recoveryStage: 'py-exceptions', solution: py`fl = field_log.drop_duplicates()
cont = {}
for v in fl['kg']:
    try:
        float(v.strip().replace(',', '.'))
    except Exception as e:
        tipo = type(e).__name__
        cont[tipo] = cont.get(tipo, 0) + 1
resultado = pd.DataFrame({'tipo': list(cont), 'v': list(cont.values())})`, solutionColumn: 'v' },
      { id: 'py-exceptions-boss-media', label: 'A média honesta', description: 'Média de kg dos registros válidos.', damage: 20, mode: 'resultset', skill: 'Falhas como ausência', recoveryStage: 'py-exceptions', solution: py`fl = field_log.drop_duplicates()
pesos = []
for v in fl['kg']:
    try:
        pesos.append(float(v.strip().replace(',', '.')))
    except (ValueError, AttributeError):
        pass
resultado = pd.DataFrame({'media_kg': [round(sum(pesos) / len(pesos), 2)]})` },
      { id: 'py-exceptions-boss-orfas', label: 'Colheitas sem preço', description: 'harvest_id das colheitas cuja espécie não tem preço.', damage: 20, mode: 'resultset', skill: 'KeyError', recoveryStage: 'py-exceptions', solution: py`preco = dict(zip(species['species_id'], species['price_kg']))
sem_preco = []
for hid, sid in zip(harvests['harvest_id'], harvests['species_id']):
    try:
        preco[sid]
    except KeyError:
        sem_preco.append(hid)
resultado = sem_preco` },
      { id: 'py-exceptions-boss-referencia', label: 'Valor de referência', description: 'Soma de kg x preço por collector_id (só colheitas com preço).', damage: 20, mode: 'column', keyColumns: ['collector_id'], skill: 'try/except em acumulação', recoveryStage: 'py-exceptions', solution: py`preco = dict(zip(species['species_id'], species['price_kg']))
totais = {}
for cid, sid, kg in zip(harvests['collector_id'], harvests['species_id'], harvests['kg']):
    try:
        valor = kg * preco[sid]
    except KeyError:
        continue
    totais[cid] = totais.get(cid, 0) + valor
resultado = pd.DataFrame({'collector_id': list(totais), 'v': list(totais.values())})`, solutionColumn: 'v' },
    ],
    hints: bossHints(
      ['Um try por item', 'Em todos os itens o try fica dentro do laço, em volta de cada registro. A falha de um registro nunca pode impedir os demais.'],
      ['Que exceção é essa?', 'No caderno, "n/d" levanta ValueError e o valor ausente (None) levanta AttributeError no strip. Para contar por tipo, use except Exception as e e type(e).__name__.'],
      ['Ausente não é zero', 'Na média, descarte as falhas em vez de convertê-las em 0. No mapa de preços, a espécie sem preço levanta KeyError: use continue no valor de referência e guarde o harvest_id na lista das órfãs.'],
      ['Solução parcial', "preco = dict(zip(species['species_id'], species['price_kg']))\ntotais = {}\nfor cid, sid, kg in zip(harvests['collector_id'], harvests['species_id'], harvests['kg']):\n    try:\n        valor = kg * preco[sid]\n    except KeyError:\n        continue\n    totais[cid] = totais.get(cid, 0) + valor"],
    ),
  },
}

export default stage
