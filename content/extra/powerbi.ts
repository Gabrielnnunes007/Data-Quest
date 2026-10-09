import type { ContentExtra } from './apply.ts'

// Tabelas de apoio (copiadas das do estágio para que cada exercício seja autossuficiente).
const salesSample = {
  caption: 'fVendas',
  columns: ['Pedido', 'Cliente', 'Produto', 'Qtd', 'PrecoUnit'],
  rows: [
    [1, 'Ana', 'A', 2, 50],
    [2, 'Bruno', 'B', 1, 120],
    [3, 'Ana', 'C', 3, 20],
    [4, 'Carla', 'A', 1, 50],
    [5, 'Bruno', 'A', 4, 50],
    [6, 'Davi', 'B', 2, 120],
  ],
}

const regionSales = {
  caption: 'fVendas por dLoja[Regiao] e dProduto[Categoria]',
  columns: ['Regiao', 'Categoria', 'Valor'],
  rows: [
    ['Norte', 'Bebidas', 300],
    ['Norte', 'Snacks', 200],
    ['Sul', 'Bebidas', 500],
    ['Sul', 'Snacks', 100],
    ['Leste', 'Bebidas', 250],
    ['Leste', 'Snacks', 150],
  ],
}

const citySales = {
  caption: 'Vendas por cidade (dLoja tem uma linha por cidade)',
  columns: ['Regiao', 'Cidade', 'Vendas'],
  rows: [['Norte', 'Manaus', 120], ['Norte', 'Belém', 180], ['Sul', 'Porto Alegre', 350], ['Sul', 'Curitiba', 250]],
}

const monthly = {
  caption: '[Vendas] por mês',
  columns: ['Mês', '2024', '2025'],
  rows: [['Jan', 100, 110], ['Fev', 120, 150], ['Mar', 150, 135], ['Abr', 130, 160]],
}

const cafeSales = {
  caption: 'fVendas (ligada a dCalendario por Data)',
  columns: ['Pedido', 'Data', 'Cliente', 'Categoria', 'Valor'],
  rows: [
    [1, '2025-01-10', 'Ana', 'Café', 30],
    [2, '2025-01-12', 'Beto', 'Doces', 20],
    [3, '2025-01-15', 'Ana', 'Doces', 15],
    [4, '2025-02-02', 'Caio', 'Café', 45],
    [5, '2025-02-08', 'Beto', 'Café', 25],
    [6, '2025-02-20', 'Duda', 'Salgados', 40],
    [7, '2025-02-25', 'Ana', 'Salgados', 35],
    [8, '2025-03-03', 'Caio', 'Doces', 10],
  ],
}

const growthByCategory = {
  caption: '[Vendas] e [Vendas LY] por Categoria, ano 2025',
  columns: ['Categoria', 'Vendas LY (2024)', 'Vendas (2025)'],
  rows: [['Café', 1000, 1200], ['Doces', 800, 760], ['Salgados', 500, 640]],
}

const starSample = {
  text: 'dCliente: C1 = Recife, C2 = Natal, C3 = Recife.\ndProduto tem 6 linhas (P1 a P6).\nRelacionamentos: dCliente → fVendas e dProduto → fVendas, ambos 1:*.',
  table: {
    caption: 'fVendas',
    columns: ['Pedido', 'ID_Cliente', 'ID_Produto'],
    rows: [[1, 'C1', 'P1'], [2, 'C2', 'P2'], [3, 'C3', 'P1'], [4, 'C3', 'P3'], [5, 'C2', 'P4'], [6, 'C1', 'P3']],
  },
}

const rlsSales = {
  caption: 'fVendas',
  columns: ['ID_Loja', 'Valor'],
  rows: [['L1', 200], ['L2', 300], ['L3', 150], ['L1', 100], ['L2', 50], ['L3', 70]],
}

export const extra: ContentExtra = {
  exercises: {
    // -----------------------------------------------------------------------
    // 1. Modelagem
    // -----------------------------------------------------------------------
    'pbi-model-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual frase descreve o GRÃO da tabela fato abaixo?',
        context: { text: 'Itens_Venda: ID_Pedido, NumLinha, Data, ID_Produto, ID_Loja, Quantidade, Valor.\nUm pedido com 3 produtos diferentes gera 3 linhas.' },
        options: [
          'Uma linha por pedido',
          'Uma linha por produto cadastrado',
          'Uma linha por item (produto) de cada pedido',
          'Uma linha por loja e por dia',
        ],
        correct: 2,
        explanation: 'O grão é o nível de detalhe de cada linha. Como cada produto de um pedido vira uma linha, o grão é "item de pedido". Definir o grão é o primeiro passo para saber o que pode ser somado e com quais dimensões a fato se liga.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Uma planilha plana será separada em fVendas, dProduto, dLoja e dCalendario. fVendas fica só com as chaves (incluindo Data e ID_Pedido) e os valores numéricos; os atributos descritivos vão para as dimensões. Quantas colunas fVendas terá?',
        context: { text: 'Colunas da planilha: Data, ID_Pedido, ID_Produto, NomeProduto, Categoria, ID_Loja, Cidade, Quantidade, Valor.' },
        answers: [6],
        explanation: 'Ficam na fato: Data, ID_Pedido, ID_Produto, ID_Loja (chaves) e Quantidade, Valor (métricas) = 6. NomeProduto e Categoria vão para dProduto; Cidade vai para dLoja.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'A rede tem um preço de tabela por produto, mas cada venda pode sair com desconto, e o preço de tabela muda algumas vezes por ano. Onde guardar cada informação?',
        options: [
          'Os dois preços em dProduto, porque preço é atributo de produto',
          'Os dois preços em fVendas, e nenhum em dProduto',
          'O preço praticado em fVendas (é um fato de cada venda) e o preço de tabela atual em dProduto (é um atributo do produto)',
          'O preço praticado em dProduto e o preço de tabela em fVendas',
        ],
        correct: 2,
        explanation: 'O preço efetivamente cobrado varia a cada venda: é uma medida do evento e mora na fato. O preço de tabela descreve o produto e fica na dimensão. Se o preço de tabela antigo for necessário para análise histórica, ele também precisa ser gravado na fato no momento da venda.',
      },
    ],
    'pbi-model-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Os dois relacionamentos têm direção de filtro única (dimensão → fato). Um segmentador dCliente[Cidade] = "Recife" está na página. Qual valor um cartão com COUNTROWS(dProduto) mostra?',
        context: starSample,
        answers: [6],
        explanation: 'O filtro desce de dCliente para fVendas, mas não sobe de fVendas para dProduto com direção única. dProduto continua com as 6 linhas.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'dProduto (ID_Produto, Nome, Categoria) e dProdutoDetalhe (ID_Produto, Peso, Fornecedor) têm, cada uma, exatamente uma linha por produto. Qual é a cardinalidade entre elas e a recomendação usual?',
        options: [
          'Um-para-muitos; manter as duas tabelas',
          'Um-para-um; o ideal é mesclar as colunas numa única dProduto no Power Query',
          'Muitos-para-muitos; criar uma tabela ponte',
          'Não é possível relacioná-las',
        ],
        correct: 1,
        explanation: 'Chave única dos dois lados gera 1:1. Duas tabelas que descrevem a mesma entidade só complicam o modelo: junte os atributos numa dimensão só.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Agora o relacionamento dProduto ↔ fVendas foi mudado para direção "Ambas" (dCliente → fVendas continua única). Com o mesmo segmentador dCliente[Cidade] = "Recife", qual valor o cartão COUNTROWS(dProduto) mostra?',
        context: starSample,
        answers: [2],
        explanation: 'Os clientes de Recife (C1 e C3) filtram fVendas para os pedidos 1, 3, 4 e 6. Com direção Ambas, o filtro sobe para dProduto: P1 e P3, ou seja, 2 produtos.',
      },
    ],
    'pbi-model-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Um segmentador de dProduto[Categoria] mostra um item "(Em branco)", embora nenhuma linha de dProduto tenha Categoria vazia. Qual é a causa mais provável?',
        options: [
          'O segmentador está com a opção "Selecionar tudo" ativada',
          'fVendas tem valores de ID_Produto que não existem em dProduto; o Power BI cria uma linha em branco para agrupá-los',
          'A coluna Categoria está com tipo Texto',
          'O relacionamento está com direção única',
        ],
        correct: 1,
        explanation: 'Quando a fato tem chaves sem par na dimensão (falta de integridade referencial), o motor adiciona uma linha em branco na dimensão para não perder essas vendas. A correção é cadastrar os produtos que faltam ou tratar as chaves na origem.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Quantas linhas de fVendas vão aparecer no item "(Em branco)" de um visual por dProduto[Nome]?',
        context: {
          text: 'dProduto tem uma linha para cada um destes IDs: 10, 11, 12, 13.',
          table: {
            caption: 'fVendas',
            columns: ['Pedido', 'ID_Produto', 'Valor'],
            rows: [[1, 10, 50], [2, 11, 30], [3, 14, 80], [4, 12, 20], [5, 14, 60], [6, 99, 10], [7, 10, 40]],
          },
        },
        answers: [3],
        explanation: 'Os IDs 14 (duas vezes) e 99 (uma vez) não existem em dProduto: 3 linhas caem no "(Em branco)".',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Alguém mesclou fMetas dentro de fVendas, repetindo a meta mensal da categoria em cada venda (coluna fVendas[Meta]). Em janeiro, Bebidas tem meta 1.000 e 4 vendas. Qual valor SUM(fVendas[Meta]) mostra para Bebidas em janeiro?',
        answers: [4000],
        explanation: 'A meta foi copiada nas 4 linhas: 4 × 1.000 = 4.000. Repetir um valor de grão maior no grão menor multiplica o número. Por isso fatos com grãos diferentes ficam em tabelas separadas, ligadas por dimensões compartilhadas.',
      },
    ],

    // -----------------------------------------------------------------------
    // 2. Power Query
    // -----------------------------------------------------------------------
    'pbi-power-query-m1': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Quantas linhas sobram depois da etapa abaixo?',
        context: {
          table: {
            caption: 'Fonte',
            columns: ['Pedido', 'Status', 'Valor'],
            rows: [[1, 'Pago', 150], [2, 'Pendente', 300], [3, 'Pago', 90], [4, 'Pago', 320], [5, 'Cancelado', 50], [6, 'Pendente', 80]],
          },
          code: { language: 'text', source: 'Filtrado = Table.SelectRows(Fonte, each [Status] = "Pendente" or [Valor] >= 150)' },
        },
        answers: [4],
        explanation: 'Com "or", basta uma condição ser verdadeira: pedido 1 (150), 2 (Pendente), 4 (320) e 6 (Pendente). Os pedidos 3 e 5 não atendem nenhuma.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'A coluna CEP chega como "01310-100", "04538-133"... Qual tipo de dados ela deve ter no Power Query?',
        options: [
          'Número Inteiro, para ocupar menos memória',
          'Número Decimal',
          'Texto, porque é um código: não se soma e os zeros à esquerda precisam ser preservados',
          'Data',
        ],
        correct: 2,
        explanation: 'Códigos (CEP, CPF, telefone) são identificadores, não quantidades. Convertê-los para número apaga zeros à esquerda e convida alguém a somá-los.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Quantas linhas sobram depois da etapa abaixo? Atenção: na linha 3, o valor é "Recife " (com um espaço no final).',
        context: {
          table: {
            caption: 'Fonte',
            columns: ['Linha', 'Cidade'],
            rows: [[1, 'Recife'], [2, 'recife'], [3, 'Recife '], [4, 'RECIFE'], [5, 'Recife'], [6, 'Olinda']],
          },
          code: { language: 'text', source: 'Filtrado = Table.SelectRows(Fonte, each [Cidade] = "Recife")' },
        },
        answers: [2],
        explanation: 'A comparação de texto em M diferencia maiúsculas e minúsculas e considera espaços. Só as linhas 1 e 5 são exatamente "Recife". Antes de filtrar, padronize com Aparar (Text.Trim) e Colocar Cada Palavra em Maiúscula (Text.Proper).',
      },
    ],
    'pbi-power-query-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Vendas_2024 (Data, Loja, Valor) tem 120 linhas. Vendas_2025 (Data, Loja, Valor, Canal) tem 95 linhas. Você acrescenta as duas consultas. Quantas linhas do resultado terão Canal = null?',
        answers: [120],
        explanation: 'Acrescentar empilha pelas colunas de mesmo nome. A coluna Canal só existe em 2025, então as 120 linhas de 2024 recebem null nela. O resultado tem 215 linhas.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'A auditoria quer a lista dos pedidos cujo ID_Cliente NÃO existe no cadastro de Clientes. Qual tipo de junção usar ao mesclar Pedidos (primeira tabela) com Clientes?',
        options: [
          'Externa Esquerda',
          'Interna',
          'Anti Esquerda (somente linhas da primeira tabela)',
          'Externa Completa',
        ],
        correct: 2,
        explanation: 'A junção Anti Esquerda devolve só as linhas da primeira tabela que não têm correspondência na segunda: exatamente os pedidos órfãos.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Você mescla Pedidos com Clientes por ID_Cliente usando Junção Interna e expande a coluna Nome. Quantas linhas tem o resultado?',
        context: {
          table: {
            caption: 'Pedidos',
            columns: ['Pedido', 'ID_Cliente', 'Valor'],
            rows: [[1, 'C1', 80], [2, 'C2', 45], [3, 'C3', 120], [4, 'C2', 60], [5, 'C5', 30]],
          },
          text: 'Clientes (ID_Cliente, Nome): C1 Ana, C2 Bruno, C2 Bruno S., C3 Carla, C4 Davi. O C2 está cadastrado duas vezes.',
        },
        answers: [6],
        explanation: 'Cada pedido de C2 encontra 2 clientes e vira 2 linhas: pedido 1 (1) + pedido 2 (2) + pedido 3 (1) + pedido 4 (2) = 6; o pedido 5 (C5) sai. Chave duplicada na tabela de pesquisa multiplica linhas e infla somas: remova duplicatas antes de mesclar.',
      },
    ],
    'pbi-power-query-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Todo mês o financeiro acrescenta uma coluna nova (Abr, Mai...) na planilha de metas. Qual forma de unpivot continua funcionando sem editar a consulta?',
        options: [
          'Selecionar Jan, Fev e Mar e usar "Transformar Colunas Selecionadas em Linhas"',
          'Selecionar Loja e usar "Transformar Outras Colunas em Linhas"',
          'Transpor a tabela',
          'Excluir as colunas novas a cada mês',
        ],
        correct: 1,
        explanation: '"Outras colunas" grava no código só as colunas que ficam fixas (Loja); qualquer mês novo entra automaticamente. Selecionar os meses grava os nomes Jan, Fev, Mar e ignora os que chegarem depois.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Você seleciona Loja, usa "Transformar Outras Colunas em Linhas" e depois Agrupar por Loja com a Média de Valor. Qual é a média da loja Vale? (2 casas, se necessário)',
        context: {
          table: {
            caption: 'Metas (null = célula vazia)',
            columns: ['Loja', 'Abr', 'Mai', 'Jun'],
            rows: [['Centro', 200, 210, null], ['Porto', 150, 160, 170], ['Vale', null, 90, 95]],
          },
        },
        answers: [92.5],
        explanation: 'O unpivot descarta o null de Vale/Abr, então Vale fica com 2 linhas: (90 + 95) / 2 = 92,5. Se a célula vazia virasse 0, a média cairia para 61,67.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Uma consulta lê do SQL Server. Qual ordem de etapas aproveita melhor o query folding?',
        options: [
          'Fonte → Filtrar Ano → Remover Colunas → Agrupar por Loja → Adicionar Índice',
          'Fonte → Adicionar Índice → Filtrar Ano → Remover Colunas → Agrupar por Loja',
          'Fonte → Remover Colunas → Adicionar Índice → Agrupar por Loja → Filtrar Ano',
          'Fonte → Agrupar por Loja → Adicionar Índice → Filtrar Ano → Remover Colunas',
        ],
        correct: 0,
        explanation: 'Filtro, seleção de colunas e agrupamento dobram para SQL. O índice quebra o folding, então tudo o que vem depois dele roda localmente. Deixá-lo por último faz o servidor filtrar e agregar antes de enviar os dados.',
      },
    ],

    // -----------------------------------------------------------------------
    // 3. DAX básico
    // -----------------------------------------------------------------------
    'pbi-dax-basics-m1': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Você cria a coluna calculada Faixa e a coloca no eixo de um gráfico com a medida [Faturamento]. Qual valor aparece na barra "Pequeno"?',
        context: {
          table: salesSample,
          code: { language: 'dax', source: 'Faixa = IF ( fVendas[Qtd] * fVendas[PrecoUnit] >= 100, "Grande", "Pequeno" )\nFaturamento = SUMX ( fVendas, fVendas[Qtd] * fVendas[PrecoUnit] )' },
        },
        answers: [110],
        explanation: 'Linha a linha, os totais são 100, 120, 60, 50, 200 e 240. Só 60 e 50 ficam abaixo de 100: 110. A coluna serve para agrupar; a medida soma dentro de cada grupo.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Você cria a COLUNA CALCULADA QtdTotal = SUM ( fVendas[Qtd] ) na tabela acima. O que aparece em cada linha?',
        context: { table: salesSample },
        options: [
          'A quantidade da própria linha (2, 1, 3...)',
          '13 em todas as linhas',
          'Um erro de referência circular',
          'Em branco, porque SUM não funciona em colunas',
        ],
        correct: 1,
        explanation: 'Uma coluna calculada tem contexto de linha, mas contexto de linha não filtra. SUM agrega a coluna inteira (sem filtros, na atualização), então toda linha recebe 13.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Qual valor um cartão sem filtros mostra para [Preco Medio Ponderado]? (2 casas) Compare com AVERAGE(fVendas[PrecoUnit]) = 68,33.',
        context: {
          table: salesSample,
          code: { language: 'dax', source: 'Faturamento = SUMX ( fVendas, fVendas[Qtd] * fVendas[PrecoUnit] )\nPreco Medio Ponderado = DIVIDE ( [Faturamento], SUM ( fVendas[Qtd] ) )' },
        },
        answers: [59.23],
        explanation: '770 / 13 = 59,23. AVERAGE dá o mesmo peso a cada pedido; a média ponderada pesa pela quantidade vendida, e os produtos baratos venderam mais unidades.',
      },
    ],
    'pbi-dax-basics-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual valor um cartão sem filtros mostra para [Pedidos por Cliente]? (2 casas, se necessário)',
        context: {
          table: salesSample,
          code: { language: 'dax', source: 'Pedidos por Cliente = DIVIDE ( COUNTROWS ( fVendas ), DISTINCTCOUNT ( fVendas[Cliente] ) )' },
        },
        answers: [1.5],
        explanation: '6 pedidos para 4 clientes distintos (Ana, Bruno, Carla, Davi): 6 / 4 = 1,5.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Num visual filtrado para Produto = "A", qual valor a medida Qtd Media = AVERAGE(fVendas[Qtd]) mostra? (2 casas)',
        context: { table: salesSample },
        answers: [2.33],
        explanation: 'Pedidos do produto A: quantidades 2, 1 e 4. (2 + 1 + 4) / 3 = 2,33.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Numa tabela com Produto nas linhas, qual valor [Fat por Cliente] mostra na linha TOTAL? (2 casas, se necessário)',
        context: {
          table: salesSample,
          code: { language: 'dax', source: 'Faturamento = SUMX ( fVendas, fVendas[Qtd] * fVendas[PrecoUnit] )\nFat por Cliente = DIVIDE ( [Faturamento], DISTINCTCOUNT ( fVendas[Cliente] ) )' },
        },
        answers: [192.5],
        explanation: 'O total recalcula a medida sem o filtro de Produto: 770 / 4 clientes distintos = 192,5. Ele não é a soma nem a média das linhas (A 116,67, B 180, C 60).',
      },
    ],
    'pbi-dax-basics-m3': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Um aprendiz escreveu a medida abaixo. Qual valor ela mostra num cartão sem filtros?',
        context: {
          table: salesSample,
          code: { language: 'dax', source: 'Faturamento Errado = SUM ( fVendas[Qtd] ) * SUM ( fVendas[PrecoUnit] )' },
        },
        answers: [5330],
        explanation: 'SUM(Qtd) = 13 e SUM(PrecoUnit) = 410: 13 × 410 = 5.330, muito longe dos 770 reais. Somar preços unitários não tem significado; a multiplicação precisa acontecer linha a linha (SUMX).',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'fVendas tem ID_Produto e Qtd; o preço está em dProduto[Preco] (dProduto → fVendas, 1:*). Qual coluna calculada em fVendas traz o valor de cada linha?',
        options: [
          'Valor = fVendas[Qtd] * dProduto[Preco]',
          'Valor = fVendas[Qtd] * RELATED ( dProduto[Preco] )',
          'Valor = fVendas[Qtd] * RELATEDTABLE ( dProduto )',
          'Valor = fVendas[Qtd] * SUM ( dProduto[Preco] )',
        ],
        correct: 1,
        explanation: 'No contexto de linha de fVendas, RELATED segue o relacionamento até o lado "um" e busca o preço do produto daquela linha. Referenciar dProduto[Preco] direto é ambíguo, e SUM somaria todos os preços.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Num visual filtrado para Cliente = "Ana", qual é o resultado de [Faturamento Rapido] − [Faturamento]?',
        context: {
          table: salesSample,
          code: { language: 'dax', source: 'Faturamento = SUMX ( fVendas, fVendas[Qtd] * fVendas[PrecoUnit] )\nFaturamento Rapido = SUM ( fVendas[Qtd] ) * AVERAGE ( fVendas[PrecoUnit] )' },
        },
        answers: [15],
        explanation: 'Ana: SUM(Qtd) = 5 e AVERAGE(PrecoUnit) = (50 + 20) / 2 = 35, logo 175. O correto é 2×50 + 3×20 = 160. Diferença: 15. Para Produto = "A" a diferença seria 0, porque o preço é o mesmo em todas as linhas: o atalho só "funciona" por coincidência.',
      },
    ],

    // -----------------------------------------------------------------------
    // 4. CALCULATE
    // -----------------------------------------------------------------------
    'pbi-calculate-m1': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual valor um cartão sem filtros mostra para [Vendas Norte e Sul]?',
        context: {
          table: regionSales,
          code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nVendas Norte e Sul = CALCULATE ( [Vendas], dLoja[Regiao] IN { "Norte", "Sul" } )' },
        },
        answers: [1100],
        explanation: 'IN aceita uma lista de valores: Norte (300 + 200) + Sul (500 + 100) = 1.100.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual valor um cartão sem filtros mostra para a medida abaixo?',
        context: {
          table: regionSales,
          code: { language: 'dax', source: 'Snacks Fora do Sul =\nCALCULATE (\n    [Vendas],\n    dProduto[Categoria] = "Snacks",\n    dLoja[Regiao] <> "Sul"\n)' },
        },
        answers: [350],
        explanation: 'Vários argumentos de filtro no CALCULATE são combinados com E: Snacks no Norte (200) e no Leste (150) = 350.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Uma tabela tem Regiao nas linhas e a página tem um segmentador dProduto[Categoria] = "Bebidas". Qual valor [Vendas Sul] mostra na linha Norte?',
        context: {
          table: regionSales,
          code: { language: 'dax', source: 'Vendas Sul = CALCULATE ( [Vendas], dLoja[Regiao] = "Sul" )' },
        },
        answers: [500],
        explanation: 'O filtro de CALCULATE substitui o filtro de Regiao da linha (Norte vira Sul), mas o filtro de Categoria do segmentador continua valendo: Sul × Bebidas = 500.',
      },
    ],
    'pbi-calculate-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Num gráfico de barras só por Categoria, qual é o valor de [% Categoria] para Snacks, em %?',
        context: {
          table: regionSales,
          code: { language: 'dax', source: '% Categoria =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto[Categoria] ) ) )' },
        },
        answers: [30],
        explanation: 'Snacks = 200 + 100 + 150 = 450. O denominador remove o filtro de Categoria: 1.500. 450 / 1.500 = 30%.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'A mesma medida [% Categoria] está numa matriz Regiao × Categoria. Qual é o valor na célula Norte × Snacks, em %?',
        context: {
          table: regionSales,
          code: { language: 'dax', source: '% Categoria =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto[Categoria] ) ) )' },
        },
        answers: [40],
        explanation: 'ALL tira só o filtro de Categoria; o de Regiao (Norte) fica. Denominador = Norte inteiro = 500. 200 / 500 = 40%: é a participação de Snacks dentro do Norte.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'A página tem um segmentador de Regiao com Norte e Sul selecionados. Num gráfico de barras por Regiao, qual é o valor de [% Regiao] para Norte, em % com 2 casas?',
        context: {
          table: regionSales,
          code: { language: 'dax', source: '% Regiao =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Regiao] ) ) )' },
        },
        answers: [33.33],
        explanation: 'ALL ignora também o segmentador: o denominador é o total de todas as regiões, 1.500. Norte = 500, então 33,33%, e as duas barras não somam 100%. Com ALLSELECTED(dLoja[Regiao]) o denominador seria 1.100 e o Norte teria 45,45%.',
      },
    ],
    'pbi-calculate-m3': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Numa tabela por Cidade, qual é o valor de [% Geral] para Belém, em %?',
        context: {
          table: citySales,
          code: { language: 'dax', source: '% Geral =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja ) ) )' },
        },
        answers: [20],
        explanation: 'ALL(dLoja) remove todos os filtros da tabela dLoja: o denominador é 900. 180 / 900 = 20%.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Qual valor um cartão sem filtros mostra para [Vendas Cidades Grandes]?',
        context: {
          table: citySales,
          code: { language: 'dax', source: 'Vendas Cidades Grandes =\nCALCULATE (\n    [Vendas],\n    FILTER ( dLoja, [Vendas] > 200 )\n)' },
        },
        answers: [600],
        explanation: 'FILTER percorre dLoja linha a linha; a medida [Vendas] sofre transição de contexto e calcula as vendas de cada cidade. Só Porto Alegre (350) e Curitiba (250) passam do corte: 600.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Um CARTÃO mostra [% na Regiao] e a página tem só um segmentador dLoja[Cidade] = "Manaus" (Regiao não está em nenhum visual nem filtro). Qual valor o cartão mostra, em % com 2 casas?',
        context: {
          table: citySales,
          code: { language: 'dax', source: '% na Regiao =\nDIVIDE (\n    [Vendas],\n    CALCULATE ( [Vendas], ALLEXCEPT ( dLoja, dLoja[Regiao] ) )\n)' },
        },
        answers: [13.33],
        explanation: 'ALLEXCEPT só preserva filtros aplicados DIRETAMENTE em Regiao. Aqui o único filtro é em Cidade, que é removido, e não há filtro em Regiao: o denominador vira o total geral (900). 120 / 900 = 13,33%. Numa tabela com Regiao e Cidade, a Regiao estaria filtrada e o resultado seria 40%.',
      },
    ],

    // -----------------------------------------------------------------------
    // 5. Inteligência de tempo
    // -----------------------------------------------------------------------
    'pbi-time-m1': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'As vendas vão de 10/03/2025 a 20/08/2026, e é a única tabela com datas no modelo. Quantas linhas terá dCalendario = CALENDARAUTO ( )?',
        answers: [730],
        explanation: 'CALENDARAUTO cobre os anos completos entre a menor e a maior data do modelo: 01/01/2025 a 31/12/2026. 365 + 365 = 730.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'No eixo de um gráfico, a coluna dCalendario[NomeMes] aparece na ordem Abr, Ago, Dez, Fev... Como corrigir?',
        options: [
          'Renomear os meses como "01-Jan", "02-Fev"... sempre',
          'Selecionar NomeMes e usar "Classificar por coluna" com dCalendario[NumMes]',
          'Marcar dCalendario como tabela de datas',
          'Mudar o tipo de NomeMes para Data',
        ],
        correct: 1,
        explanation: 'Texto é ordenado em ordem alfabética. "Classificar por coluna" diz ao Power BI para ordenar NomeMes pelos valores de NumMes (1 a 12).',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'A empresa usa ano fiscal de julho a junho. Quantas linhas terá a tabela abaixo?',
        context: { code: { language: 'dax', source: 'dCalendario = CALENDAR ( DATE ( 2023, 7, 1 ), DATE ( 2025, 6, 30 ) )' } },
        answers: [731],
        explanation: 'São dois anos fiscais completos: jul/2023 a jun/2024 inclui 29/02/2024 (366 dias) e jul/2024 a jun/2025 tem 365. Total: 731.',
      },
    ],
    'pbi-time-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual valor [Vendas YTD] mostra em abril de 2025?',
        context: { table: monthly, code: { language: 'dax', source: 'Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )' } },
        answers: [555],
        explanation: 'Acumulado de 2025 até abril: 110 + 150 + 135 + 160 = 555.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual valor [Vendas YTD LY] mostra em março de 2025?',
        context: {
          table: monthly,
          code: { language: 'dax', source: 'Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )\nVendas YTD LY = CALCULATE ( [Vendas YTD], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )' },
        },
        answers: [370],
        explanation: 'O contexto é deslocado para março de 2024 e o YTD é calculado lá: 100 + 120 + 150 = 370.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Qual é o [YTD vs LY %] em abril de 2025, em %?',
        context: {
          table: monthly,
          code: { language: 'dax', source: 'Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )\nVendas YTD LY = CALCULATE ( [Vendas YTD], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYTD vs LY % = DIVIDE ( [Vendas YTD] - [Vendas YTD LY], [Vendas YTD LY] )' },
        },
        answers: [11],
        explanation: 'YTD 2025 até abril = 555; YTD 2024 até abril = 100 + 120 + 150 + 130 = 500. (555 − 500) / 500 = 11%. No acumulado, a queda de março é compensada pelos outros meses.',
      },
    ],
    'pbi-time-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Um mês sem vendas no ano anterior aparece com YoY de −100% com a medida YoY B. Por quê?',
        context: { code: { language: 'dax', source: 'YoY A = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )\nYoY B = DIVIDE ( [Vendas], [Vendas LY] ) - 1' } },
        options: [
          'Porque YoY B não usa SAMEPERIODLASTYEAR',
          'Porque DIVIDE retorna BLANK sem base, e BLANK − 1 vira −1 (−100%); YoY A fica em branco, que é o correto',
          'Porque o ano anterior teve vendas negativas',
          'Porque YoY A e YoY B sempre dão resultados diferentes',
        ],
        correct: 1,
        explanation: 'Quando há base, as duas fórmulas são equivalentes. Sem base, o "− 1" fora do DIVIDE transforma o BLANK em −1. Mantenha toda a conta dentro do DIVIDE.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual é o [YoY %] de abril de 2025, em % com 2 casas?',
        context: {
          table: monthly,
          code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )' },
        },
        answers: [23.08],
        explanation: '(160 − 130) / 130 = 0,2308, ou seja, 23,08%.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Num visual por trimestre, qual é o [YoY %] do 1º trimestre de 2025, em % com 2 casas?',
        context: {
          table: monthly,
          code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )' },
        },
        answers: [6.76],
        explanation: 'T1 2025 = 110 + 150 + 135 = 395; T1 2024 = 100 + 120 + 150 = 370. (395 − 370) / 370 = 6,76%. Não é a média dos YoY mensais (10%, 25% e −10%).',
      },
    ],

    // -----------------------------------------------------------------------
    // 6. Visuais
    // -----------------------------------------------------------------------
    'pbi-visuals-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'O diretor quer entender como o lucro saiu de R$ 2 mi em 2024 para R$ 2,4 mi em 2025, vendo quanto cada região somou ou subtraiu. Qual visual?',
        options: ['Gráfico de pizza por região', 'Gráfico de cascata (waterfall) com as variações por região', 'Gráfico de linhas com os dois anos', 'Cartão com R$ 2,4 mi'],
        correct: 1,
        explanation: 'A cascata parte de um valor inicial, mostra cada contribuição positiva ou negativa como um degrau e chega ao valor final: é o visual de "ponte" entre dois totais.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'A gerente quer cruzar 8 lojas com 12 meses e localizar rapidamente as combinações mais fracas. Qual visual?',
        options: [
          'Matriz com lojas nas linhas, meses nas colunas e formatação condicional em escala de cor (mapa de calor)',
          '8 gráficos de pizza, um por loja',
          'Gráfico de linhas com 8 séries sobrepostas e sem rótulos',
          'Um cartão por loja',
        ],
        correct: 0,
        explanation: 'Com duas dimensões e 96 células, a matriz mantém os valores legíveis, e a escala de cor faz os pontos fracos saltarem aos olhos.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'O marketing quer ver como a PARTICIPAÇÃO de 3 canais (Loja, Site, App) no faturamento mudou mês a mês nos últimos 12 meses. O faturamento total oscila muito. Qual visual?',
        options: [
          'Três gráficos de pizza, um por trimestre',
          'Gráfico de colunas empilhadas com valores absolutos',
          'Gráfico de colunas 100% empilhadas por mês',
          'Gráfico de dispersão de canal x mês',
        ],
        correct: 2,
        explanation: 'A pergunta é sobre composição ao longo do tempo. As colunas 100% normalizam cada mês, então a oscilação do total não esconde a mudança de participação. As colunas absolutas misturam as duas coisas.',
      },
    ],
    'pbi-visuals-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Em Editar Interações, qual é a diferença entre "Realçar" e "Filtrar" num gráfico de colunas afetado por um clique em outro visual?',
        options: [
          'Não há diferença visual',
          'Realçar mantém o total de cada coluna visível em tom apagado e destaca a parte selecionada; Filtrar mostra só os valores da seleção',
          'Realçar muda a página; Filtrar mantém a página',
          'Filtrar só funciona com segmentadores',
        ],
        correct: 1,
        explanation: 'O realce mostra a parte dentro do todo (útil para proporções); o filtro redesenha o visual só com os dados selecionados.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'O relatório tem filtro de nível de relatório Ano = 2025, a página tem filtro de nível de página Canal = "Loja", e o cartão de Vendas tem filtro de nível de visual Regiao = "Sul". Qual valor o cartão mostra?',
        context: {
          table: {
            caption: 'fVendas',
            columns: ['Regiao', 'Ano', 'Canal', 'Valor'],
            rows: [['Sul', 2025, 'Loja', 200], ['Sul', 2025, 'Online', 150], ['Sul', 2024, 'Loja', 300], ['Norte', 2025, 'Loja', 400], ['Sul', 2025, 'Loja', 120], ['Norte', 2025, 'Online', 90]],
          },
        },
        answers: [320],
        explanation: 'Os três níveis de filtro se acumulam: 2025 E Loja E Sul. Linhas que passam: 200 e 120 = 320.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'A página tem um segmentador Ano = 2025, um gráfico de barras de Vendas por Regiao e um cartão de Vendas, com a interação padrão (Filtrar) do gráfico sobre o cartão. O usuário clica na barra Sul e, segurando Ctrl, clica na barra Leste. Qual valor o cartão mostra?',
        context: {
          table: {
            caption: 'fVendas',
            columns: ['Regiao', 'Ano', 'Valor'],
            rows: [['Norte', 2024, 300], ['Norte', 2025, 420], ['Sul', 2024, 500], ['Sul', 2025, 380], ['Leste', 2025, 200], ['Norte', 2025, 80]],
          },
        },
        answers: [580],
        explanation: 'Ctrl + clique seleciona as duas barras; o cartão é filtrado para Sul ou Leste, e o segmentador mantém 2025: 380 + 200 = 580.',
      },
    ],
    'pbi-visuals-m3': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Uma tabela usa ícones por regra sobre Crescimento = Vendas / Vendas LY − 1: verde se ≥ 10%, amarelo se ≥ 0% e < 10%, vermelho se < 0%. Quantas lojas ficam com ícone amarelo?',
        context: {
          table: {
            caption: 'Vendas por loja',
            columns: ['Loja', 'Vendas LY', 'Vendas'],
            rows: [['A', 1000, 1150], ['B', 800, 820], ['C', 500, 480], ['D', 1200, 1300], ['E', 600, 660], ['F', 900, 900]],
          },
        },
        answers: [3],
        explanation: 'Crescimentos: A 15%, B 2,5%, C −4%, D 8,33%, E 10%, F 0%. Amarelo (de 0% até menos de 10%): B, D e F. E fica verde porque a regra é ≥ 10%.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'A regra de cor depende de uma lógica complexa (meta por loja, sazonalidade, exceções). Qual é a forma mais flexível de aplicar a cor de fundo?',
        options: [
          'Criar uma regra manual por loja',
          'Uma medida que retorna o código da cor (ex.: "#D64545") e formatação condicional com o estilo "Valor do campo"',
          'Pintar as células com a ferramenta de forma',
          'Duplicar a tabela, uma para cada cor',
        ],
        correct: 1,
        explanation: 'Com "Valor do campo", a cor vem de uma medida DAX: toda a lógica fica num só lugar, responde aos filtros e pode ser reutilizada em vários visuais.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Uma matriz usa escala de cor (gradiente) em Vendas. Uma loja vende 20 vezes mais que as outras, e todas as demais ficam com a mesma cor clara. Qual é a melhor correção?',
        options: [
          'Remover a loja grande do relatório',
          'Aplicar a escala sobre uma métrica relativa (ex.: atingimento da meta ou crescimento %), ou fixar mínimo e máximo / usar regras',
          'Usar mais cores no gradiente, como arco-íris',
          'Aumentar a fonte da matriz',
        ],
        correct: 1,
        explanation: 'O gradiente vai do mínimo ao máximo; um outlier comprime todo o resto numa faixa só. Medir algo comparável (% da meta) ou definir limites/regras devolve o contraste útil, sem esconder dados.',
      },
    ],

    // -----------------------------------------------------------------------
    // 7. Storytelling, performance e RLS
    // -----------------------------------------------------------------------
    'pbi-storytelling-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Um gráfico de linhas tem 6 regiões, cada uma com uma cor forte. A mensagem é "o Norte caiu enquanto as outras cresceram". Qual ajuste comunica melhor?',
        options: [
          'Manter as 6 cores e adicionar uma legenda maior',
          'Pintar as outras 5 regiões de cinza e só o Norte com uma cor de destaque, com rótulo direto na linha',
          'Trocar por 6 gráficos de pizza',
          'Remover o Norte do gráfico',
        ],
        correct: 1,
        explanation: 'Cor é um recurso escasso: usá-la só no que importa leva o olhar direto à mensagem. O cinza mantém o contexto sem competir.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'O faturamento do mês foi R$ 1.175.000 e a meta era R$ 1.250.000. Qual percentual o cartão deve mostrar em "vs meta" (Faturamento / Meta − 1), em %?',
        answers: [-6],
        explanation: '1.175.000 / 1.250.000 = 0,94; 0,94 − 1 = −0,06, ou seja, −6% vs meta.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'As vendas caíram 8% no trimestre. Qual estrutura de página conta melhor essa história ao conselho?',
        options: [
          'Uma tabela com todas as vendas do trimestre, para o conselho tirar suas conclusões',
          'Gráficos em ordem alfabética do nome da medida',
          'KPI com a queda e a comparação com a meta no topo; em seguida, o gráfico que mostra onde a queda se concentra (ex.: região ou produto); depois, a causa e a ação recomendada, com detalhes via drill through',
          'Começar pelos detalhes técnicos do modelo de dados',
        ],
        correct: 2,
        explanation: 'Uma boa narrativa vai do "o quê" (KPI) ao "onde" e "por quê" (drivers) e termina no "e agora" (ação). Detalhes ficam acessíveis, mas não competem com a mensagem.',
      },
    ],
    'pbi-storytelling-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'No Performance Analyzer, um visual mostra: Consulta DAX 8.200 ms, Exibição do visual 150 ms, Outro 40 ms. Onde está o gargalo?',
        options: [
          'Na renderização do visual: trocar o tipo de gráfico resolve',
          'Na medida ou no modelo: a consulta DAX é lenta e é ela que precisa ser otimizada',
          'Na rede do usuário',
          'No número de cores do tema',
        ],
        correct: 1,
        explanation: 'Quase todo o tempo está na consulta DAX. Copie a consulta, analise a medida (ex.: FILTER sobre a fato, colunas de alta cardinalidade) e o modelo; mexer no visual não ajudaria.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'A coluna Frete tem valores de R$ 0,00 a R$ 999,99, com centavos, e pode ter até 100.000 valores distintos. A análise só precisa de reais inteiros e você trunca a coluna (descarta os centavos). Qual é o número máximo de valores distintos depois disso?',
        answers: [1000],
        explanation: 'Sem centavos, sobram os inteiros de 0 a 999: 1.000 valores possíveis, 100 vezes menos. Menor cardinalidade significa melhor compressão no VertiPaq.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'O modelo tem 12 colunas de data espalhadas por várias tabelas, a opção "Data/hora automática" está ligada e já existe uma dCalendario marcada como tabela de datas. O que fazer para enxugar o modelo?',
        options: [
          'Nada: as tabelas automáticas não ocupam memória',
          'Converter todas as datas em texto',
          'Desligar "Data/hora automática" nas opções do arquivo e usar a dCalendario para as análises de tempo',
          'Criar mais 12 dCalendario, uma por coluna',
        ],
        correct: 2,
        explanation: 'Com a opção ligada, o Power BI cria uma tabela de datas oculta para cada coluna de data. Desligá-la remove essas tabelas; a dCalendario única atende a todas as análises.',
      },
    ],
    'pbi-storytelling-m3': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Há duas funções de RLS na tabela dLoja: "Sul" ([Regiao] = "Sul") e "Leste" ([Regiao] = "Leste"). Um usuário foi adicionado às DUAS funções. Qual valor ele vê num cartão com a soma de Valor?',
        context: { table: rlsSales, text: 'dLoja: L1 = Sul, L2 = Norte, L3 = Leste. dLoja → fVendas, 1:*, filtro único.' },
        answers: [520],
        explanation: 'Funções de RLS se somam (união): o usuário vê Sul ou Leste. L1 (200 + 100) + L3 (150 + 70) = 520.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'A RLS foi publicada, mas um gerente diz que vê todas as regiões. Ele tem a função "Membro" no workspace. Qual é a explicação?',
        options: [
          'A RLS só funciona no celular',
          'RLS só se aplica a quem tem permissão de Visualizador (ou acessa via app/compartilhamento); Administradores, Membros e Colaboradores do workspace veem todos os dados',
          'A regra DAX está com erro de sintaxe',
          'É preciso republicar o relatório toda manhã',
        ],
        correct: 1,
        explanation: 'Quem pode editar o conteúdo do workspace não é filtrado pela RLS. Consumidores devem ser Visualizadores ou receber o conteúdo por app.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Com a RLS dinâmica abaixo, qual valor bia@empresa.com vê num cartão com a soma de Valor?',
        context: {
          table: rlsSales,
          text: 'dLoja: L1 = Sul, L2 = Norte, L3 = Leste.\nPermissoes (Email, Regiao): ana@empresa.com Sul; bia@empresa.com Norte; bia@empresa.com Leste; caio@empresa.com Sul.\nRegra na tabela dLoja:\n[Regiao] IN CALCULATETABLE ( VALUES ( Permissoes[Regiao] ), Permissoes[Email] = USERPRINCIPALNAME () )',
        },
        answers: [570],
        explanation: 'Para bia, a tabela de permissões devolve Norte e Leste. Ela vê L2 (300 + 50) e L3 (150 + 70) = 570. Para dar o Sul a ela, basta incluir uma linha na tabela, sem editar a regra.',
      },
    ],

    // -----------------------------------------------------------------------
    // 8. Final
    // -----------------------------------------------------------------------
    'pbi-final-m1': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Numa tabela por Categoria, qual valor [Venda por Cliente] mostra na linha Café? (2 casas)',
        context: {
          table: cafeSales,
          code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nClientes = DISTINCTCOUNT ( fVendas[Cliente] )\nVenda por Cliente = DIVIDE ( [Vendas], [Clientes] )' },
        },
        answers: [33.33],
        explanation: 'Café: 30 + 45 + 25 = 100, comprados por Ana, Caio e Beto (3 clientes). 100 / 3 = 33,33.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Depois da explicação, o gerente decide que quer mesmo um indicador "clientes-categoria", em que o total some as linhas (Café 3 + Doces 3 + Salgados 2 = 8). Qual medida entrega isso?',
        context: { table: cafeSales },
        options: [
          'Clientes Cat = SUM ( fVendas[Cliente] )',
          'Clientes Cat = SUMX ( VALUES ( fVendas[Categoria] ), [Clientes] )',
          'Clientes Cat = DISTINCTCOUNT ( fVendas[Categoria] )',
          'Clientes Cat = CALCULATE ( [Clientes], ALL ( fVendas[Categoria] ) )',
        ],
        correct: 1,
        explanation: 'SUMX percorre cada categoria visível e, pela transição de contexto, calcula [Clientes] dentro de cada uma; depois soma. Numa linha ele dá o mesmo valor de [Clientes]; no total dá 8. A versão com CALCULATE e ALL daria 4 em todas as linhas.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Qual valor um cartão sem filtros mostra para [Clientes Multicategoria]?',
        context: {
          table: cafeSales,
          code: { language: 'dax', source: 'Clientes Multicategoria =\nCOUNTROWS (\n    FILTER (\n        VALUES ( fVendas[Cliente] ),\n        CALCULATE ( DISTINCTCOUNT ( fVendas[Categoria] ) ) > 1\n    )\n)' },
        },
        answers: [3],
        explanation: 'Para cada cliente, CALCULATE converte a linha em filtro e conta as categorias dele: Ana 3, Beto 2 (Doces, Café), Caio 2 (Café, Doces), Duda 1. Três clientes compram mais de uma categoria.',
      },
    ],
    'pbi-final-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual é o [MoM %] de fevereiro de 2025, em % com 2 casas?',
        context: {
          table: cafeSales,
          code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nVendas Mes Ant = CALCULATE ( [Vendas], DATEADD ( dCalendario[Data], -1, MONTH ) )\nMoM % = DIVIDE ( [Vendas] - [Vendas Mes Ant], [Vendas Mes Ant] )' },
        },
        answers: [123.08],
        explanation: 'Janeiro: 30 + 20 + 15 = 65. Fevereiro: 45 + 25 + 40 + 35 = 145. (145 − 65) / 65 = 123,08%.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Cliente novo é aquele cuja primeira compra de todos os tempos aconteceu no mês analisado. Quanto os clientes NOVOS compraram em fevereiro de 2025?',
        context: { table: cafeSales },
        answers: [85],
        explanation: 'Em fevereiro, Caio (primeira compra em 02/02) e Duda (20/02) são novos; Ana e Beto já compravam em janeiro. Caio 45 + Duda 40 = 85, mais da metade dos 145 do mês.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Qual é a variação do [Ticket] de fevereiro de 2025 em relação ao mês anterior, em % com 2 casas?',
        context: {
          table: cafeSales,
          code: { language: 'dax', source: 'Ticket = DIVIDE ( [Vendas], COUNTROWS ( fVendas ) )\nTicket Mes Ant = CALCULATE ( [Ticket], DATEADD ( dCalendario[Data], -1, MONTH ) )\nVar Ticket % = DIVIDE ( [Ticket] - [Ticket Mes Ant], [Ticket Mes Ant] )' },
        },
        answers: [67.31],
        explanation: 'Janeiro: 65 / 3 pedidos = 21,67. Fevereiro: 145 / 4 = 36,25. (36,25 − 21,67) / 21,67 = 67,31%. O mês cresceu mais pelo valor de cada pedido do que pelo número de pedidos.',
      },
    ],
    'pbi-final-m3': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Qual é o [YoY %] da categoria Doces em 2025, em %?',
        context: {
          table: growthByCategory,
          code: { language: 'dax', source: 'YoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )' },
        },
        answers: [-5],
        explanation: '(760 − 800) / 800 = −0,05, ou seja, −5%.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Em quantos pontos percentuais a participação de Salgados no total de vendas mudou de 2024 para 2025? (2 casas; positivo para ganho)',
        context: {
          table: growthByCategory,
          code: { language: 'dax', source: '% Mix = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto[Categoria] ) ) )\n% Mix LY = CALCULATE ( [% Mix], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nVar Mix pp = ( [% Mix] - [% Mix LY] ) * 100' },
        },
        answers: [2.88],
        explanation: '2025: 640 / 2.600 = 24,62%. 2024: 500 / 2.300 = 21,74%. Diferença: 2,88 pontos percentuais. Variação de participação se mede em p.p., não em % de crescimento.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'A meta de Café em janeiro de 2025 é R$ 1.000. O negócio decidiu ratear a meta mensal igualmente pelos dias do mês. Qual é a meta acumulada de Café do dia 1 ao dia 10 de janeiro? (2 casas)',
        answers: [322.58],
        explanation: 'Janeiro tem 31 dias: meta diária = 1.000 / 31 = 32,258. Em 10 dias: 10 × 1.000 / 31 = 322,58. Comparar as vendas até o dia 10 com a meta do mês inteiro faria a loja parecer sempre atrasada.',
      },
    ],
  },

  exam: {
    'pbi-model': [
      { prompt: 'O que significa o "grão" de uma tabela fato?', options: ['O tamanho do arquivo em MB', 'O nível de detalhe que cada linha representa (ex.: um item de pedido por dia e loja)', 'A quantidade de dimensões ligadas a ela', 'O tipo de dado da coluna de valor'], correct: 1, skill: 'Grão', explanation: 'Definir o grão diz o que cada linha significa, quais dimensões se ligam à fato e o que pode ser somado.' },
      { prompt: 'Um segmentador de dimensão mostra o item "(Em branco)" mesmo sem valores vazios na dimensão. O que isso indica?', options: ['O segmentador está mal formatado', 'A fato tem chaves sem correspondência na dimensão (falta de integridade referencial)', 'A dimensão tem colunas demais', 'O relacionamento é 1:1'], correct: 1, skill: 'Integridade referencial', explanation: 'Linhas órfãs da fato são agrupadas numa linha em branco criada automaticamente na dimensão.' },
      { prompt: 'Por que é comum ocultar as colunas de chave da fato (ex.: fVendas[ID_Produto]) na exibição de relatório?', options: ['Para que os usuários filtrem e agrupem pelas colunas da dimensão, que propagam o filtro corretamente para todo o modelo', 'Porque chaves ocultas ocupam menos memória', 'Porque o Power BI exige', 'Para impedir a atualização'], correct: 0, skill: 'Boas práticas de modelo', explanation: 'Filtrar pela chave da fato não alcança outras fatos nem traz os atributos; a dimensão é o ponto de entrada certo.' },
      { prompt: 'O que costuma ficar em uma tabela fato?', options: ['Nomes, descrições e categorias', 'Apenas a coluna de data', 'Chaves para as dimensões e valores numéricos do evento (quantidade, valor, custo)', 'Somente medidas DAX'], correct: 2, skill: 'Fato x dimensão', explanation: 'A fato é estreita e longa: chaves + métricas. Os textos descritivos ficam nas dimensões.' },
      { prompt: 'Um aluno pode cursar várias disciplinas e cada disciplina tem vários alunos. Como modelar essa relação sem ligar duas dimensões com muitos-para-muitos direto?', options: ['Colocar todas as disciplinas numa coluna de texto separada por vírgula', 'Duplicar os alunos dentro da dimensão de disciplinas', 'Apagar uma das dimensões', 'Criar uma tabela ponte (Matricula: ID_Aluno, ID_Disciplina), ligada às duas dimensões com 1:*'], correct: 3, skill: 'Muitos-para-muitos', explanation: 'A tabela ponte guarda cada par válido e transforma o muitos-para-muitos em dois relacionamentos um-para-muitos.' },
    ],
    'pbi-power-query': [
      { prompt: 'Onde você vê e edita o código M completo de uma consulta?', options: ['No painel de Campos do relatório', 'No Editor Avançado do Power Query', 'Na exibição de Modelo', 'No Performance Analyzer'], correct: 1, skill: 'Linguagem M', explanation: 'Cada etapa aplicada é uma linha do código M; o Editor Avançado mostra a consulta inteira.' },
      { prompt: 'Uma planilha tem a Região escrita só na primeira linha de cada bloco, com as linhas seguintes vazias. Qual transformação preenche as vazias com o valor de cima?', options: ['Preencher > Para Baixo', 'Remover Linhas em Branco', 'Transpor', 'Substituir Erros'], correct: 0, skill: 'Limpeza de dados', explanation: '"Preencher para baixo" copia o último valor não nulo para as células null abaixo dele.' },
      { prompt: 'O relatório lê de um servidor de testes e, na publicação, precisa apontar para produção. Qual recurso facilita a troca?', options: ['Duplicar todas as consultas', 'Editar cada etapa à mão', 'Parâmetros do Power Query usados no nome do servidor e do banco', 'Uma medida DAX com o nome do servidor'], correct: 2, skill: 'Parâmetros', explanation: 'Com parâmetros, a origem muda num lugar só (inclusive no serviço), sem mexer nas etapas.' },
      { prompt: 'Você tem consultas intermediárias (staging) usadas só como base para outras. O que fazer com elas?', options: ['Carregá-las no modelo, por garantia', 'Excluí-las após a primeira atualização', 'Convertê-las em medidas', 'Desmarcar "Habilitar carga", para que não ocupem espaço no modelo'], correct: 3, skill: 'Organização de consultas', explanation: 'Consultas sem carga continuam alimentando as outras, mas não viram tabelas no modelo.' },
      { prompt: 'Antes de "Remover Duplicatas" na coluna ID_Cliente de uma dimensão, por que tratar espaços e maiúsculas?', options: ['Porque a comparação em M é exata: "c01", "C01" e "C01 " são valores diferentes e as duplicatas escapariam', 'Porque Remover Duplicatas não funciona com texto', 'Porque isso deixa a atualização mais lenta', 'Não é necessário tratar nada'], correct: 0, skill: 'Chaves únicas', explanation: 'Padronize com Aparar e Maiúsculas antes; senão a chave continua repetida para o relacionamento.' },
    ],
    'pbi-dax-basics': [
      { prompt: 'Por que preferir medidas explícitas (criadas com DAX) a arrastar uma coluna numérica e deixar o Power BI somar?', options: ['Medidas explícitas têm nome claro, formato definido, podem ser reutilizadas em outras medidas e funcionam em mais ferramentas', 'Medidas implícitas não existem', 'Medidas explícitas não respondem a filtros', 'Medidas implícitas são sempre erradas'], correct: 0, skill: 'Medidas explícitas', explanation: 'Medidas explícitas centralizam a lógica e servem de blocos para outras medidas.' },
      { prompt: 'Qual é a vantagem de usar VAR ... RETURN numa medida?', options: ['Cria uma coluna nova', 'Deixa a fórmula mais legível e evita recalcular a mesma expressão várias vezes', 'Ignora os filtros do relatório', 'Só funciona em colunas calculadas'], correct: 1, skill: 'Variáveis', explanation: 'A variável é avaliada uma vez e pode ser usada várias vezes; também facilita depurar.' },
      { prompt: 'Qual a diferença entre AVERAGE(fVendas[Valor]) e AVERAGEX(dCliente, [Vendas])?', options: ['Nenhuma', 'AVERAGE é sempre mais preciso', 'AVERAGE faz a média das linhas da fato; AVERAGEX calcula [Vendas] para cada cliente e faz a média desses totais', 'AVERAGEX só aceita colunas de texto'], correct: 2, skill: 'Iteradores', explanation: 'A primeira é a média por venda; a segunda, a média por cliente. Respondem a perguntas diferentes.' },
      { prompt: 'Onde é melhor criar uma coluna simples como Nome Completo = Nome & " " & Sobrenome?', options: ['Numa medida', 'Numa tabela de medidas', 'No visual, com formatação', 'No Power Query (ou na origem), o mais perto possível dos dados'], correct: 3, skill: 'Colunas x medidas', explanation: 'Colunas criadas antes do modelo comprimem melhor e deixam o DAX para os cálculos que dependem de contexto.' },
      { prompt: 'fVendas tem 1.000 linhas, 980 com Cliente preenchido e 300 clientes diferentes. Quanto retornam COUNTROWS(fVendas) e DISTINCTCOUNT(fVendas[Cliente])?', options: ['1.000 e 980', '1.000 e 301 (o vazio conta como mais um valor distinto)', '980 e 300', '300 e 1.000'], correct: 1, skill: 'Funções de contagem', explanation: 'COUNTROWS conta linhas; DISTINCTCOUNT conta valores únicos e inclui o vazio como um valor. Use DISTINCTCOUNTNOBLANK para ignorá-lo e obter 300.' },
    ],
    'pbi-calculate': [
      { prompt: 'Qual a diferença entre CALCULATE([Vendas], ALL(dLoja[Regiao])) e CALCULATE([Vendas], ALL(dLoja))?', options: ['Nenhuma', 'A primeira remove só o filtro da coluna Regiao; a segunda remove os filtros de todas as colunas de dLoja (Cidade, Loja...)', 'A segunda é inválida', 'A primeira remove os filtros do modelo inteiro'], correct: 1, skill: 'ALL', explanation: 'ALL com uma coluna afeta só ela; ALL com a tabela limpa todas as colunas daquela tabela.' },
      { prompt: 'CALCULATE([Vendas], dProduto[Categoria] = "Bebidas", dLoja[Regiao] = "Sul") retorna:', options: ['Vendas de Bebidas OU do Sul', 'Um erro, porque só pode haver um filtro', 'Vendas de Bebidas no Sul (os filtros são combinados com E)', 'Vendas totais'], correct: 2, skill: 'Múltiplos filtros', explanation: 'Argumentos de filtro diferentes se combinam por interseção.' },
      { prompt: 'Qual forma filtra Regiao para Norte OU Sul dentro de CALCULATE?', options: ['dLoja[Regiao] = "Norte" && dLoja[Regiao] = "Sul"', 'dLoja[Regiao] = "Norte", dLoja[Regiao] = "Sul"', 'dLoja[Regiao] = "Norte" + "Sul"', 'dLoja[Regiao] IN { "Norte", "Sul" }'], correct: 3, skill: 'Filtros com vários valores', explanation: 'IN (ou ||) aceita vários valores na mesma coluna. Dois argumentos separados viram E e não retornam nada.' },
      { prompt: 'O que a função ALLSELECTED permite fazer?', options: ['Calcular o % do total considerando o que o usuário selecionou nos segmentadores e filtros, ignorando só o filtro do próprio visual', 'Remover a RLS', 'Selecionar todos os itens de um segmentador automaticamente', 'Criar uma coluna calculada'], correct: 0, skill: 'ALLSELECTED', explanation: 'Com ALLSELECTED, as barras somam 100% dentro do que está selecionado, ao contrário de ALL, que ignora também os segmentadores.' },
      { prompt: 'Em vez de substituir o filtro existente, você quer que o filtro do CALCULATE faça interseção com o que já está no visual. Qual função usar?', options: ['REMOVEFILTERS', 'ALLEXCEPT', 'KEEPFILTERS', 'VALUES'], correct: 2, skill: 'KEEPFILTERS', explanation: 'KEEPFILTERS mantém o filtro atual e adiciona o novo; onde os dois não se cruzam, o resultado fica em branco.' },
    ],
    'pbi-time': [
      { prompt: 'O ano fiscal termina em 30 de junho. Como fazer o acumulado do ano fiscal com TOTALYTD?', options: ['Não é possível com TOTALYTD', 'Informar a data de fim do ano como terceiro argumento: TOTALYTD([Vendas], dCalendario[Data], "6/30")', 'Usar SAMEPERIODLASTYEAR', 'Criar uma dCalendario começando em julho e não informar nada'], correct: 1, skill: 'Ano fiscal', explanation: 'O argumento de fim de ano muda o ponto em que o acumulado recomeça.' },
      { prompt: 'Qual expressão calcula as vendas acumuladas dos últimos 3 meses (janela móvel)?', options: ['TOTALYTD([Vendas], dCalendario[Data])', 'CALCULATE([Vendas], SAMEPERIODLASTYEAR(dCalendario[Data]))', 'CALCULATE([Vendas], ALL(dCalendario))', 'CALCULATE([Vendas], DATESINPERIOD(dCalendario[Data], MAX(dCalendario[Data]), -3, MONTH))'], correct: 3, skill: 'Janelas móveis', explanation: 'DATESINPERIOD devolve as datas de uma janela que termina na última data do contexto e volta 3 meses.' },
      { prompt: 'Qual função retorna o acumulado do trimestre até a data?', options: ['TOTALQTD', 'TOTALYTD', 'DATEADD', 'PREVIOUSQUARTER'], correct: 0, skill: 'Acumulados', explanation: 'TOTALMTD, TOTALQTD e TOTALYTD acumulam do início do mês, trimestre ou ano até a data do contexto.' },
      { prompt: 'Hoje é dia 10 e o mês atual mostra YoY de −65%. O que provavelmente está acontecendo?', options: ['As vendas despencaram de verdade', 'A dCalendario está marcada errado', 'O mês atual tem só 10 dias de vendas e está sendo comparado com o mês inteiro do ano passado; é preciso limitar o ano anterior até a mesma data', 'DIVIDE está arredondando'], correct: 2, skill: 'Períodos incompletos', explanation: 'Compare período parcial com período parcial: limite as datas à última data com vendas antes de deslocar.' },
      { prompt: 'O que "Marcar como tabela de datas" faz?', options: ['Cria automaticamente as medidas de YTD', 'Indica ao Power BI qual coluna é a data oficial do modelo, valida que ela é contínua e sem duplicatas e dispensa as tabelas de data automáticas para ela', 'Converte a coluna para texto', 'Liga a tabela a todas as fatos'], correct: 1, skill: 'Tabela calendário', explanation: 'Marcar a tabela garante que as funções de tempo funcionem de forma confiável, mesmo quando o relacionamento não usa uma coluna do tipo data.' },
    ],
    'pbi-visuals': [
      { prompt: 'Qual a diferença entre o visual Tabela e o visual Matriz?', options: ['Nenhuma', 'A matriz agrupa por linhas e colunas, com subtotais e drill; a tabela lista as colunas lado a lado, sem cruzar dimensões', 'A tabela só aceita medidas', 'A matriz não aceita formatação condicional'], correct: 1, skill: 'Escolha de visual', explanation: 'A matriz funciona como uma tabela dinâmica; a tabela é uma lista plana.' },
      { prompt: 'Para que servem os indicadores (bookmarks)?', options: ['Salvar um estado da página (filtros, visuais visíveis, seleção) e voltar a ele com um clique, por exemplo para alternar entre gráfico e tabela', 'Medir o tempo dos visuais', 'Aplicar RLS', 'Atualizar o modelo'], correct: 0, skill: 'Indicadores', explanation: 'Indicadores combinados com botões criam navegação, alternância de visões e roteiros de apresentação.' },
      { prompt: 'Você quer mostrar Faturamento (em R$) e Margem % no mesmo gráfico por mês. Qual visual é adequado?', options: ['Pizza', 'Medidor', 'Gráfico de linhas e colunas (combinado), com a margem no eixo secundário', 'Mapa'], correct: 2, skill: 'Escolha de visual', explanation: 'Grandezas em escalas diferentes pedem dois eixos: colunas para o valor e linha para o percentual.' },
      { prompt: 'Como mostrar só os 10 produtos com maior faturamento num gráfico de barras, mudando conforme os filtros?', options: ['Filtrar manualmente os 10 nomes', 'Criar uma tabela com 10 linhas no Power Query', 'Ordenar e torcer para os 10 primeiros caberem', 'Usar o filtro de nível de visual Top N em Produto, pelo valor de [Faturamento]'], correct: 3, skill: 'Filtros', explanation: 'O filtro Top N é recalculado a cada mudança de contexto, então o ranking se atualiza sozinho.' },
      { prompt: 'Você quer que, ao passar o mouse sobre uma barra, apareça um minigráfico com a tendência daquele item. Qual recurso?', options: ['Página de dica de ferramenta (tooltip) personalizada', 'Drill through', 'Sincronizar segmentadores', 'Editar Interações'], correct: 0, skill: 'Dicas de ferramenta', explanation: 'Uma página configurada como dica de ferramenta é exibida no hover, já filtrada pelo item apontado.' },
    ],
    'pbi-storytelling': [
      { prompt: 'Qual é a principal troca entre os modos Importação e DirectQuery?', options: ['Não há diferença', 'Importação é mais rápida nas consultas, mas os dados só mudam a cada atualização; DirectQuery consulta a fonte em tempo real, mas cada visual depende do desempenho da fonte', 'DirectQuery sempre deixa o arquivo maior', 'Importação não permite DAX'], correct: 1, skill: 'Modos de armazenamento', explanation: 'Escolha pela necessidade de atualidade e pelo volume; Importação é o padrão quando possível.' },
      { prompt: 'O modelo lê um SQL Server dentro da rede da empresa. O que é necessário para a atualização agendada no serviço do Power BI?', options: ['Nada além de publicar', 'Deixar o Power BI Desktop aberto', 'Um gateway de dados local configurado com as credenciais da fonte', 'Converter a fonte para Excel'], correct: 2, skill: 'Publicação', explanation: 'O gateway faz a ponte entre o serviço na nuvem e fontes que estão na rede local.' },
      { prompt: 'Qual é a vantagem de vários relatórios usarem o mesmo modelo semântico publicado?', options: ['Uma fonte única de verdade: medidas, relacionamentos e RLS definidos uma vez, com números consistentes em todos os relatórios', 'Os relatórios ficam mais coloridos', 'Dispensa atualização', 'Remove a necessidade de RLS'], correct: 0, skill: 'Governança', explanation: 'Modelos duplicados divergem com o tempo; um modelo compartilhado evita "duas versões do faturamento".' },
      { prompt: 'Num painel executivo, como usar cor de forma eficaz?', options: ['Uma cor diferente para cada visual', 'Usar o máximo de cores possível para chamar atenção', 'Sempre vermelho e verde', 'Uma paleta neutra, com uma ou duas cores de destaque reservadas para o que exige atenção (ex.: abaixo da meta)'], correct: 3, skill: 'Design de dashboard', explanation: 'Quando tudo é colorido, nada se destaca. Destaque com moderação e de forma consistente.' },
      { prompt: 'Uma medida usa CALCULATE([Vendas], FILTER(fVendas, fVendas[Canal] = "Online")) sobre uma fato de 80 milhões de linhas e está lenta. Qual é a melhor reescrita?', options: ['CALCULATE([Vendas], fVendas[Canal] = "Online"), que filtra a coluna em vez de iterar a tabela inteira', 'Trocar CALCULATE por SUMX', 'Criar um visual a mais', 'Aumentar o número de segmentadores'], correct: 0, skill: 'Performance de DAX', explanation: 'Filtros sobre colunas são resolvidos pelo motor de armazenamento; FILTER sobre a fato inteira materializa e percorre todas as linhas.' },
    ],
    'pbi-final': [
      { prompt: 'Depois de mesclar uma dimensão no Power Query, o faturamento total aumentou. Qual é a causa mais provável?', options: ['A mesclagem arredondou valores', 'A tabela mesclada tinha chaves duplicadas e multiplicou linhas da fato', 'O DAX somou duas vezes por padrão', 'A RLS foi desativada'], correct: 1, skill: 'Power Query e modelagem', explanation: 'Cada chave repetida na tabela de pesquisa gera uma linha a mais no resultado. Garanta chaves únicas antes de mesclar.' },
      { prompt: 'Qual medida retorna as vendas de Café no mesmo período do ano anterior?', options: ['CALCULATE([Vendas], dProduto[Categoria] = "Café", SAMEPERIODLASTYEAR(dCalendario[Data]))', 'SAMEPERIODLASTYEAR([Vendas], "Café")', 'CALCULATE([Vendas], ALL(dCalendario), dProduto[Categoria] = "Café")', 'TOTALYTD([Vendas], dProduto[Categoria] = "Café")'], correct: 0, skill: 'CALCULATE com tempo', explanation: 'CALCULATE aceita vários filtros ao mesmo tempo: um de categoria e um de datas deslocadas.' },
      { prompt: 'Um gerente com RLS do Sul vê uma medida % do Total = DIVIDE([Vendas], CALCULATE([Vendas], ALL(dLoja))). O que o denominador representa para ele?', options: ['O total da empresa inteira, porque ALL ignora a RLS', 'Um erro de permissão', 'O total apenas do que ele tem permissão para ver (Sul), porque ALL não remove a RLS', 'Sempre zero'], correct: 2, skill: 'RLS e DAX', explanation: 'A RLS é aplicada antes de qualquer medida; ALL e REMOVEFILTERS removem filtros do relatório, não as regras de segurança.' },
      { prompt: 'A dCalendario feita com CALENDARAUTO() vai de 1950 a 2030, embora as vendas sejam de 2023 a 2025. Por quê?', options: ['CALENDARAUTO sempre gera 80 anos', 'Porque o modelo não tem relacionamentos', 'Porque a tabela não foi marcada como tabela de datas', 'CALENDARAUTO considera todas as colunas de data do modelo, como data de nascimento de clientes ou datas futuras de contrato; use CALENDAR com as datas da fato'], correct: 3, skill: 'Tabela calendário', explanation: 'CALENDARAUTO varre o modelo inteiro. Para controlar o intervalo, defina início e fim explicitamente.' },
      { prompt: 'Uma medida está certa no Desktop, mas um usuário diz que, no serviço, os números de hoje são os de ontem. Qual é a primeira coisa a verificar?', options: ['A cor do tema', 'A última atualização do modelo semântico e o agendamento (e o gateway, se a fonte for local)', 'Se a medida usa DIVIDE', 'A ordem das páginas'], correct: 1, skill: 'Publicação e atualização', explanation: 'No modo Importação, o serviço mostra os dados da última atualização bem-sucedida. Confira o histórico de atualização antes de mexer no DAX.' },
    ],
  },
}
