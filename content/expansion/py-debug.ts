import type { NewStage } from './helpers.ts'
import { F, bossHints, code, num, pick, py, q, snippet } from './py-kit.ts'

/**
 * py-debug (avancado): ler tracebacks e consertar os bugs clássicos de
 * pandas: nome errado, & versus and, atribuição encadeada, vistas e cópias,
 * índices desalinhados, merges que duplicam, tipos que enganam e totais que
 * não fecham. Quase todo exercício entrega um código com defeito (starter) e
 * pede o resultado correto.
 */

const CONTATOS = py`contatos = pd.DataFrame({
    'client': ['Alquimista Vesna', 'Botica do Corvo', 'Botica do Corvo', 'Casa Mirtilo', 'Laboratório Faísca', 'Ordem da Névoa', 'Torre de Ébano', 'Torre de Ébano'],
    'responsavel': ['Vesna', 'Corvo', 'Corvo (substituto)', 'Mirtilo', 'Faísca', 'Névoa', 'Ébano', 'Ébano (substituto)'],
})`

const LIMPO_PARCIAL = py`limpo = field_log.drop_duplicates().copy()
limpo['zone'] = limpo['zone'].str.strip().str.title()
limpo['kg'] = pd.to_numeric(limpo['kg'].str.strip().str.replace(',', '.'), errors='coerce')`

const stage: NewStage = {
  id: 'py-debug',
  name: 'DEPURAÇÃO',
  subtitle: 'A Oficina dos Rastros',
  description: 'Leia tracebacks e conserte bugs clássicos de pandas: nomes errados, & versus and, atribuições que não pegam, índices desalinhados, merges que duplicam, tipos que enganam e totais que não fecham.',
  narrative: 'No fundo da floresta fica a oficina do velho rastreador. Pegadas de código quebrado cobrem o chão: umas gritam com um erro vermelho, outras passam em silêncio e entregam um número errado. O rastreador diz que o erro que grita é um favor: o perigoso é o que não avisa. Quem aprende a ler as pegadas encontra o bug antes que o Conselho encontre o prejuízo.',
  artKey: 'target',
  published: true,
  xpReward: 150,
  coinReward: 52,
  missions: [
    // -----------------------------------------------------------------------
    // M1: tracebacks
    // -----------------------------------------------------------------------
    {
      title: 'Lendo as Pegadas',
      briefing: 'Um traceback lista as chamadas que levaram ao erro; a última linha diz o tipo (KeyError, TypeError, ValueError...) e a mensagem, e a linha acima aponta onde o seu código quebrou. Leia de baixo para cima: tipo e mensagem primeiro, depois a linha do seu código.',
      difficulty: 'medium',
      exercises: [
        pick(
          'O código abaixo parou com o erro mostrado. Qual é a melhor leitura do problema?',
          [
            'r é uma Series indexada por zone, e "kg_total" não é um dos rótulos dela: o nome usado não existe nesse objeto',
            'A coluna kg não existe em harvests',
            'O groupby não aceita a coluna kg',
            'O erro é do pandas e não do código',
          ],
          0,
          ['py.debug', 'py.groupby', 'py.interpretation'],
          [
            'A última linha do traceback traz o tipo (KeyError) e a chave que não foi encontrada.',
            'Pergunte qual objeto está sendo indexado na linha apontada e quais são os rótulos dele.',
            'groupby(...)["kg"].sum() devolve uma Series cujo índice são as zonas; "kg_total" nunca foi criado.',
          ],
          'KeyError significa "essa chave/rótulo não existe". Aqui r é uma Series cujo índice são as zonas (Bosque Norte, ...), então r["kg_total"] procura um rótulo que não existe. O nome kg_total só existiria se o código tivesse usado agg(kg_total=("kg", "sum")).',
          [[1, 'Se a coluna kg não existisse, o erro apareceria na linha do groupby, e não na linha r["kg_total"].'], [3, 'Erros que aparecem na linha do seu código quase sempre vêm do uso, e não de um defeito do pandas.']],
          { ctx: { code: { language: 'text', source: "r = harvests.groupby('zone')['kg'].sum()\nprint(r['kg_total'])\n\nTraceback (most recent call last):\n  File \"<exec>\", line 2, in <module>\nKeyError: 'kg_total'" } } },
        ),
        code(
          'O código inicial quer o valor total por zona, mas termina em KeyError: o nome da coluna está errado. Corrija e devolva zone e value (soma do valor por zona).',
          ['zone', 'value'],
          py`resultado = harvests.groupby('zone')['value'].sum().reset_index()`,
          ['py.debug', 'py.groupby'],
          [
            'Compare, letra por letra, o nome usado com o nome real da coluna.',
            'Em pandas as colunas distinguem maiúsculas de minúsculas: "Value" e "value" são nomes diferentes.',
            'Use harvests.columns para conferir os nomes e ajuste a chamada.',
          ],
          'KeyError em coluna quase sempre é erro de grafia ou de maiúsculas. Imprimir df.columns (ou list(df.columns)) é o primeiro reflexo ao ver esse erro.',
          {
            starter: "resultado = harvests.groupby('zone')['Value'].sum().reset_index()",
            errs: [[py`resultado = harvests.groupby('zone')['kg'].sum().reset_index()`, 'O erro sumiu, mas a soma agora é de kg e não de value. Corrija o nome da coluna, e não a coluna usada.']],
          },
        ),
        pick(
          'Em um traceback longo, que atravessa várias funções do pandas, onde está a informação mais importante para começar a depuração?',
          [
            'Na última linha (tipo e mensagem do erro) e na última linha que aponta para o SEU código',
            'Na primeira linha do traceback, sempre',
            'Na linha do meio, que resume tudo',
            'Em nenhuma: é preciso reescrever o código inteiro',
          ],
          0,
          ['py.debug', 'py.interpretation'],
          [
            'O traceback é uma pilha: a última chamada é a que realmente falhou.',
            'As linhas do meio costumam ser do interior do pandas. O seu código aparece como linhas com "<exec>" ou o nome do seu arquivo.',
            'Leia o tipo e a mensagem (fim) e depois procure a linha do seu código que originou a chamada.',
          ],
          'A mensagem final diz o que aconteceu; a linha do seu código mais próxima do fim diz onde. O miolo (frames internos do pandas) raramente ajuda e raramente indica o defeito.',
          [[1, 'A primeira linha só diz "Traceback (most recent call last)". O erro de verdade fica no final.'], [3, 'Quase sempre o problema é uma linha. Ler o traceback direito evita reescrever tudo.']],
        ),
        code(
          'O código inicial tenta montar a mensagem "Total: X kg" e levanta TypeError ao somar texto com número. Corrija montando o texto (use uma f-string com o total arredondado a 2 casas) e devolva a mensagem.',
          ['valor'],
          py`total = harvests['kg'].sum()
resultado = f'Total: {total:.2f} kg'`,
          ['py.debug', 'py.types', 'py.strings'],
          [
            'Um texto e um número não podem ser somados com +; o Python não converte um para o outro sozinho.',
            'Há dois caminhos: converter com str(...) ou usar uma f-string, que aceita formatação.',
            'Em f"{valor:.2f}" os dois pontos introduzem o formato: 2 casas decimais.',
          ],
          'O TypeError diz exatamente o problema: operação "+" entre str e float. A f-string junta texto e número e ainda controla o formato (aqui, 2 casas).',
          {
            starter: "total = harvests['kg'].sum()\nresultado = 'Total: ' + total + ' kg'",
            errs: [[py`total = harvests['kg'].sum()
resultado = 'Total: ' + str(total) + ' kg'`, 'O erro sumiu, mas o número saiu sem arredondar (com muitas casas decimais). O enunciado pede 2 casas: use a formatação :.2f.']],
          },
        ),
        code(
          'Este filtro levanta ValueError ("The truth value of a Series is ambiguous"). Corrija e devolva harvest_id e kg das colheitas do Vale Sombrio com mais de 10 kg.',
          ['harvest_id', 'kg'],
          py`sel = harvests[(harvests['kg'] > 10) & (harvests['zone'] == 'Vale Sombrio')]
resultado = sel[['harvest_id', 'kg']]`,
          ['py.debug', 'py.mask', 'py.conditionals'],
          [
            'and, or e not do Python esperam um único verdadeiro/falso, e uma Series tem um para cada linha.',
            'Para combinar máscaras linha a linha use &, | e ~.',
            'Cada comparação precisa de parênteses próprios: (a) & (b), porque & tem precedência maior que >.',
          ],
          'O Python não sabe reduzir uma Series inteira a um booleano e avisa que o valor de verdade é ambíguo. Trocar and por & e envolver cada condição em parênteses resolve.',
          {
            starter: "sel = harvests[harvests['kg'] > 10 and harvests['zone'] == 'Vale Sombrio']\nresultado = sel[['harvest_id', 'kg']]",
            errs: [[py`sel = harvests[(harvests['kg'] > 10) | (harvests['zone'] == 'Vale Sombrio')]
resultado = sel[['harvest_id', 'kg']]`, 'Com | o filtro virou "mais de 10 kg OU Vale Sombrio", e entraram colheitas de outras zonas. O enunciado pede as duas condições ao mesmo tempo (&).']],
          },
        ),
        pick(
          'O código abaixo roda sem nenhum erro, mas resultado não contém os totais por zona. Por quê?',
          [
            'Faltaram os parênteses: sum é o método e sum() a chamada; resultado guarda o método, e não os valores',
            'Porque groupby sempre devolve um método',
            'Porque a coluna kg tem nulos',
            'Porque o pandas só calcula quando se usa print',
          ],
          0,
          ['py.debug', 'py.groupby'],
          [
            'Se não houve erro, o Python entendeu o que foi escrito. Pergunte "o que exatamente foi atribuído a resultado?".',
            'Em Python, nome_do_método sem parênteses não executa o método, só referencia-o.',
            'O valor de resultado é um "bound method", uma referência para a função que ainda não rodou.',
          ],
          'Esquecer os parênteses é um bug silencioso: o objeto é válido, só que é o método, e não o resultado dele. Ao imprimir aparece algo como <bound method ...>. Ao ver isso, procure uma chamada sem ().',
          [[2, 'Nulos não impediriam o cálculo: o sum ignora NaN. O problema é que a soma nem foi executada.'], [3, 'O pandas calcula quando o método é chamado, com ou sem print.']],
          { ctx: snippet("resultado = harvests.groupby('zone')['kg'].sum") },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M2: cópias e vistas
    // -----------------------------------------------------------------------
    {
      title: 'Cópias e Vistas',
      briefing: 'Muitos bugs não dão erro: o código roda e a mudança simplesmente não acontece. Atribuir em cima de um recorte (df[mask]["col"] = x) altera uma cópia temporária, funções que mexem no DataFrame recebido alteram o original, e métodos que devolvem um novo objeto precisam de uma atribuição. A regra: use .loc para atribuir, .copy() para isolar e guarde o que o método devolve.',
      difficulty: 'hard',
      exercises: [
        code(
          'O código inicial tenta zerar o value das colheitas da espécie 13 (fora do catálogo), mas o total continua igual: a atribuição encadeada altera só uma cópia temporária. Corrija com .loc e devolva o valor_total (2 casas).',
          ['valor_total'],
          py`harvests.loc[harvests['species_id'] == 13, 'value'] = 0
resultado = pd.DataFrame({'valor_total': [round(harvests['value'].sum(), 2)]})`,
          ['py.debug', 'py.select', 'py.mask'],
          [
            'Compare o total antes e depois da atribuição: se não mudou, a atribuição não atingiu o DataFrame original.',
            'harvests[mask] cria um recorte; ["value"] = 0 em cima dele altera esse recorte, e não harvests.',
            'harvests.loc[mask, "value"] = 0 seleciona e atribui numa só operação, no objeto original.',
          ],
          'Duas indexações seguidas (df[mask]["value"] = 0) criam uma cópia no meio do caminho e a atribuição se perde, às vezes com o aviso SettingWithCopy. Com .loc, a seleção e a atribuição acontecem no mesmo objeto.',
          {
            starter: "harvests[harvests['species_id'] == 13]['value'] = 0\nresultado = pd.DataFrame({'valor_total': [round(harvests['value'].sum(), 2)]})",
            errs: [[py`harvests.loc[harvests['species_id'] != 13, 'value'] = 0
resultado = pd.DataFrame({'valor_total': [round(harvests['value'].sum(), 2)]})`, 'A condição ficou invertida: zerou as colheitas do catálogo e manteve as da espécie 13. Use == 13.']],
          },
        ),
        code(
          'A função padroniza(df) deveria devolver uma versão com zone em maiúsculas SEM alterar a tabela recebida, mas o harvests original também mudou. Corrija a função para não alterar o argumento e devolva um DataFrame de uma linha: original (colheitas do "Vale Sombrio" na tabela original) e limpo (colheitas de "VALE SOMBRIO" na versão padronizada).',
          ['original', 'limpo'],
          py`def padroniza(df):
    df = df.copy()
    df['zone'] = df['zone'].str.upper()
    return df

limpo = padroniza(harvests)
resultado = pd.DataFrame({
    'original': [int((harvests['zone'] == 'Vale Sombrio').sum())],
    'limpo': [int((limpo['zone'] == 'VALE SOMBRIO').sum())],
})`,
          ['py.debug', 'py.functions'],
          [
            'Uma função que recebe um DataFrame recebe uma referência ao mesmo objeto, e não uma cópia.',
            'Alterar uma coluna dentro da função altera o DataFrame de quem chamou.',
            'Comece a função com df = df.copy() para trabalhar numa cópia.',
          ],
          'Efeito colateral é um clássico: a função "limpa" a tabela que o resto do programa ainda usa. Com copy() no início, o original permanece intacto (22 colheitas) e a versão nova tem as mesmas 22 em maiúsculas.',
          {
            starter: "def padroniza(df):\n    df['zone'] = df['zone'].str.upper()\n    return df\n\nlimpo = padroniza(harvests)\nresultado = pd.DataFrame({\n    'original': [int((harvests['zone'] == 'Vale Sombrio').sum())],\n    'limpo': [int((limpo['zone'] == 'VALE SOMBRIO').sum())],\n})",
            errs: [[py`def padroniza(df):
    df['zone'] = df['zone'].str.upper()
    return df

limpo = padroniza(harvests)
resultado = pd.DataFrame({
    'original': [int((harvests['zone'] == 'Vale Sombrio').sum())],
    'limpo': [int((limpo['zone'] == 'VALE SOMBRIO').sum())],
})`, 'A função continua alterando o argumento: sem copy() dentro dela, a tabela original também foi para maiúsculas. Copie df no início da função.']],
          },
        ),
        pick(
          'O pandas avisa SettingWithCopyWarning ao executar ativos["bonus"] = ativos["value"] * 0.1, em que ativos = harvests[harvests["kg"] > 5]. Qual é a melhor reação?',
          [
            'Decidir se ativos é um objeto independente (use .copy() ao criá-lo) ou se a alteração deveria atingir harvests (use .loc em harvests)',
            'Ignorar o aviso, porque ele nunca importa',
            'Desligar todos os avisos do pandas',
            'Trocar a atribuição por uma comparação ==',
          ],
          0,
          ['py.debug', 'py.select'],
          [
            'O aviso diz que o pandas não sabe se você quer alterar o recorte ou o original.',
            'Responda à pergunta: a coluna nova é para o recorte ou para a tabela inteira?',
            '.copy() deixa a intenção explícita para o primeiro caso; .loc no original, para o segundo.',
          ],
          'O aviso aponta ambiguidade, e não necessariamente um erro. Se ativos é uma tabela nova, .copy() ao criá-la elimina a dúvida; se a ideia era alterar harvests, a atribuição deve usar .loc nele. Silenciar o aviso esconde o risco de um bug real.',
          [[1, 'Ignorar é arriscado: em outros casos o aviso indica uma alteração que nunca chega ao DataFrame original.'], [2, 'Silenciar avisos apenas esconde o problema; a ambiguidade continua.']],
        ),
        code(
          'O código inicial tenta pegar as 3 colheitas mais valiosas, mas levanta AttributeError: "NoneType" object has no attribute "head". Corrija e devolva harvest_id e value das 3 colheitas de maior valor, da maior para a menor.',
          ['harvest_id', 'value'],
          py`top = harvests.sort_values('value', ascending=False).head(3)
resultado = top[['harvest_id', 'value']]`,
          ['py.debug', 'py.sort'],
          [
            'Um método que altera o objeto na hora (inplace) não devolve o resultado.',
            'sort_values(..., inplace=True) devolve None. Encadear .head(3) em None provoca o erro.',
            'Remova o inplace e use o DataFrame ordenado devolvido por sort_values.',
          ],
          'inplace=True altera o objeto e devolve None; encadear um método em None gera o AttributeError. Hoje, a recomendação é evitar inplace e usar atribuição ou encadeamento.',
          {
            starter: "top = harvests.sort_values('value', ascending=False, inplace=True).head(3)\nresultado = top[['harvest_id', 'value']]",
            ordered: true,
            errs: [[py`top = harvests.sort_values('value').head(3)
resultado = top[['harvest_id', 'value']]`, 'Sem ascending=False a ordenação é crescente e head(3) pegou as 3 colheitas MENOS valiosas.']],
          },
        ),
        code(
          'Depois de tirar as cópias exatas de field_log, o código inicial ainda conta 53 linhas. Corrija e devolva uma linha com linhas (quantidade de registros sem cópias exatas).',
          ['linhas'],
          py`fl = field_log.drop_duplicates()
resultado = pd.DataFrame({'linhas': [len(fl)]})`,
          ['py.debug', 'py.duplicates'],
          [
            'Métodos como drop_duplicates devolvem uma tabela nova; a tabela original não muda.',
            'Se o resultado do método não é guardado em lugar nenhum, ele é descartado.',
            'Atribua o retorno a uma variável e conte as linhas dela.',
          ],
          'O pandas não altera a tabela quando o método devolve uma versão nova. Sem a atribuição, o drop_duplicates() trabalhou e jogou fora o resultado. O código rodou sem erro e entregou o número errado: o tipo de bug mais perigoso.',
          {
            starter: "fl = field_log\nfl.drop_duplicates()\nresultado = pd.DataFrame({'linhas': [len(fl)]})",
            errs: [[py`fl = field_log.drop_duplicates('log_id', keep=False)
resultado = pd.DataFrame({'linhas': [len(fl)]})`, 'keep=False remove TODAS as ocorrências dos repetidos, inclusive a original, e perdeu os 5 registros que tinham cópia. A cópia sobrante é a única que deve sair.']],
          },
        ),
        code(
          'O código inicial limpa a zona do caderno (strip, espaços repetidos viram um, title e "B. Norte" vira "Bosque Norte") mas a contagem final ainda tem várias grafias. As limpezas não foram guardadas. Corrija e devolva zone e registros (contagem por zona, sem as cópias exatas).',
          ['zone', 'registros'],
          py`fl = field_log.drop_duplicates().copy()
fl['zone'] = (fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
              .replace({'B. Norte': 'Bosque Norte'}))
resultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'))`,
          ['py.debug', 'py.text-clean', 'py.groupby'],
          [
            'Conte quantas zonas diferentes aparecem no resultado do código inicial: deveriam ser quatro.',
            'Os métodos .str.* devolvem uma Series nova. Sem atribuir o resultado à coluna, ela não muda.',
            'fl["zone"] = fl["zone"].str.strip()...: encadeie as limpezas e guarde na própria coluna.',
          ],
          'Aplicar .str.strip().str.title() sem atribuir calcula e descarta. Depois de guardar o resultado na coluna, as quatro zonas oficiais aparecem, cada uma com todas as suas grafias somadas.',
          {
            starter: "fl = field_log.drop_duplicates().copy()\nfl['zone'].str.strip().str.replace(r'\\s+', ' ', regex=True).str.title().replace({'B. Norte': 'Bosque Norte'})\nresultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'))",
            errs: [[py`fl = field_log.drop_duplicates().copy()
fl['zone'] = fl['zone'].str.strip().str.title()
resultado = fl.groupby('zone', as_index=False).agg(registros=('log_id', 'count'))`, 'Ainda restam grafias separadas: "B. Norte" e "Vale  Sombrio" (dois espaços). Faltaram a troca de espaços repetidos e a troca de "B. Norte" por "Bosque Norte".']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M3: índices
    // -----------------------------------------------------------------------
    {
      title: 'Índices que Desalinham',
      briefing: 'Em pandas, operações entre Series e a atribuição de colunas casam as linhas pelo RÓTULO do índice, e não pela posição. Depois de filtrar, ordenar ou concatenar, os rótulos deixam de ser 0, 1, 2... e as contas podem pegar linhas erradas (ou virar NaN) sem nenhum erro.',
      difficulty: 'hard',
      exercises: [
        code(
          'O código inicial quer as 3 colheitas mais valiosas com a posição no ranking (1, 2, 3), mas devolve colheitas aleatórias: a posição foi atribuída em ordem à tabela NÃO ordenada. Corrija e devolva harvest_id e posicao das 3 primeiras.',
          ['harvest_id', 'posicao'],
          py`ordenado = harvests.sort_values('value', ascending=False).copy()
ordenado['posicao'] = range(1, len(ordenado) + 1)
resultado = ordenado.head(3)[['harvest_id', 'posicao']]`,
          ['py.debug', 'py.rank', 'py.sort'],
          [
            'range(1, 141) é atribuído por posição na tabela que recebe a coluna.',
            'Em harvests, a posição 1 é a primeira colheita por data, e não a mais valiosa.',
            'Crie a coluna na tabela já ordenada (ou use rank), e depois pegue as primeiras linhas.',
          ],
          'Uma sequência (range, lista, array) é atribuída pela posição, e não pelo valor. Para um ranking é preciso atribuí-la à tabela ordenada. Alternativa: harvests["value"].rank(ascending=False), que respeita o rótulo.',
          {
            starter: "ordenado = harvests.sort_values('value', ascending=False)\nharvests['posicao'] = range(1, len(ordenado) + 1)\nresultado = harvests[harvests['posicao'] <= 3][['harvest_id', 'posicao']]",
            ordered: true,
            errs: [[py`ordenado = harvests.sort_values('value', ascending=False).copy()
ordenado['posicao'] = range(1, len(ordenado) + 1)
resultado = ordenado.tail(3)[['harvest_id', 'posicao']]`, 'tail(3) pegou as 3 colheitas MENOS valiosas (posições 138 a 140). O ranking pedido é o das 3 primeiras.']],
          },
        ),
        code(
          'O código inicial junta harvests_2025 e harvests com pd.concat e depois busca a linha de rótulo 0 esperando UMA colheita, mas vêm duas, porque os índices se repetem. Corrija a concatenação e devolva harvest_id e value da linha de rótulo 0.',
          ['harvest_id', 'value'],
          py`todos = pd.concat([harvests_2025, harvests], ignore_index=True)
resultado = todos.loc[[0], ['harvest_id', 'value']]`,
          ['py.debug', 'py.concat'],
          [
            'Cada DataFrame traz seu próprio índice, e o concat mantém os rótulos de origem.',
            'Dois rótulos 0 na mesma tabela fazem o loc[0] devolver duas linhas.',
            'ignore_index=True refaz o índice do resultado: 0, 1, 2, ...',
          ],
          'Índice repetido é um defeito silencioso do concat. Depois de ignore_index=True cada rótulo é único, o loc devolve uma linha só (a primeira de harvests_2025) e outras operações por rótulo ficam seguras.',
          {
            starter: "todos = pd.concat([harvests_2025, harvests])\nresultado = todos.loc[[0], ['harvest_id', 'value']]",
            errs: [[py`todos = pd.concat([harvests, harvests_2025], ignore_index=True)
resultado = todos.loc[[0], ['harvest_id', 'value']]`, 'A ordem do concat foi trocada: a linha 0 agora é de harvests (2026), e não do arquivo de 2025. Mantenha harvests_2025 primeiro.']],
          },
        ),
        code(
          'Compare, posição a posição, os 5 pesos mais altos do Bosque Norte com os 5 mais altos do Vale Sombrio (kg, do maior para o menor). O código inicial devolve quase tudo nulo porque a subtração casa pelos rótulos de índice. Corrija e devolva posicao (1 a 5) e diferenca (Bosque Norte menos Vale Sombrio).',
          ['posicao', 'diferenca'],
          py`a = harvests[harvests['zone'] == 'Bosque Norte'].nlargest(5, 'kg')['kg'].reset_index(drop=True)
b = harvests[harvests['zone'] == 'Vale Sombrio'].nlargest(5, 'kg')['kg'].reset_index(drop=True)
resultado = pd.DataFrame({'posicao': range(1, 6), 'diferenca': (a - b).round(2)})`,
          ['py.debug', 'py.top-n', 'py.select'],
          [
            'Cada Series carrega os rótulos das linhas de onde veio, e a subtração casa rótulos iguais.',
            'Os rótulos das duas listas quase nunca coincidem; onde não casam, o resultado é NaN.',
            'reset_index(drop=True) refaz os rótulos em 0..4 nas duas, ou use .values para subtrair por posição.',
          ],
          'A aritmética entre Series alinha pelo índice: onde o rótulo existe só de um lado, o resultado é NaN. Para comparar por posição, zere os índices (reset_index(drop=True)) ou use os arrays (.values).',
          {
            starter: "a = harvests[harvests['zone'] == 'Bosque Norte'].nlargest(5, 'kg')['kg']\nb = harvests[harvests['zone'] == 'Vale Sombrio'].nlargest(5, 'kg')['kg']\nresultado = pd.DataFrame({'posicao': range(1, 6), 'diferenca': (a - b).round(2).values})",
            ordered: true,
            errs: [[py`a = harvests[harvests['zone'] == 'Bosque Norte'].nlargest(5, 'kg')['kg'].reset_index(drop=True)
b = harvests[harvests['zone'] == 'Vale Sombrio'].nsmallest(5, 'kg')['kg'].reset_index(drop=True)
resultado = pd.DataFrame({'posicao': range(1, 6), 'diferenca': (a - b).round(2)})`, 'O Vale Sombrio foi comparado com os 5 MENORES pesos (nsmallest). Compare os 5 maiores das duas zonas.']],
          },
        ),
        pick(
          'Em harvests, df["media_zona"] = outra recebe uma Series "outra" com os mesmos valores de uma coluna, porém na ordem de linhas embaralhada (com os rótulos de índice originais). Qual é o resultado?',
          [
            'Os valores são casados pelo rótulo do índice, e portanto ficam corretos mesmo com a ordem embaralhada',
            'Os valores são casados pela posição, e ficam trocados',
            'O pandas levanta um erro de ordem',
            'A coluna fica toda NaN',
          ],
          0,
          ['py.debug', 'py.interpretation'],
          [
            'Atribuir uma Series a uma coluna é diferente de atribuir uma lista ou um array.',
            'Series carregam um índice, e o pandas usa esse índice para casar as linhas.',
            'Com lista ou array (.values) o casamento é por posição; com Series é por rótulo.',
          ],
          'Com Series, o pandas alinha pelos rótulos: a ordem das linhas não importa, o que importa é o índice. Com uma lista ou um array, a atribuição é posicional e a ordem embaralhada trocaria os valores. Por isso .values (que descarta o índice) deve ser usado com consciência.',
          [[1, 'Isso vale para listas e arrays, não para Series: elas trazem o próprio índice e são alinhadas por ele.'], [3, 'Só ficaria NaN se os rótulos da Series não existissem em harvests. Aqui existem.']],
        ),
        code(
          'O código inicial quer a média de kg da zona em cada colheita (media_zona), mas a coluna fica toda nula: o resultado do groupby é indexado por zona, e não por linha. Corrija e devolva harvest_id e media_zona (2 casas) de todas as colheitas.',
          ['harvest_id', 'media_zona'],
          py`harvests['media_zona'] = harvests.groupby('zone')['kg'].transform('mean').round(2)
resultado = harvests[['harvest_id', 'media_zona']]`,
          ['py.debug', 'py.transform', 'py.groupby'],
          [
            'O groupby devolve uma linha por zona (quatro linhas), e harvests tem 140 linhas com rótulos numéricos.',
            'Ao atribuir, o pandas procura rótulos de zona no índice das colheitas e não os encontra.',
            'transform repete o valor do grupo em todas as linhas do grupo, com o índice original.',
          ],
          'transform devolve uma Series do mesmo tamanho e índice da tabela, que é o que precisa ser atribuído a uma nova coluna. O agg/mean devolve uma Series por grupo, que só serve para consultas por zona.',
          {
            starter: "harvests['media_zona'] = harvests.groupby('zone')['kg'].mean().round(2)\nresultado = harvests[['harvest_id', 'media_zona']]",
            errs: [[py`harvests['media_zona'] = harvests.groupby('zone')['kg'].transform('median').round(2)
resultado = harvests[['harvest_id', 'media_zona']]`, 'transform("median") calculou a mediana, e não a média. O enunciado pede a média de kg da zona.']],
          },
        ),
        code(
          'O código inicial devolve sempre a colheita de número 1, e não a mais valiosa. Depois de ordenar, o rótulo 0 continua sendo a primeira linha ORIGINAL. Corrija para devolver harvest_id e value da colheita de maior value.',
          ['harvest_id', 'value'],
          py`top = harvests.sort_values('value', ascending=False)
resultado = top.iloc[[0]][['harvest_id', 'value']]`,
          ['py.debug', 'py.select', 'py.sort'],
          [
            'Depois de ordenar, os rótulos acompanham as linhas: o rótulo 0 foi para onde sua linha foi parar.',
            'loc busca por rótulo; iloc busca por posição na tabela como ela está agora.',
            'iloc[[0]] pega a primeira linha da tabela ordenada.',
          ],
          'loc[0] procura o rótulo 0, que é a colheita 1, de qualquer posição. Para "a primeira da tabela depois de ordenar" use iloc[0] ou head(1). Confundir loc com iloc depois de ordenar ou filtrar é um bug muito comum.',
          {
            starter: "top = harvests.sort_values('value', ascending=False)\nresultado = top.loc[[0]][['harvest_id', 'value']]",
            errs: [[py`top = harvests.sort_values('value')
resultado = top.iloc[[0]][['harvest_id', 'value']]`, 'A ordenação ficou crescente e iloc[0] pegou a colheita MENOS valiosa. Ordene do maior para o menor.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M4: merges
    // -----------------------------------------------------------------------
    {
      title: 'Merges que Mentem',
      briefing: 'Um merge pode multiplicar linhas (chave repetida na tabela da direita), perder linhas (chave com espaços ou maiúsculas diferentes) ou renomear colunas sem avisar (name_x, name_y). validate=, indicator=True e conferências de contagem antes e depois são as defesas do analista.',
      difficulty: 'hard',
      exercises: [
        code(
          'O código inicial junta orders com a lista de contatos (que tem clientes repetidos) e o número de pedidos cresce além de 60. Corrija o contato duplicado mantendo o primeiro responsável de cada cliente e devolva uma linha com pedidos (linhas depois do merge) e valor (soma de amount, 2 casas).',
          ['pedidos', 'valor'],
          py`${CONTATOS}
unicos = contatos.drop_duplicates('client')
m = orders.merge(unicos, on='client')
resultado = pd.DataFrame({'pedidos': [len(m)], 'valor': [round(m['amount'].sum(), 2)]})`,
          ['py.debug', 'py.merge-validate', 'py.duplicates'],
          [
            'Compare len(m) com len(orders): se o merge só juntasse colunas, o número de linhas seria o mesmo.',
            'A chave "client" aparece duas vezes na tabela da direita para alguns clientes; cada pedido casa com as duas linhas.',
            'Deixe uma linha por cliente em contatos (drop_duplicates) antes de juntar.',
          ],
          'O fan-out é o bug de merge mais perigoso porque não gera erro: os pedidos de dois clientes foram duplicados e a soma do valor inflou. Conferir o número de linhas antes e depois (60 e 60) é a defesa básica.',
          {
            starter: `${CONTATOS}\nm = orders.merge(contatos, on='client')\nresultado = pd.DataFrame({'pedidos': [len(m)], 'valor': [round(m['amount'].sum(), 2)]})`,
            errs: [[py`${CONTATOS}
m = orders.merge(contatos, on='client', how='left')
resultado = pd.DataFrame({'pedidos': [len(m)], 'valor': [round(m['amount'].sum(), 2)]})`, 'how="left" não resolve: a chave duplicada na direita continua multiplicando os pedidos. É preciso deixar uma linha por cliente em contatos.']],
          },
        ),
        code(
          'O código inicial junta o caderno (field_log, sem cópias exatas) ao catálogo pelo nome da espécie e só 16 de 48 registros casam: o nome do caderno vem com espaços e maiúsculas tortas. Padronize o nome (strip + capitalize) antes do merge e devolva uma linha com casadas (registros que casaram) e total (registros do caderno).',
          ['casadas', 'total'],
          py`fl = field_log.drop_duplicates().copy()
fl['especie'] = fl['species'].str.strip().str.capitalize()
m = fl.merge(species, left_on='especie', right_on='name')
resultado = pd.DataFrame({'casadas': [len(m)], 'total': [len(fl)]})`,
          ['py.debug', 'py.merge', 'py.text-clean'],
          [
            'Um merge só casa valores exatamente iguais, inclusive espaços e maiúsculas.',
            'Compare len(m) com len(fl) logo depois do merge: a diferença mostra quantos registros ficaram sem par.',
            'Crie uma coluna padronizada com .str.strip().str.capitalize() e use-a como chave.',
          ],
          'Depois de padronizar o texto, todos os 48 registros casam. Chaves de texto devem ser normalizadas dos dois lados antes do merge, e a contagem de casadas contra total é o teste.',
          {
            starter: "fl = field_log.drop_duplicates().copy()\nm = fl.merge(species, left_on='species', right_on='name')\nresultado = pd.DataFrame({'casadas': [len(m)], 'total': [len(fl)]})",
            errs: [[py`fl = field_log.drop_duplicates().copy()
fl['especie'] = fl['species'].str.strip()
m = fl.merge(species, left_on='especie', right_on='name')
resultado = pd.DataFrame({'casadas': [len(m)], 'total': [len(fl)]})`, 'Só os espaços foram removidos, e as maiúsculas e minúsculas torcidas continuam sem casar. Padronize também com capitalize.']],
          },
        ),
        code(
          'O código inicial junta harvests com collectors e species, mas as duas tabelas têm a coluna name e o acesso m["name"] falha com KeyError. Corrija usando suffixes e devolva harvest_id, coletor (nome do coletor) e especie (nome da espécie) das 137 colheitas com espécie no catálogo.',
          ['harvest_id', 'coletor', 'especie'],
          py`m = harvests.merge(collectors, on='collector_id').merge(species, on='species_id', suffixes=('_coletor', '_especie'))
resultado = m[['harvest_id', 'name_coletor', 'name_especie']].rename(columns={'name_coletor': 'coletor', 'name_especie': 'especie'})`,
          ['py.debug', 'py.merge'],
          [
            'Quando duas tabelas têm uma coluna com o mesmo nome fora da chave, o pandas não pode manter as duas com o mesmo nome.',
            'O pandas renomeia as duas com sufixos (_x e _y por padrão). O parâmetro suffixes permite escolher.',
            'Dê sufixos claros no segundo merge e selecione as colunas com os nomes novos.',
          ],
          'O merge renomeou name para name_x e name_y, e m["name"] deixou de existir. Escolher sufixos com significado (_coletor, _especie) evita confundir as colunas. Outra saída é renomear antes do merge.',
          {
            starter: "m = harvests.merge(collectors, on='collector_id').merge(species, on='species_id')\nresultado = m[['harvest_id', 'name', 'name']]",
            errs: [[py`m = harvests.merge(collectors, on='collector_id').merge(species, on='species_id', how='left', suffixes=('_coletor', '_especie'))
resultado = m[['harvest_id', 'name_coletor', 'name_especie']].rename(columns={'name_coletor': 'coletor', 'name_especie': 'especie'})`, 'Com how="left" as 3 colheitas da espécie 13, que não está no catálogo, entraram com espécie vazia. O enunciado pede só as 137 com espécie no catálogo.']],
          },
        ),
        pick(
          'Qual parâmetro de merge faz o pandas LEVANTAR um erro (MergeError) quando a chave da tabela da direita não é única, evitando o fan-out silencioso?',
          [
            'validate="m:1" (muitos para um)',
            'how="inner"',
            'indicator=True',
            'sort=True',
          ],
          0,
          ['py.debug', 'py.merge-validate'],
          [
            'Você precisa de um parâmetro que verifique a cardinalidade esperada da relação.',
            'validate aceita "1:1", "1:m", "m:1" e "m:m" e compara com os dados.',
            '"m:1" diz: cada chave da esquerda pode se repetir, mas a da direita deve ser única.',
          ],
          'validate="m:1" faz o merge falhar se a direita tiver chaves repetidas, que é exatamente a causa do fan-out. indicator=True ajuda a auditar (de onde veio cada linha) mas não impede o erro; how e sort não verificam cardinalidade.',
          [[2, 'indicator=True acrescenta a coluna _merge para auditoria, mas não levanta erro nenhum.'], [1, 'how define que linhas ficam (interno, esquerdo...), e não verifica cardinalidade.']],
        ),
        code(
          'Escreva uma checagem de segurança para o merge de orders com contatos (a lista com clientes repetidos): tente o merge com validate="m:1" e capture pd.errors.MergeError. Devolva uma linha com status ("chave duplicada" se o erro ocorreu, "ok" caso contrário).',
          ['status'],
          py`${CONTATOS}
try:
    orders.merge(contatos, on='client', validate='m:1')
    status = 'ok'
except pd.errors.MergeError:
    status = 'chave duplicada'
resultado = pd.DataFrame({'status': [status]})`,
          ['py.merge-validate', 'py.exceptions', 'py.validation'],
          [
            'Combine duas ideias da trilha: validar a cardinalidade e tratar a exceção.',
            'Com validate="m:1" a chave duplicada na direita levanta pd.errors.MergeError.',
            'Coloque o merge dentro de um try e defina o status no except.',
          ],
          'Transformar um bug silencioso em um erro explícito é a melhor defesa: o pipeline para (ou avisa) em vez de entregar totais inflados. Em produção, o except normalmente registraria a chave repetida e interromperia o fluxo.',
          {
            errs: [[py`${CONTATOS}
orders.merge(contatos, on='client')
resultado = pd.DataFrame({'status': ['ok']})`, 'Sem validate o merge passa sem avisar e o status sempre sai "ok", mesmo com a chave duplicada. Use validate="m:1" para forçar a verificação.']],
          },
        ),
        code(
          'Audite o merge de harvests com species: faça um left join com indicator=True e devolva origem (os valores da coluna _merge como texto: both ou left_only) e linhas (quantidade de colheitas em cada uma).',
          ['origem', 'linhas'],
          py`m = harvests.merge(species, on='species_id', how='left', indicator=True)
resultado = m['_merge'].astype(str).value_counts().rename_axis('origem').reset_index(name='linhas')`,
          ['py.merge-validate', 'py.anti-join', 'py.eda'],
          [
            'Quer saber, linha a linha, se a chave foi encontrada ou não.',
            'indicator=True cria a coluna _merge com "both", "left_only" ou "right_only".',
            'Conte os valores da coluna _merge com value_counts e converta para texto.',
          ],
          'A coluna _merge audita o resultado: 137 colheitas casaram (both) e 3 só existem na esquerda (left_only, a espécie 13). Se o merge tivesse sido interno, essas 3 teriam sumido sem deixar rastro.',
          {
            errs: [[py`m = harvests.merge(species, on='species_id', how='inner', indicator=True)
resultado = m['_merge'].astype(str).value_counts().rename_axis('origem').reset_index(name='linhas')`, 'Com merge interno as colheitas sem par já foram descartadas e o left_only não aparece. Use how="left" para auditar o que ficou de fora.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M5: tipos
    // -----------------------------------------------------------------------
    {
      title: 'Tipos que Enganam',
      briefing: 'Muitos resultados absurdos vêm do tipo errado: números guardados como texto (soma que concatena), datas como texto (ordem alfabética), divisão inteira, floats que nunca são exatamente iguais, índices numéricos consultados com texto. O primeiro suspeito de um número estranho é sempre o dtype.',
      difficulty: 'hard',
      exercises: [
        code(
          'O código inicial soma pesos lidos como texto e devolve "4.57.23.1" em vez de um número. Corrija e devolva o total de kg (2 casas) na coluna total.',
          ['total'],
          py`pesos = pd.DataFrame({'kg': ['4.5', '7.2', '3.1']})
pesos['kg'] = pesos['kg'].astype(float)
resultado = pd.DataFrame({'total': [round(pesos['kg'].sum(), 2)]})`,
          ['py.debug', 'py.type-convert', 'py.dtypes'],
          [
            'O resultado parece uma sequência de textos grudados. Que tipo tem a coluna?',
            'A soma de textos é a concatenação deles, e não a soma dos números.',
            'Converta a coluna com astype(float) (ou pd.to_numeric) antes de somar.',
          ],
          'A soma de strings concatena. Conferir df.dtypes (object) é o jeito de enxergar que a coluna não é numérica. Converter com astype(float) ou pd.to_numeric(errors="coerce") (quando há lixo) resolve.',
          {
            starter: "pesos = pd.DataFrame({'kg': ['4.5', '7.2', '3.1']})\nresultado = pd.DataFrame({'total': [pesos['kg'].sum()]})",
            errs: [[py`pesos = pd.DataFrame({'kg': ['4.5', '7.2', '3.1']})
pesos['kg'] = pesos['kg'].astype(float)
resultado = pd.DataFrame({'total': [round(pesos['kg'].sum() / 2, 2)]})`, 'O total ficou dividido por 2. Depois da conversão basta somar a coluna.']],
          },
        ),
        code(
          'As datas do caderno do posto chegam como texto dia/mês/ano: ["03/06/2026", "15/05/2026", "28/04/2026"]. O código inicial pega a "maior" com max() e devolve 28/04/2026. Corrija e devolva a data mais recente na coluna ultima.',
          ['ultima'],
          py`datas = pd.DataFrame({'data': ['03/06/2026', '15/05/2026', '28/04/2026']})
datas['data'] = pd.to_datetime(datas['data'], format='%d/%m/%Y')
resultado = pd.DataFrame({'ultima': [datas['data'].max()]})`,
          ['py.debug', 'py.datetime', 'py.dtypes'],
          [
            'Textos são comparados caractere a caractere, da esquerda para a direita.',
            'No formato dia/mês/ano o primeiro caractere é o dia, e não o ano, e a ordem alfabética não é a cronológica.',
            'pd.to_datetime com format="%d/%m/%Y" converte para datas de verdade; só então max() faz sentido.',
          ],
          'Em texto, "28/04/2026" é maior que "03/06/2026" porque "2" > "0". Só o formato AAAA-MM-DD ordena igual nas duas formas; os demais precisam ser convertidos a data antes de ordenar ou comparar.',
          {
            starter: "datas = pd.DataFrame({'data': ['03/06/2026', '15/05/2026', '28/04/2026']})\nresultado = pd.DataFrame({'ultima': [datas['data'].max()]})",
            errs: [[py`datas = pd.DataFrame({'data': ['03/06/2026', '15/05/2026', '28/04/2026']})
datas['data'] = pd.to_datetime(datas['data'], format='%d/%m/%Y')
resultado = pd.DataFrame({'ultima': [datas['data'].min()]})`, 'A data convertida está certa, mas min() devolveu a MAIS ANTIGA. O pedido é a data mais recente (max).']],
          },
        ),
        code(
          'O código inicial calcula o percentual de pedidos entregues com divisão inteira (//) e sempre devolve 0. Corrija e devolva o pct_entregues (de 0 a 100, 2 casas) sobre os 60 pedidos de orders.',
          ['pct_entregues'],
          py`entregues = (orders['status'] == 'entregue').sum()
resultado = pd.DataFrame({'pct_entregues': [round(entregues / len(orders) * 100, 2)]})`,
          ['py.debug', 'py.business-metric', 'py.share-of-total'],
          [
            'O resultado 0 aparece quando a parte é menor que o todo e a divisão descarta as casas decimais.',
            'O operador // faz divisão inteira (arredonda para baixo), e / faz divisão real.',
            'Use / e multiplique por 100 depois da divisão.',
          ],
          '50 // 60 é 0, e 0 x 100 continua 0. A divisão real dá 0,8333 e o percentual correto é 83,33. Um percentual igual a 0 ou 100 exatos em dados reais é sinal para verificar o tipo da divisão.',
          {
            starter: "entregues = (orders['status'] == 'entregue').sum()\nresultado = pd.DataFrame({'pct_entregues': [round(entregues // len(orders) * 100, 2)]})",
            errs: [[py`entregues = (orders['status'] == 'entregue').sum()
resultado = pd.DataFrame({'pct_entregues': [round(entregues / len(orders), 2)]})`, 'A divisão está certa, mas o resultado ficou como fração (0,83). O pedido é o percentual de 0 a 100: multiplique por 100.']],
          },
        ),
        pick(
          'Para converter uma coluna kg com valores nulos para inteiros, df["kg"].astype(int) falha com erro. Qual é a abordagem correta?',
          [
            'Decidir o que fazer com os nulos antes (preencher ou manter) e usar o tipo inteiro que aceita nulo (astype("Int64")) se for preciso mantê-los',
            'Ignorar o erro e tentar novamente até funcionar',
            'Converter para texto com astype(str), que aceita tudo',
            'Trocar os nulos por zero sem verificar se zero tem sentido',
          ],
          0,
          ['py.debug', 'py.dtypes', 'py.nulls'],
          [
            'NaN é um valor de ponto flutuante: o tipo int comum do numpy não consegue representá-lo.',
            'Antes de converter, a pergunta é de negócio: o que um peso ausente significa?',
            'O pandas oferece inteiros que aceitam nulo, escritos com letra maiúscula: Int64.',
          ],
          'O erro protege você: um inteiro comum não guarda NaN. Preencher com zero inventa dado; converter para texto transforma nulos em "nan" e esconde o problema. Se os nulos precisam ficar, o tipo Int64 (nullable) os mantém como <NA>.',
          [[2, 'astype(str) transforma o nulo em um texto ("nan") e a ausência deixa de ser detectável.'], [3, 'Zero é um valor real: pode distorcer médias. Só preencha com zero se zero fizer sentido para o negócio.']],
        ),
        code(
          'O código inicial tenta contar quantas colheitas têm value exatamente igual a kg x price_kg (junte harvests com species) e encontra pouquíssimas, por causa da imprecisão do ponto flutuante. Corrija comparando com tolerância de 0,01 (np.isclose) e devolva uma linha com iguais e total (colheitas no catálogo).',
          ['iguais', 'total'],
          py`m = harvests.merge(species, on='species_id')
iguais = np.isclose(m['kg'] * m['price_kg'], m['value'], atol=0.01).sum()
resultado = pd.DataFrame({'iguais': [int(iguais)], 'total': [len(m)]})`,
          ['py.debug', 'py.dtypes', 'py.validation'],
          [
            'Compare o resultado do código inicial com o total de linhas: só uma parte bate, embora a regra seja válida para todas.',
            'Números decimais em ponto flutuante raramente são exatamente iguais depois de cálculos e arredondamentos.',
            'np.isclose(a, b, atol=0.01) compara com tolerância absoluta.',
          ],
          'O value foi gravado com 2 casas, enquanto kg x price_kg tem mais casas: == falha em 81 das 137 linhas. Com tolerância de 0,01, as 137 batem. Nunca compare floats com == quando um dos lados passou por arredondamento.',
          {
            starter: "m = harvests.merge(species, on='species_id')\niguais = (m['kg'] * m['price_kg'] == m['value']).sum()\nresultado = pd.DataFrame({'iguais': [int(iguais)], 'total': [len(m)]})",
            errs: [[py`m = harvests.merge(species, on='species_id')
iguais = (m['kg'] * m['price_kg'] == m['value']).sum()
resultado = pd.DataFrame({'iguais': [int(iguais)], 'total': [len(m)]})`, 'A comparação continua com ==, que falha por causa dos arredondamentos. Use np.isclose com atol=0.01.']],
          },
        ),
        code(
          'O código inicial consulta o nome da espécie 3 com species.set_index("species_id").loc["3"] e levanta KeyError, mesmo existindo a espécie. Corrija e devolva uma linha com a coluna nome.',
          ['nome'],
          py`s = species.set_index('species_id')
resultado = pd.DataFrame({'nome': [s.loc[3, 'name']]})`,
          ['py.debug', 'py.select', 'py.dtypes'],
          [
            'O rótulo "3" (texto) e o rótulo 3 (número) são coisas diferentes para o índice.',
            'species_id é numérico, então o índice também é.',
            'Consulte com o número 3, sem aspas.',
          ],
          'loc procura o rótulo exato, inclusive o tipo. Se o índice é inteiro, "3" não o encontra. O mesmo vale para chaves de merge: int num lado e texto no outro quase nunca casam.',
          {
            starter: "s = species.set_index('species_id')\nresultado = pd.DataFrame({'nome': [s.loc['3', 'name']]})",
            errs: [[py`s = species.set_index('species_id')
resultado = pd.DataFrame({'nome': [s.loc[2, 'name']]})`, 'O número 2 é de outra espécie (Cogumelo-rubi). Consulte o rótulo 3.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M6: totais que não fecham
    // -----------------------------------------------------------------------
    {
      title: 'O Total Que Não Fecha',
      briefing: 'O sinal mais confiável de um bug é um total que não fecha: percentuais que não somam 100, partes que não somam o todo, contagens diferentes em duas telas. Reconciliar (comparar a soma das partes com o total) é a técnica que encontra o buraco.',
      difficulty: 'hard',
      exercises: [
        code(
          'O código inicial calcula a participação de cada cliente no valor dos pedidos ENTREGUES, mas os percentuais somam só 84,7%: o denominador inclui os pedidos não entregues. Corrija e devolva client e pct (0 a 100, 2 casas), de forma que a soma seja 100.',
          ['client', 'pct'],
          py`entregues = orders[orders['status'] == 'entregue']
por_cliente = entregues.groupby('client')['amount'].sum()
resultado = (por_cliente / por_cliente.sum() * 100).round(2).rename_axis('client').reset_index(name='pct')`,
          ['py.debug', 'py.share-of-total', 'py.validation'],
          [
            'Some os percentuais do resultado do código inicial: se não dá 100, o denominador não é o total do mesmo conjunto.',
            'O numerador usa só os pedidos entregues, e o denominador usa todos os pedidos.',
            'Use a soma dos próprios valores por cliente (os entregues) como denominador.',
          ],
          'O denominador precisa vir do mesmo conjunto do numerador. Depois da correção, a soma dos percentuais é 100 (a menos de arredondamento), o que vale como teste de reconciliação de qualquer participação.',
          {
            starter: "entregues = orders[orders['status'] == 'entregue']\npor_cliente = entregues.groupby('client')['amount'].sum()\nresultado = (por_cliente / orders['amount'].sum() * 100).round(2).rename_axis('client').reset_index(name='pct')",
            errs: [[py`entregues = orders[orders['status'] == 'entregue']
por_cliente = entregues.groupby('client')['amount'].sum()
resultado = (por_cliente / len(entregues) * 100).round(2).rename_axis('client').reset_index(name='pct')`, 'O denominador virou a quantidade de pedidos entregues (50), e não o valor total deles. Participação em valor divide valor por valor.']],
          },
        ),
        code(
          'O kg do caderno (sem cópias exatas, convertido com strip, vírgula vira ponto e coerce) soma 333,2 no total, mas a soma por mês só chega a 313,2: o groupby descarta os registros sem data. Corrija incluindo um grupo "sem data" e devolva mes e kg_total (soma por mês, com "sem data" para as datas vazias).',
          ['mes', 'kg_total'],
          py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m').fillna('sem data')
resultado = fl.groupby('mes', as_index=False).agg(kg_total=('kg', 'sum'))`,
          ['py.debug', 'py.nulls', 'py.validation'],
          [
            'Some os meses e compare com o total: faltam 20 kg. Que registros não pertencem a nenhum mês?',
            'O groupby ignora as chaves nulas por padrão: uma data vazia não vira grupo.',
            'Dê um rótulo aos nulos (fillna) antes de agrupar.',
          ],
          'O total por mês + "sem data" fecha com o total geral de 333,2. Reconciliar a soma das partes com o total é como se descobre grupos que o groupby descartou em silêncio.',
          {
            starter: "fl = field_log.drop_duplicates().copy()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nfl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m')\nresultado = fl.groupby('mes', as_index=False).agg(kg_total=('kg', 'sum'))",
            errs: [[py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m').fillna('sem data')
resultado = fl.groupby('mes', as_index=False).agg(kg_total=('kg', 'mean'))`, 'A agregação virou média, e não soma. O pedido é o kg total por mês.']],
          },
        ),
        pick(
          'A soma de value de harvests é 63.983,30, mas, depois de juntar com species (merge interno) para somar por categoria, o total das categorias é 62.848,85. A diferença, 1.134,45, é exatamente o valor das colheitas da espécie 13. O que explica isso?',
          [
            'O merge interno descartou as 3 colheitas cuja espécie não existe no catálogo',
            'O pandas arredonda para baixo ao somar categorias',
            'O value da espécie 13 está duplicado',
            'A soma por categoria ignora os valores maiores que 1.000',
          ],
          0,
          ['py.debug', 'py.merge-validate', 'py.validation'],
          [
            'Quando a diferença bate com o valor de um grupo específico, a causa é a perda daquele grupo.',
            'Qual tipo de merge só mantém linhas com par nas duas tabelas?',
            'A espécie 13 aparece em harvests mas não em species.',
          ],
          'A diferença exata de 1.134,45 identifica o culpado: as colheitas da espécie 13 sumiram no merge interno. Corrija com how="left" e uma categoria "sem catálogo", ou reporte o valor excluído separadamente.',
          [[1, 'Arredondamento causaria diferenças de centavos, e não um valor exato de uma espécie.'], [3, 'Somas por grupo não ignoram valores altos: não existe esse comportamento.']],
          { ctx: { table: { caption: 'Reconciliação', columns: ['Item', 'Valor'], rows: [['Soma de harvests', 63983.3], ['Soma por categoria (após merge)', 62848.85], ['Diferença', 1134.45], ['Valor da espécie 13', 1134.45]] } } },
        ),
        code(
          'Qual é o percentual de registros do caderno (sem cópias exatas) com nota "A" em quality? O código inicial divide por count() e devolve um percentual maior que o real, porque count() ignora os nulos de quality. Corrija para dividir pelo total de registros e devolva pct_a (2 casas).',
          ['pct_a'],
          py`fl = field_log.drop_duplicates()
resultado = pd.DataFrame({'pct_a': [round((fl['quality'] == 'A').sum() / len(fl) * 100, 2)]})`,
          ['py.debug', 'py.nulls', 'py.share-of-total'],
          [
            'O percentual depende de qual base se escolhe: registros com nota ou todos os registros.',
            'count() conta só os valores não nulos; len() conta as linhas.',
            'O enunciado fala de todos os registros: use len(fl) no denominador.',
          ],
          'Com count(), o denominador (41) deixa de fora os 7 registros sem nota e o percentual infla. Com len(), a base é o caderno todo (48). Deixe a base explícita no relatório: "% do total de registros" é diferente de "% dos registros avaliados".',
          {
            starter: "fl = field_log.drop_duplicates()\nresultado = pd.DataFrame({'pct_a': [round((fl['quality'] == 'A').sum() / fl['quality'].count() * 100, 2)]})",
            errs: [[py`fl = field_log.drop_duplicates()
resultado = pd.DataFrame({'pct_a': [round((fl['quality'] == 'A').sum() / len(field_log) * 100, 2)]})`, 'O denominador usou o caderno com as cópias exatas (53 linhas). A base correta é o caderno já sem cópias (48).']],
          },
        ),
        code(
          'O relatório arredonda o kg de cada colheita antes de somar e o total (kg_total) fica diferente do total verdadeiro. O código inicial faz harvests["kg"].round(0).sum(). Corrija para somar primeiro e arredondar só o resultado final (0 casas, como número inteiro) e devolva as colunas kg_total e erro_pct (quanto o cálculo antigo difere do correto, em percentual do correto, 2 casas, positivo ou negativo).',
          ['kg_total', 'erro_pct'],
          py`correto = round(harvests['kg'].sum())
antigo = harvests['kg'].round(0).sum()
resultado = pd.DataFrame({'kg_total': [correto], 'erro_pct': [round((antigo - correto) / correto * 100, 2)]})`,
          ['py.debug', 'py.validation', 'py.business-metric'],
          [
            'Arredondar muitos números pequenos antes de somar acumula erros de arredondamento.',
            'Some os valores exatos e arredonde só o resultado final.',
            'O erro percentual é (antigo - correto) / correto x 100, calculado com os dois totais.',
          ],
          'Arredondar cada linha antes de somar acumula erros que não se cancelam por completo. A regra geral: guarde a precisão máxima durante o cálculo e arredonde apenas na apresentação.',
          {
            errs: [[py`correto = harvests['kg'].round(0).sum()
antigo = harvests['kg'].round(0).sum()
resultado = pd.DataFrame({'kg_total': [correto], 'erro_pct': [round((antigo - correto) / correto * 100, 2)]})`, 'O "total correto" também foi arredondado por linha, então o erro sempre sai 0. O total correto soma os valores exatos e arredonda só no fim.']],
          },
        ),
        pick(
          'Um painel mostra 140 colheitas no total, mas a soma das colheitas por zona dá 139. Qual é a causa mais provável?',
          [
            'Uma colheita tem zone nula, e o groupby descarta chaves nulas por padrão',
            'O pandas conta uma colheita a menos por grupo',
            'A coluna zone tem valores demais',
            'O total de 140 está errado e o de 139 é o certo',
          ],
          0,
          ['py.debug', 'py.nulls', 'py.validation'],
          [
            'Diferenças pequenas e exatas em totais costumam vir de linhas que deixaram de entrar em algum grupo.',
            'O groupby ignora as linhas cuja chave é nula (dropna=True por padrão).',
            'Confira com df["zone"].isna().sum() ou use groupby(..., dropna=False).',
          ],
          'Se a soma das partes é menor que o total, há linhas fora dos grupos: chave nula descartada pelo groupby ou chave não casada em um merge. dropna=False no groupby mostra o grupo nulo e fecha a conta.',
          [[1, 'O pandas não perde linhas aleatoriamente: se falta uma, alguma regra (como o descarte de chaves nulas) a deixou de fora.'], [3, 'Sem investigar não dá para saber qual está certo: a reconciliação existe para achar a linha que falta.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M7: caça aos bugs
    // -----------------------------------------------------------------------
    {
      title: 'A Caça Final',
      briefing: 'Na vida real os bugs vêm em grupo: um script com vários defeitos pequenos, um nome que sombreia uma função, uma referência compartilhada. Aqui você junta tudo: leia, reproduza, isole e corrija um defeito de cada vez, conferindo o resultado a cada passo.',
      difficulty: 'hard',
      exercises: [
        code(
          'O script inicial deveria devolver o kg total do caderno por zona (sem cópias exatas, zona padronizada e kg numérico), mas tem três defeitos. Corrija todos e devolva zone e kg_total (2 casas).',
          ['zone', 'kg_total'],
          py`fl = field_log.drop_duplicates().copy()
fl['zone'] = (fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
              .replace({'B. Norte': 'Bosque Norte'}))
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl.groupby('zone', as_index=False).agg(kg_total=('kg', 'sum')).round(2)`,
          ['py.debug', 'py.text-clean', 'py.duplicates'],
          [
            'Reproduza o resultado do script e procure números repetidos ou zonas demais; cada sintoma aponta para um defeito.',
            'Os três defeitos: o resultado de drop_duplicates() é descartado, a zona não é padronizada e a conversão do kg ignora a vírgula decimal e os espaços.',
            'Corrija um de cada vez e confira a saída depois de cada correção.',
          ],
          'Com a limpeza completa, aparecem as quatro zonas e os totais refletem todos os pesos válidos. Quando um script tem vários defeitos, corrigir um por vez, conferindo a saída, impede que um conserto mascare outro.',
          {
            starter: "fl = field_log\nfl.drop_duplicates()\nfl['zone'] = fl['zone'].str.strip()\nfl['kg'] = pd.to_numeric(fl['kg'], errors='coerce')\nresultado = fl.groupby('zone', as_index=False).agg(kg_total=('kg', 'sum')).round(2)",
            errs: [[py`fl = field_log.drop_duplicates().copy()
fl['zone'] = fl['zone'].str.strip().str.title()
fl['kg'] = pd.to_numeric(fl['kg'], errors='coerce')
resultado = fl.groupby('zone', as_index=False).agg(kg_total=('kg', 'sum')).round(2)`, 'Faltou tratar "B. Norte" e os espaços duplos na zona, e a conversão do kg continua sem tratar a vírgula decimal e os espaços nas pontas: pesos válidos viram nulos.']],
          },
        ),
        code(
          'O script inicial deveria calcular, por cliente, o percentual de pedidos ENTREGUES que levaram mais de 12 dias (delivered_on - ordered_on), mas quebra com TypeError e, depois de consertado, usa o denominador errado. Corrija e devolva client e pct_atrasado (0 a 100, 2 casas).',
          ['client', 'pct_atrasado'],
          py`entregues = orders[orders['status'] == 'entregue'].copy()
entregues['dias'] = (entregues['delivered_on'] - entregues['ordered_on']).dt.days
entregues['atrasado'] = entregues['dias'] > 12
resultado = (entregues.groupby('client')['atrasado'].mean() * 100).round(2).rename_axis('client').reset_index(name='pct_atrasado')`,
          ['py.debug', 'py.date-math', 'py.business-metric'],
          [
            'A diferença entre duas datas é um intervalo (Timedelta), e não um número: não dá para compará-lo com 12.',
            '.dt.days transforma o intervalo em dias inteiros. O denominador deve ser os pedidos entregues de cada cliente.',
            'A média de uma máscara booleana por cliente já é a proporção de atrasados entre os entregues.',
          ],
          'Dois defeitos em um script: o tipo (Timedelta contra inteiro) e a base do percentual (todos os pedidos do cliente em vez dos entregues). A média da máscara por grupo resolve o segundo de forma natural.',
          {
            starter: "dias = orders['delivered_on'] - orders['ordered_on']\norders['atrasado'] = dias > 12\nr = orders.groupby('client')['atrasado'].sum() / len(orders) * 100\nresultado = r.round(2).rename_axis('client').reset_index(name='pct_atrasado')",
            errs: [[py`orders['dias'] = (orders['delivered_on'] - orders['ordered_on']).dt.days
orders['atrasado'] = orders['dias'] > 12
resultado = (orders.groupby('client')['atrasado'].mean() * 100).round(2).rename_axis('client').reset_index(name='pct_atrasado')`, 'O tipo foi consertado, mas a base continua errada: os pedidos não entregues (sem data) entraram no denominador e contam como "não atrasados". Filtre os entregues primeiro.']],
          },
        ),
        pick(
          'Depois de um merge, a nova coluna "preco_kg" aparece com 100% de nulos, e nenhum erro foi levantado. Qual é a causa mais provável?',
          [
            'As chaves do merge não casaram (por exemplo, tipos ou espaços diferentes) em um merge à esquerda, então todas as linhas ficaram sem par',
            'O pandas não suporta colunas de preço',
            'Houve um erro de memória',
            'O merge é à direita, então nunca há nulos',
          ],
          0,
          ['py.debug', 'py.merge-validate'],
          [
            'Um merge à esquerda mantém todas as linhas da esquerda, preenchendo com nulo o que não encontra.',
            '100% de nulos significa que nenhuma chave casou, e não que uma ou outra falhou.',
            'Compare tipo e formato das chaves dos dois lados e use indicator=True para auditar.',
          ],
          'Em um left join, chaves que nunca casam deixam a coluna da direita toda nula sem aviso. O diagnóstico é comparar os dtypes e os valores das chaves (strip, maiúsculas, int contra str) e confirmar com indicator=True.',
          [[1, 'O pandas trabalha com qualquer coluna numérica. O problema está no casamento das chaves.'], [3, 'Merge à direita também gera nulos, no lado esquerdo, quando as chaves não casam.']],
        ),
        code(
          'Escreva quatro checagens para a tabela limpo (já montada no código inicial, de forma parcial): "log_id único" (nenhum log_id repetido), "kg preenchido" (nenhum kg nulo), "kg entre 0 e 50" (para os kg preenchidos) e "zona oficial" (todas as zonas entre as 4 oficiais). Devolva, em uma coluna e nesta ordem, os nomes das checagens que FALHAM.',
          ['valor'],
          py`${LIMPO_PARCIAL}
oficiais = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
checagens = [
    ('log_id único', limpo['log_id'].is_unique),
    ('kg preenchido', bool(limpo['kg'].notna().all())),
    ('kg entre 0 e 50', bool(limpo['kg'].dropna().between(0, 50).all())),
    ('zona oficial', bool(limpo['zone'].isin(oficiais).all())),
]
resultado = [nome for nome, ok in checagens if not ok]`,
          ['py.debug', 'py.validation', 'py.comprehension'],
          [
            'Cada checagem é uma pergunta de sim ou não sobre a tabela inteira: todos os valores passam?',
            'all() resume uma máscara, e is_unique resume duplicatas de uma coluna. Para o kg entre 0 e 50, descarte antes os nulos.',
            'Guarde pares (nome, passou) e devolva só os nomes em que passou é falso.',
          ],
          'A limpeza parcial deixou dois problemas que as checagens apontam: há kg nulo (os "n/d" e vazios) e restam zonas fora do padrão ("B. Norte", "Vale  Sombrio"). Escrever checagens depois de limpar é o que transforma "acho que está limpo" em "provei que está limpo".',
          {
            starter: `${LIMPO_PARCIAL}\noficiais = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']\nchecagens = [\n    ('log_id único', ...),\n    ('kg preenchido', ...),\n    ('kg entre 0 e 50', ...),\n    ('zona oficial', ...),\n]\nresultado = ...`,
            errs: [[py`${LIMPO_PARCIAL}
oficiais = ['Bosque Norte', 'Vale Sombrio', 'Clareira Dourada', 'Pântano Antigo']
checagens = [
    ('log_id único', limpo['log_id'].is_unique),
    ('kg preenchido', bool(limpo['kg'].notna().all())),
    ('kg entre 0 e 50', bool(limpo['kg'].between(0, 50).all())),
    ('zona oficial', bool(limpo['zone'].isin(oficiais).all())),
]
resultado = [nome for nome, ok in checagens if not ok]`, 'A checagem "kg entre 0 e 50" falhou também, porque between devolve False para os nulos. Ela deve valer só para os kg preenchidos: descarte os nulos antes.']],
          },
        ),
        code(
          'O script inicial chama a soma de "sum" e depois tenta usar a função sum(), que levanta TypeError ("numpy.float64 object is not callable"). Corrija o nome da variável e devolva uma linha com media_kg (kg total / número de colheitas) e total_value (soma de value usando a função sum do Python sobre a coluna), ambos com 2 casas.',
          ['media_kg', 'total_value'],
          py`total_kg = harvests['kg'].sum()
media = total_kg / len(harvests)
total_value = sum(harvests['value'])
resultado = pd.DataFrame({'media_kg': [round(media, 2)], 'total_value': [round(total_value, 2)]})`,
          ['py.debug', 'py.functions', 'py.types'],
          [
            'Releia o erro: um número está sendo chamado como se fosse função.',
            'Dar o nome sum a uma variável apaga a função sum do Python naquele código.',
            'Renomeie a variável (por exemplo, total_kg) e mantenha a função sum() intacta.',
          ],
          'Nomes de variáveis que coincidem com funções do Python (sum, max, min, list, id, input) sombreiam a função original. Escolha nomes descritivos como total_kg e evite o problema.',
          {
            starter: "sum = harvests['kg'].sum()\nmedia = sum / len(harvests)\ntotal_value = sum(harvests['value'])\nresultado = pd.DataFrame({'media_kg': [round(media, 2)], 'total_value': [round(total_value, 2)]})",
            errs: [[py`total_kg = harvests['kg'].sum()
media = total_kg / len(harvests)
total_value = harvests['value'].sum() / 2
resultado = pd.DataFrame({'media_kg': [round(media, 2)], 'total_value': [round(total_value, 2)]})`, 'total_value saiu dividido por 2. Somar a coluna value inteira, sem divisões, é o pedido.']],
          },
        ),
        num(
          'No código abaixo, qual é o tamanho (len) da lista a ao final?',
          [4],
          ['py.debug', 'py.lists', 'py.interpretation'],
          [
            'Atribuir uma lista a outra variável não cria uma cópia: as duas variáveis apontam para o mesmo objeto.',
            'append em b altera a lista que a também enxerga. copy() cria um objeto separado.',
            'Conte os elementos de a: três iniciais mais os acrescentados por um objeto compartilhado.',
          ],
          'b = a faz as duas variáveis apontarem para a mesma lista, então b.append(4) altera a. c = a.copy() é uma lista independente: o 5 só entra em c. Resultado: a = [1, 2, 3, 4], tamanho 4. É o mesmo mecanismo do DataFrame que muda dentro de uma função.',
          [[3, 'O append em b também alterou a, porque b e a são a mesma lista.'], [5, 'O 5 foi acrescentado a c, uma cópia independente. A lista a não recebeu esse elemento.']],
          { ctx: snippet("a = [1, 2, 3]\nb = a\nb.append(4)\nc = a.copy()\nc.append(5)") },
        ),
      ],
    },
  ],
  exam: [
    q('Em um traceback, onde ficam o tipo e a mensagem do erro?', ['Na última linha', 'Na primeira linha', 'Na linha do meio', 'Não são mostrados'], 0, 'ler o traceback', 'A última linha traz o tipo (KeyError, TypeError...) e a mensagem. A linha de código do usuário mais próxima do fim aponta onde o erro aconteceu.'),
    q('Um KeyError em df["Valor"] quando a coluna se chama "valor" indica...', ['diferença de maiúsculas/minúsculas no nome da coluna', 'dados corrompidos', 'falta de memória', 'um erro do Python'], 0, 'KeyError', 'Os nomes de colunas distinguem maiúsculas de minúsculas. Conferir df.columns revela a grafia certa.'),
    q('Por que df[df.a > 1 and df.b < 5] levanta ValueError?', ['and exige um valor verdadeiro/falso único, e uma Series tem um por linha', 'Porque df.a é inválido', 'Porque a precedência está errada nas colunas', 'Porque df.b tem nulos'], 0, 'and versus &', 'Use & (e) e | (ou) entre máscaras, com parênteses em cada condição.'),
    q('df[df.zone == "X"]["kg"] = 0 não altera df. Qual é a forma correta?', ['df.loc[df.zone == "X", "kg"] = 0', 'df[df.zone == "X"].kg == 0', 'df.kg[df.zone == "X"].zero()', 'df.set(kg=0)'], 0, 'atribuição encadeada', 'A atribuição encadeada altera uma cópia temporária. .loc seleciona e atribui no mesmo objeto.'),
    q('df.drop_duplicates() foi chamado sem atribuir o resultado. O que acontece com df?', ['Nada: o método devolve uma nova tabela, que é descartada', 'df fica sem duplicatas', 'O pandas levanta erro', 'df é esvaziado'], 0, 'métodos que devolvem cópia', 'A maioria dos métodos do pandas devolve um novo objeto. Sem atribuição, o trabalho se perde sem erro.'),
    q('sort_values(..., inplace=True) devolve...', ['None', 'a tabela ordenada', 'uma cópia', 'True'], 0, 'inplace', 'Com inplace=True o objeto é alterado e o retorno é None. Por isso encadear .head() depois provoca AttributeError.'),
    q('Ao atribuir uma Series a uma coluna, o pandas casa as linhas por...', ['rótulo do índice', 'posição', 'ordem alfabética', 'valor'], 0, 'alinhamento de índice', 'Com Series, o alinhamento é por rótulo. Com lista ou array, é por posição. Por isso filtrar e ordenar sem refazer o índice pode produzir resultados inesperados.'),
    q('Qual opção do pd.concat evita rótulos de índice repetidos?', ['ignore_index=True', 'sort=True', 'axis=0', 'verify=True'], 0, 'concat e índice', 'ignore_index=True renumera o resultado de 0 a n-1. Sem ele, os rótulos de cada tabela são mantidos e podem se repetir.'),
    q('Depois de um merge, o número de linhas cresceu. Qual é a causa mais comum?', ['Chave repetida na tabela da direita (fan-out)', 'Colunas demais', 'Nulos na esquerda', 'Uso de how="left"'], 0, 'fan-out', 'Cada linha da esquerda casa com todas as linhas da direita que têm a mesma chave. validate="m:1" faz o pandas avisar.'),
    q('Qual parâmetro mostra, linha a linha, se um merge encontrou par?', ['indicator=True', 'validate="1:1"', 'suffixes', 'sort=True'], 0, 'indicator', 'indicator=True cria a coluna _merge (both, left_only, right_only), útil para auditar chaves sem par.'),
    q('Uma coluna de números lida como texto, quando somada, produz...', ['a concatenação dos textos', 'a soma correta', 'um erro sempre', 'zero'], 0, 'tipos', 'A "soma" de strings é a concatenação. df.dtypes (object) denuncia o problema, e astype(float) ou to_numeric corrige.'),
    q('Por que 50 // 60 * 100 devolve 0?', ['// é divisão inteira e descarta as casas decimais', 'Porque 50 é menor que 60 e o Python não divide', 'Porque * tem precedência sobre //', 'Porque 100 é muito grande'], 0, 'divisão inteira', '50 // 60 é 0. Use / para divisão real.'),
    q('Qual abordagem é adequada para comparar floats calculados e arredondados?', ['np.isclose com tolerância', '==', 'is', 'in'], 0, 'comparar floats', 'Floats raramente são exatamente iguais depois de contas e arredondamentos. Compare com uma tolerância pequena.'),
    q('A soma das partes por grupo é menor que o total geral. Qual é uma causa comum?', ['Chaves nulas descartadas pelo groupby ou linhas perdidas num merge interno', 'O pandas sempre perde uma linha por grupo', 'A soma de partes é por definição menor', 'Colunas duplicadas'], 0, 'reconciliação', 'Reconciliar partes com o total aponta linhas que ficaram fora: groupby descarta chaves nulas e o merge interno descarta linhas sem par.'),
  ],
  boss: {
    id: 'py-debug-boss',
    kind: 'python',
    name: 'O Verme da Casca',
    epithet: 'Aquele que Corrói em Silêncio',
    theme: 'Bugs silenciosos: atribuições perdidas, índices desalinhados, fan-out, tipos e totais que não fecham',
    artKey: 'wraith:python:bug',
    dataset: F,
    difficulty: 'hard',
    xpReward: 330,
    coinReward: 125,
    description: 'Um verme pálido que vive sob a casca da árvore e rói o código sem fazer barulho. Nenhum erro vermelho o denuncia: só um total que não fecha.',
    lore: 'O Verme da Casca nunca derruba o programa. Ele muda um número, uma linha, uma ordem, e deixa o Conselho decidir com base na mentira. Só se rende diante de quem reproduz o defeito, isola a causa e prova a correção.',
    problem: `O Verme deixou cinco trechos defeituosos (em "Contexto"). Entregue o resultado CORRETO de cada um:

• Por colheita (harvest_id): a posição no ranking de value (1 = a mais valiosa) das 5 primeiras colheitas, com a posição atribuída à tabela ordenada.
• Uma linha (uma coluna): quantas colheitas, depois de zerar o value das colheitas da espécie 13 com .loc, têm value zero.
• Uma linha (duas colunas pedidos e valor): o número de pedidos e a soma de amount de orders depois do merge com a lista de contatos, ficando com uma linha por cliente em contatos (o primeiro responsável).
• Por mês (mes, texto AAAA-MM, "sem data" para registros sem data): o kg total do caderno (sem cópias exatas, kg convertido com strip, vírgula vira ponto e coerce).
• Uma linha (uma coluna): o percentual (0 a 100, 2 casas) de pedidos entregues sobre todos os pedidos de orders.`,
    context: {
      code: {
        language: 'python',
        source: `# 1. ranking
ordenado = harvests.sort_values('value', ascending=False)
harvests['posicao'] = range(1, len(ordenado) + 1)

# 2. zerar espécie 13
harvests[harvests['species_id'] == 13]['value'] = 0

# 3. merge com contatos
${CONTATOS}
m = orders.merge(contatos, on='client')

# 4. kg por mês
fl = field_log.drop_duplicates().copy()
fl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m')
fl.groupby('mes')['kg'].sum()

# 5. percentual de entregues
pct = (orders['status'] == 'entregue').sum() // len(orders) * 100`,
      },
    },
    objectives: [
      { id: 'py-debug-boss-ranking', label: 'O ranking embaralhado', description: 'posicao (1 a 5) das 5 colheitas mais valiosas.', damage: 20, mode: 'column', keyColumns: ['harvest_id'], skill: 'Índice e posição', recoveryStage: 'py-debug', solution: py`ordenado = harvests.sort_values('value', ascending=False).copy()
ordenado['posicao'] = range(1, len(ordenado) + 1)
resultado = ordenado.head(5)[['harvest_id', 'posicao']].rename(columns={'posicao': 'v'})`, solutionColumn: 'v' },
      { id: 'py-debug-boss-zerar', label: 'A atribuição perdida', description: 'Colheitas com value zero depois do .loc.', damage: 20, mode: 'resultset', skill: 'Atribuição com .loc', recoveryStage: 'py-debug', solution: py`harvests.loc[harvests['species_id'] == 13, 'value'] = 0
resultado = pd.DataFrame({'zeradas': [int((harvests['value'] == 0).sum())]})` },
      { id: 'py-debug-boss-merge', label: 'O merge que dobra', description: 'pedidos e valor depois de deduplicar os contatos.', damage: 20, mode: 'resultset', skill: 'Fan-out', recoveryStage: 'py-debug', solution: py`${CONTATOS}
m = orders.merge(contatos.drop_duplicates('client'), on='client')
resultado = pd.DataFrame({'pedidos': [len(m)], 'valor': [round(m['amount'].sum(), 2)]})` },
      { id: 'py-debug-boss-meses', label: 'Os meses que faltam', description: 'kg total por mês, com "sem data".', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Reconciliar totais', recoveryStage: 'py-debug', solution: py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m').fillna('sem data')
resultado = fl.groupby('mes', as_index=False).agg(v=('kg', 'sum'))`, solutionColumn: 'v' },
      { id: 'py-debug-boss-pct', label: 'A divisão que zera', description: 'Percentual de pedidos entregues.', damage: 20, mode: 'resultset', skill: 'Divisão inteira', recoveryStage: 'py-debug', solution: py`pct = (orders['status'] == 'entregue').sum() / len(orders) * 100
resultado = pd.DataFrame({'pct': [round(pct, 2)]})` },
    ],
    hints: bossHints(
      ['Reproduza e confira', 'Rode cada trecho defeituoso e compare com o que deveria sair: um ranking que não começa na colheita mais cara, um total que não muda, mais linhas que antes, meses que não somam, um percentual igual a zero.'],
      ['Causas conhecidas', 'Atribuição encadeada perde a alteração (use .loc); sequências atribuídas por posição precisam da tabela ordenada; chave repetida na direita multiplica linhas; groupby descarta chaves nulas; // é divisão inteira.'],
      ['Reconcilie', 'Depois de corrigir, confira: o ranking começa na colheita 140? Os pedidos voltam a 60? Os meses + "sem data" somam 333,2 kg? O percentual dá 83,33?'],
      ['Solução parcial', "ordenado = harvests.sort_values('value', ascending=False).copy()\nordenado['posicao'] = range(1, len(ordenado) + 1)\nresultado = ordenado.head(5)[['harvest_id', 'posicao']]"],
    ),
  },
}

export default stage
