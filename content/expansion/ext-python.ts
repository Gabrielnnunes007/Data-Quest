import type { ContentExtra } from '../extra/apply.ts'
import { F, K, code, num, pick, py } from './py-kit.ts'

/**
 * Python Forest: um sexto exercício no fim de cada missão de py-groupby,
 * py-cleaning, py-merge e py-dates, mais um exercício em cada missão de
 * py-reshape e py-final e duas missões novas (6 exercícios) para cada uma
 * dessas duas fases. Todos de interpretação, correção, escolha de abordagem
 * ou cenário novo, e não repetições dos exercícios existentes.
 */

const LIMPA_ZONA = py`fl = field_log.drop_duplicates().copy()
z = fl['zone'].str.strip().str.replace(r'\s+', ' ', regex=True).str.title()
fl['zone'] = z.replace({'B. Norte': 'Bosque Norte'})
fl['kg'] = pd.to_numeric(fl['kg'].str.strip().str.replace(',', '.'), errors='coerce')`

const extra: ContentExtra = {
  exercises: {
    // =======================================================================
    // py-groupby
    // =======================================================================
    'py-groupby-m1': [
      code(
        'Quantos pedidos e que valor há em cada status de orders? Devolva status, pedidos (todas as linhas do grupo, tenham ou não data de entrega) e valor_total (soma de amount, 2 casas).',
        ['status', 'pedidos', 'valor_total'],
        py`resultado = orders.groupby('status', as_index=False).agg(
    pedidos=('order_id', 'size'),
    valor_total=('amount', 'sum'),
).round(2)`,
        ['py.groupby', 'py.named-agg'],
        [
          'Pense no que cada função de contagem faz com as células vazias de uma coluna.',
          'size() conta as linhas do grupo; count() conta só as células não nulas da coluna escolhida.',
          'Conte uma coluna que nunca é nula (como order_id) ou use size, e some amount.',
        ],
        'size e a contagem de uma coluna sem nulos dão o mesmo número de linhas do grupo. Contar uma coluna com nulos (como delivered_on) faria os pedidos pendentes, cancelados e em trânsito parecerem não existir.',
        { errs: [[py`resultado = orders.groupby('status', as_index=False).agg(
    pedidos=('delivered_on', 'count'),
    valor_total=('amount', 'sum'),
).round(2)`, 'count conta só as células preenchidas da coluna: delivered_on é nula nos pedidos não entregues, e eles ficaram com 0 pedidos. Use size ou uma coluna sem nulos.']] },
      ),
    ],
    'py-groupby-m2': [
      code(
        'Para cada collector_id de harvests, mostre kg_total (soma de kg) e amplitude (maior kg menos menor kg do coletor), arredondados a 2 casas. A amplitude exige uma função própria dentro do named aggregation.',
        ['collector_id', 'kg_total', 'amplitude'],
        py`resultado = harvests.groupby('collector_id', as_index=False).agg(
    kg_total=('kg', 'sum'),
    amplitude=('kg', lambda s: s.max() - s.min()),
).round(2)`,
        ['py.groupby', 'py.named-agg', 'py.functions'],
        [
          'Nem toda medida existe como nome pronto ("sum", "mean"): o agg também aceita uma função sua.',
          'A função recebe a Series de kg de cada coletor e devolve um número.',
          'Use uma lambda que compare o maior e o menor valor da própria Series.',
        ],
        'Dentro do named aggregation, a função recebe a coluna de cada grupo e devolve um único valor. A amplitude (máximo menos mínimo) mede a dispersão dos pesos de cada coletor.',
        { errs: [[py`resultado = harvests.groupby('collector_id', as_index=False).agg(
    kg_total=('kg', 'sum'),
    amplitude=('kg', lambda s: s.max() - s.mean()),
).round(2)`, 'A lambda subtraiu a média, e não o mínimo. A amplitude é maior valor menos menor valor.']] },
      ),
    ],
    'py-groupby-m3': [
      code(
        'Marque, em cada colheita de harvests, se ela é a mais pesada da sua própria zona: devolva harvest_id e maior_da_zona (1 se o kg for igual ao maior kg da zona, 0 caso contrário).',
        ['harvest_id', 'maior_da_zona'],
        py`maior = harvests.groupby('zone')['kg'].transform('max')
harvests['maior_da_zona'] = (harvests['kg'] == maior).astype(int)
resultado = harvests[['harvest_id', 'maior_da_zona']]`,
        ['py.groupby', 'py.transform', 'py.mask'],
        [
          'Cada colheita precisa ser comparada com um número que depende da zona dela, e não com um número único.',
          'transform devolve uma Series do mesmo tamanho da tabela, com o resultado do grupo repetido em cada linha.',
          'Compare kg com o máximo da zona (transform("max")) e converta o resultado booleano com astype(int).',
        ],
        'transform("max") coloca em cada linha o máximo da zona dela, permitindo uma comparação linha a linha. Comparar com o máximo geral marcaria uma única colheita da floresta toda.',
        { errs: [[py`harvests['maior_da_zona'] = (harvests['kg'] == harvests['kg'].max()).astype(int)
resultado = harvests[['harvest_id', 'maior_da_zona']]`, 'A comparação usou o maior kg da floresta inteira, e não o da zona de cada colheita. Use groupby("zone") com transform.']] },
      ),
    ],
    'py-groupby-m4': [
      code(
        'Mostre as colheitas de harvests (harvest_id, zone e value) apenas das zonas cujo valor total colhido (soma de value) supera 17000. Use um filtro de grupos, sem calcular a soma à mão.',
        ['harvest_id', 'zone', 'value'],
        py`resultado = harvests.groupby('zone').filter(lambda g: g['value'].sum() > 17000)[['harvest_id', 'zone', 'value']]`,
        ['py.groupby', 'py.filter-groups'],
        [
          'A condição é sobre o grupo inteiro (a zona), e o resultado precisa manter as linhas originais das colheitas.',
          'GroupBy.filter recebe uma função que vê cada grupo e devolve True ou False para mantê-lo ou descartá-lo.',
          'Dentro da função, some o value do grupo e compare com 17000.',
        ],
        'filter decide por grupo, mas devolve as linhas originais: ficam Bosque Norte (20.047) e Pântano Antigo (17.452). Com o limite em 16000, a Clareira Dourada (16.585) entraria também; o limite certo importa.',
        { errs: [[py`resultado = harvests.groupby('zone').filter(lambda g: g['value'].sum() > 16000)[['harvest_id', 'zone', 'value']]`, 'Com limite 16000 a Clareira Dourada (16.585) entrou. O enunciado pede zonas acima de 17000.']] },
      ),
    ],
    'py-groupby-m5': [
      code(
        'O conselheiro quer o percentual de pedidos entregues de cada cliente, mas dividiu o número de entregues do cliente pelo total de pedidos da floresta inteira. Corrija e devolva client e pct_entregues (0 a 100, 2 casas), com todos os clientes de orders.',
        ['client', 'pct_entregues'],
        py`orders['entregue'] = (orders['status'] == 'entregue') * 100
resultado = orders.groupby('client', as_index=False).agg(pct_entregues=('entregue', 'mean')).round(2)`,
        ['py.groupby', 'py.business-metric', 'py.debug'],
        [
          'O denominador de um percentual por cliente é o total DAQUELE cliente.',
          'A média de uma coluna que vale 100 quando o pedido foi entregue e 0 quando não foi é exatamente o percentual.',
          'Crie a coluna de 0/100 antes de agrupar e use mean no groupby por client.',
        ],
        'Média de uma coluna indicadora (0 ou 100) por grupo é o percentual do grupo, já com o denominador certo. Dividir pelo total geral dá uma fração minúscula, que não responde "quanto dos pedidos DESTE cliente foi entregue".',
        {
          starter: "entregues = orders[orders['status'] == 'entregue'].groupby('client').size()\nresultado = (entregues / len(orders) * 100).round(2).rename('pct_entregues').reset_index()",
          errs: [[py`orders['entregue'] = (orders['status'] == 'entregue')
resultado = orders.groupby('client', as_index=False).agg(pct_entregues=('entregue', 'mean')).round(2)`, 'A média ficou entre 0 e 1 (fração), e o enunciado pede 0 a 100. Multiplique por 100.']],
        },
      ),
    ],

    // =======================================================================
    // py-cleaning
    // =======================================================================
    'py-cleaning-m1': [
      code(
        'Diagnostique as repetições do caderno field_log: devolva uma linha com copias_extras (quantas linhas são cópias de uma anterior, duplicated()) e linhas_envolvidas (quantas linhas fazem parte de algum grupo repetido, incluindo a primeira de cada grupo).',
        ['copias_extras', 'linhas_envolvidas'],
        py`resultado = pd.DataFrame({
    'copias_extras': [int(field_log.duplicated().sum())],
    'linhas_envolvidas': [int(field_log.duplicated(keep=False).sum())],
})`,
        ['py.duplicates', 'py.eda'],
        [
          'As duas contagens respondem a perguntas diferentes: "quantas posso apagar?" e "quantas estão envolvidas?".',
          'duplicated() marca, por padrão, tudo que repete uma linha anterior, poupando a primeira ocorrência.',
          'O parâmetro keep=False marca todas as ocorrências do grupo repetido, inclusive a primeira.',
        ],
        'São 5 cópias extras (as linhas que seriam removidas por drop_duplicates) e 10 linhas envolvidas, porque cada um dos 5 grupos tem a original e uma cópia. Saber as duas medidas evita errar o tamanho do problema.',
        { errs: [[py`resultado = pd.DataFrame({
    'copias_extras': [int(field_log.duplicated(keep=False).sum())],
    'linhas_envolvidas': [int(field_log.duplicated(keep=False).sum())],
})`, 'As duas contagens saíram iguais (10). As cópias extras são as que o duplicated() padrão marca, poupando a primeira de cada grupo.']] },
      ),
    ],
    'py-cleaning-m2': [
      code(
        'Sem as duplicatas exatas, padronize collector (strip + title) e extraia o primeiro nome (o texto antes do primeiro espaço). Devolva primeiro_nome e registros (quantos registros cada primeiro nome tem).',
        ['primeiro_nome', 'registros'],
        py`fl = field_log.drop_duplicates().copy()
fl['primeiro_nome'] = fl['collector'].str.strip().str.title().str.split(' ').str[0]
resultado = fl.groupby('primeiro_nome', as_index=False).agg(registros=('log_id', 'count'))`,
        ['py.text-clean', 'py.strings', 'py.groupby'],
        [
          'Se as variações de maiúsculas ficarem, o mesmo primeiro nome aparece em linhas separadas.',
          'str.split(" ") devolve uma lista por linha, e str[0] pega o primeiro item de cada lista.',
          'Padronize com strip e title ANTES de separar, e só então agrupe.',
        ],
        'Padronizar antes de separar garante que "elora", "ELORA" e "Elora" virem um único grupo. Sem o title, o groupby trataria cada variação como uma pessoa diferente e o ranking de nomes ficaria fragmentado.',
        { errs: [[py`fl = field_log.drop_duplicates().copy()
fl['primeiro_nome'] = fl['collector'].str.strip().str.split(' ').str[0]
resultado = fl.groupby('primeiro_nome', as_index=False).agg(registros=('log_id', 'count'))`, 'Sem title(), "elora" e "Elora" continuam sendo grupos diferentes. Padronize a caixa antes de separar o nome.']] },
      ),
    ],
    'py-cleaning-m3': [
      code(
        'Qual é o percentual (0 a 100, 1 casa) de registros com peso utilizável em cada zona oficial? Sem as duplicatas exatas, padronize zone (strip, espaços repetidos viram um, title, "B. Norte" vira "Bosque Norte"), converta kg para número e devolva zone e pct_validos.',
        ['zone', 'pct_validos'],
        py`${LIMPA_ZONA}
fl['valido'] = fl['kg'].notna() * 100
resultado = fl.groupby('zone', as_index=False).agg(pct_validos=('valido', 'mean')).round(1)`,
        ['py.text-clean', 'py.type-convert', 'py.nulls'],
        [
          'Primeiro limpe as zonas e converta o peso; só depois dá para medir o que ficou nulo.',
          'Uma coluna de 0 e 100 (100 quando o peso é válido) tem como média o percentual de válidos.',
          'notna() marca o peso válido; multiplique por 100 e tire a média por zona.',
        ],
        'Medir a proporção de valores válidos por grupo mostra onde a coleta de dados falha mais. Medir os inválidos (isna) responderia à pergunta inversa.',
        { errs: [[py`${LIMPA_ZONA}
fl['valido'] = fl['kg'].isna() * 100
resultado = fl.groupby('zone', as_index=False).agg(pct_validos=('valido', 'mean')).round(1)`, 'A coluna indicadora marcou os pesos AUSENTES (isna), e o resultado é o percentual de inválidos. Use notna().']] },
      ),
    ],
    'py-cleaning-m4': [
      code(
        'Média ou mediana? Sem as duplicatas exatas, padronize zone (como antes), converta kg para número e devolva, por zona, kg_medio e kg_mediana (2 casas), calculados só com os pesos válidos.',
        ['zone', 'kg_medio', 'kg_mediana'],
        py`${LIMPA_ZONA}
resultado = fl.groupby('zone', as_index=False).agg(kg_medio=('kg', 'mean'), kg_mediana=('kg', 'median')).round(2)`,
        ['py.text-clean', 'py.groupby', 'py.eda'],
        [
          'Média e mediana ignoram nulos por padrão; o cuidado é não inventar valores que não existem.',
          'A mediana é menos sensível a pesos muito altos ou muito baixos do que a média.',
          'Padronize zone e kg, depois use named aggregation com mean e median sobre a coluna kg.',
        ],
        'Quando média e mediana divergem, há valores extremos puxando a média. Preencher os pesos ausentes com 0 antes do cálculo derrubaria as duas medidas e inventaria dados.',
        { errs: [[py`${LIMPA_ZONA}
fl['kg'] = fl['kg'].fillna(0)
resultado = fl.groupby('zone', as_index=False).agg(kg_medio=('kg', 'mean'), kg_mediana=('kg', 'median')).round(2)`, 'Preencher com 0 contou os pesos ausentes como pesagens de 0 kg e puxou média e mediana para baixo. Deixe os nulos de fora.']] },
      ),
    ],
    'py-cleaning-m5': [
      pick(
        'A coluna kg de field_log é texto e contém "n/d". O que acontece ao rodar fl["kg"].astype(float) diretamente?',
        [
          'Levanta ValueError, porque "n/d" não converte para número',
          'Converte "n/d" para NaN automaticamente',
          'Converte "n/d" para 0',
          'Ignora a linha e converte as demais',
        ],
        0,
        ['py.type-convert', 'py.debug'],
        [
          'astype é rígido: converte tudo ou falha.',
          'Quem transforma o que não converte em nulo é outra função, com um parâmetro específico.',
          'pd.to_numeric(coluna, errors="coerce") faz o que astype(float) não faz.',
        ],
        'astype(float) falha no primeiro texto que não é número, avisando que há sujeira. pd.to_numeric(errors="coerce") converte o que dá e deixa NaN no resto, o que é útil, mas também esconde problemas se você não contar os nulos depois.',
        [[1, 'É o comportamento do to_numeric com errors="coerce", e não do astype.'], [2, 'Nenhuma conversão do pandas troca texto por zero sozinha; zero seria um dado inventado.']],
      ),
    ],

    // =======================================================================
    // py-merge
    // =======================================================================
    'py-merge-m1': [
      code(
        'Quantos vendedores há em cada region? Junte sellers com stores (as duas têm a coluna name: use suffixes) e devolva region e vendedores.',
        ['region', 'vendedores'],
        py`m = sellers.merge(stores, on='store_id', suffixes=('_vendedor', '_loja'))
resultado = m.groupby('region', as_index=False).agg(vendedores=('seller_id', 'count'))`,
        ['py.merge', 'py.groupby'],
        [
          'region mora na tabela de lojas, e quem queremos contar vive na tabela de vendedores.',
          'A chave que liga as duas tabelas é store_id, e a coluna name existe nas duas.',
          'Junte com suffixes para os dois names e conte seller_id por region.',
        ],
        'O merge traz a região para cada vendedor, e o groupby conta vendedores (4 no Norte, 4 no Sul, 2 no Leste e 2 no Oeste). Contar store_id distintos responderia a outra pergunta: quantas lojas há por região.',
        { ds: K, errs: [[py`m = sellers.merge(stores, on='store_id', suffixes=('_vendedor', '_loja'))
resultado = m.groupby('region', as_index=False).agg(vendedores=('store_id', 'nunique'))`, 'nunique de store_id conta lojas por região, e não vendedores. Conte seller_id.']] },
      ),
    ],
    'py-merge-m2': [
      code(
        'Quais vendedores nunca tiveram uma venda devolvida? Devolva seller_id e name dos vendedores de sellers cujas vendas (sales) não aparecem em returns.',
        ['seller_id', 'name'],
        py`devolvidas = sales.merge(returns, on='sale_id')
resultado = sellers.loc[~sellers['seller_id'].isin(devolvidas['seller_id']), ['seller_id', 'name']]`,
        ['py.merge', 'py.anti-join', 'py.isin-between'],
        [
          'A devolução liga-se à venda, e a venda liga-se ao vendedor: o caminho passa por sales.',
          'Primeiro descubra quais vendedores TIVERAM devolução; depois pegue os que não estão nesse conjunto.',
          'isin com negação (~) exclui os vendedores que aparecem nas vendas devolvidas.',
        ],
        'É um anti-join feito com isin: primeiro o conjunto dos vendedores com alguma venda devolvida, depois o complemento no cadastro. Um merge interno sozinho só mostraria quem TEVE devolução, nunca quem não teve.',
        { ds: K, errs: [[py`devolvidas = sales.merge(returns, on='sale_id')
resultado = sellers.loc[sellers['seller_id'].isin(devolvidas['seller_id']), ['seller_id', 'name']]`, 'O filtro ficou sem a negação: listou os vendedores que TIVERAM devolução, o contrário do pedido.']] },
      ),
    ],
    'py-merge-m3': [
      pick(
        'Você tem vendas do 1º trimestre e vendas do 2º trimestre em duas tabelas com as mesmas colunas e quer o faturamento por loja do semestre. Qual é a abordagem correta?',
        [
          'Empilhar as duas com pd.concat e depois agrupar por loja',
          'Juntar as duas com merge por store_id e somar as colunas',
          'Usar merge com how="outer" sem informar a chave',
          'Agrupar cada tabela e subtrair os resultados',
        ],
        0,
        ['py.concat', 'py.merge'],
        [
          'As tabelas têm as mesmas colunas e descrevem registros diferentes (vendas de períodos distintos).',
          'concat acrescenta linhas; merge combina colunas de linhas que correspondem a uma chave.',
          'Quando o objetivo é "mais registros do mesmo tipo", empilhe; depois agregue.',
        ],
        'Os dois trimestres são linhas do mesmo tipo: empilhe com concat e agregue uma vez. Um merge por store_id juntaria cada venda de um trimestre com todas as do outro e multiplicaria as linhas.',
        [[1, 'Um merge por store_id combinaria cada venda de um trimestre com todas as vendas da mesma loja no outro, multiplicando as linhas.'], [2, 'Sem chave, o merge usa todas as colunas comuns e dificilmente casa vendas diferentes.']],
      ),
    ],
    'py-merge-m4': [
      code(
        'Em cada region das lojas, qual category de produto mais fatura (soma de total)? Junte sales com products e stores e devolva region e category da categoria líder de cada região.',
        ['region', 'category'],
        py`m = sales.merge(products[['product_id', 'category']], on='product_id').merge(stores[['store_id', 'region']], on='store_id')
t = m.groupby(['region', 'category'], as_index=False).agg(faturamento=('total', 'sum'))
resultado = t.loc[t.groupby('region')['faturamento'].idxmax(), ['region', 'category']]`,
        ['py.merge', 'py.groupby', 'py.top-n'],
        [
          'Você precisa de duas informações que vivem em tabelas diferentes: a região (lojas) e a categoria (produtos).',
          'Depois de somar por região e categoria, falta escolher a maior linha DENTRO de cada região.',
          'idxmax aplicado ao groupby por região devolve o rótulo da linha de maior faturamento de cada grupo.',
        ],
        'Agregar primeiro por (região, categoria) e depois pegar o máximo por região é o padrão "campeão de cada grupo". Os campeões são Artefatos no Leste e no Oeste, Armas no Norte e Armaduras no Sul.',
        { ds: K, errs: [[py`m = sales.merge(products[['product_id', 'category']], on='product_id').merge(stores[['store_id', 'region']], on='store_id')
t = m.groupby(['region', 'category'], as_index=False).agg(faturamento=('total', 'sum'))
resultado = t.loc[t.groupby('region')['faturamento'].idxmin(), ['region', 'category']]`, 'idxmin escolheu a categoria que MENOS fatura. Para a líder, use idxmax.']] },
      ),
    ],
    'py-merge-m5': [
      code(
        'Compare o kg por zona e espécie entre os dois períodos: para cada combinação de zone e species_id que apareceu em harvests_2025 OU em harvests, devolva zone, species_id, kg_2025 e kg_2026 (somas de kg, 2 casas, 0 quando a combinação não existe no período).',
        ['zone', 'species_id', 'kg_2025', 'kg_2026'],
        py`a = harvests_2025.groupby(['zone', 'species_id'], as_index=False).agg(kg_2025=('kg', 'sum'))
b = harvests.groupby(['zone', 'species_id'], as_index=False).agg(kg_2026=('kg', 'sum'))
resultado = a.merge(b, on=['zone', 'species_id'], how='outer').fillna(0).round(2)`,
        ['py.merge', 'py.merge-validate', 'py.nulls'],
        [
          'A combinação (zona, espécie) é que identifica uma linha; só a zona repetiria linhas e multiplicaria as comparações.',
          'Quando uma combinação existe em só um dos períodos, um merge interno a descartaria.',
          'merge com on=[duas colunas] e how="outer" mantém todas as combinações; fillna(0) preenche o período ausente.',
        ],
        'Chave composta (duas colunas) e junção externa preservam todas as combinações, e o fillna(0) transforma "não colhido neste período" em zero. Com merge interno, as combinações que existem em um só período sumiriam da comparação.',
        { errs: [[py`a = harvests_2025.groupby(['zone', 'species_id'], as_index=False).agg(kg_2025=('kg', 'sum'))
b = harvests.groupby(['zone', 'species_id'], as_index=False).agg(kg_2026=('kg', 'sum'))
resultado = a.merge(b, on=['zone', 'species_id']).round(2)`, 'O merge interno manteve só as combinações presentes nos dois períodos. As que existem apenas em um deles desapareceram do relatório.']] },
      ),
    ],

    // =======================================================================
    // py-dates
    // =======================================================================
    'py-dates-m1': [
      code(
        'Em que dia da semana a floresta colhe mais? Extraia o dia da semana de harvest_date (dt.dayofweek, 0 é segunda-feira) e devolva dia_semana e colheitas (quantidade de colheitas) para os sete dias.',
        ['dia_semana', 'colheitas'],
        py`harvests['dia_semana'] = harvests['harvest_date'].dt.dayofweek
resultado = harvests.groupby('dia_semana', as_index=False).agg(colheitas=('harvest_id', 'count'))`,
        ['py.datetime', 'py.groupby'],
        [
          'O dia da semana é uma informação derivada da data, e não uma coluna que já exista.',
          'O acessor .dt dá acesso a partes da data; dayofweek numera de 0 (segunda) a 6 (domingo).',
          'Crie a coluna com dt.dayofweek e conte as colheitas por ela.',
        ],
        'Terça (1) é o dia com mais colheitas (23) e sábado (5) o com menos (16). Usar dt.day em vez de dayofweek agruparia pelo dia do mês (1 a 31), que é outra pergunta.',
        { errs: [[py`harvests['dia_semana'] = harvests['harvest_date'].dt.day
resultado = harvests.groupby('dia_semana', as_index=False).agg(colheitas=('harvest_id', 'count'))`, 'dt.day é o dia do mês (1 a 31), e não o dia da semana. Use dt.dayofweek.']] },
      ),
    ],
    'py-dates-m2': [
      code(
        'Variação semanal de kg: some kg de harvests por semana (resample "W") e devolva, para cada semana a partir da segunda, a diferença em kg para a semana anterior (diff). Colunas harvest_date (fim da semana) e variacao, 2 casas.',
        ['harvest_date', 'variacao'],
        py`semanal = harvests.set_index('harvest_date')['kg'].resample('W').sum()
resultado = semanal.diff().dropna().round(2).rename('variacao').reset_index()`,
        ['py.resample', 'py.datetime', 'py.date-math'],
        [
          'Primeiro obtenha uma série com um total por semana; depois compare cada semana com a anterior.',
          'resample precisa de um índice de datas; diff() subtrai o valor da linha anterior.',
          'A primeira semana não tem anterior e fica nula: descarte-a com dropna.',
        ],
        'diff() calcula a diferença absoluta entre semanas consecutivas, útil para ver aceleração ou queda. pct_change() daria a variação relativa (em fração), que é outra medida.',
        { errs: [[py`semanal = harvests.set_index('harvest_date')['kg'].resample('W').sum()
resultado = (semanal.pct_change().dropna() * 100).round(2).rename('variacao').reset_index()`, 'pct_change devolve a variação percentual, e o enunciado pede a diferença em kg (diff).']] },
      ),
    ],
    'py-dates-m3': [
      code(
        'Classifique os pedidos entregues de orders por faixa de prazo (dias entre ordered_on e delivered_on): "até 7" (de 1 a 7 dias), "8 a 10" e "mais de 10". Use pd.cut e devolva faixa e pedidos (quantidade em cada faixa).',
        ['faixa', 'pedidos'],
        py`e = orders[orders['status'] == 'entregue'].copy()
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
e['faixa'] = pd.cut(e['dias'], bins=[0, 7, 10, 100], labels=['até 7', '8 a 10', 'mais de 10']).astype(str)
resultado = e.groupby('faixa', as_index=False).agg(pedidos=('order_id', 'count'))`,
        ['py.date-math', 'py.groupby', 'py.new-columns'],
        [
          'Primeiro o prazo em dias inteiros; depois cada prazo cai em uma faixa.',
          'pd.cut recebe os limites das faixas (bins) e os rótulos; por padrão cada faixa inclui o limite direito.',
          'Os limites 0, 7, 10 e 100 formam as faixas (0,7], (7,10] e (10,100].',
        ],
        'pd.cut transforma um número contínuo em categorias. Como as faixas incluem o limite direito, um prazo de exatamente 7 dias fica em "até 7" e um de 10 em "8 a 10": 16, 16 e 18 pedidos. Mudar o limite para 6 moveria os pedidos de 7 dias de faixa.',
        { errs: [[py`e = orders[orders['status'] == 'entregue'].copy()
e['dias'] = (e['delivered_on'] - e['ordered_on']).dt.days
e['faixa'] = pd.cut(e['dias'], bins=[0, 6, 10, 100], labels=['até 7', '8 a 10', 'mais de 10']).astype(str)
resultado = e.groupby('faixa', as_index=False).agg(pedidos=('order_id', 'count'))`, 'O primeiro limite ficou em 6, e os pedidos de exatamente 7 dias foram para a faixa seguinte. A faixa "até 7" termina em 7.']] },
      ),
    ],
    'py-dates-m4': [
      code(
        'Faturamento acumulado do reino: calcule o faturamento (soma de total) por mês de sale_date (texto "AAAA-MM", em ordem cronológica) e, ao lado, o acumulado desde janeiro. Devolva mes, faturamento e acumulado (2 casas).',
        ['mes', 'faturamento', 'acumulado'],
        py`f = sales.assign(mes=sales['sale_date'].dt.strftime('%Y-%m')).groupby('mes', as_index=False).agg(faturamento=('total', 'sum'))
f['acumulado'] = f['faturamento'].cumsum()
resultado = f.round(2)`,
        ['py.datetime', 'py.groupby', 'py.business-metric'],
        [
          'Um acumulado só faz sentido se as linhas estiverem em ordem cronológica.',
          'O texto "AAAA-MM" ordena na ordem do calendário, e o groupby já devolve os meses ordenados.',
          'cumsum() soma cada linha com todas as anteriores.',
        ],
        'O acumulado depende da ordem: com os meses em sequência cronológica, a última linha do acumulado é o faturamento total do semestre (36.151,70). Ordenar ao contrário acumularia do fim para o começo.',
        { ds: K, errs: [[py`f = sales.assign(mes=sales['sale_date'].dt.strftime('%Y-%m')).groupby('mes', as_index=False).agg(faturamento=('total', 'sum'))
f = f.sort_values('mes', ascending=False)
f['acumulado'] = f['faturamento'].cumsum()
resultado = f.round(2)`, 'Os meses foram ordenados do mais recente para o mais antigo antes do cumsum, e o acumulado correu ao contrário. A ordem cronológica é do mais antigo para o mais novo.']] },
      ),
    ],
    'py-dates-m5': [
      code(
        'O caderno traz as datas ["03/04/2026", "05/06/2026", "07/08/2026"] no formato dia/mês/ano. O código inicial leu como mês/dia e devolveu os meses 3, 5 e 7. Corrija e devolva uma coluna mes com o mês verdadeiro de cada data.',
        ['mes'],
        py`datas = pd.Series(['03/04/2026', '05/06/2026', '07/08/2026'])
d = pd.to_datetime(datas, format='%d/%m/%Y')
resultado = pd.DataFrame({'mes': d.dt.month})`,
        ['py.datetime', 'py.debug', 'py.type-convert'],
        [
          'Quando dia e mês são ambos até 12, o pandas não tem como adivinhar qual vem primeiro.',
          'O parâmetro format diz exatamente como o texto está organizado.',
          'No formato brasileiro o dia vem primeiro: %d/%m/%Y.',
        ],
        'Datas ambíguas não geram erro, apenas meses trocados com dia, e por isso o bug passa despercebido. Declare o formato (ou dayfirst=True) sempre que ler datas em texto brasileiro.',
        {
          starter: "datas = pd.Series(['03/04/2026', '05/06/2026', '07/08/2026'])\nd = pd.to_datetime(datas, format='%m/%d/%Y')\nresultado = pd.DataFrame({'mes': d.dt.month})",
          errs: [[py`datas = pd.Series(['03/04/2026', '05/06/2026', '07/08/2026'])
d = pd.to_datetime(datas, format='%d/%m/%Y')
resultado = pd.DataFrame({'mes': d.dt.day})`, 'O formato agora está certo, mas a coluna devolvida foi o dia (dt.day). O enunciado pede o mês (dt.month).']],
        },
      ),
    ],

    // =======================================================================
    // py-reshape
    // =======================================================================
    'py-reshape-m1': [
      code(
        'Monte uma pivot_table de harvests com uma linha por collector_id e uma coluna por zone, em que cada célula é a MAIOR colheita (aggfunc "max" sobre kg), com 0 onde o coletor não colheu na zona. Mantenha collector_id como coluna.',
        ['collector_id', 'Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio'],
        py`resultado = harvests.pivot_table(index='collector_id', columns='zone', values='kg', aggfunc='max', fill_value=0).reset_index()`,
        ['py.pivot-table', 'py.reshape'],
        [
          'O que cada célula resume é o maior peso, e não a soma: a função de agregação muda o significado da matriz.',
          'pivot_table aceita aggfunc="max" e fill_value para as combinações sem dados.',
          'Depois de montar a matriz, reset_index devolve collector_id para uma coluna comum.',
        ],
        'O aggfunc define o que a célula significa: com "max" ela mostra a melhor colheita de cada coletor em cada zona. Somar (o que muita gente faz por reflexo) responderia a outra pergunta.',
        { errs: [[py`resultado = harvests.pivot_table(index='collector_id', columns='zone', values='kg', aggfunc='sum', fill_value=0).round(2).reset_index()`, 'As células somaram o kg. O enunciado pede a maior colheita de cada coletor na zona (aggfunc="max").']] },
      ),
    ],
    'py-reshape-m2': [
      code(
        'Monte a tabela larga com uma linha por zone e as colunas kg_2025 (soma de kg em harvests_2025) e kg_2026 (soma de kg em harvests) e leve-a ao formato longo com melt, ficando com zone, ano ("2025" ou "2026", sem o prefixo kg_) e kg (2 casas).',
        ['zone', 'ano', 'kg'],
        py`a = harvests_2025.groupby('zone')['kg'].sum()
b = harvests.groupby('zone')['kg'].sum()
larga = pd.DataFrame({'kg_2025': a, 'kg_2026': b}).reset_index()
longa = larga.melt(id_vars='zone', var_name='ano', value_name='kg')
longa['ano'] = longa['ano'].str.replace('kg_', '')
resultado = longa.round(2)`,
        ['py.reshape', 'py.pivot-table', 'py.text-clean'],
        [
          'Dois resumos por zona, de tabelas diferentes, viram duas colunas lado a lado antes do melt.',
          'melt precisa saber qual coluna fica como identificador; o nome das colunas largas vira o valor de uma coluna nova.',
          'Depois do melt, o nome da coluna ("kg_2025") ainda traz o prefixo: str.replace tira o "kg_".',
        ],
        'O melt transforma os nomes das colunas em dados (a coluna ano), mas o texto vem do nome original e precisa de limpeza. O formato longo permite filtrar ou agrupar por ano sem tocar no código das colunas.',
        { errs: [[py`a = harvests.groupby('zone')['kg'].sum()
b = harvests.groupby('zone')['kg'].sum()
larga = pd.DataFrame({'kg_2025': a, 'kg_2026': b}).reset_index()
longa = larga.melt(id_vars='zone', var_name='ano', value_name='kg')
longa['ano'] = longa['ano'].str.replace('kg_', '')
resultado = longa.round(2)`, 'As duas colunas foram calculadas com harvests; o kg_2025 deveria vir de harvests_2025. Confira a fonte de cada coluna antes do melt.']] },
      ),
    ],
    'py-reshape-m3': [
      code(
        'Junte harvests com species e use pd.crosstab de zone (linhas) por category (colunas) com values=kg e aggfunc "mean" (o kg médio por colheita). Combinações sem colheita viram 0; arredonde a 2 casas e mantenha zone como coluna.',
        ['zone', 'Erva', 'Fruto', 'Fungo', 'Resina'],
        py`m = harvests.merge(species, on='species_id')
resultado = pd.crosstab(m['zone'], m['category'], values=m['kg'], aggfunc='mean').fillna(0).round(2).reset_index()`,
        ['py.reshape', 'py.merge', 'py.pivot-table'],
        [
          'Sem values e aggfunc, o crosstab só conta linhas; aqui queremos uma média.',
          'crosstab(linhas, colunas, values=..., aggfunc=...) calcula a função sobre os valores de cada célula.',
          'Combinações sem dados aparecem como NaN: fillna(0) e reset_index fecham a matriz.',
        ],
        'Com values e aggfunc, crosstab funciona como um pivot_table: a célula mostra o kg médio por colheita da categoria na zona. Trocar para "sum" mostraria o peso total, que depende de quantas colheitas houve.',
        { errs: [[py`m = harvests.merge(species, on='species_id')
resultado = pd.crosstab(m['zone'], m['category'], values=m['kg'], aggfunc='sum').fillna(0).round(2).reset_index()`, 'As células somaram o kg em vez de calcular a média por colheita. Use aggfunc="mean".']] },
      ),
    ],
    'py-reshape-m4': [
      code(
        'No reino, junte sales com products (category) e monte uma pivot_table com uma linha por store_id e uma coluna por category, somando quantity (0 onde não houve venda). Depois descubra a categoria líder de cada loja (a de maior quantidade) e devolva store_id e lider.',
        ['store_id', 'lider'],
        py`m = sales.merge(products[['product_id', 'category']], on='product_id')
p = m.pivot_table(index='store_id', columns='category', values='quantity', aggfunc='sum', fill_value=0)
resultado = p.idxmax(axis=1).rename('lider').reset_index()`,
        ['py.reshape', 'py.pivot-table', 'py.merge'],
        [
          'A matriz mostra tudo; a pergunta pede só o nome da coluna vencedora em cada linha.',
          'idxmax devolve o rótulo do maior valor; por padrão olha cada coluna, e axis=1 faz isso por linha.',
          'Aplique idxmax(axis=1) na matriz pronta e use rename e reset_index para virar uma tabela.',
        ],
        'idxmax(axis=1) percorre as colunas de cada linha e devolve o nome da maior, resumindo uma matriz em uma decisão. Com axis=0 (o padrão) ele devolveria a loja líder de cada categoria, que é a pergunta oposta.',
        { ds: K, errs: [[py`m = sales.merge(products[['product_id', 'category']], on='product_id')
p = m.pivot_table(index='store_id', columns='category', values='quantity', aggfunc='sum', fill_value=0)
resultado = p.idxmin(axis=1).rename('lider').reset_index()`, 'idxmin escolheu a categoria com MENOS unidades. A líder é a de maior quantidade (idxmax).']] },
      ),
    ],
    'py-reshape-m5': [
      pick(
        'Num pivot_table de harvests com aggfunc="mean" e margins=True, o que mostra a linha "All" (o total)?',
        [
          'A média de todas as linhas originais, e não a média das médias das linhas da matriz',
          'A soma das médias da coluna',
          'A mediana das médias da coluna',
          'O maior valor de cada coluna',
        ],
        0,
        ['py.pivot-table', 'py.interpretation'],
        [
          'margins aplica a mesma aggfunc, mas sobre os dados originais, não sobre as células da matriz.',
          'Uma média das médias dá o mesmo peso a grupos de tamanhos diferentes.',
          'A margem recalcula a média usando todas as colheitas daquela coluna.',
        ],
        'As margens recalculam a função sobre os dados originais: a média geral pesa cada colheita igualmente, enquanto a média das médias das linhas daria o mesmo peso a zonas com números de colheitas diferentes. Por isso as duas contas raramente coincidem.',
        [[1, 'Somar médias não produz uma medida com sentido; margins reaplica a média.'], [2, 'A margem usa a mesma função da tabela (mean), e não a mediana.']],
      ),
    ],

    // =======================================================================
    // py-final
    // =======================================================================
    'py-final-m1': [
      code(
        'Qual é a taxa de devolução de cada loja? Para cada store_id de sales, devolva taxa_pct: o percentual (0 a 100, 2 casas) das vendas da loja que aparecem em returns.',
        ['store_id', 'taxa_pct'],
        py`sales['devolvida'] = sales['sale_id'].isin(returns['sale_id']) * 100
resultado = sales.groupby('store_id', as_index=False).agg(taxa_pct=('devolvida', 'mean')).round(2)`,
        ['py.business-metric', 'py.groupby', 'py.isin-between'],
        [
          'Para saber se uma venda foi devolvida, basta checar se o sale_id dela existe em returns.',
          'isin devolve verdadeiro ou falso por venda; multiplicado por 100, a média por loja é um percentual.',
          'Marque cada venda, depois agrupe por store_id e tire a média da marca.',
        ],
        'Marcar cada venda como devolvida (100) ou não (0) e tirar a média por loja dá a taxa com o denominador certo (as vendas da loja). Fazer um merge com returns e contar linhas exigiria cuidado com lojas sem devolução, que sumiriam.',
        { ds: K, errs: [[py`sales['devolvida'] = sales['sale_id'].isin(returns['sale_id']) * 100
resultado = sales.groupby('store_id', as_index=False).agg(taxa_pct=('devolvida', 'sum')).round(2)`, 'A soma da coluna 0/100 é 100 vezes o número de devoluções. O percentual é a média da coluna.']] },
      ),
    ],
    'py-final-m2': [
      code(
        'Quais foram os 3 dias mais valiosos da floresta? Some value de harvests por harvest_date e devolva as 3 datas de maior total, com harvest_date e valor (2 casas), do maior para o menor.',
        ['harvest_date', 'valor'],
        py`resultado = harvests.groupby('harvest_date', as_index=False).agg(valor=('value', 'sum')).round(2).nlargest(3, 'valor')`,
        ['py.groupby', 'py.top-n', 'py.sort'],
        [
          'Várias colheitas acontecem no mesmo dia: a unidade de análise é o dia, e não a colheita.',
          'Agrupe por data para ter um total diário e só depois peça os maiores.',
          'nlargest(3, "valor") devolve as três maiores linhas, já em ordem decrescente.',
        ],
        'O dia mais valioso do semestre foi 25/02 (3.309,76), seguido de 28/06 e 01/03. Pegar as 3 maiores colheitas individuais (sem somar por dia) apontaria outras datas e outra conclusão.',
        { ordered: true, errs: [[py`resultado = harvests.nlargest(3, 'value')[['harvest_date', 'value']].rename(columns={'value': 'valor'})`, 'Sem somar por dia, saíram as 3 colheitas individuais mais valiosas, e não os 3 dias com maior total.']] },
      ),
    ],
    'py-final-m3': [
      code(
        'Quais pedidos fugiram do padrão do próprio cliente? Em orders, devolva order_id, client e amount dos pedidos com valor acima de 1,5 vez o valor médio de pedido do cliente (a média de amount do mesmo client).',
        ['order_id', 'client', 'amount'],
        py`media_cliente = orders.groupby('client')['amount'].transform('mean')
resultado = orders.loc[orders['amount'] > 1.5 * media_cliente, ['order_id', 'client', 'amount']]`,
        ['py.groupby', 'py.transform', 'py.outliers'],
        [
          'O que é "fora do padrão" depende de cada cliente, e não de um valor único para todos.',
          'transform("mean") coloca a média do cliente em cada linha de pedido.',
          'Compare amount com 1,5 vezes essa média linha a linha.',
        ],
        'Comparar cada pedido com a média do PRÓPRIO cliente detecta exceções relativas: um pedido de 600 pode ser normal para um cliente grande e atípico para um pequeno. Usar a média geral marcaria só os pedidos dos clientes de ticket alto.',
        { errs: [[py`resultado = orders.loc[orders['amount'] > 1.5 * orders['amount'].mean(), ['order_id', 'client', 'amount']]`, 'A comparação usou a média geral de pedidos. O padrão relevante é o de cada cliente (transform dentro do groupby).']] },
      ),
    ],
    'py-final-m4': [
      code(
        'Quem sumiu? Considere 2026-06-30 como data de referência e devolva customer_id e dias_sem_compra (dias desde a última sale_date) apenas dos clientes que compraram alguma vez e estão há MAIS de 60 dias sem comprar.',
        ['customer_id', 'dias_sem_compra'],
        py`ref = pd.Timestamp('2026-06-30')
ultima = sales.groupby('customer_id', as_index=False).agg(ultima=('sale_date', 'max'))
ultima['dias_sem_compra'] = (ref - ultima['ultima']).dt.days
resultado = ultima.loc[ultima['dias_sem_compra'] > 60, ['customer_id', 'dias_sem_compra']]`,
        ['py.date-math', 'py.groupby', 'py.business-metric'],
        [
          'Cada cliente tem uma única "última compra", e é dela que se mede o tempo parado.',
          'A diferença entre duas datas dá um intervalo; .dt.days extrai o número de dias.',
          'Calcule a última compra por cliente, subtraia da data de referência e filtre acima de 60.',
        ],
        'Recência por cliente é o máximo da data de compra; a diferença para a referência dá o tempo parado. Mudar o limiar (30 em vez de 60) alteraria a lista, por isso o limite faz parte da definição do cliente "sumido".',
        { ds: K, errs: [[py`ref = pd.Timestamp('2026-06-30')
ultima = sales.groupby('customer_id', as_index=False).agg(ultima=('sale_date', 'max'))
ultima['dias_sem_compra'] = (ref - ultima['ultima']).dt.days
resultado = ultima.loc[ultima['dias_sem_compra'] > 30, ['customer_id', 'dias_sem_compra']]`, 'O limite usado foi 30 dias, e o pedido é mais de 60.']] },
      ),
    ],
    'py-final-m5': [
      num(
        'A loja A teve 100 vendas e 5% delas foram devolvidas; a loja B teve 20 vendas e 15% foram devolvidas. Qual é a taxa de devolução das duas lojas juntas, em %? (Se achou a média simples 10, releia: as lojas têm tamanhos diferentes.)',
        [6.67],
        ['py.business-metric', 'py.interpretation'],
        [
          'A taxa conjunta precisa do total de devoluções e do total de vendas das duas lojas.',
          'A loja maior pesa mais: 5% de 100 vendas são mais devoluções do que 15% de 20.',
          'Some as devoluções (5 + 3) e divida pelo total de vendas (120).',
        ],
        'Taxas de grupos de tamanhos diferentes não se promediam: 5 + 3 = 8 devoluções em 120 vendas dão 6,67%. A média simples (10%) superestima porque dá à loja pequena o mesmo peso da grande.',
        [[10, 'A média simples de 5% e 15% dá o mesmo peso às duas lojas. Some devoluções e vendas e divida.']],
      ),
    ],
  },

  missions: {
    // =======================================================================
    // py-reshape: duas missões novas
    // =======================================================================
    'py-reshape': [
      {
        title: 'Matrizes que Comparam',
        briefing: 'Uma matriz bem montada responde perguntas de comparação: o que mudou entre dois períodos, qual coluna lidera cada linha, como a variação evolui mês a mês. Aqui você combina pivot_table com operações sobre a própria matriz (diferenças, idxmax, pct_change) e aprende a achatar colunas em dois níveis.',
        difficulty: 'hard',
        exercises: [
          code(
            'Empilhe harvests_2025 (periodo "2025") e harvests (periodo "2026"), monte uma pivot_table com uma linha por zone e uma coluna por periodo somando value e acrescente dif, o valor de 2026 menos o de 2025. Devolva zone, 2025, 2026 e dif (2 casas).',
            ['zone', '2025', '2026', 'dif'],
            py`todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo='2026')], ignore_index=True)
p = todas.pivot_table(index='zone', columns='periodo', values='value', aggfunc='sum')
p['dif'] = p['2026'] - p['2025']
resultado = p.round(2).reset_index()`,
            ['py.pivot-table', 'py.concat', 'py.reshape'],
            [
              'Os dois períodos vivem em tabelas separadas; a matriz precisa de uma coluna que diga de qual veio cada linha.',
              'Com o período como coluna da matriz, a comparação vira uma subtração entre duas colunas.',
              'Empilhe com concat (marcando o período), faça o pivot_table e crie dif depois.',
            ],
            'Marcar o período antes de empilhar permite que o pivot_table crie uma coluna por período, e a diferença vira uma conta entre colunas. É mais simples do que comparar dois groupby separados.',
            { errs: [[py`todas = pd.concat([harvests_2025.assign(periodo='2025'), harvests.assign(periodo='2026')], ignore_index=True)
p = todas.pivot_table(index='zone', columns='periodo', values='value', aggfunc='sum')
p['dif'] = p['2025'] - p['2026']
resultado = p.round(2).reset_index()`, 'A subtração ficou invertida (2025 menos 2026) e os sinais saíram trocados. A diferença pedida é 2026 menos 2025.']] },
          ),
          code(
            'Junte harvests com species, monte a matriz de valor (soma de value) por zone (linhas) e category (colunas) e devolva, para cada zona, a categoria com maior valor. Colunas zone e lider.',
            ['zone', 'lider'],
            py`m = harvests.merge(species, on='species_id')
p = m.pivot_table(index='zone', columns='category', values='value', aggfunc='sum', fill_value=0)
resultado = p.idxmax(axis=1).rename('lider').reset_index()`,
            ['py.pivot-table', 'py.reshape', 'py.top-n'],
            [
              'A matriz mostra todas as categorias; a pergunta quer só o nome da vencedora de cada linha.',
              'idxmax pode procurar o maior ao longo das colunas de cada linha.',
              'Aplique idxmax com axis=1 na matriz e transforme o resultado em tabela com reset_index.',
            ],
            'Fungo lidera na Clareira Dourada e Resina nas demais zonas. Passar de uma matriz de números para um rótulo por linha é o passo que transforma o gráfico em decisão.',
            { errs: [[py`m = harvests.merge(species, on='species_id')
p = m.pivot_table(index='zone', columns='category', values='value', aggfunc='sum', fill_value=0)
resultado = p.idxmax(axis=0).rename('lider').reset_index()`, 'Com axis=0 o idxmax devolveu a ZONA líder de cada categoria, e não a categoria líder de cada zona. Use axis=1.']] },
          ),
          code(
            'Monte, com um único pivot_table, as somas e as médias de kg e de value por zone (aggfunc=["sum", "mean"], values=["kg", "value"]). As colunas ficam em dois níveis: achate-as juntando os níveis com "_" (ex.: sum_kg). Devolva zone, sum_kg, sum_value, mean_kg e mean_value (2 casas).',
            ['zone', 'sum_kg', 'sum_value', 'mean_kg', 'mean_value'],
            py`p = harvests.pivot_table(index='zone', values=['kg', 'value'], aggfunc=['sum', 'mean'])
p.columns = ['_'.join(c) for c in p.columns]
resultado = p.round(2).reset_index()`,
            ['py.pivot-table', 'py.reshape', 'py.comprehension'],
            [
              'Com várias funções e várias colunas, o resultado tem colunas em dois níveis, cada uma descrita por um par (função, coluna).',
              'Cada coluna do índice de colunas é uma tupla; juntar os dois textos com "_" gera um nome simples.',
              'Atribua p.columns = [...] com uma list comprehension que junta cada tupla.',
            ],
            'Colunas em dois níveis atrapalham a seleção e a exportação; achatá-las com um join das tuplas deixa nomes como sum_kg. É um passo comum antes de salvar ou juntar uma tabela dinâmica.',
            { errs: [[py`p = harvests.pivot_table(index='zone', values=['kg', 'value'], aggfunc=['sum', 'max'])
p.columns = ['_'.join(c) for c in p.columns]
resultado = p.round(2).reset_index()`, 'As médias foram trocadas por máximos. O enunciado pede soma e média (aggfunc=["sum", "mean"]).']] },
          ),
          pick(
            'df.pivot(index="zone", columns="collector_id", values="kg") sobre harvests levanta ValueError ("Index contains duplicate entries"). Por quê, e qual é a saída?',
            [
              'Há várias colheitas para o mesmo par (zona, coletor) e o pivot não sabe qual usar; use pivot_table com aggfunc',
              'A coluna kg tem valores decimais; converta para inteiro',
              'O pivot só funciona com no máximo quatro colunas',
              'Falta ordenar a tabela antes do pivot',
            ],
            0,
            ['py.pivot-table', 'py.reshape', 'py.debug'],
            [
              'O pivot apenas redistribui valores: cada par de linha e coluna precisa ser único.',
              'Pense em quantas colheitas existem para o mesmo coletor na mesma zona.',
              'pivot_table resolve os pares repetidos aplicando uma função de agregação.',
            ],
            'pivot exige que (linha, coluna) identifique uma única linha da tabela; com repetições ele não decide qual valor usar e falha. pivot_table agrega os repetidos, e por isso é a ferramenta usual para dados de transações.',
            [[1, 'O tipo numérico não tem relação com o erro: o problema são os pares repetidos.'], [3, 'Ordenar não elimina pares repetidos, que são a causa do erro.']],
          ),
          code(
            'O código inicial tenta montar a matriz de kg por zone (linhas) e collector_id (colunas) com pivot, que falha por pares repetidos. Corrija usando pivot_table com soma e 0 onde não houve colheita, mantendo zone como coluna.',
            ['zone', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
            py`resultado = harvests.pivot_table(index='zone', columns='collector_id', values='kg', aggfunc='sum', fill_value=0).round(2).reset_index()`,
            ['py.pivot-table', 'py.reshape', 'py.debug'],
            [
              'A mensagem de erro fala em entradas duplicadas no índice: o mesmo par de linha e coluna aparece várias vezes.',
              'Quando há repetição, é preciso dizer como combinar os valores repetidos.',
              'pivot_table recebe aggfunc (aqui "sum") e fill_value=0 para as combinações sem colheita.',
            ],
            'Somando os pesos repetidos de cada par, a matriz fica completa. O coletor 6 não colheu em algumas zonas, e fill_value=0 deixa esses vazios explícitos como zero. Atenção: o coletor 10 não colheu em 2026 e não tem coluna.',
            {
              starter: "resultado = harvests.pivot(index='zone', columns='collector_id', values='kg').reset_index()",
              errs: [[py`resultado = harvests.pivot_table(index='zone', columns='collector_id', values='kg', aggfunc='mean', fill_value=0).round(2).reset_index()`, 'A matriz usou a média no lugar da soma. O enunciado pede o total de kg (aggfunc="sum").']],
            },
          ),
          code(
            'Variação mês a mês por zona: monte a matriz de valor (soma de value) com uma linha por zone e uma coluna por número do mês de harvest_date (1 a 6) e calcule a variação percentual de cada mês para o anterior com pct_change(axis=1). Descarte o mês 1 (sem anterior) e devolva zone e as colunas 2 a 6, em % com 2 casas.',
            ['zone', '2', '3', '4', '5', '6'],
            py`harvests['mes'] = harvests['harvest_date'].dt.month
p = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0)
resultado = (p.pct_change(axis=1).iloc[:, 1:] * 100).round(2).reset_index()`,
            ['py.pivot-table', 'py.reshape', 'py.date-math'],
            [
              'Cada linha da matriz é uma zona, e os meses estão nas colunas: a comparação "com o mês anterior" corre pelas colunas.',
              'pct_change calcula a variação relativa em relação à posição anterior, e o parâmetro axis escolhe a direção.',
              'axis=1 compara colunas vizinhas; a primeira coluna fica nula e pode ser cortada com iloc[:, 1:].',
            ],
            'pct_change(axis=1) compara cada mês com o anterior ao longo das colunas. Com axis=0 (o padrão) ele compararia zona com zona, uma conta sem sentido neste cenário.',
            { errs: [[py`harvests['mes'] = harvests['harvest_date'].dt.month
p = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0)
resultado = (p.pct_change(axis=0).iloc[:, 1:] * 100).round(2).reset_index()`, 'A variação foi calculada entre linhas (zonas vizinhas) e não entre meses vizinhos. Use axis=1.']] },
          ),
        ],
      },
      {
        title: 'Longo ou Largo?',
        briefing: 'Não existe formato melhor: o longo é ideal para filtrar, agrupar e empilhar; o largo, para ler, comparar colunas e fazer contas entre colunas. A habilidade é escolher o formato certo para a pergunta, e saber ir de um ao outro (melt, pivot_table, unstack, explode) sem perder dados.',
        difficulty: 'hard',
        exercises: [
          pick(
            'A tabela orders tem as colunas ordered_on, shipped_on e delivered_on. Você precisa calcular o prazo de despacho (shipped_on - ordered_on) de cada pedido. Qual formato é o mais adequado?',
            [
              'Manter o formato largo e subtrair as colunas diretamente',
              'Aplicar melt e depois pivotar de volta para poder subtrair',
              'Converter as datas para texto antes de subtrair',
              'Criar uma tabela longa e subtrair as linhas vizinhas',
            ],
            0,
            ['py.reshape', 'py.interpretation', 'py.date-math'],
            [
              'Quando a conta é entre colunas da mesma linha, o formato largo já a deixa pronta.',
              'O formato longo é ótimo para filtrar e agrupar por tipo de evento, mas complica contas entre colunas.',
              'Subtrair duas colunas de data dá o intervalo linha a linha.',
            ],
            'Para contas entre colunas, o formato largo é o caminho direto: shipped_on - ordered_on em uma linha de código. Passar ao formato longo e voltar seria trabalho sem ganho.',
            [[1, 'O melt-e-pivot de volta funciona, mas é um desvio sem ganho para uma subtração entre colunas.'], [2, 'Converter datas para texto impede a subtração.']],
          ),
          code(
            'Cada compra a seguir lista os itens separados por ponto e vírgula: compras = pd.DataFrame({"cliente": ["A", "B", "C"], "itens": ["musgo;trufa", "musgo", "sálvia;resina;trufa"]}). Separe os itens (str.split), leve cada item para sua própria linha com explode e conte em quantas compras aparece cada item. Devolva item e compras.',
            ['item', 'compras'],
            py`compras = pd.DataFrame({'cliente': ['A', 'B', 'C'], 'itens': ['musgo;trufa', 'musgo', 'sálvia;resina;trufa']})
compras['item'] = compras['itens'].str.split(';')
longa = compras.explode('item')
resultado = longa.groupby('item', as_index=False).agg(compras=('cliente', 'nunique'))`,
            ['py.reshape', 'py.strings', 'py.groupby'],
            [
              'Uma célula com vários itens junta várias linhas em uma só; para contar itens é preciso desdobrá-las.',
              'str.split(";") transforma o texto em lista, e explode cria uma linha para cada elemento da lista.',
              'Depois do explode, conte quantos clientes diferentes (nunique) aparecem em cada item.',
            ],
            'explode é um tipo de "melt" para células com listas: leva cada item a uma linha, permitindo contar e agrupar. Aqui musgo e trufa aparecem em 2 compras e os demais itens em 1.',
            { errs: [[py`compras = pd.DataFrame({'cliente': ['A', 'B', 'C'], 'itens': ['musgo;trufa', 'musgo', 'sálvia;resina;trufa']})
compras['item'] = compras['itens'].str.split(';')
resultado = compras.groupby('cliente', as_index=False).agg(compras=('item', 'count')).rename(columns={'cliente': 'item'})`, 'Sem o explode, o groupby contou compras por cliente, e não itens. É preciso desdobrar a lista para uma linha por item.']] },
          ),
          code(
            'Some o value de harvests por zone e category (junte com species) em um groupby de dois níveis e use unstack para levar a zona ao cabeçalho das colunas, ficando com uma linha por category e uma coluna por zona (0 onde faltar). Mantenha category como coluna, 2 casas.',
            ['category', 'Bosque Norte', 'Clareira Dourada', 'Pântano Antigo', 'Vale Sombrio'],
            py`m = harvests.merge(species, on='species_id')
t = m.groupby(['category', 'zone'])['value'].sum()
resultado = t.unstack(fill_value=0).round(2).reset_index()`,
            ['py.reshape', 'py.groupby', 'py.pivot-table'],
            [
              'O groupby com duas chaves devolve uma Series com índice em dois níveis, ainda no formato longo.',
              'unstack leva o último nível do índice para as colunas, formando a matriz.',
              'O último nível é a zona; fill_value=0 preenche o que faltar e reset_index recupera category como coluna.',
            ],
            'unstack é o caminho do groupby para a matriz: leva o último nível do índice para as colunas. O resultado é o mesmo de um pivot_table de soma, por um caminho diferente.',
            { errs: [[py`m = harvests.merge(species, on='species_id')
t = m.groupby(['category', 'zone'])['value'].mean()
resultado = t.unstack(fill_value=0).round(2).reset_index()`, 'O groupby usou a média, e a matriz saiu com o valor médio por colheita. O enunciado pede a soma de value.']] },
          ),
          code(
            'Quais combinações de espécie e mês renderam mais kg? Monte a matriz de kg (soma) com uma linha por species_id e uma coluna por número do mês de harvest_date (0 onde não houve colheita), volte ao formato longo com melt (species_id, mes, kg) e devolva as 3 combinações de maior kg, do maior para o menor.',
            ['species_id', 'mes', 'kg'],
            py`harvests['mes'] = harvests['harvest_date'].dt.month
p = harvests.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum', fill_value=0).reset_index()
longa = p.melt(id_vars='species_id', var_name='mes', value_name='kg')
resultado = longa.round(2).nlargest(3, 'kg')`,
            ['py.reshape', 'py.pivot-table', 'py.top-n'],
            [
              'A matriz é boa para ler, mas para ranquear pares (espécie, mês) o formato longo é mais simples.',
              'melt devolve uma linha por célula da matriz; id_vars mantém a espécie.',
              'Depois do melt, nlargest(3, "kg") escolhe as maiores células.',
            ],
            'O ciclo pivot -> melt é útil quando a matriz resolve uma parte do trabalho (zeros preenchidos) e o ranking pede o formato longo. Cada célula vira uma linha, e o topo é só uma ordenação.',
            { ordered: true, errs: [[py`harvests['mes'] = harvests['harvest_date'].dt.month
p = harvests.pivot_table(index='species_id', columns='mes', values='kg', aggfunc='sum', fill_value=0).reset_index()
longa = p.melt(id_vars='species_id', var_name='mes', value_name='kg')
resultado = longa.round(2).nsmallest(3, 'kg')`, 'nsmallest devolveu as combinações com MENOS kg. Para o topo, use nlargest.']] },
          ),
          code(
            'O código inicial leva a matriz de valor (zone x mês) ao formato longo com matriz.melt(), mas as zonas desaparecem e as linhas ficam sem identificação. Corrija e devolva zone, mes e valor (2 casas) das 24 combinações.',
            ['zone', 'mes', 'valor'],
            py`harvests['mes'] = harvests['harvest_date'].dt.month
matriz = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0).reset_index()
resultado = matriz.melt(id_vars='zone', var_name='mes', value_name='valor').round(2)`,
            ['py.reshape', 'py.debug', 'py.pivot-table'],
            [
              'Depois do reset_index, a zona é uma coluna como as outras; o melt não sabe que ela deveria ficar de fora.',
              'Sem id_vars, melt trata todas as colunas como valores a empilhar.',
              'Informe id_vars="zone" e nomeie as colunas novas com var_name e value_name.',
            ],
            'melt sem id_vars empilha tudo, inclusive os nomes das zonas como se fossem valores, e perde a identificação das linhas. id_vars diz o que continua como identificador.',
            {
              starter: "harvests['mes'] = harvests['harvest_date'].dt.month\nmatriz = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0).reset_index()\nresultado = matriz.melt().round(2)",
              errs: [[py`harvests['mes'] = harvests['harvest_date'].dt.month
matriz = harvests.pivot_table(index='zone', columns='mes', values='value', aggfunc='sum', fill_value=0).reset_index()
resultado = matriz.melt(id_vars='zone', value_vars=[1, 2, 3], var_name='mes', value_name='valor').round(2)`, 'value_vars limitou o melt aos meses 1 a 3, e faltam as combinações dos meses 4 a 6. O enunciado quer as 24 combinações.']],
            },
          ),
          pick(
            'Você vai alimentar um gráfico de linhas com uma linha por zona ao longo dos meses, usando uma biblioteca que espera uma coluna para o eixo x, uma para o valor e uma para a cor. Qual formato entregar?',
            [
              'Longo: uma linha por (zona, mês), com colunas zona, mes e valor',
              'Largo: uma linha por zona e uma coluna por mês',
              'Largo, com os meses como índice e as zonas em colunas diferentes ao mesmo tempo',
              'Qualquer formato serve, pois bibliotecas convertem sozinhas',
            ],
            0,
            ['py.reshape', 'py.interpretation'],
            [
              'A biblioteca descreve o gráfico por colunas com papéis: eixo, valor e cor.',
              'A cor precisa vir de uma coluna (zona), e o eixo x de outra (mês).',
              'Esse é o formato em que cada linha é uma observação.',
            ],
            'Bibliotecas de gráficos que mapeiam colunas para papéis (x, y, cor) preferem o formato longo. O formato largo é melhor para leitura humana em tabela, mas exige conversão antes do gráfico.',
            [[1, 'O formato largo não tem uma coluna que carregue a zona para ser usada como cor.'], [3, 'Nem todas as bibliotecas convertem sozinhas, e isso esconde um passo que costuma dar erros silenciosos.']],
          ),
        ],
      },
    ],

    // =======================================================================
    // py-final: duas missões novas
    // =======================================================================
    'py-final': [
      {
        title: 'Do Dado à Decisão',
        briefing: 'Chegou a hora de o dado virar recomendação: quem está atrás do líder e por quanto, em que meses cada zona falhou, qual loja depende de uma categoria só. Cada pergunta pede escolher as tabelas, os grupos e a medida certa, e checar o resultado contra o bom senso antes de mostrá-lo.',
        difficulty: 'hard',
        exercises: [
          code(
            'Monte o ranking de coletores por valor colhido: para cada collector_id de harvests, devolva valor (soma de value) e dist_lider, a distância em valor até o coletor líder (líder tem 0). Arredonde a 2 casas.',
            ['collector_id', 'valor', 'dist_lider'],
            py`t = harvests.groupby('collector_id', as_index=False).agg(valor=('value', 'sum'))
t['dist_lider'] = t['valor'].max() - t['valor']
resultado = t.round(2)`,
            ['py.groupby', 'py.rank', 'py.business-metric'],
            [
              'A distância de cada coletor ao líder usa um número único para todos: o maior total.',
              'Primeiro agregue por coletor; depois compare cada total com o máximo da coluna.',
              'valor.max() menos o valor de cada linha dá a distância; o líder fica com 0.',
            ],
            'Medir cada total contra o líder transforma um ranking em uma meta ("quanto falta para o primeiro"). Comparar com a média mostraria outra coisa: a distância ao centro, e não ao topo.',
            { errs: [[py`t = harvests.groupby('collector_id', as_index=False).agg(valor=('value', 'sum'))
t['dist_lider'] = t['valor'].mean() - t['valor']
resultado = t.round(2)`, 'A distância foi medida para a média dos coletores, e não para o líder. Use o máximo.']] },
          ),
          code(
            'Em que meses cada zona ficou abaixo da própria média mensal? Calcule o valor (soma de value) por zone e mês de harvest_date (texto "AAAA-MM") e devolva zone e mes dos meses em que o valor da zona ficou abaixo da média mensal DA MESMA zona.',
            ['zone', 'mes'],
            py`h = harvests.assign(mes=harvests['harvest_date'].dt.strftime('%Y-%m'))
t = h.groupby(['zone', 'mes'], as_index=False).agg(valor=('value', 'sum'))
t['media_zona'] = t.groupby('zone')['valor'].transform('mean')
resultado = t.loc[t['valor'] < t['media_zona'], ['zone', 'mes']]`,
            ['py.groupby', 'py.transform', 'py.datetime'],
            [
              'São dois níveis de agregação: primeiro o total do mês de cada zona, depois a média desses meses por zona.',
              'A média precisa ser a de cada zona, repetida em cada linha dela.',
              'Use groupby("zone") com transform("mean") sobre a tabela já agregada por mês.',
            ],
            'Agregar em duas etapas (soma mensal, depois média por zona) e comparar linha a linha com transform é o padrão para "abaixo do próprio normal". Comparar com uma média única da floresta penalizaria injustamente as zonas menores.',
            { errs: [[py`h = harvests.assign(mes=harvests['harvest_date'].dt.strftime('%Y-%m'))
t = h.groupby(['zone', 'mes'], as_index=False).agg(valor=('value', 'sum'))
resultado = t.loc[t['valor'] < t['valor'].mean(), ['zone', 'mes']]`, 'A comparação usou a média de todos os meses de todas as zonas. A regra é a média mensal da PRÓPRIA zona.']] },
          ),
          code(
            'Quais coletores têm preço realizado por kg acima do da floresta? Para cada collector_id, calcule preco_kg (soma de value dividida pela soma de kg) e compare com o preço geral (valor total dividido por kg total). Devolva collector_id e preco_kg (2 casas) apenas dos que superam o geral.',
            ['collector_id', 'preco_kg'],
            py`t = harvests.groupby('collector_id').agg(valor=('value', 'sum'), kg=('kg', 'sum'))
t['preco_kg'] = t['valor'] / t['kg']
geral = harvests['value'].sum() / harvests['kg'].sum()
resultado = t.loc[t['preco_kg'] > geral, ['preco_kg']].round(2).reset_index()`,
            ['py.groupby', 'py.business-metric', 'py.mask'],
            [
              'Um preço por kg correto divide a soma do valor pela soma do peso, e não tira a média de preços.',
              'O preço geral usa os totais da tabela inteira, calculados uma vez.',
              'Compare o preço de cada coletor com esse número fixo e filtre os maiores.',
            ],
            'O preço realizado é razão de somas (ponderado pelo peso). Usar a média dos preços dos coletores daria o mesmo peso a quem colheu pouco e a quem colheu muito e mudaria quem fica acima da linha.',
            { errs: [[py`t = harvests.groupby('collector_id').agg(valor=('value', 'sum'), kg=('kg', 'sum'))
t['preco_kg'] = t['valor'] / t['kg']
geral = t['preco_kg'].mean()
resultado = t.loc[t['preco_kg'] > geral, ['preco_kg']].round(2).reset_index()`, 'O preço geral foi calculado como a média dos preços dos coletores, e não como valor total sobre kg total. Os coletores pequenos pesaram demais.']] },
          ),
          code(
            'Dependência de categoria: no reino, calcule para cada store_id a categoria de produto que mais fatura (soma de total) e quanto ela representa (0 a 100, 2 casas) do faturamento da própria loja. Devolva store_id, category e pct.',
            ['store_id', 'category', 'pct'],
            py`m = sales.merge(products[['product_id', 'category']], on='product_id')
t = m.groupby(['store_id', 'category'], as_index=False).agg(fat=('total', 'sum'))
t['pct'] = t['fat'] / t.groupby('store_id')['fat'].transform('sum') * 100
resultado = t.loc[t.groupby('store_id')['pct'].idxmax(), ['store_id', 'category', 'pct']].round(2)`,
            ['py.merge', 'py.share-of-total', 'py.transform'],
            [
              'A participação de cada categoria precisa ter como base o total da PRÓPRIA loja.',
              'transform("sum") por loja repete o total da loja em cada linha de categoria.',
              'Depois de calcular o percentual, escolha por loja a linha de maior percentual com idxmax.',
            ],
            'Duas ideias combinadas: participação dentro do grupo (transform) e campeão do grupo (idxmax). Dividir pelo faturamento da rede inteira daria participações pequenas e sem relação com a dependência de cada loja.',
            { ds: K, errs: [[py`m = sales.merge(products[['product_id', 'category']], on='product_id')
t = m.groupby(['store_id', 'category'], as_index=False).agg(fat=('total', 'sum'))
t['pct'] = t['fat'] / t['fat'].sum() * 100
resultado = t.loc[t.groupby('store_id')['pct'].idxmax(), ['store_id', 'category', 'pct']].round(2)`, 'O percentual usou o faturamento de TODAS as lojas como base. A dependência é medida sobre o faturamento da própria loja.']] },
          ),
          code(
            'Quanto do dinheiro de cada cliente foi perdido em pedidos cancelados? Para cada client de orders, devolva pct_perdido: o percentual (0 a 100, 2 casas) do valor (soma de amount) do cliente que está em pedidos com status "cancelado". Clientes sem cancelamento aparecem com 0.',
            ['client', 'pct_perdido'],
            py`orders['cancelado_valor'] = orders['amount'].where(orders['status'] == 'cancelado', 0)
g = orders.groupby('client').agg(c=('cancelado_valor', 'sum'), t=('amount', 'sum'))
resultado = (g['c'] / g['t'] * 100).round(2).rename('pct_perdido').reset_index()`,
            ['py.business-metric', 'py.groupby', 'py.share-of-total'],
            [
              'Cuidado: a pergunta é sobre VALOR, e não sobre a quantidade de pedidos cancelados.',
              'where mantém o valor dos pedidos cancelados e coloca 0 nos demais, preparando a soma.',
              'Divida a soma do valor cancelado do cliente pela soma de todos os valores dele.',
            ],
            'Medir em dinheiro e não em número de pedidos muda a resposta: um cancelamento grande pesa mais que vários pequenos. A coluna auxiliar (valor ou 0) é um truque comum para somar só o que interessa.',
            { errs: [[py`orders['cancelado'] = (orders['status'] == 'cancelado') * 100
resultado = orders.groupby('client', as_index=False).agg(pct_perdido=('cancelado', 'mean')).round(2)`, 'Este percentual é sobre a QUANTIDADE de pedidos cancelados. O enunciado pede o percentual do valor (amount).']] },
          ),
          pick(
            'O painel mostra "ticket médio por cliente" subindo 12% de um mês para o outro, mas o faturamento total caiu 8%. Qual é a hipótese mais plausível a investigar primeiro?',
            [
              'Mudou a composição: menos clientes compraram, e os que ficaram têm tickets maiores (ou o denominador encolheu)',
              'O pandas arredondou os valores de forma diferente',
              'O faturamento e o ticket são sempre inversamente proporcionais',
              'A coluna de datas foi lida como texto',
            ],
            0,
            ['py.business-metric', 'py.interpretation'],
            [
              'O ticket é uma razão: pode subir quando o numerador cai menos que o denominador.',
              'Pergunte quantos clientes (ou vendas) entraram em cada mês.',
              'Compare as contagens dos dois meses antes de mexer no código.',
            ],
            'Razão sobe se o numerador cai menos do que o denominador: com menos clientes ativos, o ticket por cliente pode subir mesmo com faturamento menor. Contar clientes e vendas dos dois meses localiza a causa antes de qualquer correção de código.',
            [[1, 'Arredondamento muda no máximo centavos, e não 12%.'], [2, 'Não há relação fixa entre as duas medidas; depende do que acontece com a quantidade.']],
          ),
        ],
      },
      {
        title: 'A Auditoria Final',
        briefing: 'Antes de mandar um relatório, um bom analista o audita: os totais batem entre visões diferentes? as datas fazem sentido? os arredondamentos enganam? Esta missão treina conferências independentes, a desconfiança saudável de um número perfeito e a escolha da junção certa para cada pergunta.',
        difficulty: 'hard',
        exercises: [
          code(
            'Concilie o faturamento do reino por três caminhos: "sales" (soma de total em sales), "por loja" (soma depois de juntar sales com stores por store_id) e "por categoria" (soma depois de juntar sales com products por product_id). Devolva visao e total (2 casas), uma linha por visão. Se tudo estiver certo, os três totais são iguais.',
            ['visao', 'total'],
            py`a = sales['total'].sum()
b = sales.merge(stores[['store_id', 'region']], on='store_id')['total'].sum()
c = sales.merge(products[['product_id', 'category']], on='product_id')['total'].sum()
resultado = pd.DataFrame({'visao': ['sales', 'por loja', 'por categoria'], 'total': [round(a, 2), round(b, 2), round(c, 2)]})`,
            ['py.validation', 'py.merge-validate', 'py.pipeline'],
            [
              'A conferência é feita comparando o mesmo total obtido por caminhos diferentes.',
              'Se um dos caminhos tiver um merge que multiplica linhas, o total dele não bate com os outros.',
              'Calcule a soma de total na tabela original e depois de cada merge, trazendo só a coluna de chave e a de agrupamento.',
            ],
            'Os três totais são 36.151,70. Se algum divergisse, o merge daquele caminho estaria duplicando ou perdendo vendas. Esta conciliação cruzada é uma defesa barata contra erros silenciosos.',
            { ds: K, errs: [[py`a = sales['total'].sum()
b = sales.merge(sellers[['store_id', 'name']], on='store_id')['total'].sum()
c = sales.merge(products[['product_id', 'category']], on='product_id')['total'].sum()
resultado = pd.DataFrame({'visao': ['sales', 'por loja', 'por categoria'], 'total': [round(a, 2), round(b, 2), round(c, 2)]})`, 'O caminho "por loja" foi feito com a tabela de vendedores pela chave store_id, em que cada loja tem 2 vendedores, e o total dobrou. A conciliação serviu para mostrar o erro.']] },
          ),
          code(
            'Audite as datas das devoluções do reino. Junte returns com sales e devolva uma linha com futuras (devoluções com returned_on depois da data de corte 2026-06-30) e antes_da_venda (devoluções com returned_on anterior à sale_date da venda).',
            ['futuras', 'antes_da_venda'],
            py`m = returns.merge(sales[['sale_id', 'sale_date']], on='sale_id')
corte = pd.Timestamp('2026-06-30')
resultado = pd.DataFrame({
    'futuras': [int((m['returned_on'] > corte).sum())],
    'antes_da_venda': [int((m['returned_on'] < m['sale_date']).sum())],
})`,
            ['py.validation', 'py.merge', 'py.date-math'],
            [
              'A data da venda vive em sales e a data da devolução em returns: só depois do merge dá para compará-las.',
              'Uma data "futura" é relativa a um corte: compare returned_on com um Timestamp fixo.',
              'Conte, em duas contas separadas, as linhas em que a devolução passa do corte e as em que ela vem antes da venda.',
            ],
            'Uma devolução datada depois do corte (a da venda 117, em 09/07) é um erro de registro ou um dado de fora do período, e inclui no relatório algo que ainda não aconteceu. Nenhuma devolução precede a venda. Regras entre colunas de tabelas diferentes só são testáveis depois do merge.',
            { ds: K, errs: [[py`m = returns.merge(sales[['sale_id', 'sale_date']], on='sale_id')
corte = pd.Timestamp('2026-06-25')
resultado = pd.DataFrame({
    'futuras': [int((m['returned_on'] > corte).sum())],
    'antes_da_venda': [int((m['returned_on'] < m['sale_date']).sum())],
})`, 'O corte usado foi 25/06, e a devolução de 26/06 entrou na contagem. A data de corte do enunciado é 2026-06-30.']] },
          ),
          code(
            'Em sales, o total deveria ser quantity x unit_price. O código inicial usa == e acusa muitas vendas inconsistentes por causa de arredondamentos. Corrija comparando com tolerância de 0,01 (np.isclose) e devolva uma linha com inconsistentes (quantas vendas realmente divergem) e total (número de vendas).',
            ['inconsistentes', 'total'],
            py`confere = np.isclose(sales['quantity'] * sales['unit_price'], sales['total'], atol=0.01)
resultado = pd.DataFrame({'inconsistentes': [int((~confere).sum())], 'total': [len(sales)]})`,
            ['py.validation', 'py.vectorize', 'py.debug'],
            [
              'Números decimais calculados e números decimais guardados raramente são exatamente iguais.',
              'Uma comparação com tolerância aceita diferenças de centavos.',
              'np.isclose(a, b, atol=0.01) devolve um booleano por linha; conte as que NÃO passam.',
            ],
            'A comparação exata acusa inconsistências que são apenas ruído de arredondamento. Com tolerância de um centavo, nenhuma das 120 vendas diverge, e a conferência fica confiável.',
            {
              starter: "confere = sales['quantity'] * sales['unit_price'] == sales['total']\nresultado = pd.DataFrame({'inconsistentes': [int((~confere).sum())], 'total': [len(sales)]})",
              ds: K,
              errs: [[py`confere = np.isclose(sales['quantity'] * sales['unit_price'], sales['total'], atol=0.01)
resultado = pd.DataFrame({'inconsistentes': [int(confere.sum())], 'total': [len(sales)]})`, 'A contagem ficou invertida: somou as vendas que CONFEREM, e não as que divergem. Use ~confere.']],
            },
          ),
          pick(
            'Você precisa do total de reembolso por loja e a diretoria quer ver TODAS as lojas, inclusive as que nunca tiveram devolução (com 0). Qual abordagem usar?',
            [
              'Partir de stores com merge left e preencher os nulos com 0 depois de somar',
              'Partir de returns com merge interno com sales e stores',
              'Fazer um merge interno entre sales e returns e agrupar por loja',
              'Agrupar returns por sale_id e ignorar as lojas',
            ],
            0,
            ['py.merge', 'py.anti-join', 'py.interpretation'],
            [
              'A tabela que lista todas as lojas é a que deve mandar no merge.',
              'Um merge interno só mantém as lojas que têm devolução, justamente o que não queremos.',
              'Com o merge left a partir das lojas, as sem devolução ficam com valor nulo, que vira 0.',
            ],
            'Para listar todas as entidades de um cadastro, o cadastro precisa ser o lado esquerdo do merge left. Começar pelas devoluções (ou usar merge interno) tira as lojas sem devolução do relatório, que é exatamente o contrário do pedido.',
            [[1, 'Começar por returns só vê lojas que tiveram devolução.'], [2, 'O merge interno entre sales e returns exclui as vendas (e lojas) sem devolução.']],
          ),
          code(
            'Quais devoluções foram PARCIAIS? Junte returns com sales e devolva sale_id e pct_reembolso (refund / total x 100, 2 casas) das devoluções cujo reembolso é menor que o valor total da venda.',
            ['sale_id', 'pct_reembolso'],
            py`m = returns.merge(sales[['sale_id', 'total']], on='sale_id')
m['pct_reembolso'] = (m['refund'] / m['total'] * 100).round(2)
resultado = m.loc[m['refund'] < m['total'], ['sale_id', 'pct_reembolso']]`,
            ['py.merge', 'py.share-of-total', 'py.mask'],
            [
              'O reembolso está na tabela de devoluções, e o total da venda está na de vendas.',
              'Uma devolução parcial devolve menos do que a venda inteira custou.',
              'Compare refund com total linha a linha depois do merge e filtre os menores.',
            ],
            'Comparar o reembolso com o valor da própria venda separa a devolução total da parcial: 8 reembolsaram 100% e 3 apenas 50%. Usar <= incluiria as devoluções totais e não responderia à pergunta.',
            { ds: K, errs: [[py`m = returns.merge(sales[['sale_id', 'total']], on='sale_id')
m['pct_reembolso'] = (m['refund'] / m['total'] * 100).round(2)
resultado = m.loc[m['refund'] <= m['total'], ['sale_id', 'pct_reembolso']]`, 'Com <= entraram também as devoluções de 100% do valor. As parciais são as de reembolso estritamente menor que o total.']] },
          ),
          num(
            'Um relatório afirma que a "taxa de cancelamento" de orders é 7,5%, mas a tabela tem 4 pedidos cancelados em 60. Qual é a taxa correta, em %, com 2 casas?',
            [6.67],
            ['py.validation', 'py.business-metric', 'py.interpretation'],
            [
              'Uma taxa é uma contagem dividida por um total de referência; confira os dois números.',
              'O total de referência da taxa de cancelamento é o conjunto de todos os pedidos.',
              'Divida 4 por 60 e multiplique por 100.',
            ],
            'A conta é 4 / 60 x 100 = 6,67%. O 7,5% sairia de dividir por 53 (por exemplo, os pedidos sem os cancelados e os pendentes), um denominador que muda o significado da taxa. Conferir o denominador é a primeira auditoria de qualquer percentual.',
            [[7.5, 'O 7,5% do relatório não corresponde a 4 em 60. Refaça a divisão pelo total de pedidos.']],
          ),
        ],
      },
    ],
  },
}

export default extra
