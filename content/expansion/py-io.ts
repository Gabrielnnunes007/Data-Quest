import type { NewStage } from './helpers.ts'
import { F, bossHints, code, num, pick, py, q, snippet } from './py-kit.ts'

/**
 * py-io (intermediario): ler e escrever arquivos de texto (CSV e JSON) com
 * pandas. A floresta não tem sistema de arquivos: o conteúdo de cada "arquivo"
 * vem como texto no código e é aberto com io.StringIO (texto) ou io.BytesIO
 * (bytes), que imitam um arquivo aberto.
 */

const triple = (name: string, text: string) => `${name} = """${text}"""`

const HAR = `harvest_id,zone,kg,value
901,Bosque Norte,4.5,191.25
902,Vale Sombrio,7.2,633.60
903,Pântano Antigo,2.8,602.00
904,Bosque Norte,11.0,467.50
905,Clareira Dourada,6.4,
`
const GUILDA = `coletor_id;nome;guilda;entrada
1;Ayla Musgo;Raiz;2023-02-14
2;Bento Carvalho;Copa;2022-08-03
3;Cora Samambaia;Musgo;2024-01-20
4;Davi Junco;Raiz;2021-11-09
`
const SEM_CAB = `901;Bosque Norte;4.5
902;Vale Sombrio;7.2
903;Pântano Antigo;2.8
904;Bosque Norte;11.0
`
const ASPAS = `log_id,local,kg
1,"Bosque Norte, ala B",3.5
2,Vale Sombrio,4.0
`
const POSTO = `posto;data;kg
Vale;03/06/2026;12,5
Vale;04/06/2026;7,25
Norte;04/06/2026;3,4
`
const PRECOS = `produto;valor
Trufa-sombria;2.150,50
Resina-âmbar;1.250,00
Seiva-azul;642,00
`
const NA = `especie,kg,nota
Musgo-lunar,4.2,A
Raiz-de-ferro,n/d,B
Baga-noturna,-,
Seiva-azul,3.0,n/d
`
const CODIGOS = `codigo,especie,kg
007,Musgo-lunar,4.2
012,Raiz-de-ferro,3.1
105,Baga-noturna,5.0
`
const DATAS = `data,kg
03/04/2026,5.0
05/04/2026,6.5
02/05/2026,4.0
07/05/2026,8.0
11/06/2026,2.5
`
const VALE = `data;especie;kg;preco_kg
03/06/2026;Sálvia-prateada;12,5;27,90
04/06/2026;Trufa-sombria;1,2;n/d
05/06/2026;Raiz-de-ferro;8,0;33,50
06/06/2026;Resina-âmbar;2,75;1.120,00
`
const LATIN = `zona;kg
Pântano Antigo;2,8
Clareira Dourada;6,4
Vale Sombrio;7,2`
const RELATORIO = `Relatório do posto Vale
Emitido em 30/06/2026
especie;kg
Musgo-lunar;4,2
Baga-noturna;3,1
Total;7,3
`
const ESPACOS = `zona , kg , qualidade
 Bosque Norte, 4.5, A
Vale Sombrio, 7.2, B
Bosque Norte, 3.5, A
 Pântano Antigo, 2.8, A
`
const MANUAL = `zona;kg
Bosque Norte;4,5
Vale Sombrio;7,2
Bosque Norte;3,5
`
const COMENTADO = `# exportado do posto Norte
zona,kg
Bosque Norte,4.5

Vale Sombrio,7.2
# conferido por Ayla
Bosque Norte,3.5
Clareira Dourada,6.4
`
const JSON_NESTED = `[{"id": 901, "coletor": {"id": 3, "nome": "Cora Samambaia"}, "kg": 12.5}, {"id": 902, "coletor": {"id": 8, "nome": "Heron Seiva"}, "kg": 7.2}, {"id": 903, "coletor": {"id": 3, "nome": "Cora Samambaia"}, "kg": 4.0}]`
const AMERICANO = `item,valor
Resina-âmbar,"1,250.50"
Trufa-sombria,"2,150.00"
Seiva-azul,642.20
`
const DEFEITUOSO = `harvest_id,zone,kg
911,Bosque Norte,4.5
912,Vale Sombrio,7.2,extra
913,Pântano Antigo,2.8
914,Bosque Norte
915,Clareira Dourada,6.4
`
const SEMANA = `Relatório semanal do posto Vale
coletor_id;data;zona;kg
3;01/06/2026;Pântano Antigo;12,5
8;02/06/2026;Clareira Dourada;n/d
3;02/06/2026;Pântano Antigo;7,25
8;03/06/2026;Vale Sombrio;4,0
`

// Boss: o arquivo do posto e o cadastro em JSON.
const BOSS_CSV = `posto;data;coletor_id;especie_id;kg;valor
Vale;03/06/2026;3;5;12,5;348,75
Vale;04/06/2026;8;9;n/d;
Vale;05/06/2026;4;3;1,2;258,00
Vale;05/06/2026;6;1;"4,8";204,00
Vale;06/06/2026;7;8;2,75;330,00
`
const BOSS_JSON = `[{"id": 3, "perfil": {"nome": "Cora Samambaia", "guilda": "Musgo"}}, {"id": 4, "perfil": {"nome": "Davi Junco", "guilda": "Raiz"}}, {"id": 6, "perfil": {"nome": "Fausto Liquen", "guilda": "Musgo"}}, {"id": 7, "perfil": {"nome": "Gaia Orvalho", "guilda": "Raiz"}}, {"id": 8, "perfil": {"nome": "Heron Seiva", "guilda": "Copa"}}]`
const BOSS_LER = py`import io, json
df = pd.read_csv(io.StringIO(${'"""'}${BOSS_CSV}${'"""'}), sep=';', decimal=',', na_values=['n/d'], parse_dates=['data'], dayfirst=True)`

const stage: NewStage = {
  id: 'py-io',
  name: 'LEITURA & ESCRITA',
  subtitle: 'O Escriba dos Mil Formatos',
  description: 'Leia e escreva CSV e JSON com pandas: separadores, vírgula decimal, ponto de milhar, nulos disfarçados, datas, encoding, linhas defeituosas e arquivos que chegam do mundo real.',
  narrative: 'Na biblioteca de raízes mora um escriba que recebe arquivos de todos os postos da floresta. Cada posto escreve do seu jeito: um separa por ponto e vírgula, outro troca o ponto pela vírgula, um terceiro grava os acentos num alfabeto antigo. O escriba só entrega o dado inteiro a quem aprende a perguntar, antes de ler, como o arquivo foi escrito.',
  artKey: 'book',
  published: true,
  xpReward: 118,
  coinReward: 40,
  missions: [
    // -----------------------------------------------------------------------
    // M1: o básico do read_csv
    // -----------------------------------------------------------------------
    {
      title: 'Abrindo o Pergaminho',
      briefing: 'Nesta trilha não há pasta de arquivos: o conteúdo de cada arquivo vem como texto no código. Para o pandas, io.StringIO(texto) funciona como um arquivo aberto, e pd.read_csv(io.StringIO(texto)) o transforma em DataFrame. Os parâmetros sep, header, names, usecols, nrows e index_col dizem ao escriba onde ficam as colunas.',
      difficulty: 'easy',
      exercises: [
        code(
          'O posto do Bosque enviou o arquivo abaixo (já guardado na variável dados no código inicial). Leia-o com pd.read_csv e io.StringIO e devolva zone e kg das colheitas com mais de 5 kg.',
          ['zone', 'kg'],
          py`import io
${triple('dados', HAR)}
df = pd.read_csv(io.StringIO(dados))
resultado = df[df['kg'] > 5][['zone', 'kg']]`,
          ['py.io', 'py.mask'],
          [
            'O texto já está em dados. Falta transformá-lo numa tabela antes de filtrar.',
            'pd.read_csv espera um arquivo; io.StringIO(dados) embrulha o texto para parecer um. O resto é o filtro de sempre.',
            'df = pd.read_csv(io.StringIO(dados)), depois uma máscara em df["kg"] e a seleção das duas colunas pedidas.',
          ],
          'O read_csv lê a primeira linha como cabeçalho e infere o tipo de cada coluna: kg virou número, então a comparação > 5 funciona como em qualquer DataFrame.',
          {
            starter: `import io\n${triple('dados', HAR)}\ndf = ...\nresultado = ...`,
            errs: [[py`import io
${triple('dados', HAR)}
df = pd.read_csv(io.StringIO(dados))
resultado = df[df['kg'] >= 6.4][['zone', 'kg']].head(2)`, 'Você cortou o resultado em duas linhas. A colheita de 11 kg e a de 7,2 kg entram, mas também a de 6,4: filtre apenas por kg > 5 e devolva todas as linhas que passam.']],
          },
        ),
        code(
          'O posto do Vale grava o cadastro com ponto e vírgula entre os campos (texto na variável dados). Leia o arquivo e devolva um DataFrame de uma linha com as colunas colunas (quantas colunas o arquivo tem) e linhas (quantas linhas de dados).',
          ['colunas', 'linhas'],
          py`import io
${triple('dados', GUILDA)}
df = pd.read_csv(io.StringIO(dados), sep=';')
resultado = pd.DataFrame({'colunas': [df.shape[1]], 'linhas': [df.shape[0]]})`,
          ['py.io', 'py.dataframe'],
          [
            'Olhe qual caractere separa os campos no texto: não é a vírgula que o pandas espera por padrão.',
            'O parâmetro sep diz ao read_csv qual é o separador. Com o separador errado, o pandas enxerga uma coluna só.',
            'Use pd.read_csv(io.StringIO(dados), sep=";") e monte o DataFrame com df.shape[1] e df.shape[0].',
          ],
          'Sem sep=";" cada linha vira um único texto gigante e o arquivo parece ter 1 coluna. Conferir o shape logo depois da leitura é a forma mais rápida de perceber um separador errado.',
          {
            starter: `import io\n${triple('dados', GUILDA)}\ndf = pd.read_csv(io.StringIO(dados))\nresultado = ...`,
            errs: [[py`import io
${triple('dados', GUILDA)}
df = pd.read_csv(io.StringIO(dados))
resultado = pd.DataFrame({'colunas': [df.shape[1]], 'linhas': [df.shape[0]]})`, 'Sem sep=";" o pandas leu tudo como uma coluna só (colunas = 1). Informe o separador que o arquivo realmente usa.']],
          },
        ),
        code(
          'O arquivo de colheitas (variável dados) é grande demais para olhar tudo. Leia apenas as colunas harvest_id e kg e apenas as 3 primeiras linhas de dados, direto no read_csv (sem ler tudo e cortar depois).',
          ['harvest_id', 'kg'],
          py`import io
${triple('dados', HAR)}
resultado = pd.read_csv(io.StringIO(dados), usecols=['harvest_id', 'kg'], nrows=3)`,
          ['py.io'],
          [
            'O read_csv tem parâmetros para limitar o que entra na memória, tanto em colunas quanto em linhas.',
            'usecols recebe a lista de colunas a ler; nrows recebe quantas linhas de dados ler.',
            'pd.read_csv(io.StringIO(dados), usecols=[...], nrows=3). A ordem das colunas segue a do arquivo.',
          ],
          'usecols e nrows reduzem o trabalho já na leitura, o que importa em arquivos de milhões de linhas. nrows conta linhas de dados, sem o cabeçalho.',
          {
            starter: `import io\n${triple('dados', HAR)}\nresultado = pd.read_csv(io.StringIO(dados), ...)`,
            errs: [[py`import io
${triple('dados', HAR)}
resultado = pd.read_csv(io.StringIO(dados), usecols=['harvest_id', 'kg'], nrows=4)`, 'nrows=4 trouxe uma linha a mais: o pedido é de 3 linhas de dados, e nrows não conta o cabeçalho.']],
          },
        ),
        code(
          'Um posto antigo manda o arquivo sem linha de cabeçalho e com ponto e vírgula (variável dados: harvest_id; zone; kg). Leia dando você mesmo os nomes harvest_id, zone e kg e devolva as colheitas com mais de 4 kg.',
          ['harvest_id', 'zone', 'kg'],
          py`import io
${triple('dados', SEM_CAB)}
df = pd.read_csv(io.StringIO(dados), sep=';', header=None, names=['harvest_id', 'zone', 'kg'])
resultado = df[df['kg'] > 4]`,
          ['py.io', 'py.mask'],
          [
            'Por padrão o read_csv trata a primeira linha como cabeçalho. Aqui a primeira linha já é dado.',
            'header=None avisa que não há cabeçalho; names=[...] dá os nomes das colunas.',
            'pd.read_csv(io.StringIO(dados), sep=";", header=None, names=[...]) e depois o filtro.',
          ],
          'Sem header=None, a primeira colheita (901) viraria o nome das colunas e sumiria dos dados. Com names, as colunas ganham nomes de verdade e o resto do código fica legível.',
          {
            starter: `import io\n${triple('dados', SEM_CAB)}\ndf = pd.read_csv(io.StringIO(dados), sep=';', ...)\nresultado = ...`,
            errs: [[py`import io
${triple('dados', SEM_CAB)}
df = pd.read_csv(io.StringIO(dados), sep=';', header=0, names=['harvest_id', 'zone', 'kg'])
resultado = df[df['kg'] > 4]`, 'Com header=0 a primeira linha de dados foi tratada como cabeçalho e descartada: a colheita 901 sumiu do resultado. Sem cabeçalho no arquivo, use header=None.']],
          },
        ),
        code(
          'Leia o arquivo de colheitas (variável dados) usando harvest_id como índice do DataFrame (parâmetro index_col) e use loc para devolver as colheitas 903 e 904 com todas as colunas.',
          ['harvest_id', 'zone', 'kg', 'value'],
          py`import io
${triple('dados', HAR)}
df = pd.read_csv(io.StringIO(dados), index_col='harvest_id')
resultado = df.loc[[903, 904]]`,
          ['py.io', 'py.select'],
          [
            'Se o identificador vira o índice, o loc busca por ele em vez de pela posição.',
            'index_col aceita o nome da coluna que deve virar o índice já na leitura.',
            'df.loc[[903, 904]] (com lista dentro dos colchetes) devolve as duas linhas como DataFrame.',
          ],
          'index_col="harvest_id" faz o identificador virar índice. Por isso df.loc[903] busca a colheita 903, e não a linha de posição 903. A coluna reaparece no resultado porque o índice nomeado é exportado.',
          {
            starter: `import io\n${triple('dados', HAR)}\ndf = pd.read_csv(io.StringIO(dados), ...)\nresultado = ...`,
            errs: [[py`import io
${triple('dados', HAR)}
df = pd.read_csv(io.StringIO(dados))
resultado = df.loc[903:904]`, 'Sem index_col o índice continua sendo 0, 1, 2...: loc[903:904] procura esses números como posições-rótulo e não acha nada. Leia com index_col="harvest_id" para o loc buscar pelo identificador.']],
          },
        ),
        pick(
          'Um arquivo de campo tem uma localização com vírgula dentro de aspas. A linha 1 é: 1,"Bosque Norte, ala B",3.5. Quantos campos o pandas enxerga nela com pd.read_csv, e quantos obteria quem separasse o texto com linha.split(",")?',
          [
            'read_csv: 3 campos; split(","): 4 pedaços',
            'read_csv: 4 campos; split(","): 3 pedaços',
            'Os dois obtêm 3',
            'Os dois obtêm 4',
          ],
          0,
          ['py.io', 'py.strings'],
          [
            'Aspas num CSV servem para proteger uma vírgula que faz parte do conteúdo.',
            'O read_csv respeita as aspas; split(",") só procura vírgulas, sem entender o formato.',
            'Conte as vírgulas fora das aspas e depois todas as vírgulas da linha.',
          ],
          'O read_csv entende que o que está entre aspas é um campo só (3 campos: 1, "Bosque Norte, ala B" e 3.5). split(",") quebra em toda vírgula e devolve 4 pedaços, cortando o local ao meio. É um bom motivo para não fazer o parsing de CSV na mão.',
          [[1, 'É o contrário: as aspas protegem a vírgula interna no read_csv, e o split não sabe nada sobre aspas.'], [3, 'O split(",") não respeita aspas: ele corta em toda vírgula e devolve 4 pedaços.']],
          { ctx: { code: { language: 'text', source: ASPAS } } },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M2: números e datas
    // -----------------------------------------------------------------------
    {
      title: 'Vírgulas, Pontos e Datas',
      briefing: 'O escriba conhece três jeitos de escrever números: com ponto decimal, com vírgula decimal e com ponto de milhar. No read_csv, decimal="," e thousands="." ensinam o jeito brasileiro; na_values lista os textos que significam "sem dado"; dtype fixa o tipo de uma coluna; parse_dates e dayfirst=True leem datas no formato dia/mês/ano.',
      difficulty: 'medium',
      exercises: [
        code(
          'O posto envia pesos como "12,5" (vírgula decimal) e separa os campos com ponto e vírgula (variável dados). Leia o arquivo corretamente e devolva, por posto, o kg total (kg_total). Devolva posto e kg_total.',
          ['posto', 'kg_total'],
          py`import io
${triple('dados', POSTO)}
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
resultado = df.groupby('posto', as_index=False).agg(kg_total=('kg', 'sum'))`,
          ['py.io', 'py.groupby', 'py.type-convert'],
          [
            'Veja como o pandas lê "12,5" por padrão: como número ou como texto?',
            'O parâmetro decimal diz qual caractere é o separador decimal do arquivo.',
            'Combine sep=";" e decimal="," na leitura e só depois agrupe por posto.',
          ],
          'Sem decimal="," a coluna kg vira texto (object) e a "soma" do groupby concatena os textos em vez de somar. Corrigir o tipo na leitura é melhor do que remendar depois.',
          {
            starter: `import io\n${triple('dados', POSTO)}\ndf = pd.read_csv(io.StringIO(dados), sep=';')\nresultado = ...`,
            errs: [[py`import io
${triple('dados', POSTO)}
df = pd.read_csv(io.StringIO(dados), sep=';')
resultado = df.groupby('posto', as_index=False).agg(kg_total=('kg', 'sum'))`, 'Sem decimal="," o kg ficou como texto e a soma juntou os textos ("12,57,25") em vez de somar os números.']],
          },
        ),
        code(
          'A tabela de preços usa o padrão brasileiro: "2.150,50" é duas mil, cento e cinquenta reais e cinquenta centavos (variável dados, separador ";"). Leia declarando as duas convenções e devolva o valor total dos três produtos, arredondado a 2 casas.',
          ['valor_total'],
          py`import io
${triple('dados', PRECOS)}
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.')
resultado = pd.DataFrame({'valor_total': [round(df['valor'].sum(), 2)]})`,
          ['py.io', 'py.type-convert'],
          [
            'Há dois sinais diferentes no mesmo número: um marca o milhar, outro marca os centavos.',
            'thousands informa o caractere de milhar, e decimal informa o caractere dos decimais; os dois precisam ser declarados.',
            'pd.read_csv(..., sep=";", decimal=",", thousands=".") e depois round(df["valor"].sum(), 2).',
          ],
          'Com os dois parâmetros, "2.150,50" vira 2150.5. Se o thousands não for declarado, o texto continua inválido como número e a coluna fica como texto.',
          {
            starter: `import io\n${triple('dados', PRECOS)}\ndf = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')\nresultado = ...`,
            errs: [[py`import io
${triple('dados', PRECOS)}
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',')
resultado = pd.DataFrame({'valor_total': [df['valor'].sum()]})`, 'Faltou thousands=".": "2.150,50" e "1.250,00" não viraram número e a coluna ficou como texto, então a soma saiu como um texto concatenado.']],
          },
        ),
        code(
          'No caderno do posto, "n/d" e "-" significam peso não medido (variável dados). Leia o arquivo tratando esses dois textos como nulos e devolva, para cada coluna, quantos nulos ela tem (colunas coluna e nulos).',
          ['coluna', 'nulos'],
          py`import io
${triple('dados', NA)}
df = pd.read_csv(io.StringIO(dados), na_values=['n/d', '-'])
resultado = df.isna().sum().rename_axis('coluna').reset_index(name='nulos')`,
          ['py.io', 'py.nulls'],
          [
            'Campo vazio o pandas já lê como nulo; os textos "n/d" e "-" ele só trata como texto comum.',
            'na_values recebe a lista de textos que devem ser lidos como nulo.',
            'Passe na_values=["n/d", "-"] e conte com df.isna().sum(); rename_axis e reset_index(name=...) montam as duas colunas.',
          ],
          'Declarar os nulos disfarçados na leitura tem um bônus: kg deixa de ser texto e vira número (com NaN). Sem isso, isna() não os enxerga e a coluna segue como texto.',
          {
            starter: `import io\n${triple('dados', NA)}\ndf = pd.read_csv(io.StringIO(dados))\nresultado = ...`,
            errs: [[py`import io
${triple('dados', NA)}
df = pd.read_csv(io.StringIO(dados))
resultado = df.isna().sum().rename_axis('coluna').reset_index(name='nulos')`, 'Sem na_values, "n/d" e "-" continuam sendo textos, e isna() só enxerga os campos vazios. A coluna kg aparece com 0 nulos e nota com 1.']],
          },
        ),
        code(
          'Os códigos de espécie têm sempre 3 caracteres, com zeros à esquerda ("007"), e o sistema rejeita códigos de outro tamanho (variável dados). Leia o arquivo mantendo codigo como texto e devolva codigo e tamanho (quantidade de caracteres do código lido).',
          ['codigo', 'tamanho'],
          py`import io
${triple('dados', CODIGOS)}
df = pd.read_csv(io.StringIO(dados), dtype={'codigo': str})
df['tamanho'] = df['codigo'].str.len()
resultado = df[['codigo', 'tamanho']]`,
          ['py.io', 'py.dtypes', 'py.strings'],
          [
            'Compare o que o pandas faz com "007" quando acha que a coluna é numérica: o tamanho do código depende do tipo lido.',
            'dtype recebe um dicionário {coluna: tipo} para fixar o tipo de colunas específicas na leitura.',
            'dtype={"codigo": str} mantém "007" como texto; depois df["codigo"].str.len() mede o tamanho.',
          ],
          'Número não tem zero à esquerda: lido como inteiro, "007" vira 7 (1 caractere) e a informação se perde. Códigos, CEPs, telefones e CPFs devem ser lidos como texto.',
          {
            starter: `import io\n${triple('dados', CODIGOS)}\ndf = pd.read_csv(io.StringIO(dados))\nresultado = ...`,
            errs: [[py`import io
${triple('dados', CODIGOS)}
df = pd.read_csv(io.StringIO(dados))
df['tamanho'] = df['codigo'].astype(str).str.len()
resultado = df[['codigo', 'tamanho']]`, 'Sem dtype, codigo foi lido como inteiro e os zeros à esquerda se perderam (007 virou 7, tamanho 1). Leia a coluna como str.']],
          },
        ),
        code(
          'As datas do posto estão no padrão brasileiro dia/mês/ano (variável dados). Leia o arquivo convertendo data para data de verdade já na leitura e devolva mes (número do mês) e kg (soma do mês).',
          ['mes', 'kg'],
          py`import io
${triple('dados', DATAS)}
df = pd.read_csv(io.StringIO(dados), parse_dates=['data'], dayfirst=True)
resultado = df.groupby(df['data'].dt.month).agg(kg=('kg', 'sum')).rename_axis('mes').reset_index()`,
          ['py.io', 'py.datetime', 'py.groupby'],
          [
            '"03/04/2026" é 3 de abril ou 4 de março? A resposta depende de quem lê.',
            'parse_dates lista as colunas a converter; dayfirst=True avisa que o dia vem antes do mês.',
            'Depois da leitura, df["data"].dt.month dá o número do mês para o groupby.',
          ],
          'Sem dayfirst=True o pandas assume mês/dia (padrão americano) quando a data é ambígua, e as colheitas de abril viram março. parse_dates evita um passo de pd.to_datetime depois da leitura.',
          {
            starter: `import io\n${triple('dados', DATAS)}\ndf = pd.read_csv(io.StringIO(dados), ...)\nresultado = ...`,
            errs: [[py`import io
${triple('dados', DATAS)}
df = pd.read_csv(io.StringIO(dados), parse_dates=['data'])
resultado = df.groupby(df['data'].dt.month).agg(kg=('kg', 'sum')).rename_axis('mes').reset_index()`, 'Sem dayfirst=True as datas foram lidas como mês/dia: 03/04 virou 4 de março e os meses saíram trocados. Informe que o dia vem primeiro.']],
          },
        ),
        code(
          'Leia o relatório do posto Vale (variável dados: separador ";", vírgula decimal, ponto de milhar, "n/d" como nulo, datas dia/mês/ano). Calcule valor = kg x preco_kg de cada linha, ligue com species pelo nome da espécie (coluna especie do arquivo, name do catálogo) e devolva category e valor (soma, 2 casas). Linhas sem preço entram como valor nulo e não somam.',
          ['category', 'valor'],
          py`import io
${triple('dados', VALE)}
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', thousands='.', na_values=['n/d'], parse_dates=['data'], dayfirst=True)
df['valor'] = df['kg'] * df['preco_kg']
m = df.merge(species, left_on='especie', right_on='name')
resultado = m.groupby('category', as_index=False).agg(valor=('valor', 'sum')).round(2)`,
          ['py.io', 'py.merge', 'py.groupby'],
          [
            'Primeiro acerte a leitura: o arquivo mistura quatro convenções (separador, decimal, milhar, nulos e datas).',
            'Leia com todos os parâmetros de uma vez; só depois calcule o valor e junte com o catálogo pelo nome.',
            'merge com left_on="especie" e right_on="name"; depois groupby por category somando valor e round(2).',
          ],
          'A leitura correta torna o resto trivial: kg e preco_kg chegam como números (a Trufa-sombria vem com preço nulo, valor nulo, e a soma da Fungo fica 0). O preço "1.120,00" da Resina-âmbar só vira número porque thousands="." foi declarado.',
          {
            starter: `import io\n${triple('dados', VALE)}\ndf = pd.read_csv(io.StringIO(dados), ...)\nresultado = ...`,
            d: 'medium',
            errs: [[py`import io
${triple('dados', VALE)}
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', na_values=['n/d'], parse_dates=['data'], dayfirst=True)
df['preco_kg'] = pd.to_numeric(df['preco_kg'], errors='coerce')
df['valor'] = df['kg'] * df['preco_kg']
m = df.merge(species, left_on='especie', right_on='name')
resultado = m.groupby('category', as_index=False).agg(valor=('valor', 'sum')).round(2)`, 'Sem thousands=".", o preço "1.120,00" não virou número e a conversão com errors="coerce" o transformou em nulo: a Resina-âmbar ficou com valor 0. Declare o ponto de milhar na leitura.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M3: encoding e estrutura do texto
    // -----------------------------------------------------------------------
    {
      title: 'Letras que Mudam',
      briefing: 'Um arquivo é uma sequência de bytes, e o encoding diz como esses bytes viram letras. Sistemas antigos gravam em latin-1; sistemas novos, em UTF-8. Também chegam arquivos com títulos antes do cabeçalho, comentários e espaços sobrando. Aqui você usa encoding, skiprows, skipfooter, comment e skipinitialspace, e vê como o texto de um arquivo pode ser lido linha a linha com splitlines.',
      difficulty: 'medium',
      exercises: [
        code(
          'O posto Sul grava em latin-1 (variável bruto, em bytes). Leia com io.BytesIO(bruto) informando o encoding certo e devolva zona e kg das zonas com mais de 2 kg.',
          ['zona', 'kg'],
          py`import io
bruto = ${'"""'}${LATIN}${'"""'}.encode('latin-1')
df = pd.read_csv(io.BytesIO(bruto), sep=';', decimal=',', encoding='latin-1')
resultado = df[df['kg'] > 2]`,
          ['py.io', 'py.strings'],
          [
            'Bytes não são letras: o pandas precisa saber a tabela de caracteres usada para gravar o arquivo.',
            'O parâmetro encoding aceita nomes como "utf-8" e "latin-1". Para bytes, use io.BytesIO em vez de StringIO.',
            'pd.read_csv(io.BytesIO(bruto), sep=";", decimal=",", encoding="latin-1").',
          ],
          'Ler latin-1 como UTF-8 dá erro ou, com encoding_errors="replace", troca os acentos por "�" e o dado perde informação para sempre. O encoding correto precisa vir da origem do arquivo.',
          {
            starter: `import io\nbruto = """${LATIN}""".encode('latin-1')\ndf = pd.read_csv(io.BytesIO(bruto), sep=';', decimal=',', ...)\nresultado = ...`,
            errs: [[py`import io
bruto = ${'"""'}${LATIN}${'"""'}.encode('latin-1')
df = pd.read_csv(io.BytesIO(bruto), sep=';', decimal=',', encoding='utf-8', encoding_errors='replace')
resultado = df[df['kg'] > 2]`, 'Com encoding utf-8 os acentos de latin-1 viraram "�" ("P�ntano Antigo"). O texto está certo na origem: leia com encoding="latin-1".']],
          },
        ),
        pick(
          'Depois de uma leitura, a zona "Pântano Antigo" aparece como "PÃ¢ntano Antigo" no DataFrame. O que provavelmente aconteceu?',
          [
            'O arquivo foi gravado em UTF-8 e lido como latin-1',
            'O arquivo foi gravado em latin-1 e lido como UTF-8',
            'O arquivo estava corrompido e o texto original não existe mais',
            'Faltou declarar o decimal na leitura',
          ],
          0,
          ['py.io', 'py.interpretation'],
          [
            'Esse tipo de defeito, letras acentuadas viradas em duas letras estranhas, tem nome: mojibake.',
            'Em UTF-8, "â" ocupa dois bytes. Se cada byte for lido como uma letra de latin-1, aparecem dois caracteres.',
            'Pergunte qual encoding gravou os bytes e qual leu: o erro está na combinação.',
          ],
          'O "â" em UTF-8 são dois bytes (C3 A2). Lidos como latin-1, viram "Ã" e "¢". A solução é reler o arquivo com encoding="utf-8". O inverso (latin-1 lido como UTF-8) costuma dar erro de decodificação ou o caractere "�".',
          [[1, 'O inverso costuma gerar erro de decodificação ou o caractere "�", não o par "Ã¢".'], [2, 'O texto não está corrompido: os bytes originais estão corretos, e só a leitura usou a tabela errada.']],
          { ctx: snippet("df = pd.read_csv(io.BytesIO(bruto), sep=';', encoding='latin-1')\nprint(df['zona'][0])   # PÃ¢ntano Antigo") },
        ),
        code(
          'O relatório do posto Vale (variável dados) traz duas linhas de título antes do cabeçalho e uma linha "Total" no rodapé. Leia só a tabela, pulando o título e o rodapé (skiprows e skipfooter; skipfooter exige engine="python"), e devolva o kg total, arredondado a 2 casas.',
          ['kg_total'],
          py`import io
${triple('dados', RELATORIO)}
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', skiprows=2, skipfooter=1, engine='python')
resultado = pd.DataFrame({'kg_total': [round(df['kg'].sum(), 2)]})`,
          ['py.io', 'py.business-metric'],
          [
            'O pandas só acha o cabeçalho certo se as linhas de título forem puladas, e o rodapé não é espécie de coleta.',
            'skiprows=N ignora as N primeiras linhas; skipfooter=N ignora as N últimas (com engine="python").',
            'Com skiprows=2 e skipfooter=1 sobram só as duas espécies; some o kg delas.',
          ],
          'A linha "Total" no rodapé dobraria a soma (7,3 + 7,3). Linhas de resumo dentro do arquivo são uma fonte clássica de dupla contagem: removê-las na leitura é mais seguro do que filtrar depois.',
          {
            starter: `import io\n${triple('dados', RELATORIO)}\ndf = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', ...)\nresultado = ...`,
            errs: [[py`import io
${triple('dados', RELATORIO)}
df = pd.read_csv(io.StringIO(dados), sep=';', decimal=',', skiprows=2)
resultado = pd.DataFrame({'kg_total': [round(df['kg'].sum(), 2)]})`, 'A linha "Total" do rodapé foi somada junto: 14,6 em vez de 7,3. Pule a última linha com skipfooter=1 (engine="python").']],
          },
        ),
        code(
          'O arquivo do Pântano tem espaços depois das vírgulas e nos nomes das colunas (variável dados). Leia com skipinitialspace=True, limpe os nomes das colunas e devolva zona e kg_total (soma de kg por zona).',
          ['zona', 'kg_total'],
          py`import io
${triple('dados', ESPACOS)}
df = pd.read_csv(io.StringIO(dados), skipinitialspace=True)
df.columns = df.columns.str.strip()
resultado = df.groupby('zona', as_index=False).agg(kg_total=('kg', 'sum'))`,
          ['py.io', 'py.text-clean'],
          [
            'Compare o nome das colunas que o pandas leu com o que você digitaria: sobrou algum espaço?',
            'skipinitialspace=True descarta espaços depois do separador, mas espaços antes da vírgula do cabeçalho continuam nos nomes.',
            'df.columns = df.columns.str.strip() limpa os nomes das colunas.',
          ],
          'Os dois problemas são diferentes: skipinitialspace trata os espaços que vêm DEPOIS da vírgula (valores), e o strip nos nomes trata o espaço que sobra ANTES da vírgula no cabeçalho ("kg " em vez de "kg").',
          {
            starter: `import io\n${triple('dados', ESPACOS)}\ndf = pd.read_csv(io.StringIO(dados), ...)\nresultado = ...`,
            errs: [[py`import io
${triple('dados', ESPACOS)}
df = pd.read_csv(io.StringIO(dados))
df.columns = df.columns.str.strip()
resultado = df.groupby('zona', as_index=False).agg(kg_total=('kg', 'sum'))`, 'Os valores de texto continuaram com um espaço na frente (" Bosque Norte"), então a mesma zona virou dois grupos. Sem skipinitialspace=True, só os nomes das colunas foram limpos.']],
          },
        ),
        code(
          'Sem usar pd.read_csv, transforme o texto do arquivo (variável dados) em uma lista de dicionários: use splitlines() para separar as linhas, ignore o cabeçalho, quebre cada linha em ";" e converta o kg (vírgula decimal) para float. Monte o DataFrame e devolva zona e kg_total (soma por zona).',
          ['zona', 'kg_total'],
          py`${triple('dados', MANUAL)}
linhas = dados.strip().splitlines()
registros = []
for linha in linhas[1:]:
    zona, kg = linha.split(';')
    registros.append({'zona': zona, 'kg': float(kg.replace(',', '.'))})
df = pd.DataFrame(registros)
resultado = df.groupby('zona', as_index=False).agg(kg_total=('kg', 'sum'))`,
          ['py.io', 'py.loops', 'py.strings'],
          [
            'Um arquivo de texto é uma string longa: dê uma olhada em como ela se divide em linhas e depois em campos.',
            'splitlines() devolve a lista de linhas; split(";") quebra uma linha em campos; a primeira linha é o cabeçalho.',
            'Percorra linhas[1:], converta com float(kg.replace(",", ".")), junte tudo numa lista de dicionários e passe para pd.DataFrame.',
          ],
          'É o que o read_csv faz por baixo dos panos. Fazer na mão ajuda a entender o formato, mas para arquivos reais (aspas, campos vazios, linhas quebradas) o read_csv é mais seguro.',
          {
            starter: `${triple('dados', MANUAL)}\nlinhas = dados.strip().splitlines()\nregistros = []\nfor linha in linhas[1:]:\n    ...\ndf = pd.DataFrame(registros)\nresultado = ...`,
            errs: [[py`${triple('dados', MANUAL)}
linhas = dados.strip().splitlines()
registros = []
for linha in linhas[1:]:
    zona, kg = linha.split(';')
    registros.append({'zona': zona, 'kg': float(kg.replace(',', ''))})
df = pd.DataFrame(registros)
resultado = df.groupby('zona', as_index=False).agg(kg_total=('kg', 'sum'))`, 'A vírgula decimal foi apagada em vez de trocada por ponto: "4,5" virou 45. Use replace(",", ".") antes do float.']],
          },
        ),
        num(
          'O arquivo abaixo é lido com pd.read_csv(io.StringIO(texto), comment="#"). Linhas em branco são ignoradas e linhas que começam com # são comentários. Quantas linhas de dados o DataFrame terá (sem contar o cabeçalho)?',
          [4],
          ['py.io', 'py.interpretation'],
          [
            'Risque do texto o que não é dado: comentários, linhas em branco e a linha do cabeçalho.',
            'comment="#" faz o pandas ignorar as linhas que começam com #; as linhas em branco também são puladas.',
            'Conte as linhas que sobram depois do cabeçalho "zona,kg".',
          ],
          'Sobram 4 linhas de dados: Bosque Norte (4.5), Vale Sombrio (7.2), Bosque Norte (3.5) e Clareira Dourada (6.4). Os dois comentários e a linha em branco não contam, e "zona,kg" é o cabeçalho.',
          [[6, 'Você contou também as duas linhas de comentário. Com comment="#" elas são ignoradas.'], [7, 'Você contou todas as linhas depois do cabeçalho, inclusive o comentário e a linha em branco.']],
          { ctx: { code: { language: 'text', source: COMENTADO } } },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M4: escrever arquivos
    // -----------------------------------------------------------------------
    {
      title: 'Escrevendo de Volta',
      briefing: 'Ler é metade do ofício: o escriba também entrega arquivos. df.to_csv() sem caminho devolve o conteúdo como texto, com parâmetros como index, sep, decimal, columns e header. df.to_json(orient="records") produz uma lista de objetos, e json.loads com pd.json_normalize abre JSON aninhado.',
      difficulty: 'medium',
      exercises: [
        code(
          'Gere o conteúdo CSV (como texto, com to_csv sem caminho) das 3 primeiras colheitas do Bosque Norte em harvests, só com harvest_id, kg e value e sem a coluna de índice.',
          ['valor'],
          py`resultado = harvests[harvests['zone'] == 'Bosque Norte'].head(3)[['harvest_id', 'kg', 'value']].to_csv(index=False)`,
          ['py.io', 'py.select'],
          [
            'Quando to_csv não recebe caminho, ele devolve o conteúdo em vez de gravar um arquivo.',
            'Por padrão o to_csv grava também o índice do DataFrame como uma primeira coluna sem nome.',
            'Filtre, pegue as 3 primeiras, selecione as 3 colunas e finalize com .to_csv(index=False).',
          ],
          'index=False evita a coluna extra de índice, que mais tarde voltaria como "Unnamed: 0" ao reler o arquivo. O resultado é um texto único com quebras de linha.',
          {
            starter: "resultado = harvests[harvests['zone'] == 'Bosque Norte']...",
            errs: [[py`resultado = harvests[harvests['zone'] == 'Bosque Norte'].head(3)[['harvest_id', 'kg', 'value']].to_csv()`, 'O CSV saiu com uma coluna de índice na frente de cada linha. Use index=False para gravar só os dados.']],
          },
        ),
        code(
          'O financeiro abre os arquivos no Excel em português: precisa de ponto e vírgula entre os campos e vírgula decimal. Gere o texto CSV das 3 primeiras linhas de harvests (harvest_id, kg, value), sem índice, nesse formato.',
          ['valor'],
          py`resultado = harvests.head(3)[['harvest_id', 'kg', 'value']].to_csv(sep=';', decimal=',', index=False)`,
          ['py.io'],
          [
            'O to_csv tem os mesmos parâmetros de formato do read_csv.',
            'sep define o separador de campos e decimal define o caractere dos decimais.',
            'to_csv(sep=";", decimal=",", index=False) depois de selecionar as 3 colunas das 3 primeiras linhas.',
          ],
          'Escrever e ler precisam usar a mesma convenção: um arquivo gravado com decimal="," só é lido corretamente por quem declara decimal="," no read_csv.',
          {
            errs: [[py`resultado = harvests.head(3)[['harvest_id', 'kg', 'value']].to_csv(sep=';', index=False)`, 'Só o separador mudou; os números continuaram com ponto decimal. Acrescente decimal=",".']],
          },
        ),
        code(
          'O sistema do armazém espera as colunas zone e kg das 3 primeiras colheitas de harvests, nessa ordem, sem linha de cabeçalho e sem índice. Gere o texto do CSV.',
          ['valor'],
          py`resultado = harvests.head(3).to_csv(columns=['zone', 'kg'], header=False, index=False)`,
          ['py.io'],
          [
            'Duas coisas mudam no formato do arquivo: quais colunas saem e se a linha de nomes é gravada.',
            'to_csv tem os parâmetros columns (lista e ordem das colunas) e header (se grava a linha de nomes).',
            'columns=["zone", "kg"], header=False e index=False, sobre as 3 primeiras linhas.',
          ],
          'columns escolhe e ordena as colunas já na escrita, sem precisar criar um DataFrame intermediário. header=False é o par do header=None da leitura.',
          {
            errs: [[py`resultado = harvests.head(3).to_csv(columns=['zone', 'kg'], index=False)`, 'O cabeçalho "zone,kg" foi gravado como primeira linha. O sistema espera só as linhas de dados: use header=False.']],
          },
        ),
        code(
          'Gere o JSON (texto) dos coletores 8 e 9 de collectors, com as colunas collector_id e name, como lista de objetos (um por coletor) e sem transformar os acentos em códigos \\uXXXX.',
          ['valor'],
          py`resultado = collectors[collectors['collector_id'].isin([8, 9])][['collector_id', 'name']].to_json(orient='records', force_ascii=False)`,
          ['py.io', 'py.isin-between'],
          [
            'O JSON padrão do pandas tem o formato {coluna: {linha: valor}}; o pedido é uma lista de objetos.',
            'orient="records" gera [{...}, {...}]; force_ascii=False mantém as letras acentuadas.',
            'Filtre com isin, selecione as 2 colunas e termine com .to_json(orient="records", force_ascii=False).',
          ],
          'orient="records" é o formato que APIs e sistemas web esperam. Com force_ascii=True (padrão), "Bétula" seria gravado como "B\\u00e9tula": válido, mas ilegível para quem abre o arquivo.',
          {
            errs: [[py`resultado = collectors[collectors['collector_id'].isin([8, 9])][['collector_id', 'name']].to_json(orient='records')`, 'Sem force_ascii=False o acento de "Bétula" foi gravado como código (\\u00e9). O JSON é válido, mas o pedido é para manter as letras acentuadas.']],
          },
        ),
        code(
          'A API da guilda devolveu o JSON abaixo (variável texto), com o coletor aninhado dentro de cada colheita. Abra com json.loads e pd.json_normalize (que achata os objetos aninhados em colunas como "coletor.nome") e devolva coletor e kg_total (soma por nome do coletor).',
          ['coletor', 'kg_total'],
          py`import json
texto = '${JSON_NESTED}'
df = pd.json_normalize(json.loads(texto))
resultado = df.groupby('coletor.nome', as_index=False).agg(kg_total=('kg', 'sum')).rename(columns={'coletor.nome': 'coletor'})`,
          ['py.io', 'py.groupby', 'py.dicts'],
          [
            'O JSON tem um nível dentro de outro: o nome do coletor está dentro do objeto "coletor".',
            'pd.json_normalize recebe a lista de dicionários e cria colunas com nomes como "coletor.nome" e "coletor.id".',
            'Agrupe por "coletor.nome", some kg e renomeie a coluna do grupo para coletor.',
          ],
          'json.loads converte o texto em listas e dicionários do Python; json_normalize achata esse aninhamento em colunas. Agrupar por "coletor.id" também funcionaria, mas "id" (sem prefixo) é o identificador da colheita, não do coletor.',
          {
            starter: `import json\ntexto = '${JSON_NESTED}'\ndados = json.loads(texto)\ndf = ...\nresultado = ...`,
            errs: [[py`import json
texto = '${JSON_NESTED}'
df = pd.json_normalize(json.loads(texto))
resultado = df.groupby('id', as_index=False).agg(kg_total=('kg', 'sum')).rename(columns={'id': 'coletor'})`, 'A coluna "id" é o identificador da colheita, não do coletor: cada colheita virou um grupo. O nome do coletor está em "coletor.nome".']],
          },
        ),
        code(
          'Grave as colheitas de harvests como texto CSV (to_csv sem índice), leia esse texto de volta com read_csv convertendo harvest_date para data na leitura (parse_dates) e devolva mes (texto AAAA-MM) e colheitas (quantidade), ordenado por mes.',
          ['mes', 'colheitas'],
          py`import io
texto = harvests.to_csv(index=False)
df = pd.read_csv(io.StringIO(texto), parse_dates=['harvest_date'])
df['mes'] = df['harvest_date'].dt.strftime('%Y-%m')
resultado = df.groupby('mes', as_index=False).agg(colheitas=('harvest_id', 'count'))`,
          ['py.io', 'py.datetime', 'py.groupby'],
          [
            'No CSV não existe tipo de dado: tudo é texto, inclusive as datas, e o tipo precisa ser reconstruído na leitura.',
            'parse_dates devolve a coluna como data, o que libera o acessor .dt.',
            'Depois da leitura, df["harvest_date"].dt.strftime("%Y-%m") dá o texto do mês para o groupby.',
          ],
          'Ida e volta: o DataFrame original tinha datas de verdade, mas depois de to_csv/read_csv a coluna volta como texto, a menos que se peça parse_dates. É o motivo de arquivos intermediários em CSV perderem tipos e de formatos como parquet existirem.',
          {
            ordered: true,
            errs: [[py`import io
texto = harvests.to_csv(index=False)
df = pd.read_csv(io.StringIO(texto))
df['mes'] = df['harvest_date'].str[:7]
resultado = df.groupby('mes', as_index=False).agg(colheitas=('harvest_id', 'nunique')).head(5)`, 'Você devolveu só os 5 primeiros meses. São seis meses de colheita (jan a jun): devolva todos.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M5: armadilhas
    // -----------------------------------------------------------------------
    {
      title: 'Armadilhas dos Arquivos',
      briefing: 'O escriba guarda histórias de arquivos que enganaram bons analistas: um índice que vira coluna, zeros que desaparecem, números lidos como texto, linhas quebradas. Aqui você reconhece o sintoma, descobre a causa e corrige a leitura.',
      difficulty: 'hard',
      exercises: [
        code(
          'Um colega gravou o arquivo com to_csv() sem index=False e, ao ler, apareceu uma coluna "Unnamed: 0". O texto está na variável dados (gerado no código inicial). Corrija a LEITURA para que o índice gravado volte a ser índice e devolva a lista dos nomes de colunas lidos.',
          ['valor'],
          py`import io
dados = harvests.head(3)[['harvest_id', 'zone', 'kg']].to_csv()
df = pd.read_csv(io.StringIO(dados), index_col=0)
resultado = list(df.columns)`,
          ['py.io', 'py.debug'],
          [
            'Veja a primeira linha do texto: há uma coluna sem nome antes de harvest_id.',
            'Essa coluna é o índice do DataFrame gravado junto. O read_csv pode usá-la como índice em vez de coluna.',
            'index_col=0 usa a primeira coluna como índice, e ela deixa de aparecer em df.columns.',
          ],
          'O ideal é corrigir na origem (to_csv(index=False)), mas nem sempre se controla quem grava. index_col=0 na leitura resolve quando o arquivo já existe.',
          {
            starter: `import io\ndados = harvests.head(3)[['harvest_id', 'zone', 'kg']].to_csv()\ndf = pd.read_csv(io.StringIO(dados))\nresultado = list(df.columns)`,
            errs: [[py`import io
dados = harvests.head(3)[['harvest_id', 'zone', 'kg']].to_csv()
df = pd.read_csv(io.StringIO(dados))
resultado = list(df.columns)`, 'A coluna "Unnamed: 0" continua na lista. Leia com index_col=0 para o índice gravado voltar a ser índice.']],
          },
        ),
        pick(
          'Os CEPs "01310-100" e os códigos "00123" foram lidos de um CSV e os zeros à esquerda de "00123" desapareceram (virou 123). Qual é a correção certa?',
          [
            'Ler a coluna como texto: dtype={"codigo": str}',
            'Preencher com zeros depois, sempre com 5 dígitos, em todas as colunas numéricas',
            'Usar decimal="," na leitura',
            'Converter a coluna com astype(float) para preservar o valor',
          ],
          0,
          ['py.io', 'py.dtypes'],
          [
            'Códigos identificam, não medem: não se somam nem se comparam como números.',
            'O pandas só apaga os zeros porque inferiu um tipo numérico.',
            'Peça o tipo certo já na leitura, antes que a informação se perca.',
          ],
          'Identificadores devem ser lidos como texto desde o início. Reconstruir zeros depois (zfill) é um remendo que pressupõe o tamanho original e pode mascarar códigos que realmente tinham outro tamanho. decimal="," e astype(float) não têm relação com o problema.',
          [[1, 'Preencher com zeros é um remendo: depende de saber o tamanho original do código e vale só para uma coluna. O certo é impedir a perda na leitura.'], [3, 'Converter para float não devolve os zeros: 123.0 continua sem eles e ainda cria um decimal.']],
        ),
        code(
          'O parceiro americano manda valores como "1,250.50" (vírgula de milhar e ponto decimal, entre aspas), e o campo é separado por vírgula (variável dados). Leia declarando o milhar e devolva o valor total, arredondado a 2 casas.',
          ['valor_total'],
          py`import io
${triple('dados', AMERICANO)}
df = pd.read_csv(io.StringIO(dados), thousands=',')
resultado = pd.DataFrame({'valor_total': [round(df['valor'].sum(), 2)]})`,
          ['py.io', 'py.type-convert'],
          [
            'Aqui é o formato inverso do brasileiro: o ponto é decimal e a vírgula é milhar.',
            'As aspas protegem a vírgula de milhar para que ela não seja confundida com o separador de campos.',
            'thousands="," ensina o pandas a ignorar a vírgula de milhar ao converter para número.',
          ],
          'Sem thousands, os valores entre aspas continuam sendo texto e a coluna inteira vira object; a soma concatena os textos. Cada fonte tem sua convenção, e a leitura precisa declará-la explicitamente.',
          {
            starter: `import io\n${triple('dados', AMERICANO)}\ndf = pd.read_csv(io.StringIO(dados))\nresultado = ...`,
            errs: [[py`import io
${triple('dados', AMERICANO)}
df = pd.read_csv(io.StringIO(dados))
resultado = pd.DataFrame({'valor_total': [df['valor'].sum()]})`, 'Sem thousands="," a coluna valor ficou como texto e a soma juntou as strings. Declare a vírgula de milhar na leitura.']],
          },
        ),
        code(
          'Duas linhas do arquivo (variável dados) estão defeituosas: a 912 tem um campo a mais (o read_csv comum dá erro) e a 914 tem um campo a menos (o pandas completa com nulo). Leia pulando as linhas que não cabem na tabela (on_bad_lines="skip") e devolva um DataFrame de uma linha com lidas (linhas lidas), com_kg_nulo (lidas com kg nulo) e descartadas (linhas de dados do texto que não entraram).',
          ['lidas', 'com_kg_nulo', 'descartadas'],
          py`import io
${triple('dados', DEFEITUOSO)}
total = len(dados.strip().splitlines()) - 1
df = pd.read_csv(io.StringIO(dados), on_bad_lines='skip')
resultado = pd.DataFrame({'lidas': [len(df)], 'com_kg_nulo': [int(df['kg'].isna().sum())], 'descartadas': [total - len(df)]})`,
          ['py.io', 'py.exceptions', 'py.validation'],
          [
            'Uma linha com campos demais não cabe na tabela; uma com campos de menos cabe, só que incompleta.',
            'on_bad_lines="skip" descarta as linhas com campos a mais. O total de linhas de dados você pega do próprio texto (splitlines, menos o cabeçalho).',
            'descartadas = total de linhas de dados - len(df). O kg nulo vem de df["kg"].isna().sum().',
          ],
          'O "skip" é silencioso: sem contar o que foi descartado, a perda passa despercebida. Aqui, 1 linha foi descartada (912) e outra foi lida incompleta (914, com kg nulo): são defeitos de naturezas diferentes e merecem tratamentos diferentes.',
          {
            starter: `import io\n${triple('dados', DEFEITUOSO)}\ntotal = len(dados.strip().splitlines()) - 1\ndf = pd.read_csv(io.StringIO(dados), ...)\nresultado = ...`,
            d: 'hard',
            errs: [[py`import io
${triple('dados', DEFEITUOSO)}
total = len(dados.strip().splitlines()) - 1
df = pd.read_csv(io.StringIO(dados), on_bad_lines='skip')
resultado = pd.DataFrame({'lidas': [len(df)], 'com_kg_nulo': [0], 'descartadas': [total - len(df.dropna())]})`, 'Você contou a linha 914 (campo a menos) como descartada, mas ela foi lida, só com kg nulo. Descartada é apenas a linha que não coube na tabela.']],
          },
        ),
        pick(
          'Depois de ler um arquivo, df["kg"].dtype é object (texto) e df["kg"].sum() devolve um texto enorme. O arquivo tem números como 4.5 e 7.2 e uma linha com "n/d". Qual é a melhor causa e correção?',
          [
            'O "n/d" faz a coluna ser lida como texto; declare na_values=["n/d"] na leitura',
            'O pandas não sabe somar colunas lidas de CSV; use sum() duas vezes',
            'O decimal está errado; use decimal="n"',
            'A soma só funciona depois de ordenar a coluna',
          ],
          0,
          ['py.io', 'py.dtypes', 'py.debug'],
          [
            'Uma coluna numérica só é numérica se todos os valores forem números (ou nulos reconhecidos).',
            'Um texto qualquer no meio da coluna obriga o pandas a guardar tudo como texto.',
            'A correção melhor é na leitura: diga o que significa "n/d".',
          ],
          'Um único "n/d" impede a inferência numérica: a coluna toda fica como object e o sum() concatena. na_values converte o texto em nulo e o resto da coluna volta a ser float. pd.to_numeric(errors="coerce") também resolveria, só que depois da leitura.',
          [[1, 'Colunas lidas de CSV somam normalmente quando o tipo está certo. O problema é o tipo object causado pelo "n/d".'], [2, 'decimal define o separador dos decimais; "n" não faz sentido, e o problema nem é o decimal.']],
        ),
        code(
          'O relatório semanal do Vale (variável dados) chega em latin-1, com um título antes do cabeçalho, ";" e vírgula decimal, "n/d" como nulo e datas dia/mês/ano. Leia tudo certo (BytesIO + encoding), ligue coletor_id ao cadastro collectors e devolva guild e kg_total (soma de kg válido por guilda, 2 casas).',
          ['guild', 'kg_total'],
          py`import io
${triple('dados', SEMANA)}
bruto = dados.encode('latin-1')
df = pd.read_csv(io.BytesIO(bruto), sep=';', decimal=',', na_values=['n/d'], skiprows=1, parse_dates=['data'], dayfirst=True, encoding='latin-1')
m = df.merge(collectors, left_on='coletor_id', right_on='collector_id')
resultado = m.groupby('guild', as_index=False).agg(kg_total=('kg', 'sum')).round(2)`,
          ['py.io', 'py.merge', 'py.groupby'],
          [
            'Resolva a leitura primeiro (encoding, título, separador, decimal, nulos e datas) e confira o df antes de juntar.',
            'O nome da chave é diferente nas duas tabelas: coletor_id no arquivo e collector_id no cadastro.',
            'merge(collectors, left_on="coletor_id", right_on="collector_id") e depois groupby por guild somando kg.',
          ],
          'Com o "n/d" lido como nulo, o coletor 8 soma apenas os 4,0 válidos (o nulo é ignorado pela soma). Se o "n/d" tivesse ficado como texto, a coluna kg inteira seria texto e o groupby não somaria nada.',
          {
            starter: `import io\n${triple('dados', SEMANA)}\nbruto = dados.encode('latin-1')\ndf = pd.read_csv(io.BytesIO(bruto), ...)\nresultado = ...`,
            d: 'hard',
            errs: [[py`import io
${triple('dados', SEMANA)}
bruto = dados.encode('latin-1')
df = pd.read_csv(io.BytesIO(bruto), sep=';', decimal=',', na_values=['n/d'], skiprows=1, encoding='latin-1')
m = df.merge(collectors, left_on='coletor_id', right_on='collector_id', how='inner')
resultado = m.dropna(subset=['kg']).groupby('guild', as_index=False).agg(kg_total=('kg', 'mean')).round(2)`, 'Você calculou a média por guilda em vez da soma (kg_total). A soma de Musgo é 19,75 e a de Copa é 4,0.']],
          },
        ),
      ],
    },
  ],
  exam: [
    q('Como pd.read_csv é usado em um texto que está numa variável (e não num arquivo de verdade)?', ['pd.read_csv(io.StringIO(texto))', 'pd.read_csv(texto)', 'pd.read_csv(open(texto))', 'pd.read_text(texto)'], 0, 'io.StringIO', 'io.StringIO embrulha o texto como se fosse um arquivo aberto. Passar o texto direto faria o pandas procurar um arquivo com aquele nome.'),
    q('Um CSV tem campos separados por ponto e vírgula. Sem informar o separador, o que o read_csv devolve?', ['Um DataFrame com uma única coluna contendo a linha inteira', 'Um erro de separador obrigatório', 'Um DataFrame correto, porque o pandas detecta o separador sempre', 'Um DataFrame vazio'], 0, 'sep', 'O padrão é a vírgula. Sem ela na linha, o pandas lê cada linha como um campo só. Conferir o shape depois da leitura revela o problema.'),
    q('Qual combinação lê corretamente o número "2.150,50" do formato brasileiro?', ['decimal="," e thousands="."', 'decimal="." e thousands=","', 'Só decimal=","', 'sep=";" e decimal="."'], 0, 'decimal e thousands', 'thousands="." remove o ponto de milhar e decimal="," converte a vírgula decimal. As outras combinações deixam o valor como texto ou o leem trocado.'),
    q('Para que serve na_values=["n/d", "-"] no read_csv?', ['Ler esses textos como nulos (NaN)', 'Remover as linhas que os contêm', 'Trocá-los por zero', 'Impedir que a coluna seja numérica'], 0, 'na_values', 'Os textos listados viram NaN, e uma coluna que só tem números e NaN é lida como float. Sem isso, um "n/d" deixa a coluna toda como texto.'),
    q('O que dtype={"codigo": str} resolve em um arquivo com códigos como "007"?', ['Mantém a coluna como texto e preserva os zeros à esquerda', 'Converte a coluna em inteiro', 'Remove os zeros à esquerda', 'Ordena a coluna como texto'], 0, 'dtype', 'Número não guarda zero à esquerda. Identificadores devem ser lidos como texto para não perder informação.'),
    q('"03/04/2026" foi lida como 4 de março. Qual parâmetro corrige a leitura para o padrão brasileiro?', ['dayfirst=True junto de parse_dates', 'decimal=","', 'sep="/"', 'encoding="latin-1"'], 0, 'dayfirst', 'Por padrão o pandas interpreta datas ambíguas como mês/dia. dayfirst=True indica que o primeiro número é o dia.'),
    q('Uma zona aparece como "PÃ¢ntano Antigo" depois da leitura. Qual é a causa mais provável?', ['O arquivo é UTF-8 e foi lido como latin-1', 'O arquivo é latin-1 e foi lido como UTF-8', 'O arquivo não tem cabeçalho', 'O separador está errado'], 0, 'encoding', 'Cada letra acentuada em UTF-8 ocupa dois bytes; lidos como latin-1, viram dois caracteres. A correção é reler com encoding="utf-8".'),
    q('O relatório tem duas linhas de título antes do cabeçalho e um "Total" no rodapé. Quais parâmetros isolam a tabela?', ['skiprows=2 e skipfooter=1 (engine="python")', 'header=None e nrows=1', 'comment="T" e usecols=2', 'index_col=2'], 0, 'skiprows e skipfooter', 'skiprows ignora as primeiras linhas e skipfooter as últimas. Sem remover o rodapé, a linha de total é contada junto com os dados.'),
    q('Por que usar to_csv(index=False) ao gravar um DataFrame?', ['Para não gravar o índice como uma coluna extra, que voltaria como "Unnamed: 0"', 'Para gravar mais rápido', 'Para gravar sem cabeçalho', 'Para gravar só as primeiras linhas'], 0, 'to_csv', 'O índice é gravado como uma primeira coluna sem nome. Ao reler, ela aparece como "Unnamed: 0" a menos que se use index_col=0.'),
    q('Qual saída de to_json produz uma lista de objetos, um por linha?', ['df.to_json(orient="records")', 'df.to_json()', 'df.to_json(orient="columns")', 'df.to_json(header=False)'], 0, 'to_json', 'orient="records" gera [{"col": valor, ...}, ...]. O padrão agrupa por coluna, o que não é o que APIs costumam esperar.'),
    q('Para que serve pd.json_normalize em um JSON aninhado?', ['Achatar objetos aninhados em colunas como "coletor.nome"', 'Transformar o DataFrame em texto', 'Ordenar as chaves do JSON', 'Remover chaves duplicadas'], 0, 'json_normalize', 'Cada nível aninhado vira parte do nome da coluna, o que permite filtrar e agrupar normalmente.'),
    q('Depois de to_csv e read_csv, as datas de uma coluna voltam como texto. Qual é a causa?', ['O CSV não guarda tipos; é preciso pedir parse_dates na leitura', 'O pandas não suporta datas', 'O to_csv converte datas em números', 'O read_csv ordena as colunas'], 0, 'tipos no CSV', 'CSV é texto puro. A leitura infere números, mas datas exigem parse_dates ou pd.to_datetime.'),
    q('Com on_bad_lines="skip", o que acontece com uma linha que tem campos DEMAIS?', ['Ela é descartada, em silêncio', 'Ela é cortada nos primeiros campos', 'Ela vira nulo', 'O pandas pára com erro'], 0, 'on_bad_lines', 'Linhas que não cabem na tabela são descartadas sem aviso, por isso vale contar linhas de entrada e de saída. Linhas com campos de menos são lidas, com nulos.'),
  ],
  boss: {
    id: 'py-io-boss',
    kind: 'python',
    name: 'O Escriba Trocado',
    epithet: 'Aquele que Escreve em Mil Línguas',
    theme: 'read_csv com sep, decimal, na_values e datas; json_normalize; to_csv com formato',
    artKey: 'serpent:python:csv',
    dataset: F,
    difficulty: 'medium',
    xpReward: 255,
    coinReward: 96,
    description: 'Um escriba de mãos manchadas de tinta que mistura formatos de propósito. Ele entrega pergaminhos em ponto e vírgula, números com vírgula e um registro de coletores em chaves aninhadas.',
    lore: 'O Escriba Trocado foi o primeiro a receber arquivos de todos os postos. Perdeu o juízo quando percebeu que ninguém tinha combinado o formato. Só desiste de confundir quem lê cada arquivo do jeito que ele foi escrito.',
    problem: `O Escriba entrega dois arquivos do posto Vale (em texto, abaixo). O arquivo CSV usa ";", vírgula decimal, "n/d" como nulo e datas dia/mês/ano. O JSON traz o cadastro dos coletores com o nome e a guilda dentro de "perfil". Use io.StringIO, pd.read_csv, json.loads e pd.json_normalize, e o catálogo species do banco.

• Lista (uma coluna, coletor_id): as entregas com kg nulo.
• Por categoria da espécie (category, ligando especie_id ao catálogo species): o kg total válido.
• Por data (data, texto AAAA-MM-DD): o valor total, tratando o nulo como ausente.
• O texto CSV (uma célula) das entregas com kg válido, só as colunas data e kg, em ordem de data (e, na mesma data, de kg), com ";" e vírgula decimal, sem índice. Formate as datas como AAAA-MM-DD antes de gravar.
• Por guilda (guilda, ligando coletor_id ao id do cadastro em JSON): o kg total válido.`,
    context: { code: { language: 'text', source: `# CSV do posto Vale\n${BOSS_CSV}\n# JSON do cadastro\n${BOSS_JSON}` } },
    objectives: [
      { id: 'py-io-boss-nulos', label: 'Pesos não medidos', description: 'coletor_id das entregas com kg nulo.', damage: 20, mode: 'resultset', skill: 'na_values', recoveryStage: 'py-io', solution: py`${BOSS_LER}
resultado = df.loc[df['kg'].isna(), 'coletor_id']` },
      { id: 'py-io-boss-categoria', label: 'Peso por categoria', description: 'kg total válido por category.', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'Ler decimal e ligar ao catálogo', recoveryStage: 'py-io', solution: py`${BOSS_LER}
m = df.merge(species, left_on='especie_id', right_on='species_id')
resultado = m.groupby('category', as_index=False).agg(v=('kg', 'sum'))`, solutionColumn: 'v' },
      { id: 'py-io-boss-datas', label: 'Valor por dia', description: 'valor total por data (AAAA-MM-DD).', damage: 20, mode: 'column', keyColumns: ['data'], skill: 'parse_dates e dayfirst', recoveryStage: 'py-io', solution: py`${BOSS_LER}
df['dia'] = df['data'].dt.strftime('%Y-%m-%d')
resultado = df.groupby('dia', as_index=False).agg(v=('valor', 'sum')).rename(columns={'dia': 'data'})`, solutionColumn: 'v' },
      { id: 'py-io-boss-csv', label: 'O pergaminho de volta', description: 'Texto CSV de data e kg das entregas válidas.', damage: 20, mode: 'resultset', skill: 'to_csv com formato', recoveryStage: 'py-io', solution: py`${BOSS_LER}
ok = df.dropna(subset=['kg']).sort_values(['data', 'kg']).copy()
ok['data'] = ok['data'].dt.strftime('%Y-%m-%d')
resultado = ok[['data', 'kg']].to_csv(sep=';', decimal=',', index=False)` },
      { id: 'py-io-boss-guilda', label: 'Peso por guilda', description: 'kg total válido por guilda do cadastro JSON.', damage: 20, mode: 'column', keyColumns: ['guilda'], skill: 'json_normalize e merge', recoveryStage: 'py-io', solution: py`${BOSS_LER}
cad = pd.json_normalize(json.loads('${BOSS_JSON}'))
m = df.merge(cad, left_on='coletor_id', right_on='id')
resultado = m.groupby('perfil.guilda', as_index=False).agg(v=('kg', 'sum')).rename(columns={'perfil.guilda': 'guilda'})`, solutionColumn: 'v' },
    ],
    hints: bossHints(
      ['Leia uma vez, use cinco', 'Escreva a leitura do CSV uma única vez no topo: sep=";", decimal=",", na_values=["n/d"], parse_dates e dayfirst=True. Todos os itens partem desse DataFrame.'],
      ['Nulos e chaves', 'O kg nulo é filtrado com isna(). A categoria vem de um merge com species (especie_id e species_id); o groupby soma ignorando nulos.'],
      ['Texto de saída e JSON', 'Para o CSV de volta, ordene por data e kg, formate a data com dt.strftime e use to_csv(sep=";", decimal=",", index=False). Para o JSON, pd.json_normalize(json.loads(texto)) cria a coluna "perfil.guilda".'],
      ['Solução parcial', "df = pd.read_csv(io.StringIO(csv), sep=';', decimal=',', na_values=['n/d'], parse_dates=['data'], dayfirst=True)\nok = df.dropna(subset=['kg']).sort_values(['data', 'kg']).copy()\nok['data'] = ok['data'].dt.strftime('%Y-%m-%d')\nresultado = ok[['data', 'kg']].to_csv(sep=';', decimal=',', index=False)"],
    ),
  },
}

export default stage
