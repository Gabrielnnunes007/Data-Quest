import type { NewStage } from './helpers.ts'
import { F, bossHints, code, num, pick, py, q, snippet } from './py-kit.ts'

/**
 * py-pipeline (avancado): pipelines de dados. Etapas pequenas e testáveis,
 * encadeadas com pipe, parametrizadas para reuso, com validações nas
 * fronteiras, registro do que cada etapa fez e um fluxo completo do caderno
 * de campo até o relatório.
 */

// Etapas reutilizadas nos exercícios (cada uma recebe e devolve um DataFrame).
const DEDUP = py`def remove_duplicadas(df):
    return df.drop_duplicates()`

const TEXTO = py`def padroniza_texto(df):
    df = df.copy()
    df['collector'] = df['collector'].str.strip().str.title()
    df['species'] = df['species'].str.strip().str.capitalize()
    z = df['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
    df['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
    return df`

const KG = py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df`

const ETAPAS = `${DEDUP}\n\n${TEXTO}\n\n${KG}`

const stage: NewStage = {
  id: 'py-pipeline',
  name: 'PIPELINES',
  subtitle: 'A Esteira da Clareira',
  description: 'Monte pipelines de dados confiáveis: etapas pequenas que recebem e devolvem DataFrames, encadeadas com pipe, parametrizadas para reuso, validadas nas fronteiras e registradas para que qualquer número possa ser explicado depois.',
  narrative: 'No centro da clareira, os alquimistas montaram uma esteira: o saco de ervas entra sujo numa ponta e sai pesado, etiquetado e conferido na outra. Cada estação faz uma coisa só e entrega o lote para a próxima. Quando uma estação falha, a esteira inteira para e o aviso diz exatamente onde. É a esteira que faz o relatório de segunda-feira sair igual ao de sexta, não importa quem apertou o botão.',
  artKey: 'link',
  published: true,
  xpReward: 160,
  coinReward: 56,
  missions: [
    // -----------------------------------------------------------------------
    // M1: etapas pequenas
    // -----------------------------------------------------------------------
    {
      title: 'Etapas Pequenas',
      briefing: 'Um pipeline é uma sequência de etapas, e cada etapa é uma função que recebe um DataFrame e devolve outro. Etapas pequenas, com um único propósito, que não alteram o argumento e sempre devolvem algo, podem ser testadas uma a uma e trocadas de lugar sem medo.',
      difficulty: 'medium',
      exercises: [
        code(
          'Escreva a etapa converte_kg(df): devolve uma cópia de df com a coluna kg convertida para número (vírgula decimal aceita, espaços ignorados, valores impossíveis viram nulo). Aplique-a ao field_log bruto e devolva uma linha com validos (kg preenchido) e nulos (kg ausente).',
          ['validos', 'nulos'],
          py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

lote = converte_kg(field_log)
resultado = pd.DataFrame({'validos': [int(lote['kg'].notna().sum())], 'nulos': [int(lote['kg'].isna().sum())]})`,
          ['py.pipeline', 'py.functions', 'py.type-convert'],
          [
            'Duas coisas atrapalham a leitura do kg no caderno: o separador decimal e os textos que não são número.',
            'str.replace troca a vírgula por ponto; pd.to_numeric com errors="coerce" transforma o que não converte em nulo.',
            'Dentro da função, trabalhe em df.copy() e termine com return df; depois conte notna() e isna() da coluna.',
          ],
          'A etapa faz uma coisa só (converter kg), não mexe no field_log original e devolve o resultado. Contar válidos e nulos depois dela é o primeiro teste: 48 registros têm peso e 5 não (3 "n/d" e 2 vazios).',
          { errs: [[py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip(), errors='coerce')
    return df

lote = converte_kg(field_log)
resultado = pd.DataFrame({'validos': [int(lote['kg'].notna().sum())], 'nulos': [int(lote['kg'].isna().sum())]})`, 'Sem trocar a vírgula por ponto, valores como "4,1" viram nulo e a contagem de válidos cai. Ajuste o separador antes de converter.']] },
        ),
        pick(
          'Uma etapa de pipeline limpa o texto da coluna zone. Qual desenho torna a etapa mais segura de reutilizar?',
          [
            'Receber o DataFrame, trabalhar em uma cópia e devolver a cópia alterada',
            'Alterar o DataFrame recebido no lugar e não devolver nada',
            'Alterar uma variável global chamada tabela, sem receber argumentos',
            'Imprimir o resultado na tela para o próximo passo copiar',
          ],
          0,
          ['py.pipeline', 'py.functions'],
          [
            'Pense em quem chama a função: o que ele espera receber de volta para passar à etapa seguinte?',
            'Uma etapa que altera o argumento tem efeito colateral, e quem a chamou pode nem perceber.',
            'Receber e devolver DataFrames permite encadear etapas e testar cada uma isoladamente.',
          ],
          'Entrar um DataFrame, sair outro, sem efeitos colaterais: é o contrato que permite encadear, testar e reordenar etapas. Variáveis globais e impressões na tela quebram o encadeamento.',
          [[1, 'Alterar no lugar e não devolver nada impede o encadeamento (a etapa seguinte receberia None) e muda a tabela do chamador.'], [2, 'Com variável global a função depende de algo invisível; trocar a tabela exigiria reescrever a função.']],
        ),
        code(
          'Escreva a etapa padroniza_zona(df) que devolve uma cópia de df com zone sem espaços sobrando, com cada palavra capitalizada e com "B. Norte" trocado por "Bosque Norte". Aplique ao field_log e devolva, para cada zona resultante, quantos registros ela tem (colunas zone e registros).',
          ['zone', 'registros'],
          py`def padroniza_zona(df):
    df = df.copy()
    z = df['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
    df['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
    return df

lote = padroniza_zona(field_log)
resultado = lote.groupby('zone', as_index=False).agg(registros=('log_id', 'count'))`,
          ['py.pipeline', 'py.text-clean', 'py.groupby'],
          [
            'Se a limpeza estiver completa, o caderno inteiro deve cair em exatamente quatro zonas.',
            'Espaços duplicados dentro do nome e a abreviação "B. Norte" são dois problemas separados.',
            'str.replace com regex junta espaços repetidos; replace com um dicionário troca a abreviação por inteiro.',
          ],
          'Depois da etapa o caderno cai nas quatro zonas oficiais (Bosque Norte 15, Clareira Dourada 14, Pântano Antigo 16 e Vale Sombrio 8 registros, contando as duplicatas ainda não removidas). A contagem por zona é o teste natural da etapa.',
          { errs: [[py`def padroniza_zona(df):
    df = df.copy()
    df['zone'] = df['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
    return df

lote = padroniza_zona(field_log)
resultado = lote.groupby('zone', as_index=False).agg(registros=('log_id', 'count'))`, 'Sem trocar "B. Norte" por "Bosque Norte", aparece uma quinta zona que não existe. A abreviação precisa ser corrigida.']] },
        ),
        code(
          'A etapa abaixo calcula tudo certo, mas esqueceu de devolver o resultado, e a linha final dá erro. Corrija a função e devolva uma linha com a coluna linhas (quantos registros o lote tem).',
          ['linhas'],
          py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

lote = converte_kg(field_log)
resultado = pd.DataFrame({'linhas': [len(lote)]})`,
          ['py.pipeline', 'py.debug', 'py.functions'],
          [
            'A mensagem de erro fala em len() de algo que não tem tamanho: o que a função devolveu?',
            'Uma função Python sem return devolve None.',
            'Termine a função com return df, no nível de indentação do corpo da função.',
          ],
          'Etapas sem return são o erro mais comum ao montar pipelines: a etapa seguinte recebe None e tudo quebra com mensagens confusas. Com return df, o lote mantém as 53 linhas (esta etapa não remove nada).',
          {
            starter: "def converte_kg(df):\n    df = df.copy()\n    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')\n\nlote = converte_kg(field_log)\nresultado = pd.DataFrame({'linhas': [len(lote)]})",
            errs: [[py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df.dropna()

lote = converte_kg(field_log)
resultado = pd.DataFrame({'linhas': [len(lote)]})`, 'O dropna() removeu linhas que a etapa não deveria tocar (a conversão não descarta registros). Só devolva df.']],
          },
        ),
        code(
          'Teste a etapa com uma amostra pequena antes de confiar nela. Crie o DataFrame amostra com a coluna kg = ["4,1", " 7.5", "n/d"], aplique a etapa converte_kg (você escreve) e devolva uma linha com soma (soma dos kg válidos) e nulos (quantos ficaram sem valor).',
          ['soma', 'nulos'],
          py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

amostra = pd.DataFrame({'kg': ['4,1', ' 7.5', 'n/d']})
saida = converte_kg(amostra)
resultado = pd.DataFrame({'soma': [round(saida['kg'].sum(), 2)], 'nulos': [int(saida['kg'].isna().sum())]})`,
          ['py.pipeline', 'py.validation', 'py.type-convert'],
          [
            'Uma amostra de três linhas é pequena o bastante para você prever o resultado de cabeça.',
            'Cada linha da amostra exercita um caso: vírgula, espaço sobrando e texto sem número.',
            'Depois da conversão, sum() ignora nulos e isna().sum() conta os que falharam.',
          ],
          'Testar com poucas linhas conhecidas é o jeito mais barato de validar uma etapa: 4,1 + 7,5 = 11,6, e "n/d" vira o único nulo. Se a conta fechar na amostra, a etapa está pronta para o caderno inteiro.',
          { errs: [[py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip(), errors='coerce')
    return df

amostra = pd.DataFrame({'kg': ['4,1', ' 7.5', 'n/d']})
saida = converte_kg(amostra)
resultado = pd.DataFrame({'soma': [round(saida['kg'].sum(), 2)], 'nulos': [int(saida['kg'].isna().sum())]})`, 'A vírgula não foi tratada: "4,1" virou nulo, a soma ficou em 7,5 e os nulos em 2. O teste da amostra serviu justamente para pegar isso.']] },
        ),
        pick(
          'Seu pipeline tem as etapas remove_duplicadas, padroniza_texto e converte_kg, cada uma recebendo e devolvendo um DataFrame. Qual vantagem isso traz em comparação a um script de 40 linhas sequenciais?',
          [
            'Cada etapa pode ser testada, reordenada e reaproveitada em outra tabela sem reescrever o resto',
            'O código roda muito mais rápido porque funções são sempre otimizadas',
            'O pandas deixa de alterar dados e passa a só ler',
            'Não é mais necessário conferir o resultado',
          ],
          0,
          ['py.pipeline', 'py.interpretation'],
          [
            'A vantagem está na manutenção, e não na velocidade de execução.',
            'Uma função com entrada e saída bem definidas pode ser exercitada separadamente.',
            'Pense no que acontece quando um dia chegar outra tabela com os mesmos defeitos.',
          ],
          'Etapas nomeadas documentam a intenção (o nome diz o que faz), permitem testes isolados e reaproveitamento. Funções não aceleram o código por si, não impedem alterações nos dados e nunca dispensam a conferência.',
          [[1, 'Funções não deixam o código mais rápido; o ganho é de organização e confiabilidade.'], [3, 'Ao contrário: com etapas separadas é mais fácil e mais importante conferir o resultado de cada uma.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M2: encadeando com pipe
    // -----------------------------------------------------------------------
    {
      title: 'Encadeando com pipe',
      briefing: 'df.pipe(f) equivale a f(df) e permite escrever as etapas na ordem em que acontecem, da esquerda para a direita, em vez de funções aninhadas de dentro para fora. Com argumentos extras, assign e parênteses para quebrar linhas, a cadeia vira uma receita legível.',
      difficulty: 'medium',
      exercises: [
        code(
          'Com as etapas remove_duplicadas e converte_kg (você escreve), monte a cadeia field_log.pipe(remove_duplicadas).pipe(converte_kg) e devolva uma linha com registros (linhas do resultado) e kg_total (soma de kg, 2 casas).',
          ['registros', 'kg_total'],
          py`${DEDUP}

${KG}

limpo = field_log.pipe(remove_duplicadas).pipe(converte_kg)
resultado = pd.DataFrame({'registros': [len(limpo)], 'kg_total': [round(limpo['kg'].sum(), 2)]})`,
          ['py.pipeline', 'py.duplicates', 'py.type-convert'],
          [
            'A ordem das chamadas na cadeia é a ordem em que as etapas acontecem.',
            'pipe(f) recebe o DataFrame atual e passa para f como primeiro argumento.',
            'Encadeie as duas etapas a partir de field_log e calcule len e a soma do resultado final.',
          ],
          'A cadeia lê-se como uma receita: tire as duplicatas, depois converta o peso. O resultado tem 48 registros e 333,2 kg. Sem a etapa de duplicatas, os registros repetidos inflariam o total.',
          { errs: [[py`${KG}

limpo = field_log.pipe(converte_kg)
resultado = pd.DataFrame({'registros': [len(limpo)], 'kg_total': [round(limpo['kg'].sum(), 2)]})`, 'A etapa de duplicatas ficou de fora da cadeia: o lote tem 53 registros e o peso das linhas repetidas foi contado duas vezes.']] },
        ),
        pick(
          'Sendo acima(df, coluna, limite) uma função que devolve as linhas com df[coluna] > limite, qual expressão é equivalente a acima(harvests, "kg", 10)?',
          [
            'harvests.pipe(acima, "kg", 10)',
            'harvests.pipe(acima("kg", 10))',
            'harvests.acima("kg", 10)',
            'acima.pipe(harvests, "kg", 10)',
          ],
          0,
          ['py.pipeline', 'py.functions'],
          [
            'pipe é um método do DataFrame, e a função é o primeiro argumento dele.',
            'Os argumentos extras vão depois da função, e o DataFrame entra automaticamente como primeiro argumento dela.',
            'pipe(f, a, b) chama f(df, a, b).',
          ],
          'df.pipe(f, a, b) chama f(df, a, b). A segunda opção chamaria acima("kg", 10) antes do pipe (faltando o df) e daria erro; o DataFrame não tem um método acima, e funções não têm método pipe.',
          [[1, 'acima("kg", 10) seria executada antes do pipe, sem o DataFrame. Argumentos extras ficam fora do parêntese da função.'], [2, 'DataFrame não tem um método chamado acima; é preciso passar a função para o pipe.']],
        ),
        code(
          'Escreva acima(df, coluna, limite), que devolve as linhas de df com df[coluna] maior que limite, e use harvests.pipe(acima, "kg", 10). Devolva uma linha com colheitas (quantas passaram) e valor_total (soma de value, 2 casas).',
          ['colheitas', 'valor_total'],
          py`def acima(df, coluna, limite):
    return df[df[coluna] > limite]

pesadas = harvests.pipe(acima, 'kg', 10)
resultado = pd.DataFrame({'colheitas': [len(pesadas)], 'valor_total': [round(pesadas['value'].sum(), 2)]})`,
          ['py.pipeline', 'py.functions', 'py.mask'],
          [
            'A função precisa de três entradas: a tabela, o nome da coluna e o limite.',
            'O nome da coluna chega como texto, então df[coluna] seleciona a coluna certa.',
            'Chame pipe(acima, "kg", 10) e some as colheitas que sobraram.',
          ],
          'Parametrizar coluna e limite deixa a mesma etapa servir para qualquer filtro numérico. São 50 colheitas acima de 10 kg, somando 33.324,96.',
          { errs: [[py`def acima(df, coluna, limite):
    return df[df[coluna] < limite]

pesadas = harvests.pipe(acima, 'kg', 10)
resultado = pd.DataFrame({'colheitas': [len(pesadas)], 'valor_total': [round(pesadas['value'].sum(), 2)]})`, 'O sinal ficou invertido: a etapa devolveu as colheitas ABAIXO do limite. Use > para "acima".']] },
        ),
        code(
          'Reescreva como uma única cadeia (com parênteses): crie preco_kg = value / kg em cada colheita de harvests, agrupe por zone e devolva zone e preco_medio, a média dos preços por kg das colheitas da zona (2 casas).',
          ['zone', 'preco_medio'],
          py`resultado = (
    harvests
    .assign(preco_kg=lambda d: d['value'] / d['kg'])
    .groupby('zone', as_index=False)
    .agg(preco_medio=('preco_kg', 'mean'))
    .round(2)
)`,
          ['py.pipeline', 'py.new-columns', 'py.named-agg'],
          [
            'O preço por kg precisa existir em cada linha antes do agrupamento, e a média é da coluna nova.',
            'assign cria colunas sem alterar a tabela original e funciona no meio de uma cadeia.',
            'Dentro do assign use lambda d: d["value"] / d["kg"] para enxergar o DataFrame atual da cadeia.',
          ],
          'A média dos preços por kg de cada colheita é diferente do preço ponderado (soma do valor dividida pela soma dos kg): uma colheita de 0,5 kg pesa tanto quanto uma de 12 kg. A pergunta pedia a média dos preços, e assign dentro da cadeia entrega isso sem criar variáveis soltas.',
          { errs: [[py`resultado = (
    harvests
    .groupby('zone', as_index=False)
    .agg(valor=('value', 'sum'), kg=('kg', 'sum'))
    .assign(preco_medio=lambda d: d['valor'] / d['kg'])
    .round(2)[['zone', 'preco_medio']]
)`, 'Isso é o preço ponderado (soma do valor dividida pela soma dos kg), e não a média dos preços por kg de cada colheita. As colheitas pequenas pesam diferente nas duas contas.']] },
        ),
        pick(
          'Qual versão deixa o pipeline mais fácil de ler e de depurar?',
          [
            'A cadeia field_log.pipe(remove_duplicadas).pipe(padroniza_texto).pipe(converte_kg), uma etapa por linha',
            'Uma única linha com as três funções aninhadas: converte_kg(padroniza_texto(remove_duplicadas(field_log)))',
            'Reatribuir a mesma variável df quinze vezes ao longo do arquivo, alterando-a no lugar',
            'Copiar o código das três etapas para dentro de um laço, sem nomes',
          ],
          0,
          ['py.pipeline', 'py.interpretation'],
          [
            'Quando algo dá errado, você precisa saber qual etapa foi a culpada e em que ordem elas rodam.',
            'Funções aninhadas são lidas de dentro para fora, ao contrário da ordem de execução que você imagina.',
            'A cadeia com pipe mantém a ordem de leitura igual à ordem de execução e cada etapa tem um nome.',
          ],
          'A cadeia com pipe é lida de cima para baixo, na ordem em que o código roda, com cada etapa nomeada. Aninhar inverte a leitura, e reatribuir uma variável sem nome esconde o estado em cada ponto.',
          [[1, 'Funcionaria, mas é lida de dentro para fora (primeiro remove_duplicadas), o que atrapalha a leitura e a inclusão de novas etapas.'], [2, 'Reatribuições espalhadas escondem o estado intermediário e tornam difícil reordenar ou testar uma etapa.']],
        ),
        code(
          'Para inspecionar o pipeline, escreva a etapa marca(df, nome), que acrescenta (nome, len(df)) à lista log e devolve df sem mudar. Encadeie field_log.pipe(marca, "entrada").drop_duplicates().pipe(marca, "sem duplicatas") e devolva log como DataFrame com as colunas etapa e linhas.',
          ['etapa', 'linhas'],
          py`log = []

def marca(df, nome):
    log.append((nome, len(df)))
    return df

_ = field_log.pipe(marca, 'entrada').drop_duplicates().pipe(marca, 'sem duplicatas')
resultado = pd.DataFrame(log, columns=['etapa', 'linhas'])`,
          ['py.pipeline', 'py.debug', 'py.dataframe'],
          [
            'A etapa de inspeção não transforma nada: lê o tamanho, anota e passa a tabela adiante.',
            'Uma lista criada fora da função pode receber append de dentro dela.',
            'Monte o DataFrame final a partir da lista de tuplas, informando columns=["etapa", "linhas"].',
          ],
          'Uma etapa "espiã" entre as outras mostra o tamanho do lote em cada ponto sem mudar o resultado: 53 linhas na entrada e 48 depois das duplicatas. Esse é o embrião de um registro de execução.',
          { errs: [[py`log = []

def marca(df, nome):
    log.append((nome, len(df)))
    return df

_ = field_log.pipe(marca, 'entrada').pipe(marca, 'sem duplicatas').drop_duplicates()
resultado = pd.DataFrame(log, columns=['etapa', 'linhas'])`, 'A segunda marcação foi colocada antes de drop_duplicates, então registrou 53 em vez de 48. A posição da etapa espiã na cadeia define o que ela enxerga.']] },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M3: reuso com parâmetros
    // -----------------------------------------------------------------------
    {
      title: 'Reuso com Parâmetros',
      briefing: 'A mesma etapa deve servir para tabelas diferentes: harvests e harvests_2025, zona ou coletor, kg ou value. Parâmetros com nomes claros e valores padrão, e cuidado com armadilhas como listas mutáveis nos defaults, transformam código descartável em ferramenta.',
      difficulty: 'hard',
      exercises: [
        code(
          'Escreva resumo(df, chave), que agrupa df pela coluna chave e devolve a chave, kg_total e valor_total (soma de kg e de value, 2 casas). Chame resumo(harvests, "zone") e devolva o resultado.',
          ['zone', 'kg_total', 'valor_total'],
          py`def resumo(df, chave):
    return (
        df.groupby(chave, as_index=False)
        .agg(kg_total=('kg', 'sum'), valor_total=('value', 'sum'))
        .round(2)
    )

resultado = resumo(harvests, 'zone')`,
          ['py.pipeline', 'py.functions', 'py.groupby'],
          [
            'A parte que muda de chamada para chamada é a coluna de agrupamento.',
            'groupby aceita o nome da coluna guardado em uma variável.',
            'as_index=False mantém a chave como coluna normal, o que ajuda em etapas seguintes.',
          ],
          'Com a chave como parâmetro, a mesma função agrupa por zona, por coletor ou por espécie sem mudar uma linha. Este é o primeiro nível de reuso: tirar o valor fixo de dentro do código.',
          { errs: [[py`def resumo(df, chave):
    return (
        df.groupby(chave, as_index=False)
        .agg(kg_total=('kg', 'mean'), valor_total=('value', 'mean'))
        .round(2)
    )

resultado = resumo(harvests, 'zone')`, 'As agregações viraram média, mas o enunciado pede os totais (soma) de kg e de value por grupo.']] },
        ),
        code(
          'Escreva resumo_zona(df, ano), que devolve zone, ano (a constante recebida) e valor_total por zona (2 casas). Aplique-a a harvests (ano 2026) e a harvests_2025 (ano 2025) e empilhe os dois resultados com pd.concat.',
          ['zone', 'valor_total', 'ano'],
          py`def resumo_zona(df, ano):
    r = df.groupby('zone', as_index=False).agg(valor_total=('value', 'sum')).round(2)
    r['ano'] = ano
    return r

resultado = pd.concat([resumo_zona(harvests, 2026), resumo_zona(harvests_2025, 2025)], ignore_index=True)`,
          ['py.pipeline', 'py.concat', 'py.functions'],
          [
            'Duas tabelas com a mesma estrutura pedem a mesma função aplicada duas vezes.',
            'O ano não está dentro dos dados desta tabela: ele chega como argumento e vira uma coluna constante.',
            'pd.concat recebe uma lista com os dois resumos; ignore_index=True renumera as linhas.',
          ],
          'A função é escrita uma vez e aplicada a cada fonte, e o argumento ano mantém a origem de cada linha depois do empilhamento. Sem essa coluna, o resultado não diria de qual ano é cada valor.',
          { errs: [[py`def resumo_zona(df, ano):
    r = df.groupby('zone', as_index=False).agg(valor_total=('value', 'sum')).round(2)
    r['ano'] = ano
    return r

resultado = pd.concat([resumo_zona(harvests, 2026), resumo_zona(harvests_2025, 2026)], ignore_index=True)`, 'As duas fontes foram rotuladas com 2026. Cada chamada deve receber o ano da própria tabela (2025 para harvests_2025).']] },
        ),
        pick(
          'O que acontece com a função abaixo se ela for chamada duas vezes seguidas, sem o argumento extras?',
          [
            'A lista extras do padrão é criada uma vez só e compartilhada: a segunda chamada já encontra o "x" da primeira',
            'Cada chamada começa com uma lista vazia nova, então o resultado é sempre ["x"]',
            'O Python levanta um erro porque uma lista não pode ser valor padrão',
            'A função devolve None na segunda chamada',
          ],
          0,
          ['py.pipeline', 'py.functions', 'py.debug'],
          [
            'O valor padrão de um parâmetro é calculado uma vez, quando a função é definida, e não a cada chamada.',
            'Uma lista é mutável: append altera o mesmo objeto que ficou guardado como padrão.',
            'O padrão seguro é extras=None e criar a lista dentro da função quando for None.',
          ],
          'Default mutável é uma pegadinha clássica: a lista é a mesma entre chamadas e acumula resíduos. Use None como padrão e crie a lista dentro da função. Em pipelines isso causaria resultados que dependem de quantas vezes a etapa já rodou.',
          [[1, 'Seria o comportamento ingênuo, mas o padrão é avaliado uma única vez, na definição da função.'], [2, 'O Python aceita listas como padrão sem erro, e é justamente por isso que o problema passa despercebido.']],
          { ctx: snippet("def acumula(valor, extras=[]):\n    extras.append(valor)\n    return extras\n\nprint(acumula('x'))\nprint(acumula('x'))") },
        ),
        code(
          'Escreva padroniza(df, colunas): devolve uma cópia de df em que cada coluna da lista colunas fica sem espaços nas pontas e com cada palavra capitalizada (str.title). Aplique ao field_log com colunas = ["collector", "species"] e devolva coluna e distintos (quantos valores diferentes sobram em cada uma).',
          ['coluna', 'distintos'],
          py`def padroniza(df, colunas):
    df = df.copy()
    for c in colunas:
        df[c] = df[c].str.strip().str.title()
    return df

colunas = ['collector', 'species']
limpo = padroniza(field_log, colunas)
resultado = pd.DataFrame({'coluna': colunas, 'distintos': [limpo[c].nunique() for c in colunas]})`,
          ['py.pipeline', 'py.loops', 'py.text-clean'],
          [
            'A lista de colunas é um parâmetro: o mesmo código precisa funcionar para uma, duas ou dez.',
            'Um laço sobre a lista aplica a mesma limpeza a cada coluna.',
            'Depois da limpeza, nunique() de cada coluna mostra quantas variações restaram.',
          ],
          'Sobram 9 coletores e 12 espécies, as quantidades reais, depois de eliminar espaços e variações de maiúsculas. Aceitar a lista de colunas como parâmetro evita repetir a mesma linha para cada coluna.',
          { errs: [[py`def padroniza(df, colunas):
    df = df.copy()
    for c in colunas:
        df[c] = df[c].str.strip()
    return df

colunas = ['collector', 'species']
limpo = padroniza(field_log, colunas)
resultado = pd.DataFrame({'coluna': colunas, 'distintos': [limpo[c].nunique() for c in colunas]})`, 'Só os espaços foram tratados: "elora cipreste" e "Elora Cipreste" continuam contando como valores diferentes. Falta padronizar as maiúsculas.']] },
        ),
        code(
          'A função abaixo deveria devolver as linhas em que a coluna escolhida está acima da própria média, mas ignora o parâmetro e sempre usa kg. Corrija e aplique a harvests_2025 com coluna="value"; devolva uma linha com a coluna acima (quantas colheitas passaram).',
          ['acima'],
          py`def acima_da_media(df, coluna='kg'):
    return df[df[coluna] > df[coluna].mean()]

resultado = pd.DataFrame({'acima': [len(acima_da_media(harvests_2025, coluna='value'))]})`,
          ['py.pipeline', 'py.functions', 'py.debug'],
          [
            'Compare a assinatura da função com o corpo: o parâmetro é usado em algum lugar?',
            'O nome "kg" está escrito dentro do corpo, no lugar do parâmetro coluna.',
            'Troque os nomes fixos por df[coluna].',
          ],
          'Um parâmetro ignorado é um bug silencioso: o código roda e devolve um número plausível, só que de outra coluna. Ao testar uma função parametrizada, chame-a com um valor diferente do padrão.',
          {
            starter: "def acima_da_media(df, coluna='kg'):\n    return df[df['kg'] > df['kg'].mean()]\n\nresultado = pd.DataFrame({'acima': [len(acima_da_media(harvests_2025, coluna='value'))]})",
            errs: [[py`def acima_da_media(df, coluna='kg'):
    return df[df[coluna] > df[coluna].median()]

resultado = pd.DataFrame({'acima': [len(acima_da_media(harvests_2025, coluna='value'))]})`, 'O parâmetro agora é usado, mas a comparação virou mediana. O enunciado pede a média.']],
          },
        ),
        pick(
          'Chegou uma tabela nova, harvests_2024, com as mesmas colunas e os mesmos defeitos de harvests_2025. Qual é a melhor abordagem para limpá-la?',
          [
            'Passar a tabela pelas mesmas funções de etapa já escritas e testadas',
            'Copiar o código das etapas e ajustar à mão cada nome de variável',
            'Limpar manualmente numa planilha e importar o arquivo corrigido',
            'Escrever uma nova limpeza do zero para evitar herdar erros',
          ],
          0,
          ['py.pipeline', 'py.functions', 'py.interpretation'],
          [
            'O ganho de ter etapas em funções aparece justamente quando surge outra tabela parecida.',
            'Código copiado e colado vira duas versões que evoluem separadas.',
            'Se as etapas já foram testadas, reaproveitá-las traz o teste junto.',
          ],
          'Reaproveitar funções testadas é mais rápido e mais seguro: uma correção futura vale para todas as tabelas. Copiar cria versões divergentes; limpar à mão perde a reprodutibilidade; reescrever descarta o que já foi validado.',
          [[1, 'Copiar e colar cria duas versões do mesmo código; um conserto futuro precisaria ser repetido em todas.'], [2, 'A limpeza manual não é reproduzível: ninguém sabe repeti-la na próxima remessa.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M4: validar nas fronteiras
    // -----------------------------------------------------------------------
    {
      title: 'Validar nas Fronteiras',
      briefing: 'Os erros mais caros num pipeline são os silenciosos. Valide quando os dados entram (colunas, tipos, faixas) e quando saem de uma etapa arriscada (um merge, um filtro): contagens de linhas, chaves únicas, valores possíveis. Uma validação que falha cedo e diz o motivo vale mais do que um relatório errado que parece certo.',
      difficulty: 'hard',
      exercises: [
        code(
          'Escreva valida(df) que devolve, para harvests, uma linha por regra com a quantidade de colheitas que a violam. Regras: "kg positivo" (kg menor ou igual a zero), "especie no catalogo" (species_id ausente em species) e "coletor valido" (collector_id ausente em collectors). Colunas regra e falhas.',
          ['regra', 'falhas'],
          py`def valida(df):
    return pd.DataFrame({
        'regra': ['kg positivo', 'especie no catalogo', 'coletor valido'],
        'falhas': [
            int((df['kg'] <= 0).sum()),
            int((~df['species_id'].isin(species['species_id'])).sum()),
            int((~df['collector_id'].isin(collectors['collector_id'])).sum()),
        ],
    })

resultado = valida(harvests)`,
          ['py.pipeline', 'py.validation', 'py.isin-between'],
          [
            'Cada regra vira uma contagem de linhas que a quebram, e não uma lista das que passam.',
            'Existência numa tabela de referência se testa com isin, e a negação com ~.',
            'Devolva as três contagens em um DataFrame com as colunas regra e falhas.',
          ],
          'Um relatório de validação por regra diz o que está errado e quanto. Aqui só a regra do catálogo falha, com 3 colheitas da espécie 13, justamente as que um merge interno removeria sem avisar.',
          { errs: [[py`def valida(df):
    return pd.DataFrame({
        'regra': ['kg positivo', 'especie no catalogo', 'coletor valido'],
        'falhas': [
            int((df['kg'] <= 0).sum()),
            int((df['species_id'] <= 0).sum()),
            int((~df['collector_id'].isin(collectors['collector_id'])).sum()),
        ],
    })

resultado = valida(harvests)`, 'A regra do catálogo comparou species_id com zero em vez de consultar a tabela species, e por isso não achou as 3 colheitas da espécie 13.']] },
        ),
        pick(
          'Uma etapa de pipeline recebe dados de fora e precisa parar a execução se faltar uma coluna obrigatória. Qual é a melhor forma de fazer isso?',
          [
            'if faltando: raise ValueError("faltam colunas: ...") com a lista do que falta',
            'assert colunas_ok, sem mensagem, porque o Python sempre executa asserts',
            'try: ... except: pass, para o pipeline nunca parar',
            'Imprimir um aviso e seguir em frente com o que existir',
          ],
          0,
          ['py.pipeline', 'py.exceptions', 'py.validation'],
          [
            'Validar dados externos é diferente de checar uma suposição interna do próprio código.',
            'asserts podem ser desligados quando o Python roda com otimização, e não deveriam ser a guarda de dados externos.',
            'Uma exceção com mensagem clara interrompe o fluxo e diz o que consertar.',
          ],
          'Para entradas externas, levante uma exceção explícita (ValueError) com uma mensagem acionável. assert serve para suposições internas; except: pass esconde o problema; um aviso impresso passa despercebido em execuções automáticas.',
          [[1, 'assert pode ser desativado e, sem mensagem, não diz o que falhou. Para dados externos prefira raise.'], [2, 'Silenciar exceções transforma um erro visível em dados errados que circulam sem aviso.']],
        ),
        code(
          'Escreva exige_colunas(df, obrigatorias) que levanta ValueError com a mensagem "faltam colunas: a, b" (apenas as ausentes, na ordem recebida, separadas por vírgula e espaço). Chame com field_log e ["logged_on", "peso", "turno"] dentro de um try/except que guarda str(erro) em mensagem. Devolva uma linha com a coluna mensagem.',
          ['mensagem'],
          py`def exige_colunas(df, obrigatorias):
    faltam = [c for c in obrigatorias if c not in df.columns]
    if faltam:
        raise ValueError('faltam colunas: ' + ', '.join(faltam))
    return df

try:
    exige_colunas(field_log, ['logged_on', 'peso', 'turno'])
    mensagem = 'ok'
except ValueError as erro:
    mensagem = str(erro)
resultado = pd.DataFrame({'mensagem': [mensagem]})`,
          ['py.pipeline', 'py.exceptions', 'py.validation'],
          [
            'Primeiro descubra quais colunas obrigatórias não estão em df.columns.',
            'Só levante o erro se a lista de ausentes não estiver vazia, e use essa lista na mensagem.',
            "Capture com except ValueError as erro e guarde str(erro); ', '.join(lista) monta o texto.",
          ],
          'Uma boa mensagem diz exatamente o que falta ("peso" e "turno", e não a lista toda), e quem chama pode capturar o ValueError e decidir o que fazer. Listar todas as obrigatórias esconde qual é o problema real.',
          { errs: [[py`def exige_colunas(df, obrigatorias):
    faltam = [c for c in obrigatorias if c not in df.columns]
    if faltam:
        raise ValueError('faltam colunas: ' + ', '.join(obrigatorias))
    return df

try:
    exige_colunas(field_log, ['logged_on', 'peso', 'turno'])
    mensagem = 'ok'
except ValueError as erro:
    mensagem = str(erro)
resultado = pd.DataFrame({'mensagem': [mensagem]})`, 'A mensagem listou todas as colunas obrigatórias, e não só as que faltam. Quem lê o erro não sabe qual coluna procurar.']] },
        ),
        code(
          'Antes de aceitar um merge, confira o que se perdeu. Junte harvests com species (merge interno por species_id) e devolva uma linha com antes (linhas de harvests), depois (linhas do merge) e perdidas (a diferença).',
          ['antes', 'depois', 'perdidas'],
          py`antes = len(harvests)
m = harvests.merge(species, on='species_id')
depois = len(m)
resultado = pd.DataFrame({'antes': [antes], 'depois': [depois], 'perdidas': [antes - depois]})`,
          ['py.pipeline', 'py.merge-validate', 'py.validation'],
          [
            'A conferência é feita comparando o tamanho da tabela antes e depois da operação arriscada.',
            'Guarde o tamanho antes do merge numa variável, para ainda tê-lo depois.',
            'A diferença entre os dois tamanhos é o número de colheitas que não acharam par.',
          ],
          'O merge interno devolve 137 linhas das 140: três colheitas (espécie 13, fora do catálogo) sumiram sem erro nem aviso. Comparar o antes e o depois é a validação mais barata e pega esse tipo de perda.',
          { errs: [[py`antes = len(harvests)
m = harvests.merge(species, on='species_id', how='left')
depois = len(m)
resultado = pd.DataFrame({'antes': [antes], 'depois': [depois], 'perdidas': [antes - depois]})`, 'Com how="left" nenhuma linha se perde, então o relatório de perdidas mostra zero. O enunciado pede o merge interno, e só ele revela as colheitas que ficaram sem par.']] },
        ),
        code(
          'A validação abaixo aprova um lote que tem peso negativo, porque usa any() onde precisava de all(). Corrija e devolva uma linha com status (aprovado ou reprovado) e negativos (quantos pesos são menores ou iguais a zero).',
          ['status', 'negativos'],
          py`lote = pd.DataFrame({'kg': [3.2, -1.0, 5.5]})
status = 'aprovado' if (lote['kg'] > 0).all() else 'reprovado'
resultado = pd.DataFrame({'status': [status], 'negativos': [int((lote['kg'] <= 0).sum())]})`,
          ['py.pipeline', 'py.validation', 'py.debug'],
          [
            'Uma validação "todos os pesos são positivos" tem que reprovar com um único valor ruim.',
            'any() é verdadeiro se pelo menos um elemento for verdadeiro; all() exige todos.',
            'Troque any() por all() na condição que decide o status.',
          ],
          'any() responde "existe algum bom?", e basta um peso positivo para aprovar. A pergunta correta é "todos são bons?", que é all(). Validações precisam falhar quando UMA linha viola a regra.',
          {
            starter: "lote = pd.DataFrame({'kg': [3.2, -1.0, 5.5]})\nstatus = 'aprovado' if (lote['kg'] > 0).any() else 'reprovado'\nresultado = pd.DataFrame({'status': [status], 'negativos': [int((lote['kg'] <= 0).sum())]})",
            errs: [[py`lote = pd.DataFrame({'kg': [3.2, -1.0, 5.5]})
status = 'aprovado' if (lote['kg'] != 0).all() else 'reprovado'
resultado = pd.DataFrame({'status': [status], 'negativos': [int((lote['kg'] <= 0).sum())]})`, 'all() está certo, mas a regra testada (diferente de zero) deixa passar o peso negativo. A regra é kg maior que zero.']],
          },
        ),
        pick(
          'Depois de juntar pedidos com uma tabela de contatos, a soma do valor dos pedidos subiu de 26.267,81 para 31.000. Qual verificação teria detectado o problema na hora?',
          [
            'Comparar o número de linhas antes e depois do merge, ou usar validate="m:1"',
            'Conferir se a coluna de valor continua do tipo float',
            'Ordenar o resultado pelo valor',
            'Remover todas as colunas que não são usadas',
          ],
          0,
          ['py.pipeline', 'py.merge-validate', 'py.validation'],
          [
            'Um valor total que sobe depois de um merge sugere linhas que se multiplicaram.',
            'Chaves repetidas na tabela da direita criam várias linhas para o mesmo pedido.',
            'Comparar contagens de linhas ou pedir ao pandas que valide a cardinalidade pega isso imediatamente.',
          ],
          'Total inflado depois de um merge é quase sempre chave duplicada do outro lado (fan-out). Comparar len antes e depois, ou validate="m:1", denuncia o problema no ponto exato em que ele nasce.',
          [[1, 'O tipo continua float mesmo com linhas duplicadas; essa checagem não vê o problema.'], [2, 'Ordenar não muda a soma e não revela linhas multiplicadas.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M5: relatórios reproduzíveis
    // -----------------------------------------------------------------------
    {
      title: 'Relatórios Reproduzíveis',
      briefing: 'Um relatório reproduzível dá o mesmo resultado hoje, amanhã e na máquina do colega: mesma ordem, mesmo desempate, mesmos tipos de saída, etapas que podem rodar mais de uma vez sem estragar nada. É isso que permite confiar que a diferença entre dois relatórios veio dos dados, e não do código.',
      difficulty: 'hard',
      exercises: [
        code(
          'Escreva relatorio(df) que devolve uma linha com linhas, kg_total, valor_total e valor_medio (média de value), todos arredondados a 2 casas. Aplique a harvests.',
          ['linhas', 'kg_total', 'valor_total', 'valor_medio'],
          py`def relatorio(df):
    return pd.DataFrame({
        'linhas': [len(df)],
        'kg_total': [round(df['kg'].sum(), 2)],
        'valor_total': [round(df['value'].sum(), 2)],
        'valor_medio': [round(df['value'].mean(), 2)],
    })

resultado = relatorio(harvests)`,
          ['py.pipeline', 'py.business-metric', 'py.functions'],
          [
            'Um relatório padrão tem sempre as mesmas colunas, na mesma ordem, para qualquer tabela que entre.',
            'Cada indicador sai de uma agregação simples da tabela recebida.',
            'Devolva tudo em um DataFrame de uma linha, arredondando na saída.',
          ],
          'Fixar a forma do relatório (colunas e arredondamento) dentro da função garante que duas execuções sejam comparáveis. São 140 colheitas, 1.107,59 kg e 63.983,30 de valor, com média de 457,02.',
          { errs: [[py`def relatorio(df):
    return pd.DataFrame({
        'linhas': [len(df)],
        'kg_total': [round(df['kg'].sum(), 2)],
        'valor_total': [round(df['value'].sum(), 2)],
        'valor_medio': [round(df['value'].median(), 2)],
    })

resultado = relatorio(harvests)`, 'O valor_medio foi calculado com a mediana. O enunciado pede a média (mean), que é afetada por valores altos de forma diferente.']] },
        ),
        pick(
          'Rodar uma etapa duas vezes sobre o mesmo dado deveria dar o mesmo resultado que rodá-la uma vez (idempotência). Qual das etapas abaixo NÃO tem essa propriedade?',
          [
            'df["kg"] = df["kg"] * 1000 (converter de kg para gramas)',
            'df["zone"] = df["zone"].str.strip()',
            'df = df.drop_duplicates()',
            'df["zone"] = df["zone"].str.title()',
          ],
          0,
          ['py.pipeline', 'py.interpretation'],
          [
            'Pergunte, para cada etapa: se eu aplicar de novo ao resultado, algo muda?',
            'Tirar espaços, remover duplicatas e padronizar caixa são etapas que, depois de feitas, não têm mais o que fazer.',
            'Multiplicar por 1000 muda o valor cada vez que roda.',
          ],
          'Converter unidade acumula o efeito a cada execução (duas vezes viram um milhão). Limpezas como strip, title e drop_duplicates convergem: depois da primeira vez, a segunda não altera nada. Pipelines que podem ser reexecutados precisam de etapas idempotentes.',
          [[1, 'Depois de tirar os espaços, tirá-los de novo não muda nada: é idempotente.'], [2, 'Depois de remover duplicatas, uma segunda remoção não encontra mais nada.'], [3, 'Depois de capitalizar, capitalizar de novo mantém o mesmo texto.']],
        ),
        code(
          'A etapa converte_kg abaixo só funciona na primeira execução: se rodar sobre uma coluna que já é numérica, quebra. Torne-a segura para rodar duas vezes (use astype(str) antes das operações de texto), aplique-a duas vezes ao field_log e devolva uma linha com linhas e kg_total (soma de kg, 2 casas).',
          ['linhas', 'kg_total'],
          py`def converte_kg(df):
    df = df.copy()
    texto = df['kg'].astype(str).str.strip().str.replace(',', '.')
    df['kg'] = pd.to_numeric(texto, errors='coerce')
    return df

dois = converte_kg(converte_kg(field_log))
resultado = pd.DataFrame({'linhas': [len(dois)], 'kg_total': [round(dois['kg'].sum(), 2)]})`,
          ['py.pipeline', 'py.type-convert', 'py.debug'],
          [
            'Depois da primeira execução a coluna já é numérica, e os métodos .str só existem em colunas de texto.',
            'astype(str) transforma qualquer valor em texto, inclusive os números e os nulos, que viram "nan".',
            'to_numeric com errors="coerce" converte "nan" de volta para nulo, e o resultado final é o mesmo da primeira passada.',
          ],
          'Tornar a etapa idempotente evita falhas quando o pipeline é reexecutado ou quando alguém aplica a etapa duas vezes sem querer. O resultado é o mesmo da primeira passada: 53 linhas (nenhuma duplicata foi removida aqui).',
          {
            starter: "def converte_kg(df):\n    df = df.copy()\n    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')\n    return df\n\ndois = converte_kg(converte_kg(field_log))\nresultado = pd.DataFrame({'linhas': [len(dois)], 'kg_total': [round(dois['kg'].sum(), 2)]})",
            errs: [[py`def converte_kg(df):
    df = df.copy()
    texto = df['kg'].astype(str).str.strip()
    df['kg'] = pd.to_numeric(texto, errors='coerce')
    return df

dois = converte_kg(converte_kg(field_log))
resultado = pd.DataFrame({'linhas': [len(dois)], 'kg_total': [round(dois['kg'].sum(), 2)]})`, 'A versão roda duas vezes, mas esqueceu de trocar a vírgula por ponto, então os pesos como "4,1" viram nulo e o total fica menor.']],
          },
        ),
        code(
          'Para um relatório reprodutível, os desempates precisam ser explícitos. Conte as colheitas por coletor e devolva os 4 coletores com mais colheitas (colunas collector_id e colheitas), ordenando por colheitas decrescente e, nos empates, por collector_id crescente.',
          ['collector_id', 'colheitas'],
          py`r = harvests.groupby('collector_id', as_index=False).agg(colheitas=('harvest_id', 'count'))
resultado = r.sort_values(['colheitas', 'collector_id'], ascending=[False, True]).head(4)`,
          ['py.pipeline', 'py.top-n', 'py.sort'],
          [
            'Alguns coletores têm exatamente o mesmo número de colheitas, e a quarta vaga pode ficar numa disputa.',
            'sort_values aceita uma lista de colunas e uma lista de ascending, na mesma ordem.',
            'Ordene por colheitas (decrescente) e depois por collector_id (crescente) antes de pegar as 4 primeiras.',
          ],
          'Três coletores empatam com 17 colheitas pela quarta vaga (4, 5 e 7). Sem um critério de desempate, a escolha depende do algoritmo de ordenação; com collector_id crescente, o relatório sempre traz o coletor 4.',
          { ordered: true, errs: [[py`r = harvests.groupby('collector_id', as_index=False).agg(colheitas=('harvest_id', 'count'))
resultado = r.sort_values(['colheitas', 'collector_id'], ascending=[False, False]).head(4)`, 'O desempate foi invertido (collector_id decrescente), e a quarta vaga ficou com o coletor 7 em vez do 4. Siga o critério pedido: id crescente.']] },
        ),
        code(
          'Construa o relatório por zona com um laço: para cada zona de harvests em ordem alfabética, calcule colheitas, kg_total e valor_total (2 casas) e reúna os dicionários numa lista para virar DataFrame. Colunas zone, colheitas, kg_total e valor_total.',
          ['zone', 'colheitas', 'kg_total', 'valor_total'],
          py`linhas = []
for z in sorted(harvests['zone'].unique()):
    sub = harvests[harvests['zone'] == z]
    linhas.append({
        'zone': z,
        'colheitas': len(sub),
        'kg_total': round(sub['kg'].sum(), 2),
        'valor_total': round(sub['value'].sum(), 2),
    })
resultado = pd.DataFrame(linhas)`,
          ['py.pipeline', 'py.loops', 'py.dicts'],
          [
            'Uma lista de dicionários, um por zona, vira DataFrame diretamente.',
            'sorted(...unique()) garante que a ordem das zonas não dependa da ordem dos dados.',
            'Dentro do laço, filtre a tabela pela zona atual e calcule as métricas sobre esse pedaço.',
          ],
          'O laço sobre zonas ordenadas dá um relatório com ordem estável, e cada métrica sai do pedaço (sub) da zona atual. É a mesma ideia do groupby, escrita de forma explícita, útil quando cada grupo pede uma lógica própria.',
          { errs: [[py`linhas = []
for z in sorted(harvests['zone'].unique()):
    sub = harvests[harvests['zone'] == z]
    linhas.append({
        'zone': z,
        'colheitas': len(sub),
        'kg_total': round(harvests['kg'].sum(), 2),
        'valor_total': round(sub['value'].sum(), 2),
    })
resultado = pd.DataFrame(linhas)`, 'O kg_total usou a tabela inteira (harvests) em vez do pedaço da zona (sub), e todas as zonas ficaram com o mesmo peso.']] },
        ),
        pick(
          'O relatório A soma 63.983,30 de valor das colheitas e o relatório B, 62.848,85. A única diferença entre os pipelines é que o B faz um merge interno com species. Como interpretar a diferença de 1.134,45?',
          [
            'São as colheitas cuja espécie não está no catálogo e que o merge interno descartou sem avisar',
            'É erro de arredondamento do ponto flutuante',
            'O pandas ignora as maiores colheitas em merges',
            'O relatório A está duplicando linhas',
          ],
          0,
          ['py.pipeline', 'py.interpretation', 'py.merge-validate'],
          [
            'A diferença entre dois relatórios deve ser explicada por algo que realmente muda entre os pipelines.',
            'Um merge interno só mantém as linhas que têm par nas duas tabelas.',
            'Pense em quais colheitas não têm espécie correspondente em species.',
          ],
          'O valor perdido corresponde às 3 colheitas da espécie 13 (fora do catálogo). Um merge interno retira linhas sem par sem aviso, então os dois relatórios medem populações diferentes. Documentar essa decisão (ou usar left join) evita a divergência.',
          [[1, 'Erros de ponto flutuante são de centavos ou menos, e não de mil e cem reais.'], [3, 'O relatório A tem as 140 colheitas, sem duplicações. É o B que perde linhas.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M6: registrar o que aconteceu
    // -----------------------------------------------------------------------
    {
      title: 'Registrar o que Aconteceu',
      briefing: 'Quando um número parece estranho, a pergunta é "o que a esteira fez com os dados?". Um registro de execução (linhas de entrada e saída de cada etapa), uma quarentena para linhas rejeitadas com o motivo e a captura de erros por item tornam o pipeline auditável: você explica cada linha perdida em vez de supor.',
      difficulty: 'hard',
      exercises: [
        code(
          'Escreva a etapa registra(df, nome, log), que anota em log o dicionário {"etapa": nome, "saida": len(df)} e devolve df. Rode field_log pelas etapas: entrada, depois drop_duplicates, depois conversão de kg (você escreve) seguida de dropna(subset=["kg"]), registrando cada saída com as etiquetas "entrada", "sem duplicatas" e "com peso". Devolva o log como DataFrame (etapa, saida).',
          ['etapa', 'saida'],
          py`log = []

def registra(df, nome, log):
    log.append({'etapa': nome, 'saida': len(df)})
    return df

def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

df = registra(field_log, 'entrada', log)
df = registra(df.drop_duplicates(), 'sem duplicatas', log)
df = registra(converte_kg(df).dropna(subset=['kg']), 'com peso', log)
resultado = pd.DataFrame(log)`,
          ['py.pipeline', 'py.dicts', 'py.nulls'],
          [
            'A etapa de registro mede o tamanho do lote que acabou de sair de cada passo.',
            'Cada chamada de registra recebe o resultado do passo anterior e a etiqueta daquele ponto.',
            'A conversão cria nulos onde o texto não era número, e dropna(subset=["kg"]) remove só essas linhas.',
          ],
          'O registro conta a história do lote: 53 na entrada, 48 depois das duplicatas, 43 depois de descartar os pesos ausentes. Quando alguém perguntar por que o relatório tem 43 registros, a resposta está na tabela.',
          { errs: [[py`log = []

def registra(df, nome, log):
    log.append({'etapa': nome, 'saida': len(df)})
    return df

def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

df = registra(field_log, 'entrada', log)
df = registra(converte_kg(df).dropna(subset=['kg']), 'com peso', log)
df = registra(df.drop_duplicates(), 'sem duplicatas', log)
resultado = pd.DataFrame(log)`, 'As etapas foram executadas em outra ordem e a etiqueta "sem duplicatas" ficou com um valor diferente. Siga a ordem do enunciado: duplicatas primeiro, peso depois.']] },
        ),
        code(
          'Sem jogar fora o que é ruim: depois de remover duplicatas e converter kg (você escreve), classifique cada registro do caderno com np.select em "kg ausente" (kg nulo), "sem qualidade" (quality nula) ou "ok", nessa ordem de prioridade. Devolva motivo e registros (quantos) por motivo.',
          ['motivo', 'registros'],
          py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['motivo'] = np.select(
    [fl['kg'].isna(), fl['quality'].isna()],
    ['kg ausente', 'sem qualidade'],
    default='ok',
)
resultado = fl.groupby('motivo', as_index=False).agg(registros=('log_id', 'count'))`,
          ['py.pipeline', 'py.validation', 'py.mask'],
          [
            'Em vez de apagar as linhas ruins, o pipeline anota por que cada uma é ruim.',
            'np.select recebe uma lista de condições e uma lista de rótulos, avaliados na ordem.',
            'default="ok" cobre os registros que não caíram em nenhuma condição.',
          ],
          'Uma quarentena com motivo (5 sem peso, 7 sem qualidade, 36 ok) permite auditar o que foi separado e decidir depois se vale recuperar. Descartar em silêncio apaga a evidência.',
          { errs: [[py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
fl['motivo'] = np.select(
    [fl['kg'].isna()],
    ['kg ausente'],
    default='ok',
)
resultado = fl.groupby('motivo', as_index=False).agg(registros=('log_id', 'count'))`, 'A regra de qualidade ausente foi esquecida: os 7 registros sem qualidade ficaram como "ok". Cada regra do enunciado precisa virar uma condição.']] },
        ),
        code(
          'Processe a lista de pesos do caderno ["4,5", "7.2", "n/d", "abc", "10"] com um laço. Para cada texto, tente converter (troque a vírgula por ponto e use float) dentro de try/except ValueError. Devolva peso (o texto original) e status ("ok" ou "erro"), uma linha por item, na ordem original.',
          ['peso', 'status'],
          py`pesos = ['4,5', '7.2', 'n/d', 'abc', '10']
linhas = []
for p in pesos:
    try:
        float(p.replace(',', '.'))
        status = 'ok'
    except ValueError:
        status = 'erro'
    linhas.append({'peso': p, 'status': status})
resultado = pd.DataFrame(linhas)`,
          ['py.pipeline', 'py.exceptions', 'py.loops'],
          [
            'Um item inválido não deve derrubar o processamento dos outros; ele só precisa ser marcado.',
            'float("n/d") levanta ValueError, e o try/except dentro do laço captura item a item.',
            'Lembre que "4,5" só vira número depois de trocar a vírgula por ponto.',
          ],
          'Capturar o erro dentro do laço faz o pipeline continuar e produz uma tabela de status por item: "n/d" e "abc" ficam como erro e o resto como ok. Se o try cercasse o laço inteiro, o primeiro erro interromperia tudo.',
          { ordered: true, errs: [[py`pesos = ['4,5', '7.2', 'n/d', 'abc', '10']
linhas = []
for p in pesos:
    try:
        float(p)
        status = 'ok'
    except ValueError:
        status = 'erro'
    linhas.append({'peso': p, 'status': status})
resultado = pd.DataFrame(linhas)`, 'Sem trocar a vírgula por ponto, "4,5" foi marcado como erro. O formato do caderno usa vírgula decimal e a conversão precisa tratá-lo.']] },
        ),
        pick(
          'Observe o registro de execução do pipeline e diga em qual etapa nasceu o problema do total inflado.',
          [
            'Na etapa de merge, que aumentou o número de linhas de 140 para 143',
            'Na entrada, porque 140 é um número alto',
            'No filtro, que não removeu nenhuma linha',
            'Na agregação, que reduziu 143 linhas a 4 zonas',
          ],
          0,
          ['py.pipeline', 'py.interpretation', 'py.merge-validate'],
          [
            'Procure a primeira etapa em que o número de linhas muda de um jeito que não deveria.',
            'Merge, filtro e agregação têm efeitos esperados diferentes sobre o número de linhas.',
            'Um merge de um para um (ou muitos para um) não deveria aumentar o número de linhas.',
          ],
          'A tabela é a prova: o merge devolveu mais linhas do que entraram, sinal de fan-out por chave duplicada na outra tabela. A agregação reduz linhas por natureza (4 zonas), e o filtro que não remove nada é suspeito mas inocente neste caso.',
          [[1, 'A entrada é só o ponto de partida; 140 é o tamanho real da tabela harvests.'], [2, 'O filtro manteve 143 = 143 linhas, ou seja, passou tudo adiante; não criou linhas novas.'], [3, 'Agregar por zona sempre reduz linhas; isso é esperado, e não um defeito.']],
          { ctx: snippet("etapa             saida\nentrada             140\nmerge com species   143\nfiltro kg > 0       143\nagregado por zona     4") },
        ),
        code(
          'Escreva comparacao(antes, depois), que devolve uma linha com removidas (quantas linhas a mais tinha antes) e pct (percentual removido sobre o total de antes, 2 casas). Compare field_log (antes) com field_log sem duplicatas e com kg preenchido depois da conversão (você escreve).',
          ['removidas', 'pct'],
          py`def comparacao(antes, depois):
    removidas = len(antes) - len(depois)
    return pd.DataFrame({'removidas': [removidas], 'pct': [round(removidas / len(antes) * 100, 2)]})

depois = field_log.drop_duplicates().copy()
depois['kg'] = pd.to_numeric(depois['kg'].str.strip().str.replace(',', '.'), errors='coerce')
depois = depois.dropna(subset=['kg'])
resultado = comparacao(field_log, depois)`,
          ['py.pipeline', 'py.share-of-total', 'py.functions'],
          [
            'O percentual removido tem como base o tamanho do lote ANTES das etapas.',
            'removidas é a diferença entre os tamanhos de antes e de depois.',
            'Divida removidas por len(antes), multiplique por 100 e arredonde.',
          ],
          'Das 53 linhas de entrada sobram 43: 10 removidas (18,87%). Dividir pelo tamanho de antes responde "que parte do lote se perdeu?", e a base errada (depois) inflaria o percentual.',
          { errs: [[py`def comparacao(antes, depois):
    removidas = len(antes) - len(depois)
    return pd.DataFrame({'removidas': [removidas], 'pct': [round(removidas / len(depois) * 100, 2)]})

depois = field_log.drop_duplicates().copy()
depois['kg'] = pd.to_numeric(depois['kg'].str.strip().str.replace(',', '.'), errors='coerce')
depois = depois.dropna(subset=['kg'])
resultado = comparacao(field_log, depois)`, 'O percentual foi calculado sobre o tamanho de DEPOIS. A base correta é o lote de antes das etapas.']] },
        ),
        code(
          'O laço abaixo deveria registrar quantas colheitas sobram depois de cada filtro acumulado (kg maior que 5; depois value maior que 300; depois zone igual a "Bosque Norte"), mas todas as linhas do registro saem iguais porque o mesmo dicionário é reaproveitado. Corrija e devolva filtro e colheitas.',
          ['filtro', 'colheitas'],
          py`filtros = [
    ('kg > 5', lambda d: d[d['kg'] > 5]),
    ('value > 300', lambda d: d[d['value'] > 300]),
    ('Bosque Norte', lambda d: d[d['zone'] == 'Bosque Norte']),
]
lote = harvests
registro = []
for nome, f in filtros:
    lote = f(lote)
    registro.append({'filtro': nome, 'colheitas': len(lote)})
resultado = pd.DataFrame(registro)`,
          ['py.pipeline', 'py.debug', 'py.loops'],
          [
            'Se todas as linhas do registro estão iguais à última, é porque todas apontam para o mesmo objeto.',
            'Um dicionário criado antes do laço e alterado a cada volta é sempre o mesmo dicionário.',
            'Crie um dicionário novo a cada volta (no próprio append) em vez de reaproveitar o de fora.',
          ],
          'Anexar o mesmo objeto várias vezes guarda várias referências a um dicionário só, e a última alteração vence. Um dicionário novo por volta preserva o estado de cada etapa, e o registro mostra o funil de filtros.',
          {
            starter: "filtros = [\n    ('kg > 5', lambda d: d[d['kg'] > 5]),\n    ('value > 300', lambda d: d[d['value'] > 300]),\n    ('Bosque Norte', lambda d: d[d['zone'] == 'Bosque Norte']),\n]\nlote = harvests\nitem = {}\nregistro = []\nfor nome, f in filtros:\n    lote = f(lote)\n    item['filtro'] = nome\n    item['colheitas'] = len(lote)\n    registro.append(item)\nresultado = pd.DataFrame(registro)",
            ordered: true,
            errs: [[py`filtros = [
    ('kg > 5', lambda d: d[d['kg'] > 5]),
    ('value > 300', lambda d: d[d['value'] > 300]),
    ('Bosque Norte', lambda d: d[d['zone'] == 'Bosque Norte']),
]
registro = []
for nome, f in filtros:
    lote = f(harvests)
    registro.append({'filtro': nome, 'colheitas': len(lote)})
resultado = pd.DataFrame(registro)`, 'Cada filtro foi aplicado à tabela original, e não ao resultado do filtro anterior. Os filtros do enunciado são acumulados.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M7: o pipeline completo
    // -----------------------------------------------------------------------
    {
      title: 'O Pipeline Completo',
      briefing: 'Hora de juntar tudo: limpar, validar, transformar, agregar e registrar, do dado bruto ao relatório. Em cada exercício vale perguntar a ordem das etapas, o que cada decisão muda no número final e o que você diria ao gestor sobre os dados que ficaram de fora.',
      difficulty: 'hard',
      exercises: [
        code(
          'Do caderno bruto ao relatório: aplique as três etapas (remove_duplicadas, padroniza_texto e converte_kg, escritas por você) ao field_log e devolva, por zone, registros (linhas) e kg_medio (média de kg, 2 casas, ignorando os nulos).',
          ['zone', 'registros', 'kg_medio'],
          py`${ETAPAS}

limpo = field_log.pipe(remove_duplicadas).pipe(padroniza_texto).pipe(converte_kg)
resultado = limpo.groupby('zone', as_index=False).agg(registros=('log_id', 'count'), kg_medio=('kg', 'mean')).round(2)`,
          ['py.pipeline', 'py.groupby', 'py.nulls'],
          [
            'O relatório só é confiável depois que as três limpezas tiveram efeito, na ordem certa.',
            'Duplicatas, texto e peso são tratados por etapas diferentes, encadeadas a partir de field_log.',
            'Depois da cadeia, agrupe por zone: count de log_id e mean de kg (a média ignora nulos).',
          ],
          'Com a limpeza completa o relatório mostra as quatro zonas reais e médias de kg calculadas sobre os registros com peso. Pântano Antigo e Bosque Norte lideram em registros; sem a padronização as zonas se fragmentariam em variações do mesmo nome.',
          { errs: [[py`${ETAPAS}

limpo = field_log.pipe(remove_duplicadas).pipe(padroniza_texto).pipe(converte_kg)
limpo['kg'] = limpo['kg'].fillna(0)
resultado = limpo.groupby('zone', as_index=False).agg(registros=('log_id', 'count'), kg_medio=('kg', 'mean')).round(2)`, 'Preencher o peso ausente com zero puxa as médias para baixo: os registros sem peso entram como se pesassem 0 kg.']] },
        ),
        code(
          'Empilhe harvests e harvests_2025, junte com species mantendo todas as colheitas (left) e troque a categoria ausente por "sem catálogo". Devolva category e valor_total (2 casas) por categoria.',
          ['category', 'valor_total'],
          py`todas = pd.concat([harvests, harvests_2025], ignore_index=True)
m = todas.merge(species[['species_id', 'category']], on='species_id', how='left')
m['category'] = m['category'].fillna('sem catálogo')
resultado = m.groupby('category', as_index=False).agg(valor_total=('value', 'sum')).round(2)`,
          ['py.pipeline', 'py.concat', 'py.merge'],
          [
            'Duas fontes com as mesmas colunas pedem empilhamento antes de juntar com a tabela de referência.',
            'Para não perder as colheitas fora do catálogo, o merge precisa manter as linhas da esquerda.',
            'Depois do merge, a categoria nula identifica as colheitas sem catálogo; fillna dá um rótulo a elas.',
          ],
          'Manter o left join e rotular o que ficou sem par transforma uma perda silenciosa em uma linha visível do relatório ("sem catálogo"). Assim o total geral continua batendo com as fontes.',
          { errs: [[py`todas = pd.concat([harvests, harvests_2025], ignore_index=True)
m = todas.merge(species[['species_id', 'category']], on='species_id')
resultado = m.groupby('category', as_index=False).agg(valor_total=('value', 'sum')).round(2)`, 'O merge interno removeu em silêncio as colheitas fora do catálogo, e o relatório não fecha com o total das fontes.']] },
        ),
        code(
          'Um portão de qualidade para o pipeline: escreva portao(df, limite=0.10) que levanta ValueError se a fração de kg nulo (depois da conversão, que você escreve) for maior que limite. Aplique a duas versões do caderno, "bruto" (field_log) e "sem duplicatas" (drop_duplicates), capturando o erro. Devolva versao e status ("aprovado" ou "reprovado").',
          ['versao', 'status'],
          py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

def portao(df, limite=0.10):
    fracao = df['kg'].isna().mean()
    if fracao > limite:
        raise ValueError(f'kg nulo em {fracao:.1%} dos registros')
    return df

linhas = []
for versao, df in [('bruto', field_log), ('sem duplicatas', field_log.drop_duplicates())]:
    try:
        portao(converte_kg(df))
        status = 'aprovado'
    except ValueError:
        status = 'reprovado'
    linhas.append({'versao': versao, 'status': status})
resultado = pd.DataFrame(linhas)`,
          ['py.pipeline', 'py.exceptions', 'py.validation'],
          [
            'A fração de nulos depende de quantas linhas o lote tem, e as duplicatas mudam essa conta.',
            'isna().mean() dá a fração de nulos de uma coluna; compare com o limite e levante ValueError.',
            'Aplique o portão à versão bruta e à versão sem duplicatas, cada uma dentro do próprio try/except.',
          ],
          'No lote bruto os nulos são 5 em 53 (9,4%) e passam; sem duplicatas são 5 em 48 (10,4%) e o portão reprova. A mesma regra decide diferente conforme a ordem das etapas, por isso a validação precisa estar no ponto certo do pipeline.',
          { errs: [[py`def converte_kg(df):
    df = df.copy()
    df['kg'] = pd.to_numeric(df['kg'].str.strip().str.replace(',', '.'), errors='coerce')
    return df

def portao(df, limite=0.10):
    fracao = df['kg'].isna().mean()
    if fracao > limite:
        raise ValueError(f'kg nulo em {fracao:.1%} dos registros')
    return df

linhas = []
for versao, df in [('bruto', field_log), ('sem duplicatas', field_log)]:
    try:
        portao(converte_kg(df))
        status = 'aprovado'
    except ValueError:
        status = 'reprovado'
    linhas.append({'versao': versao, 'status': status})
resultado = pd.DataFrame(linhas)`, 'A segunda versão não removeu as duplicatas, então as duas passaram pelo portão com a mesma fração de nulos e ficaram aprovadas.']] },
        ),
        pick(
          'O relatório desta semana mostra um valor total 40% maior que o da semana passada, com o mesmo código. Qual é a primeira atitude mais sensata?',
          [
            'Olhar o registro de execução e as validações: linhas por etapa, duplicatas, perdas de merge e faixas dos dados',
            'Publicar o relatório, porque o código não mudou',
            'Reescrever o pipeline do zero',
            'Arredondar o total para esconder a diferença',
          ],
          0,
          ['py.pipeline', 'py.interpretation', 'py.validation'],
          [
            'Código igual com resultado diferente aponta para uma mudança nos dados de entrada.',
            'O registro de execução permite comparar o comportamento de cada etapa com o da semana passada.',
            'Antes de qualquer conclusão de negócio, descarte duplicatas, chaves repetidas e valores fora de faixa.',
          ],
          'Uma variação grande com o mesmo código quase sempre vem dos dados: lote duplicado, chave repetida em um merge, unidade trocada. O registro e as validações localizam a causa em minutos; publicar sem investigar leva o erro para a decisão de alguém.',
          [[1, 'O código ser o mesmo não garante que o dado seja: um lote duplicado também infla o total.'], [2, 'Reescrever sem entender a causa só adiciona novos riscos.'], [3, 'Arredondar não muda o problema, só esconde a evidência.']],
        ),
        code(
          'Um pipeline para orders: (1) mantenha apenas pedidos com status "entregue"; (2) crie prazo, os dias entre ordered_on e delivered_on; (3) agrupe por client e devolva client e prazo_medio (2 casas).',
          ['client', 'prazo_medio'],
          py`def so_entregues(df):
    return df[df['status'] == 'entregue']

def calcula_prazo(df):
    return df.assign(prazo=(df['delivered_on'] - df['ordered_on']).dt.days)

def por_cliente(df):
    return df.groupby('client', as_index=False).agg(prazo_medio=('prazo', 'mean')).round(2)

resultado = orders.pipe(so_entregues).pipe(calcula_prazo).pipe(por_cliente)`,
          ['py.pipeline', 'py.date-math', 'py.groupby'],
          [
            'Entrega só existe para pedidos entregues: o filtro vem antes do cálculo do prazo.',
            'Subtrair duas colunas de data dá um intervalo, e .dt.days extrai o número de dias.',
            'Três etapas pequenas encadeadas com pipe deixam o fluxo legível: filtrar, calcular, agregar.',
          ],
          'Cada etapa tem uma responsabilidade, e a cadeia mostra a receita completa. O prazo médio varia de 8,5 dias (Botica do Corvo) a 12 (Laboratório Faísca). Calcular o prazo antes de filtrar misturaria pedidos sem data de entrega.',
          { errs: [[py`def so_entregues(df):
    return df[df['status'] == 'entregue']

def calcula_prazo(df):
    return df.assign(prazo=(df['shipped_on'] - df['ordered_on']).dt.days)

def por_cliente(df):
    return df.groupby('client', as_index=False).agg(prazo_medio=('prazo', 'mean')).round(2)

resultado = orders.pipe(so_entregues).pipe(calcula_prazo).pipe(por_cliente)`, 'O prazo foi medido até o envio (shipped_on), e não até a entrega (delivered_on). O enunciado pede o tempo até a entrega.']] },
        ),
        code(
          'Escreva executa(df, etapas), que aplica em ordem cada função da lista etapas a df com um laço e devolve o resultado. Rode executa(field_log, [remove_duplicadas, converte_kg]) (você escreve as duas etapas) e devolva uma linha com linhas e kg_total (2 casas).',
          ['linhas', 'kg_total'],
          py`${DEDUP}

${KG}

def executa(df, etapas):
    for etapa in etapas:
        df = etapa(df)
    return df

saida = executa(field_log, [remove_duplicadas, converte_kg])
resultado = pd.DataFrame({'linhas': [len(saida)], 'kg_total': [round(saida['kg'].sum(), 2)]})`,
          ['py.pipeline', 'py.loops', 'py.functions'],
          [
            'Funções em Python são valores: podem ser guardadas numa lista e chamadas depois.',
            'O resultado de cada etapa é a entrada da seguinte, então o laço reatribui o DataFrame.',
            'No final, devolva o DataFrame que sobrou depois da última etapa.',
          ],
          'Uma função que recebe a lista de etapas separa o que fazer (a lista) de como executar (o laço). Trocar a receita vira editar uma lista. O resultado são 48 registros e 333,2 kg.',
          { errs: [[py`${DEDUP}

${KG}

def executa(df, etapas):
    for etapa in etapas:
        df = etapa(df)
    return df

saida = executa(field_log, [converte_kg])
resultado = pd.DataFrame({'linhas': [len(saida)], 'kg_total': [round(saida['kg'].sum(), 2)]})`, 'Só a conversão foi executada: faltou remove_duplicadas na lista, então sobram 53 linhas e o total inclui o peso repetido.']] },
        ),
      ],
    },
  ],
  exam: [
    q('Qual é o contrato de uma etapa de pipeline bem desenhada?', ['Recebe um DataFrame, não altera o original e devolve um DataFrame', 'Altera o DataFrame global e devolve None', 'Recebe uma lista de linhas e imprime o resultado', 'Lê o arquivo de dentro da etapa, sem receber argumentos'], 0, 'py.pipeline', 'Entrada e saída definidas, sem efeito colateral, é o que permite encadear, testar e reordenar etapas.'),
    q('O que df.pipe(f, "kg", 10) executa?', ['f(df, "kg", 10)', 'f("kg", 10)(df)', 'df.f("kg", 10)', 'f(df)("kg", 10)'], 0, 'py.pipeline', 'pipe passa o DataFrame como primeiro argumento da função, seguido pelos argumentos extras.'),
    q('Uma etapa termina sem return. O que a etapa seguinte recebe?', ['None', 'O DataFrame original', 'Um DataFrame vazio', 'Um erro de sintaxe é levantado na definição'], 0, 'py.functions', 'Uma função sem return devolve None, e o erro costuma aparecer na etapa seguinte com uma mensagem confusa.'),
    q('Qual é o problema de def acumula(x, extras=[]) em pipelines reexecutados?', ['A lista padrão é criada uma vez e compartilhada entre chamadas', 'A lista é recriada vazia a cada chamada', 'O Python não aceita listas como valor padrão', 'O parâmetro extras nunca pode ser usado'], 0, 'py.functions', 'O valor padrão é avaliado na definição da função, e uma lista mutável acumula resíduos entre chamadas. Use None como padrão.'),
    q('Para validar dados externos (coluna obrigatória ausente), o mais adequado é:', ['raise ValueError com uma mensagem que diz o que falta', 'assert, porque é mais curto', 'try/except com pass', 'ignorar e seguir com o que existir'], 0, 'py.validation', 'Entradas externas pedem exceções explícitas e acionáveis. assert serve para suposições internas e pode ser desligado.'),
    q('A soma de um valor subiu depois de um merge com outra tabela. A causa mais provável é:', ['Chave duplicada na tabela da direita, multiplicando linhas', 'O pandas arredondou os números', 'A tabela da esquerda foi reordenada', 'Uma coluna mudou de tipo para texto'], 0, 'py.merge-validate', 'Chaves repetidas do outro lado criam várias linhas para cada linha original. Compare len antes e depois ou use validate="m:1".'),
    q('Um merge interno de harvests com species devolve 137 de 140 linhas. O que fazer em um pipeline?', ['Registrar a perda, investigar as 3 linhas e decidir entre left join com rótulo ou corrigir o cadastro', 'Ignorar, pois 137 é quase 140', 'Preencher as 3 linhas com zero', 'Duplicar o catálogo'], 0, 'py.merge-validate', 'Perdas silenciosas viram decisões conscientes quando são medidas e explicadas.'),
    q('Qual etapa NÃO é idempotente?', ['df["kg"] = df["kg"] * 1000', 'df["zone"] = df["zone"].str.strip()', 'df = df.drop_duplicates()', 'df["zone"] = df["zone"].str.title()'], 0, 'py.pipeline', 'Converter unidade acumula a cada execução. Limpezas de texto e remoção de duplicatas convergem.'),
    q('Por que definir critérios de desempate explícitos em um ranking?', ['Para que o resultado seja o mesmo em qualquer execução', 'Para acelerar a ordenação', 'Porque sort_values exige duas colunas', 'Para esconder valores repetidos'], 0, 'py.sort', 'Sem desempate, itens empatados podem aparecer em ordens diferentes, e o relatório muda sem que os dados tenham mudado.'),
    q('Em um registro de execução (linhas por etapa), o que indica um problema de fan-out?', ['Uma etapa de merge que devolve mais linhas do que entrou', 'Uma agregação que devolve menos linhas', 'Um filtro que remove linhas', 'A etapa de entrada ter muitas linhas'], 0, 'py.pipeline', 'Agregações e filtros reduzem linhas por natureza. Um merge que aumenta o número de linhas multiplicou registros.'),
    q('Em um laço que processa itens e pode falhar em alguns, onde deve ficar o try/except para continuar nos demais?', ['Dentro do laço, ao redor do tratamento de cada item', 'Fora do laço, cercando tudo', 'Em nenhum lugar; o laço trata os erros sozinho', 'Depois do laço, com else'], 0, 'py.exceptions', 'Com o try dentro do laço, um item inválido é marcado e o processamento segue. Fora do laço, o primeiro erro encerra tudo.'),
    q('Duas execuções do mesmo pipeline sobre dados diferentes dão totais muito diferentes. A primeira investigação é:', ['Comparar o registro de execução, as contagens por etapa e as validações das duas execuções', 'Reescrever o pipeline', 'Arredondar mais casas', 'Escolher o resultado que parece melhor'], 0, 'py.interpretation', 'Código igual e resultado diferente aponta para os dados; contagens por etapa localizam onde a diferença nasce.'),
    q('Qual é a vantagem de passar a lista de etapas para uma função executa(df, etapas)?', ['Separar a receita (a lista) do mecanismo (o laço) e trocar etapas editando só a lista', 'Deixar o código mais lento de propósito', 'Impedir que as etapas sejam testadas', 'Evitar a necessidade de nomes nas funções'], 0, 'py.pipeline', 'Funções são valores: uma lista de etapas é uma receita editável, sem alterar o motor que a executa.'),
  ],
  boss: {
    id: 'py-pipeline-boss',
    kind: 'python',
    name: 'O Mestre da Esteira',
    epithet: 'Aquele que Nunca Parou para Conferir',
    theme: 'Pipelines: limpeza encadeada, portão de qualidade, reconciliação de merge e comparação entre anos',
    artKey: 'knight:python:pipe',
    dataset: F,
    difficulty: 'hard',
    xpReward: 340,
    coinReward: 130,
    description: 'Um cavaleiro de engrenagens que comanda a esteira da clareira. Nenhum lote é conferido, nenhuma perda é anotada e, no fim da linha, os relatórios saem lindos e errados.',
    lore: 'O Mestre da Esteira se gaba de que a linha dele nunca para. É verdade: nunca parou nem quando duplicou um lote, perdeu três colheitas num merge ou inventou zeros para pesos que faltavam. Cai diante de quem prova, etapa por etapa, o que entrou, o que saiu e por quê.',
    problem: `O Mestre exige o relatório da esteira, com as etapas encadeadas (resultados decimais com 2 casas):

• Limpeza do field_log (sem duplicatas exatas, kg convertido para número, com vírgula decimal): uma linha com registros e nulos (kg ausente).
• Depois da limpeza, e com a zona padronizada (espaços, maiúsculas e "B. Norte"), o kg_total por zone.
• O portão de qualidade: percentual de kg nulo no caderno sem duplicatas e a coluna ok com "aprovado" se o percentual for no máximo 10, ou "reprovado" se for maior.
• A reconciliação do merge de harvests com species (interno): antes, depois e valor_perdido (soma de value das colheitas que não acharam par).
• A variação percentual do valor de cada zona entre harvests_2025 e harvests: (valor de harvests / valor de harvests_2025 - 1) x 100.`,
    objectives: [
      { id: 'py-pipeline-boss-limpeza', label: 'A esteira limpa', description: 'Registros e nulos do caderno depois da limpeza.', damage: 20, mode: 'resultset', skill: 'Etapas encadeadas', recoveryStage: 'py-pipeline', solution: py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = pd.DataFrame({'registros': [len(fl)], 'nulos': [int(fl['kg'].isna().sum())]})` },
      { id: 'py-pipeline-boss-zonas', label: 'Zonas padronizadas', description: 'kg_total por zona depois da limpeza completa.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'Reuso de etapas', recoveryStage: 'py-pipeline', solution: py`fl = field_log.drop_duplicates().copy()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
resultado = fl.groupby('zone', as_index=False).agg(v=('kg', 'sum')).round(2)`, solutionColumn: 'v' },
      { id: 'py-pipeline-boss-portao', label: 'O portão de qualidade', description: 'Percentual de kg nulo e veredito do portão.', damage: 20, mode: 'resultset', skill: 'Validação nas fronteiras', recoveryStage: 'py-pipeline', solution: py`fl = field_log.drop_duplicates().copy()
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')
pct = round(fl['kg'].isna().mean() * 100, 2)
resultado = pd.DataFrame({'pct': [pct], 'ok': ['aprovado' if pct <= 10 else 'reprovado']})` },
      { id: 'py-pipeline-boss-merge', label: 'Reconciliação do merge', description: 'Antes, depois e valor perdido no merge interno.', damage: 20, mode: 'resultset', skill: 'Reconciliar merges', recoveryStage: 'py-pipeline', solution: py`m = harvests.merge(species, on='species_id')
perdido = harvests.loc[~harvests['species_id'].isin(species['species_id']), 'value'].sum()
resultado = pd.DataFrame({'antes': [len(harvests)], 'depois': [len(m)], 'valor_perdido': [round(perdido, 2)]})` },
      { id: 'py-pipeline-boss-variacao', label: 'Entre dois anos', description: 'Variação percentual do valor por zona.', damage: 20, mode: 'column', keyColumns: ['zone'], skill: 'Pipeline reutilizado', recoveryStage: 'py-pipeline', solution: py`a = harvests_2025.groupby('zone')['value'].sum()
b = harvests.groupby('zone')['value'].sum()
resultado = ((b / a - 1) * 100).round(2).rename_axis('zone').reset_index(name='v')`, solutionColumn: 'v' },
    ],
    hints: bossHints(
      ['Limpeza primeiro', 'Remova as duplicatas exatas com drop_duplicates e converta o kg com to_numeric (troque a vírgula por ponto e use errors="coerce") antes de contar nulos.'],
      ['Padronize antes de agrupar', 'Para as zonas: strip, espaços repetidos com regex, title() e a troca de "B. Norte" por "Bosque Norte". O portão compara o percentual de nulos com 10.'],
      ['Reconciliação e variação', 'Para o merge, compare len antes e depois e some o value das colheitas cuja species_id não está em species. Para a variação, agrupe as duas tabelas por zona e divida uma pela outra.'],
      ['Solução parcial', "fl = field_log.drop_duplicates().copy()\nfl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')\nresultado = pd.DataFrame({'registros': [len(fl)], 'nulos': [int(fl['kg'].isna().sum())]})"],
    ),
  },
}

export default stage
