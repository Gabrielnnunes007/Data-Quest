import type { NewStage } from './helpers.ts'
import { F, bossHints, code, num, pick, py, q, snippet } from './py-kit.ts'

/**
 * py-eda (avancado): análise exploratória. Primeiro olhar, nulos e
 * duplicatas, distribuições, outliers, relações entre variáveis, perguntas de
 * negócio e relatório final. Cada exercício termina em uma conclusão que um
 * gestor consegue ler, e não só em um número.
 */

const IQR = py`q1, q3 = harvests['value'].quantile([0.25, 0.75])
iqr = q3 - q1
inferior = q1 - 1.5 * iqr
superior = q3 + 1.5 * iqr`

const stage: NewStage = {
  id: 'py-eda',
  name: 'EXPLORAÇÃO',
  subtitle: 'O Observatório das Copas',
  description: 'Faça a análise exploratória de um conjunto novo: dimensões, tipos, nulos, duplicatas, distribuições, outliers, correlações e as perguntas de negócio que os números respondem (ou não).',
  narrative: 'Acima das copas mais altas fica o observatório da floresta. Os astrônomos de lá não começam apontando a luneta para uma estrela: primeiro varrem o céu inteiro, anotam o que brilha, o que falta e o que parece fora do lugar. Só depois escolhem onde olhar de perto. Quem pula a varredura faz perguntas bonitas sobre um céu que não conhece.',
  artKey: 'lens',
  published: true,
  xpReward: 150,
  coinReward: 52,
  missions: [
    // -----------------------------------------------------------------------
    // M1: primeiro olhar
    // -----------------------------------------------------------------------
    {
      title: 'A Primeira Varredura',
      briefing: 'Todo trabalho com dados começa do mesmo jeito: quantas linhas e colunas existem, de que tipo é cada coluna, o que cada uma contém, quanto varia. shape, dtypes, describe, value_counts e nunique respondem a essas perguntas em segundos, antes de qualquer cálculo sofisticado.',
      difficulty: 'medium',
      exercises: [
        code(
          'Antes de qualquer análise, o observatório pede o tamanho de cada tabela da floresta. Monte um DataFrame com uma linha por tabela (harvests, orders, collectors, species, field_log), com as colunas tabela, linhas e colunas.',
          ['tabela', 'linhas', 'colunas'],
          py`tabelas = {'harvests': harvests, 'orders': orders, 'collectors': collectors, 'species': species, 'field_log': field_log}
resultado = pd.DataFrame({
    'tabela': list(tabelas),
    'linhas': [t.shape[0] for t in tabelas.values()],
    'colunas': [t.shape[1] for t in tabelas.values()],
})`,
          ['py.eda', 'py.dataframe', 'py.dicts'],
          [
            'Cada DataFrame sabe o próprio tamanho; falta só reunir os cinco numa tabela.',
            'df.shape devolve (linhas, colunas). Um dicionário nome-tabela e uma list comprehension evitam repetir código cinco vezes.',
            'pd.DataFrame com três listas: os nomes (list(tabelas)) e os dois tamanhos extraídos de t.shape.',
          ],
          'shape é a primeira coisa a conferir depois de carregar dados: se a tabela tem 140 linhas e você esperava 14.000, algo falhou antes de qualquer análise.',
          {
            starter: "tabelas = {'harvests': harvests, 'orders': orders, 'collectors': collectors, 'species': species, 'field_log': field_log}\nresultado = ...",
            errs: [[py`tabelas = {'harvests': harvests, 'orders': orders, 'collectors': collectors, 'species': species, 'field_log': field_log}
resultado = pd.DataFrame({
    'tabela': list(tabelas),
    'linhas': [t.shape[0] for t in tabelas.values()],
    'colunas': [t.select_dtypes('number').shape[1] for t in tabelas.values()],
})`, 'A coluna "colunas" contou só as colunas numéricas. O pedido é o número total de colunas de cada tabela (shape[1]).']],
          },
        ),
        code(
          'Resuma as colunas numéricas de harvests: devolva uma tabela com uma linha por estatística (estatistica: count, mean, min, max, nessa ordem) e as colunas kg e value, arredondadas a 2 casas. Use describe().',
          ['estatistica', 'kg', 'value'],
          py`d = harvests[['kg', 'value']].describe().loc[['count', 'mean', 'min', 'max']].round(2)
resultado = d.rename_axis('estatistica').reset_index()`,
          ['py.eda', 'py.select'],
          [
            'Uma única chamada já devolve contagem, média, desvio, mínimo, quartis e máximo.',
            'describe() devolve as estatísticas como índice; o loc com uma lista de nomes escolhe as linhas que você quer.',
            'harvests[["kg", "value"]].describe().loc[[...]] e depois rename_axis + reset_index para a estatística virar coluna.',
          ],
          'describe é o resumo-padrão de colunas numéricas. Olhar min e max logo no início revela valores impossíveis (kg negativo, valores absurdos) antes de qualquer cálculo.',
          {
            ordered: true,
            errs: [[py`d = harvests[['kg', 'value']].describe().loc[['count', 'mean', 'min', 'max']]
resultado = d.rename_axis('estatistica').reset_index().head(3)`, 'O resultado perdeu a linha do máximo (max). O pedido é count, mean, min e max, as quatro.']],
          },
        ),
        code(
          'Qual é a distribuição dos pedidos de orders por status? Devolva status, pedidos (quantidade) e pct (percentual do total, 0 a 100, 2 casas), do status mais frequente para o menos frequente.',
          ['status', 'pedidos', 'pct'],
          py`vc = orders['status'].value_counts()
resultado = pd.DataFrame({
    'status': vc.index,
    'pedidos': vc.values,
    'pct': (vc / vc.sum() * 100).round(2).values,
})`,
          ['py.eda', 'py.share-of-total'],
          [
            'Contar quantas vezes cada valor aparece é o primeiro passo para entender uma coluna de categorias.',
            'value_counts() já ordena do mais frequente para o menos; dividir pela soma dá a proporção.',
            'Monte o DataFrame com vc.index, vc.values e (vc / vc.sum() * 100).round(2).',
          ],
          'value_counts é a ferramenta número um para colunas de texto. O percentual dá noção de proporção: 80% entregues é uma operação saudável; 50% seria um alerta.',
          {
            ordered: true,
            errs: [[py`vc = orders['status'].value_counts()
resultado = pd.DataFrame({
    'status': vc.index,
    'pedidos': vc.values,
    'pct': (vc / len(harvests) * 100).round(2).values,
})`, 'O percentual foi calculado sobre o total de harvests (140), e não sobre os pedidos (60). O denominador deve ser o total da própria tabela analisada.']],
          },
        ),
        code(
          'Quais colunas de harvests parecem categorias (poucos valores)? Devolva coluna e distintos (quantidade de valores distintos) apenas das colunas com no máximo 15 valores distintos.',
          ['coluna', 'distintos'],
          py`distintos = harvests.nunique()
resultado = distintos[distintos <= 15].rename_axis('coluna').reset_index(name='distintos')`,
          ['py.eda', 'py.dataframe', 'py.mask'],
          [
            'A quantidade de valores distintos de uma coluna diz muito sobre o papel dela: identificador, categoria ou medida.',
            'nunique() num DataFrame devolve os distintos de todas as colunas de uma vez.',
            'Filtre a Series resultante com <= 15 e transforme-a em tabela com rename_axis e reset_index(name=...).',
          ],
          'Colunas com poucos valores distintos (collector_id, species_id, zone) são candidatas a categorias, boas para agrupar. Colunas com um valor diferente por linha (harvest_id, e aqui também kg e value, que são medidas contínuas) são identificadores ou medidas.',
          {
            errs: [[py`distintos = harvests.nunique()
resultado = distintos[distintos <= 10].rename_axis('coluna').reset_index(name='distintos')`, 'O limite foi apertado para 10 e species_id (13 valores distintos) ficou de fora. O enunciado diz no máximo 15.']],
          },
        ),
        pick(
          'O resumo de harvests (describe) está abaixo. Qual afirmação ele sustenta?',
          [
            'value é bem mais assimétrico à direita do que kg: sua média está bem acima da mediana e o máximo é muito maior',
            'kg e value têm a mesma forma de distribuição porque o desvio-padrão dos dois é parecido',
            'Metade das colheitas pesa mais de 11,6 kg',
            'Há nulos em value porque o min é 15,64',
          ],
          0,
          ['py.eda', 'py.outliers', 'py.interpretation'],
          [
            'Compare, em cada coluna, a média com a mediana (50%) e o máximo com o 75%.',
            'Quando a média passa bem da mediana e o máximo está muito acima do terceiro quartil, a cauda é longa para a direita.',
            'Não confunda desvio-padrão (que depende da escala da coluna) com forma da distribuição, nem 75% com 50%.',
          ],
          'kg: média 7,91 e mediana 7,76 (quase iguais, distribuição equilibrada). value: média 457 e mediana 307, e o máximo (2.804) é muito maior que o 75% (582): cauda longa à direita, com poucas colheitas valiosas puxando a média. O desvio-padrão está em escalas diferentes e não compara formas; 11,6 é o 75% (não a mediana); e o min não diz nada sobre nulos (count de 140 nas duas colunas mostra que não há).',
          [[2, '11,6 kg é o terceiro quartil (75%): só 25% das colheitas pesam mais que isso. A mediana (50%) é 7,76.'], [3, 'Nulos se veem pelo count: as duas colunas têm count 140, igual ao número de linhas.']],
          { ctx: { table: { caption: 'harvests[["kg", "value"]].describe()', columns: ['', 'kg', 'value'], rows: [['count', 140, 140], ['mean', 7.91, 457.02], ['std', 4.06, 439.62], ['min', 0.68, 15.64], ['25%', 4.64, 167.3], ['50%', 7.76, 307.5], ['75%', 11.6, 582.42], ['max', 14.59, 2803.6]] } } },
        ),
        code(
          'Confira os tipos de orders. Devolva uma linha por coluna com coluna e tipo (o nome do tipo como texto, ex.: "int64"), na ordem em que as colunas aparecem na tabela.',
          ['coluna', 'tipo'],
          py`resultado = orders.dtypes.astype(str).rename_axis('coluna').reset_index(name='tipo')`,
          ['py.eda', 'py.dtypes'],
          [
            'Os tipos de cada coluna estão disponíveis num atributo do DataFrame.',
            'dtypes é uma Series indexada pelo nome da coluna; astype(str) transforma os tipos em texto.',
            'rename_axis("coluna") nomeia o índice e reset_index(name="tipo") transforma a Series em duas colunas.',
          ],
          'Conferir dtypes revela problemas cedo: uma data lida como texto (object) ou um número guardado como texto aparece aqui antes de quebrar uma conta. Aqui as três datas já são datetime64.',
          {
            ordered: true,
            errs: [[py`resultado = orders.dtypes.astype(str).rename_axis('coluna').reset_index(name='tipo').sort_values('tipo')`, 'A ordem das colunas foi alterada pelo sort_values. O pedido é a mesma ordem da tabela.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M2: nulos e duplicatas
    // -----------------------------------------------------------------------
    {
      title: 'O Que Falta no Céu',
      briefing: 'Dados faltantes e repetidos distorcem qualquer conclusão. Antes de explorar, meça: quanto falta em cada coluna, se a falta tem explicação (nulo estrutural, como entrega em pedido cancelado) ou é defeito, se há linhas repetidas e se as chaves apontam para registros que existem.',
      difficulty: 'medium',
      exercises: [
        code(
          'Quanto falta em cada coluna de orders? Devolva as colunas que têm algum nulo, com pct_nulos (percentual de linhas nulas, 2 casas), da coluna com mais nulos para a com menos.',
          ['coluna', 'pct_nulos'],
          py`pct = (orders.isna().mean() * 100).round(2)
pct = pct[pct > 0].sort_values(ascending=False)
resultado = pct.rename_axis('coluna').reset_index(name='pct_nulos')`,
          ['py.eda', 'py.nulls'],
          [
            'isna() marca cada célula nula com True; a média de uma coluna de True/False é a proporção de nulos.',
            'Multiplique por 100, arredonde e filtre só as colunas com percentual maior que 0 antes de ordenar.',
            '(orders.isna().mean() * 100).round(2), depois filtre, ordene (sort_values) e reset_index(name="pct_nulos").',
          ],
          'A média de uma máscara booleana é a fração de True, o jeito mais curto de calcular o percentual de nulos. Colunas com nulos como shipped_on e delivered_on merecem a pergunta seguinte: a falta tem explicação?',
          {
            ordered: true,
            errs: [[py`pct = (orders.isna().sum() / len(orders)).round(2)
pct = pct[pct > 0].sort_values(ascending=False)
resultado = pct.rename_axis('coluna').reset_index(name='pct_nulos')`, 'Os valores ficaram como fração (0,15), e não em percentual (15,0). Multiplique por 100.']],
          },
        ),
        code(
          'Os nulos de delivered_on em orders têm explicação? Para cada status, devolva status, sem_entrega (pedidos sem delivered_on) e com_entrega (pedidos com delivered_on).',
          ['status', 'sem_entrega', 'com_entrega'],
          py`g = orders.groupby('status')['delivered_on']
resultado = pd.DataFrame({
    'sem_entrega': g.apply(lambda s: s.isna().sum()),
    'com_entrega': g.apply(lambda s: s.notna().sum()),
}).reset_index()`,
          ['py.eda', 'py.nulls', 'py.groupby'],
          [
            'Um nulo que depende de outra coluna não é um defeito: é parte da regra do negócio.',
            'Agrupe por status e conte, em cada grupo, os nulos e os não nulos de delivered_on.',
            'groupby("status")["delivered_on"] com isna().sum() e notna().sum() em cada grupo.',
          ],
          'Todos os pedidos entregues têm data de entrega e nenhum dos outros status tem: o nulo é estrutural (a entrega ainda não existe), e não um erro de preenchimento. Tratá-lo como defeito e preencher com uma data inventada seria um engano.',
          {
            errs: [[py`g = orders.groupby('status')['delivered_on']
resultado = pd.DataFrame({
    'sem_entrega': g.size() - g.count(),
    'com_entrega': g.size(),
}).reset_index()`, 'com_entrega está contando todos os pedidos do status (size), inclusive os sem data de entrega. Use count() para contar só os preenchidos.']],
          },
        ),
        code(
          'Meça as repetições do caderno de campo: devolva uma linha com linhas (total de linhas de field_log), duplicadas_exatas (linhas idênticas a uma anterior) e ids_distintos (valores distintos de log_id).',
          ['linhas', 'duplicadas_exatas', 'ids_distintos'],
          py`resultado = pd.DataFrame({
    'linhas': [len(field_log)],
    'duplicadas_exatas': [int(field_log.duplicated().sum())],
    'ids_distintos': [field_log['log_id'].nunique()],
})`,
          ['py.eda', 'py.duplicates'],
          [
            'Se as repetições são cópias exatas, o identificador deve aparecer mais vezes do que deveria.',
            'duplicated() marca as linhas que repetem uma linha anterior; nunique() conta os identificadores distintos.',
            'Monte o DataFrame com len(field_log), duplicated().sum() e log_id.nunique(); confira se linhas - duplicadas = ids distintos.',
          ],
          'A conferência linhas - duplicadas_exatas = ids_distintos (53 - 5 = 48) mostra que todas as repetições são cópias exatas e que não há dois registros diferentes compartilhando um mesmo log_id.',
          {
            errs: [[py`resultado = pd.DataFrame({
    'linhas': [len(field_log)],
    'duplicadas_exatas': [int(field_log['log_id'].duplicated().sum())],
    'ids_distintos': [field_log['log_id'].nunique() - 1],
})`, 'ids_distintos subtraiu 1 do valor correto. Conte os valores distintos de log_id sem ajustes.']],
          },
        ),
        pick(
          'Contagem de nulos de field_log, com isna().sum(), mostrada abaixo. Além disso, a coluna kg guarda texto: três linhas trazem "n/d". Qual conclusão é a mais correta?',
          [
            'A ausência real de peso é maior que a tabela mostra: 2 nulos declarados e mais 3 "n/d" que isna() não vê, 5 no total',
            'kg tem só 2 problemas, porque isna() enxerga tudo',
            'quality é a coluna mais confiável, pois tem mais nulos',
            'Os nulos de logged_on e kg são a mesma linha',
          ],
          0,
          ['py.eda', 'py.nulls', 'py.interpretation'],
          [
            'Um "n/d" é texto: para o pandas, não é nulo.',
            'Some o que isna() mostra e o que ele não consegue enxergar.',
            'Nenhuma informação da tabela diz que os nulos das duas colunas estão na mesma linha.',
          ],
          'Nulos disfarçados ("n/d", "-", "sem dado") escapam de isna(). Para medir a falta de verdade é preciso padronizá-los antes (na_values na leitura ou pd.to_numeric com errors="coerce"). quality tem mais nulos (7), o que a torna menos preenchida, não mais confiável.',
          [[1, 'isna() só vê nulos de verdade: "n/d" é um texto comum e escapa dele.'], [2, 'Mais nulos significa menos preenchimento, não mais confiabilidade.']],
          { ctx: { table: { caption: 'field_log.isna().sum()', columns: ['coluna', 'nulos'], rows: [['log_id', 0], ['logged_on', 2], ['collector', 0], ['species', 0], ['zone', 0], ['kg', 2], ['quality', 7]] } } },
        ),
        code(
          'Há colheitas ligadas a espécies que não existem no catálogo? Liste os species_id de harvests que não estão em species e a quantidade de colheitas de cada um (colunas species_id e colheitas).',
          ['species_id', 'colheitas'],
          py`orfas = harvests[~harvests['species_id'].isin(species['species_id'])]
resultado = orfas.groupby('species_id').size().reset_index(name='colheitas')`,
          ['py.eda', 'py.anti-join', 'py.isin-between'],
          [
            'Uma chave estrangeira "órfã" aponta para um registro que não existe na tabela de referência.',
            'isin compara cada species_id com os do catálogo; o til (~) inverte a máscara.',
            'Filtre com ~harvests["species_id"].isin(species["species_id"]) e agrupe para contar.',
          ],
          'Integridade referencial é parte da exploração: as colheitas da espécie 13 existem em harvests mas não têm preço nem categoria no catálogo. Um merge interno as descartaria sem aviso.',
          {
            errs: [[py`orfas = harvests[harvests['species_id'].isin(species['species_id'])]
resultado = orfas.groupby('species_id').size().reset_index(name='colheitas')`, 'A máscara está invertida: você listou as espécies que existem no catálogo. Use ~ para ficar com as que não existem.']],
          },
        ),
        code(
          'Qual é o grau de preenchimento (percentual de valores não nulos, 2 casas) de cada coluna de field_log, depois de remover as cópias exatas? Devolva coluna e pct_preenchido, uma linha por coluna.',
          ['coluna', 'pct_preenchido'],
          py`fl = field_log.drop_duplicates()
resultado = (fl.notna().mean() * 100).round(2).rename_axis('coluna').reset_index(name='pct_preenchido')`,
          ['py.eda', 'py.nulls', 'py.duplicates'],
          [
            'Remova as cópias exatas antes de medir; repetições distorcem o percentual.',
            'notna() é o inverso de isna(); a média das máscaras dá a fração de preenchidos.',
            'fl.notna().mean() * 100, arredondado, e rename_axis + reset_index(name=...) para virar tabela.',
          ],
          'Medir o preenchimento depois da deduplicação evita que linhas repetidas inflem os percentuais. Aqui, quality (cerca de 85% preenchida) é a coluna mais incompleta; as demais ficam acima de 95%.',
          {
            errs: [[py`resultado = (field_log.notna().mean() * 100).round(2).rename_axis('coluna').reset_index(name='pct_preenchido')`, 'As cópias exatas não foram removidas antes de medir; os percentuais mudam um pouco. Aplique drop_duplicates() primeiro.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M3: distribuições
    // -----------------------------------------------------------------------
    {
      title: 'A Forma dos Números',
      briefing: 'Uma média sozinha esconde a forma da distribuição. Quartis (quantile), faixas (pd.cut, pd.qcut) e a comparação entre média e mediana mostram onde os valores se concentram, se há cauda longa e qual medida resume melhor o que é "típico".',
      difficulty: 'medium',
      exercises: [
        code(
          'Calcule os quartis do value das colheitas: devolva uma linha com q1 (25%), mediana (50%) e q3 (75%), arredondados a 2 casas.',
          ['q1', 'mediana', 'q3'],
          py`q1, mediana, q3 = harvests['value'].quantile([0.25, 0.5, 0.75]).round(2)
resultado = pd.DataFrame({'q1': [q1], 'mediana': [mediana], 'q3': [q3]})`,
          ['py.eda', 'py.outliers'],
          [
            'Quartis dividem os dados ordenados em quatro partes com a mesma quantidade de linhas.',
            'quantile aceita uma lista de proporções e devolve uma Series com um valor para cada.',
            'harvests["value"].quantile([0.25, 0.5, 0.75]) e desempacote os três valores.',
          ],
          'A mediana (307,50) divide as colheitas ao meio, e metade delas fica entre q1 (167,30) e q3 (582,42). Essa faixa central descreve o "comum" melhor do que a média, que a cauda de colheitas caras puxa para cima.',
          {
            errs: [[py`q1, mediana, q3 = harvests['value'].quantile([0.25, 0.5, 0.75]).round(2)
resultado = pd.DataFrame({'q1': [q1], 'mediana': [harvests['value'].mean().round(2)], 'q3': [q3]})`, 'A "mediana" foi preenchida com a média (457,02). A mediana é o quantil 0,5 (307,50).']],
          },
        ),
        code(
          'Classifique o value de cada colheita em faixas: "até 100", "100 a 300", "300 a 600", "600 a 1000" e "acima de 1000" (limites: 100, 300, 600, 1000; cada faixa inclui o limite superior). Use pd.cut e devolva faixa e colheitas (quantidade), na ordem das faixas, incluindo as faixas vazias, se houver.',
          ['faixa', 'colheitas'],
          py`rotulos = ['até 100', '100 a 300', '300 a 600', '600 a 1000', 'acima de 1000']
faixa = pd.cut(harvests['value'], bins=[0, 100, 300, 600, 1000, float('inf')], labels=rotulos)
vc = faixa.value_counts(sort=False)
resultado = pd.DataFrame({'faixa': vc.index.astype(str), 'colheitas': vc.values})`,
          ['py.eda', 'py.outliers', 'py.dtypes'],
          [
            'Transformar uma medida contínua em faixas permite ver onde as colheitas se concentram.',
            'pd.cut recebe os limites em bins e os rótulos em labels. Por padrão, cada intervalo inclui o limite direito.',
            'value_counts(sort=False) mantém a ordem das faixas, em vez de ordenar pelo tamanho.',
          ],
          'Com 15, 54, 37, 18 e 16 colheitas por faixa, o histograma em texto mostra uma concentração entre 100 e 300 e uma cauda: 16 colheitas passam de 1000. pd.cut usa limites que você define; pd.qcut divide em partes de mesmo tamanho.',
          {
            ordered: true,
            errs: [[py`rotulos = ['até 100', '100 a 300', '300 a 600', '600 a 1000', 'acima de 1000']
faixa = pd.qcut(harvests['value'], 5, labels=rotulos)
vc = faixa.value_counts(sort=False)
resultado = pd.DataFrame({'faixa': vc.index.astype(str), 'colheitas': vc.values})`, 'pd.qcut cortou em 5 grupos de mesmo tamanho (28 colheitas cada), e não nas faixas de 100, 300, 600 e 1000. Para limites definidos por você, use pd.cut com bins.']],
          },
        ),
        code(
          'Média ou mediana? Para cada zone de harvests, devolva a media e a mediana de value (2 casas) e razao (media / mediana, 2 casas). Ordene da maior razão para a menor: quanto maior, mais puxada para cima pelos valores extremos.',
          ['zone', 'media', 'mediana', 'razao'],
          py`g = harvests.groupby('zone')['value'].agg(media='mean', mediana='median')
g['razao'] = g['media'] / g['mediana']
resultado = g.round(2).sort_values('razao', ascending=False).reset_index()`,
          ['py.eda', 'py.named-agg', 'py.outliers'],
          [
            'Se a média está muito acima da mediana, alguns valores altos estão puxando a média para cima.',
            'agg com nomes calcula média e mediana por zona de uma vez; a razão é uma nova coluna.',
            'g["razao"] = g["media"] / g["mediana"], arredonde no fim e ordene por razao em ordem decrescente.',
          ],
          'O Vale Sombrio tem a maior razão (449,9 / 238 ≈ 1,89): poucas colheitas valiosas elevam a média acima do que uma colheita típica da zona rende. Para comparar zonas por "valor típico", a mediana é mais honesta.',
          {
            ordered: true,
            errs: [[py`g = harvests.groupby('zone')['value'].agg(media='mean', mediana='median')
g['razao'] = g['mediana'] / g['media']
resultado = g.round(2).sort_values('razao', ascending=False).reset_index()`, 'A razão está invertida (mediana / média) e a ordenação mudou. Calcule média / mediana.']],
          },
        ),
        code(
          'Divida as colheitas em quatro grupos de mesmo tamanho pelo peso (kg) com pd.qcut, rotulados Q1 (mais leves) a Q4 (mais pesadas). Devolva quartil e valor_total (soma de value, 2 casas), na ordem Q1 a Q4.',
          ['quartil', 'valor_total'],
          py`quartil = pd.qcut(harvests['kg'], 4, labels=['Q1', 'Q2', 'Q3', 'Q4'])
resultado = harvests.groupby(quartil)['value'].sum().round(2).rename_axis('quartil').reset_index(name='valor_total')`,
          ['py.eda', 'py.groupby', 'py.outliers'],
          [
            'qcut corta pela posição dos dados (cada grupo com a mesma quantidade de linhas), e não por limites fixos.',
            'pd.qcut(coluna, 4, labels=[...]) cria a Series de rótulos; use-a diretamente como chave do groupby.',
            'Agrupe a coluna value pela Series de quartis, some e nomeie as colunas com rename_axis e reset_index(name=...).',
          ],
          'O quarto mais pesado das colheitas concentra cerca de 40% do valor total (25.265 de 63.983), e o mais leve, menos de 10%. Esse tipo de leitura (poucos itens concentram muito valor) é o ponto de partida para análises de concentração.',
          {
            ordered: true,
            errs: [[py`quartil = pd.cut(harvests['kg'], 4, labels=['Q1', 'Q2', 'Q3', 'Q4'])
resultado = harvests.groupby(quartil)['value'].sum().round(2).rename_axis('quartil').reset_index(name='valor_total')`, 'pd.cut dividiu a faixa de kg em quatro intervalos de mesma largura, e não em grupos com o mesmo número de colheitas. Para quartis, use pd.qcut.']],
          },
        ),
        pick(
          'O Conselho pergunta qual é o valor "típico" de uma colheita. Com média de 457,02 e mediana de 307,50, qual resposta é mais adequada?',
          [
            'A mediana, 307,50: a metade das colheitas vale menos que isso e a média é puxada por poucas colheitas muito valiosas',
            'A média, 457,02, porque usa todos os valores e por isso sempre é a mais fiel',
            'A soma dos dois, para compensar',
            'Nenhuma: não é possível resumir uma coluna com um número',
          ],
          0,
          ['py.eda', 'py.outliers', 'py.interpretation'],
          [
            'Quando a média é bem maior que a mediana, existe uma cauda de valores altos.',
            'Pergunte a quem usa a resposta: "o que uma colheita costuma valer?" ou "quanto vale, em média, cada colheita incluindo as raras e caras?".',
            'A mediana resiste a valores extremos; a média os incorpora por inteiro.',
          ],
          'Para "valor típico" numa distribuição assimétrica, a mediana descreve melhor. A média continua útil para outra pergunta (receita total ÷ número de colheitas). O ideal é reportar as duas e explicar a diferença.',
          [[1, 'A média usa todos os valores, mas é sensível aos extremos. Em uma distribuição com cauda longa ela deixa de representar o caso comum.'], [3, 'Dá para resumir, desde que se escolha a medida certa para a pergunta e se mostre também a dispersão.']],
        ),
        num(
          'Nos pesos de oito entregas, [10, 10, 12, 14, 14, 16, 18, 86], quanto vale média menos mediana?',
          [8.5],
          ['py.eda', 'py.interpretation', 'py.outliers'],
          [
            'Calcule as duas medidas separadamente: a média usa todos os valores, a mediana usa os do meio.',
            'São oito valores, então a mediana é a média dos dois valores centrais (o 4º e o 5º).',
            'Soma = 180, média = 22,5. Mediana = (14 + 14) / 2 = 14. Subtraia.',
          ],
          'A média é 180 / 8 = 22,5 e a mediana é (14 + 14) / 2 = 14, diferença de 8,5. Um único valor (86) puxou a média quase 60% acima da mediana: é o sinal clássico de um valor extremo.',
          [[22.5, 'Esse é o valor da média. A pergunta pede média menos mediana.'], [14, 'Esse é o valor da mediana. A pergunta pede média menos mediana.']],
          { ctx: snippet('pesos = [10, 10, 12, 14, 14, 16, 18, 86]') },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M4: outliers
    // -----------------------------------------------------------------------
    {
      title: 'As Estrelas Fora do Lugar',
      briefing: 'Um outlier é um valor muito distante do restante. Pode ser erro de digitação ou o caso mais importante da base. Duas réguas comuns: a regra do IQR (abaixo de Q1 - 1,5 x IQR ou acima de Q3 + 1,5 x IQR, em que IQR = Q3 - Q1) e o z-score ((x - média) / desvio-padrão). A decisão do que fazer com um outlier nunca é automática.',
      difficulty: 'hard',
      exercises: [
        code(
          'Calcule as cercas da regra do IQR para o value das colheitas: devolva uma linha com inferior (Q1 - 1,5 x IQR) e superior (Q3 + 1,5 x IQR), arredondadas a 2 casas.',
          ['inferior', 'superior'],
          py`${IQR}
resultado = pd.DataFrame({'inferior': [round(inferior, 2)], 'superior': [round(superior, 2)]})`,
          ['py.outliers', 'py.eda'],
          [
            'A cerca depende da amplitude da parte central dos dados: o intervalo entre Q1 e Q3.',
            'IQR = Q3 - Q1. A cerca superior soma 1,5 vezes o IQR a Q3, e a inferior subtrai de Q1.',
            'quantile([0.25, 0.75]) devolve Q1 e Q3; monte as duas cercas a partir deles.',
          ],
          'A cerca inferior fica negativa (-455,37), então nenhuma colheita pode ser outlier por baixo: o valor mínimo da coluna é 15,64. Só a cerca superior (1.205,10) importa nessa coluna.',
          {
            errs: [[py`q1, q3 = harvests['value'].quantile([0.25, 0.75])
iqr = q3 - q1
resultado = pd.DataFrame({'inferior': [round(q1 - 3 * iqr, 2)], 'superior': [round(q3 + 3 * iqr, 2)]})`, 'O multiplicador 3 (cerca "extrema") foi usado no lugar de 1,5. A regra pedida usa 1,5 x IQR.']],
          },
        ),
        code(
          'Pela regra do IQR, quais colheitas são outliers de value? Liste harvest_id, value, species_id e kg dos outliers, da mais valiosa para a menos valiosa.',
          ['harvest_id', 'value', 'species_id', 'kg'],
          py`${IQR}
out = harvests[(harvests['value'] < inferior) | (harvests['value'] > superior)]
resultado = out[['harvest_id', 'value', 'species_id', 'kg']].sort_values('value', ascending=False)`,
          ['py.outliers', 'py.mask', 'py.sort'],
          [
            'Um outlier pode ficar abaixo da cerca inferior ou acima da superior: as duas condições entram.',
            'Use | para combinar as duas máscaras (com parênteses em cada uma).',
            'Selecione as quatro colunas e ordene por value de forma decrescente.',
          ],
          'Onze colheitas passam da cerca superior. Observe que várias são de espécies caras (Trufa-sombria, Resina-âmbar) com bom peso: o valor alto tem explicação (preço x kg), então "outlier" não quer dizer "erro".',
          {
            ordered: true,
            errs: [[py`${IQR}
out = harvests[harvests['value'] > harvests['value'].mean() + 2 * harvests['value'].std()]
resultado = out[['harvest_id', 'value', 'species_id', 'kg']].sort_values('value', ascending=False)`, 'Você usou média + 2 desvios-padrão, outra régua. O enunciado pede a regra do IQR (cercas de Q1 - 1,5 x IQR e Q3 + 1,5 x IQR).']],
          },
        ),
        code(
          'Use o z-score do value ((value - média) / desvio-padrão, com o desvio padrão amostral do pandas) e liste as colheitas com z acima de 2. Devolva harvest_id e z (2 casas), do maior z para o menor.',
          ['harvest_id', 'z'],
          py`z = (harvests['value'] - harvests['value'].mean()) / harvests['value'].std()
out = pd.DataFrame({'harvest_id': harvests['harvest_id'], 'z': z.round(2)})
resultado = out[z > 2].sort_values('z', ascending=False)`,
          ['py.outliers', 'py.vectorize', 'py.mask'],
          [
            'O z-score mede a distância à média em unidades de desvio-padrão.',
            'Calcule o z de todas as colheitas de uma vez, com operações vetorizadas sobre a coluna.',
            'Filtre z > 2 com a mesma Series que usou para calcular, e ordene pelo z.',
          ],
          'Seis colheitas passam de z = 2, com a maior em 5,34 (a colheita 140, de Trufa-sombria). O z-score assume uma distribuição aproximadamente simétrica; aqui, com cauda longa, ele marca menos outliers que a regra do IQR (6 contra 11).',
          {
            ordered: true,
            errs: [[py`z = (harvests['value'] - harvests['value'].mean()) / harvests['value'].std(ddof=0)
out = pd.DataFrame({'harvest_id': harvests['harvest_id'], 'z': z.round(2)})
resultado = out[z > 2].sort_values('z', ascending=False)`, 'O desvio-padrão foi calculado como populacional (ddof=0), e não como o desvio amostral que o pandas usa por padrão; todos os z mudaram um pouco. Use std() sem ajustar ddof.']],
          },
        ),
        code(
          'Um valor pode ser normal numa zona e incomum em outra. Calcule a regra do IQR (1,5) separadamente para cada zone, usando só os valores da própria zona, e conte quantas colheitas de cada zona passam da sua cerca superior. Devolva zone e outliers (zonas sem outliers com 0).',
          ['zone', 'outliers'],
          py`g = harvests.groupby('zone')['value']
q1 = g.transform(lambda s: s.quantile(0.25))
q3 = g.transform(lambda s: s.quantile(0.75))
superior = q3 + 1.5 * (q3 - q1)
harvests['out'] = harvests['value'] > superior
resultado = harvests.groupby('zone', as_index=False).agg(outliers=('out', 'sum'))`,
          ['py.outliers', 'py.transform', 'py.groupby'],
          [
            'Cada colheita precisa ser comparada com a cerca da sua zona, e não com uma cerca global.',
            'transform devolve, para cada linha, o quartil calculado no grupo dela: dá para montar a cerca linha a linha.',
            'Some a máscara booleana por zona (sum conta os True), usando agg com nome.',
          ],
          'A cerca por grupo é mais justa quando os grupos têm escalas diferentes. Conferir a diferença entre a cerca global (11 outliers) e as cercas por zona é uma boa forma de testar se o conceito de "extremo" depende do contexto.',
          {
            errs: [[py`q1, q3 = harvests['value'].quantile([0.25, 0.75])
superior = q3 + 1.5 * (q3 - q1)
harvests['out'] = harvests['value'] > superior
resultado = harvests.groupby('zone', as_index=False).agg(outliers=('out', 'sum'))`, 'Você usou uma cerca única para todas as zonas (a global). O enunciado pede a cerca calculada dentro de cada zona.']],
          },
        ),
        code(
          'Qual é o efeito dos outliers na média? Calcule a media_com (média de value de todas as colheitas), a media_sem (média sem os outliers pela regra do IQR) e a diferenca_pct (quanto a média cai ao tirá-los: (media_com - media_sem) / media_com x 100). Arredonde tudo a 2 casas.',
          ['media_com', 'media_sem', 'diferenca_pct'],
          py`${IQR}
sem = harvests[(harvests['value'] >= inferior) & (harvests['value'] <= superior)]['value']
com = harvests['value'].mean()
resultado = pd.DataFrame({
    'media_com': [round(com, 2)],
    'media_sem': [round(sem.mean(), 2)],
    'diferenca_pct': [round((com - sem.mean()) / com * 100, 2)],
})`,
          ['py.outliers', 'py.business-metric', 'py.mask'],
          [
            'A média sem outliers usa só as colheitas que ficam entre as duas cercas.',
            'Os valores dentro das cercas são os que satisfazem >= inferior e <= superior ao mesmo tempo.',
            'A diferença percentual é relativa à média com todos os valores.',
          ],
          'Tirar 11 das 140 colheitas derruba a média em cerca de 21%. Isso não significa que os outliers devem ser descartados: eles são 8% das linhas e uma parte grande da receita. Reportar a média com e sem ajuda o leitor a ver quanto da "receita média" vem de poucos casos.',
          {
            errs: [[py`${IQR}
sem = harvests[(harvests['value'] >= inferior) & (harvests['value'] <= superior)]['value']
com = harvests['value'].mean()
resultado = pd.DataFrame({
    'media_com': [round(com, 2)],
    'media_sem': [round(sem.mean(), 2)],
    'diferenca_pct': [round((com - sem.mean()) / sem.mean() * 100, 2)],
})`, 'A diferença foi calculada em relação à média SEM outliers. O enunciado define a base como media_com.']],
          },
        ),
        pick(
          'A colheita 140 (value 2.803,60) é o maior valor da base. Ela tem 13,04 kg da espécie 3, Trufa-sombria, cujo preço no catálogo é 215 por kg. O que fazer com esse outlier?',
          [
            'Conferir que 13,04 kg x 215 = 2.803,60: o valor é coerente e legítimo, então mantê-lo e destacá-lo na análise',
            'Removê-lo imediatamente, porque todo outlier é erro de digitação',
            'Substituí-lo pela média para não distorcer os gráficos',
            'Multiplicá-lo por 0,5 para ficar mais próximo dos demais',
          ],
          0,
          ['py.outliers', 'py.interpretation'],
          [
            'Antes de decidir, pergunte se o valor é plausível.',
            'O valor da colheita deveria ser o peso multiplicado pelo preço da espécie. Faça a conta.',
            'Valores extremos legítimos costumam ser exatamente os mais importantes para o negócio.',
          ],
          '13,04 x 215 = 2.803,60: o valor é consistente. Um outlier só deve ser corrigido ou removido quando se mostra erro; um outlier legítimo informa onde está o dinheiro. Alterá-lo sem critério (média, fator) inventa dados.',
          [[1, 'Nem todo outlier é erro. Este tem explicação exata (peso x preço) e remover distorceria o total.'], [2, 'Trocar pelo valor médio apaga a informação mais importante da base e inventa um dado.']],
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M5: relações
    // -----------------------------------------------------------------------
    {
      title: 'Constelações',
      briefing: 'A correlação (corr) mede o quanto duas colunas numéricas andam juntas, de -1 a 1. Ela não prova causa, pode mudar de grupo para grupo e é puxada por outliers. Comparar médias por grupo e olhar a composição do grupo evita conclusões apressadas.',
      difficulty: 'hard',
      exercises: [
        code(
          'Meça a correlação entre o peso (kg) e o valor (value) das colheitas. Devolva uma linha com a coluna correlacao (coeficiente de Pearson, 2 casas).',
          ['correlacao'],
          py`resultado = pd.DataFrame({'correlacao': [round(harvests['kg'].corr(harvests['value']), 2)]})`,
          ['py.eda', 'py.outliers'],
          [
            'Duas colunas numéricas podem ser comparadas diretamente com um método de Series.',
            'serie_a.corr(serie_b) calcula o coeficiente de Pearson.',
            'Arredonde o resultado a 2 casas e coloque-o num DataFrame de uma linha.',
          ],
          'A correlação de 0,48 é positiva e moderada: colheitas mais pesadas tendem a valer mais, mas o preço por kg muda tanto entre espécies que o peso sozinho explica pouco do valor. Se value = kg x preço, a correlação só seria perfeita com um preço único.',
          {
            errs: [[py`resultado = pd.DataFrame({'correlacao': [round(harvests['kg'].corr(harvests['species_id']), 2)]})`, 'A correlação foi calculada entre kg e species_id, que é um código de categoria e não uma medida. Use as duas medidas pedidas: kg e value.']],
          },
        ),
        code(
          'Pedidos mais caros demoram mais para chegar? Para os pedidos entregues (status "entregue"), calcule o prazo em dias (delivered_on - ordered_on) e devolva a correlação (2 casas) entre amount e prazo na coluna correlacao.',
          ['correlacao'],
          py`o = orders[orders['status'] == 'entregue']
prazo = (o['delivered_on'] - o['ordered_on']).dt.days
resultado = pd.DataFrame({'correlacao': [round(o['amount'].corr(prazo), 2)]})`,
          ['py.eda', 'py.date-math', 'py.outliers'],
          [
            'Só os pedidos entregues têm prazo; filtre antes de calcular.',
            'A diferença entre duas datas é um intervalo; .dt.days converte em um número de dias.',
            'o["amount"].corr(prazo) usa as duas Series alinhadas pelo índice das linhas filtradas.',
          ],
          'A correlação de 0,18 é fraca: o valor do pedido quase não ajuda a prever o prazo. Em termos de decisão, não há evidência de que pedidos grandes sejam tratados de forma diferente. Uma correlação perto de zero diz que NÃO há relação linear, não que não existe nenhuma relação.',
          {
            errs: [[py`o = orders[orders['status'] == 'entregue']
prazo = (o['shipped_on'] - o['ordered_on']).dt.days
resultado = pd.DataFrame({'correlacao': [round(o['amount'].corr(prazo), 2)]})`, 'O prazo usado foi só o do despacho (shipped_on - ordered_on). A pergunta é sobre a chegada ao cliente: delivered_on - ordered_on.']],
          },
        ),
        code(
          'Os coletores das três guildas colhem quantidades diferentes? Junte harvests com collectors e devolva, por guild, colheitas (quantidade), kg_medio (média de kg por colheita) e kg_total (soma), com 2 casas, ordenado por kg_total decrescente.',
          ['guild', 'colheitas', 'kg_medio', 'kg_total'],
          py`m = harvests.merge(collectors, on='collector_id')
resultado = (m.groupby('guild', as_index=False)
    .agg(colheitas=('harvest_id', 'count'), kg_medio=('kg', 'mean'), kg_total=('kg', 'sum'))
    .round(2).sort_values('kg_total', ascending=False))`,
          ['py.eda', 'py.merge', 'py.named-agg'],
          [
            'A guilda está em collectors; as colheitas, em harvests.',
            'Compare o total (que depende de quantas colheitas a guilda fez) com a média por colheita (que não depende).',
            'groupby("guild") com agg nomeado e ordenação por kg_total decrescente.',
          ],
          'O kg médio é parecido nas três guildas (cerca de 7,8 a 8,0 kg por colheita): a Raiz lidera o total porque fez mais colheitas, e não porque cada colheita seja melhor. Separar volume de intensidade evita uma conclusão errada sobre desempenho.',
          {
            ordered: true,
            errs: [[py`m = harvests.merge(collectors, on='collector_id')
resultado = (m.groupby('guild', as_index=False)
    .agg(colheitas=('harvest_id', 'count'), kg_medio=('kg', 'mean'), kg_total=('kg', 'sum'))
    .round(2).sort_values('kg_medio', ascending=False))`, 'A ordem usou kg_medio em vez de kg_total, e as guildas trocaram de posição. Ordene pelo total, como pedido.']],
          },
        ),
        pick(
          'Um analista descobriu que, entre os coletores, quanto mais antigo o ingresso na guilda (joined_on), maior o valor colhido (correlação de 0,6). Ele propõe: "vamos pagar um bônus por tempo de casa para aumentar a colheita". O que há de errado na conclusão?',
          [
            'A correlação não prova causa: coletores antigos podem ter acesso a zonas e espécies mais valiosas, o que explicaria os dois fatores',
            'Correlação de 0,6 é alta demais para ser verdade',
            'O bônus só funciona se a correlação for exatamente 1',
            'Nada: correlação alta sempre implica que A causa B',
          ],
          0,
          ['py.eda', 'py.interpretation', 'py.business-metric'],
          [
            'Perguntar "por que as duas coisas andam juntas" tem mais respostas do que "uma causa a outra".',
            'Um terceiro fator pode influenciar ambas as variáveis ao mesmo tempo (variável de confusão).',
            'Antes de investir em um bônus, é preciso um experimento ou ao menos uma comparação controlada.',
          ],
          'A correlação descreve associação, e não causa. Coletores antigos podem ter melhores zonas ou espécies, e só então colher mais. O bônus pode não mudar nada. Para testar a hipótese, compare coletores com o mesmo tempo de casa em zonas diferentes, ou conduza um teste.',
          [[1, 'Correlações de 0,6 são comuns e plausíveis. O problema é a conclusão de causa, não o tamanho do número.'], [3, 'Correlação alta indica associação. A causa pode ser inversa ou depender de um terceiro fator.']],
        ),
        code(
          'Por que a Clareira Dourada tem o maior preço por kg? Junte harvests com species (merge interno) e devolva, por zone, preco_kg (soma de value / soma de kg) e pct_fungo (percentual do kg da zona que é da categoria Fungo, a mais cara), ambos com 2 casas. Compare as duas colunas.',
          ['zone', 'preco_kg', 'pct_fungo'],
          py`m = harvests.merge(species, on='species_id')
g = m.groupby('zone').agg(valor=('value', 'sum'), kg=('kg', 'sum'))
fungo = m[m['category'] == 'Fungo'].groupby('zone')['kg'].sum()
g['preco_kg'] = g['valor'] / g['kg']
g['pct_fungo'] = fungo / g['kg'] * 100
resultado = g[['preco_kg', 'pct_fungo']].round(2).reset_index()`,
          ['py.eda', 'py.merge', 'py.share-of-total'],
          [
            'O preço por kg de uma zona depende do que se colhe nela, e não só de onde fica.',
            'Calcule o preço como a soma do valor dividida pela soma do kg (e não a média dos preços de cada colheita).',
            'A participação do Fungo é o kg de Fungo da zona dividido pelo kg total da zona.',
          ],
          'A Clareira Dourada tem o maior preço por kg (66,31) e também a maior fatia de Fungo (39%), contra 9% a 16% nas outras zonas. A diferença de preço vem da composição (mix) de espécies, e não de a zona valorizar o produto: um bom exemplo de explicação escondida num terceiro fator.',
          {
            errs: [[py`m = harvests.merge(species, on='species_id')
g = m.groupby('zone').agg(valor=('value', 'sum'), kg=('kg', 'sum'))
fungo = m[m['category'] == 'Fungo'].groupby('zone')['kg'].sum()
g['preco_kg'] = g['valor'] / g['kg']
g['pct_fungo'] = fungo / len(m) * 100
resultado = g[['preco_kg', 'pct_fungo']].round(2).reset_index()`, 'O percentual de Fungo foi dividido pelo total de colheitas da floresta (len), e não pelo kg da própria zona. O denominador é o kg total da zona.']],
          },
        ),
        code(
          'A relação entre peso e valor é igual para todas as categorias? Junte harvests com species e devolva, por category, correlacao (kg x value, 2 casas) e colheitas (quantidade). Use groupby com apply.',
          ['category', 'correlacao', 'colheitas'],
          py`m = harvests.merge(species, on='species_id')
resultado = m.groupby('category').apply(
    lambda g: pd.Series({'correlacao': round(g['kg'].corr(g['value']), 2), 'colheitas': len(g)})
).reset_index()`,
          ['py.eda', 'py.apply-map', 'py.groupby'],
          [
            'Calcular a correlação dentro de cada categoria exige uma função que receba o grupo inteiro.',
            'groupby(...).apply(função) passa o subconjunto de cada categoria à função; ela pode devolver uma Series com vários números.',
            'Dentro da função, g["kg"].corr(g["value"]) e len(g); devolva pd.Series com os dois.',
          ],
          'Dentro de cada categoria o preço por kg é parecido, e a correlação sobe: de 0,48 no geral para 0,59 (Fungo) a 0,84 (Resina). A correlação geral era baixa porque misturava espécies com preços diferentes. Olhar por grupo muda a leitura.',
          {
            errs: [[py`m = harvests.merge(species, on='species_id')
resultado = m.groupby('category').apply(
    lambda g: pd.Series({'correlacao': round(g['kg'].corr(g['value']), 2), 'colheitas': g['kg'].count() - 1})
).reset_index()`, 'colheitas está com uma unidade a menos em cada categoria. Conte as linhas do grupo sem ajustes.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M6: perguntas de negócio
    // -----------------------------------------------------------------------
    {
      title: 'Perguntas ao Conselho',
      briefing: 'O Conselho não pergunta "qual é o desvio-padrão de value?". Pergunta "quem concentra o valor?", "estamos crescendo?", "o que está parado?". O trabalho do analista é traduzir a pergunta em uma métrica, calcular e dizer o que o resultado permite (e o que não permite) concluir.',
      difficulty: 'hard',
      exercises: [
        code(
          'O Conselho pergunta: "o valor da floresta depende de poucos coletores?". Calcule o percentual do valor total (soma de value) que vem dos 3 coletores que mais colheram em valor. Devolva uma linha com pct_top3 (2 casas).',
          ['pct_top3'],
          py`total_por_coletor = harvests.groupby('collector_id')['value'].sum().sort_values(ascending=False)
resultado = pd.DataFrame({'pct_top3': [round(total_por_coletor.head(3).sum() / total_por_coletor.sum() * 100, 2)]})`,
          ['py.business-metric', 'py.share-of-total', 'py.top-n'],
          [
            'Antes de calcular, defina o que é "depender": a fatia do total que cabe aos maiores.',
            'Some o valor por coletor, ordene do maior para o menor e pegue os 3 primeiros.',
            'Divida a soma desses 3 pela soma de todos (e não pela soma de harvests por linha, que é a mesma, mas conferida).',
          ],
          'Os 3 maiores coletores (de 9) concentram 42,7% do valor: um terço dos coletores gera mais de 40% do valor. Esse é o tipo de número que um gestor entende sem precisar de estatística.',
          {
            errs: [[py`total_por_coletor = harvests.groupby('collector_id')['value'].sum().sort_values(ascending=True)
resultado = pd.DataFrame({'pct_top3': [round(total_por_coletor.head(3).sum() / total_por_coletor.sum() * 100, 2)]})`, 'A ordenação ficou crescente, então head(3) pegou os 3 MENORES. Ordene do maior para o menor antes.']],
          },
        ),
        code(
          'A floresta está crescendo? Para cada mês de harvest_date (texto AAAA-MM), devolva valor (soma de value, 2 casas) e vs_media_pct: quanto o valor do mês fica acima (positivo) ou abaixo (negativo) da média dos seis meses, em percentual (2 casas).',
          ['mes', 'valor', 'vs_media_pct'],
          py`m = harvests.groupby(harvests['harvest_date'].dt.strftime('%Y-%m'))['value'].sum().rename_axis('mes').reset_index(name='valor')
media = m['valor'].mean()
m['vs_media_pct'] = ((m['valor'] / media - 1) * 100).round(2)
m['valor'] = m['valor'].round(2)
resultado = m`,
          ['py.business-metric', 'py.datetime', 'py.share-of-total'],
          [
            'Uma série curta (6 meses) não sustenta a palavra "crescimento": compare cada mês com a média do período.',
            'Calcule o valor mensal; depois a média dos seis meses e a distância percentual de cada mês a ela.',
            'vs_media_pct = (valor / media - 1) x 100.',
          ],
          'Abril (3.404,80) fica 68% abaixo da média mensal (10.664), enquanto fevereiro fica 41% acima. Não há uma tendência de crescimento nos dados, e sim uma oscilação grande: com seis pontos, qualquer afirmação de tendência seria apressada.',
          {
            ordered: true,
            errs: [[py`m = harvests.groupby(harvests['harvest_date'].dt.strftime('%Y-%m'))['value'].sum().rename_axis('mes').reset_index(name='valor')
media = m['valor'].median()
m['vs_media_pct'] = ((m['valor'] / media - 1) * 100).round(2)
m['valor'] = m['valor'].round(2)
resultado = m`, 'A comparação usou a mediana dos meses em vez da média. O enunciado pede a distância para a média dos seis meses.']],
          },
        ),
        code(
          'Quanto do funil de pedidos está aberto? Para cada mês de ordered_on (texto AAAA-MM), devolva pedidos (quantidade) e abertos (quantos estão com status "pendente" ou "em trânsito"). Interprete: os meses antigos têm pedidos abertos?',
          ['mes', 'pedidos', 'abertos'],
          py`o = orders.copy()
o['mes'] = o['ordered_on'].dt.strftime('%Y-%m')
o['aberto'] = o['status'].isin(['pendente', 'em trânsito'])
resultado = o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), abertos=('aberto', 'sum'))`,
          ['py.business-metric', 'py.datetime', 'py.conditionals'],
          [
            'Um pedido "aberto" é o que ainda não foi concluído nem cancelado.',
            'isin com a lista de status abertos cria uma máscara; somar a máscara por mês conta os abertos.',
            'groupby por mês com agg nomeado: count de order_id e sum da máscara.',
          ],
          'Todos os 6 pedidos abertos estão em junho: meses antigos sem pendências indicam um funil saudável, e junho tem pendências porque os pedidos ainda estão a caminho. Comparar abertos por mês sem olhar a idade do pedido levaria a uma falsa sensação de piora.',
          {
            ordered: true,
            errs: [[py`o = orders.copy()
o['mes'] = o['ordered_on'].dt.strftime('%Y-%m')
o['aberto'] = o['status'] != 'entregue'
resultado = o.groupby('mes', as_index=False).agg(pedidos=('order_id', 'count'), abertos=('aberto', 'sum'))`, 'Você contou como "aberto" tudo que não é entregue, inclusive os cancelados. Aberto é só o que está pendente ou em trânsito.']],
          },
        ),
        pick(
          'O Conselho pede: "quero saber qual zona é a melhor". Qual é a melhor resposta do analista?',
          [
            'Perguntar "melhor em quê?" (valor total, preço por kg, colheitas por coletor?) antes de calcular, porque cada métrica pode apontar uma zona diferente',
            'Escolher a zona com maior valor total e responder sem comentar',
            'Calcular a média de todas as colunas de cada zona e somar',
            'Responder que não é possível comparar zonas',
          ],
          0,
          ['py.business-metric', 'py.interpretation'],
          [
            '"Melhor" não é uma coluna da tabela: é um critério de quem decide.',
            'Zonas diferentes podem liderar em métricas diferentes.',
            'A boa prática é esclarecer a pergunta e, se não houver tempo, mostrar mais de uma métrica e dizer qual foi usada.',
          ],
          'Traduzir a pergunta em métrica é metade do trabalho. A Clareira Dourada lidera em preço por kg, enquanto o Bosque Norte lidera em número de colheitas. Responder sem esclarecer escolhe um critério pelo Conselho.',
          [[1, 'O valor total é uma métrica possível, mas escolhê-la em silêncio pode contrariar o que o Conselho tinha em mente.'], [2, 'Somar médias de colunas diferentes não tem significado de negócio.']],
        ),
        code(
          'Quanto do valor colhido não pode ser classificado por categoria por estar fora do catálogo? Calcule, em harvests, valor_total (soma de value), valor_sem_catalogo (soma de value das colheitas cuja espécie não está em species) e pct_sem_catalogo (percentual do valor total, 2 casas).',
          ['valor_total', 'valor_sem_catalogo', 'pct_sem_catalogo'],
          py`sem_catalogo = ~harvests['species_id'].isin(species['species_id'])
total = harvests['value'].sum()
fora = harvests.loc[sem_catalogo, 'value'].sum()
resultado = pd.DataFrame({
    'valor_total': [round(total, 2)],
    'valor_sem_catalogo': [round(fora, 2)],
    'pct_sem_catalogo': [round(fora / total * 100, 2)],
})`,
          ['py.business-metric', 'py.anti-join', 'py.share-of-total'],
          [
            'Esta é uma medida de cobertura: que fatia do valor um relatório por categoria deixaria de fora.',
            'Marque as colheitas sem espécie no catálogo com isin e o til.',
            'Divida o valor dessas colheitas pelo valor total de toda a tabela.',
          ],
          'São 1.134,45 de 63.983,30, cerca de 1,8% do valor. Em um relatório por categoria, esse percentual precisa aparecer como "outros/sem catálogo" para os totais fecharem, e é pequeno o bastante para não mudar as conclusões, mas grande o bastante para não ser ignorado em silêncio.',
          {
            errs: [[py`sem_catalogo = ~harvests['species_id'].isin(species['species_id'])
total = harvests['value'].sum()
fora = harvests.loc[sem_catalogo, 'value'].sum()
resultado = pd.DataFrame({
    'valor_total': [round(total, 2)],
    'valor_sem_catalogo': [round(fora, 2)],
    'pct_sem_catalogo': [round(sem_catalogo.mean() * 100, 2)],
})`, 'O percentual saiu das colheitas (2,14% das linhas), e não do valor. O enunciado pede a fatia do VALOR total.']],
          },
        ),
        code(
          'Qual categoria ganhou participação do 1º para o 2º trimestre? Junte harvests com species e, para cada category, devolva pct_t1 (participação percentual da categoria no valor de jan-mar) e pct_t2 (o mesmo para abr-jun), com 2 casas.',
          ['category', 'pct_t1', 'pct_t2'],
          py`m = harvests.merge(species, on='species_id')
m['tri'] = np.where(m['harvest_date'].dt.month <= 3, 't1', 't2')
v = m.pivot_table(index='category', columns='tri', values='value', aggfunc='sum', fill_value=0)
resultado = (v / v.sum() * 100).round(2).rename(columns={'t1': 'pct_t1', 't2': 'pct_t2'}).reset_index()`,
          ['py.business-metric', 'py.pivot-table', 'py.share-of-total'],
          [
            'Participação é o valor da categoria dividido pelo total do trimestre, e não pelo total do ano.',
            'Marque cada colheita com o trimestre e use pivot_table com categorias nas linhas e trimestres nas colunas.',
            'Divida cada coluna pela própria soma (v / v.sum()) e multiplique por 100.',
          ],
          'Cada coluna soma 100%: a pergunta é sobre mudança de composição, não de volume. Comparar participações evita confundir "a categoria cresceu" com "o trimestre inteiro foi maior".',
          {
            errs: [[py`m = harvests.merge(species, on='species_id')
m['tri'] = np.where(m['harvest_date'].dt.month <= 3, 't1', 't2')
v = m.pivot_table(index='category', columns='tri', values='value', aggfunc='sum', fill_value=0)
resultado = (v / v.sum().sum() * 100).round(2).rename(columns={'t1': 'pct_t1', 't2': 'pct_t2'}).reset_index()`, 'Cada trimestre foi dividido pelo total dos dois trimestres juntos, e não pelo próprio total. As participações de cada coluna deveriam somar 100.']],
          },
        ),
      ],
    },
    // -----------------------------------------------------------------------
    // M7: relatório exploratório
    // -----------------------------------------------------------------------
    {
      title: 'O Relatório do Observatório',
      briefing: 'A exploração termina em um relatório: o que há nos dados, o que está faltando ou estranho, o que parece verdadeiro e o que ainda é incerto. Aqui você junta as ferramentas da fase e faz o que se espera de um analista: separar o que os dados mostram do que eles permitem afirmar.',
      difficulty: 'hard',
      exercises: [
        code(
          'Monte o placar de qualidade de harvests: devolva uma linha por checagem (checagem e falhas = quantidade de colheitas que a violam), nesta ordem: "value não positivo" (value <= 0), "kg acima de 15" (kg > 15), "id repetido" (harvest_id duplicado), "espécie fora do catálogo" (species_id ausente em species) e "data fora de jan-jun/2026" (harvest_date fora de 2026-01-01 a 2026-06-30).',
          ['checagem', 'falhas'],
          py`checagens = {
    'value não positivo': harvests['value'] <= 0,
    'kg acima de 15': harvests['kg'] > 15,
    'id repetido': harvests['harvest_id'].duplicated(),
    'espécie fora do catálogo': ~harvests['species_id'].isin(species['species_id']),
    'data fora de jan-jun/2026': ~harvests['harvest_date'].between('2026-01-01', '2026-06-30'),
}
resultado = pd.DataFrame({'checagem': list(checagens), 'falhas': [int(c.sum()) for c in checagens.values()]})`,
          ['py.eda', 'py.validation', 'py.comprehension'],
          [
            'Cada regra é uma pergunta de sim ou não sobre cada linha, o que a torna uma máscara booleana.',
            'Guarde as cinco máscaras num dicionário nome -> máscara; somar uma máscara conta as violações.',
            'duplicated() marca ids repetidos; ~isin marca espécies ausentes; between ou comparações marcam datas fora do período.',
          ],
          'O placar mostra que só uma regra falha (3 colheitas de espécie fora do catálogo). Um relatório de qualidade vale por ser reexecutável: quando chegar um novo lote, o mesmo código diz em segundos se a qualidade piorou.',
          {
            ordered: true,
            errs: [[py`checagens = {
    'value não positivo': harvests['value'] <= 0,
    'kg acima de 15': harvests['kg'] > 15,
    'id repetido': harvests['harvest_id'].duplicated(keep=False),
    'espécie fora do catálogo': harvests['species_id'].isin(species['species_id']),
    'data fora de jan-jun/2026': ~harvests['harvest_date'].between('2026-01-01', '2026-06-30'),
}
resultado = pd.DataFrame({'checagem': list(checagens), 'falhas': [int(c.sum()) for c in checagens.values()]})`, 'A checagem de espécie ficou invertida: contou as colheitas que estão no catálogo. A violação é a espécie AUSENTE (use ~isin).']],
          },
        ),
        code(
          'Monte o perfil de cada coletor que colheu: junte harvests com collectors e devolva name, colheitas, kg_total, valor_total, zonas (zonas distintas) e pct_valor (participação no valor total da floresta, 2 casas). Ordene por valor_total decrescente.',
          ['name', 'colheitas', 'kg_total', 'valor_total', 'zonas', 'pct_valor'],
          py`m = harvests.merge(collectors, on='collector_id')
p = m.groupby('name', as_index=False).agg(
    colheitas=('harvest_id', 'count'), kg_total=('kg', 'sum'), valor_total=('value', 'sum'), zonas=('zone', 'nunique'))
p['pct_valor'] = p['valor_total'] / harvests['value'].sum() * 100
resultado = p.round(2).sort_values('valor_total', ascending=False)`,
          ['py.eda', 'py.merge', 'py.named-agg'],
          [
            'O perfil junta medidas de volume, de valor, de variedade e de participação.',
            'Agregue com nomes por coletor; nunique conta as zonas distintas.',
            'A participação usa como denominador o valor total de toda a floresta (harvests), e não o do grupo.',
          ],
          'Um perfil assim responde a várias perguntas do Conselho de uma vez: quem lidera, quem diversifica as zonas, quem tem poucas colheitas valiosas. Arredondar só no fim evita erro acumulado.',
          {
            ordered: true,
            errs: [[py`m = harvests.merge(collectors, on='collector_id')
p = m.groupby('name', as_index=False).agg(
    colheitas=('harvest_id', 'count'), kg_total=('kg', 'sum'), valor_total=('value', 'sum'), zonas=('zone', 'count'))
p['pct_valor'] = p['valor_total'] / harvests['value'].sum() * 100
resultado = p.round(2).sort_values('valor_total', ascending=False)`, 'zonas usou count e repetiu o número de colheitas. Para zonas distintas use nunique.']],
          },
        ),
        code(
          'Há um dia da semana mais forte para as colheitas? Devolva, para cada dia da semana de harvest_date (dia_semana: 0 = segunda a 6 = domingo), colheitas e vs_media_pct (quanto o dia fica acima ou abaixo da média diária de colheitas, em percentual, 2 casas).',
          ['dia_semana', 'colheitas', 'vs_media_pct'],
          py`c = harvests.groupby(harvests['harvest_date'].dt.dayofweek).size().rename_axis('dia_semana').reset_index(name='colheitas')
media = c['colheitas'].mean()
c['vs_media_pct'] = ((c['colheitas'] / media - 1) * 100).round(2)
resultado = c`,
          ['py.eda', 'py.datetime', 'py.interpretation'],
          [
            'A média diária de colheitas é a de uma semana típica: some e divida pelos 7 dias.',
            'dt.dayofweek dá o número do dia; groupby + size conta as colheitas de cada um.',
            'vs_media_pct = (colheitas / média - 1) x 100.',
          ],
          'O dia mais forte (terça, 23 colheitas) fica só 15% acima da média e o mais fraco (sábado, 16) fica 20% abaixo. Com 140 colheitas, diferenças dessa ordem são compatíveis com variação do acaso: o dado sugere, mas não prova, um padrão semanal.',
          {
            ordered: true,
            errs: [[py`c = harvests.groupby(harvests['harvest_date'].dt.dayofweek).size().rename_axis('dia_semana').reset_index(name='colheitas')
media = c['colheitas'].max()
c['vs_media_pct'] = ((c['colheitas'] / media - 1) * 100).round(2)
resultado = c`, 'A comparação foi feita com o dia MAIS forte (máximo), não com a média diária. Use a média das contagens.']],
          },
        ),
        pick(
          'O relatório mostra o valor médio por colheita de duas zonas. Qual é a redação mais honesta para a conclusão?',
          [
            'A zona A parece render mais por colheita, mas com apenas 9 colheitas a diferença é incerta e precisa de mais dados para ser afirmada',
            'A zona A rende 58% mais que a zona B, e isso está provado',
            'A zona B é pior porque tem mais colheitas',
            'A diferença não existe porque as médias são arredondadas',
          ],
          0,
          ['py.eda', 'py.interpretation', 'py.business-metric'],
          [
            'Olhe o tamanho de cada amostra: uma média de 9 colheitas é muito mais instável que uma de 62.',
            'Poucas observações permitem que um ou dois valores altos mudem a média inteira.',
            'Uma conclusão honesta diz o que os dados mostram e o grau de confiança.',
          ],
          'A diferença de 58% vem de uma amostra pequena (9 colheitas) contra uma grande (62). Sem mais dados ou um teste, a redação correta reconhece o padrão e a incerteza. Afirmar "provado" vai além dos dados; o número de colheitas não mede qualidade.',
          [[1, '"Provado" é forte demais para 9 observações. A média de uma amostra pequena varia muito de uma amostra para outra.'], [2, 'Ter mais colheitas não torna a zona pior: a comparação por colheita não depende do volume.']],
          { ctx: { table: { caption: 'Resumo do relatório', columns: ['Zona', 'Colheitas', 'Valor médio'], rows: [['A', 9, 650], ['B', 62, 410]] } } },
        ),
        code(
          'Qual é a média de kg das colheitas SEM os outliers de peso, por zona? Defina outlier de kg pela regra do IQR (1,5) aplicada à coluna kg de toda a base; depois devolva zone, colheitas_validas e kg_medio (2 casas). Confira com o resultado se há outliers de kg.',
          ['zone', 'colheitas_validas', 'kg_medio'],
          py`q1, q3 = harvests['kg'].quantile([0.25, 0.75])
iqr = q3 - q1
ok = harvests[harvests['kg'].between(q1 - 1.5 * iqr, q3 + 1.5 * iqr)]
resultado = ok.groupby('zone', as_index=False).agg(colheitas_validas=('harvest_id', 'count'), kg_medio=('kg', 'mean')).round(2)`,
          ['py.eda', 'py.outliers', 'py.named-agg'],
          [
            'Antes de remover, calcule as cercas de kg: talvez a regra não encontre nenhum outlier.',
            'between(inferior, superior) mantém os valores dentro das duas cercas.',
            'Agregue as colheitas que sobraram por zona: se nada foi removido, os números coincidem com os dados completos.',
          ],
          'As cercas de kg são -5,8 e 22,0 e todos os pesos (0,68 a 14,59) cabem dentro: nenhum outlier de peso. Aplicar uma regra de limpeza e descobrir que ela não remove nada também é um resultado, e deve ser registrado no relatório.',
          {
            errs: [[py`q1, q3 = harvests['kg'].quantile([0.25, 0.75])
iqr = q3 - q1
ok = harvests[harvests['kg'].between(q1, q3)]
resultado = ok.groupby('zone', as_index=False).agg(colheitas_validas=('harvest_id', 'count'), kg_medio=('kg', 'mean')).round(2)`, 'between(q1, q3) mantém só a metade central dos dados. As cercas do IQR são Q1 - 1,5 x IQR e Q3 + 1,5 x IQR.']],
          },
        ),
        num(
          'Para os tempos de espera [20, 22, 25, 25, 28, 30, 31, 90, 95] (em minutos), quantos valores a regra do IQR (cerca = Q1 - 1,5 x IQR e Q3 + 1,5 x IQR, com os quartis calculados como o pandas faz) marca como outliers?',
          [2],
          ['py.outliers', 'py.interpretation'],
          [
            'Primeiro ache Q1 e Q3: com 9 valores, Q1 é o 3º valor e Q3 é o 7º (posições 2 e 6, contando de 0).',
            'Com os quartis, IQR = Q3 - Q1; as cercas ficam 1,5 IQR abaixo de Q1 e acima de Q3.',
            'Q1 = 25 e Q3 = 31, logo as cercas são 16 e 40. Conte quantos valores ficam fora delas.',
          ],
          'Com Q1 = 25, Q3 = 31 e IQR = 6, a cerca superior é 40. Só 90 e 95 passam dela: 2 outliers, e nenhum valor fica abaixo de 16. Repare que os dois outliers juntos inflam a média (de 25,9 para 40,7 minutos sem e com eles), mas não mudam a mediana (28).',
          [[1, 'Há dois valores acima da cerca superior (90 e 95), não apenas um.'], [0, 'Os valores 90 e 95 estão muito acima da cerca superior de 40.']],
          { ctx: snippet('esperas = [20, 22, 25, 25, 28, 30, 31, 90, 95]') },
        ),
      ],
    },
  ],
  exam: [
    q('Qual atributo devolve (linhas, colunas) de um DataFrame?', ['df.shape', 'df.size', 'df.dtypes', 'df.columns'], 0, 'shape', 'shape é uma tupla com linhas e colunas. size é o total de células, dtypes são os tipos e columns, os nomes.'),
    q('Para ver quantas vezes cada valor de uma coluna de texto aparece, qual método usar?', ['value_counts()', 'describe()', 'nunique()', 'corr()'], 0, 'value_counts', 'value_counts conta cada valor, do mais frequente para o menos. nunique devolve só a quantidade de valores distintos.'),
    q('A média de uma coluna de True/False (isna().mean()) é...', ['a proporção de True, isto é, de nulos', 'a quantidade de True', 'sempre 0 ou 1', 'o valor mais frequente'], 0, 'média de máscara', 'True vale 1 e False vale 0, então a média é a fração de True. Multiplicada por 100, dá o percentual de nulos.'),
    q('Uma coluna com "n/d" em alguns valores foi lida como texto. Por que isna().sum() não revela esses "n/d"?', ['Porque "n/d" é um texto comum e não um nulo de verdade', 'Porque isna() só funciona em colunas numéricas', 'Porque o pandas ignora textos', 'Porque "n/d" já foi removido na leitura'], 0, 'nulos disfarçados', 'Nulos disfarçados precisam ser padronizados (na_values ou to_numeric com coerce) para a medição de falta ser correta.'),
    q('Um nulo em delivered_on de um pedido com status "pendente" é...', ['um nulo estrutural: a entrega ainda não aconteceu', 'sempre um erro de digitação', 'um outlier', 'um valor duplicado'], 0, 'nulo estrutural', 'Alguns nulos são parte da regra de negócio. Preenchê-los com datas inventadas seria um erro.'),
    q('Média 457 e mediana 307 numa coluna de valores sugerem...', ['assimetria à direita, com valores altos puxando a média', 'distribuição perfeitamente simétrica', 'que a coluna tem nulos', 'que a mediana está errada'], 0, 'média x mediana', 'A média sobe com valores extremos; a mediana não. Média muito acima da mediana indica cauda longa à direita.'),
    q('Qual é a diferença entre pd.cut e pd.qcut?', ['cut usa limites que você define; qcut divide em grupos com a mesma quantidade de linhas', 'cut serve para texto e qcut para números', 'não há diferença', 'qcut remove os outliers'], 0, 'cut x qcut', 'cut produz faixas por limites (pode haver faixas vazias ou muito cheias); qcut produz quantis, cada um com a mesma quantidade de dados.'),
    q('Na regra do IQR, qual é a cerca superior?', ['Q3 + 1,5 x (Q3 - Q1)', 'Q1 + 1,5 x IQR', 'Média + 1,5 x desvio-padrão', 'O máximo da coluna'], 0, 'regra do IQR', 'O IQR é Q3 - Q1. A cerca superior soma 1,5 IQR a Q3; a inferior subtrai de Q1. A opção com média e desvio é a regra do z-score.'),
    q('Um valor muito acima da cerca superior (outlier) deve ser...', ['investigado: pode ser erro ou um caso legítimo e importante', 'removido automaticamente', 'substituído pela média', 'ignorado sem registro'], 0, 'tratar outliers', 'A decisão depende da causa. Se o valor se explica (peso x preço), é um caso real. Remover sem critério distorce os totais.'),
    q('Uma correlação de 0,85 entre o número de sorvetes vendidos e afogamentos significa...', ['associação: um terceiro fator (calor) pode explicar os dois, não há prova de causa', 'que sorvete causa afogamento', 'que afogamento causa venda de sorvete', 'que a correlação está calculada errada'], 0, 'correlação x causa', 'A correlação mede associação. Um terceiro fator pode explicar as duas variáveis, e é preciso investigar a causa por outros meios.'),
    q('A correlação geral entre peso e valor é baixa, mas alta dentro de cada categoria. A explicação mais provável é...', ['categorias com preços por kg diferentes, misturadas no cálculo geral', 'erro de cálculo', 'que o peso não importa', 'que existem nulos em value'], 0, 'correlação por grupo', 'Misturar grupos com escalas diferentes enfraquece a correlação geral. Olhar por grupo recupera a relação existente em cada um.'),
    q('"Qual zona é a melhor?" O que o analista deve fazer primeiro?', ['Esclarecer em que métrica (valor, preço por kg, volume...) a zona deve ser a melhor', 'Escolher a zona com maior valor total sem comentar', 'Calcular só a média de kg', 'Recusar a pergunta'], 0, 'traduzir a pergunta', 'Cada métrica pode apontar uma zona diferente. Esclarecer o critério evita responder à pergunta errada.'),
    q('Numa amostra de apenas 9 colheitas, a média é 58% maior que a de outra zona com 62 colheitas. A conclusão mais cuidadosa é...', ['reportar a diferença com a ressalva do tamanho da amostra', 'afirmar que a diferença está provada', 'descartar a zona pequena sem avisar', 'usar a soma em vez da média'], 0, 'tamanho da amostra', 'Médias de amostras pequenas são instáveis: um ou dois valores mudam o resultado. Uma redação honesta mostra a diferença e a incerteza.'),
  ],
  boss: {
    id: 'py-eda-boss',
    kind: 'python',
    name: 'O Astrônomo Cego',
    epithet: 'Aquele que Não Olha Antes de Medir',
    theme: 'Exploração: cercas do IQR, outliers, nulos, correlação por grupo e concentração',
    artKey: 'golem:python:EDA',
    dataset: F,
    difficulty: 'hard',
    xpReward: 330,
    coinReward: 125,
    description: 'Um gigante de lentes quebradas que mede o céu sem nunca olhá-lo. Ele aponta para qualquer ponto de luz, conta qualquer número como estrela e afirma conclusões que nenhum telescópio sustenta.',
    lore: 'O Astrônomo Cego jura ter descoberto mil estrelas, mas metade era poeira na lente. Só cai diante de quem prova, com régua e conta, o que é estrela de verdade, o que é erro e o que ainda não se pode afirmar.',
    problem: `O Astrônomo exige a exploração de harvests e orders com ferramentas da fase (resultados arredondados a 2 casas quando forem decimais):

• Cerca superior do IQR (Q3 + 1,5 x IQR) do value das colheitas: uma linha, uma coluna.
• Os outliers de value segundo essa cerca (value acima dela): lista de harvest_id (uma coluna).
• Em orders, por coluna que tenha algum nulo (coluna), o percentual de nulos (0 a 100).
• Por categoria da espécie (category, com merge interno de harvests e species), a correlação entre kg e value.
• O percentual do valor total de harvests que vem dos 3 coletores de maior valor: uma linha, uma coluna.`,
    objectives: [
      { id: 'py-eda-boss-cerca', label: 'A régua do céu', description: 'Cerca superior do IQR para value.', damage: 20, mode: 'resultset', skill: 'Regra do IQR', recoveryStage: 'py-eda', solution: py`${IQR}
resultado = pd.DataFrame({'cerca': [round(superior, 2)]})` },
      { id: 'py-eda-boss-outliers', label: 'Estrelas fora do lugar', description: 'harvest_id dos outliers de value.', damage: 20, mode: 'resultset', skill: 'Detectar outliers', recoveryStage: 'py-eda', solution: py`${IQR}
resultado = harvests.loc[harvests['value'] > superior, 'harvest_id']` },
      { id: 'py-eda-boss-nulos', label: 'O que falta', description: 'Percentual de nulos por coluna de orders (só as que têm).', damage: 20, mode: 'column', keyColumns: ['coluna'], skill: 'Medir nulos', recoveryStage: 'py-eda', solution: py`pct = (orders.isna().mean() * 100)
pct = pct[pct > 0]
resultado = pct.rename_axis('coluna').reset_index(name='v')`, solutionColumn: 'v' },
      { id: 'py-eda-boss-corr', label: 'Correlação por grupo', description: 'corr(kg, value) por category.', damage: 20, mode: 'column', keyColumns: ['category'], skill: 'Correlação por grupo', recoveryStage: 'py-eda', solution: py`m = harvests.merge(species, on='species_id')
resultado = m.groupby('category').apply(lambda g: g['kg'].corr(g['value'])).rename_axis('category').reset_index(name='v')`, solutionColumn: 'v' },
      { id: 'py-eda-boss-top3', label: 'Quem concentra o céu', description: 'Percentual do valor dos 3 maiores coletores.', damage: 20, mode: 'resultset', skill: 'Concentração', recoveryStage: 'py-eda', solution: py`t = harvests.groupby('collector_id')['value'].sum().sort_values(ascending=False)
resultado = pd.DataFrame({'pct': [round(t.head(3).sum() / t.sum() * 100, 2)]})` },
    ],
    hints: bossHints(
      ['Régua antes da lista', 'Calcule Q1 e Q3 com quantile([0.25, 0.75]), o IQR = Q3 - Q1 e a cerca superior. Os outliers são as linhas com value acima da cerca.'],
      ['Nulos e correlação por grupo', 'isna().mean() * 100 dá o percentual de nulos por coluna (filtre os maiores que 0). A correlação por categoria vem de groupby("category").apply com g["kg"].corr(g["value"]).'],
      ['Concentração', 'Some o value por coletor, ordene do maior para o menor, pegue os 3 primeiros e divida pela soma de todos.'],
      ['Solução parcial', "q1, q3 = harvests['value'].quantile([0.25, 0.75])\nsuperior = q3 + 1.5 * (q3 - q1)\nresultado = harvests.loc[harvests['value'] > superior, 'harvest_id']"],
    ),
  },
}

export default stage
