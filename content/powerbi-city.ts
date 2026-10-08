import type { CampaignDef, ExamQuestionDef, StageDef } from './types.ts'
import {
  theAbacus, theAlchemist, theArchitect, theChronomancer, theHerald, theMirage, theWarden, powerbiFinalBoss,
} from './bosses-powerbi.ts'

function exam(stage: string, items: Omit<ExamQuestionDef, 'id'>[]): ExamQuestionDef[] {
  return items.map((it, i) => ({ ...it, id: `${stage}-q${i + 1}` }))
}

// ---------------------------------------------------------------------------
// 1. Modelagem
// ---------------------------------------------------------------------------
const model: StageDef = {
  id: 'pbi-model',
  name: 'MODELAGEM',
  subtitle: 'As Fundações da Cidade',
  description: 'Separe fatos de dimensões, monte um star schema e configure cardinalidade, direção de filtro e chaves.',
  narrative: 'Power BI City foi erguida sobre tabelas ligadas ao acaso. Antes de qualquer gráfico, alguém precisa refazer as fundações: quem mede, quem descreve e por onde correm os filtros.',
  artKey: 'grid',
  published: true,
  xpReward: 80,
  coinReward: 30,
  examPassScore: 4,
  boss: theArchitect,
  missions: [
    {
      id: 'pbi-model-m1',
      title: 'Quem Mede, Quem Descreve',
      briefing: 'O engenheiro-chefe recebeu quatro tabelas de uma rede de lojas e precisa saber qual delas é o coração do modelo.',
      exercises: [
        {
          id: 'pbi-model-m1-e1', kind: 'choice',
          prompt: 'Qual destas tabelas é uma tabela FATO?',
          context: {
            text: 'Tabelas importadas:\n• Produtos: ID_Produto, Nome, Categoria, Marca\n• Lojas: ID_Loja, Cidade, Regiao, Gerente\n• Itens_Venda: Data, ID_Produto, ID_Loja, Quantidade, Valor\n• Calendario: Data, Ano, Mes, Trimestre',
          },
          options: ['Produtos', 'Lojas', 'Itens_Venda', 'Calendario'],
          correct: 2,
          explanation: 'A fato registra eventos (cada item vendido) com chaves para as dimensões e valores numéricos para agregar. As outras tabelas descrevem produtos, lojas e datas: são dimensões.',
        },
        {
          id: 'pbi-model-m1-e2', kind: 'answer', format: 'number',
          prompt: 'A dimensão dProduto vai ser montada a partir dos produtos que aparecem na fato. Quantas linhas, no mínimo, dProduto precisa ter para que todo ID_Produto abaixo encontre seu produto?',
          context: {
            table: {
              caption: 'fVendas (amostra)',
              columns: ['ID_Pedido', 'ID_Produto', 'Quantidade'],
              rows: [[1, 10, 2], [2, 12, 1], [3, 10, 5], [4, 15, 1], [5, 12, 3], [6, 18, 2], [7, 10, 1], [8, 15, 4]],
            },
          },
          answers: [4],
          explanation: 'Na dimensão cada produto aparece uma única vez. Os IDs distintos da fato são 10, 12, 15 e 18: quatro linhas.',
        },
      ],
    },
    {
      id: 'pbi-model-m2',
      title: 'As Ruas de Mão Única',
      briefing: 'Os filtros da cidade correm por ruas. O engenheiro quer saber para onde cada rua leva antes de abrir o trânsito.',
      exercises: [
        {
          id: 'pbi-model-m2-e1', kind: 'choice',
          prompt: 'Qual é a cardinalidade correta entre dCliente[ID_Cliente] (uma linha por cliente) e fVendas[ID_Cliente] (uma linha por venda)?',
          options: [
            'Um-para-um (1:1)',
            'Muitos-para-muitos (*:*)',
            'Muitos-para-um, com dCliente no lado "muitos"',
            'Um-para-muitos (1:*), com dCliente no lado "um"',
          ],
          correct: 3,
          explanation: 'Cada cliente aparece uma vez na dimensão e várias vezes na fato. O lado "um" é sempre a tabela onde a chave é única.',
        },
        {
          id: 'pbi-model-m2-e2', kind: 'choice',
          prompt: 'O modelo é um star schema: dProduto, dCliente e dCalendario ligadas a fVendas, todas com direção de filtro única (dimensão → fato). Um segmentador de dProduto[Categoria] = "Bebidas" filtra quais tabelas?',
          options: [
            'dProduto e fVendas',
            'Todas as tabelas do modelo',
            'Apenas dProduto',
            'dProduto, fVendas e dCliente',
          ],
          correct: 0,
          explanation: 'O filtro desce da dimensão para a fato, mas não sobe da fato para outras dimensões quando a direção é única. dCliente só seria filtrada com direção "Ambas" (ou CROSSFILTER numa medida).',
        },
      ],
    },
    {
      id: 'pbi-model-m3',
      title: 'Chaves Partidas',
      briefing: 'Algumas fundações racharam. O Power BI recusa relacionamentos e o modelo de metas não conversa com o de vendas.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-model-m3-e1', kind: 'answer', format: 'number',
          prompt: 'Ao criar o relacionamento dCliente → fVendas, o Power BI só oferece muitos-para-muitos, porque a chave da dimensão não é única. Qual ID_Cliente está duplicado?',
          context: {
            table: {
              caption: 'dCliente',
              columns: ['ID_Cliente', 'Nome', 'Cidade'],
              rows: [[101, 'Ana', 'Recife'], [102, 'Bruno', 'Natal'], [103, 'Carla', 'Recife'], [102, 'Bruno S.', 'Natal'], [104, 'Davi', 'Olinda']],
            },
          },
          answers: [102],
          explanation: 'O 102 aparece duas vezes (provavelmente um cadastro repetido). Corrija a origem ou remova duplicatas da chave no Power Query para que dCliente fique do lado "um".',
        },
        {
          id: 'pbi-model-m3-e2', kind: 'choice',
          prompt: 'fVendas tem grão diário por produto. fMetas tem grão mensal por categoria (Mes, Categoria, Meta). Qual é a melhor forma de comparar vendas com metas no mesmo visual?',
          context: { text: 'Dimensões existentes: dCalendario (Data, AnoMes...) e dProduto (ID_Produto, Produto, Categoria).' },
          options: [
            'Relacionar fVendas e fMetas diretamente por Categoria, com direção Ambas',
            'Mesclar fMetas dentro de fVendas, repetindo a meta em cada venda',
            'Criar uma dimensão dCategoria (uma linha por categoria) ligada a dProduto e a fMetas, e ligar fMetas à dCalendario por uma data de primeiro dia do mês; filtrar ambas as fatos pelas dimensões compartilhadas',
            'Criar uma coluna calculada em fVendas com LOOKUPVALUE da meta e somá-la',
          ],
          correct: 2,
          explanation: 'Fatos com grãos diferentes se encontram por dimensões compartilhadas no nível comum (categoria e mês). Relacionar fato com fato ou repetir a meta em cada venda duplica valores e gera ambiguidade.',
        },
      ],
    },
  ],
  exam: exam('pbi-model', [
    { prompt: 'Num star schema, onde ficam atributos como Nome do Produto e Categoria?', options: ['Na tabela fato, junto com os valores', 'Na tabela dimensão de produto', 'Em uma tabela de medidas', 'Em colunas calculadas da fato'], correct: 1, skill: 'Fato x dimensão', explanation: 'Atributos descritivos ficam nas dimensões; a fato guarda chaves e valores numéricos.' },
    { prompt: 'Por que relacionamentos bidirecionais devem ser usados com cuidado?', options: ['Porque deixam o arquivo maior', 'Porque o Power BI não permite mais de um', 'Porque podem criar caminhos ambíguos e resultados inesperados, além de pesar no desempenho', 'Porque impedem o uso de segmentadores'], correct: 2, skill: 'Direção de filtro', explanation: 'Filtros em duas direções podem propagar por mais de um caminho e tornam o comportamento do modelo difícil de prever.' },
    { prompt: 'Um modelo tem dProduto → dSubcategoria → dCategoria encadeadas (snowflake). Qual é a recomendação usual no Power BI?', options: ['Achatar Subcategoria e Categoria dentro de dProduto', 'Ligar dCategoria direto na fato com muitos-para-muitos', 'Mover Categoria para uma medida', 'Manter assim, pois snowflake é sempre mais rápido'], correct: 0, skill: 'Star schema', explanation: 'Desnormalizar a hierarquia em uma única dimensão simplifica o modelo, os filtros e o DAX.' },
    { prompt: 'Qual destas é a melhor chave para ligar dLoja a fVendas?', options: ['O nome da loja, que pode mudar com o tempo', 'A cidade da loja', 'A data de abertura', 'Um código único e estável da loja (ID_Loja)'], correct: 3, skill: 'Chaves', explanation: 'Chaves precisam ser únicas na dimensão e estáveis; nomes e cidades se repetem ou mudam.' },
    { prompt: 'A fato fVendas tem 3 colunas de data (Pedido, Envio, Entrega) e uma só dCalendario. Como analisar por data de envio?', options: ['Criar três tabelas fato', 'Manter um relacionamento ativo (Pedido) e dois inativos, e ativar o desejado na medida com USERELATIONSHIP', 'Ligar as três colunas ativas ao mesmo tempo', 'Não é possível com uma dCalendario'], correct: 1, skill: 'Relacionamentos ativos e inativos', explanation: 'Só um caminho pode estar ativo; USERELATIONSHIP ativa o relacionamento inativo dentro de CALCULATE.' },
  ]),
}

// ---------------------------------------------------------------------------
// 2. Power Query
// ---------------------------------------------------------------------------
const powerQuery: StageDef = {
  id: 'pbi-power-query',
  name: 'POWER QUERY',
  subtitle: 'As Destilarias do Subsolo',
  description: 'Limpe e transforme dados com Power Query e M: tipos, filtros, mesclar x acrescentar, unpivot, colunas personalizadas e query folding.',
  narrative: 'Debaixo das avenidas iluminadas ficam as destilarias, onde planilhas tortas viram tabelas limpas. Cada etapa aplicada é uma fórmula de alquimia: uma errada, e o veneno sobe para os relatórios.',
  artKey: 'alchemy',
  published: true,
  xpReward: 90,
  coinReward: 32,
  examPassScore: 4,
  boss: theAlchemist,
  missions: [
    {
      id: 'pbi-power-query-m1',
      title: 'Os Tipos Trocados',
      briefing: 'Um lote de dados chegou com números virando texto e filtros que ninguém entende.',
      exercises: [
        {
          id: 'pbi-power-query-m1-e1', kind: 'choice',
          prompt: 'O CSV traz Valor como "1.234,56" (padrão brasileiro), mas o computador do analista está em inglês e a conversão gera erros. Qual é a correção certa no Power Query?',
          options: [
            'Substituir "," por "" e depois converter para número',
            'Alterar Tipo > Usando Localidade, escolhendo Número Decimal e a localidade Português (Brasil)',
            'Deixar como texto e converter com VALUE no DAX',
            'Remover a coluna e recalcular o valor no DAX',
          ],
          correct: 1,
          explanation: 'A conversão "usando localidade" interpreta ponto como milhar e vírgula como decimal, sem gambiarras de substituição que podem corromper os valores.',
        },
        {
          id: 'pbi-power-query-m1-e2', kind: 'answer', format: 'number',
          prompt: 'Quantas linhas sobram depois da etapa abaixo?',
          context: {
            table: {
              caption: 'Fonte',
              columns: ['Pedido', 'Status', 'Valor'],
              rows: [[1, 'Pago', 150], [2, 'Pendente', 300], [3, 'Pago', 90], [4, 'Pago', 220], [5, 'Cancelado', 500], [6, 'Pago', 100]],
            },
            code: { language: 'text', source: 'Filtrado = Table.SelectRows(Fonte, each [Status] = "Pago" and [Valor] > 100)' },
          },
          answers: [2],
          explanation: 'Só os pedidos 1 (150) e 4 (220) são "Pago" com Valor estritamente maior que 100. O pedido 6 tem exatamente 100 e fica de fora.',
        },
      ],
    },
    {
      id: 'pbi-power-query-m2',
      title: 'Unir ou Empilhar',
      briefing: 'Dois arquivos de vendas e um cadastro de clientes precisam virar uma coisa só. Mas qual operação usar?',
      exercises: [
        {
          id: 'pbi-power-query-m2-e1', kind: 'choice',
          prompt: 'Você tem Vendas_2024 e Vendas_2025 com exatamente as mesmas colunas e quer uma tabela única com todas as vendas. Qual operação?',
          options: [
            'Mesclar Consultas com junção interna',
            'Mesclar Consultas com junção externa completa',
            'Acrescentar Consultas (append)',
            'Transformar colunas em linhas (unpivot)',
          ],
          correct: 2,
          explanation: 'Acrescentar empilha linhas de tabelas com a mesma estrutura. Mesclar junta colunas de tabelas diferentes por uma chave.',
        },
        {
          id: 'pbi-power-query-m2-e2', kind: 'answer', format: 'number',
          prompt: 'Você mescla Pedidos com Clientes por ID_Cliente usando Junção Interna. Quantas linhas tem o resultado?',
          context: {
            table: {
              caption: 'Pedidos',
              columns: ['Pedido', 'ID_Cliente', 'Valor'],
              rows: [[1, 'C1', 80], [2, 'C2', 45], [3, 'C9', 120], [4, 'C3', 60], [5, 'C2', 30]],
            },
            text: 'Clientes tem uma linha para cada um destes IDs: C1, C2, C3, C4.',
          },
          answers: [4],
          explanation: 'A junção interna mantém só os pedidos com cliente correspondente. O pedido 3 (C9) sai; C4 não tem pedido. Com Externa Esquerda seriam 5 linhas.',
        },
      ],
    },
    {
      id: 'pbi-power-query-m3',
      title: 'Meses nas Colunas',
      briefing: 'O financeiro adora planilhas com um mês por coluna. O modelo odeia.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-power-query-m3-e1', kind: 'answer', format: 'number',
          prompt: 'Você seleciona a coluna Loja e usa "Transformar Outras Colunas em Linhas". Quantas linhas tem o resultado?',
          context: {
            table: {
              caption: 'Metas (null = célula vazia)',
              columns: ['Loja', 'Jan', 'Fev', 'Mar'],
              rows: [['Centro', 100, 110, 120], ['Porto', 90, null, 95], ['Vale', 70, 75, 80]],
            },
          },
          answers: [8],
          explanation: 'Seriam 3 lojas × 3 meses = 9 pares, mas o unpivot do Power Query descarta valores null: a célula vazia de Porto/Fev não vira linha.',
        },
        {
          id: 'pbi-power-query-m3-e2', kind: 'choice',
          prompt: 'A consulta lê do SQL Server e tem as etapas abaixo, nesta ordem. Em qual delas o query folding provavelmente se quebra?',
          context: {
            code: {
              language: 'text',
              source: '1. Linhas Filtradas (Ano = 2025)\n2. Colunas Removidas\n3. Índice Adicionado (Table.AddIndexColumn)\n4. Linhas Agrupadas (soma por Loja)',
            },
          },
          options: [
            'Etapa 1, porque filtros nunca são traduzidos para SQL',
            'Etapa 2, porque remover colunas exige ler a tabela inteira',
            'Etapa 4, porque agrupamentos só rodam no Power Query',
            'Etapa 3, porque a coluna de índice não tem tradução para a consulta nativa; dali em diante tudo roda localmente',
          ],
          correct: 3,
          explanation: 'Filtros, seleção de colunas e agrupamentos dobram para SQL. O índice costuma quebrar o folding; por isso etapas assim devem ir para o fim (ou ser evitadas), e você pode conferir em "Exibir Consulta Nativa".',
        },
      ],
    },
  ],
  exam: exam('pbi-power-query', [
    { prompt: 'Qual é a diferença entre Mesclar e Acrescentar?', options: ['Mesclar adiciona colunas por uma chave; Acrescentar empilha linhas', 'São a mesma operação', 'Mesclar empilha linhas; Acrescentar adiciona colunas', 'Acrescentar só funciona com arquivos Excel'], correct: 0, skill: 'Mesclar x acrescentar', explanation: 'Mesclar é um join (lado a lado); Acrescentar é um union (um embaixo do outro).' },
    { prompt: 'O que é query folding?', options: ['Compactar o arquivo .pbix', 'Agrupar consultas em pastas', 'Traduzir as etapas do Power Query para a linguagem da fonte (ex.: SQL), para que a fonte faça o trabalho', 'Dobrar a quantidade de linhas carregadas'], correct: 2, skill: 'Query folding', explanation: 'Com folding, a fonte filtra e agrega antes de enviar os dados, o que deixa a atualização muito mais rápida.' },
    { prompt: 'Qual expressão M cria a coluna Total multiplicando Qtd por Preco?', options: ['Table.AddColumn(Fonte, "Total", Qtd * Preco)', 'Table.AddColumn(Fonte, "Total", each [Qtd] * [Preco])', '= SUMX(Fonte, [Qtd] * [Preco])', 'Table.SelectRows(Fonte, each [Qtd] * [Preco])'], correct: 1, skill: 'Colunas personalizadas', explanation: 'Table.AddColumn recebe uma função; "each" cria a função que roda em cada linha, e [Coluna] acessa o valor da linha.' },
    { prompt: 'Por que definir os tipos de dados corretos no Power Query é importante?', options: ['Só para deixar a tabela bonita', 'Porque o DAX ignora tipos', 'Porque tipos só importam no Excel', 'Porque afeta agregações, ordenação, relacionamentos, inteligência de tempo e a compressão do modelo'], correct: 3, skill: 'Tipos de dados', explanation: 'Um número como texto não soma, uma data como texto não funciona com dCalendario, e tipos certos comprimem melhor.' },
    { prompt: 'Um arquivo novo é adicionado todo mês na mesma pasta, sempre com o mesmo layout. Qual é a abordagem mais sustentável?', options: ['Usar o conector Pasta e combinar os arquivos, com as transformações na função de exemplo', 'Criar uma consulta nova por mês e acrescentar manualmente', 'Copiar e colar os dados em um único Excel', 'Importar só o arquivo mais recente'], correct: 0, skill: 'Combinar arquivos', explanation: 'O conector Pasta combina todos os arquivos automaticamente a cada atualização, aplicando a mesma lógica.' },
  ]),
}

// ---------------------------------------------------------------------------
// 3. DAX básico
// ---------------------------------------------------------------------------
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

const daxBasics: StageDef = {
  id: 'pbi-dax-basics',
  name: 'DAX BÁSICO',
  subtitle: 'A Casa das Medidas',
  description: 'Diferencie colunas calculadas de medidas, use SUM, AVERAGE, COUNTROWS, DISTINCTCOUNT e DIVIDE, e entenda o contexto de linha.',
  narrative: 'Na Casa das Medidas, cada número exibido nos telões nasce de uma fórmula. Os aprendizes de DAX descobrem cedo que a mesma tabela pode contar histórias diferentes, dependendo de quem calcula e onde.',
  artKey: 'sigma',
  published: true,
  xpReward: 100,
  coinReward: 35,
  examPassScore: 4,
  boss: theAbacus,
  missions: [
    {
      id: 'pbi-dax-basics-m1',
      title: 'Coluna ou Medida',
      briefing: 'O mestre das medidas quer saber se você sabe onde cada cálculo deve morar.',
      exercises: [
        {
          id: 'pbi-dax-basics-m1-e1', kind: 'choice',
          prompt: 'Quais destes cálculos devem ser MEDIDAS (e não colunas calculadas)?',
          context: {
            text: 'I. Faixa de preço do produto ("Barato"/"Caro"), usada num segmentador.\nII. Ticket médio, que precisa mudar conforme os filtros do relatório.\nIII. Margem % do total vendido em cada visual.\nIV. Nome completo do cliente (Nome & " " & Sobrenome).',
          },
          options: ['Apenas I e IV', 'Apenas II e III', 'I, II e III', 'Todos'],
          correct: 1,
          explanation: 'Medidas são calculadas no contexto do visual, ideais para agregações que mudam com os filtros (ticket, margem %). Valores fixos por linha, usados para filtrar ou agrupar, são colunas (de preferência criadas no Power Query).',
        },
        {
          id: 'pbi-dax-basics-m1-e2', kind: 'answer', format: 'number',
          prompt: 'Você cria a coluna calculada Total = fVendas[Qtd] * fVendas[PrecoUnit] e a medida Faturamento = SUM(fVendas[Total]). Qual valor um cartão com [Faturamento] mostra, sem filtros?',
          context: { table: salesSample },
          answers: [770],
          explanation: 'A coluna calcula 100, 120, 60, 50, 200 e 240 linha a linha; a medida soma tudo: 770.',
        },
      ],
    },
    {
      id: 'pbi-dax-basics-m2',
      title: 'Os Contadores',
      briefing: 'O conselho pergunta quantos clientes compraram o produto A e quanto vale uma compra típica dele.',
      exercises: [
        {
          id: 'pbi-dax-basics-m2-e1', kind: 'answer', format: 'number',
          prompt: 'Num visual filtrado para Produto = "A", qual valor a medida Clientes = DISTINCTCOUNT(fVendas[Cliente]) mostra?',
          context: { table: salesSample },
          answers: [3],
          explanation: 'Os pedidos do produto A são de Ana, Carla e Bruno: 3 clientes distintos (cada um conta uma vez).',
        },
        {
          id: 'pbi-dax-basics-m2-e2', kind: 'answer', format: 'number',
          prompt: 'Com Ticket = DIVIDE([Faturamento], COUNTROWS(fVendas)), qual é o ticket para Produto = "A"? (2 casas)',
          context: { table: salesSample, code: { language: 'dax', source: 'Faturamento = SUMX ( fVendas, fVendas[Qtd] * fVendas[PrecoUnit] )\nTicket = DIVIDE ( [Faturamento], COUNTROWS ( fVendas ) )' } },
          answers: [116.67],
          explanation: 'Produto A: 100 + 50 + 200 = 350 em 3 pedidos. 350 / 3 = 116,67.',
        },
      ],
    },
    {
      id: 'pbi-dax-basics-m3',
      title: 'A Linha Invisível',
      briefing: 'Uma medida "rápida" está mostrando um número que ninguém consegue reproduzir na calculadora.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-dax-basics-m3-e1', kind: 'answer', format: 'number',
          prompt: 'Qual valor a medida abaixo mostra no cartão, sem filtros? (2 casas) Compare com o faturamento real de 770.',
          context: {
            table: salesSample,
            code: { language: 'dax', source: 'Faturamento Rapido = SUM ( fVendas[Qtd] ) * AVERAGE ( fVendas[PrecoUnit] )' },
          },
          answers: [888.33],
          explanation: 'SUM(Qtd) = 13 e AVERAGE(PrecoUnit) = 410 / 6 = 68,33; 13 × 68,33 = 888,33. Agregar antes de multiplicar distorce o resultado; o certo é SUMX, que multiplica linha a linha.',
        },
        {
          id: 'pbi-dax-basics-m3-e2', kind: 'choice',
          prompt: 'A medida Total = fVendas[Qtd] * fVendas[PrecoUnit] dá erro ("não é possível determinar um valor único"). Por quê?',
          options: [
            'Porque falta o tipo de dado numérico nas colunas',
            'Porque medidas não têm contexto de linha: é preciso um iterador, como SUMX(fVendas, fVendas[Qtd] * fVendas[PrecoUnit])',
            'Porque o nome Total é reservado',
            'Porque a multiplicação só funciona em colunas calculadas do Power Query',
          ],
          correct: 1,
          explanation: 'Uma medida avalia uma tabela inteira (no contexto de filtro), então referenciar uma coluna "solta" é ambíguo. Iteradores criam o contexto de linha necessário.',
        },
      ],
    },
  ],
  exam: exam('pbi-dax-basics', [
    { prompt: 'Qual é a principal diferença entre coluna calculada e medida?', options: ['Não há diferença', 'Colunas são calculadas na atualização e armazenadas por linha; medidas são calculadas na consulta, no contexto do visual', 'Medidas ocupam mais memória que colunas', 'Colunas só aceitam texto'], correct: 1, skill: 'Colunas x medidas', explanation: 'Colunas ocupam memória e são fixas por linha; medidas respondem aos filtros de cada célula.' },
    { prompt: 'Para contar quantas vendas (linhas) existem em fVendas no contexto atual, qual função é a mais direta?', options: ['COUNTROWS(fVendas)', 'SUM(fVendas)', 'DISTINCTCOUNT(fVendas)', 'COUNTBLANK(fVendas)'], correct: 0, skill: 'COUNTROWS', explanation: 'COUNTROWS conta as linhas visíveis da tabela no contexto de filtro.' },
    { prompt: 'Por que preferir DIVIDE(a, b) a a / b em medidas?', options: ['DIVIDE é sempre mais rápido', 'O operador / não existe em DAX', 'DIVIDE retorna BLANK (ou um valor alternativo) quando o denominador é zero ou vazio, sem erro', 'DIVIDE arredonda o resultado'], correct: 2, skill: 'DIVIDE', explanation: 'DIVIDE trata divisão por zero com segurança e deixa visuais limpos.' },
    { prompt: 'Um cartão mostra DISTINCTCOUNT(fVendas[Cliente]) = 120 no total, mas a soma das linhas de uma tabela por Loja dá 150. O que explica?', options: ['Erro no modelo', 'O total deveria ser 150', 'Falta CALCULATE na medida', 'Clientes que compraram em mais de uma loja contam em cada loja, mas só uma vez no total'], correct: 3, skill: 'Não aditividade', explanation: 'Contagens distintas não são aditivas: o total recalcula a medida sobre todas as linhas, e não soma as linhas do visual.' },
    { prompt: 'O que faz SUMX(fVendas, fVendas[Qtd] * fVendas[PrecoUnit])?', options: ['Soma Qtd e depois multiplica pela soma de PrecoUnit', 'Calcula Qtd × PrecoUnit em cada linha visível e soma os resultados', 'Cria uma coluna nova na tabela', 'Retorna o maior produto entre as linhas'], correct: 1, skill: 'Iteradores', explanation: 'Iteradores (SUMX, AVERAGEX...) avaliam a expressão linha a linha e então agregam.' },
  ]),
}

// ---------------------------------------------------------------------------
// 4. CALCULATE
// ---------------------------------------------------------------------------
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

const calculate: StageDef = {
  id: 'pbi-calculate',
  name: 'CALCULATE',
  subtitle: 'O Tribunal dos Filtros',
  description: 'Domine CALCULATE e o contexto de filtro: substituir e remover filtros com ALL, ALLEXCEPT e REMOVEFILTERS, usar FILTER e calcular % do total.',
  narrative: 'No Tribunal dos Filtros, cada célula de uma matriz é julgada por um conjunto de filtros. CALCULATE é o juiz: ele acrescenta, troca e apaga filtros antes de dar o veredito.',
  artKey: 'filter',
  published: true,
  xpReward: 110,
  coinReward: 38,
  examPassScore: 4,
  boss: theWarden,
  missions: [
    {
      id: 'pbi-calculate-m1',
      title: 'O Juiz Substituto',
      briefing: 'O tribunal quer uma medida que mostre só as vendas de Bebidas, não importa o que o visual peça.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-calculate-m1-e1', kind: 'answer', format: 'number',
          prompt: 'Qual valor um cartão sem filtros mostra para [Vendas Bebidas]?',
          context: {
            table: regionSales,
            code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nVendas Bebidas = CALCULATE ( [Vendas], dProduto[Categoria] = "Bebidas" )' },
          },
          answers: [1050],
          explanation: 'CALCULATE aplica o filtro Categoria = Bebidas: 300 + 500 + 250 = 1050.',
        },
        {
          id: 'pbi-calculate-m1-e2', kind: 'answer', format: 'number',
          prompt: 'Numa matriz com Regiao nas linhas e Categoria nas colunas, qual valor [Vendas Bebidas] mostra na célula Norte × Snacks?',
          context: {
            table: regionSales,
            code: { language: 'dax', source: 'Vendas Bebidas = CALCULATE ( [Vendas], dProduto[Categoria] = "Bebidas" )' },
          },
          answers: [300],
          explanation: 'O filtro booleano substitui o filtro de Categoria vindo da coluna (Snacks), mas mantém o filtro de Regiao (Norte). Resultado: Norte × Bebidas = 300.',
        },
      ],
    },
    {
      id: 'pbi-calculate-m2',
      title: 'A Parte e o Todo',
      briefing: 'Os juízes querem saber quanto cada região pesa no total. Para isso, é preciso apagar filtros de propósito.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-calculate-m2-e1', kind: 'answer', format: 'number',
          prompt: 'Num gráfico de barras só por Regiao, qual é o valor de [% Regiao] para Sul, em %?',
          context: {
            table: regionSales,
            code: { language: 'dax', source: '% Regiao =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Regiao] ) ) )' },
          },
          answers: [40],
          explanation: 'Sul = 500 + 100 = 600. O denominador remove o filtro de Regiao: 1500. 600 / 1500 = 40%.',
        },
        {
          id: 'pbi-calculate-m2-e2', kind: 'answer', format: 'number',
          prompt: 'Agora a mesma medida está numa matriz Regiao × Categoria. Qual é o valor na célula Sul × Bebidas, em % com 2 casas?',
          context: {
            table: regionSales,
            code: { language: 'dax', source: '% Regiao =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Regiao] ) ) )' },
          },
          answers: [47.62],
          explanation: 'ALL remove só o filtro de Regiao; o de Categoria (Bebidas) continua. Denominador = todas as regiões em Bebidas = 1050. 500 / 1050 = 47,62%.',
        },
      ],
    },
    {
      id: 'pbi-calculate-m3',
      title: 'Os Filtros Guardados',
      briefing: 'Nos casos mais difíceis, o tribunal precisa remover quase todos os filtros, mas guardar alguns.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'pbi-calculate-m3-e1', kind: 'answer', format: 'number',
          prompt: 'Numa tabela com Regiao e Cidade, qual é o valor de [% na Regiao] para Curitiba, em % com 2 casas?',
          context: {
            table: {
              caption: 'Vendas por cidade',
              columns: ['Regiao', 'Cidade', 'Vendas'],
              rows: [['Norte', 'Manaus', 120], ['Norte', 'Belém', 180], ['Sul', 'Porto Alegre', 350], ['Sul', 'Curitiba', 250]],
            },
            code: { language: 'dax', source: '% na Regiao =\nDIVIDE (\n    [Vendas],\n    CALCULATE ( [Vendas], ALLEXCEPT ( dLoja, dLoja[Regiao] ) )\n)' },
          },
          answers: [41.67],
          explanation: 'ALLEXCEPT remove todos os filtros de dLoja menos Regiao. O denominador é o total do Sul (600). 250 / 600 = 41,67%.',
        },
        {
          id: 'pbi-calculate-m3-e2', kind: 'choice',
          prompt: 'Numa tabela por dProduto[Cor], a medida A = CALCULATE([Vendas], dProduto[Cor] = "Azul") mostra o valor do Azul em todas as linhas. A medida B = CALCULATE([Vendas], KEEPFILTERS(dProduto[Cor] = "Azul")) mostra o quê?',
          options: [
            'O mesmo valor do Azul em todas as linhas',
            'O total geral em todas as linhas',
            'O valor do Azul só na linha Azul; nas outras cores, em branco',
            'Um erro, porque KEEPFILTERS não aceita filtros booleanos',
          ],
          correct: 2,
          explanation: 'KEEPFILTERS faz a interseção com o filtro existente em vez de substituí-lo. Na linha Vermelho, Cor = Vermelho e Cor = Azul ao mesmo tempo não tem linhas: BLANK.',
        },
      ],
    },
  ],
  exam: exam('pbi-calculate', [
    { prompt: 'O que CALCULATE faz?', options: ['Cria uma coluna calculada', 'Avalia uma expressão num contexto de filtro modificado pelos argumentos de filtro', 'Arredonda o resultado de uma medida', 'Só funciona com SUM'], correct: 1, skill: 'CALCULATE', explanation: 'CALCULATE é a função que altera o contexto de filtro antes de calcular a expressão.' },
    { prompt: 'Qual medida retorna sempre o total de vendas da empresa, ignorando todos os filtros do relatório?', options: ['CALCULATE([Vendas])', 'CALCULATE([Vendas], VALUES(dLoja))', 'CALCULATE([Vendas], ALLSELECTED(dLoja[Regiao]))', 'CALCULATE([Vendas], REMOVEFILTERS())'], correct: 3, skill: 'REMOVEFILTERS', explanation: 'REMOVEFILTERS() sem argumentos remove todos os filtros do modelo (exceto RLS).' },
    { prompt: 'Qual a diferença entre CALCULATE([Vendas], dProduto[Preco] > 100) e CALCULATE([Vendas], FILTER(dProduto, dProduto[Preco] > 100))?', options: ['Nenhuma em nenhum caso', 'A primeira substitui o filtro de Preco; a segunda itera a tabela dProduto já filtrada pelo contexto e mantém os outros filtros dela, além de ser mais custosa', 'A segunda é inválida', 'A primeira só funciona em colunas calculadas'], correct: 1, skill: 'FILTER x filtro booleano', explanation: 'Filtros booleanos são atalhos para FILTER(ALL(coluna), ...). FILTER sobre a tabela inteira respeita o contexto atual e é mais pesado: prefira filtrar colunas.' },
    { prompt: 'Para calcular o % de cada produto dentro da sua categoria, qual denominador é adequado?', options: ['CALCULATE([Vendas], ALLEXCEPT(dProduto, dProduto[Categoria]))', 'CALCULATE([Vendas], ALL(dProduto[Categoria]))', 'CALCULATE([Vendas], dProduto[Categoria])', '[Vendas] / COUNTROWS(dProduto)'], correct: 0, skill: 'ALLEXCEPT', explanation: 'ALLEXCEPT remove os filtros de dProduto menos Categoria: o denominador vira o total da categoria.' },
    { prompt: 'O que é transição de contexto?', options: ['Trocar de página no relatório', 'Mudar o tipo de uma coluna', 'Quando CALCULATE (ou uma medida) é avaliado dentro de um contexto de linha, a linha atual vira filtro', 'Migrar um relatório para outro workspace'], correct: 2, skill: 'Transição de contexto', explanation: 'Dentro de um iterador, chamar uma medida converte a linha atual em filtros equivalentes.' },
  ]),
}

// ---------------------------------------------------------------------------
// 5. Inteligência de tempo
// ---------------------------------------------------------------------------
const monthly = {
  caption: '[Vendas] por mês',
  columns: ['Mês', '2024', '2025'],
  rows: [['Jan', 100, 110], ['Fev', 120, 150], ['Mar', 150, 135], ['Abr', 130, 160]],
}

const time: StageDef = {
  id: 'pbi-time',
  name: 'TEMPO',
  subtitle: 'A Torre do Relógio',
  description: 'Crie e marque a tabela calendário, e use TOTALYTD, SAMEPERIODLASTYEAR, DATEADD e YoY % para comparar períodos.',
  narrative: 'A Torre do Relógio guarda todos os dias da cidade, um por linha, sem pular nenhum. De lá, os analistas olham para o ano passado, acumulam meses e medem se a cidade está crescendo.',
  artKey: 'calendar',
  published: true,
  xpReward: 120,
  coinReward: 40,
  examPassScore: 4,
  boss: theChronomancer,
  missions: [
    {
      id: 'pbi-time-m1',
      title: 'Os Dias Contados',
      briefing: 'O relojoeiro quer uma tabela calendário confiável antes de qualquer comparação.',
      exercises: [
        {
          id: 'pbi-time-m1-e1', kind: 'choice',
          prompt: 'Quais requisitos uma tabela de datas precisa cumprir para ser marcada como tabela de datas e funcionar com as funções de inteligência de tempo?',
          options: [
            'Ter só as datas em que houve vendas',
            'Ter uma coluna de data sem horas e sem duplicatas, com todos os dias contínuos cobrindo os anos completos do período analisado',
            'Ter uma coluna de texto no formato "dd/mm/aaaa"',
            'Estar ligada à fato com direção Ambas',
          ],
          correct: 1,
          explanation: 'As funções de tempo deslocam e acumulam datas; se faltar algum dia (ou o ano estiver incompleto), os resultados ficam errados.',
        },
        {
          id: 'pbi-time-m1-e2', kind: 'answer', format: 'number',
          prompt: 'Quantas linhas a tabela abaixo terá?',
          context: { code: { language: 'dax', source: 'dCalendario = CALENDAR ( DATE ( 2024, 1, 1 ), DATE ( 2024, 12, 31 ) )' } },
          answers: [366],
          explanation: 'CALENDAR gera um dia por linha, com os limites incluídos. 2024 é bissexto: 366 dias.',
        },
      ],
    },
    {
      id: 'pbi-time-m2',
      title: 'Acumular e Lembrar',
      briefing: 'O conselho quer o acumulado do ano e o mesmo mês do ano passado lado a lado.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-time-m2-e1', kind: 'answer', format: 'number',
          prompt: 'Qual valor [Vendas YTD] mostra em março de 2025?',
          context: { table: monthly, code: { language: 'dax', source: 'Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )' } },
          answers: [395],
          explanation: 'Acumulado de 2025 até março: 110 + 150 + 135 = 395.',
        },
        {
          id: 'pbi-time-m2-e2', kind: 'answer', format: 'number',
          prompt: 'Qual valor [Vendas LY] mostra em abril de 2025?',
          context: { table: monthly, code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )' } },
          answers: [130],
          explanation: 'SAMEPERIODLASTYEAR desloca o período um ano para trás: abril de 2024 = 130.',
        },
      ],
    },
    {
      id: 'pbi-time-m3',
      title: 'Crescemos ou Não',
      briefing: 'Os números absolutos não bastam: a diretoria quer variações percentuais.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-time-m3-e1', kind: 'answer', format: 'number',
          prompt: 'Qual é o [YoY %] de fevereiro de 2025, em %?',
          context: {
            table: monthly,
            code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )' },
          },
          answers: [25],
          explanation: '(150 − 120) / 120 = 0,25, ou seja, 25%.',
        },
        {
          id: 'pbi-time-m3-e2', kind: 'answer', format: 'number',
          prompt: 'Qual é o [MoM %] de março de 2025, em %?',
          difficulty: 'hard',
          context: {
            table: monthly,
            code: { language: 'dax', source: 'Vendas Mes Ant = CALCULATE ( [Vendas], DATEADD ( dCalendario[Data], -1, MONTH ) )\nMoM % = DIVIDE ( [Vendas] - [Vendas Mes Ant], [Vendas Mes Ant] )' },
          },
          answers: [-10],
          explanation: 'DATEADD(-1, MONTH) em março de 2025 traz fevereiro de 2025 (150). (135 − 150) / 150 = −10%.',
        },
      ],
    },
  ],
  exam: exam('pbi-time', [
    { prompt: 'Por que usar uma dCalendario própria em vez da Data/hora automática do Power BI?', options: ['A automática não existe mais', 'A dCalendario é compartilhada por todas as fatos, permite colunas próprias (ano fiscal, feriados) e evita tabelas ocultas que pesam no modelo', 'Para o relatório ficar colorido', 'Porque a automática não aceita anos bissextos'], correct: 1, skill: 'Tabela calendário', explanation: 'A data automática cria uma tabela oculta por coluna de data; uma dCalendario única é mais leve e flexível.' },
    { prompt: 'Qual medida retorna as vendas do mesmo período do ano anterior?', options: ['CALCULATE([Vendas], PREVIOUSDAY(dCalendario[Data]))', 'TOTALYTD([Vendas], dCalendario[Data])', 'CALCULATE([Vendas], SAMEPERIODLASTYEAR(dCalendario[Data]))', 'CALCULATE([Vendas], ALL(dCalendario))'], correct: 2, skill: 'SAMEPERIODLASTYEAR', explanation: 'SAMEPERIODLASTYEAR desloca as datas do contexto exatamente um ano para trás.' },
    { prompt: 'Qual a diferença entre SAMEPERIODLASTYEAR e DATEADD?', options: ['DATEADD permite deslocar por qualquer intervalo (dias, meses, trimestres, anos); SAMEPERIODLASTYEAR é o caso fixo de −1 ano', 'São idênticas', 'DATEADD só funciona com dias', 'SAMEPERIODLASTYEAR não precisa de tabela calendário'], correct: 0, skill: 'DATEADD', explanation: 'SAMEPERIODLASTYEAR equivale a DATEADD(datas, -1, YEAR).' },
    { prompt: 'As medidas de tempo retornam valores estranhos. A fato tem a coluna DataHora (com horas) e o relacionamento é dCalendario[Data] → fVendas[DataHora]. Qual é o problema?', options: ['Falta um segmentador de ano', 'A medida deveria usar AVERAGE', 'dCalendario precisa ter horas também', 'Os valores com hora não batem com as datas à meia-noite da dCalendario; é preciso uma coluna só de data na fato'], correct: 3, skill: 'Relacionamento com datas', explanation: 'Datas com hora não encontram par exato na dimensão. Separe a data (sem hora) no Power Query.' },
    { prompt: 'O YoY % de um mês ficou em branco. A causa mais provável é:', options: ['O ano anterior não tem vendas nesse mês, e DIVIDE retorna BLANK quando o denominador está vazio', 'A medida usa DIVIDE', 'A tabela calendário está marcada', 'O visual é um gráfico de linhas'], correct: 0, skill: 'YoY %', explanation: 'Sem base de comparação, não existe crescimento percentual; DIVIDE devolve BLANK em vez de erro.' },
  ]),
}

// ---------------------------------------------------------------------------
// 6. Visuais
// ---------------------------------------------------------------------------
const visuals: StageDef = {
  id: 'pbi-visuals',
  name: 'VISUAIS',
  subtitle: 'A Galeria de Neon',
  description: 'Escolha o visual certo, configure segmentadores e interações, use drill, formatação condicional e cuide da acessibilidade.',
  narrative: 'Na Galeria de Neon, os telões disputam a atenção de quem passa. Os bons gráficos respondem uma pergunta em segundos; os ruins brilham muito e não dizem nada.',
  artKey: 'chart',
  published: true,
  xpReward: 130,
  coinReward: 42,
  examPassScore: 4,
  boss: theMirage,
  missions: [
    {
      id: 'pbi-visuals-m1',
      title: 'O Telão Certo',
      briefing: 'Dois pedidos chegaram à galeria. Para cada um, escolha o visual que responde mais rápido.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-visuals-m1-e1', kind: 'choice',
          prompt: 'A diretora quer ver como o faturamento evoluiu mês a mês nos últimos 24 meses e identificar sazonalidade. Qual visual?',
          options: ['Gráfico de linhas com o mês no eixo X', 'Gráfico de pizza por mês', 'Cartão com o total', 'Tabela com 24 colunas'],
          correct: 0,
          explanation: 'Séries temporais contínuas são lidas como tendência; a linha mostra direção, picos e sazonalidade.',
        },
        {
          id: 'pbi-visuals-m1-e2', kind: 'choice',
          prompt: 'O gerente quer comparar o faturamento de 12 categorias e saber quais são as 3 maiores. Qual visual?',
          options: ['Pizza com 12 fatias', 'Gráfico de linhas por categoria', 'Gráfico de barras horizontais ordenado do maior para o menor', 'Mapa de calor sem rótulos'],
          correct: 2,
          explanation: 'Barras alinhadas na mesma base facilitam comparar comprimentos e ler rankings; nomes longos cabem melhor na horizontal.',
        },
      ],
    },
    {
      id: 'pbi-visuals-m2',
      title: 'Fios Invisíveis',
      briefing: 'Os telões estão conectados por fios invisíveis: clicar em um muda os outros. Ou não.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-visuals-m2-e1', kind: 'choice',
          prompt: 'O relatório tem 4 páginas, cada uma com um segmentador de Ano. Os usuários reclamam que precisam escolher o ano em cada página. Qual recurso resolve?',
          options: ['Editar Interações', 'Sincronizar segmentadores (Exibir > Sincronizar segmentadores)', 'Indicadores (bookmarks)', 'Drill through'],
          correct: 1,
          explanation: 'A sincronização aplica a seleção do segmentador em várias páginas ao mesmo tempo.',
        },
        {
          id: 'pbi-visuals-m2-e2', kind: 'answer', format: 'number',
          prompt: 'A página tem um segmentador Ano = 2025, um gráfico de barras de Vendas por Regiao e um cartão de Vendas. Em Editar Interações, o gráfico foi configurado com "Nenhum" sobre o cartão. O usuário clica na barra Norte. Qual valor o cartão mostra?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['Regiao', 'Ano', 'Valor'],
              rows: [['Norte', 2024, 300], ['Norte', 2025, 420], ['Sul', 2024, 500], ['Sul', 2025, 380], ['Leste', 2025, 200], ['Norte', 2025, 80]],
            },
          },
          answers: [1080],
          explanation: 'O clique na barra não afeta o cartão (interação "Nenhum"), mas o segmentador sim: total de 2025 = 420 + 380 + 200 + 80 = 1080.',
        },
      ],
    },
    {
      id: 'pbi-visuals-m3',
      title: 'Cores que Falam',
      briefing: 'A galeria quer destacar problemas com cor, sem deixar ninguém de fora.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'pbi-visuals-m3-e1', kind: 'answer', format: 'number',
          prompt: 'Uma tabela de lojas tem formatação condicional: fundo vermelho quando Atingimento (Vendas / Meta) é menor que 90%. Quantas lojas ficam vermelhas?',
          context: {
            table: {
              caption: 'Vendas x Meta',
              columns: ['Loja', 'Vendas', 'Meta'],
              rows: [['A', 950, 1000], ['B', 800, 1000], ['C', 1200, 1100], ['D', 430, 500], ['E', 880, 1000], ['F', 600, 600]],
            },
          },
          answers: [3],
          explanation: 'Atingimentos: A 95%, B 80%, C 109%, D 86%, E 88%, F 100%. Abaixo de 90%: B, D e E.',
        },
        {
          id: 'pbi-visuals-m3-e2', kind: 'choice',
          prompt: 'Qual conjunto de práticas torna um relatório Power BI mais acessível?',
          options: [
            'Usar só vermelho e verde para indicar bom e ruim',
            'Colocar todo o texto em fonte 8 para caber mais informação',
            'Remover títulos para deixar o visual limpo',
            'Texto alternativo nos visuais, ordem de tabulação lógica, contraste adequado e informação que não depende só da cor (ícones, rótulos)',
          ],
          correct: 3,
          explanation: 'Leitores de tela usam o texto alternativo e a ordem de tabulação; contraste e marcadores além da cor ajudam pessoas com baixa visão ou daltonismo.',
        },
      ],
    },
  ],
  exam: exam('pbi-visuals', [
    { prompt: 'Quando um gráfico de pizza é aceitável?', options: ['Para mostrar evolução no tempo', 'Para mostrar a composição de um todo com poucas partes (2 ou 3) bem diferentes', 'Para comparar 15 categorias', 'Sempre que houver percentuais'], correct: 1, skill: 'Escolha de visual', explanation: 'Ângulos são difíceis de comparar; pizza só funciona com poucas fatias e diferenças claras.' },
    { prompt: 'Qual a diferença entre drill down e drill through?', options: ['São iguais', 'Drill down só funciona em mapas', 'Drill down desce na hierarquia dentro do mesmo visual; drill through leva para outra página com o contexto do item clicado', 'Drill through apaga os filtros'], correct: 2, skill: 'Drill', explanation: 'Drill down navega níveis (ano > mês); drill through abre uma página de detalhe filtrada.' },
    { prompt: 'Para destacar visualmente a relação entre duas medidas numéricas (ex.: desconto médio x margem) por produto, qual visual?', options: ['Gráfico de dispersão', 'Gráfico de linhas', 'Cartão de várias linhas', 'Segmentador'], correct: 0, skill: 'Escolha de visual', explanation: 'A dispersão mostra correlação entre duas variáveis numéricas, com um ponto por item.' },
    { prompt: 'O que acontece por padrão quando você clica numa barra de um gráfico na mesma página de outros visuais?', options: ['Nada', 'O relatório muda de página', 'Os outros visuais são apagados', 'Os outros visuais são filtrados ou realçados (filtragem cruzada / realce cruzado)'], correct: 3, skill: 'Interações', explanation: 'A interação padrão é realce ou filtro cruzado; ela pode ser alterada em Editar Interações.' },
    { prompt: 'Um eixo Y de um gráfico de barras começa em 950 em vez de 0. Qual é o risco?', options: ['Nenhum', 'Exagerar visualmente as diferenças entre as barras', 'O gráfico fica mais lento', 'Os rótulos somem'], correct: 1, skill: 'Integridade visual', explanation: 'Barras codificam valor pelo comprimento; cortar o eixo distorce a proporção percebida.' },
  ]),
}

// ---------------------------------------------------------------------------
// 7. Storytelling, performance e RLS
// ---------------------------------------------------------------------------
const storytelling: StageDef = {
  id: 'pbi-storytelling',
  name: 'STORYTELLING',
  subtitle: 'O Conselho da Torre',
  description: 'Monte dashboards executivos com KPIs e narrativa, deixe o modelo enxuto e rápido, aplique RLS e publique com segurança.',
  narrative: 'No topo da cidade, o Conselho tem dez segundos para cada painel. Dashboards lentos, confusos ou que mostram dados de outra região são jogados da torre.',
  artKey: 'dashboard',
  published: true,
  xpReward: 140,
  coinReward: 45,
  examPassScore: 4,
  boss: theHerald,
  missions: [
    {
      id: 'pbi-storytelling-m1',
      title: 'Dez Segundos',
      briefing: 'O conselheiro-mor vai abrir o painel entre duas reuniões. A mensagem precisa saltar da tela.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'pbi-storytelling-m1-e1', kind: 'choice',
          prompt: 'Onde posicionar os KPIs principais numa página executiva?',
          options: [
            'No rodapé, depois dos detalhes',
            'No topo, à esquerda, onde o olhar começa a leitura (padrão Z/F), seguidos de tendências e detalhes',
            'Espalhados aleatoriamente para chamar atenção',
            'Em uma página oculta acessível por botão',
          ],
          correct: 1,
          explanation: 'Leitores ocidentais começam no canto superior esquerdo; a hierarquia visual deve seguir a ordem das perguntas: como estamos, por quê, onde.',
        },
        {
          id: 'pbi-storytelling-m1-e2', kind: 'choice',
          prompt: 'Qual cartão de KPI comunica melhor o faturamento do mês para um executivo?',
          options: [
            'R$ 1.240.000 em fonte grande, sem referência',
            'Um gráfico de pizza com o faturamento do mês e do ano',
            'R$ 1,24 mi, com "−6% vs meta" em destaque e uma pequena linha de tendência dos últimos 12 meses',
            'Uma tabela com o faturamento diário do mês',
          ],
          correct: 2,
          explanation: 'Um número sem comparação não diz se é bom ou ruim. Meta, variação e tendência dão o contexto para a decisão.',
        },
      ],
    },
    {
      id: 'pbi-storytelling-m2',
      title: 'O Modelo Pesado',
      briefing: 'O painel demora 12 segundos para abrir e o arquivo tem 900 MB. O conselho não espera.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'pbi-storytelling-m2-e1', kind: 'choice',
          prompt: 'Qual ação reduz MAIS o tamanho de um modelo de importação, em geral?',
          options: [
            'Remover colunas não usadas e reduzir a cardinalidade das restantes (ex.: arredondar, separar data e hora, remover IDs de transação desnecessários)',
            'Renomear as tabelas com nomes mais curtos',
            'Trocar medidas por colunas calculadas',
            'Mudar todos os relacionamentos para bidirecionais',
          ],
          correct: 0,
          explanation: 'O motor VertiPaq comprime por coluna, e colunas com muitos valores distintos comprimem mal. Menos colunas e menor cardinalidade = modelo menor e mais rápido.',
        },
        {
          id: 'pbi-storytelling-m2-e2', kind: 'answer', format: 'number',
          prompt: 'A coluna DataHora (precisão de segundos) cobre o ano de 2025 (365 dias) e pode ter até 31.536.000 valores distintos. Se você a separar em Data e Hora (hh:mm:ss), qual é a soma do número máximo de valores distintos das duas novas colunas?',
          answers: [86765],
          explanation: 'Data: no máximo 365 valores. Hora: no máximo 24 × 60 × 60 = 86.400 valores. Soma: 86.765, contra 31,5 milhões da coluna original.',
        },
      ],
    },
    {
      id: 'pbi-storytelling-m3',
      title: 'Cada Um no Seu Andar',
      briefing: 'O painel vai ser publicado para gerentes de várias regiões. Ninguém pode ver o andar do outro.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'pbi-storytelling-m3-e1', kind: 'answer', format: 'number',
          prompt: 'A função de RLS "Sul" tem a regra [Regiao] = "Sul" na tabela dLoja (dLoja → fVendas, 1:*, filtro único). Qual valor um usuário dessa função vê num cartão com a soma de Valor?',
          context: {
            table: {
              caption: 'fVendas',
              columns: ['ID_Loja', 'Valor'],
              rows: [['L1', 200], ['L2', 300], ['L3', 150], ['L1', 100], ['L2', 50]],
            },
            text: 'dLoja: L1 = Sul, L2 = Norte, L3 = Sul.',
          },
          answers: [450],
          explanation: 'O filtro de RLS em dLoja deixa visíveis L1 e L3 e se propaga para a fato: 200 + 150 + 100 = 450.',
        },
        {
          id: 'pbi-storytelling-m3-e2', kind: 'choice',
          prompt: 'A empresa tem 40 gerentes e as regiões mudam todo trimestre. Qual implementação de RLS é mais sustentável?',
          options: [
            'Uma função por gerente com o nome da região fixo na regra',
            'Um relatório separado por região',
            'RLS dinâmica: tabela de permissões (e-mail, região) e uma regra que filtra pelo USERPRINCIPALNAME() do usuário logado',
            'Esconder as páginas de outras regiões',
          ],
          correct: 2,
          explanation: 'Com RLS dinâmica, mudar quem vê o quê é só atualizar a tabela de permissões, sem editar funções nem republicar o modelo.',
        },
      ],
    },
  ],
  exam: exam('pbi-storytelling', [
    { prompt: 'Qual título comunica melhor um gráfico de vendas por região?', options: ['"Gráfico 1"', '"Vendas por Região"', '"Sul cresce 18% e já é a maior região; Norte cai pelo 3º mês"', '"Dados de vendas (fonte: ERP)"'], correct: 2, skill: 'Narrativa', explanation: 'Um título-conclusão diz ao leitor o que olhar e o que concluir.' },
    { prompt: 'Para que serve o Performance Analyzer do Power BI Desktop?', options: ['Medir o tempo de cada visual (consulta DAX, renderização) para encontrar gargalos', 'Contar quantas pessoas abriram o relatório', 'Validar regras de RLS', 'Otimizar automaticamente as medidas'], correct: 0, skill: 'Performance', explanation: 'Ele mostra quanto tempo cada visual gasta em consulta DAX, exibição e outros, e permite copiar a consulta para análise.' },
    { prompt: 'Como testar uma função de RLS antes de publicar?', options: ['Publicar e perguntar aos usuários', 'Em Modelagem > Exibir como, escolhendo a função (e um usuário, no caso de RLS dinâmica)', 'Abrir o Power Query', 'Não é possível testar no Desktop'], correct: 1, skill: 'RLS', explanation: '"Exibir como" simula a visão de uma função ou usuário no próprio Desktop.' },
    { prompt: 'Qual a diferença entre um relatório e um aplicativo (app) no serviço do Power BI?', options: ['Não há diferença', 'O app só funciona no celular', 'O relatório é sempre público na internet', 'O app empacota relatórios e dashboards de um workspace para distribuição controlada a um público amplo, separado da área de trabalho de quem desenvolve'], correct: 3, skill: 'Publicação', explanation: 'Apps separam o ambiente de desenvolvimento do consumo e facilitam distribuir versões estáveis.' },
    { prompt: 'Uma página tem 25 visuais e demora a carregar. Qual é a melhor primeira ação?', options: ['Reduzir a quantidade de visuais, priorizando o que responde à pergunta da página e movendo detalhes para drill through ou outra página', 'Aumentar a resolução da tela', 'Trocar todas as cores', 'Duplicar a página'], correct: 0, skill: 'Performance e layout', explanation: 'Cada visual gera consultas; menos visuais deixam a página mais rápida e mais fácil de entender.' },
  ]),
}

// ---------------------------------------------------------------------------
// 8. Final
// ---------------------------------------------------------------------------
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

const final: StageDef = {
  id: 'pbi-final',
  name: 'A PREFEITURA',
  subtitle: 'O Painel da Cidade Inteira',
  description: 'Caso integrado: modelo, Power Query, DAX com CALCULATE, inteligência de tempo e RLS no mesmo painel, com problemas reais para diagnosticar.',
  narrative: 'Você chegou à Prefeitura. Aqui não há disciplinas separadas: o modelo, as medidas, o calendário e as permissões formam um único painel, e qualquer erro aparece na frente da cidade inteira.',
  artKey: 'crown',
  published: true,
  xpReward: 150,
  coinReward: 50,
  examPassScore: 4,
  boss: powerbiFinalBoss,
  missions: [
    {
      id: 'pbi-final-m1',
      title: 'Os Clientes que Não Somam',
      briefing: 'A cafeteria Aurora quer saber quantos clientes cada categoria atrai. O total da tabela não bate com a soma das linhas e o gerente acha que é bug.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'pbi-final-m1-e1', kind: 'answer', format: 'number',
          prompt: 'Numa tabela por Categoria, qual é o valor de [% Clientes] na linha Doces, em %?',
          context: {
            table: cafeSales,
            code: { language: 'dax', source: 'Clientes = DISTINCTCOUNT ( fVendas[Cliente] )\n\n% Clientes =\nDIVIDE ( [Clientes], CALCULATE ( [Clientes], ALL ( fVendas[Categoria] ) ) )' },
          },
          answers: [75],
          explanation: 'Doces tem Beto, Ana e Caio: 3 clientes. Sem o filtro de Categoria, a cafeteria tem 4 clientes distintos. 3 / 4 = 75%.',
        },
        {
          id: 'pbi-final-m1-e2', kind: 'choice',
          prompt: 'Na mesma tabela por Categoria, [Clientes] mostra Café 3, Doces 3, Salgados 2 e Total 4. O que explicar ao gerente?',
          context: { table: cafeSales },
          options: [
            'É um bug: o total deveria ser 8 e é preciso usar SUMX',
            'O total ignora a categoria Salgados',
            'O relacionamento com dCalendario está duplicando clientes',
            'Está correto: o total recalcula a contagem distinta sobre todas as linhas, e clientes que compraram em várias categorias contam uma vez só',
          ],
          correct: 3,
          explanation: 'Ana aparece em três categorias, Beto e Caio em duas. Medidas não aditivas não devem ser "somadas" no total; o total certo é 4.',
        },
      ],
    },
    {
      id: 'pbi-final-m2',
      title: 'O Mês dos Novos',
      briefing: 'O marketing fez uma campanha em fevereiro e quer medir o que ela trouxe.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'pbi-final-m2-e1', kind: 'answer', format: 'number',
          prompt: 'Num visual por mês, qual valor [Venda por Cliente] mostra em fevereiro de 2025? (2 casas)',
          context: {
            table: cafeSales,
            code: { language: 'dax', source: 'Vendas = SUM ( fVendas[Valor] )\nClientes = DISTINCTCOUNT ( fVendas[Cliente] )\nVenda por Cliente = DIVIDE ( [Vendas], [Clientes] )' },
          },
          answers: [36.25],
          explanation: 'Fevereiro: 45 + 25 + 40 + 35 = 145, com 4 clientes distintos (Caio, Beto, Duda, Ana). 145 / 4 = 36,25.',
        },
        {
          id: 'pbi-final-m2-e2', kind: 'answer', format: 'number',
          prompt: 'Qual valor [Novos Clientes] mostra em fevereiro de 2025?',
          context: {
            table: cafeSales,
            code: {
              language: 'dax',
              source: `Novos Clientes =
VAR ClientesPeriodo = VALUES ( fVendas[Cliente] )
VAR InicioPeriodo = MIN ( dCalendario[Data] )
RETURN
    COUNTROWS (
        FILTER (
            ClientesPeriodo,
            CALCULATE ( MIN ( fVendas[Data] ), REMOVEFILTERS ( dCalendario ) ) >= InicioPeriodo
        )
    )`,
            },
          },
          answers: [2],
          explanation: 'Para cada cliente de fevereiro, a transição de contexto calcula a primeira compra de todos os tempos. Caio (02/02) e Duda (20/02) começaram em fevereiro; Ana e Beto já compravam em janeiro.',
        },
      ],
    },
    {
      id: 'pbi-final-m3',
      title: 'Crescimento com Dono',
      briefing: 'O conselho da Aurora quer saber quem puxou o crescimento do ano e se as metas mensais estão bem modeladas.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'pbi-final-m3-e1', kind: 'answer', format: 'number',
          prompt: 'Que percentual do crescimento total de vendas de 2025 sobre 2024 veio da categoria Salgados? Responda em % com 2 casas.',
          context: {
            table: {
              caption: '[Vendas] e [Vendas LY] por Categoria, ano 2025',
              columns: ['Categoria', 'Vendas LY (2024)', 'Vendas (2025)'],
              rows: [['Café', 1000, 1200], ['Doces', 800, 760], ['Salgados', 500, 640]],
            },
            code: { language: 'dax', source: 'Crescimento = [Vendas] - [Vendas LY]\n\nContribuicao % =\nDIVIDE (\n    [Crescimento],\n    CALCULATE ( [Crescimento], ALL ( dProduto[Categoria] ) )\n)' },
          },
          answers: [46.67],
          explanation: 'Crescimento total: 2600 − 2300 = 300. Salgados cresceu 140. 140 / 300 = 46,67%. Café contribui 66,67% e Doces −13,33%: a soma dá 100%.',
        },
        {
          id: 'pbi-final-m3-e2', kind: 'choice',
          prompt: 'fMetas tem uma linha por mês e categoria, com a data do primeiro dia do mês, ligada a dCalendario[Data]. Num gráfico por dia, a meta aparece inteira no dia 1 e vazia nos outros dias. Qual é a melhor solução?',
          options: [
            'Mudar o relacionamento para bidirecional',
            'Mostrar a meta só nos níveis mês ou acima (por exemplo, retornando BLANK quando ISINSCOPE(dCalendario[Data]) for verdadeiro) ou, se o negócio pedir meta diária, ratear a meta pelos dias no Power Query',
            'Repetir a meta mensal em todos os dias do mês',
            'Relacionar fMetas com fVendas por Categoria',
          ],
          correct: 1,
          explanation: 'A meta tem grão mensal: mostrá-la por dia só faz sentido se houver regra de rateio. Repetir o valor em todos os dias multiplicaria a meta do mês.',
        },
      ],
    },
  ],
  exam: exam('pbi-final', [
    { prompt: 'Uma medida está correta numa tabela por mês, mas o total do ano parece errado. Qual é a primeira coisa a verificar?', options: ['Se a medida é aditiva: o total é recalculado no contexto do total, e não somado a partir das linhas', 'A cor do visual', 'Se o relatório foi publicado', 'O tamanho da fonte'], correct: 0, skill: 'Contexto do total', explanation: 'Totais em DAX reavaliam a medida com menos filtros; médias, contagens distintas e percentuais não somam.' },
    { prompt: 'Depois de publicar, os números do serviço não batem com os do Desktop para um gerente. Qual é a causa mais provável, entre as opções?', options: ['O navegador dele está desatualizado', 'O serviço arredonda valores', 'O gerente está numa função de RLS que filtra os dados que ele vê', 'O Desktop usa outra linguagem de DAX'], correct: 2, skill: 'RLS', explanation: 'No serviço, Visualizadores são filtrados pela RLS; no Desktop você vê tudo, a menos que use "Exibir como".' },
    { prompt: 'Você precisa comparar vendas (grão diário por produto) com orçamento (grão mensal por categoria). O que o modelo precisa ter?', options: ['Um relacionamento direto entre as duas fatos', 'Dimensões compartilhadas no nível comum (calendário e categoria) filtrando as duas fatos', 'Uma única tabela com as duas fatos mescladas', 'Relacionamentos muitos-para-muitos bidirecionais em tudo'], correct: 1, skill: 'Modelagem com várias fatos', explanation: 'Fatos de grãos diferentes se comparam pelas dimensões que têm em comum, no grão mais alto que ambas suportam.' },
    { prompt: 'Uma consulta lê 50 milhões de linhas do SQL Server, mas o relatório só usa os últimos 2 anos. Onde filtrar?', options: ['Num filtro de página do relatório', 'Numa medida DAX com CALCULATE', 'Num segmentador oculto', 'No Power Query, numa etapa que dobre para a fonte (query folding), antes de carregar'], correct: 3, skill: 'Power Query e performance', explanation: 'Filtrar na origem reduz o volume importado, o tempo de atualização e o tamanho do modelo.' },
    { prompt: 'Qual medida retorna as vendas acumuladas do ano anterior até a mesma data?', options: ['CALCULATE([Vendas YTD], SAMEPERIODLASTYEAR(dCalendario[Data]))', 'TOTALYTD([Vendas LY], ALL(dCalendario))', 'CALCULATE([Vendas], ALL(dCalendario[Ano]))', 'SAMEPERIODLASTYEAR([Vendas YTD])'], correct: 0, skill: 'Inteligência de tempo', explanation: 'Deslocar o contexto um ano para trás e avaliar o YTD nele dá o acumulado do ano anterior no mesmo ponto.' },
  ]),
}

export const powerbiCity: CampaignDef = {
  id: 'powerbi-city',
  subjectId: 'powerbi',
  name: 'Power BI City',
  tagline: 'Modele, calcule e conte histórias na cidade dos painéis de neon.',
  narrative:
    'Power BI City nunca dorme. Seus telões mostram números a cada esquina, mas metade deles mente: modelos tortos, medidas que somam médias, calendários com dias faltando e gerentes vendo dados que não deveriam. Você chega como analista novato com uma missão: reconstruir a cidade das fundações (o modelo) até o topo da torre (o conselho), passando pelas destilarias do Power Query, pela casa das medidas DAX e pelo tribunal dos filtros. No fim, o Prefeito Eterno espera para testar tudo de uma vez.',
  stages: [model, powerQuery, daxBasics, calculate, time, visuals, storytelling, final],
}
