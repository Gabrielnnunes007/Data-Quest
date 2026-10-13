import type { NewStage } from './helpers.ts'

// ---------------------------------------------------------------------------
// Dados compartilhados da fase
// ---------------------------------------------------------------------------
const vendas = {
  caption: 'fVendas (uma linha por pedido)',
  columns: ['Pedido', 'DataPedido', 'DataEntrega', 'ID_Produto', 'ID_Cliente', 'Qtd'],
  rows: [
    [1, '01/03/2025', '03/03/2025', 'P1', 'C1', 2],
    [2, '01/03/2025', '02/03/2025', 'P3', 'C2', 1],
    [3, '05/03/2025', '08/03/2025', 'P1', 'C3', 3],
    [4, '28/03/2025', '02/04/2025', 'P4', 'C1', 4],
    [5, '30/03/2025', '01/04/2025', 'P2', 'C2', 1],
    [6, '02/04/2025', '04/04/2025', 'P3', 'C1', 2],
  ],
}

const produtosTxt = `dProduto
ID_Produto | Produto | Categoria | Preco
P1         | Café    | Bebidas   | 10
P2         | Chá     | Bebidas   | 8
P3         | Bolo    | Padaria   | 15
P4         | Pão     | Padaria   | 3
P5         | Suco    | Bebidas   | 12`

const modelo = `dCliente
ID_Cliente | Nome  | Cidade
C1         | Ana   | Recife
C2         | Bruno | Natal
C3         | Carla | Recife
C4         | Davi  | Olinda

Relacionamentos: dProduto[ID_Produto] 1 → * fVendas[ID_Produto] e dCliente[ID_Cliente] 1 → * fVendas[ID_Cliente], ambos com direção única (dimensão → fato).

Faturamento = SUMX ( fVendas, fVendas[Qtd] * RELATED ( dProduto[Preco] ) )`

const modeloDatas = `dCalendario[Data] 1 → * fVendas[DataPedido]   (ATIVO)
dCalendario[Data] 1 → * fVendas[DataEntrega]  (INATIVO, linha tracejada)
dCalendario tem as colunas Data, Ano, Mes (nome do mês).

Faturamento = SUMX ( fVendas, fVendas[Qtd] * RELATED ( dProduto[Preco] ) )

Faturamento Entregue =
CALCULATE (
    [Faturamento],
    USERELATIONSHIP ( fVendas[DataEntrega], dCalendario[Data] )
)
-- Aqui CALCULATE é só o envelope que liga o relacionamento inativo durante
-- o cálculo da medida. Você vai estudá-lo a fundo na próxima fase.`

const stage: NewStage = {
  id: 'pbi-relationships',
  name: 'RELACIONAMENTOS',
  subtitle: 'A Malha de Viadutos',
  description:
    'Faça os filtros viajarem pelo caminho certo: cardinalidade, direção de filtro, chaves, RELATED, relacionamentos inativos com USERELATIONSHIP, CROSSFILTER e caminhos ambíguos.',
  narrative:
    'Acima das avenidas de neon corre uma malha de viadutos por onde os filtros viajam de uma tabela a outra. Cada viaduto tem mão, largura e destino. Um viaduto mal ligado manda o filtro para o bairro errado, e o telão mostra um número que ninguém consegue explicar.',
  artKey: 'link',
  published: true,
  xpReward: 105,
  coinReward: 36,
  missions: [
    // -----------------------------------------------------------------------
    // M1: combinar relacionamentos com o DAX básico
    // -----------------------------------------------------------------------
    {
      title: 'As Medidas Atravessam a Ponte',
      briefing:
        'A cafeteria Vapor Neon guarda o preço no cadastro de produtos e as quantidades nos pedidos. Os vigias dos viadutos querem ver se as medidas que você aprendeu na Casa das Medidas continuam certas quando os filtros precisam atravessar a ponte entre as tabelas.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'A página tem um segmentador dProduto[Categoria] = "Bebidas". Qual valor um cartão com [Faturamento] mostra?',
          context: { table: vendas, code: { language: 'text', source: `${modelo}\n\n${produtosTxt}` } },
          answers: [58],
          explanation:
            'O filtro de Categoria nasce em dProduto e desce pelo relacionamento 1:* até fVendas. Ficam os pedidos de Café e Chá (1, 3 e 5). SUMX multiplica cada Qtd pelo preço trazido com RELATED: 2 × 10 + 3 × 10 + 1 × 8 = 58.',
          skills: ['pbi.filter-direction', 'pbi.iterators'],
          hints: [
            'Comece descobrindo quais produtos são da categoria Bebidas e quais pedidos usam esses produtos.',
            'O segmentador filtra dProduto, e esse filtro desce até fVendas pelo relacionamento. Depois, SUMX calcula Qtd × Preco só nas linhas que sobraram.',
            'Bebidas são P1, P2 e P5. Os pedidos com esses produtos são 1, 3 e 5. Multiplique a Qtd de cada um pelo preço do produto e some.',
          ],
          commonErrors: [
            { answer: 115, message: 'Esse é o faturamento de todos os pedidos. O segmentador de Categoria filtra dProduto, e esse filtro chega a fVendas pelo relacionamento.' },
            { answer: 30, message: 'Você somou os preços dos produtos de Bebidas (10 + 8 + 12). O faturamento multiplica a Qtd de cada pedido pelo preço e soma os pedidos.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Numa tabela com dCliente[Cidade] nas linhas e a medida [Faturamento], qual valor aparece na linha Recife?',
          context: { table: vendas, code: { language: 'text', source: `${modelo}\n\ndProduto (ID_Produto, Preco): P1 = 10, P2 = 8, P3 = 15, P4 = 3, P5 = 12` } },
          answers: [92],
          explanation:
            'Recife tem duas clientes, Ana (C1) e Carla (C3). O filtro da linha desce de dCliente para fVendas e deixa os pedidos 1, 3, 4 e 6. Cada linha busca o preço em dProduto: 20 + 30 + 12 + 30 = 92. Uma mesma fato é filtrada por uma dimensão e busca valores em outra.',
          skills: ['pbi.filter-direction', 'pbi.iterators'],
          hints: [
            'A linha Recife não filtra um cliente só. Veja quantos clientes de dCliente moram em Recife.',
            'O filtro de Cidade vai de dCliente para fVendas. Em cada pedido que sobrar, RELATED busca o preço em dProduto.',
            'Ana (C1) e Carla (C3) são de Recife: pedidos 1, 3, 4 e 6. Calcule Qtd × Preco de cada um e some.',
          ],
          commonErrors: [
            { answer: 62, message: 'Você considerou só a Ana. Carla (C3) também é de Recife, então o pedido 3 entra na conta.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Na mesma tabela por dCliente[Cidade], a gerente quer uma coluna "Produtos diferentes comprados". Os relacionamentos devem continuar com direção única. Qual medida responde certo na linha Recife?',
          context: { table: vendas, code: { language: 'text', source: modelo } },
          options: [
            'COUNTROWS ( dProduto )',
            'DISTINCTCOUNT ( fVendas[ID_Produto] )',
            'COUNTROWS ( fVendas )',
            'DISTINCTCOUNT ( dProduto[ID_Produto] )',
          ],
          correct: 1,
          explanation:
            'O filtro de Cidade chega a fVendas, mas não sobe de fVendas para dProduto com direção única. Por isso as medidas sobre dProduto mostram 5 em todas as linhas. Contar os IDs distintos na própria fato respeita o filtro: Recife comprou P1, P4 e P3, ou seja, 3 produtos. COUNTROWS(fVendas) daria 4, porque conta pedidos.',
          skills: ['pbi.filter-direction', 'pbi.basic-measures'],
          hints: [
            'Pense em quais tabelas o filtro de dCliente[Cidade] consegue alcançar com a direção única.',
            'O filtro desce de dCliente para fVendas e para aí. Uma medida que conta linhas de dProduto não enxerga esse filtro.',
            'Procure uma medida que conte produtos olhando para a tabela que recebeu o filtro, e que não conte o mesmo produto duas vezes.',
          ],
          commonErrors: [
            { option: 0, message: 'Com direção única, o filtro de Cidade não chega a dProduto. COUNTROWS(dProduto) mostraria 5 em todas as cidades.' },
            { option: 2, message: 'COUNTROWS(fVendas) conta pedidos, não produtos distintos. Recife tem 4 pedidos, mas o Café aparece em dois deles.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Um colega criou em dProduto a coluna calculada CidadeCliente = RELATED ( dCliente[Cidade] ) e recebeu um erro dizendo que a coluna não existe ou não tem relação com a tabela atual. Qual é a explicação?',
          context: { code: { language: 'text', source: modelo } },
          options: [
            'RELATED só funciona dentro de medidas, nunca em colunas calculadas',
            'Falta trocar os relacionamentos para direção Ambas; com isso RELATED passaria a funcionar',
            'RELATED segue relacionamentos do lado "muitos" para o lado "um" a partir da tabela atual; de dProduto não existe esse caminho até dCliente, porque o caminho passaria por fVendas, que é o lado "muitos"',
            'O nome da coluna CidadeCliente já existe em dCliente',
          ],
          correct: 2,
          explanation:
            'RELATED busca UM valor no lado "um" de uma cadeia de relacionamentos muitos-para-um. De dProduto até dCliente o caminho desce para a fato (muitos) e depois sobe: um produto tem vários pedidos de vários clientes, então não existe uma cidade única. A direção do filtro não muda isso.',
          skills: ['pbi.cardinality', 'pbi.row-context'],
          hints: [
            'Desenhe o caminho de dProduto até dCliente e marque o lado "um" e o lado "muitos" de cada relacionamento.',
            'RELATED precisa de um valor único: ele sobe de uma linha do lado "muitos" até a linha correspondente do lado "um".',
            'Um produto aparece em vários pedidos, de vários clientes. Existe UMA cidade para cada produto? A direção do filtro muda essa resposta?',
          ],
          commonErrors: [
            { option: 1, message: 'A direção do filtro não cria um valor único. Um produto tem pedidos de vários clientes, então não há uma cidade para devolver, com qualquer direção.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Qual valor um cartão sem filtros mostra para a medida [Ticket por Cliente]? (2 casas)',
          context: {
            table: vendas,
            code: {
              language: 'dax',
              source: `${modelo}\n\nTicket por Cliente =\nDIVIDE ( [Faturamento], DISTINCTCOUNT ( fVendas[ID_Cliente] ) )`,
            },
          },
          answers: [38.33],
          explanation:
            'O faturamento total é 20 + 15 + 30 + 12 + 8 + 30 = 115. DISTINCTCOUNT na fato conta só quem comprou: C1, C2 e C3. 115 / 3 = 38,33. Davi está em dCliente, mas não tem pedidos, então não entra no denominador.',
          skills: ['pbi.divide', 'pbi.basic-measures'],
          hints: [
            'Calcule duas coisas separadas: o faturamento total e o número que vai no denominador.',
            'O denominador conta IDs distintos na tabela fato, não as linhas da dimensão de clientes.',
            'Some Qtd × Preco dos 6 pedidos. Depois conte quantos ID_Cliente diferentes aparecem em fVendas. Divida.',
          ],
          commonErrors: [
            { answer: 28.75, message: 'Você dividiu por 4, o número de clientes cadastrados. A medida conta clientes distintos em fVendas, e Davi não tem pedidos.' },
            { answer: 19.17, message: 'Você dividiu pelo número de pedidos (6). DISTINCTCOUNT de ID_Cliente conta cada cliente uma vez só.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          difficulty: 'hard',
          prompt:
            'Um gráfico de barras tem dProduto[Categoria] no eixo e [Faturamento] nos valores. O visual tem um filtro dCliente[Cidade] = "Recife". Qual valor aparece na barra Padaria?',
          context: { table: vendas, code: { language: 'text', source: `${modelo}\n\n${produtosTxt}` } },
          answers: [42],
          explanation:
            'Dois filtros chegam a fVendas ao mesmo tempo, cada um pelo seu relacionamento: Categoria = Padaria (P3 e P4) e Cidade = Recife (C1 e C3). Só os pedidos 4 (4 × 3 = 12) e 6 (2 × 15 = 30) atendem aos dois: 42. Filtros de dimensões diferentes se combinam com E na fato.',
          skills: ['pbi.filter-direction', 'pbi.filter-context'],
          hints: [
            'A barra recebe um filtro de dProduto e o visual recebe outro de dCliente. Os dois chegam na mesma tabela.',
            'Os filtros de dimensões diferentes se acumulam na fato: um pedido precisa atender aos dois para entrar.',
            'Liste os pedidos de Padaria (P3 e P4) e, deles, fique com os de clientes de Recife (C1 e C3). Calcule Qtd × Preco.',
          ],
          commonErrors: [
            { answer: 57, message: 'Esse é o faturamento de Padaria em todas as cidades. O filtro de Recife também chega a fVendas e tira o pedido 2, da cliente de Natal.' },
            { answer: 92, message: 'Esse é o faturamento de Recife em todas as categorias. A barra também filtra Categoria = Padaria.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M2: requisito de negócio, datas com dois papéis
    // -----------------------------------------------------------------------
    {
      title: 'O Viaduto da Entrega',
      briefing:
        'O setor de logística da Vapor Neon quer ver o faturamento pelo mês em que o pedido foi entregue, e o comercial não abre mão de ver pelo mês do pedido. Os dois viadutos saem da mesma Torre do Relógio, mas só um pode ficar aberto de cada vez.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'choice',
          prompt:
            'O relacionamento ativo é dCalendario[Data] → fVendas[DataPedido]. A logística quer, no MESMO relatório do comercial, um gráfico por mês de entrega. Qual é a solução adequada?',
          context: { code: { language: 'text', source: 'fVendas tem DataPedido e DataEntrega. Existe uma única dCalendario.' } },
          options: [
            'Criar o relacionamento dCalendario[Data] → fVendas[DataEntrega] inativo e uma medida que o ative com USERELATIONSHIP; o comercial continua usando o relacionamento ativo',
            'Trocar o relacionamento ativo para DataEntrega, já que a logística pediu por último',
            'Deixar os dois relacionamentos ativos ao mesmo tempo, com direção Ambas',
            'Criar uma coluna calculada com o mês da entrega dentro de dCalendario',
          ],
          correct: 0,
          explanation:
            'Só um caminho entre duas tabelas pode estar ativo. O segundo fica inativo e é ligado apenas dentro de uma medida com USERELATIONSHIP. Trocar o ativo quebraria todos os visuais do comercial, e o Power BI não aceita dois caminhos ativos.',
          skills: ['pbi.inactive-relationship', 'pbi.requirements'],
          hints: [
            'Há dois requisitos ao mesmo tempo, e nenhum pode quebrar o outro.',
            'Entre dCalendario e fVendas só um relacionamento pode estar ativo. O outro existe, mas fica "desligado" até alguém pedir.',
            'Procure a opção que mantém o caminho do comercial como está e liga o caminho da entrega só dentro de uma medida específica.',
          ],
          commonErrors: [
            { option: 1, message: 'Trocar o relacionamento ativo faria todos os visuais do comercial passarem a agrupar pela data de entrega. O requisito pede as duas visões.' },
            { option: 2, message: 'O Power BI não permite dois relacionamentos ativos entre as mesmas tabelas, porque o filtro teria dois caminhos.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Num gráfico por dCalendario[Mes], qual valor [Faturamento Entregue] mostra em abril de 2025?',
          context: { table: vendas, code: { language: 'dax', source: `${modeloDatas}\n\nPrecos: P1 = 10, P2 = 8, P3 = 15, P4 = 3` } },
          answers: [50],
          explanation:
            'Com USERELATIONSHIP, o mês de dCalendario filtra fVendas pela DataEntrega. Foram entregues em abril os pedidos 4 (02/04, 12), 5 (01/04, 8) e 6 (04/04, 30): 50. Pelo relacionamento ativo (data do pedido), abril teria só 30.',
          skills: ['pbi.inactive-relationship', 'pbi.iterators'],
          hints: [
            'A medida não usa a coluna DataPedido. Olhe a coluna de datas que o USERELATIONSHIP liga.',
            'Dentro da medida, o filtro de abril passa a chegar à fato pela DataEntrega, e o relacionamento ativo é ignorado durante o cálculo.',
            'Separe os pedidos com DataEntrega em abril e calcule Qtd × Preco de cada um.',
          ],
          commonErrors: [
            { answer: 30, message: 'Esse é o faturamento por data do pedido. A medida ativa o relacionamento da DataEntrega, então abril recebe os pedidos entregues em abril.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Um cartão com o segmentador dCalendario[Mes] = "Março" (ano 2025) mostra [Faturamento] − [Faturamento Entregue]. Qual valor aparece? É o que a logística chama de "vendido em março e ainda em trânsito no fim do mês".',
          context: { table: vendas, code: { language: 'dax', source: `${modeloDatas}\n\nPrecos: P1 = 10, P2 = 8, P3 = 15, P4 = 3` } },
          answers: [20],
          explanation:
            '[Faturamento] usa a data do pedido: março tem os pedidos 1 a 5 = 85. [Faturamento Entregue] usa a data de entrega: em março foram entregues os pedidos 1, 2 e 3 = 65. A diferença, 20, são os pedidos 4 e 5, feitos no fim de março e entregues em abril.',
          skills: ['pbi.inactive-relationship', 'pbi.interpretation'],
          hints: [
            'As duas medidas recebem o mesmo filtro de março, mas cada uma o aplica a uma coluna de data diferente.',
            'Calcule as duas separadamente: uma pela DataPedido (relacionamento ativo) e outra pela DataEntrega (USERELATIONSHIP).',
            'Março por pedido: pedidos 1 a 5. Março por entrega: só os que chegaram até 31/03. Subtraia.',
          ],
          commonErrors: [
            { answer: 85, message: 'Esse é só o [Faturamento] de março. Falta subtrair o que foi entregue em março, calculado pela DataEntrega.' },
            { answer: -20, message: 'A ordem da subtração é [Faturamento] − [Faturamento Entregue]. Março vendeu mais do que entregou.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Agora a logística quer DOIS segmentadores lado a lado na mesma página: "Mês do pedido" e "Mês da entrega", funcionando ao mesmo tempo e filtrando todos os visuais. Qual modelagem atende?',
          context: { code: { language: 'text', source: modeloDatas } },
          options: [
            'Manter a solução com USERELATIONSHIP e criar os dois segmentadores com dCalendario[Mes]',
            'Criar uma segunda tabela de datas (dCalendarioEntrega), com relacionamento ATIVO para fVendas[DataEntrega]; cada segmentador usa a sua tabela',
            'Ligar dCalendario à fVendas pelas duas colunas, ambas ativas',
            'Trocar o relacionamento de DataPedido para muitos-para-muitos',
          ],
          correct: 1,
          explanation:
            'USERELATIONSHIP vale só dentro da medida que o chama. Dois segmentadores da mesma dCalendario filtram a mesma coluna, pelo mesmo caminho ativo. Para filtros independentes por papel, a dimensão é duplicada (role-playing): cada cópia tem o seu relacionamento ativo.',
          skills: ['pbi.inactive-relationship', 'pbi.star-schema'],
          hints: [
            'O requisito agora não é uma medida: são filtros de página que precisam valer para todos os visuais.',
            'USERELATIONSHIP só muda o caminho dentro de uma medida. Segmentadores de uma mesma tabela usam sempre o caminho ativo.',
            'Se cada papel da data precisa de um segmentador próprio, cada papel precisa de uma tabela com o seu relacionamento ativo.',
          ],
          commonErrors: [
            { option: 0, message: 'Os dois segmentadores filtrariam a mesma coluna dCalendario[Mes] pelo relacionamento ativo (DataPedido). O "Mês da entrega" não teria efeito nos visuais.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Com dCalendario (ativa para DataPedido) e dCalendarioEntrega (ativa para DataEntrega), a página tem os segmentadores dCalendario[Mes] = "Março" e dCalendarioEntrega[Mes] = "Março", ambos de 2025. Quantos pedidos um cartão com COUNTROWS ( fVendas ) mostra?',
          context: { table: vendas },
          answers: [3],
          explanation:
            'Cada segmentador filtra fVendas pelo seu caminho, e os dois filtros se combinam com E. Pedidos feitos E entregues em março: 1, 2 e 3. Os pedidos 4 e 5 foram feitos em março, mas entregues em abril.',
          skills: ['pbi.star-schema', 'pbi.filter-context'],
          hints: [
            'Cada segmentador chega a fVendas por uma coluna de data diferente.',
            'Os filtros das duas tabelas de datas se acumulam na fato: o pedido precisa atender aos dois.',
            'Marque os pedidos com DataPedido em março e, desses, fique com os que têm DataEntrega também em março.',
          ],
          commonErrors: [
            { answer: 5, message: 'Esses são todos os pedidos feitos em março. O segmentador de entrega também filtra: os pedidos 4 e 5 chegaram em abril.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O comercial pergunta: "quantos clientes diferentes compraram Padaria?". Numa tabela por dProduto[Categoria], qual valor DISTINCTCOUNT ( fVendas[ID_Cliente] ) mostra na linha Padaria?',
          context: { table: vendas, code: { language: 'text', source: `${modelo}\n\n${produtosTxt}` } },
          answers: [2],
          explanation:
            'Padaria são P3 e P4. Os pedidos desses produtos são 2 (C2), 4 (C1) e 6 (C1). Ana comprou duas vezes, mas conta uma: 2 clientes. O filtro de dProduto chega a fVendas, e a contagem distinta na fato responde sem precisar de direção Ambas.',
          skills: ['pbi.basic-measures', 'pbi.filter-direction'],
          hints: [
            'Primeiro descubra quais produtos são de Padaria e quais pedidos os usam.',
            'O filtro da linha chega a fVendas. Lá, conte clientes diferentes, não pedidos.',
            'Liste o ID_Cliente dos pedidos 2, 4 e 6 e risque os repetidos.',
          ],
          commonErrors: [
            { answer: 3, message: 'Você contou pedidos. A Ana (C1) aparece em dois pedidos de Padaria, mas é uma cliente só.' },
            { answer: 4, message: 'Esse é o total de clientes cadastrados. A contagem distinta é feita na fato filtrada por Padaria.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M3: diagnosticar e corrigir
    // -----------------------------------------------------------------------
    {
      title: 'Viadutos Rachados',
      briefing:
        'Os vigias receberam reclamações de vários bairros: números que somem, erros em colunas e segmentadores que encolhem sozinhos. Cada sintoma tem uma causa no modelo. Ache a rachadura antes de mexer no concreto.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Chegou um pedido novo: 7 | 03/04/2025 | P6 | C2 | Qtd 5. O produto P6 (Biscoito, preço 9) ainda não foi cadastrado em dProduto. O ERP mostra faturamento de 160. Qual valor o cartão [Faturamento] mostra no Power BI, sem filtros?',
          context: { table: vendas, code: { language: 'text', source: `${modelo}\n\n${produtosTxt}` } },
          answers: [115],
          explanation:
            'O pedido 7 fica ligado à linha em branco de dProduto, e RELATED devolve BLANK para o preço. 5 × BLANK é BLANK, e SUMX ignora o vazio. O cartão mostra 115, sem nenhum erro: os 45 do Biscoito somem em silêncio. A correção é cadastrar P6 na dimensão.',
          skills: ['pbi.keys', 'pbi.unexpected-totals'],
          hints: [
            'Pense no que RELATED devolve quando a chave da fato não encontra par na dimensão.',
            'Uma linha da fato sem par fica ligada a uma linha em branco da dimensão. Lá, o preço é BLANK, e multiplicar por BLANK dá BLANK.',
            'Calcule o faturamento só dos pedidos que têm preço conhecido em dProduto. O pedido 7 contribui com quanto?',
          ],
          commonErrors: [
            { answer: 160, message: 'O Power BI não conhece o preço do P6, porque ele não está em dProduto. RELATED devolve BLANK e o pedido 7 não soma nada.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Depois de um reajuste, alguém acrescentou em dProduto uma linha nova "P1 | Café | Bebidas | 11", sem apagar a antiga de preço 10. Na atualização, o relacionamento dProduto → fVendas virou muitos-para-muitos e a medida [Faturamento] passou a dar erro em RELATED. Qual é o diagnóstico e a correção?',
          context: { code: { language: 'text', source: modelo } },
          options: [
            'O erro é do SUMX; basta trocar por SUM ( fVendas[Qtd] ) * AVERAGE ( dProduto[Preco] )',
            'A direção do filtro precisa ser Ambas para RELATED funcionar com muitos-para-muitos',
            'A chave P1 ficou duplicada na dimensão, que deixou de ser o lado "um"; RELATED só funciona do lado muitos para o lado um. É preciso deixar uma linha por produto (por exemplo, só o preço vigente) e guardar o histórico de preços em outra tabela',
            'O tipo de dado de Preco mudou para texto por causa do 11',
          ],
          correct: 2,
          explanation:
            'Com P1 duas vezes, dProduto deixa de ter chave única e o relacionamento cai para muitos-para-muitos. Nele não existe "a" linha relacionada, então RELATED não tem o que buscar. A dimensão precisa de uma linha por chave; preços que mudam no tempo pedem uma tabela de histórico (ou o preço registrado na própria venda).',
          skills: ['pbi.keys', 'pbi.cardinality'],
          hints: [
            'Compare o que mudou em dProduto com o que um relacionamento 1:* exige do lado "um".',
            'Uma chave repetida na dimensão faz o relacionamento perder o lado "um". RELATED depende desse lado.',
            'Para P1 existem dois preços. Qual deles RELATED deveria devolver? A correção precisa voltar a ter uma linha por produto.',
          ],
          commonErrors: [
            { option: 1, message: 'A direção do filtro não cria uma linha única. Com P1 duplicado continua havendo dois preços possíveis, e RELATED não sabe qual devolver.' },
            { option: 0, message: 'Trocar SUMX por SUM × AVERAGE esconde o erro e calcula um valor errado. A causa é a chave duplicada na dimensão.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'A medida abaixo dá erro. Qual reescrita mantém a intenção (quantidade × preço, pedido a pedido) e funciona?',
          context: {
            code: { language: 'dax', source: 'Faturamento Errado =\nSUM ( fVendas[Qtd] ) * RELATED ( dProduto[Preco] )' },
          },
          options: [
            'SUMX ( fVendas, fVendas[Qtd] * RELATED ( dProduto[Preco] ) )',
            'SUM ( fVendas[Qtd] ) * SUM ( dProduto[Preco] )',
            'SUMX ( dProduto, SUM ( fVendas[Qtd] ) * dProduto[Preco] )',
            'RELATED ( SUM ( fVendas[Qtd] ) * dProduto[Preco] )',
          ],
          correct: 0,
          explanation:
            'RELATED precisa de um contexto de linha em fVendas para saber qual pedido está olhando. Numa medida não há linha atual; SUMX cria esse contexto e, em cada pedido, RELATED busca o preço do produto daquele pedido. Somar antes e multiplicar depois distorce o resultado.',
          skills: ['pbi.row-context', 'pbi.iterators'],
          hints: [
            'O erro diz respeito ao RELATED: ele precisa saber de qual linha buscar o preço.',
            'Medidas não têm linha atual. Um iterador sobre a fato cria um contexto de linha pedido a pedido.',
            'A reescrita certa percorre fVendas e, em cada linha, multiplica a Qtd pelo preço relacionado antes de somar.',
          ],
          commonErrors: [
            { option: 1, message: 'Essa medida roda, mas multiplica a soma das quantidades pela soma de todos os preços. A conta precisa ser feita pedido a pedido.' },
            { option: 2, message: 'Dentro de SUMX(dProduto, ...), SUM(fVendas[Qtd]) não recebe o filtro do produto da linha (não há transição de contexto sem CALCULATE). Cada produto multiplicaria a quantidade total.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Para "limpar" o diagrama, alguém apagou a linha tracejada dCalendario[Data] → fVendas[DataEntrega]. Desde então, a medida [Faturamento Entregue] dá erro. Por quê?',
          context: { code: { language: 'dax', source: modeloDatas } },
          options: [
            'Porque CALCULATE não aceita colunas de data',
            'Porque a ordem dos argumentos de USERELATIONSHIP precisa ser invertida',
            'Porque a medida precisa de direção Ambas para funcionar',
            'Porque USERELATIONSHIP só ativa um relacionamento que já existe no modelo; ele não cria um relacionamento novo',
          ],
          correct: 3,
          explanation:
            'O relacionamento inativo parece inútil no diagrama, mas é ele que USERELATIONSHIP liga durante o cálculo. Sem ele, a função não tem o que ativar. A correção é recriar o relacionamento (inativo) entre dCalendario[Data] e fVendas[DataEntrega].',
          skills: ['pbi.inactive-relationship'],
          hints: [
            'O que mudou no modelo foi só a linha tracejada. A medida não foi alterada.',
            'USERELATIONSHIP não descreve um relacionamento: ele liga um relacionamento que precisa existir.',
            'Sem o relacionamento inativo, o que exatamente USERELATIONSHIP vai ativar?',
          ],
          commonErrors: [
            { option: 1, message: 'A ordem dos argumentos não é a causa. O problema é que o relacionamento que USERELATIONSHIP deveria ativar foi apagado.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          difficulty: 'hard',
          prompt:
            'fVendasLoja tem a coluna DataHora (tipo Data/Hora) e foi ligada a dCalendario[Data] (tipo Data, sempre meia-noite). Num gráfico por dCalendario[Mes] com SUM ( fVendasLoja[Valor] ), qual valor aparece na barra "(Em branco)"?',
          context: {
            table: {
              caption: 'fVendasLoja',
              columns: ['Venda', 'DataHora', 'Valor'],
              rows: [
                [1, '03/05/2025 00:00:00', 50],
                [2, '03/05/2025 14:20:00', 30],
                [3, '10/05/2025 09:05:00', 40],
                [4, '11/05/2025 00:00:00', 25],
                [5, '20/05/2025 18:40:00', 60],
              ],
            },
          },
          answers: [130],
          explanation:
            'O relacionamento compara o valor inteiro, com a hora. Só as vendas 1 e 4, registradas exatamente à meia-noite, encontram uma data em dCalendario (maio = 75). As outras caem na linha em branco: 30 + 40 + 60 = 130. A correção é criar no Power Query uma coluna só com a data (tipo Data) e relacionar por ela.',
          skills: ['pbi.keys', 'pbi.unexpected-totals'],
          hints: [
            'Compare o valor exato de DataHora de cada venda com o que existe em dCalendario[Data].',
            'Para o relacionamento, 03/05/2025 14:20 e 03/05/2025 00:00 são valores diferentes. Só valores idênticos se encontram.',
            'Separe as vendas que caem exatamente à meia-noite das que têm hora. As que não encontram par vão para "(Em branco)".',
          ],
          commonErrors: [
            { answer: 0, message: 'O relacionamento não ignora a hora. Uma DataHora com 14:20 não é igual à data de dCalendario, que está à meia-noite.' },
            { answer: 75, message: 'Esse é o valor que aparece em maio: as vendas 1 e 4, à meia-noite. A pergunta é sobre a barra "(Em branco)".' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O relatório tem dois segmentadores: dCliente[Cidade] e dProduto[Produto]. Ao escolher Natal no primeiro, o segmentador de produtos passa a listar só Bolo e Chá, e os usuários acham que "os outros produtos sumiram do cadastro". O que explica isso?',
          context: { table: vendas, code: { language: 'text', source: 'dCliente: C2 = Bruno, Natal.\nProdutos: P1 Café, P2 Chá, P3 Bolo, P4 Pão, P5 Suco.' } },
          options: [
            'O relacionamento dProduto ↔ fVendas está com direção Ambas: o filtro de Natal desce até fVendas e sobe até dProduto, deixando só os produtos que Bruno comprou',
            'O segmentador de produtos está com "Mostrar itens sem dados" ligado',
            'dProduto tem chaves duplicadas para Café, Pão e Suco',
            'Os produtos sumiram porque fVendas não tem dados de Natal',
          ],
          correct: 0,
          explanation:
            'Com direção única, o filtro de Cidade para em fVendas e o segmentador de produtos continua mostrando os 5 itens. Em Ambas, o filtro sobe da fato para dProduto: só sobram P3 e P2, comprados pelo cliente de Natal nos pedidos 2 e 5. Ninguém apagou nada; o filtro viajou além do esperado.',
          skills: ['pbi.filter-direction', 'pbi.unexpected-totals'],
          hints: [
            'Os produtos que sobraram no segmentador têm algo em comum com os pedidos de Natal.',
            'Para o filtro de dCliente chegar a dProduto, ele precisa passar por fVendas e subir para a outra dimensão.',
            'Com direção única, o filtro não sobe da fato para dProduto. Qual configuração permitiria essa subida?',
          ],
          commonErrors: [
            { option: 1, message: '"Mostrar itens sem dados" faria aparecer MAIS itens, não menos. O encolhimento vem de um filtro que chega a dProduto.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M4: escolher e comparar abordagens
    // -----------------------------------------------------------------------
    {
      title: 'Projeto de Engenharia',
      briefing:
        'A prefeitura de Power BI City vai construir viadutos novos e recebeu propostas concorrentes. Todas funcionam no papel. Escolha a que mantém o trânsito previsível, rápido e fácil de manter.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'choice',
          prompt:
            'dCliente vem de dois sistemas. Uma proposta liga dCliente a fVendas pelo E-mail do cliente; a outra cria no Power Query uma chave inteira (ID_Cliente) e leva essa chave para a fato. Qual escolher e por quê?',
          context: { text: 'Alguns clientes trocam de e-mail ao longo do tempo, e o mesmo e-mail aparece às vezes com maiúsculas diferentes nos dois sistemas.' },
          options: [
            'O E-mail, porque é um dado real do cliente e dispensa uma etapa a mais',
            'Tanto faz: o Power BI compara chaves de texto e inteiras da mesma forma',
            'A chave inteira: é estável (não muda quando o e-mail muda), não depende de grafia e ocupa menos memória na coluna da fato',
            'Os dois juntos, com dois relacionamentos ativos',
          ],
          correct: 2,
          explanation:
            'Uma boa chave é única, estável e compacta. E-mails mudam, têm variações de grafia e são textos longos repetidos em cada linha da fato. Uma chave substituta inteira resolve os três problemas; o e-mail continua como atributo em dCliente.',
          skills: ['pbi.keys', 'pbi.performance'],
          hints: [
            'Leia o contexto: o que acontece com o relacionamento se o e-mail de um cliente mudar?',
            'Uma chave precisa ser única, estável e, de preferência, compacta, porque se repete em cada linha da fato.',
            'Compare as duas propostas nesses três critérios. O e-mail pode continuar no modelo, mas como atributo.',
          ],
          commonErrors: [
            { option: 0, message: 'O e-mail muda e tem variações de grafia: vendas antigas perderiam o cliente. Uma chave estável não depende desses detalhes.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Os relacionamentos continuam com direção única. Numa tabela por dCliente[Cidade], qual valor a medida abaixo mostra na linha Natal?',
          context: {
            table: vendas,
            code: {
              language: 'dax',
              source:
                'Produtos Comprados =\nCALCULATE (\n    COUNTROWS ( dProduto ),\n    CROSSFILTER ( fVendas[ID_Produto], dProduto[ID_Produto], BOTH )\n)\n-- CROSSFILTER muda a direção de um relacionamento só durante esta medida.\n\ndCliente: C2 = Bruno, Natal (único cliente de Natal).',
            },
          },
          answers: [2],
          explanation:
            'Durante a medida, o relacionamento dProduto ↔ fVendas filtra nos dois sentidos. O filtro de Natal desce até fVendas (pedidos 2 e 5) e sobe até dProduto, que fica com P3 e P2. COUNTROWS conta 2. Fora desta medida, o modelo continua com direção única.',
          skills: ['pbi.filter-direction', 'pbi.calculate'],
          hints: [
            'Siga o filtro de Natal: até onde ele chega com direção única, e o que CROSSFILTER acrescenta?',
            'CROSSFILTER com BOTH deixa o filtro subir de fVendas para dProduto só durante esta medida.',
            'Ache os pedidos do cliente de Natal e conte os produtos distintos desses pedidos.',
          ],
          commonErrors: [
            { answer: 5, message: 'Sem CROSSFILTER seria 5. A medida muda a direção para BOTH, e o filtro de Natal chega a dProduto pela fato.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'A medida do exercício anterior poderia ser substituída por trocar, no modelo, o relacionamento dProduto ↔ fVendas para direção Ambas. Comparando as duas abordagens, qual afirmação é correta?',
          context: { text: 'O relatório tem 12 páginas, vários segmentadores de produto e de cliente, e uma segunda fato, fDevolucoes, também ligada a dProduto.' },
          options: [
            'São equivalentes; Ambas é melhor porque dispensa DAX',
            'Ambas muda o comportamento de todos os visuais e segmentadores do relatório (e pode criar caminhos ambíguos com fDevolucoes); CROSSFILTER limita a mudança à medida que precisa dela',
            'CROSSFILTER é pior porque altera o relacionamento no modelo de forma permanente',
            'Ambas só afeta os visuais que usam a medida Produtos Comprados',
          ],
          correct: 1,
          explanation:
            'Uma direção Ambas no modelo vale para tudo: segmentadores encolhem, totais mudam e filtros podem chegar a outras fatos por caminhos inesperados. CROSSFILTER (ou uma contagem distinta na fato) resolve a necessidade pontual sem mexer no resto do relatório.',
          skills: ['pbi.filter-direction', 'pbi.performance'],
          hints: [
            'Pense no alcance de cada mudança: uma vale para o modelo inteiro, a outra para um cálculo.',
            'Uma configuração de relacionamento afeta todos os visuais; uma função dentro de uma medida afeta só aquela medida.',
            'Com várias páginas e uma segunda fato ligada a dProduto, qual das duas tem menos efeitos colaterais?',
          ],
          commonErrors: [
            { option: 3, message: 'A direção do relacionamento é uma configuração do modelo: vale para todos os visuais, não só para uma medida.' },
            { option: 2, message: 'CROSSFILTER não altera o modelo. Ele muda a direção apenas durante o cálculo da medida em que aparece.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'fPrecos tem o preço de cada produto EM CADA LOJA (colunas Loja, ID_Produto, Preco). fVendas tem Loja, ID_Produto e Qtd. Nenhuma das duas colunas sozinha identifica um preço. Como ligar as tabelas para buscar o preço com RELATED?',
          context: {
            table: {
              caption: 'fPrecos (amostra)',
              columns: ['Loja', 'ID_Produto', 'Preco'],
              rows: [['Centro', 'P1', 10], ['Praia', 'P1', 12], ['Centro', 'P3', 15], ['Praia', 'P3', 16]],
            },
          },
          options: [
            'Dois relacionamentos ativos: um por Loja e outro por ID_Produto',
            'Um relacionamento muitos-para-muitos por ID_Produto, e RELATED escolhe a loja certa',
            'Um relacionamento por Loja com direção Ambas',
            'Criar nas duas tabelas uma coluna de chave combinada (por exemplo, Loja & "|" & ID_Produto), de preferência no Power Query, e relacionar por ela',
          ],
          correct: 3,
          explanation:
            'Relacionamentos no Power BI usam uma coluna de cada lado. Quando a chave é composta, combine as colunas numa só chave nas duas tabelas. Em fPrecos ela fica única (lado "um") e RELATED volta a funcionar.',
          skills: ['pbi.keys', 'pbi.cardinality'],
          hints: [
            'Veja a amostra: P1 aparece com dois preços. O que identifica um preço de forma única?',
            'A identificação precisa de duas colunas, mas um relacionamento liga uma coluna de cada tabela.',
            'Se duas colunas juntas formam a chave, transforme-as em uma coluna só, igual nas duas tabelas.',
          ],
          commonErrors: [
            { option: 1, message: 'Com muitos-para-muitos por ID_Produto, P1 teria dois preços possíveis e RELATED não funciona sem um lado "um".' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          difficulty: 'hard',
          prompt:
            'O modelo ganhou fChamados (suporte), ligada a dCliente com direção única. Alguém deixou dCliente ↔ fVendas com direção Ambas. Com um segmentador dProduto[Produto] = "Bolo", qual valor um cartão com COUNTROWS ( fChamados ) mostra?',
          context: {
            table: vendas,
            code: {
              language: 'text',
              source:
                'fChamados\nChamado | ID_Cliente\n1       | C1\n2       | C1\n3       | C2\n4       | C3\n5       | C4\n\ndProduto → fVendas: direção única\ndCliente ↔ fVendas: Ambas\ndCliente → fChamados: direção única\nBolo = P3',
            },
          },
          answers: [3],
          explanation:
            'O filtro de Bolo desce até fVendas (pedidos 2 e 6), sobe para dCliente pela direção Ambas (C2 e C1) e desce para fChamados: chamados 1, 2 e 3. Ninguém pediu para filtrar chamados por produto, mas a direção Ambas levou o filtro até lá.',
          skills: ['pbi.filter-direction', 'pbi.unexpected-totals'],
          hints: [
            'Siga o filtro de produto passo a passo, tabela por tabela, respeitando a direção de cada relacionamento.',
            'De dProduto ele chega a fVendas. Com Ambas, sobe para dCliente. De dCliente, desce para todas as fatos ligadas a ele.',
            'Ache os clientes que compraram Bolo e conte os chamados desses clientes.',
          ],
          commonErrors: [
            { answer: 5, message: 'Com direção única em todo o modelo seria 5. Mas dCliente ↔ fVendas está em Ambas, e o filtro de Bolo chega a dCliente e daí a fChamados.' },
            { answer: 2, message: 'Você contou os clientes que compraram Bolo. O cartão conta chamados, e a Ana (C1) tem dois.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Para mostrar o faturamento, a equipe discute duas soluções. A: coluna calculada fVendas[Valor] = fVendas[Qtd] * RELATED ( dProduto[Preco] ) e a medida SUM ( fVendas[Valor] ). B: só a medida SUMX ( fVendas, fVendas[Qtd] * RELATED ( dProduto[Preco] ) ). Qual comparação é correta?',
          options: [
            'Só A dá o resultado certo, porque RELATED não funciona dentro de medidas',
            'Só B dá o resultado certo, porque colunas calculadas não respeitam relacionamentos',
            'As duas dão o mesmo total em qualquer visual; A guarda um valor por linha (ocupa memória e só muda na atualização), B calcula na consulta sem armazenar nada',
            'A é sempre mais lenta na consulta do que B',
          ],
          correct: 2,
          explanation:
            'Em ambos os casos o preço é buscado linha a linha e somado, então os números batem. A coluna fica armazenada no modelo (útil se for usada como filtro ou eixo); a medida não ocupa memória e é recalculada a cada visual. A escolha é de armazenamento e uso, não de resultado.',
          skills: ['pbi.column-vs-measure', 'pbi.iterators'],
          hints: [
            'Calcule mentalmente as duas para um pedido: elas multiplicam as mesmas coisas?',
            'RELATED funciona em qualquer contexto de linha: numa coluna calculada da fato ou dentro de um iterador.',
            'Se o resultado é igual, a diferença está em onde e quando o cálculo acontece e no que fica guardado.',
          ],
          commonErrors: [
            { option: 0, message: 'RELATED funciona dentro de medidas sempre que houver contexto de linha, como o criado pelo SUMX.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M5: caso aplicado em várias etapas
    // -----------------------------------------------------------------------
    {
      title: 'A Rede de Kits Lumen',
      briefing:
        'A Lumen vende kits de festa em três lojas e entrega em casa. A diretora quer um painel de maio e junho com faturamento por pedido e por entrega, por cidade e por produto. Antes da reunião, ela vai conferir cada número com você.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Num gráfico por dCalendario[Mes], qual valor [Faturamento] mostra em maio de 2025?',
          context: {
            table: {
              caption: 'fPedidos',
              columns: ['Pedido', 'ID_Loja', 'ID_Kit', 'Qtd', 'DataPedido', 'DataEntrega'],
              rows: [
                [101, 'L1', 'K1', 2, '10/05/2025', '12/05/2025'],
                [102, 'L2', 'K2', 1, '20/05/2025', '03/06/2025'],
                [103, 'L1', 'K3', 1, '28/05/2025', '01/06/2025'],
                [104, 'L3', 'K1', 3, '30/05/2025', '31/05/2025'],
                [105, 'L4', 'K2', 2, '02/06/2025', '05/06/2025'],
                [106, 'L3', 'K2', 1, '15/06/2025', '18/06/2025'],
              ],
            },
            code: {
              language: 'dax',
              source:
                'dLoja: L1 Centro (Recife), L2 Praia (Recife), L3 Ponta (Natal)\ndKit: K1 Básico 40, K2 Premium 90, K3 Festa 150\n\ndLoja 1 → * fPedidos, dKit 1 → * fPedidos (direção única)\ndCalendario[Data] → fPedidos[DataPedido] (ATIVO)\ndCalendario[Data] → fPedidos[DataEntrega] (INATIVO)\n\nFaturamento = SUMX ( fPedidos, fPedidos[Qtd] * RELATED ( dKit[Preco] ) )\nFaturamento Entregue =\nCALCULATE ( [Faturamento], USERELATIONSHIP ( fPedidos[DataEntrega], dCalendario[Data] ) )',
            },
          },
          answers: [440],
          explanation:
            'O gráfico usa o relacionamento ativo, a data do pedido. Maio tem os pedidos 101 (2 × 40 = 80), 102 (90), 103 (150) e 104 (3 × 40 = 120): 440.',
          skills: ['pbi.iterators', 'pbi.inactive-relationship'],
          hints: [
            'Primeiro decida por qual coluna de data o gráfico agrupa quando a medida não diz nada.',
            'Sem USERELATIONSHIP vale o relacionamento ativo, o da DataPedido. Depois, cada pedido vale Qtd × preço do kit.',
            'Fique com os pedidos feitos em maio e calcule Qtd × Preco de cada um com a tabela de kits.',
          ],
          commonErrors: [
            { answer: 200, message: 'Esse é o valor entregue em maio. O [Faturamento] usa o relacionamento ativo, que é o da data do pedido.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'No mesmo gráfico por mês, qual valor [Faturamento Entregue] mostra em junho de 2025?',
          context: {
            table: {
              caption: 'fPedidos',
              columns: ['Pedido', 'ID_Loja', 'ID_Kit', 'Qtd', 'DataPedido', 'DataEntrega'],
              rows: [
                [101, 'L1', 'K1', 2, '10/05/2025', '12/05/2025'],
                [102, 'L2', 'K2', 1, '20/05/2025', '03/06/2025'],
                [103, 'L1', 'K3', 1, '28/05/2025', '01/06/2025'],
                [104, 'L3', 'K1', 3, '30/05/2025', '31/05/2025'],
                [105, 'L4', 'K2', 2, '02/06/2025', '05/06/2025'],
                [106, 'L3', 'K2', 1, '15/06/2025', '18/06/2025'],
              ],
            },
            code: { language: 'text', source: 'dKit: K1 Básico 40, K2 Premium 90, K3 Festa 150\nFaturamento Entregue ativa o relacionamento de DataEntrega.' },
          },
          answers: [510],
          explanation:
            'Entregues em junho: 102 (90), 103 (150), 105 (2 × 90 = 180) e 106 (90) = 510. O pedido 105 é da loja L4, que não está em dLoja, mas o kit K2 existe em dKit, então o preço é encontrado e o valor entra no total do mês.',
          skills: ['pbi.inactive-relationship', 'pbi.iterators'],
          hints: [
            'Agora a coluna que importa é a DataEntrega.',
            'Uma loja sem cadastro não impede o pedido de ser filtrado por data: o calendário e a loja são relacionamentos diferentes.',
            'Liste os pedidos com DataEntrega em junho, calcule Qtd × Preco de cada um e some, sem esquecer o pedido da loja L4.',
          ],
          commonErrors: [
            { answer: 330, message: 'Você deixou de fora o pedido 105, da loja L4. A loja não está cadastrada, mas o kit está, e o filtro de data não depende de dLoja.' },
            { answer: 270, message: 'Esse é o faturamento de junho por data do pedido. A medida usa a DataEntrega.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Uma matriz tem dLoja[Cidade] nas linhas e dCalendario[Mes] nas colunas, com [Faturamento Entregue]. Qual valor aparece na célula Recife × junho?',
          context: {
            table: {
              caption: 'fPedidos',
              columns: ['Pedido', 'ID_Loja', 'ID_Kit', 'Qtd', 'DataPedido', 'DataEntrega'],
              rows: [
                [101, 'L1', 'K1', 2, '10/05/2025', '12/05/2025'],
                [102, 'L2', 'K2', 1, '20/05/2025', '03/06/2025'],
                [103, 'L1', 'K3', 1, '28/05/2025', '01/06/2025'],
                [104, 'L3', 'K1', 3, '30/05/2025', '31/05/2025'],
                [105, 'L4', 'K2', 2, '02/06/2025', '05/06/2025'],
                [106, 'L3', 'K2', 1, '15/06/2025', '18/06/2025'],
              ],
            },
            code: { language: 'text', source: 'dLoja: L1 Centro (Recife), L2 Praia (Recife), L3 Ponta (Natal)\ndKit: K1 Básico 40, K2 Premium 90, K3 Festa 150' },
          },
          answers: [240],
          explanation:
            'A célula combina dois filtros: Cidade = Recife (lojas L1 e L2) pelo relacionamento de dLoja e junho pela DataEntrega (ativada na medida). Atendem aos dois os pedidos 102 (90) e 103 (150): 240. O 105 foi entregue em junho, mas a L4 não está em Recife (nem em dLoja).',
          skills: ['pbi.inactive-relationship', 'pbi.filter-context'],
          hints: [
            'A célula recebe um filtro de dLoja e um de dCalendario. Cada um chega a fPedidos pelo seu caminho.',
            'O filtro de mês usa a DataEntrega, porque a medida ativa esse relacionamento. O de cidade usa dLoja normalmente.',
            'Quais lojas são de Recife? Desses pedidos, quais foram entregues em junho?',
          ],
          commonErrors: [
            { answer: 320, message: 'Esse é o faturamento de Recife por data do pedido, em maio. A célula é de junho e a medida usa a data de entrega.' },
            { answer: 420, message: 'O pedido 105 é da loja L4, que não está em dLoja. Ele não aparece na linha Recife; vai para a linha em branco.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A diretora quer saber quantas lojas venderam o Kit Premium (K2). Com um segmentador dKit[Kit] = "Premium", qual valor um cartão com DISTINCTCOUNT ( fPedidos[ID_Loja] ) mostra?',
          context: {
            table: {
              caption: 'fPedidos',
              columns: ['Pedido', 'ID_Loja', 'ID_Kit', 'Qtd', 'DataPedido', 'DataEntrega'],
              rows: [
                [101, 'L1', 'K1', 2, '10/05/2025', '12/05/2025'],
                [102, 'L2', 'K2', 1, '20/05/2025', '03/06/2025'],
                [103, 'L1', 'K3', 1, '28/05/2025', '01/06/2025'],
                [104, 'L3', 'K1', 3, '30/05/2025', '31/05/2025'],
                [105, 'L4', 'K2', 2, '02/06/2025', '05/06/2025'],
                [106, 'L3', 'K2', 1, '15/06/2025', '18/06/2025'],
              ],
            },
            code: { language: 'text', source: 'dLoja: L1 Centro (Recife), L2 Praia (Recife), L3 Ponta (Natal)\ndKit: K1 Básico, K2 Premium, K3 Festa' },
          },
          answers: [3],
          explanation:
            'Os pedidos de K2 são 102 (L2), 105 (L4) e 106 (L3): 3 lojas distintas. A contagem é feita na fato, então inclui a L4, que nem está cadastrada em dLoja. Antes de apresentar "3 lojas", vale avisar que uma delas não existe no cadastro.',
          skills: ['pbi.basic-measures', 'pbi.keys'],
          hints: [
            'A medida conta valores distintos de uma coluna da fato, não linhas de dLoja.',
            'O segmentador de kit filtra fPedidos. A contagem enxerga qualquer ID_Loja que esteja na fato, cadastrado ou não.',
            'Liste o ID_Loja dos pedidos de K2 e conte os diferentes.',
          ],
          commonErrors: [
            { answer: 2, message: 'Você deixou a L4 de fora porque ela não está em dLoja. A medida conta IDs na fato, e o pedido 105 tem L4.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Numa tabela por dLoja[Cidade], qual valor a medida Ticket = DIVIDE ( [Faturamento], COUNTROWS ( fPedidos ) ) mostra na linha Natal?',
          context: {
            table: {
              caption: 'fPedidos',
              columns: ['Pedido', 'ID_Loja', 'ID_Kit', 'Qtd', 'DataPedido', 'DataEntrega'],
              rows: [
                [101, 'L1', 'K1', 2, '10/05/2025', '12/05/2025'],
                [102, 'L2', 'K2', 1, '20/05/2025', '03/06/2025'],
                [103, 'L1', 'K3', 1, '28/05/2025', '01/06/2025'],
                [104, 'L3', 'K1', 3, '30/05/2025', '31/05/2025'],
                [105, 'L4', 'K2', 2, '02/06/2025', '05/06/2025'],
                [106, 'L3', 'K2', 1, '15/06/2025', '18/06/2025'],
              ],
            },
            code: { language: 'text', source: 'dLoja: L1 Centro (Recife), L2 Praia (Recife), L3 Ponta (Natal)\ndKit: K1 Básico 40, K2 Premium 90, K3 Festa 150' },
          },
          answers: [105],
          explanation:
            'Natal tem só a loja L3, com os pedidos 104 (3 × 40 = 120) e 106 (90). Faturamento 210, em 2 pedidos: ticket de 105. Numerador e denominador recebem o mesmo filtro de cidade.',
          skills: ['pbi.divide', 'pbi.filter-direction'],
          hints: [
            'Descubra quais lojas são de Natal e quais pedidos são dessas lojas.',
            'O filtro de Cidade chega a fPedidos e vale tanto para o faturamento quanto para a contagem de pedidos.',
            'Calcule o faturamento dos pedidos da L3 e divida pela quantidade desses pedidos.',
          ],
          commonErrors: [
            { answer: 210, message: 'Esse é o faturamento de Natal. O ticket divide esse valor pelo número de pedidos de Natal.' },
            { answer: 35, message: 'Você dividiu pelo total de pedidos (6). O COUNTROWS também recebe o filtro de Natal.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Na tabela por dLoja[Cidade], Recife mostra 320 e Natal 210, mas o total é 710 e aparece uma linha "(Em branco)". Um gerente sugere filtrar "(Em branco)" no visual para "limpar" o relatório. Qual é a melhor resposta?',
          context: { text: 'dLoja tem L1, L2 e L3. fPedidos tem um pedido da loja L4 (pedido 105, valor 180).' },
          options: [
            'Filtrar está certo: a linha em branco é um defeito visual do Power BI',
            'Trocar o relacionamento dLoja → fPedidos para Ambas, o que faz a L4 aparecer',
            'Filtrar esconderia 180 de venda real e faria o total do visual divergir dos outros relatórios; o certo é cadastrar a L4 em dLoja (ou corrigir o código na origem)',
            'Trocar SUMX por SUM resolve, porque SUM ignora lojas sem cadastro',
          ],
          correct: 2,
          explanation:
            'A linha em branco é o modelo avisando que há pedidos com chave sem par na dimensão. Esconder o aviso tira 180 do total e deixa o painel incoerente com o resto da empresa. A correção é de dados: completar a dimensão ou corrigir a chave na origem.',
          skills: ['pbi.keys', 'pbi.interpretation'],
          hints: [
            'Some 320 + 210 e compare com o total. A diferença corresponde a quê?',
            'A linha "(Em branco)" junta as linhas da fato cuja chave não existe na dimensão.',
            'Pergunte-se: filtrar resolve a causa ou só esconde o valor? Onde a causa precisa ser corrigida?',
          ],
          commonErrors: [
            { option: 0, message: 'A linha em branco não é defeito visual: ela mostra 180 de venda real de uma loja sem cadastro. Filtrá-la esconde dinheiro do total.' },
          ],
        },
      ],
    },
  ],
  exam: [
    {
      prompt: 'Em uma coluna calculada de fVendas, quando RELATED ( dProduto[Categoria] ) funciona?',
      options: [
        'Sempre, qualquer que seja o relacionamento',
        'Quando existe um caminho de relacionamentos muitos-para-um de fVendas até dProduto',
        'Só quando o relacionamento tem direção Ambas',
        'Só quando dProduto é a tabela do lado "muitos"',
      ],
      correct: 1,
      skill: 'RELATED',
      explanation: 'RELATED sobe da linha atual até o lado "um" de uma cadeia de relacionamentos muitos-para-um, onde existe um único valor para devolver.',
    },
    {
      prompt: 'A chave de dCliente tem um ID repetido. O que acontece com o relacionamento dCliente → fVendas?',
      options: [
        'Nada, o Power BI ignora a segunda linha',
        'Ele fica inativo automaticamente',
        'Ele passa a ser 1:1',
        'O lado "um" deixa de existir: o relacionamento vira muitos-para-muitos e RELATED deixa de funcionar a partir da fato',
      ],
      correct: 3,
      skill: 'Chaves e cardinalidade',
      explanation: 'O lado "um" exige valores únicos. Com duplicatas, sobra apenas a cardinalidade muitos-para-muitos.',
    },
    {
      prompt: 'Por que o Power BI deixa inativo um segundo relacionamento entre dCalendario e fVendas?',
      options: [
        'Porque o filtro teria dois caminhos possíveis entre as mesmas tabelas, o que é ambíguo',
        'Porque datas não podem ter dois relacionamentos',
        'Porque relacionamentos de data sempre são inativos',
        'Porque a fato só aceita um relacionamento no total',
      ],
      correct: 0,
      skill: 'Relacionamentos ativos e inativos',
      explanation: 'Entre duas tabelas só pode haver um caminho ativo. Os demais ficam disponíveis para medidas com USERELATIONSHIP.',
    },
    {
      prompt: 'O que USERELATIONSHIP faz?',
      options: [
        'Cria um relacionamento novo durante a consulta',
        'Apaga o relacionamento ativo do modelo',
        'Dentro de CALCULATE, ativa um relacionamento inativo que já existe, só durante aquele cálculo',
        'Muda a cardinalidade de um relacionamento',
      ],
      correct: 2,
      skill: 'USERELATIONSHIP',
      explanation: 'O relacionamento precisa existir no modelo. A função só o liga durante a avaliação da expressão.',
    },
    {
      prompt: 'Qual é a vantagem de CROSSFILTER ( ..., BOTH ) dentro de uma medida em relação a deixar o relacionamento com direção Ambas no modelo?',
      options: [
        'Nenhuma, as duas mudam o modelo',
        'A mudança de direção vale só para aquela medida; os outros visuais e segmentadores continuam com o comportamento previsível',
        'CROSSFILTER deixa o relatório mais rápido em todos os visuais',
        'CROSSFILTER cria um relacionamento novo',
      ],
      correct: 1,
      skill: 'CROSSFILTER x Ambas',
      explanation: 'Uma direção Ambas no modelo afeta tudo e pode gerar caminhos ambíguos. CROSSFILTER limita o efeito a um cálculo.',
    },
    {
      prompt: 'O relatório precisa de dois segmentadores independentes: mês do pedido e mês da entrega. Qual modelagem atende?',
      options: [
        'Dois segmentadores com a mesma dCalendario[Mes]',
        'Um relacionamento ativo e um inativo, sem nenhuma medida',
        'Uma coluna de mês na fato para cada papel, com relacionamento Ambas',
        'Duas tabelas de datas (uma por papel), cada uma com o seu relacionamento ativo',
      ],
      correct: 3,
      skill: 'Dimensões com papéis (role-playing)',
      explanation: 'Segmentadores usam sempre o caminho ativo. Para filtros independentes por papel, cada papel precisa da sua cópia da dimensão.',
    },
    {
      prompt: 'Preços variam por Loja e Produto ao mesmo tempo. Como ligar fVendas a fPrecos?',
      options: [
        'Criar uma coluna de chave combinada (Loja + Produto) nas duas tabelas e relacionar por ela',
        'Dois relacionamentos ativos, um por coluna',
        'Muitos-para-muitos por Produto',
        'Não é possível ligar essas tabelas',
      ],
      correct: 0,
      skill: 'Chaves compostas',
      explanation: 'Um relacionamento liga uma coluna de cada lado. Chaves compostas viram uma coluna só, de preferência no Power Query.',
    },
    {
      prompt: 'fVendas[DataHora] (com hora) foi relacionada a dCalendario[Data]. Por que quase todas as vendas aparecem em "(Em branco)"?',
      options: [
        'Porque dCalendario não foi marcada como tabela de datas',
        'Porque o relacionamento precisa ser bidirecional',
        'Porque o relacionamento compara o valor inteiro, com a hora; só vendas à meia-noite encontram par. É preciso relacionar por uma coluna só de data',
        'Porque o tipo Data/Hora não pode ser somado',
      ],
      correct: 2,
      skill: 'Tipos de chave',
      explanation: 'Chaves só se encontram com valores idênticos. Separe a data da hora no Power Query antes de relacionar.',
    },
    {
      prompt: 'Uma linha de fVendas tem um ID_Produto que não existe em dProduto. O que a medida SUMX ( fVendas, fVendas[Qtd] * RELATED ( dProduto[Preco] ) ) faz com ela?',
      options: [
        'Dá erro na medida inteira',
        'RELATED devolve BLANK, o produto vira BLANK e a linha não soma nada, sem nenhum aviso',
        'Usa o preço médio dos produtos',
        'Usa o preço do último produto cadastrado',
      ],
      correct: 1,
      skill: 'Integridade referencial',
      explanation: 'Linhas sem par ficam ligadas à linha em branco da dimensão. O valor some em silêncio, por isso vale conferir chaves órfãs.',
    },
    {
      prompt: 'Com direção única, qual medida mostra quantos clientes compraram, numa tabela por dProduto[Categoria]?',
      options: [
        'COUNTROWS ( dCliente )',
        'DISTINCTCOUNT ( dCliente[ID_Cliente] )',
        'COUNTROWS ( dProduto )',
        'DISTINCTCOUNT ( fVendas[ID_Cliente] )',
      ],
      correct: 3,
      skill: 'Contar através de relacionamentos',
      explanation: 'O filtro de Categoria chega a fVendas, mas não sobe até dCliente. Contar os IDs distintos na fato respeita o filtro.',
    },
  ],
  boss: {
    id: 'pbi-relationships-boss',
    kind: 'quiz',
    name: 'The Switchman',
    epithet: 'Senhor dos Desvios',
    theme: 'Relacionamentos, datas com dois papéis e chaves órfãs',
    artKey: 'knight:powerbi:REL',
    difficulty: 'medium',
    xpReward: 235,
    coinReward: 92,
    description:
      'Um cavaleiro de aço que comanda as alavancas dos viadutos. Com um puxão, ele manda o filtro de um bairro para outro, e os números do telão mudam sem que ninguém perceba.',
    lore:
      'The Switchman jura que todos os caminhos levam ao mesmo lugar. Quem confia nele vê vendas de fevereiro aparecerem em março e lojas fantasmas engordarem os totais. Ele só cede a quem sabe exatamente por qual viaduto cada filtro passou.',
    problem: `A distribuidora Faro Azul vende para lojas e despacha os pedidos dias depois. O diretor quer conferir o painel de vendas antes da reunião.

Modelo:
• dLoja 1 → * fVendas[ID_Loja], direção única.
• dCalendario[Data] → fVendas[DataPedido], ATIVO.
• dCalendario[Data] → fVendas[DataEnvio], INATIVO.
• Vendas = SUM ( fVendas[Valor] )
• Vendas Enviadas = CALCULATE ( [Vendas], USERELATIONSHIP ( fVendas[DataEnvio], dCalendario[Data] ) )

Todas as datas são de 2025. Cada resposta certa causa 20 de dano.`,
    context: {
      table: {
        caption: 'fVendas',
        columns: ['Pedido', 'DataPedido', 'DataEnvio', 'ID_Loja', 'Valor'],
        rows: [
          [1, '05/01/2025', '08/01/2025', 'L1', 100],
          [2, '20/01/2025', '02/02/2025', 'L2', 60],
          [3, '28/01/2025', '03/02/2025', 'L3', 80],
          [4, '10/02/2025', '12/02/2025', 'L1', 50],
          [5, '25/02/2025', '04/03/2025', 'L9', 40],
          [6, '03/03/2025', '05/03/2025', 'L3', 70],
        ],
      },
      code: {
        language: 'text',
        source: 'dLoja\nID_Loja | Loja       | Regiao\nL1      | Faro Cais  | Sul\nL2      | Faro Morro | Sul\nL3      | Faro Rio   | Norte',
      },
    },
    objectives: [
      {
        id: 'pbi-relationships-boss-feb-orders',
        label: 'Fevereiro pelo pedido',
        description: 'Ler um gráfico mensal pelo relacionamento ativo.',
        damage: 20,
        mode: 'answer',
        skill: 'Relacionamento ativo',
        recoveryStage: 'pbi-relationships',
        question: 'Num gráfico por dCalendario[Mes], qual valor [Vendas] mostra em fevereiro?',
        answers: [90],
        format: 'number',
      },
      {
        id: 'pbi-relationships-boss-feb-shipped',
        label: 'Fevereiro pelo envio',
        description: 'Ler o mesmo mês pelo relacionamento inativo.',
        damage: 20,
        mode: 'answer',
        skill: 'USERELATIONSHIP',
        recoveryStage: 'pbi-relationships',
        question: 'No mesmo gráfico, qual valor [Vendas Enviadas] mostra em fevereiro?',
        answers: [190],
        format: 'number',
      },
      {
        id: 'pbi-relationships-boss-south',
        label: 'O peso do Sul',
        description: 'Propagação do filtro da dimensão para a fato.',
        damage: 20,
        mode: 'answer',
        skill: 'Direção de filtro',
        recoveryStage: 'pbi-relationships',
        question: 'Numa tabela por dLoja[Regiao], qual valor [Vendas] mostra na linha Sul?',
        answers: [210],
        format: 'number',
      },
      {
        id: 'pbi-relationships-boss-ghost',
        label: 'A loja fantasma',
        description: 'Diagnosticar a linha em branco e escolher a correção.',
        damage: 20,
        mode: 'choice',
        skill: 'Integridade referencial',
        recoveryStage: 'pbi-relationships',
        question: 'A tabela por Regiao tem uma linha "(Em branco)" com 40. Qual é a causa e a correção adequada?',
        options: [
          'A direção do relacionamento está errada; trocar para Ambas faz o valor ir para a região certa',
          'O pedido 5 é da loja L9, que não existe em dLoja; é preciso cadastrar a L9 (ou corrigir o código na origem)',
          'O relacionamento de DataEnvio está inativo; basta ativá-lo',
          'O valor 40 é um erro de arredondamento e pode ser filtrado do visual',
        ],
        correct: 1,
      },
      {
        id: 'pbi-relationships-boss-switch',
        label: 'A alavanca proibida',
        description: 'Comparar duas formas de ver vendas por envio.',
        damage: 20,
        mode: 'choice',
        skill: 'Relacionamentos ativos e inativos',
        recoveryStage: 'pbi-relationships',
        question: 'Um analista propõe, em vez da medida [Vendas Enviadas], tornar ATIVO o relacionamento de DataEnvio e inativo o de DataPedido. Qual é a consequência?',
        options: [
          'Nenhuma: as duas abordagens mostram os mesmos números em todos os visuais',
          'O Power BI passa a mostrar as duas visões ao mesmo tempo',
          'Todos os visuais que usam [Vendas] por mês passam a agrupar pela data de envio; a visão por data do pedido, usada pelo comercial, deixa de existir sem uma nova medida',
          'O relacionamento de dLoja também fica inativo',
        ],
        correct: 2,
      },
    ],
    hints: [
      { title: 'Qual viaduto está aberto', cost: 10, body: 'Sem USERELATIONSHIP, o mês filtra fVendas pela DataPedido. Com ele, pela DataEnvio. Escolha a coluna antes de somar.' },
      { title: 'Lojas sem cadastro', cost: 20, body: 'Compare cada ID_Loja da fato com dLoja. Uma loja que não existe na dimensão leva o pedido para a linha "(Em branco)".' },
      { title: 'Monte os baldes', cost: 30, body: 'Separe os pedidos por mês do pedido e, em outra coluna, por mês do envio. Depois separe por região: L1 e L2 são do Sul, L3 do Norte.' },
      { title: 'Quase lá', cost: 60, body: 'Fevereiro pelo pedido: pedidos 4 e 5. Pelo envio: pedidos 2, 3 e 4. Sul: pedidos 1, 2 e 4. O pedido 5 é da L9.' },
    ],
  },
}

export default stage
