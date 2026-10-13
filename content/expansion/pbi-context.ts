import type { NewStage } from './helpers.ts'

// ---------------------------------------------------------------------------
// Dados compartilhados da fase
// ---------------------------------------------------------------------------
const vendas = {
  caption: 'fVendas',
  columns: ['Pedido', 'ID_Cliente', 'Valor'],
  rows: [
    [1, 'C1', 20],
    [2, 'C1', 50],
    [3, 'C2', 100],
    [4, 'C3', 30],
    [5, 'C2', 100],
    [6, 'C1', 20],
  ],
}

const clientes = `dCliente
ID_Cliente | Nome  | Segmento
C1         | Ana   | Varejo
C2         | Bruno | Atacado
C3         | Carla | Varejo
C4         | Davi  | Varejo

dCliente[ID_Cliente] 1 → * fVendas[ID_Cliente], direção única.
Vendas = SUM ( fVendas[Valor] )`

const itens = {
  caption: 'fItens (uma linha por item de pedido)',
  columns: ['Pedido', 'ID_Produto', 'Qtd'],
  rows: [
    [101, 'P1', 3],
    [101, 'P2', 5],
    [102, 'P3', 2],
    [103, 'P1', 1],
    [103, 'P3', 4],
  ],
}

const produtos = `dProduto
ID_Produto | Produto | Preco | Custo
P1         | Café    | 10    | 6
P2         | Chá     | 8     | 3
P3         | Bolo    | 15    | 9

dProduto[ID_Produto] 1 → * fItens[ID_Produto], direção única.
Receita = SUMX ( fItens, fItens[Qtd] * RELATED ( dProduto[Preco] ) )
Custo   = SUMX ( fItens, fItens[Qtd] * RELATED ( dProduto[Custo] ) )`

const pagamentos = {
  caption: 'fPagamentos',
  columns: ['Pagamento', 'ID_Aluno', 'Valor'],
  rows: [
    [1, 'A1', 100],
    [2, 'A2', 600],
    [3, 'A1', 100],
    [4, 'A3', 120],
    [5, 'A4', 600],
    [6, 'A1', 100],
    [7, 'A3', 120],
  ],
}

const alunos = `dAluno
ID_Aluno | Nome | Plano
A1       | Lia  | Mensal
A2       | Rui  | Anual
A3       | Téo  | Mensal
A4       | Ivo  | Anual
A5       | Bia  | Mensal

dAluno[ID_Aluno] 1 → * fPagamentos[ID_Aluno], direção única.
Receita = SUM ( fPagamentos[Valor] )`

const stage: NewStage = {
  id: 'pbi-context',
  name: 'CONTEXTO',
  subtitle: 'O Salão dos Espelhos',
  description:
    'Domine contexto de linha e contexto de filtro: iteradores (SUMX, AVERAGEX, MAXX, FILTER), transição de contexto com CALCULATE e medidas, RELATED e RELATEDTABLE, e VAR no lugar de EARLIER.',
  narrative:
    'No Salão dos Espelhos, cada fórmula é vista de dois ângulos: a linha que está sendo percorrida e os filtros que cercam a célula. Quem confunde os reflexos soma o total da cidade em cada linha. Quem aprende a transformar uma linha em filtro enxerga através de todos os espelhos.',
  artKey: 'lens',
  published: true,
  xpReward: 115,
  coinReward: 39,
  missions: [
    // -----------------------------------------------------------------------
    // M1: combinar com CALCULATE
    // -----------------------------------------------------------------------
    {
      title: 'A Linha Vira Filtro',
      briefing:
        'Na entrada do salão, o guardião mostra a mesma medida em dois espelhos: um percorre clientes, o outro só olha filtros. Use o que você aprendeu no Tribunal dos Filtros para prever o que cada espelho reflete.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Você cria em dCliente a coluna calculada TotalGasto = CALCULATE ( SUM ( fVendas[Valor] ) ). Qual valor aparece na linha de Bruno?',
          context: { table: vendas, code: { language: 'dax', source: clientes } },
          answers: [200],
          explanation:
            'Numa coluna calculada existe contexto de linha, mas nenhum filtro. CALCULATE faz a transição de contexto: a linha de Bruno vira o filtro ID_Cliente = C2, que desce até fVendas. Pedidos 3 e 5: 100 + 100 = 200. Sem CALCULATE, SUM devolveria 320 em todas as linhas.',
          skills: ['pbi.row-context', 'pbi.calculate'],
          hints: [
            'Compare esta coluna com uma que tivesse só SUM ( fVendas[Valor] ). O que o CALCULATE muda?',
            'CALCULATE dentro de um contexto de linha transforma os valores da linha atual em filtros (transição de contexto).',
            'O filtro da linha de Bruno é ID_Cliente = C2. Esse filtro chega a fVendas pelo relacionamento. Some os pedidos dele.',
          ],
          commonErrors: [
            { answer: 320, message: 'Esse seria o resultado sem CALCULATE. Com ele, a linha de Bruno vira filtro e só os pedidos de C2 são somados.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Qual valor um cartão sem filtros mostra para a medida [Clientes Acima de 50]?',
          context: {
            table: vendas,
            code: { language: 'dax', source: `${clientes}\n\nClientes Acima de 50 =\nCOUNTROWS ( FILTER ( dCliente, [Vendas] > 50 ) )` },
          },
          answers: [2],
          explanation:
            'FILTER percorre dCliente com contexto de linha. Chamar a medida [Vendas] ali dentro faz uma transição de contexto implícita: cada cliente vira filtro. Ana 90, Bruno 200, Carla 30, Davi em branco. Passam Ana e Bruno: 2.',
          skills: ['pbi.row-context', 'pbi.filter-function'],
          hints: [
            'FILTER testa a condição uma vez para cada linha de dCliente. Calcule [Vendas] cliente a cliente.',
            'Uma medida chamada dentro de um iterador é avaliada com um CALCULATE invisível: a linha atual vira filtro.',
            'Some os pedidos de cada cliente e conte quantos passam de 50. Davi não tem pedidos.',
          ],
          commonErrors: [
            { answer: 4, message: 'Você comparou o total geral (320) em todas as linhas. A medida [Vendas] dentro do FILTER faz transição de contexto e é calculada cliente a cliente.' },
            { answer: 3, message: 'Davi não tem pedidos: [Vendas] dele fica em branco, e em branco não é maior que 50.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Qual valor um cartão sem filtros mostra para a medida abaixo? (2 casas)',
          context: {
            table: vendas,
            code: { language: 'dax', source: `${clientes}\n\nMedia por Cliente =\nAVERAGEX ( VALUES ( fVendas[ID_Cliente] ), [Vendas] )` },
          },
          answers: [106.67],
          explanation:
            'VALUES devolve os clientes que aparecem em fVendas: C1, C2 e C3. Para cada um, [Vendas] é recalculada com transição de contexto: 90, 200 e 30. A média é 320 / 3 = 106,67. A média por pedido seria 53,33.',
          skills: ['pbi.iterators', 'pbi.row-context'],
          hints: [
            'Repare sobre qual tabela o AVERAGEX itera: não é fVendas, é a lista de clientes que aparecem nela.',
            'Em cada cliente da lista, [Vendas] vira o total daquele cliente, por causa da transição de contexto.',
            'Calcule o total de cada cliente que tem pedido e tire a média desses totais.',
          ],
          commonErrors: [
            { answer: 53.33, message: 'Essa é a média por pedido (320 / 6). AVERAGEX itera sobre os clientes, e cada valor é o total de um cliente.' },
            { answer: 80, message: 'Você dividiu por 4 clientes. VALUES(fVendas[ID_Cliente]) só traz quem aparece na fato; Davi não tem pedidos.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Qual valor um cartão sem filtros mostra para Maior Cliente = MAXX ( dCliente, [Vendas] )?',
          context: { table: vendas, code: { language: 'dax', source: clientes } },
          answers: [200],
          explanation:
            'MAXX percorre dCliente e calcula [Vendas] para cada cliente (transição de contexto): 90, 200, 30 e em branco. O maior é 200, de Bruno. MAX ( fVendas[Valor] ) daria 100, o maior pedido isolado.',
          skills: ['pbi.iterators', 'pbi.row-context'],
          hints: [
            'A pergunta é sobre o maior valor de quê: de um pedido ou do total de um cliente?',
            'MAXX avalia a expressão em cada linha da tabela que recebe. Aqui, a expressão é uma medida, então cada linha vira filtro.',
            'Calcule [Vendas] de cada cliente e pegue o maior resultado.',
          ],
          commonErrors: [
            { answer: 100, message: 'Esse é o maior pedido isolado. MAXX itera clientes e compara o total de cada um.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Numa tabela com dCliente[Segmento] nas linhas, qual valor [Clientes Acima de 50] mostra na linha Varejo?',
          context: {
            table: vendas,
            code: { language: 'dax', source: `${clientes}\n\nClientes Acima de 50 =\nCOUNTROWS ( FILTER ( dCliente, [Vendas] > 50 ) )` },
          },
          answers: [1],
          explanation:
            'Primeiro vem o contexto de filtro da linha: dCliente fica só com Varejo (Ana, Carla e Davi). FILTER percorre essas três, e em cada uma [Vendas] é calculada para o cliente: 90, 30 e em branco. Só Ana passa.',
          skills: ['pbi.filter-context', 'pbi.row-context'],
          hints: [
            'Antes de iterar, pense em quais linhas de dCliente estão visíveis na linha Varejo.',
            'O filtro do visual reduz a tabela que FILTER percorre; depois, cada cliente vira filtro para calcular [Vendas].',
            'Liste os clientes de Varejo, calcule o total de cada um e conte quantos passam de 50.',
          ],
          commonErrors: [
            { answer: 2, message: 'Esse é o resultado sem filtro. Na linha Varejo, FILTER só percorre Ana, Carla e Davi; Bruno é Atacado.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          difficulty: 'hard',
          prompt: 'Um estagiário escreveu a medida abaixo para "somar as vendas cliente a cliente". Qual valor ela mostra num cartão sem filtros?',
          context: {
            table: vendas,
            code: { language: 'dax', source: `${clientes}\n\nVendas por Cliente =\nSUMX ( dCliente, SUM ( fVendas[Valor] ) )` },
          },
          answers: [1280],
          explanation:
            'SUMX cria contexto de linha em dCliente, mas SUM não é uma medida nem está dentro de CALCULATE: não há transição de contexto. Em cada uma das 4 linhas, SUM enxerga a fato inteira (320). 4 × 320 = 1280. Trocar SUM ( fVendas[Valor] ) por [Vendas] daria 320.',
          skills: ['pbi.row-context', 'pbi.iterators'],
          hints: [
            'Conte quantas linhas SUMX percorre e pense em quanto SUM devolve em cada uma.',
            'Contexto de linha não filtra nada sozinho. Sem CALCULATE (ou sem chamar uma medida), a linha de dCliente não chega a fVendas.',
            'Em cada cliente, SUM ( fVendas[Valor] ) enxerga todos os pedidos. Multiplique pelo número de clientes de dCliente.',
          ],
          commonErrors: [
            { answer: 320, message: 'Seria 320 se a expressão fosse a medida [Vendas]. SUM sem CALCULATE não faz transição de contexto: cada cliente soma a fato inteira.' },
            { answer: 960, message: 'SUMX percorre dCliente inteira, inclusive Davi, que não tem pedidos. São 4 linhas, cada uma com 320.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M2: requisito de negócio com iteradores e RELATEDTABLE
    // -----------------------------------------------------------------------
    {
      title: 'O Balcão da Doceria',
      briefing:
        'A doceria Brilho de Açúcar quer receita, margem e ticket por pedido, e uma classificação de produtos para usar num segmentador. Os preços e custos estão no cadastro de produtos; os itens, na fato. Cada pedido pode ter vários itens.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Qual valor um cartão sem filtros mostra para [Receita]?',
          context: { table: itens, code: { language: 'dax', source: produtos } },
          answers: [170],
          explanation:
            'SUMX percorre fItens; em cada linha, RELATED segue o relacionamento até dProduto e traz o preço do produto daquela linha: 3 × 10 + 5 × 8 + 2 × 15 + 1 × 10 + 4 × 15 = 30 + 40 + 30 + 10 + 60 = 170.',
          skills: ['pbi.iterators', 'pbi.row-context'],
          hints: [
            'O preço não está em fItens. Veja como a medida busca o preço de cada linha.',
            'Em cada linha de fItens, RELATED sobe até dProduto e devolve o preço daquele produto.',
            'Calcule Qtd × Preco linha a linha nas 5 linhas e some.',
          ],
          commonErrors: [
            { answer: 495, message: 'Você multiplicou a soma das quantidades (15) pela soma dos preços (33). SUMX faz a conta linha a linha.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Numa tabela por dProduto[Produto], qual valor a medida Margem % = DIVIDE ( [Receita] − [Custo], [Receita] ) mostra na linha Bolo, em %?',
          context: { table: itens, code: { language: 'dax', source: produtos } },
          answers: [40],
          explanation:
            'O filtro da linha Bolo chega a fItens (pedidos 102 e 103). Receita = 2 × 15 + 4 × 15 = 90; Custo = 2 × 9 + 4 × 9 = 54. (90 − 54) / 90 = 40%. As duas medidas recebem o mesmo filtro antes de iterar.',
          skills: ['pbi.iterators', 'pbi.divide'],
          hints: [
            'A linha Bolo filtra fItens antes de qualquer iteração. Quais linhas sobram?',
            'Receita e Custo são dois SUMX sobre as mesmas linhas filtradas; a margem divide a diferença pela receita.',
            'Bolo vendeu 2 + 4 unidades. Calcule receita e custo dessas unidades e depois a margem.',
          ],
          commonErrors: [
            { answer: 21.18, message: 'Você dividiu a margem do Bolo pela receita total (170). Na linha Bolo, o denominador também é filtrado: 90.' },
            { answer: 60, message: 'Você dividiu o custo pela receita. A margem é (Receita − Custo) / Receita.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'O time de compras quer em dProduto a coluna calculada QtdVendida = SUMX ( RELATEDTABLE ( fItens ), fItens[Qtd] ). Qual valor aparece na linha Bolo?',
          context: { table: itens, code: { language: 'dax', source: produtos } },
          answers: [6],
          explanation:
            'RELATEDTABLE é o caminho inverso do RELATED: a partir de uma linha do lado "um", devolve as linhas relacionadas do lado "muitos". Para Bolo (P3), são as linhas de 102 e 103: 2 + 4 = 6. Internamente, RELATEDTABLE equivale a um CALCULATETABLE com transição de contexto.',
          skills: ['pbi.row-context', 'pbi.iterators'],
          hints: [
            'A coluna fica em dProduto, o lado "um". Ela precisa enxergar as linhas da fato daquele produto.',
            'RELATEDTABLE devolve, para a linha atual de dProduto, a tabela de fItens relacionada a ela.',
            'Pegue as linhas de fItens com P3 e some a Qtd.',
          ],
          commonErrors: [
            { answer: 15, message: 'Esse é o total de todas as linhas de fItens. RELATEDTABLE devolve só as linhas do produto da linha atual.' },
            { answer: 2, message: 'Você contou as linhas de Bolo em vez de somar a quantidade. SUMX soma fItens[Qtd] dessas linhas.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Compras quer um segmentador de Frequência. Em dProduto você cria Frequencia = IF ( COUNTROWS ( RELATEDTABLE ( fItens ) ) >= 2, "Recorrente", "Eventual" ). Numa tabela por dProduto[Frequencia], qual valor COUNTROWS ( dProduto ) mostra na linha Recorrente?',
          context: { table: itens, code: { language: 'dax', source: produtos } },
          answers: [2],
          explanation:
            'Para cada produto, RELATEDTABLE devolve as suas linhas em fItens: Café 2, Chá 1, Bolo 2. Café e Bolo ficam Recorrente; Chá, Eventual. A linha Recorrente conta 2 produtos. Como coluna, a classificação pode ir para um segmentador, coisa que uma medida não permite.',
          skills: ['pbi.column-vs-measure', 'pbi.row-context'],
          hints: [
            'A coluna é calculada uma vez por produto. Para cada um, conte as linhas relacionadas na fato.',
            'COUNTROWS ( RELATEDTABLE ( fItens ) ) conta linhas de itens, não quantidades.',
            'Conte em quantas linhas de fItens aparecem P1, P2 e P3 e classifique cada produto.',
          ],
          commonErrors: [
            { answer: 3, message: 'O Chá aparece em uma única linha de fItens, então fica Eventual. A condição é ter pelo menos 2 linhas.' },
            { answer: 1, message: 'O Café também tem duas linhas (pedidos 101 e 103). Ele fica Recorrente junto com o Bolo.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'A dona quer o ticket médio POR PEDIDO. Qual valor a medida abaixo mostra num cartão sem filtros? (2 casas)',
          context: {
            table: itens,
            code: { language: 'dax', source: `${produtos}\n\nTicket =\nAVERAGEX ( VALUES ( fItens[Pedido] ), [Receita] )` },
          },
          answers: [56.67],
          explanation:
            'VALUES traz os pedidos distintos: 101, 102 e 103. Em cada um, [Receita] sofre transição de contexto e soma todos os itens do pedido: 70, 30 e 70. Média: 170 / 3 = 56,67. Iterar fItens daria a média por item (34).',
          skills: ['pbi.iterators', 'pbi.requirements'],
          hints: [
            'Um pedido pode ter vários itens. Sobre qual lista o AVERAGEX itera?',
            'Para cada pedido da lista, [Receita] é calculada com o filtro daquele pedido e soma todos os seus itens.',
            'Calcule a receita dos pedidos 101, 102 e 103 e tire a média dos três valores.',
          ],
          commonErrors: [
            { answer: 34, message: 'Essa é a média por item (170 / 5). O requisito é por pedido: a medida itera os pedidos distintos.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'A dona quer um cartão com o valor do MAIOR PEDIDO (soma de todos os itens do pedido). Qual medida atende?',
          context: { table: itens, code: { language: 'dax', source: produtos } },
          options: [
            'MAXX ( fItens, fItens[Qtd] * RELATED ( dProduto[Preco] ) )',
            'MAXX ( VALUES ( fItens[Pedido] ), [Receita] )',
            'MAXX ( VALUES ( fItens[Pedido] ), SUMX ( fItens, fItens[Qtd] * RELATED ( dProduto[Preco] ) ) )',
            'MAX ( fItens[Pedido] )',
          ],
          correct: 1,
          explanation:
            'O grão pedido não existe como tabela; VALUES ( fItens[Pedido] ) cria essa lista. Para cada pedido, a medida [Receita] faz transição de contexto e soma todos os itens: 70, 30, 70. O maior é 70. Iterar fItens devolve o maior item (60); o SUMX sem medida não sofre transição e dá 170 em todos os pedidos.',
          skills: ['pbi.iterators', 'pbi.row-context'],
          hints: [
            'Defina primeiro o que é "um pedido" aqui: uma linha de fItens ou um grupo de linhas?',
            'É preciso iterar os pedidos distintos e, em cada um, calcular a receita com o filtro daquele pedido.',
            'Entre as opções que iteram pedidos, qual faz a linha virar filtro? Lembre que só CALCULATE ou uma medida fazem isso.',
          ],
          commonErrors: [
            { option: 0, message: 'Essa medida devolve o maior ITEM (60, do pedido 103). O maior pedido soma os itens: 70.' },
            { option: 2, message: 'Sem medida ou CALCULATE não há transição de contexto: o SUMX interno vê fItens inteira e devolve 170 para todos os pedidos.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M3: diagnosticar e corrigir
    // -----------------------------------------------------------------------
    {
      title: 'Reflexos Distorcidos',
      briefing:
        'Alguns espelhos do salão devolvem imagens dobradas, outras somem. As fórmulas não dão erro, só mentem. Encontre o reflexo errado em cada uma e diga como endireitá-lo.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A tabela fVendasDia não tem coluna de identificação. Alguém criou nela a coluna calculada Conferencia = [Vendas], com Vendas = SUM ( fVendasDia[Valor] ). Qual valor um cartão com SUM ( fVendasDia[Conferencia] ) mostra?',
          context: {
            table: {
              caption: 'fVendasDia',
              columns: ['Data', 'Cliente', 'Valor'],
              rows: [
                ['01/05/2025', 'Ana', 20],
                ['01/05/2025', 'Ana', 20],
                ['01/05/2025', 'Bruno', 35],
                ['02/05/2025', 'Ana', 15],
              ],
            },
          },
          answers: [130],
          explanation:
            'A medida faz transição de contexto: a linha vira filtro em TODAS as colunas (Data, Cliente, Valor). As duas primeiras linhas são idênticas, então o filtro de cada uma enxerga as duas: 40 em cada. A coluna fica 40, 40, 35, 15 = 130, embora a venda real seja 90. Transição de contexto em tabelas sem chave única duplica valores.',
          skills: ['pbi.row-context', 'pbi.unexpected-totals'],
          hints: [
            'Pense no filtro que a transição de contexto cria para cada linha: ele usa quais colunas?',
            'A linha vira um filtro com os valores de todas as colunas. Linhas idênticas passam no mesmo filtro.',
            'Calcule a coluna linha a linha: as duas primeiras linhas, iguais, enxergam uma à outra. Depois some a coluna.',
          ],
          commonErrors: [
            { answer: 90, message: 'Essa é a soma real de Valor. As duas primeiras linhas são idênticas, e a transição de contexto faz cada uma enxergar 40.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'A coluna calculada abaixo, em fVendas, usa EARLIER. Qual reescrita com VAR dá o mesmo resultado (o total do cliente em cada linha)?',
          context: {
            table: vendas,
            code: {
              language: 'dax',
              source:
                'TotalDoCliente =\nSUMX (\n    FILTER ( fVendas, fVendas[ID_Cliente] = EARLIER ( fVendas[ID_Cliente] ) ),\n    fVendas[Valor]\n)',
            },
          },
          options: [
            'VAR ClienteAtual = fVendas[ID_Cliente]\nRETURN SUMX ( FILTER ( fVendas, fVendas[ID_Cliente] = ClienteAtual ), fVendas[Valor] )',
            'SUMX ( FILTER ( fVendas, fVendas[ID_Cliente] = fVendas[ID_Cliente] ), fVendas[Valor] )',
            'SUMX ( FILTER ( fVendas, VAR C = fVendas[ID_Cliente] RETURN fVendas[ID_Cliente] = C ), fVendas[Valor] )',
            'VAR Total = SUM ( fVendas[Valor] )\nRETURN SUMX ( FILTER ( fVendas, fVendas[ID_Cliente] = fVendas[ID_Cliente] ), Total )',
          ],
          correct: 0,
          explanation:
            'EARLIER lê a linha do contexto de linha EXTERNO (a linha da coluna calculada), escondido pelo FILTER. Uma VAR declarada antes do FILTER guarda esse valor e fica fixa durante a iteração. Declarar a VAR dentro do FILTER captura a linha interna, e a comparação vira sempre verdadeira.',
          skills: ['pbi.variables', 'pbi.row-context'],
          hints: [
            'Dentro do FILTER existem duas linhas ao mesmo tempo: a da coluna calculada e a que o FILTER está percorrendo.',
            'EARLIER busca o valor da linha de fora. Uma VAR guarda um valor no ponto em que é declarada.',
            'Procure a opção que captura o cliente ANTES de o FILTER começar a percorrer a tabela.',
          ],
          commonErrors: [
            { option: 2, message: 'A VAR declarada dentro do FILTER é avaliada na linha que o FILTER está percorrendo. A comparação fica sempre verdadeira e devolve o total geral.' },
            { option: 1, message: 'Sem EARLIER ou VAR, os dois lados da igualdade leem a mesma linha interna: a condição é sempre verdadeira.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Antes de conhecer EARLIER, um colega escreveu a coluna abaixo em fVendas. Qual valor ela mostra na linha do pedido 3?',
          context: {
            table: vendas,
            code: {
              language: 'dax',
              source: 'TotalDoCliente Errado =\nSUMX (\n    FILTER ( fVendas, fVendas[ID_Cliente] = fVendas[ID_Cliente] ),\n    fVendas[Valor]\n)',
            },
          },
          answers: [320],
          explanation:
            'O FILTER abre um novo contexto de linha que esconde o da coluna. Os dois lados de fVendas[ID_Cliente] = fVendas[ID_Cliente] leem a mesma linha interna, então a condição é sempre verdadeira: o SUMX soma a tabela inteira, 320, em todas as linhas. O esperado para o pedido 3 (Bruno) seria 200.',
          skills: ['pbi.row-context', 'pbi.variables'],
          hints: [
            'Quando FILTER começa a percorrer fVendas, a qual linha cada referência a fVendas[ID_Cliente] se refere?',
            'O contexto de linha mais interno vence. Sem EARLIER ou VAR, os dois lados leem a linha do FILTER.',
            'Se a condição é verdadeira para todas as linhas, o que SUMX soma?',
          ],
          commonErrors: [
            { answer: 200, message: 'Esse seria o resultado esperado. Mas os dois lados da comparação leem a mesma linha interna do FILTER, e a condição nunca filtra nada.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Numa tabela por dCliente[Nome], a medida Bonus mostra Ana 0, Bruno 20, Carla 0 e Davi 0. Qual valor aparece na linha TOTAL?',
          context: {
            table: vendas,
            code: { language: 'dax', source: `${clientes}\n\nBonus =\nIF ( [Vendas] > 100, [Vendas] * 0.1, 0 )` },
          },
          answers: [32],
          explanation:
            'O total não soma as linhas: ele recalcula a medida sem o filtro de cliente. Ali, [Vendas] = 320, que é maior que 100, então o bônus é 32. A soma das linhas é 20. Medidas com regra por linha precisam de um iterador para o total bater.',
          skills: ['pbi.unexpected-totals', 'pbi.filter-context'],
          hints: [
            'A linha TOTAL não tem filtro de cliente. Qual é o contexto de filtro dela?',
            'O total avalia a mesma fórmula com todos os clientes ao mesmo tempo; ele não soma os valores das linhas.',
            'Calcule [Vendas] sem filtro e aplique a regra do IF a esse valor.',
          ],
          commonErrors: [
            { answer: 20, message: 'Essa é a soma das linhas, mas o total não soma linhas: recalcula a medida sem filtro de cliente, com [Vendas] = 320.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O financeiro quer que o total do Bonus seja a soma dos bônus de cada cliente (20). Qual reescrita resolve?',
          context: {
            table: vendas,
            code: { language: 'dax', source: `${clientes}\n\nBonus =\nIF ( [Vendas] > 100, [Vendas] * 0.1, 0 )` },
          },
          options: [
            'CALCULATE ( IF ( [Vendas] > 100, [Vendas] * 0.1, 0 ), ALL ( dCliente ) )',
            'SUMX ( dCliente, IF ( SUM ( fVendas[Valor] ) > 100, SUM ( fVendas[Valor] ) * 0.1, 0 ) )',
            'SUMX ( dCliente, IF ( [Vendas] > 100, [Vendas] * 0.1, 0 ) )',
            'IF ( [Vendas] > 100, SUM ( fVendas[Valor] ) * 0.1, 0 )',
          ],
          correct: 2,
          explanation:
            'SUMX percorre os clientes visíveis e aplica a regra em cada um; como [Vendas] é medida, cada linha vira filtro. Na linha de um cliente, SUMX vê só ele; no total, soma 0 + 20 + 0 + 0 = 20. Com SUM no lugar da medida não há transição: cada cliente veria 320.',
          skills: ['pbi.iterators', 'pbi.unexpected-totals'],
          hints: [
            'Para o total somar os bônus, a regra precisa ser aplicada cliente a cliente, mesmo na linha TOTAL.',
            'Um iterador sobre dCliente aplica a expressão a cada cliente. A expressão precisa calcular as vendas daquele cliente.',
            'Entre as opções com SUMX, qual faz a linha de dCliente virar filtro? Só uma medida ou CALCULATE fazem isso.',
          ],
          commonErrors: [
            { option: 1, message: 'SUM dentro do SUMX não faz transição de contexto: cada cliente veria 320 e receberia 32, e o total seria 128.' },
            { option: 0, message: 'ALL ( dCliente ) faz todas as linhas mostrarem o bônus calculado sobre o total (32). O requisito pede a soma dos bônus individuais.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'A medida abaixo deveria contar os pedidos acima da média (são 2: os dois de 100). O que ela mostra num cartão sem filtros, e por quê?',
          context: {
            table: vendas,
            code: {
              language: 'dax',
              source: 'Media = AVERAGE ( fVendas[Valor] )\n\nPedidos Acima da Media =\nCOUNTROWS ( FILTER ( fVendas, fVendas[Valor] > [Media] ) )',
            },
          },
          options: [
            '2, porque a média é calculada uma vez, antes do FILTER',
            'Em branco: dentro do FILTER, [Media] sofre transição de contexto e vira a média da própria linha, que é o próprio Valor; nenhum pedido é maior que ele mesmo',
            '6, porque FILTER ignora a condição quando ela usa uma medida',
            'Um erro, porque medidas não podem ser usadas dentro de FILTER',
          ],
          correct: 1,
          explanation:
            'Cada chamada de [Media] dentro do FILTER acontece no contexto de linha de fVendas e, por ser medida, vira filtro daquela linha. Como cada pedido é único, a média é o próprio Valor, e Valor > Valor é falso. COUNTROWS de uma tabela vazia é BLANK. A correção é guardar a média numa VAR antes do FILTER.',
          skills: ['pbi.row-context', 'pbi.variables'],
          hints: [
            'Pergunte-se em qual contexto [Media] é avaliada: uma vez fora do FILTER ou uma vez para cada pedido?',
            'Uma medida chamada dentro de um iterador sofre transição de contexto: a linha atual vira filtro.',
            'Com o filtro de um pedido só, qual é a média? E esse pedido é maior que ela?',
          ],
          commonErrors: [
            { option: 0, message: 'A média seria calculada uma vez só se estivesse numa VAR antes do FILTER. Como medida dentro do FILTER, ela é recalculada para cada pedido.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M4: escolher e comparar abordagens
    // -----------------------------------------------------------------------
    {
      title: 'Qual Espelho Usar',
      briefing:
        'O conselho do salão recebeu várias versões da mesma medida. Todas parecem razoáveis. Decida qual responde à pergunta certa, qual é mais previsível e qual guarda o valor no lugar certo.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'A medida foi reescrita com VAR. Qual valor ela mostra num cartão sem filtros?',
          context: {
            table: vendas,
            code: {
              language: 'dax',
              source:
                'Media = AVERAGE ( fVendas[Valor] )\n\nPedidos Acima da Media =\nVAR MediaGeral = [Media]\nRETURN\n    COUNTROWS ( FILTER ( fVendas, fVendas[Valor] > MediaGeral ) )',
            },
          },
          answers: [2],
          explanation:
            'A VAR é avaliada uma vez, no contexto de filtro do cartão (sem filtros): 320 / 6 = 53,33. Dentro do FILTER ela é só um número fixo. Passam os pedidos 3 e 5 (100 cada): 2.',
          skills: ['pbi.variables', 'pbi.filter-function'],
          hints: [
            'Descubra em que momento a VAR MediaGeral é calculada, e em qual contexto.',
            'Uma VAR é avaliada onde é declarada, uma única vez; dentro do FILTER ela não muda de valor.',
            'Calcule a média dos 6 pedidos e conte quantos Valores ficam acima dela.',
          ],
          commonErrors: [
            { answer: 0, message: 'Esse seria o resultado sem VAR. Com a VAR, a média é calculada uma vez (53,33) antes do FILTER, e dois pedidos passam.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O marketing quer um SEGMENTADOR de Faixa do cliente (Ouro para quem gastou 100 ou mais no histórico, Prata para os demais). Comparando uma coluna calculada em dCliente e uma medida, qual escolha está certa?',
          context: { code: { language: 'dax', source: 'Coluna: Faixa = IF ( CALCULATE ( SUM ( fVendas[Valor] ) ) >= 100, "Ouro", "Prata" )\nMedida: Faixa Dinamica = IF ( [Vendas] >= 100, "Ouro", "Prata" )' } },
          options: [
            'A medida, porque medidas sempre são melhores que colunas',
            'Qualquer uma: as duas podem ser usadas num segmentador',
            'A coluna, mas ela precisa ser escrita sem CALCULATE para ser rápida',
            'A coluna: segmentadores e eixos precisam de valores armazenados por linha; a faixa fica fixa até a próxima atualização e não reage aos filtros do relatório',
          ],
          correct: 3,
          explanation:
            'Medidas não podem ser colocadas em segmentadores nem em eixos como categorias. A coluna calculada guarda a faixa por cliente; o CALCULATE é necessário para a transição de contexto. O preço disso é que a faixa é estática: um filtro de ano não reclassifica ninguém.',
          skills: ['pbi.column-vs-measure', 'pbi.row-context'],
          hints: [
            'Pense em onde o resultado vai ser usado: num segmentador, que lista valores para o usuário clicar.',
            'Segmentadores precisam de colunas. Medidas são calculadas na célula do visual e não viram itens de filtro.',
            'Escolha a opção que aceita a coluna e diz, corretamente, o que se perde com ela.',
          ],
          commonErrors: [
            { option: 2, message: 'Sem CALCULATE não há transição de contexto: SUM devolveria 320 em todas as linhas e todos ficariam Ouro.' },
            { option: 1, message: 'Medidas não podem ser usadas como campo de segmentador. Só colunas listam valores para filtrar.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Com a coluna calculada Faixa do exercício anterior, num gráfico por dCliente[Faixa] com [Vendas], qual valor aparece na barra Prata?',
          context: {
            table: vendas,
            code: { language: 'dax', source: `${clientes}\n\nFaixa = IF ( CALCULATE ( SUM ( fVendas[Valor] ) ) >= 100, "Ouro", "Prata" )` },
          },
          answers: [120],
          explanation:
            'A coluna classifica cada cliente: Ana 90 (Prata), Bruno 200 (Ouro), Carla 30 (Prata), Davi em branco (Prata, porque BLANK >= 100 é falso). A barra Prata soma as vendas de Ana e Carla: 90 + 30 = 120. Davi está na faixa, mas não soma nada.',
          skills: ['pbi.column-vs-measure', 'pbi.filter-context'],
          hints: [
            'Primeiro classifique cada um dos 4 clientes com a regra da coluna.',
            'Depois, a barra Prata vira um filtro em dCliente e [Vendas] soma os pedidos desses clientes.',
            'Ana e Carla ficam abaixo de 100. E Davi, sem pedidos, fica em qual faixa? Ele muda a soma?',
          ],
          commonErrors: [
            { answer: 90, message: 'Carla (30) também fica Prata. Some os pedidos de todos os clientes classificados como Prata.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'fVendasGrande tem 50 milhões de linhas e as colunas Qtd e Preco. Duas medidas dão o mesmo número no teste: A = SUMX ( fVendasGrande, fVendasGrande[Qtd] * fVendasGrande[Preco] ) e B = SUMX ( fVendasGrande, [Valor Linha] ), com Valor Linha = SUM ( fVendasGrande[Qtd] ) * SUM ( fVendasGrande[Preco] ). Qual comparação é correta?',
          options: [
            'São equivalentes em resultado e desempenho, porque [Valor Linha] é só um apelido',
            'Prefira A: em B, cada uma das 50 milhões de chamadas da medida faz transição de contexto, o que é muito mais lento; e, se houver linhas idênticas, cada uma enxerga as duas e o valor sai duplicado',
            'Prefira B: medidas são pré-calculadas e por isso mais rápidas que expressões',
            'B dá erro, porque não se pode chamar uma medida dentro de SUMX',
          ],
          correct: 1,
          explanation:
            'Chamar uma medida dentro de um iterador põe um CALCULATE implícito em cada linha: filtro por todas as colunas da linha, depois soma. Isso custa caro numa fato grande e erra quando há linhas duplicadas. Para cálculos linha a linha, use as colunas direto no iterador.',
          skills: ['pbi.performance', 'pbi.row-context'],
          hints: [
            'O que acontece cada vez que uma medida é chamada dentro de um iterador?',
            'A transição de contexto transforma a linha num filtro em todas as colunas da tabela. Isso acontece 50 milhões de vezes.',
            'Além do custo, lembre do que acontece com linhas idênticas quando a linha vira filtro.',
          ],
          commonErrors: [
            { option: 0, message: 'A medida não é um apelido: cada chamada dentro do SUMX faz uma transição de contexto, com custo e risco de duplicar linhas iguais.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'O CRM quer saber quantos clientes cadastrados não compraram nada. Qual valor um cartão sem filtros mostra para a medida abaixo?',
          context: {
            table: vendas,
            code: { language: 'dax', source: `${clientes}\n\nClientes Inativos =\nCOUNTROWS ( FILTER ( dCliente, ISBLANK ( [Vendas] ) ) )` },
          },
          answers: [1],
          explanation:
            'A medida itera a DIMENSÃO, que tem todos os clientes, inclusive Davi. Para ele, [Vendas] é BLANK: 1 inativo. Se iterasse VALUES ( fVendas[ID_Cliente] ), só veria quem comprou e nunca encontraria um inativo.',
          skills: ['pbi.iterators', 'pbi.filter-function'],
          hints: [
            'Quem está na tabela que FILTER percorre? Só quem comprou ou todos os cadastrados?',
            'Iterar a dimensão inclui clientes sem nenhuma linha na fato. Para eles, a medida devolve em branco.',
            'Calcule [Vendas] dos 4 clientes de dCliente e conte quantos ficam em branco.',
          ],
          commonErrors: [
            { answer: 0, message: 'Davi está em dCliente e não tem pedidos: [Vendas] dele é BLANK. Zero seria o resultado se a medida iterasse só os clientes da fato.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'A diretoria quer a "média de vendas por cliente CADASTRADO, contando também quem não comprou" (o resultado esperado é 80). Qual medida atende?',
          context: { table: vendas, code: { language: 'dax', source: clientes } },
          options: [
            'AVERAGEX ( dCliente, [Vendas] )',
            'AVERAGE ( fVendas[Valor] )',
            'DIVIDE ( [Vendas], COUNTROWS ( dCliente ) )',
            'AVERAGEX ( VALUES ( fVendas[ID_Cliente] ), [Vendas] )',
          ],
          correct: 2,
          explanation:
            'O requisito põe todos os cadastrados no denominador: 320 / 4 = 80. AVERAGEX ignora os resultados em branco (Davi) e daria 320 / 3 = 106,67, igual ao AVERAGEX sobre os clientes da fato. AVERAGE da fato é a média por pedido (53,33).',
          skills: ['pbi.iterators', 'pbi.requirements'],
          hints: [
            'Leia o requisito de novo: quem precisa estar no denominador?',
            'AVERAGEX descarta os valores em branco antes de calcular a média; um cliente sem vendas dá BLANK, não zero.',
            'Procure a medida cujo denominador conta todos os clientes de dCliente, com ou sem pedido.',
          ],
          commonErrors: [
            { option: 0, message: 'AVERAGEX ignora o resultado em branco de Davi e divide por 3 (106,67). O requisito pede para contar quem não comprou.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M5: caso aplicado
    // -----------------------------------------------------------------------
    {
      title: 'A Academia Pulso',
      briefing:
        'A academia Pulso cobra planos mensais e anuais. O dono quer saber quem são os alunos de maior valor, quanto um aluno típico paga e se a receita está concentrada em poucos nomes. Cada número vai para a apresentação aos sócios.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Qual valor um cartão sem filtros mostra para Alunos Premium = COUNTROWS ( FILTER ( dAluno, [Receita] >= 300 ) )?',
          context: { table: pagamentos, code: { language: 'dax', source: alunos } },
          answers: [3],
          explanation:
            'FILTER percorre dAluno e, com a transição de contexto da medida, calcula a receita de cada aluno: Lia 300, Rui 600, Téo 240, Ivo 600, Bia em branco. Passam Lia (300 é >= 300), Rui e Ivo: 3.',
          skills: ['pbi.row-context', 'pbi.filter-function'],
          hints: [
            'Calcule a receita de cada aluno a partir dos pagamentos.',
            'A medida dentro do FILTER é recalculada aluno a aluno. Atenção ao operador: maior OU IGUAL.',
            'Some os pagamentos de cada aluno e conte os que chegam a 300 ou mais.',
          ],
          commonErrors: [
            { answer: 2, message: 'Lia pagou exatamente 300, e a condição é >= 300. Ela entra.' },
            { answer: 5, message: 'Esse é o resultado sem transição de contexto, comparando o total (1740) em todas as linhas. A medida calcula aluno a aluno.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Numa tabela por dAluno[Plano], qual valor [Alunos Premium] mostra na linha Mensal?',
          context: {
            table: pagamentos,
            code: { language: 'dax', source: `${alunos}\n\nAlunos Premium = COUNTROWS ( FILTER ( dAluno, [Receita] >= 300 ) )` },
          },
          answers: [1],
          explanation:
            'A linha Mensal deixa visíveis só Lia, Téo e Bia. FILTER percorre esses três: 300, 240 e em branco. Só Lia passa.',
          skills: ['pbi.filter-context', 'pbi.row-context'],
          hints: [
            'O filtro da linha reduz dAluno antes de FILTER começar a iterar.',
            'Depois, cada aluno visível vira filtro para calcular a receita dele.',
            'Liste os alunos do plano Mensal e verifique quem chega a 300.',
          ],
          commonErrors: [
            { answer: 3, message: 'Esse é o valor sem filtro. Na linha Mensal, Rui e Ivo (Anual) não estão visíveis para o FILTER.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Numa tabela por dAluno[Plano], qual valor a medida abaixo mostra na linha Mensal, em % com 2 casas?',
          context: {
            table: pagamentos,
            code: { language: 'dax', source: `${alunos}\n\nConcentracao =\nDIVIDE ( MAXX ( dAluno, [Receita] ), [Receita] )` },
          },
          answers: [55.56],
          explanation:
            'Na linha Mensal, MAXX percorre Lia, Téo e Bia: o maior é 300 (Lia). O denominador [Receita] também está filtrado para Mensal: 300 + 240 = 540. 300 / 540 = 55,56%. O maior aluno sozinho responde por mais da metade do plano.',
          skills: ['pbi.iterators', 'pbi.interpretation'],
          hints: [
            'Numerador e denominador recebem o mesmo filtro da linha Mensal.',
            'MAXX devolve a maior receita entre os alunos visíveis; [Receita] sozinha é a receita do plano.',
            'Calcule a receita de cada aluno Mensal, pegue a maior e divida pela soma do plano.',
          ],
          commonErrors: [
            { answer: 17.24, message: 'Você dividiu pela receita total (1740). Na linha Mensal, o denominador [Receita] também é filtrado: 540.' },
            { answer: 34.48, message: 'Você usou 600 (Rui ou Ivo), mas eles são do plano Anual. Na linha Mensal, MAXX só vê Lia, Téo e Bia.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Em dAluno existe a coluna calculada Pagamentos = COUNTROWS ( RELATEDTABLE ( fPagamentos ) ). Qual valor um cartão mostra para a medida abaixo? (2 casas)',
          context: {
            table: pagamentos,
            code: {
              language: 'dax',
              source: `${alunos}\n\nPagamentos por Aluno Ativo =\nAVERAGEX ( FILTER ( dAluno, dAluno[Pagamentos] > 0 ), dAluno[Pagamentos] )`,
            },
          },
          answers: [1.75],
          explanation:
            'A coluna conta, para cada aluno, as linhas relacionadas: Lia 3, Rui 1, Téo 2, Ivo 1, Bia em branco. O FILTER deixa só quem tem pagamento (4 alunos) e a média é 7 / 4 = 1,75. Aqui FILTER usa uma coluna, sem transição de contexto: o valor já está guardado na linha.',
          skills: ['pbi.row-context', 'pbi.iterators'],
          hints: [
            'Calcule primeiro a coluna Pagamentos para cada um dos 5 alunos.',
            'RELATEDTABLE devolve as linhas de fPagamentos de cada aluno; COUNTROWS conta essas linhas. Bia não tem nenhuma.',
            'Fique só com os alunos que têm pelo menos um pagamento e tire a média da coluna.',
          ],
          commonErrors: [
            { answer: 1.4, message: 'Você dividiu por 5 alunos. O FILTER tira Bia, que não tem pagamentos, antes da média.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'O dono quer o "valor médio de um aluno ativo". Qual valor um cartão sem filtros mostra para a medida abaixo?',
          context: {
            table: pagamentos,
            code: {
              language: 'dax',
              source: `${alunos}\n\nTicket Aluno =\nVAR Ativos = FILTER ( dAluno, [Receita] > 0 )\nRETURN\n    DIVIDE ( SUMX ( Ativos, [Receita] ), COUNTROWS ( Ativos ) )`,
            },
          },
          answers: [435],
          explanation:
            'A VAR guarda a tabela dos alunos com receita: Lia, Rui, Téo e Ivo. SUMX sobre ela soma 300 + 600 + 240 + 600 = 1740 (cada linha com transição de contexto), e COUNTROWS dá 4. 1740 / 4 = 435. A mesma VAR é reaproveitada nas duas partes, sem repetir o FILTER.',
          skills: ['pbi.variables', 'pbi.iterators'],
          hints: [
            'Uma VAR também pode guardar uma TABELA. Descubra quais alunos ficam em Ativos.',
            'SUMX sobre Ativos soma a receita de cada aluno ativo; COUNTROWS conta quantos são.',
            'Some a receita dos alunos que pagaram algo e divida pelo número desses alunos.',
          ],
          commonErrors: [
            { answer: 348, message: 'Você dividiu por 5 alunos. Bia não tem receita e fica fora da VAR Ativos.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Para a apresentação, um sócio criou em fPagamentos a coluna PctAluno = DIVIDE ( fPagamentos[Valor], CALCULATE ( SUM ( fPagamentos[Valor] ) ) ), querendo "quanto cada pagamento representa no total do aluno". Qual é o diagnóstico?',
          context: { table: pagamentos, code: { language: 'dax', source: alunos } },
          options: [
            'A coluna está certa: CALCULATE filtra pelo aluno da linha',
            'Mostra 100% em todas as linhas: a transição de contexto filtra TODAS as colunas da linha (inclusive Pagamento), e o denominador vira o próprio pagamento. Correção: CALCULATE ( SUM ( fPagamentos[Valor] ), ALLEXCEPT ( fPagamentos, fPagamentos[ID_Aluno] ) )',
            'Mostra o percentual sobre o total geral (1740); basta trocar CALCULATE por SUM',
            'Dá erro, porque CALCULATE não pode ser usado em colunas calculadas',
          ],
          correct: 1,
          explanation:
            'Numa coluna da fato, a transição de contexto cria um filtro com os valores de todas as colunas da linha. Como Pagamento é único, o denominador enxerga só a própria linha: 100%. ALLEXCEPT remove os filtros das outras colunas e mantém só o do aluno. Para o pagamento 1, de Lia, o certo é 100 / 300 = 33,33%.',
          skills: ['pbi.row-context', 'pbi.all-removefilters'],
          hints: [
            'Pense no filtro que a linha do pagamento 1 cria quando CALCULATE faz a transição de contexto.',
            'A linha vira filtro em todas as colunas, não só em ID_Aluno. Pagamento é uma coluna única.',
            'Para o denominador ser o total do aluno, é preciso tirar os filtros das outras colunas e manter só o do aluno.',
          ],
          commonErrors: [
            { option: 0, message: 'A transição de contexto não filtra só o aluno: filtra todas as colunas da linha, inclusive Pagamento. O denominador vira o próprio pagamento.' },
            { option: 2, message: 'Sem CALCULATE, SUM daria 1740 em todas as linhas: o percentual sobre o total geral, que não é o pedido. E a coluna atual mostra 100%, não isso.' },
          ],
        },
      ],
    },
  ],
  exam: [
    {
      prompt: 'Qual é a diferença entre contexto de linha e contexto de filtro?',
      options: [
        'Não há diferença; são nomes para a mesma coisa',
        'Contexto de linha é a linha atual de uma iteração (ou coluna calculada); contexto de filtro são os filtros que limitam as linhas visíveis. Contexto de linha, sozinho, não filtra nada',
        'Contexto de filtro só existe em colunas calculadas',
        'Contexto de linha filtra automaticamente todas as tabelas relacionadas',
      ],
      correct: 1,
      skill: 'Contexto de linha x filtro',
      explanation: 'Para uma linha virar filtro é preciso transição de contexto (CALCULATE ou uma medida).',
    },
    {
      prompt: 'Em dCliente, a coluna calculada Total = SUM ( fVendas[Valor] ) mostra o mesmo valor em todas as linhas. Por quê?',
      options: [
        'Porque o relacionamento está inativo',
        'Porque falta DIVIDE',
        'Porque colunas calculadas não aceitam SUM',
        'Porque o contexto de linha não filtra fVendas; sem CALCULATE, SUM vê a fato inteira',
      ],
      correct: 3,
      skill: 'Transição de contexto',
      explanation: 'CALCULATE ( SUM ( fVendas[Valor] ) ) transforma a linha do cliente em filtro e calcula o total de cada um.',
    },
    {
      prompt: 'Dentro de SUMX ( dCliente, [Vendas] ), o que acontece com [Vendas] em cada linha?',
      options: [
        'É avaliada com um CALCULATE implícito: a linha do cliente vira filtro e a medida dá o total daquele cliente',
        'É avaliada uma vez só, antes do SUMX',
        'Retorna sempre o total geral',
        'Retorna erro, porque medidas não podem ser iteradas',
      ],
      correct: 0,
      skill: 'Medidas em iteradores',
      explanation: 'Toda referência a medida é envolvida por CALCULATE, por isso há transição de contexto em cada linha.',
    },
    {
      prompt: 'Qual é a diferença entre RELATED e RELATEDTABLE?',
      options: [
        'São iguais',
        'RELATED devolve uma tabela; RELATEDTABLE devolve um valor',
        'RELATED busca um valor do lado "um" a partir de uma linha do lado "muitos"; RELATEDTABLE devolve as linhas do lado "muitos" relacionadas a uma linha do lado "um"',
        'RELATEDTABLE só funciona em medidas',
      ],
      correct: 2,
      skill: 'RELATED e RELATEDTABLE',
      explanation: 'Um sobe até um valor único; o outro desce até um conjunto de linhas, que pode ser contado ou iterado.',
    },
    {
      prompt: 'Por que VAR é preferível a EARLIER em colunas calculadas com FILTER sobre a mesma tabela?',
      options: [
        'Porque EARLIER foi removido do DAX',
        'Porque a VAR guarda o valor da linha externa antes do FILTER, deixando claro qual linha está sendo usada, sem depender de contar níveis de contexto',
        'Porque VAR faz transição de contexto e EARLIER não',
        'Porque EARLIER só funciona em medidas',
      ],
      correct: 1,
      skill: 'VAR x EARLIER',
      explanation: 'EARLIER ainda funciona, mas a VAR é mais legível e menos sujeita a erro: é avaliada uma vez, onde é declarada.',
    },
    {
      prompt: 'Em VAR M = [Media] RETURN COUNTROWS ( FILTER ( fVendas, fVendas[Valor] > M ) ), quando M é calculada?',
      options: [
        'Uma vez para cada linha do FILTER',
        'Só na linha total do visual',
        'Nunca; VAR só guarda texto',
        'Uma única vez, no contexto em que a VAR foi declarada, antes de o FILTER começar',
      ],
      correct: 3,
      skill: 'Avaliação de variáveis',
      explanation: 'Variáveis são avaliadas onde são declaradas e depois funcionam como constantes. Por isso evitam transições de contexto indesejadas.',
    },
    {
      prompt: 'A medida Bonus = IF ( [Vendas] > 100, [Vendas] * 0.1, 0 ) mostra um total que não é a soma das linhas. Qual correção faz o total somar os bônus de cada cliente?',
      options: [
        'SUMX ( dCliente, IF ( [Vendas] > 100, [Vendas] * 0.1, 0 ) )',
        'CALCULATE ( [Bonus], ALL ( dCliente ) )',
        'Desligar o total do visual',
        'Trocar IF por DIVIDE',
      ],
      correct: 0,
      skill: 'Totais de medidas com regra',
      explanation: 'O total recalcula a fórmula sem filtro de cliente. Iterar os clientes aplica a regra a cada um e soma os resultados.',
    },
    {
      prompt: 'Uma tabela sem chave tem duas linhas idênticas. Numa coluna calculada com CALCULATE ( SUM ( T[Valor] ) ), o que essas linhas mostram?',
      options: [
        'Cada uma mostra o próprio valor',
        'As duas mostram BLANK',
        'Cada uma mostra o dobro do valor, porque o filtro criado pela linha enxerga as duas linhas iguais',
        'Um erro de chave duplicada',
      ],
      correct: 2,
      skill: 'Transição de contexto e duplicatas',
      explanation: 'A transição de contexto filtra por todas as colunas. Linhas idênticas passam no mesmo filtro.',
    },
    {
      prompt: 'Para contar clientes cadastrados que não compraram, qual tabela o iterador deve percorrer?',
      options: [
        'VALUES ( fVendas[ID_Cliente] )',
        'dCliente, porque ela tem todos os clientes, inclusive os que não aparecem na fato',
        'fVendas',
        'Qualquer uma, o resultado é o mesmo',
      ],
      correct: 1,
      skill: 'Escolher a tabela do iterador',
      explanation: 'A fato só tem quem comprou. Só a dimensão enxerga os clientes sem vendas.',
    },
    {
      prompt: 'Por que evitar chamar uma medida dentro de um iterador sobre uma fato com milhões de linhas, quando a conta é só linha a linha?',
      options: [
        'Porque o DAX não permite',
        'Porque a medida é calculada antes do iterador',
        'Porque medidas não aceitam colunas numéricas',
        'Porque cada chamada faz uma transição de contexto (caro em milhões de linhas) e linhas duplicadas podem ser contadas mais de uma vez; usar as colunas direto é mais rápido e seguro',
      ],
      correct: 3,
      skill: 'Desempenho de iteradores',
      explanation: 'Em cálculos linha a linha, referencie as colunas da própria linha dentro do iterador.',
    },
  ],
  boss: {
    id: 'pbi-context-boss',
    kind: 'quiz',
    name: 'The Echo',
    epithet: 'A Que Repete a Linha',
    theme: 'Contexto de linha, transição de contexto e totais',
    artKey: 'mask:powerbi:CTX',
    difficulty: 'medium',
    xpReward: 250,
    coinReward: 97,
    description:
      'Uma máscara espelhada que repete cada número que ouve. Às vezes o eco devolve o total da cidade inteira; às vezes, só a própria linha. Nunca o que você pediu.',
    lore:
      'The Echo vive no fundo do Salão dos Espelhos e se alimenta de medidas sem VAR e colunas sem CALCULATE. Quem não sabe em qual contexto uma fórmula é avaliada ouve só o eco. Quem sabe, cala a máscara.',
    problem: `A corretora Prisma paga bônus aos vendedores e quer conferir o painel do trimestre.

Modelo:
• dVendedor 1 → * fVendas[ID_Vendedor], direção única.
• Vendas = SUM ( fVendas[Valor] )

dVendedor
ID_Vendedor | Nome | Regiao
V1          | Iris | Norte
V2          | Otto | Sul
V3          | Nina | Sul

Cada resposta certa causa 20 de dano.`,
    context: {
      table: {
        caption: 'fVendas',
        columns: ['Pedido', 'ID_Vendedor', 'Valor'],
        rows: [
          [1, 'V1', 200],
          [2, 'V2', 50],
          [3, 'V1', 100],
          [4, 'V2', 150],
          [5, 'V1', 60],
        ],
      },
      code: {
        language: 'dax',
        source:
          'Destaques = COUNTROWS ( FILTER ( dVendedor, [Vendas] > 300 ) )\n\nMedia = AVERAGE ( fVendas[Valor] )\nAcima da Media =\nVAR M = [Media]\nRETURN COUNTROWS ( FILTER ( fVendas, fVendas[Valor] > M ) )\n\nBonus = IF ( [Vendas] > 250, [Vendas] * 0.1, 0 )\n\n-- coluna calculada em fVendas\nPctVendedor =\nVAR V = fVendas[ID_Vendedor]\nVAR TotalV = SUMX ( FILTER ( fVendas, fVendas[ID_Vendedor] = V ), fVendas[Valor] )\nRETURN DIVIDE ( fVendas[Valor], TotalV )',
      },
    },
    objectives: [
      {
        id: 'pbi-context-boss-stars',
        label: 'Os destaques',
        description: 'Transição de contexto dentro de FILTER.',
        damage: 20,
        mode: 'answer',
        skill: 'Medidas em iteradores',
        recoveryStage: 'pbi-context',
        question: 'Qual valor um cartão sem filtros mostra para [Destaques]?',
        answers: [1],
        format: 'number',
      },
      {
        id: 'pbi-context-boss-average',
        label: 'Acima da média',
        description: 'VAR avaliada antes do FILTER.',
        damage: 20,
        mode: 'answer',
        skill: 'Variáveis',
        recoveryStage: 'pbi-context',
        question: 'Qual valor um cartão sem filtros mostra para [Acima da Media]?',
        answers: [2],
        format: 'number',
      },
      {
        id: 'pbi-context-boss-total',
        label: 'O total que ecoa',
        description: 'Ler a linha total de uma medida com regra.',
        damage: 20,
        mode: 'answer',
        skill: 'Totais inesperados',
        recoveryStage: 'pbi-context',
        question: 'Numa tabela por dVendedor[Nome] com [Bonus], qual valor aparece na linha TOTAL?',
        answers: [56],
        format: 'number',
      },
      {
        id: 'pbi-context-boss-fix',
        label: 'Silenciar o eco',
        description: 'Corrigir o total do bônus.',
        damage: 20,
        mode: 'choice',
        skill: 'Iteradores',
        recoveryStage: 'pbi-context',
        question: 'O RH quer que o total do bônus seja a soma dos bônus individuais (36). Qual medida atende?',
        options: [
          'SUMX ( dVendedor, IF ( SUM ( fVendas[Valor] ) > 250, SUM ( fVendas[Valor] ) * 0.1, 0 ) )',
          'CALCULATE ( [Bonus], ALL ( dVendedor ) )',
          'IF ( [Vendas] > 250, SUM ( fVendas[Valor] ) * 0.1, 0 )',
          'SUMX ( dVendedor, IF ( [Vendas] > 250, [Vendas] * 0.1, 0 ) )',
        ],
        correct: 3,
      },
      {
        id: 'pbi-context-boss-share',
        label: 'O peso do pedido',
        description: 'Coluna calculada com VAR no lugar de EARLIER.',
        damage: 20,
        mode: 'answer',
        skill: 'VAR x EARLIER',
        recoveryStage: 'pbi-context',
        question: 'Qual valor a coluna PctVendedor mostra na linha do pedido 4, em %?',
        answers: [75],
        format: 'number',
      },
    ],
    hints: [
      { title: 'Linha que vira filtro', cost: 10, body: 'Uma medida dentro de FILTER é recalculada para cada vendedor. Calcule o total de cada um antes de comparar.' },
      { title: 'Constantes', cost: 20, body: 'A VAR é avaliada uma vez, onde foi declarada. Dentro do FILTER ela é só um número: a média dos 5 pedidos.' },
      { title: 'O total recalcula', cost: 30, body: 'A linha TOTAL não soma as linhas: ela aplica a regra do IF ao total geral de vendas. Para somar bônus individuais, itere os vendedores.' },
      { title: 'Quase lá', cost: 60, body: 'Iris vendeu 360, Otto 200 e Nina nada. A média por pedido é 112. O pedido 4 é de Otto.' },
    ],
  },
}

export default stage
