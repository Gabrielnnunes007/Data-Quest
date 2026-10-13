import type { ContentExtra } from './apply.ts'

// ---------------------------------------------------------------------------
// Tabelas de apoio das novas missões
// ---------------------------------------------------------------------------
const pharmaFlat = {
  caption: 'Planilha_Vendas (exportação do ERP, uma linha por item de nota)',
  columns: ['NF', 'Data', 'CodLoja', 'Loja', 'Cidade', 'CodProduto', 'Produto', 'Categoria', 'Qtd', 'Valor'],
  rows: [
    [5001, '2025-03-01', 'L1', 'Farma Centro', 'Recife', 'P10', 'Dipirona', 'Analgésicos', 2, 18],
    [5001, '2025-03-01', 'L1', 'Farma Centro', 'Recife', 'P22', 'Protetor Solar', 'Dermo', 1, 59],
    [5002, '2025-03-01', 'L2', 'Farma Praia', 'Olinda', 'P10', 'Dipirona', 'Analgésicos', 1, 9],
    [5003, '2025-03-02', 'L1', 'Farma Centro', 'Recife', 'P31', 'Vitamina C', 'Suplementos', 3, 45],
    [5004, '2025-03-02', 'L3', 'Farma Norte', 'Recife', 'P22', 'Protetor Solar', 'Dermo', 2, 118],
    [5004, '2025-03-02', 'L3', 'Farma Norte', 'Recife', 'P10', 'Dipirona', 'Analgésicos', 1, 9],
  ],
}

const channelOrders = {
  caption: 'Pedidos (como chegaram do marketplace)',
  columns: ['Pedido', 'Canal', 'Status', 'Valor'],
  rows: [
    [1, 'site', 'Entregue', 120],
    [2, 'App', 'Entregue', 80],
    [3, 'Site ', 'Cancelado', 60],
    [4, 'SITE', 'Entregue', 200],
    [5, 'app', 'Devolvido', 90],
    [6, 'Loja', 'Entregue', 150],
  ],
}

const sportItems = {
  caption: 'fItens (uma linha por item de pedido)',
  columns: ['Pedido', 'Cliente', 'Produto', 'Qtd', 'Preco', 'Desconto'],
  rows: [
    [101, 'Lia', 'Tênis', 1, 300, 30],
    [101, 'Lia', 'Meia', 3, 20, 0],
    [102, 'Rui', 'Camisa', 2, 80, 16],
    [103, 'Lia', 'Tênis', 1, 300, 0],
    [104, 'Sol', 'Boné', 1, 60, 6],
    [104, 'Sol', 'Camisa', 1, 80, 0],
    [105, 'Rui', 'Meia', 2, 20, 4],
  ],
}

const sportMeasures = 'Faturamento Liquido = SUMX ( fItens, fItens[Qtd] * fItens[Preco] - fItens[Desconto] )\nPedidos = DISTINCTCOUNT ( fItens[Pedido] )'

const channelSales = {
  caption: 'fVendas por dCanal[Canal] e dProduto[Categoria] (células ausentes = sem vendas)',
  columns: ['Canal', 'Categoria', 'Vendas'],
  rows: [
    ['Site', 'Celulares', 400],
    ['Site', 'Acessórios', 100],
    ['Site', 'Notebooks', 500],
    ['App', 'Celulares', 300],
    ['App', 'Acessórios', 150],
    ['Loja', 'Celulares', 200],
    ['Loja', 'Acessórios', 50],
    ['Loja', 'Notebooks', 300],
  ],
}

const semester = {
  caption: '[Vendas] por mês',
  columns: ['Mês', '2024', '2025'],
  rows: [['Jan', 200, 220], ['Fev', 180, 210], ['Mar', 240, 230], ['Abr', 210, 260], ['Mai', 250, 270], ['Jun', 230, 240]],
}

const storeSales2025 = {
  caption: 'Vendas 2025 por loja',
  columns: ['Loja', 'Regiao', 'Vendas'],
  rows: [['A', 'Norte', 520], ['B', 'Sul', 310], ['C', 'Norte', 780], ['D', 'Sul', 460], ['E', 'Norte', 610], ['F', 'Sul', 300], ['G', 'Sul', 150]],
}

const noShow = {
  caption: 'Agendamentos do trimestre por unidade',
  columns: ['Unidade', 'Agendamentos', 'Faltas'],
  rows: [['Centro', 1200, 96], ['Norte', 800, 104], ['Sul', 1000, 70], ['Oeste', 500, 30]],
}

const deliverySales = {
  caption: 'fPedidos (ligada a dCalendario por Data)',
  columns: ['Pedido', 'Data', 'Cliente', 'Bairro', 'Valor'],
  rows: [
    [1, '2025-04-03', 'Ana', 'Boa Viagem', 60],
    [2, '2025-04-10', 'Bruno', 'Casa Forte', 45],
    [3, '2025-04-18', 'Ana', 'Boa Viagem', 30],
    [4, '2025-04-25', 'Clara', 'Espinheiro', 80],
    [5, '2025-05-02', 'Bruno', 'Casa Forte', 55],
    [6, '2025-05-09', 'Davi', 'Boa Viagem', 70],
    [7, '2025-05-15', 'Ana', 'Boa Viagem', 40],
    [8, '2025-05-22', 'Eva', 'Espinheiro', 35],
    [9, '2025-05-30', 'Clara', 'Espinheiro', 90],
  ],
}

/** Two new missions per stage: an applied business case and a pitfalls mission. */
export const extra: ContentExtra = {
  missions: {
    // -----------------------------------------------------------------------
    // 1. Modelagem
    // -----------------------------------------------------------------------
    'pbi-model': [
      {
        title: 'A Planilha que Virou Cidade',
        briefing: 'A rede de farmácias Boa Saúde mandou uma única planilha gigante e quer um painel por loja e por produto até sexta. Antes de qualquer gráfico, transforme a planilha num star schema.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você vai criar a dimensão dLoja a partir da planilha. Quais colunas ela deve ter?',
            context: { table: pharmaFlat },
            options: [
              'CodLoja, Qtd e Valor',
              'CodLoja, Loja e Cidade',
              'NF, CodLoja e Data',
              'Loja, Produto e Categoria',
            ],
            correct: 1,
            explanation: 'A dimensão guarda a chave (CodLoja) e os atributos que descrevem a loja (nome e cidade), uma linha por loja. Qtd e Valor são medidas do evento e ficam na fato; Produto e Categoria descrevem outro assunto (dProduto).',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'A coluna NF (número da nota) não tem nenhum atributo para descrever: nem cliente, nem vendedor, só o número. Ela ainda é útil para contar notas e auditar. Onde ela deve ficar?',
            context: { table: pharmaFlat },
            options: [
              'Numa dimensão dNota com uma única coluna, ligada à fato',
              'Em lugar nenhum: números de nota não servem para análise',
              'Na própria fVendas, como uma "dimensão degenerada" (um identificador do evento sem tabela própria)',
              'Em dLoja, porque toda nota é emitida por uma loja',
            ],
            correct: 2,
            explanation: 'Identificadores do evento sem atributos (nota, pedido, ticket) ficam na fato como dimensão degenerada. Criar uma dimensão de uma coluna só aumenta o modelo; colocar a NF em dLoja quebraria a unicidade da chave da loja.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'O modelo ficou com fVendas (grão: item de nota) ligada a dLoja e dProduto, 1:* e direção única. Um segmentador dLoja[Cidade] = "Recife" está na página. Quantas linhas de fVendas ficam visíveis?',
            context: { table: pharmaFlat },
            answers: [5],
            explanation: 'O filtro em dLoja deixa L1 (Farma Centro) e L3 (Farma Norte), as duas em Recife, e desce para a fato: 3 linhas de L1 + 2 de L3 = 5. Só a linha da Farma Praia (Olinda) fica de fora.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Numa tabela visual com dLoja[Loja] e a medida COUNTROWS(fVendas), a página tem um segmentador dProduto[Categoria] = "Dermo". Quantas lojas aparecem na tabela?',
            context: { table: pharmaFlat, text: 'Relacionamentos: dLoja → fVendas e dProduto → fVendas, ambos 1:* com direção única.' },
            answers: [2],
            explanation: 'O filtro de Dermo vai de dProduto para fVendas e deixa as linhas do Protetor Solar (L1 e L3). A medida fica em branco para a Farma Praia, e o visual esconde linhas com medida em branco: aparecem 2 lojas. dLoja não é filtrada; quem some é a linha sem valor.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'No mês que vem, a Farma Norte (L3) vai mudar de Recife para Paulista. A diretoria quer que as vendas antigas continuem contando para Recife e as novas para Paulista. Como modelar dLoja?',
            options: [
              'Sobrescrever a Cidade de L3 para Paulista na dimensão',
              'Criar uma coluna Cidade em fVendas e apagar Cidade de dLoja',
              'Criar uma nova loja L4 manualmente e avisar os usuários para somar L3 e L4',
              'Guardar o histórico na dimensão (SCD tipo 2): uma nova linha para L3 com chave substituta própria e datas de validade, e a fato apontando para a versão vigente na data da venda',
            ],
            correct: 3,
            explanation: 'Sobrescrever (SCD tipo 1) reescreve o passado: todas as vendas antigas de L3 passariam a aparecer em Paulista. A dimensão de mudança lenta tipo 2 mantém uma linha por versão da loja, com chave substituta, e cada venda fica ligada à versão válida quando aconteceu.',
          },
        ],
      },
      {
        title: 'Rachaduras Escondidas',
        briefing: 'O modelo parece de pé, mas tem rachaduras que só aparecem quando alguém confere os números. Encontre cada uma antes que o painel desabe.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'dCalendario já filtra fVendas e fMetas, e dLoja filtra as duas fatos também. Você cria um relacionamento direto dCalendario → dLoja e o Power BI o deixa inativo (linha tracejada). Por quê?',
            options: [
              'Porque dimensões nunca podem se relacionar entre si',
              'Porque o filtro de dCalendario passaria a ter duas rotas até as fatos (direto e por dLoja), e o modelo não aceita caminhos ambíguos',
              'Porque a coluna de data tem tipo errado',
              'Porque o modelo tem mais de duas tabelas fato',
            ],
            correct: 1,
            explanation: 'Com o novo relacionamento, o filtro de dCalendario chegaria a fVendas e fMetas por duas rotas: direto e passando por dLoja. O Power BI não permite caminhos ativos ambíguos até uma tabela. O relacionamento extra fica inativo e só é usado com USERELATIONSHIP numa medida. Na maioria dos casos, o certo é nem criar esse atalho.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'No Power Query, dCliente passou por "Remover Duplicatas" e ainda tem as chaves "ab12" e "AB12" como clientes diferentes. Ao carregar, o relacionamento com fVendas não fica 1:* porque a coluna "não tem valores exclusivos". O que explica?',
            options: [
              'O Power Query compara texto diferenciando maiúsculas e minúsculas, mas o mecanismo do modelo não: para o modelo, "ab12" e "AB12" são o mesmo valor, repetido',
              'Remover Duplicatas só funciona em colunas numéricas',
              'O relacionamento exige que a chave seja do tipo número',
              'fVendas tem chaves que não existem em dCliente',
            ],
            correct: 0,
            explanation: 'Essa é uma diferença clássica entre as camadas: M diferencia maiúsculas, o modelo (VertiPaq/DAX) não. Padronize a chave (Text.Upper e Text.Trim) antes de remover duplicatas, ou descubra na origem se são mesmo clientes diferentes.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'fVendas tem DataPedido e DataEnvio. Só o relacionamento dCalendario[Data] → fVendas[DataPedido] está ativo; o de DataEnvio está inativo. O gerente de logística montou um gráfico por mês de dCalendario com a soma de Valor achando que vê os envios. Qual valor aparece em março de 2025?',
            context: {
              table: {
                caption: 'fVendas',
                columns: ['Pedido', 'DataPedido', 'DataEnvio', 'Valor'],
                rows: [[1, '2025-02-27', '2025-03-02', 100], [2, '2025-03-05', '2025-03-06', 80], [3, '2025-03-30', '2025-04-01', 50], [4, '2025-02-10', '2025-02-12', 70]],
              },
            },
            answers: [130],
            explanation: 'O gráfico usa o relacionamento ativo, ou seja, a data do pedido: pedidos 2 e 3 = 80 + 50 = 130. Por envio, março teria 100 + 80 = 180. Para ver envios, é preciso uma medida com USERELATIONSHIP (ou uma dimensão de data de envio).',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'O modelo tem fVendas e fDevolucoes, as duas ligadas a dProduto. Um segmentador de Categoria foi criado com a coluna fVendas[Categoria] (que alguém deixou na fato). O gráfico de devoluções não reage ao segmentador. Qual é a correção?',
            options: [
              'Mudar todos os relacionamentos para direção Ambas',
              'Criar uma coluna Categoria também em fDevolucoes e um segundo segmentador',
              'Usar dProduto[Categoria] no segmentador, já que a dimensão compartilhada filtra as duas fatos, e ocultar ou remover a coluna da fato',
              'Relacionar fVendas com fDevolucoes por Categoria',
            ],
            correct: 2,
            explanation: 'Um filtro numa coluna da fato fica preso naquela fato. Segmentadores devem usar colunas das dimensões, que propagam o filtro para todas as fatos ligadas a elas.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'dGerente tem uma linha por par loja-gerente e foi ligada a fVendas por Loja com cardinalidade muitos-para-muitos (dGerente filtra fVendas). Numa tabela por dGerente[Gerente] com a soma de Valor, qual valor aparece na linha TOTAL?',
            context: {
              table: {
                caption: 'fVendas',
                columns: ['Loja', 'Valor'],
                rows: [['L1', 200], ['L2', 300], ['L3', 150], ['L1', 100]],
              },
              text: 'dGerente (Loja, Gerente): L1 Ana; L1 Bia; L2 Bia; L3 Caio.',
            },
            answers: [750],
            explanation: 'As linhas mostram Ana 300 (L1), Bia 600 (L1 + L2) e Caio 150, que somam 1050, porque L1 é contada para dois gerentes. O total não soma as linhas: ele avalia a medida sem filtro de gerente e mostra as vendas reais, 750. Com muitos-para-muitos, as linhas se sobrepõem e o total não "fecha".',
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // 2. Power Query
    // -----------------------------------------------------------------------
    'pbi-power-query': [
      {
        title: 'O Lote dos Canais Tortos',
        briefing: 'O e-commerce quer o faturamento entregue por canal, com o responsável de cada um. O arquivo do marketplace chegou com o canal escrito de seis jeitos diferentes.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Você aplica, na coluna Canal, Aparar (Text.Trim) e depois Colocar Cada Palavra em Maiúscula (Text.Proper). Quantos valores distintos Canal passa a ter?',
            context: { table: channelOrders },
            answers: [3],
            explanation: 'Antes eram 6 grafias diferentes. Depois de tirar o espaço do fim e padronizar a caixa, sobram Site, App e Loja: 3 valores.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Depois da padronização, você filtra Status = "Entregue" e agrupa por Canal com a soma de Valor. Qual é o total do canal Site?',
            context: { table: channelOrders },
            answers: [320],
            explanation: 'Entregues no Site: pedidos 1 (120) e 4 (200) = 320. O pedido 3 também é do Site, mas foi cancelado. Sem a padronização, "site" e "SITE" virariam dois grupos de 120 e 200.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Você mescla a tabela agrupada (Site 320, App 80, Loja 150) com dCanal usando Junção Externa Esquerda e expande Responsavel. Qual é a soma de Valor das linhas que ficaram com Responsavel = null?',
            context: { text: 'dCanal (Canal, Responsavel): Site Marina; App Rafael; Marketplace Joana.' },
            answers: [150],
            explanation: 'A externa esquerda mantém todas as linhas da tabela agrupada. Loja não existe em dCanal, então fica com Responsavel = null: 150. Marketplace não aparece, porque não está na primeira tabela.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Qual código M faz o agrupamento por Canal com a soma de Valor numa coluna Total?',
            options: [
              'Table.Group(Filtrado, {"Canal"}, {{"Total", List.Sum([Valor])}})',
              'Table.AddColumn(Filtrado, "Total", each List.Sum([Valor]))',
              'Table.Group(Filtrado, {"Canal"}, {{"Total", each List.Sum([Valor]), type number}})',
              'Table.SelectRows(Filtrado, each List.Sum([Valor]))',
            ],
            correct: 2,
            explanation: 'Table.Group recebe as colunas de agrupamento e uma lista de agregações {nome, função, tipo}. O "each" cria a função que roda em cada grupo, onde [Valor] é a lista de valores do grupo. Sem "each", [Valor] não tem a quem se referir; AddColumn age linha a linha, sem agrupar.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Um colega quer carregar no modelo só a tabela agrupada por Canal, "porque fica menor". O que se perde com isso?',
            options: [
              'Nada: o total por canal é tudo o que o relatório vai precisar',
              'O grão: o modelo deixa de ter pedidos, status e datas, e qualquer pergunta nova (por mês, por status, ticket médio) exige refazer a consulta. O melhor é carregar a tabela no grão do pedido e agregar com medidas',
              'Apenas a formatação dos números',
              'A possibilidade de usar segmentadores de Canal',
            ],
            correct: 1,
            explanation: 'Agregar no Power Query fixa o grão da fato no nível mais alto. As medidas DAX agregam na hora, então a fato deve ficar no menor grão útil (aqui, o pedido); agregações prévias só se justificam por volume muito grande.',
          },
        ],
      },
      {
        title: 'Venenos Silenciosos',
        briefing: 'Algumas etapas da destilaria não dão erro: elas só envenenam os dados em silêncio. Prove cada poção antes de mandá-la para cima.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'O marketing quer só os clientes com e-mail e alguém aplicou a etapa abaixo. Quantas linhas sobram?',
            context: {
              table: {
                caption: 'Clientes (null = valor nulo; "" = texto vazio)',
                columns: ['Cliente', 'Email'],
                rows: [['Ana', 'ana@x.com'], ['Bruno', null], ['Carla', '""'], ['Davi', 'davi@x.com'], ['Eva', '""'], ['Fábio', null], ['Gil', 'gil@x.com']],
              },
              code: { language: 'text', source: 'ComEmail = Table.SelectRows(Fonte, each [Email] <> null)' },
            },
            answers: [5],
            explanation: 'Texto vazio não é null. O filtro tira Bruno e Fábio, mas Carla e Eva continuam, com e-mail vazio: 5 linhas, só 3 com e-mail de verdade. O filtro certo é each [Email] <> null and Text.Trim([Email]) <> "".',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Você cria Total = [Qtd] * [Preco] e depois agrupa a tabela inteira com a soma de Total (List.Sum). Qual valor aparece?',
            context: {
              table: {
                caption: 'Itens',
                columns: ['Produto', 'Qtd', 'Preco'],
                rows: [['A', 2, 10], ['B', null, 25], ['C', 3, null], ['D', 1, 40]],
              },
              code: { language: 'text', source: 'ComTotal = Table.AddColumn(Fonte, "Total", each [Qtd] * [Preco], type number)' },
            },
            answers: [60],
            explanation: 'Em M, qualquer conta com null dá null: B e C ficam com Total = null. List.Sum ignora os nulls e soma 20 + 40 = 60, sem erro nem aviso. Dois produtos sumiram do total em silêncio; trate os nulls (com a regra do negócio) antes de calcular.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'O ERP exporta datas no padrão brasileiro (dd/mm/aaaa), mas o arquivo do Power BI está com a localidade Inglês (Estados Unidos). Você aplica Alterar Tipo > Data sem escolher localidade. Quantas linhas ficam com uma data de abril de 2025?',
            context: {
              table: {
                caption: 'Vendas (Data como texto)',
                columns: ['Venda', 'Data', 'Valor'],
                rows: [[1, '03/04/2025', 100], [2, '15/04/2025', 80], [3, '01/04/2025', 60], [4, '12/03/2025', 90]],
              },
            },
            answers: [0],
            explanation: 'Em inglês dos EUA a ordem é mês/dia: 03/04 vira 4 de março, 01/04 vira 4 de janeiro, 12/03 vira 3 de dezembro e 15/04 vira erro (não existe mês 15). Nenhuma fica em abril, embora três sejam de abril. Use Alterar Tipo > Usando Localidade com Português (Brasil).',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'A coluna Valor chegou como texto. Você muda o tipo para Número Decimal e, para "limpar" os erros que apareceram, usa Remover Erros. O financeiro diz que são 6 pedidos. Quantas linhas chegam ao modelo?',
            context: {
              table: {
                caption: 'Pedidos (Valor como texto)',
                columns: ['Pedido', 'Valor'],
                rows: [[1, '120'], [2, '85'], [3, 'N/D'], [4, '200'], [5, '-'], [6, '45']],
              },
            },
            answers: [4],
            explanation: '"N/D" e "-" não viram número e geram erro. Remover Erros apaga a linha inteira: os pedidos 3 e 5 somem de qualquer contagem. Se o pedido existe e só o valor é desconhecido, use Substituir Erros (por null) e mantenha a linha.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'A coluna Tamanho tem os valores P, M, G e GG. Você usa Substituir Valores trocando "G" por "Grande", sem marcar "Corresponder ao conteúdo da célula inteira". O que aparece na linha que tinha GG?',
            options: ['GG', 'Grande', 'GrandeGrande', 'null'],
            correct: 2,
            explanation: 'Sem a opção de célula inteira, a substituição é de trecho de texto (Replacer.ReplaceText): cada "G" dentro do valor é trocado, e GG vira GrandeGrande. Para códigos curtos, marque a correspondência da célula inteira ou use uma tabela de-para mesclada.',
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // 3. DAX básico
    // -----------------------------------------------------------------------
    'pbi-dax-basics': [
      {
        title: 'O Placar da Vitrine',
        briefing: 'A gerente da loja de esportes Vitrine quer quatro números no topo do painel: faturamento líquido, ticket, itens por pedido e desconto. Ela vai conferir cada um na calculadora.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Qual valor um cartão sem filtros mostra para [Faturamento Liquido]?',
            context: { table: sportItems, code: { language: 'dax', source: sportMeasures } },
            answers: [944],
            explanation: 'SUMX calcula cada linha: 270, 60, 144, 300, 54, 80 e 36. Somando: 944 (bruto de 1000 menos 56 de desconto).',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Com Ticket = DIVIDE([Faturamento Liquido], [Pedidos]), qual é o ticket no cartão sem filtros? (2 casas)',
            context: { table: sportItems, code: { language: 'dax', source: sportMeasures } },
            answers: [188.8],
            explanation: 'A fato tem 7 linhas, mas só 5 pedidos distintos (101 a 105). 944 / 5 = 188,80. Com COUNTROWS no denominador, o "ticket" seria por item de pedido, não por pedido.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Qual valor um cartão mostra para [Itens por Pedido]? (1 casa)',
            context: {
              table: sportItems,
              code: { language: 'dax', source: `${sportMeasures}\nItens por Pedido = DIVIDE ( SUM ( fItens[Qtd] ), [Pedidos] )` },
            },
            answers: [2.2],
            explanation: 'Quantidades: 1 + 3 + 2 + 1 + 1 + 1 + 2 = 11 itens em 5 pedidos. 11 / 5 = 2,2.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Numa tabela por Cliente, qual valor [% Desconto] mostra na linha de Lia, em % com 2 casas?',
            context: {
              table: sportItems,
              code: { language: 'dax', source: '% Desconto =\nDIVIDE (\n    SUM ( fItens[Desconto] ),\n    SUMX ( fItens, fItens[Qtd] * fItens[Preco] )\n)' },
            },
            answers: [4.55],
            explanation: 'Lia tem 3 linhas: bruto 300 + 60 + 300 = 660 e desconto 30 + 0 + 0 = 30. 30 / 660 = 4,55%. O denominador precisa ser o bruto (antes do desconto), calculado linha a linha.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Um estagiário criou Media por Linha = AVERAGEX(fItens, fItens[Qtd] * fItens[Preco] - fItens[Desconto]) e chamou de "ticket médio". Qual valor ela mostra no cartão? (2 casas)',
            context: { table: sportItems },
            answers: [134.86],
            explanation: 'AVERAGEX faz a média por linha da tabela iterada, e a linha de fItens é o item, não o pedido: 944 / 7 = 134,86. O ticket verdadeiro (por pedido) é 188,80. O grão da tabela que você itera define o que a média significa.',
          },
        ],
      },
      {
        title: 'Contas que Enganam',
        briefing: 'Na Casa das Medidas, as fórmulas mais perigosas são as que não dão erro. Cada uma destas devolve um número plausível, e nem sempre o que você espera.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Qual valor um cartão mostra para [Abertos]?',
            context: {
              table: {
                caption: 'fChamados (vazio = sem data)',
                columns: ['Chamado', 'DataAbertura', 'DataFechamento'],
                rows: [[1, '2025-06-02', '2025-06-03'], [2, '2025-06-02', null], [3, '2025-06-04', '2025-06-04'], [4, '2025-06-05', '2025-06-09'], [5, '2025-06-06', null], [6, '2025-06-06', '2025-06-07']],
              },
              code: { language: 'dax', source: 'Abertos = COUNTROWS ( fChamados ) - COUNT ( fChamados[DataFechamento] )' },
            },
            answers: [2],
            explanation: 'COUNTROWS conta as 6 linhas; COUNT conta só os valores não vazios da coluna (4 datas de fechamento). 6 − 4 = 2 chamados abertos. COUNT e COUNTROWS só coincidem quando a coluna não tem vazios.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Qual valor um cartão mostra para AVERAGE(fPesquisa[Nota])?',
            context: {
              table: {
                caption: 'fPesquisa (vazio = cliente não respondeu)',
                columns: ['Cliente', 'Nota'],
                rows: [['Ana', 10], ['Bruno', null], ['Carla', 8], ['Davi', 0], ['Eva', null], ['Fábio', 6]],
              },
            },
            answers: [6],
            explanation: 'AVERAGE ignora vazios, mas o zero é um valor e entra na conta: (10 + 8 + 0 + 6) / 4 = 6. Se os vazios tivessem virado 0 no Power Query, a média cairia para 4.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Qual valor um cartão sem filtros mostra para [Margem Media], em %?',
            context: {
              table: {
                caption: 'fVendas (uma linha por loja)',
                columns: ['Loja', 'Valor', 'Lucro'],
                rows: [['A', 1000, 100], ['B', 200, 60], ['C', 800, 40]],
              },
              code: { language: 'dax', source: 'Margem Media = AVERAGEX ( fVendas, DIVIDE ( fVendas[Lucro], fVendas[Valor] ) )' },
            },
            answers: [15],
            explanation: 'Margens por linha: 10%, 30% e 5%; a média simples dá 15%. Mas a empresa lucrou 200 sobre 2000 vendidos: a margem real é 10%. Média de percentuais dá o mesmo peso à loja pequena B; use DIVIDE(SUM(Lucro), SUM(Valor)).',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'A medida Var Meta = ([Vendas] - [Meta]) / [Meta] mostra "Infinito" na linha de uma loja nova, que ainda não tem meta cadastrada (Meta em branco). Qual é a correção?',
            options: [
              'Trocar por DIVIDE([Vendas] - [Meta], [Meta]), que devolve BLANK quando o denominador é zero ou vazio',
              'Formatar a coluna como porcentagem',
              'Trocar o operador / por *',
              'Transformar a medida em coluna calculada',
            ],
            correct: 0,
            explanation: 'No operador /, BLANK no denominador é tratado como zero, e número / 0 dá infinito. DIVIDE trata esse caso e devolve BLANK (ou um valor alternativo no 3º argumento).',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'A coluna Cliente chegou do Power Query sem padronização de maiúsculas. Qual valor DISTINCTCOUNT(fVendas[Cliente]) mostra?',
            context: {
              table: {
                caption: 'fVendas',
                columns: ['Pedido', 'Cliente', 'Valor'],
                rows: [[1, 'Ana', 50], [2, 'ana', 30], [3, 'Bruno', 70], [4, 'BRUNO', 20], [5, 'Carla', 40]],
              },
            },
            answers: [3],
            explanation: 'O mecanismo do modelo não diferencia maiúsculas: "Ana" e "ana" viram o mesmo valor (exibido com a primeira grafia carregada). São 3 clientes para o DAX, embora o Power Query enxergue 5 textos diferentes. Padronize a caixa na origem para não depender disso.',
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // 4. CALCULATE
    // -----------------------------------------------------------------------
    'pbi-calculate': [
      {
        title: 'O Veredito dos Canais',
        briefing: 'A loja de eletrônicos Volt quer saber quanto o digital pesa no negócio e quais categorias carregam cada canal. O tribunal precisa de cinco sentenças precisas.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Qual valor um cartão sem filtros mostra para [Vendas Online]?',
            context: {
              table: channelSales,
              code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nVendas Online = CALCULATE ( [Vendas], dCanal[Canal] IN { "Site", "App" } )' },
            },
            answers: [1450],
            explanation: 'Site (400 + 100 + 500 = 1000) + App (300 + 150 = 450) = 1450. O IN funciona como um OU dentro da mesma coluna.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Numa matriz Canal × Categoria, qual valor [% Canal] mostra na célula App × Acessórios, em %?',
            context: {
              table: channelSales,
              code: { language: 'dax', source: '% Canal = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dCanal ) ) )' },
            },
            answers: [50],
            explanation: 'ALL(dCanal) remove só o filtro de canal; o de Acessórios continua. Denominador: Acessórios em todos os canais = 100 + 150 + 50 = 300. 150 / 300 = 50%.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Um gráfico por Categoria usa [% Geral] e a página tem um segmentador dCanal[Canal] com Site e App selecionados. Qual valor aparece na barra Notebooks, em %?',
            context: {
              table: channelSales,
              code: { language: 'dax', source: '% Geral = DIVIDE ( [Vendas], CALCULATE ( [Vendas], REMOVEFILTERS () ) )' },
            },
            answers: [25],
            explanation: 'O numerador respeita o segmentador: Notebooks no Site e no App = 500 (o App não vende notebooks). O denominador remove TODOS os filtros, inclusive o do segmentador: 2000. 500 / 2000 = 25%. Se a ideia fosse o % dentro da seleção, o denominador seria outro.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Numa tabela por Canal, qual valor [Vendas Categorias Fortes] mostra na linha Site?',
            context: {
              table: channelSales,
              code: { language: 'dax', source: 'Vendas Categorias Fortes =\nCALCULATE (\n    [Vendas],\n    FILTER ( ALL ( dProduto[Categoria] ), [Vendas] > 400 )\n)' },
            },
            answers: [500],
            explanation: 'FILTER percorre as categorias, e [Vendas] é avaliada para cada uma no contexto da linha (Site): Celulares 400 (não é > 400), Acessórios 100, Notebooks 500. Só Notebooks passa: 500. No total geral, passariam Celulares (900) e Notebooks (800).',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'A gerente agora quer o peso de cada categoria DENTRO do canal. Numa matriz Canal × Categoria, qual valor a medida abaixo mostra na célula Loja × Celulares, em % com 2 casas?',
            context: {
              table: channelSales,
              code: { language: 'dax', source: '% no Canal = DIVIDE ( [Vendas], CALCULATE ( [Vendas], REMOVEFILTERS ( dProduto ) ) )' },
            },
            answers: [36.36],
            explanation: 'REMOVEFILTERS(dProduto) apaga o filtro de categoria e mantém o de canal: o denominador é o total da Loja, 200 + 50 + 300 = 550. 200 / 550 = 36,36%.',
          },
        ],
      },
      {
        title: 'Sentenças Erradas',
        briefing: 'Os juízes novatos do tribunal escreveram medidas que parecem certas e condenam os números errados. Revise cada sentença.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'A medida abaixo foi colocada numa tabela que tem SÓ a coluna dLoja[Cidade] (Regiao não está no visual). Qual valor ela mostra na linha Salvador, em %?',
            context: {
              table: {
                caption: 'Vendas por cidade (dLoja tem uma linha por cidade)',
                columns: ['Regiao', 'Cidade', 'Vendas'],
                rows: [['Nordeste', 'Recife', 400], ['Nordeste', 'Salvador', 600], ['Sudeste', 'Rio', 1000], ['Sudeste', 'BH', 500]],
              },
              code: { language: 'dax', source: '% do Total = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Regiao] ) ) )' },
            },
            answers: [100],
            explanation: 'ALL remove o filtro de Regiao, mas o filtro que o visual aplica é em Cidade, e ele continua: o denominador também é Salvador (600). Todas as linhas mostram 100%. Remova o filtro da coluna que está no visual, ou a tabela inteira: ALL(dLoja).',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Alguém criou em dCliente a COLUNA CALCULADA TotalGasto = SUM ( fVendas[Valor] ). Qual valor aparece na linha de Bia? (dCliente → fVendas, 1:*)',
            context: {
              table: {
                caption: 'fVendas',
                columns: ['Pedido', 'Cliente', 'Valor'],
                rows: [[1, 'Ana', 100], [2, 'Bia', 50], [3, 'Ana', 30], [4, 'Caio', 70]],
              },
            },
            answers: [250],
            explanation: 'Coluna calculada tem contexto de linha, mas não de filtro: SUM vê a fato inteira e todas as linhas mostram 250. Com CALCULATE ( SUM ( fVendas[Valor] ) ), a transição de contexto transforma a linha de Bia em filtro e o resultado seria 50.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'A medida Vendas VIP = CALCULATE ( [Vendas], [Vendas] > 1000 ) não é aceita pelo Power BI. Qual reescrita calcula as vendas dos clientes que compraram mais de 1000?',
            options: [
              'CALCULATE ( [Vendas], dCliente[Cliente] > 1000 )',
              'CALCULATE ( [Vendas] > 1000 )',
              'IF ( [Vendas] > 1000, [Vendas] )',
              'CALCULATE ( [Vendas], FILTER ( VALUES ( dCliente[Cliente] ), [Vendas] > 1000 ) )',
            ],
            correct: 3,
            explanation: 'Filtros booleanos no CALCULATE só aceitam condições sobre colunas, não sobre medidas. Para filtrar por uma medida, itere uma tabela com FILTER: para cada cliente, [Vendas] é avaliada (transição de contexto) e só os acima de 1000 ficam. O IF testaria o total do contexto, não cada cliente.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Numa tabela por dLoja[Regiao], qual valor [Vendas Grandes] mostra na linha Norte? (dLoja → fVendas, 1:*)',
            context: {
              table: {
                caption: 'fVendas (com a região de cada loja)',
                columns: ['Pedido', 'Regiao', 'Valor'],
                rows: [[1, 'Norte', 120], [2, 'Norte', 80], [3, 'Sul', 200], [4, 'Sul', 90], [5, 'Leste', 150]],
              },
              code: { language: 'dax', source: 'Vendas Grandes =\nCALCULATE ( [Vendas], FILTER ( ALL ( fVendas ), fVendas[Valor] > 100 ) )' },
            },
            answers: [470],
            explanation: 'ALL(fVendas) como filtro remove os filtros da fato e de todas as tabelas que ela "enxerga" pelos relacionamentos (a tabela expandida), incluindo dLoja. O filtro de Norte some e toda linha mostra 120 + 200 + 150 = 470. O certo é o filtro de coluna: CALCULATE([Vendas], fVendas[Valor] > 100), que dá 120 no Norte.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'dProduto tem 10 produtos. Com um segmentador Ano = 2025, uma tabela por dProduto[Produto] com [Vendas] mostra 4 linhas (só os vendidos em 2025). Você acrescenta a medida abaixo na mesma tabela. Quantas linhas a tabela passa a ter?',
            context: { code: { language: 'dax', source: 'Vendas Todos Produtos = CALCULATE ( [Vendas], ALL ( dProduto ) )' } },
            answers: [10],
            explanation: 'O visual esconde só as linhas em que TODAS as medidas estão em branco. A nova medida ignora o filtro de produto e mostra o total de 2025 em cada linha, inclusive nos 6 produtos sem venda: as 10 aparecem. Medidas que nunca ficam em branco "explodem" tabelas e matrizes.',
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // 5. Inteligência de tempo
    // -----------------------------------------------------------------------
    'pbi-time': [
      {
        title: 'O Relógio do Semestre',
        briefing: 'O diretor comercial vai apresentar o primeiro semestre ao conselho e quer acumulados, comparações com 2024 e uma janela móvel, todos conferidos.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Qual valor [Vendas YTD] mostra em maio de 2025?',
            context: { table: semester, code: { language: 'dax', source: 'Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )' } },
            answers: [1190],
            explanation: 'Acumulado de janeiro a maio de 2025: 220 + 210 + 230 + 260 + 270 = 1190.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Qual é o [YTD vs LY %] em maio de 2025, em % com 2 casas?',
            context: {
              table: semester,
              code: { language: 'dax', source: 'Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )\nVendas YTD LY = CALCULATE ( [Vendas YTD], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYTD vs LY % = DIVIDE ( [Vendas YTD] - [Vendas YTD LY], [Vendas YTD LY] )' },
            },
            answers: [10.19],
            explanation: 'YTD 2025 até maio = 1190. YTD 2024 até maio = 200 + 180 + 240 + 210 + 250 = 1080. (1190 − 1080) / 1080 = 10,19%.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Qual valor [Vendas QTD] mostra em maio de 2025?',
            context: { table: semester, code: { language: 'dax', source: 'Vendas QTD = TOTALQTD ( [Vendas], dCalendario[Data] )' } },
            answers: [530],
            explanation: 'Maio fica no 2º trimestre, que começa em abril: 260 + 270 = 530.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Qual valor [Vendas 3M] mostra em junho de 2025?',
            context: {
              table: semester,
              code: { language: 'dax', source: 'Vendas 3M =\nCALCULATE (\n    [Vendas],\n    DATESINPERIOD ( dCalendario[Data], MAX ( dCalendario[Data] ), -3, MONTH )\n)' },
            },
            answers: [770],
            explanation: 'A janela parte do último dia de junho e volta 3 meses: abril, maio e junho de 2025 = 260 + 270 + 240 = 770.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'O conselho quer saber em quantos meses de 2025 (jan a jun) o [YoY %] ficou ACIMA de 10%. Quantos?',
            context: {
              table: semester,
              code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )' },
            },
            answers: [2],
            explanation: 'YoY por mês: Jan 10,00%, Fev 16,67%, Mar −4,17%, Abr 23,81%, Mai 8,00%, Jun 4,35%. Acima de 10%: fevereiro e abril. Janeiro fica exatamente em 10% e não conta.',
          },
        ],
      },
      {
        title: 'Horas Traiçoeiras',
        briefing: 'Na Torre do Relógio, os ponteiros às vezes enganam: anos bissextos, períodos pela metade e totais que ninguém sabe ler. Acerte a hora em cada um.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Num gráfico por mês, qual valor [Vendas LY] mostra em fevereiro de 2025?',
            context: {
              text: 'Vendas de fevereiro de 2024: R$ 560 nos dias 1 a 28 e R$ 20 no dia 29/02/2024.\nVendas de fevereiro de 2025: R$ 600.',
              code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )' },
            },
            answers: [580],
            explanation: 'Quando o contexto é o mês completo, o deslocamento de um ano devolve o mês completo do ano anterior, incluindo o dia 29: 560 + 20 = 580. Não existe 29/02/2025, mas o mês inteiro de fevereiro de 2024 entra.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Uma matriz por mês, filtrada para Ano = 2025 e meses de janeiro a março, mostra [YoY %]. Qual valor aparece na linha TOTAL, em %?',
            context: {
              table: { caption: '[Vendas] por mês', columns: ['Mês', '2024', '2025'], rows: [['Jan', 100, 150], ['Fev', 200, 180], ['Mar', 300, 330]] },
              code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )' },
            },
            answers: [10],
            explanation: 'As linhas mostram 50%, −10% e 10% (média simples de 16,67%). Mas o total recalcula a medida no trimestre: (660 − 600) / 600 = 10%. Percentuais não se somam nem se tiram média: o total compara os totais.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Hoje é 1º de julho de 2025 e as vendas estão carregadas até 30/06/2025. Um cartão com filtro Ano = 2025 mostra [YoY %]. Qual valor ele exibe, em % com 2 casas?',
            context: {
              table: {
                caption: '[Vendas] por mês',
                columns: ['Mês', '2024', '2025'],
                rows: [['Jan', 220, 230], ['Fev', 210, 220], ['Mar', 230, 240], ['Abr', 240, 250], ['Mai', 250, 240], ['Jun', 260, 250], ['Jul', 240, null], ['Ago', 230, null], ['Set', 250, null], ['Out', 240, null], ['Nov', 250, null], ['Dez', 280, null]],
              },
              code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )' },
            },
            answers: [-50.69],
            explanation: 'O filtro é o ano de 2025 inteiro, então [Vendas LY] traz 2024 inteiro (2900), enquanto 2025 só tem seis meses (1430): (1430 − 2900) / 2900 = −50,69%. Comparando períodos equivalentes (jan a jun de 2024 = 1410), o crescimento real é +1,42%. Limite o LY à última data com vendas.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'A loja fecha aos domingos e feriados: em março de 2025 vendeu R$ 620 em 20 dias de funcionamento. Qual valor [Media Diaria] mostra em março de 2025?',
            context: { code: { language: 'dax', source: 'Media Diaria = DIVIDE ( [Vendas], COUNTROWS ( dCalendario ) )' } },
            answers: [20],
            explanation: 'dCalendario tem todos os dias, então o denominador é 31: 620 / 31 = 20. Se a pergunta for "por dia de funcionamento", o denominador é DISTINCTCOUNT(fVendas[Data]) = 20 e o resultado é 31. Os dois estão certos; o erro é não deixar claro qual dos dois o cartão mostra.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'dCalendario vai de 01/01/2024 a 31/12/2026 (para já ter o ano que vem), e as vendas vão até 30/06/2025. Um cartão SEM nenhum filtro de data mostra [Vendas YTD] = TOTALYTD([Vendas], dCalendario[Data]). O que ele exibe?',
            options: [
              'O acumulado de 2025 até 30/06',
              'O total de todas as vendas',
              'Em branco, porque sem filtro o YTD é calculado no ano da última data do calendário (2026), que não tem vendas',
              'Um erro de calendário incompleto',
            ],
            correct: 2,
            explanation: 'Sem filtro, o contexto tem todas as datas, e o YTD usa a última delas (31/12/2026): acumula 2026, que está vazio. Filtre o cartão por ano, ou limite o calendário/medida à última data com vendas.',
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // 6. Visuais
    // -----------------------------------------------------------------------
    'pbi-visuals': [
      {
        title: 'O Telão da Diretoria Regional',
        briefing: 'A diretora regional quer uma página para acompanhar lojas e metas, com um clique que leva ao detalhe. Monte cada telão e confira o que ele vai mostrar.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'A diretora quer comparar Vendas e Meta de 7 lojas e ver rápido quem ficou abaixo. Qual visual?',
            options: [
              'Sete medidores (gauges), um por loja',
              'Gráfico de pizza com as vendas das lojas',
              'Gráfico de barras por loja com Vendas e Meta lado a lado (ou a meta como marcador), ordenado pelo atingimento',
              'Mapa com bolhas por loja',
            ],
            correct: 2,
            explanation: 'Barras na mesma base deixam comparar vendas e meta por comprimento, e a ordenação põe as lojas abaixo da meta juntas. Sete medidores ocupam a página toda e dificultam comparar uma loja com outra.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Uma tabela de Vendas por Loja tem filtro de nível de visual Superior N = 3 por Vendas. Qual valor aparece na linha TOTAL?',
            context: { table: storeSales2025 },
            answers: [1910],
            explanation: 'As 3 maiores são C (780), E (610) e A (520). O filtro Superior N vale para o visual inteiro, e o total soma só as lojas que ficaram: 1910.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'A página principal tem um segmentador Ano = 2025. A diretora clica com o botão direito na loja D e escolhe Drill through > "Detalhe da Loja", página que tem Loja como campo de drill through e "Manter todos os filtros" ativado. Qual valor o cartão de Vendas mostra no detalhe?',
            context: {
              table: { caption: 'fVendas da loja D', columns: ['Loja', 'Ano', 'Vendas'], rows: [['D', 2024, 300], ['D', 2025, 460]] },
            },
            answers: [460],
            explanation: 'O drill through leva o filtro Loja = D e, com "Manter todos os filtros", também o segmentador Ano = 2025 da página de origem: 460. Desativando a opção, só a loja seria filtrada e o cartão mostraria 760.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'A diretora também quer ver a tendência mensal de cada uma das 4 regiões e comparar os formatos das curvas, sem um "espaguete" de linhas sobrepostas. Qual recurso?',
            options: [
              'Pequenos múltiplos: um mesmo gráfico de linhas repetido por região, com eixos alinhados',
              'Um gráfico de pizza por mês',
              'Um gráfico de linhas com eixo secundário para cada região',
              'Uma tabela com 48 células',
            ],
            correct: 0,
            explanation: 'Pequenos múltiplos repetem o gráfico para cada categoria com a mesma escala, o que permite comparar formas e níveis sem sobreposição.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'A mesma tabela com Superior N = 3 por Vendas está agora numa página com um segmentador Regiao = "Sul". Qual valor aparece na linha TOTAL?',
            context: { table: storeSales2025 },
            answers: [1070],
            explanation: 'O Superior N é calculado depois dos outros filtros: entre as lojas do Sul (B 310, D 460, F 300, G 150), as 3 maiores são D, B e F = 1070. Não é "as 3 maiores da empresa filtradas pelo Sul".',
          },
        ],
      },
      {
        title: 'Ilusões de Neon',
        briefing: 'Alguns telões da galeria mentem sem querer: eixos cortados, somas de anos e segmentadores vazios. Desfaça cada ilusão.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Um gráfico de colunas mostra a loja A com 960 e a loja B com 1000, com o eixo Y começando em 940. Quantas vezes a coluna de B PARECE maior que a de A na tela?',
            answers: [3],
            explanation: 'O que se vê é o comprimento acima de 940: A tem 20 e B tem 60, então B parece 3 vezes maior. A diferença real é de pouco mais de 4%. Em colunas e barras, o eixo começa em zero.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Você arrasta fMetas[Ano] (coluna numérica) e fMetas[Meta] para uma tabela, esperando uma linha por ano. Aparece uma linha só. Qual número aparece na coluna Ano?',
            context: {
              table: { caption: 'fMetas', columns: ['Ano', 'Loja', 'Meta'], rows: [[2024, 'A', 500], [2024, 'B', 400], [2025, 'A', 550], [2025, 'B', 450], [2025, 'C', 300]] },
            },
            answers: [10123],
            explanation: 'Colunas numéricas viram "Soma de" por padrão: 2024 + 2024 + 2025 + 2025 + 2025 = 10123. Defina Resumir por como "Não resumir" (ou use o Ano da dCalendario) para o ano agrupar em vez de somar.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'O analista quer mostrar o preço de cada produto e arrasta fVendas[PrecoUnit] para uma tabela por Produto, sem mexer na agregação. Qual valor aparece na linha do produto A?',
            context: {
              table: { caption: 'fVendas', columns: ['Pedido', 'Produto', 'PrecoUnit'], rows: [[1, 'A', 50], [2, 'A', 50], [3, 'B', 120], [4, 'A', 50]] },
            },
            answers: [150],
            explanation: 'A coluna é somada por padrão: três vendas de A a 50 viram 150, um "preço" que não existe. Preço é atributo do produto (dProduto) ou deve ser mostrado com média ou mínimo, nunca com soma.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'A página tem um segmentador de Regiao em que o usuário desmarcou tudo (nenhum item selecionado) e um segmentador Ano = 2025. Qual valor o cartão de Vendas mostra?',
            context: {
              table: { caption: 'fVendas', columns: ['Regiao', 'Ano', 'Valor'], rows: [['Norte', 2024, 300], ['Norte', 2025, 420], ['Sul', 2024, 500], ['Sul', 2025, 380], ['Leste', 2025, 200]] },
            },
            answers: [1000],
            explanation: 'Segmentador sem seleção não filtra nada: é o mesmo que "tudo". O cartão mostra 2025 de todas as regiões: 420 + 380 + 200 = 1000. Quem espera ver zero se engana.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Um gráfico combinado mostra Faturamento (colunas, eixo esquerdo de 0 a 2 mi) e Margem % (linha, eixo direito de 18% a 22%). O gerente diz: "em março a margem passou o faturamento!". O que responder?',
            options: [
              'Ele está certo: a margem superou o faturamento em março',
              'O cruzamento não significa nada: os dois eixos têm escalas independentes, e a posição de uma série em relação à outra é arbitrária; alinhar o eixo direito em zero ou separar os gráficos evita essa leitura',
              'É um erro de cálculo da medida de margem',
              'É preciso trocar a linha por uma pizza',
            ],
            correct: 1,
            explanation: 'Com dois eixos Y, quem escolhe as escalas decide onde as séries se cruzam. Esse "cruzamento" é um artefato visual. Use eixo secundário com escala honesta (de preferência começando em zero) ou dois gráficos alinhados.',
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // 7. Storytelling, performance e RLS
    // -----------------------------------------------------------------------
    'pbi-storytelling': [
      {
        title: 'As Cadeiras Vazias',
        briefing: 'A rede de clínicas Vita perde dinheiro com pacientes que faltam às consultas. O conselho quer um painel que diga onde está o problema e quanto falta para resolvê-lo.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'O KPI principal é [Taxa de Faltas] = DIVIDE(SUM(Faltas), SUM(Agendamentos)). Qual valor o cartão da rede mostra, em % com 2 casas?',
            context: { table: noShow },
            answers: [8.57],
            explanation: 'Faltas: 96 + 104 + 70 + 30 = 300. Agendamentos: 3500. 300 / 3500 = 8,57%. A média simples das taxas das unidades (8,5%) daria peso igual à pequena Oeste.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Qual título conta melhor a história do gráfico de taxa de faltas por unidade?',
            context: { table: noShow },
            options: [
              '"Taxa de faltas por unidade"',
              '"Norte tem a pior taxa de faltas: 13%, contra 8,57% da rede"',
              '"Centro é a unidade que mais preocupa: tem o maior número de agendamentos"',
              '"Faltas (fonte: sistema de agendamento)"',
            ],
            correct: 1,
            explanation: 'Taxas: Centro 8%, Norte 13%, Sul 7%, Oeste 6%. O título-conclusão aponta o problema e dá a referência. Volume de agendamentos não é problema, e títulos descritivos deixam a conclusão para o leitor.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Com RLS dinâmica, a gerente regional bia@vita.com tem duas linhas na tabela de permissões: Norte e Oeste. Qual valor ela vê no cartão [Taxa de Faltas], em % com 2 casas?',
            context: { table: noShow, text: 'Regra em dUnidade: [Unidade] IN CALCULATETABLE ( VALUES ( Permissoes[Unidade] ), Permissoes[Email] = USERPRINCIPALNAME () )' },
            answers: [10.31],
            explanation: 'Ela vê Norte e Oeste: (104 + 30) / (800 + 500) = 134 / 1300 = 10,31%. O mesmo cartão mostra um número diferente para cada usuário, por isso o KPI precisa ser uma razão de somas, que se recalcula corretamente para qualquer recorte.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Em julho, o Norte começou a mandar lembretes por WhatsApp. O conselho quer saber se funcionou. Qual visual responde melhor?',
            options: [
              'Um cartão com a taxa de faltas do Norte no ano',
              'Uma pizza com as faltas por unidade',
              'Uma tabela com todos os agendamentos do Norte',
              'Gráfico de linhas mensal da taxa de faltas do Norte, com uma anotação no início da campanha e a taxa das outras unidades como referência',
            ],
            correct: 3,
            explanation: 'A pergunta é "mudou depois de julho?": a linha no tempo mostra o antes e o depois, a anotação marca o evento e a série de referência ajuda a separar o efeito da campanha de uma queda que aconteceu em todas as unidades.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'A meta do conselho é que nenhuma unidade passe de 8% de faltas. Mantendo os 800 agendamentos, quantas faltas a MENOS o Norte precisa ter no trimestre para chegar exatamente a 8%?',
            context: { table: noShow },
            answers: [40],
            explanation: '8% de 800 = 64 faltas. O Norte tem 104: precisa de 40 faltas a menos. Traduzir a meta percentual em "pacientes" torna o objetivo concreto para a equipe da unidade.',
          },
        ],
      },
      {
        title: 'Histórias que Mentem',
        briefing: 'No topo da torre, um número verdadeiro contado do jeito errado derruba uma decisão. Cada armadilha aqui já enganou algum conselho.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'A margem foi de 20% em 2024 para 22% em 2025, e o cartão diz "Margem +2%". Qual foi o crescimento RELATIVO da margem, em %?',
            answers: [10],
            explanation: 'A diferença entre dois percentuais é +2 pontos percentuais (p.p.). Em termos relativos, (22 − 20) / 20 = +10%. Escreva "+2 p.p." para não confundir o leitor.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'O rascunho do painel diz "Conversão despenca em 2025", embora a conversão tenha subido no App e no Site. Qual é a conversão geral de 2025, em % com 2 casas?',
            context: {
              table: {
                caption: 'Visitas e compras por canal',
                columns: ['Ano', 'Canal', 'Visitas', 'Compras'],
                rows: [[2024, 'App', 1000, 300], [2024, 'Site', 400, 40], [2025, 'App', 400, 124], [2025, 'Site', 1000, 110]],
              },
            },
            answers: [16.71],
            explanation: '2025: 234 / 1400 = 16,71%, contra 340 / 1400 = 24,29% em 2024. Cada canal melhorou 1 p.p. (App 30% → 31%, Site 10% → 11%), mas as visitas migraram para o Site, que converte menos. É o paradoxo de Simpson: a história certa é "a mudança de mix derrubou a conversão", não "a conversão piorou".',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Para deixar o modelo mais leve, um colega OCULTOU 30 colunas que ninguém usa nos relatórios. O arquivo continua com o mesmo tamanho. Por quê?',
            options: [
              'Porque é preciso republicar duas vezes',
              'Porque colunas ocultas só ficam invisíveis na lista de campos; elas continuam importadas e comprimidas no modelo. Para reduzir o tamanho, é preciso removê-las no Power Query',
              'Porque o Power BI recria as colunas a cada atualização',
              'Porque o tamanho depende só do número de medidas',
            ],
            correct: 1,
            explanation: 'Ocultar é organização da exibição. Só remover a coluna (de preferência numa etapa que dobre para a fonte) tira os dados do modelo.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'A unidade Oeste, inaugurada no fim do ano passado, foi de 10 para 40 vendas e o rascunho do título diz "Oeste explode: +300%". O que fazer?',
            options: [
              'Manter: +300% é o maior crescimento da rede',
              'Trocar por uma pizza com o crescimento de cada unidade',
              'Mostrar o crescimento em números absolutos (+30 vendas) junto do percentual e contextualizar a base pequena, para não dar à Oeste mais peso que às unidades grandes',
              'Remover a Oeste do gráfico',
            ],
            correct: 2,
            explanation: 'Percentuais sobre bases pequenas parecem enormes. +300% sobre 10 vendas pesa menos que +5% sobre 2.000. Sem a base, o título desvia a atenção do conselho.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'A RLS da função "Sul" tem a regra [Regiao] = "Sul" em dLoja. dLoja → fVendas e dCliente → fVendas são 1:* com direção única. Um usuário do Sul abre um cartão com COUNTROWS(dCliente). Qual valor ele vê?',
            context: {
              table: {
                caption: 'fVendas',
                columns: ['Pedido', 'Loja', 'Cliente'],
                rows: [[1, 'L1', 'C1'], [2, 'L2', 'C2'], [3, 'L1', 'C3'], [4, 'L3', 'C4'], [5, 'L1', 'C1'], [6, 'L2', 'C5']],
              },
              text: 'dLoja: L1 = Sul, L2 = Norte, L3 = Leste.\ndCliente tem 8 clientes (C1 a C8).',
            },
            answers: [8],
            explanation: 'A RLS filtra dLoja e desce para fVendas, mas não sobe para dCliente com direção única: o usuário vê os 8 clientes da empresa (e os nomes de todos). Só C1 e C3 compraram no Sul. Para proteger dCliente, aplique a regra nela também ou ative "Aplicar filtro de segurança em ambas as direções" no relacionamento, com cuidado.',
          },
        ],
      },
    ],

    // -----------------------------------------------------------------------
    // 8. Final
    // -----------------------------------------------------------------------
    'pbi-final': [
      {
        title: 'O Delivery da Madrugada',
        briefing: 'O Sabor Express, delivery do Recife, quer um painel de abril e maio com crescimento, bairros, recorrência e uma visão por gerente. Tudo o que você aprendeu na cidade entra aqui.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Qual é o [MoM %] de maio de 2025, em % com 2 casas?',
            context: {
              table: deliverySales,
              code: { language: 'dax', source: 'Vendas = SUM ( fPedidos[Valor] )\nVendas Mes Ant = CALCULATE ( [Vendas], DATEADD ( dCalendario[Data], -1, MONTH ) )\nMoM % = DIVIDE ( [Vendas] - [Vendas Mes Ant], [Vendas Mes Ant] )' },
            },
            answers: [34.88],
            explanation: 'Abril: 60 + 45 + 30 + 80 = 215. Maio: 55 + 70 + 40 + 35 + 90 = 290. (290 − 215) / 215 = 34,88%.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Numa matriz Mês × Bairro, qual valor [% Bairro] mostra na célula maio × Boa Viagem, em % com 2 casas?',
            context: {
              table: deliverySales,
              code: { language: 'dax', source: '% Bairro = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( fPedidos[Bairro] ) ) )' },
            },
            answers: [37.93],
            explanation: 'Boa Viagem em maio: 70 + 40 = 110. O denominador remove o filtro de bairro e mantém o de maio: 290. 110 / 290 = 37,93%.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Qual valor [Recorrentes] mostra em maio de 2025?',
            context: {
              table: deliverySales,
              code: { language: 'dax', source: 'Pedidos = COUNTROWS ( fPedidos )\n\nRecorrentes =\nCOUNTROWS (\n    FILTER (\n        VALUES ( fPedidos[Cliente] ),\n        CALCULATE ( [Pedidos], DATEADD ( dCalendario[Data], -1, MONTH ) ) > 0\n    )\n)' },
            },
            answers: [3],
            explanation: 'Para cada cliente de maio (Bruno, Davi, Ana, Eva, Clara), a transição de contexto conta os pedidos dele em abril. Bruno, Ana e Clara compraram em abril; Davi e Eva são novos. Recorrentes: 3.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'A gerente do Espinheiro está numa função de RLS com a regra [Bairro] = "Espinheiro" em fPedidos. Num cartão com segmentador de mês = maio de 2025, qual valor ela vê em [Vendas YTD] = TOTALYTD([Vendas], dCalendario[Data])?',
            context: { table: deliverySales },
            answers: [205],
            explanation: 'O YTD de maio acumula de janeiro a maio, e a RLS deixa só os pedidos do Espinheiro: 80 (abril) + 35 + 90 (maio) = 205. A RLS filtra antes de qualquer medida, inclusive as de tempo.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'O Sabor Express agora quer analisar as vendas pelo bairro do CLIENTE (entrega) e também pelo bairro do RESTAURANTE (coleta). fPedidos ganhou as colunas BairroEntrega e BairroColeta. Qual modelagem é a mais adequada?',
            options: [
              'Uma dimensão dBairro ligada às duas colunas, com um relacionamento ativo (entrega) e outro inativo (coleta) usado em medidas com USERELATIONSHIP; ou duas cópias da dimensão (dBairroEntrega e dBairroColeta) se os usuários precisarem filtrar pelas duas ao mesmo tempo',
              'Dois relacionamentos ativos da mesma dBairro com fPedidos',
              'Manter os bairros só como texto na fato e usar segmentadores nas colunas da fato',
              'Mesclar as duas colunas numa só, separadas por vírgula',
            ],
            correct: 0,
            explanation: 'Uma mesma dimensão com dois papéis (role-playing) só pode ter um caminho ativo. USERELATIONSHIP resolve medidas pontuais; dimensões duplicadas permitem segmentadores independentes para entrega e coleta.',
          },
        ],
      },
      {
        title: 'O Último Labirinto',
        briefing: 'Antes de encarar o Prefeito, você atravessa o labirinto onde as armadilhas de todas as disciplinas se misturam. Cada saída errada parece certa.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Numa matriz por mês, [Ticket] mostra 53,75 em abril e 58,00 em maio. Qual valor aparece na linha TOTAL? (2 casas)',
            context: {
              table: deliverySales,
              code: { language: 'dax', source: 'Ticket = DIVIDE ( SUM ( fPedidos[Valor] ), COUNTROWS ( fPedidos ) )' },
            },
            answers: [56.11],
            explanation: 'O total não faz a média das linhas (55,88): ele recalcula a medida nos dois meses juntos, 505 / 9 pedidos = 56,11. Maio pesa mais porque teve mais pedidos.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'fVendas não tem coluna de chave e recebeu duas linhas idênticas (uma venda real de Ana registrada duas vezes com os mesmos dados). Qual valor um cartão mostra para a medida [Vendas Iteradas]?',
            context: {
              table: {
                caption: 'fVendas',
                columns: ['Cliente', 'Data', 'Valor'],
                rows: [['Ana', '2025-05-07', 50], ['Ana', '2025-05-07', 50], ['Bruno', '2025-05-07', 30], ['Caio', '2025-05-08', 20]],
              },
              code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nVendas Iteradas = SUMX ( fVendas, [Vendas] )' },
            },
            answers: [250],
            explanation: 'Chamar a medida dentro do SUMX dispara a transição de contexto: cada linha vira um filtro por TODAS as colunas. As duas linhas idênticas de Ana geram o mesmo filtro e cada uma devolve 100: 100 + 100 + 30 + 20 = 250, contra SUM = 150. Duplicatas mais transição de contexto multiplicam valores; a fato precisa de uma chave única (e de deduplicação no Power Query).',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'dCliente tem a coluna calculada TotalGasto = CALCULATE ( SUM ( fVendas[Valor] ) ). Um usuário da função de RLS "Sul" ([Regiao] = "Sul" em dLoja; relacionamentos 1:*, direção única) abre uma tabela com dCliente[Nome] e dCliente[TotalGasto]. Qual valor aparece na linha de Ana?',
            context: {
              table: {
                caption: 'fVendas',
                columns: ['Pedido', 'Cliente', 'Loja', 'Valor'],
                rows: [[1, 'Ana', 'L1', 100], [2, 'Ana', 'L2', 60], [3, 'Bruno', 'L1', 40], [4, 'Bruno', 'L2', 70]],
              },
              text: 'dLoja: L1 = Sul, L2 = Norte.',
            },
            answers: [160],
            explanation: 'Colunas calculadas são computadas na atualização, sem RLS, e gravadas no modelo: Ana mostra 160, incluindo os 60 do Norte. Uma MEDIDA com a mesma fórmula respeitaria a RLS e mostraria 100. Colunas calculadas com agregações podem vazar dados entre funções.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Num cartão com segmentador de mês = maio de 2025, qual valor mostra [Clientes YTD] = CALCULATE([Clientes], DATESYTD(dCalendario[Data])), sendo [Clientes] = DISTINCTCOUNT(fPedidos[Cliente])?',
            context: { table: deliverySales },
            answers: [5],
            explanation: 'Abril tem 3 clientes e maio tem 5, mas de janeiro a maio os clientes distintos são Ana, Bruno, Clara, Davi e Eva: 5, não 8. Acumulados de contagem distinta não são a soma dos meses.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Um gráfico por mês mostra [Vendas] e [Vendas LY] = CALCULATE([Vendas], SAMEPERIODLASTYEAR(dCalendario[Data])), e as duas séries saem iguais em todos os meses. As vendas são de 2024 e 2025, dCalendario vai de 2023 a 2026 e o eixo do gráfico usa fVendas[AnoMes], uma coluna da fato. Qual é a causa?',
            options: [
              'SAMEPERIODLASTYEAR não funciona com gráficos de linhas',
              'A dCalendario precisa ser bidirecional',
              'A medida deveria usar DATEADD em vez de SAMEPERIODLASTYEAR',
              'As funções de tempo deslocam as datas de dCalendario, mas o filtro do eixo está numa coluna da fato e continua valendo, prendendo o resultado no mesmo mês; o eixo deve usar colunas da dCalendario',
            ],
            correct: 3,
            explanation: 'Sem filtro na dCalendario, o deslocamento atua sobre todas as datas e o filtro de AnoMes da fato segura o mês atual: o "LY" vira o próprio mês. Inteligência de tempo pressupõe que o período venha da tabela de datas marcada.',
          },
        ],
      },
    ],
  },
}
