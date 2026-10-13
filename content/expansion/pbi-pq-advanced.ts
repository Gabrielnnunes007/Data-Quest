import type { NewStage } from './helpers.ts'

// ---------------------------------------------------------------------------
// Dados compartilhados da fase
// ---------------------------------------------------------------------------
const vendasDia = {
  caption: 'fVendas (consulta no Power Query)',
  columns: ['Data', 'Valor'],
  rows: [
    ['15/03/2025', 100],
    ['28/03/2025', 40],
    ['02/04/2025', 70],
    ['30/04/2025', 30],
    ['10/05/2025', 60],
  ],
}

const pedidos = {
  caption: 'Pedidos',
  columns: ['Pedido', 'ID_Cliente', 'Valor'],
  rows: [
    [1, 'C1', 100],
    [2, 'C2', 50],
    [3, 'C5', 80],
    [4, 'C1', 30],
    [5, 'C3', 60],
  ],
}

const clientes = `Clientes
ID_Cliente | Nome  | Cidade
C1         | Ana   | Recife
C2         | Bruno | Natal
C3         | Carla | Recife
C4         | Davi  | Olinda`

const metasLargas = {
  caption: 'Metas (planilha do financeiro; null = célula vazia)',
  columns: ['Loja', 'Jan', 'Fev', 'Mar'],
  rows: [
    ['L1', 100, 120, null],
    ['L2', 80, 90, 95],
  ],
}

const vendasLojas = `Vendas_L1
Data       | Loja | Valor
10/01/2025 | L1   | 60
25/01/2025 | L1   | 50
14/02/2025 | L1   | 130

Vendas_L2
Data       | Loja | Valor
05/01/2025 | L2   | 40
20/02/2025 | L2   | 70
03/03/2025 | L2   | 100
28/03/2025 | L2   | 20`

const stage: NewStage = {
  id: 'pbi-pq-advanced',
  name: 'POWER QUERY AVANÇADO',
  subtitle: 'O Tear das Consultas',
  description:
    'Vá além do básico no Power Query: os seis tipos de junção, acrescentar com colunas divergentes, pivot e unpivot, agrupar com várias agregações, parâmetros, tabela de datas em M e query folding.',
  narrative:
    'No subsolo da cidade neon funciona o Tear das Consultas, onde fios de tabelas diferentes viram um tecido só. Um fio duplicado engrossa o pano sem ninguém notar; um fio com a cor errada fica de fora. Os tecelões conferem cada ponto antes de mandar o tecido para os telões.',
  artKey: 'merge',
  published: true,
  xpReward: 125,
  coinReward: 41,
  missions: [
    // -----------------------------------------------------------------------
    // M1: combinar com a fase de tempo
    // -----------------------------------------------------------------------
    {
      title: 'O Calendário Tecido à Mão',
      briefing:
        'A Torre do Relógio pediu uma tabela de datas que se monte sozinha a cada atualização, e metas mensais que conversem com ela. Os tecelões vão construir tudo em M, sem digitar uma data sequer.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Quantas datas de MARÇO a lista abaixo contém?',
          context: { code: { language: 'text', source: 'Datas = List.Dates ( #date ( 2024, 2, 1 ), 60, #duration ( 1, 0, 0, 0 ) )\n// List.Dates(início, quantidade, passo): gera "quantidade" datas a partir do início, de 1 em 1 dia.' } },
          answers: [31],
          explanation:
            'A lista começa em 01/02/2024 e tem 60 datas. 2024 é bissexto: fevereiro contribui com 29 datas (01 a 29/02). Sobram 31, que cobrem março inteiro (01 a 31/03). Contar fevereiro com 28 dias levaria a 32 datas em março, o que não existe.',
          skills: ['pbi.m-language', 'pbi.calendar'],
          hints: [
            'A lista começa no primeiro dia de fevereiro. Quantas datas fevereiro de 2024 consome?',
            '2024 é ano bissexto. Desconte de 60 os dias de fevereiro e veja quantos sobram para março.',
            'Fevereiro de 2024 tem 29 dias. As datas restantes começam em 01/03; veja se passam do fim de março.',
          ],
          commonErrors: [
            { answer: 32, message: 'Você contou fevereiro com 28 dias. 2024 é bissexto: fevereiro tem 29 datas, e sobram exatamente 31 para março.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'O calendário dinâmico abaixo usa a menor e a maior data de fVendas. Quantas linhas ele terá?',
          context: {
            table: vendasDia,
            code: {
              language: 'text',
              source:
                'let\n    Inicio = List.Min ( fVendas[Data] ),\n    Fim    = List.Max ( fVendas[Data] ),\n    Datas  = List.Dates ( Inicio, Duration.Days ( Fim - Inicio ) + 1, #duration ( 1, 0, 0, 0 ) ),\n    Tabela = Table.FromList ( Datas, Splitter.SplitByNothing (), { "Data" } )\nin\n    Tabela',
            },
          },
          answers: [57],
          explanation:
            'Inicio = 15/03/2025 e Fim = 10/05/2025. A diferença é de 56 dias (17 até 01/04, mais 30 de abril, mais 9 até 10/05); o + 1 inclui a última data. São 57 linhas: 17 de março, 30 de abril e 10 de maio.',
          skills: ['pbi.m-language', 'pbi.calendar'],
          hints: [
            'Identifique a menor e a maior data de fVendas.',
            'Duration.Days dá a diferença em dias entre as duas datas; o + 1 faz a data final entrar na lista.',
            'Conte os dias de 15/03 a 31/03, depois abril inteiro, depois de 01/05 a 10/05.',
          ],
          commonErrors: [
            { answer: 56, message: 'Essa é a diferença em dias. O + 1 da fórmula inclui a data final, então são 57 datas.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Um colega troca Inicio e Fim por Date.StartOfYear ( List.Min ( fVendas[Data] ) ) e Date.EndOfYear ( List.Max ( fVendas[Data] ) ). Por que essa mudança é recomendada para a dCalendario?',
          context: { code: { language: 'text', source: 'O relatório usa TOTALYTD, SAMEPERIODLASTYEAR e YoY %.' } },
          options: [
            'Porque a tabela fica menor e atualiza mais rápido',
            'Porque List.Dates só aceita o primeiro dia do ano como início',
            'Porque as funções de inteligência de tempo esperam anos completos e contínuos; com o calendário começando em 15/03, comparações e acumulados nos limites do período ficam incompletos',
            'Porque assim a tabela pode ser relacionada a fVendas com direção Ambas',
          ],
          correct: 2,
          explanation:
            'A tabela marcada como tabela de datas precisa ser contínua, e a inteligência de tempo trabalha com anos: acumulados e deslocamentos de período precisam encontrar todas as datas do ano. Começar no primeiro dia de vendas deixa janeiro e fevereiro de fora.',
          skills: ['pbi.calendar', 'pbi.m-language'],
          hints: [
            'Lembre dos requisitos de uma tabela de datas vistos na Torre do Relógio.',
            'TOTALYTD e SAMEPERIODLASTYEAR trabalham com o ano inteiro e com o mesmo período do ano anterior.',
            'O que acontece com um acumulado do ano ou uma comparação com o ano anterior se o calendário começa no meio de março?',
          ],
          commonErrors: [
            { option: 0, message: 'A tabela fica MAIOR, não menor. O ganho é ter anos completos para a inteligência de tempo.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Depois do unpivot, a tabela de metas tem as colunas Ano (número), NumMes (número) e Meta. Para relacioná-la à dCalendario, você precisa de uma coluna de data no primeiro dia do mês. Qual etapa M cria essa coluna?',
          options: [
            'Table.AddColumn ( Metas, "Data", each Date.From ( [Ano] & [NumMes] ), type date )',
            'Table.AddColumn ( Metas, "Data", each #date ( [Ano], [NumMes] ), type date )',
            'Table.AddColumn ( Metas, "Data", each Date.StartOfMonth ( [NumMes] ), type date )',
            'Table.AddColumn ( Metas, "Data", each #date ( [Ano], [NumMes], 1 ), type date )',
          ],
          correct: 3,
          explanation:
            '#date recebe ano, mês e dia, todos números. Com dia 1, cada meta cai no primeiro dia do mês e encontra a data correspondente em dCalendario. O operador & não junta números em M (dá erro), #date sem o dia está incompleto e Date.StartOfMonth precisa de uma data, não de um número.',
          skills: ['pbi.m-language', 'pbi.calendar'],
          hints: [
            'Você tem números de ano e de mês. Qual função M monta uma data a partir de números?',
            '#date precisa de três argumentos: ano, mês e dia.',
            'Escolha a opção que monta a data com o dia fixo no primeiro dia do mês.',
          ],
          commonErrors: [
            { option: 0, message: 'Em M, o operador & concatena textos, listas ou registros. Usado com dois números, gera erro de expressão.' },
            { option: 1, message: '#date exige três argumentos: ano, mês e dia. Faltou o dia.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'O histórico agora inclui uma venda de 2024. Qual valor aparece na linha Mes = 3 da tabela agrupada abaixo?',
          context: {
            table: {
              caption: 'Fonte',
              columns: ['Data', 'Valor'],
              rows: [
                ['10/03/2024', 50],
                ['15/03/2025', 100],
                ['28/03/2025', 40],
                ['02/04/2025', 70],
              ],
            },
            code: {
              language: 'text',
              source:
                'ComMes   = Table.AddColumn ( Fonte, "Mes", each Date.Month ( [Data] ), Int64.Type ),\nAgrupado = Table.Group ( ComMes, { "Mes" }, { { "Total", each List.Sum ( [Valor] ), type number } } )',
            },
          },
          answers: [190],
          explanation:
            'Date.Month devolve só o número do mês, sem o ano. Março de 2024 e março de 2025 viram o mesmo grupo: 50 + 100 + 40 = 190. Para separar os anos, agrupe por Ano e Mes (ou por uma coluna de início do mês).',
          skills: ['pbi.m-language', 'pbi.pq-clean'],
          hints: [
            'Olhe o que a coluna Mes guarda para a venda de 2024.',
            'Date.Month devolve um número de 1 a 12. Duas datas de anos diferentes podem ter o mesmo mês.',
            'Some todas as linhas cujo mês é 3, de qualquer ano.',
          ],
          commonErrors: [
            { answer: 140, message: 'Esse é março de 2025. A coluna Mes não tem o ano, então a venda de março de 2024 entra no mesmo grupo.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O comercial pede o crescimento YoY % por mês. Uma proposta é calcular o YoY numa coluna dentro de uma consulta agrupada por Ano e Mes no Power Query; a outra é uma medida DAX com SAMEPERIODLASTYEAR sobre a dCalendario. Qual escolher?',
          options: [
            'O Power Query, porque cálculos feitos na atualização são sempre melhores',
            'A medida DAX: ela reage a segmentadores e filtros (loja, produto, trimestre) e funciona em qualquer nível; a coluna do Power Query fica fixa no grão Ano × Mes do agrupamento',
            'Tanto faz: os dois respondem igual a qualquer filtro do relatório',
            'O Power Query, porque DAX não consegue comparar períodos',
          ],
          correct: 1,
          explanation:
            'Uma razão calculada na preparação fica congelada no grão em que foi feita: não é possível filtrar por loja nem ver o trimestre sem distorcer a conta. Indicadores que mudam com o contexto do relatório devem ser medidas.',
          skills: ['pbi.column-vs-measure', 'pbi.prior-period'],
          hints: [
            'Pense no que acontece com o YoY quando o usuário clica num segmentador de loja.',
            'O que é calculado no Power Query vira valor armazenado; medidas são calculadas no contexto de cada visual.',
            'Um YoY por trimestre não é a soma dos YoY dos meses. Qual abordagem recalcula no nível que o visual pede?',
          ],
          commonErrors: [
            { option: 2, message: 'A coluna do Power Query é fixa: um filtro de loja não muda o percentual já calculado. Só a medida reage aos filtros.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M2: requisitos de negócio com mesclar e acrescentar
    // -----------------------------------------------------------------------
    {
      title: 'Seis Pontos de Costura',
      briefing:
        'O atacado Fio de Prata pediu várias listas ao mesmo tempo: quem comprou, quem nunca comprou, quanto vende cada cidade e uma lista única de clientes de dois sistemas. Cada pedido pede um ponto de costura diferente.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'A auditoria quer ver tudo: pedidos sem cliente e clientes sem pedido. Você mescla Pedidos (primeira) com Clientes por ID_Cliente usando Junção Externa Completa. Quantas linhas tem o resultado?',
          context: { table: pedidos, code: { language: 'text', source: clientes } },
          answers: [6],
          explanation:
            'A externa completa mantém as linhas das duas tabelas. Os pedidos 1, 2, 4 e 5 encontram cliente (4 linhas). O pedido 3 (C5) entra com o cliente null (1 linha). Davi (C4) entra com o pedido null (1 linha). Total: 6.',
          skills: ['pbi.pq-merge-append'],
          hints: [
            'Separe as linhas em três grupos: pares que se encontram, pedidos sem cliente e clientes sem pedido.',
            'A junção externa completa mantém os três grupos. Cada par encontrado vira uma linha.',
            'Conte os pedidos com cliente cadastrado, some o pedido de C5 e o cliente que não tem pedido.',
          ],
          commonErrors: [
            { answer: 5, message: 'Essa é a externa esquerda (todos os pedidos). A externa completa também traz Davi, o cliente sem pedido.' },
            { answer: 4, message: 'Essa é a junção interna. A externa completa mantém também as linhas sem par dos dois lados.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O CRM quer a lista de clientes cadastrados que NUNCA compraram. Você vai mesclar Pedidos (primeira tabela) com Clientes (segunda). Qual tipo de junção usar?',
          context: { table: pedidos, code: { language: 'text', source: clientes } },
          options: [
            'Anti esquerda (linhas só na primeira)',
            'Externa direita (todas da segunda, correspondentes da primeira)',
            'Anti direita (linhas só na segunda)',
            'Interna (só correspondentes)',
          ],
          correct: 2,
          explanation:
            'As junções anti devolvem as linhas SEM par. Com Pedidos como primeira tabela, os clientes estão na segunda; a anti direita devolve os clientes sem pedido: Davi (C4). A anti esquerda devolveria o pedido 3, de um cliente que não existe no cadastro.',
          skills: ['pbi.pq-merge-append'],
          hints: [
            'Defina em qual das duas tabelas estão as linhas que você quer ver no resultado.',
            'As junções "anti" devolvem só as linhas que NÃO encontram par. "Esquerda" e "direita" dizem de qual tabela.',
            'Os clientes estão na segunda tabela da mesclagem. Qual anti olha para a segunda?',
          ],
          commonErrors: [
            { option: 0, message: 'A anti esquerda devolve linhas da PRIMEIRA tabela sem par: o pedido 3, de C5. O pedido é sobre clientes, que estão na segunda.' },
            { option: 1, message: 'A externa direita traz todos os clientes, inclusive os que compraram. Seria preciso ainda filtrar os nulls; a anti direita faz isso direto.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Agora o CRM quer todos os clientes com os seus pedidos. Você mescla Pedidos (primeira) com Clientes usando Junção Externa Direita e expande. Quantas linhas tem o resultado?',
          context: { table: pedidos, code: { language: 'text', source: clientes } },
          answers: [5],
          explanation:
            'A externa direita mantém todos os clientes da segunda tabela. Ana (C1) tem 2 pedidos (2 linhas), Bruno 1, Carla 1, e Davi entra uma vez, com o pedido null. Total 5. O pedido 3 (C5) fica de fora, porque C5 não está em Clientes.',
          skills: ['pbi.pq-merge-append'],
          hints: [
            'Qual tabela tem todas as linhas preservadas na externa direita?',
            'Cada cliente aparece uma vez para cada pedido seu; um cliente sem pedido aparece uma vez com valores null.',
            'Conte os pedidos de cada cliente cadastrado e some 1 para quem não tem pedido.',
          ],
          commonErrors: [
            { answer: 4, message: 'Você contou uma linha por cliente. Ana tem dois pedidos e aparece duas vezes depois de expandir.' },
            { answer: 6, message: 'Essa é a externa completa. A externa direita não mantém o pedido 3, cujo cliente C5 não está no cadastro.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'A diretoria quer faturamento por cidade. Você mescla Pedidos com Clientes (Externa Esquerda), expande Cidade e agrupa por Cidade com a soma de Valor. Qual valor aparece na linha Recife?',
          context: { table: pedidos, code: { language: 'text', source: clientes } },
          answers: [190],
          explanation:
            'Recife tem Ana (C1) e Carla (C3). Pedidos de C1: 100 e 30; de C3: 60. Total 190. O pedido 3 (C5) vira Cidade = null e forma um grupo próprio com 80, que precisa ser explicado no relatório.',
          skills: ['pbi.pq-merge-append', 'pbi.pq-clean'],
          hints: [
            'Depois da mesclagem, cada pedido ganha a cidade do seu cliente. Quais clientes são de Recife?',
            'O agrupamento soma Valor de todas as linhas que ficaram com a mesma cidade.',
            'Some os pedidos de Ana e de Carla.',
          ],
          commonErrors: [
            { answer: 130, message: 'Você somou só os pedidos de Ana. Carla (C3) também é de Recife.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Para montar uma dimensão única, você acrescenta Clientes_CRM e Clientes_Loja e depois aplica Remover Duplicatas na coluna ID_Cliente. Quantas linhas sobram?',
          context: {
            code: {
              language: 'text',
              source: 'Clientes_CRM   (ID_Cliente): C1, C2, C3\nClientes_Loja  (ID_Cliente): C2, C4, C5, C1\n\nAcrescentado = Table.Combine ( { Clientes_CRM, Clientes_Loja } )\nUnicos       = Table.Distinct ( Acrescentado, { "ID_Cliente" } )',
            },
          },
          answers: [5],
          explanation:
            'Acrescentar empilha as linhas: 3 + 4 = 7. C1 e C2 aparecem nos dois sistemas. Removendo duplicatas pela chave ficam C1, C2, C3, C4 e C5: 5 linhas, uma por cliente, prontas para o lado "um" do relacionamento.',
          skills: ['pbi.pq-merge-append', 'pbi.keys'],
          hints: [
            'Primeiro conte quantas linhas existem depois de empilhar as duas listas.',
            'Remover Duplicatas pela coluna ID_Cliente deixa uma linha por valor distinto da chave.',
            'Liste todos os IDs das duas tabelas e risque os repetidos.',
          ],
          commonErrors: [
            { answer: 7, message: 'Esse é o resultado do acréscimo, antes de remover duplicatas. C1 e C2 estão nos dois sistemas.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Para chegar em dCliente, você criou as consultas Clientes_CRM, Clientes_Loja e Acrescentado, e só a final, dCliente, vai para os relatórios. O modelo ficou com quatro tabelas de clientes. Qual é a prática adequada?',
          options: [
            'Desmarcar "Habilitar carga" nas consultas intermediárias: elas continuam alimentando dCliente, mas não são carregadas no modelo',
            'Excluir as consultas intermediárias; dCliente continua funcionando',
            'Manter as quatro tabelas e escondê-las no modo de exibição de relatório',
            'Relacionar as quatro tabelas entre si para evitar ambiguidade',
          ],
          correct: 0,
          explanation:
            'Consultas de preparação (staging) são etapas do caminho, não tabelas do modelo. Sem a carga, elas continuam sendo avaliadas para alimentar dCliente, mas não ocupam memória nem confundem quem monta relatórios. Excluí-las quebraria dCliente, que as referencia.',
          skills: ['pbi.pq-merge-append', 'pbi.performance'],
          hints: [
            'As consultas intermediárias precisam continuar existindo? E precisam estar no modelo?',
            'No Power Query, uma consulta pode ser usada por outras sem ser carregada no modelo.',
            'Procure a opção que mantém as consultas como etapas de preparação, mas tira as tabelas do modelo.',
          ],
          commonErrors: [
            { option: 1, message: 'dCliente referencia as consultas intermediárias. Excluí-las quebra a consulta final na próxima atualização.' },
            { option: 2, message: 'Esconder no relatório mantém as tabelas carregadas, ocupando memória. O certo é não carregá-las.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M3: diagnosticar e corrigir
    // -----------------------------------------------------------------------
    {
      title: 'Fios Embaraçados',
      briefing:
        'Os tecidos que saíram do tear esta semana têm defeitos: um engordou, outro tem buracos, outro nem chegou a ser tecido. Nenhuma etapa avisou nada. Encontre o fio embaraçado em cada um.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O cadastro Clientes ganhou uma segunda linha para C1 ("C1 | Ana R. | Recife"). Você mescla Pedidos com Clientes (Externa Esquerda), expande Nome e soma Valor. Qual total aparece? O financeiro diz que os pedidos somam 320.',
          context: { table: pedidos, code: { language: 'text', source: `${clientes}\nC1         | Ana R. | Recife` } },
          answers: [450],
          explanation:
            'Cada pedido de C1 encontra DUAS linhas em Clientes e vira duas linhas ao expandir. Os pedidos 1 (100) e 4 (30) são contados duas vezes: 320 + 130 = 450. Nenhuma etapa dá erro. A correção é deixar a chave única em Clientes antes de mesclar.',
          skills: ['pbi.pq-merge-append', 'pbi.keys'],
          hints: [
            'Pense em quantas linhas cada pedido de C1 gera quando a tabela da direita tem C1 duas vezes.',
            'Ao expandir, cada correspondência vira uma linha. Uma chave repetida à direita multiplica as linhas da esquerda.',
            'Duplique os pedidos de C1 e some Valor de todas as linhas.',
          ],
          commonErrors: [
            { answer: 320, message: 'O total certo seria 320, mas C1 aparece duas vezes em Clientes: os pedidos de C1 viram duas linhas cada ao expandir.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Você acrescenta as três planilhas mensais abaixo. Quantas linhas do resultado ficam com a coluna Valor = null?',
          context: {
            code: {
              language: 'text',
              source:
                'Vendas_Jan: colunas Pedido, Valor   (3 linhas)\nVendas_Fev: colunas Pedido, Valor   (2 linhas)\nVendas_Mar: colunas Pedido, valor   (4 linhas)  -- "valor" com v minúsculo\n\nTodas = Table.Combine ( { Vendas_Jan, Vendas_Fev, Vendas_Mar } )',
            },
          },
          answers: [4],
          explanation:
            'Nomes de coluna em M diferenciam maiúsculas e minúsculas. O acréscimo cria duas colunas, Valor e valor. As 4 linhas de março ficam com Valor = null (e as 5 de jan e fev ficam com valor = null). Renomeie a coluna de março antes de acrescentar.',
          skills: ['pbi.pq-merge-append', 'pbi.m-language'],
          hints: [
            'Compare com cuidado os nomes das colunas das três planilhas.',
            'O acréscimo junta colunas pelo NOME exato. Em M, "Valor" e "valor" são nomes diferentes.',
            'Quando uma tabela não tem a coluna Valor, as linhas dela recebem null nessa coluna. Qual planilha não tem "Valor"?',
          ],
          commonErrors: [
            { answer: 0, message: 'M diferencia maiúsculas de minúsculas nos nomes das colunas. "valor" vira uma coluna separada, e as linhas de março ficam sem Valor.' },
            { answer: 5, message: 'Você contou as linhas de janeiro e fevereiro, que ficam null na coluna "valor". A pergunta é sobre a coluna Valor.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Os IDs do sistema de pedidos vieram sem padronização. Você mescla PedidosNovos com Clientes usando Junção Interna. Quantas linhas tem o resultado?',
          context: {
            table: {
              caption: 'PedidosNovos',
              columns: ['Pedido', 'ID_Cliente', 'Valor'],
              rows: [
                [11, 'C1', 40],
                [12, 'c2', 25],
                [13, 'C3', 60],
                [14, 'C1', 15],
                [15, 'C9', 30],
              ],
            },
            code: { language: 'text', source: clientes },
          },
          answers: [3],
          explanation:
            'A mesclagem padrão compara textos diferenciando maiúsculas e minúsculas: "c2" não encontra "C2". Passam 11 (C1), 13 (C3) e 14 (C1). O 15 (C9) não existe no cadastro. A correção é aplicar Text.Upper (ou Text.Trim e Text.Upper) na chave das duas tabelas antes de mesclar.',
          skills: ['pbi.pq-merge-append', 'pbi.pq-clean'],
          hints: [
            'Compare cada ID_Cliente de PedidosNovos, caractere por caractere, com os IDs de Clientes.',
            'A comparação padrão da mesclagem diferencia maiúsculas de minúsculas.',
            'Conte só os pedidos cujo ID é idêntico a um ID de Clientes. Atenção ao pedido 12.',
          ],
          commonErrors: [
            { answer: 4, message: 'A mesclagem diferencia maiúsculas de minúsculas: "c2" não encontra "C2". Só 3 pedidos têm par idêntico.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'Você seleciona a coluna Mes e usa Coluna Dinâmica (pivot) com Valor, escolhendo "Não Agregar". A etapa dá o erro abaixo. Qual é a causa e a correção?',
          context: {
            table: {
              caption: 'Fonte',
              columns: ['Loja', 'Mes', 'Valor'],
              rows: [
                ['Centro', 'Jan', 10],
                ['Centro', 'Fev', 20],
                ['Porto', 'Jan', 5],
                ['Centro', 'Jan', 3],
              ],
            },
            code: { language: 'text', source: 'Expression.Error: Há muitos elementos na enumeração para concluir a operação.' },
          },
          options: [
            'O tipo de Valor está como texto; basta mudar para número',
            'Existem duas linhas para o mesmo par Centro × Jan; sem agregação, a célula teria dois valores. Use uma agregação (Soma) no pivot ou trate as duplicatas antes',
            'A coluna Mes precisa ser ordenada antes do pivot',
            'O pivot só funciona com no máximo duas lojas',
          ],
          correct: 1,
          explanation:
            '"Não Agregar" exige no máximo um valor para cada combinação de linha e coluna. Centro × Jan tem 10 e 3. Com Soma, a célula vira 13; se as duas linhas forem duplicatas indevidas, elas devem ser removidas antes.',
          skills: ['pbi.pq-unpivot'],
          hints: [
            'Monte mentalmente a tabela pivotada: cada loja numa linha, cada mês numa coluna. Alguma célula recebe mais de um valor?',
            'Sem agregação, o pivot precisa de exatamente um valor por combinação de linha e coluna.',
            'Procure a combinação Loja × Mes que aparece duas vezes na fonte.',
          ],
          commonErrors: [
            { option: 0, message: 'O tipo de Valor não causa esse erro. A mensagem diz que há elementos demais: duas linhas para Centro × Jan.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Para contar "clientes por cidade", alguém mesclou Pedidos com Clientes, expandiu Cidade e agrupou por Cidade com a operação Contar Linhas. Qual valor aparece na linha Recife?',
          context: { table: pedidos, code: { language: 'text', source: `${clientes}\n\nAgrupado = Table.Group ( Mesclado, { "Cidade" }, { { "Clientes", each Table.RowCount ( _ ), Int64.Type } } )` } },
          answers: [3],
          explanation:
            'Depois da mesclagem, cada linha é um pedido. Recife tem 3 pedidos (1 e 4 de Ana, 5 de Carla), e Contar Linhas devolve 3, embora sejam 2 clientes. Para clientes, use a operação Contar Linhas Distintas sobre ID_Cliente: List.Count ( List.Distinct ( [ID_Cliente] ) ).',
          skills: ['pbi.pq-clean', 'pbi.grain'],
          hints: [
            'Qual é o grão da tabela depois da mesclagem: um cliente ou um pedido por linha?',
            'Contar Linhas conta as linhas do grupo, não valores distintos de uma coluna.',
            'Conte as linhas de pedidos cujo cliente é de Recife.',
          ],
          commonErrors: [
            { answer: 2, message: 'Esse seria o número certo de clientes, mas a etapa usa Contar Linhas: conta os 3 pedidos de Recife.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O fornecedor renomeou a coluna "Valor" para "Valor_Total" no CSV. A atualização falha na etapa abaixo com: Expression.Error: A coluna \'Valor\' da tabela não foi encontrada. Qual é a correção mais robusta?',
          context: {
            code: {
              language: 'text',
              source: 'Promovidos = Table.PromoteHeaders ( Fonte ),\nTipoAlterado = Table.TransformColumnTypes ( Promovidos, { { "Pedido", Int64.Type }, { "Valor", type number } } )',
            },
          },
          options: [
            'Apagar a etapa TipoAlterado e deixar todas as colunas como texto',
            'Usar Remover Erros depois de TipoAlterado',
            'Recriar a consulta do zero a cada vez que o fornecedor mudar o arquivo',
            'Logo depois de Promovidos, renomear "Valor_Total" para "Valor" (Table.RenameColumns), para que as etapas seguintes continuem usando o nome esperado',
          ],
          correct: 3,
          explanation:
            'As etapas guardam os nomes das colunas no código M. Renomear a coluna nova para o nome que o resto da consulta espera conserta a cadeia inteira com uma linha. Remover Erros remove LINHAS com erro, não resolve uma coluna que não existe; deixar tudo como texto empurra o problema para o modelo.',
          skills: ['pbi.m-language', 'pbi.pq-types'],
          hints: [
            'A mensagem diz que a etapa procura uma coluna pelo nome. O que mudou na fonte?',
            'As etapas M referenciam colunas pelo nome exato. Se o nome muda na origem, as etapas seguintes quebram.',
            'Procure a correção que devolve à coluna o nome que as etapas seguintes já esperam, logo no início.',
          ],
          commonErrors: [
            { option: 1, message: 'Remover Erros tira linhas com valores de erro. Aqui a etapa inteira falha porque a coluna não existe com esse nome.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M4: escolher e comparar abordagens
    // -----------------------------------------------------------------------
    {
      title: 'Teares Concorrentes',
      briefing:
        'Duas guildas de tecelões disputam o contrato da prefeitura. Cada uma montou as consultas de um jeito. Escolha as abordagens que continuam funcionando quando o servidor muda, o volume cresce e a fonte não ajuda.',
      difficulty: 'medium',
      exercises: [
        {
          kind: 'choice',
          prompt:
            'O relatório tem 14 consultas que leem do servidor "sql-dev". Na publicação, todas precisam passar a ler de "sql-prod". Qual abordagem é mais sustentável?',
          options: [
            'Editar o código M das 14 consultas a cada publicação',
            'Duplicar o arquivo: um .pbix para desenvolvimento e outro para produção',
            'Criar um parâmetro Servidor (texto) e usá-lo em Sql.Database ( Servidor, "Vendas" ) em todas as consultas; na publicação, troca-se só o valor do parâmetro',
            'Trocar o nome do servidor no arquivo hosts de cada computador',
          ],
          correct: 2,
          explanation:
            'Parâmetros centralizam valores que mudam entre ambientes: uma troca afeta todas as consultas, e o valor pode ser alterado nas configurações do conjunto de dados no serviço, sem abrir o arquivo.',
          skills: ['pbi.m-language', 'pbi.publishing'],
          hints: [
            'O valor que muda é o mesmo nas 14 consultas. Onde ele deveria ficar?',
            'O Power Query permite criar parâmetros e usá-los dentro das funções de fonte.',
            'Escolha a opção em que mudar de ambiente exige alterar um único valor.',
          ],
          commonErrors: [
            { option: 0, message: 'Editar 14 consultas a cada publicação é lento e fácil de errar: basta esquecer uma para misturar ambientes.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'O parâmetro DataCorte vale #date ( 2025, 4, 1 ). Qual é a soma de Valor das linhas que sobram depois da etapa abaixo?',
          context: { table: vendasDia, code: { language: 'text', source: 'Filtrado = Table.SelectRows ( fVendas, each [Data] >= DataCorte )' } },
          answers: [160],
          explanation:
            'Ficam as datas a partir de 01/04/2025, inclusive: 02/04 (70), 30/04 (30) e 10/05 (60) = 160. Com o corte num parâmetro, a mesma consulta pode carregar só um período em desenvolvimento e o histórico inteiro em produção.',
          skills: ['pbi.m-language', 'pbi.pq-clean'],
          hints: [
            'Substitua DataCorte pelo valor do parâmetro e leia a condição com calma.',
            'O operador >= mantém a data de corte e tudo o que vem depois dela.',
            'Fique com as vendas de abril em diante e some os valores.',
          ],
          commonErrors: [
            { answer: 140, message: 'Essa é a soma ANTES do corte (março). A condição >= DataCorte mantém as vendas a partir de abril.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Para trazer só as vendas de 2025 de uma tabela grande do SQL Server, há duas propostas. A: escrever no conector uma instrução SQL (SELECT ... WHERE Ano = 2025) e depois aplicar várias etapas no Power Query. B: navegar até a tabela e aplicar o filtro Ano = 2025 e as demais etapas no Power Query. Qual comparação é correta?',
          options: [
            'A é sempre melhor, porque SQL escrito à mão é mais rápido',
            'São idênticas em qualquer cenário',
            'B não dobra nada, porque filtros do Power Query sempre rodam localmente',
            'Em B, o filtro e as etapas compatíveis dobram para a fonte; em A, as etapas aplicadas depois da consulta nativa em geral não dobram e rodam no Power Query',
          ],
          correct: 3,
          explanation:
            'Navegar até a tabela e transformar no Power Query permite que o motor traduza filtros, colunas e agrupamentos para SQL. Uma consulta nativa digitada costuma ser o ponto final do folding: o que vem depois é processado localmente. "Exibir Consulta Nativa" mostra até onde o folding chega.',
          skills: ['pbi.pq-folding'],
          hints: [
            'Lembre o que é query folding: quem executa cada etapa, a fonte ou o Power Query?',
            'O motor só consegue traduzir para SQL as etapas que ele mesmo gera a partir da navegação.',
            'Depois de uma consulta SQL escrita à mão, o que acontece com as etapas seguintes?',
          ],
          commonErrors: [
            { option: 2, message: 'Filtros de linhas estão entre as etapas que mais dobram para a fonte, quando a consulta começa pela navegação.' },
            { option: 0, message: 'O SQL manual pode ser eficiente, mas em geral impede o folding das etapas seguintes, que passam a rodar localmente.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'A consulta Vendas lê 40 milhões de linhas do SQL Server e é mesclada com uma planilha Excel de metas por loja. A atualização ficou muito lenta. Qual é o diagnóstico mais provável e a melhor ação?',
          options: [
            'A mesclagem entre fontes diferentes não dobra: o Power Query precisa trazer as linhas para fazer o join localmente. Reduza Vendas na fonte antes (filtro, colunas, agrupamento que dobram) ou mantenha as tabelas separadas e relacione no modelo',
            'O Excel é lento; converter a planilha para CSV resolve',
            'A mesclagem sempre dobra; o problema é a rede',
            'É preciso trocar a junção externa esquerda pela interna, que é dobrável entre fontes',
          ],
          correct: 0,
          explanation:
            'O SQL Server não consegue fazer um join com uma planilha que ele não enxerga. O motor do Power Query busca os dados e faz o join localmente. Quanto menos linhas chegarem, melhor; muitas vezes o mais simples é não mesclar e relacionar as tabelas no modelo.',
          skills: ['pbi.pq-folding', 'pbi.performance'],
          hints: [
            'Uma das tabelas está no SQL Server e a outra num arquivo. Quem consegue executar o join?',
            'Etapas que combinam fontes diferentes não podem ser traduzidas para a linguagem de uma só fonte.',
            'Se o join roda localmente, o que reduz o trabalho dele? E existe alternativa ao join no Power Query?',
          ],
          commonErrors: [
            { option: 3, message: 'O tipo de junção não muda o fato de que as tabelas vêm de fontes diferentes: nenhuma junção entre SQL e Excel dobra para o servidor.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Você seleciona a coluna Mes, usa Coluna Dinâmica com Valor e escolhe a agregação Soma. Qual valor aparece na célula Centro × Jan?',
          context: {
            table: {
              caption: 'Fonte',
              columns: ['Loja', 'Mes', 'Valor'],
              rows: [
                ['Centro', 'Jan', 10],
                ['Centro', 'Fev', 20],
                ['Porto', 'Jan', 5],
                ['Porto', 'Mar', 7],
                ['Centro', 'Jan', 3],
              ],
            },
            code: { language: 'text', source: 'Pivotado = Table.Pivot ( Fonte, List.Distinct ( Fonte[Mes] ), "Mes", "Valor", List.Sum )' },
          },
          answers: [13],
          explanation:
            'O pivot cria uma coluna por mês e uma linha por loja. Com List.Sum, as duas linhas de Centro × Jan (10 e 3) viram uma célula com 13. Centro × Mar fica null, porque não há venda. O pivot é útil para exibir; para o modelo, o formato longo continua sendo o preferido.',
          skills: ['pbi.pq-unpivot'],
          hints: [
            'Depois do pivot, cada combinação Loja × Mes vira uma célula. Quais linhas da fonte caem na célula Centro × Jan?',
            'A agregação define o que fazer quando várias linhas caem na mesma célula.',
            'Some os valores de todas as linhas com Loja = Centro e Mes = Jan.',
          ],
          commonErrors: [
            { answer: 10, message: 'Há duas linhas de Centro × Jan (10 e 3). Com a agregação Soma, a célula recebe 13.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'dCliente recebe uma linha nova a cada alteração de cadastro (colunas ID_Cliente, Cidade, DataAtualizacao). Você quer manter só a versão MAIS RECENTE de cada cliente. Qual abordagem é confiável?',
          options: [
            'Remover Duplicatas em ID_Cliente direto, porque o Power Query sempre mantém a última linha',
            'Agrupar por ID_Cliente com o máximo de DataAtualizacao e mesclar de volta com a tabela original (por ID_Cliente e data), ficando só com a linha da data máxima',
            'Classificar por Cidade e remover duplicatas',
            'Manter todas as versões e usar DISTINCTCOUNT no DAX',
          ],
          correct: 1,
          explanation:
            'Remover Duplicatas mantém a primeira linha que encontra, e a ordem em que as linhas chegam não é garantida (uma ordenação anterior pode ser ignorada sem Table.Buffer). Agrupar pela data máxima e mesclar de volta escolhe a versão certa de forma explícita, qualquer que seja a ordem.',
          skills: ['pbi.pq-merge-append', 'pbi.keys'],
          hints: [
            'Qual linha o Remover Duplicatas mantém? E você controla a ordem em que as linhas chegam a ele?',
            'Uma regra explícita ("a de maior data") é mais confiável do que depender da ordem das linhas.',
            'Primeiro descubra a maior data de cada cliente; depois use essa informação para ficar só com a linha correspondente.',
          ],
          commonErrors: [
            { option: 0, message: 'Remover Duplicatas mantém a PRIMEIRA ocorrência que encontra, e a ordem das linhas não é garantida. Não há regra de "última".' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M5: caso aplicado
    // -----------------------------------------------------------------------
    {
      title: 'Vendas Contra Metas',
      briefing:
        'A rede Trama tem duas lojas, cada uma manda as vendas num arquivo, e o financeiro manda as metas numa planilha com um mês por coluna. A gerente quer saber quais meses bateram a meta no primeiro trimestre. Monte o tear inteiro, ponto por ponto.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Primeiro passo: na consulta Metas, você seleciona Loja e usa Transformar Outras Colunas em Linhas. Quantas linhas tem o resultado?',
          context: { table: metasLargas },
          answers: [5],
          explanation:
            'São 2 lojas × 3 meses = 6 pares, mas o unpivot descarta valores null: a meta vazia de L1 em março não vira linha. Ficam 5.',
          skills: ['pbi.pq-unpivot'],
          hints: [
            'Cada célula de mês vira uma linha (Loja, Atributo, Valor).',
            'O unpivot do Power Query ignora as células null.',
            'Conte as células de mês preenchidas na planilha.',
          ],
          commonErrors: [
            { answer: 6, message: 'O unpivot descarta valores null. A célula vazia de L1 em março não vira linha.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Segundo passo: você acrescenta Vendas_L1 e Vendas_L2, cria Mes = Date.Month ( [Data] ) e agrupa por Loja e Mes com a soma de Valor. Quantas linhas tem a tabela agrupada?',
          context: { code: { language: 'text', source: vendasLojas } },
          answers: [5],
          explanation:
            'Depois do acréscimo há 7 vendas. Agrupando por Loja e Mes: L1 tem janeiro e fevereiro (2 linhas); L2 tem janeiro, fevereiro e março (3 linhas). Total 5. Aqui todas as datas são de 2025, então agrupar pelo número do mês não mistura anos.',
          skills: ['pbi.pq-merge-append', 'pbi.pq-clean'],
          hints: [
            'O agrupamento gera uma linha por combinação distinta de Loja e Mes.',
            'Liste, para cada loja, os meses em que ela teve pelo menos uma venda.',
            'L1 vendeu em quais meses? E L2?',
          ],
          commonErrors: [
            { answer: 7, message: 'Esse é o número de vendas depois do acréscimo. O agrupamento junta as vendas da mesma loja no mesmo mês.' },
            { answer: 3, message: 'Você agrupou só por Mes. O agrupamento é por Loja e Mes: cada loja tem as suas linhas.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Terceiro passo: mesclar a tabela agrupada (Loja, Mes número, Total) com as metas unpivotadas (Loja, Atributo = "Jan"/"Fev"/"Mar", Valor). Como configurar a mesclagem?',
          options: [
            'Selecionar só Loja nas duas tabelas; o mês se acerta sozinho ao expandir',
            'Selecionar Loja e Mes numa tabela e Atributo e Loja na outra, nessa ordem',
            'Antes, converter o mês das metas em número (Jan = 1, Fev = 2, Mar = 3) com o mesmo tipo de Mes; depois selecionar Loja e Mes nas duas tabelas, na mesma ordem (Ctrl + clique)',
            'Acrescentar as duas tabelas em vez de mesclar',
          ],
          correct: 2,
          explanation:
            'A chave aqui é composta (Loja + Mes). Na mesclagem, as colunas são pareadas pela ordem em que são selecionadas, e os valores precisam ser iguais e do mesmo tipo: "Jan" (texto) nunca encontra 1 (número). Mesclar só por Loja multiplicaria as linhas (cada mês de vendas com as três metas).',
          skills: ['pbi.pq-merge-append', 'pbi.keys'],
          hints: [
            'O que identifica uma meta de forma única: só a loja, ou a loja e o mês?',
            'A mesclagem pode usar várias colunas; elas são pareadas pela ordem de seleção e precisam ter valores e tipos compatíveis.',
            'Nas metas o mês é texto ("Jan"); na tabela agrupada, número. O que precisa acontecer antes da mesclagem?',
          ],
          commonErrors: [
            { option: 0, message: 'Mesclando só por Loja, cada mês de vendas encontraria todas as metas da loja e as linhas se multiplicariam.' },
            { option: 1, message: 'As colunas são pareadas pela ordem de seleção: Loja com Atributo e Mes com Loja não combinam. Além disso, "Jan" não é igual a 1.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Com a mesclagem certa feita, quantas linhas (Loja × Mes) têm Total de vendas MAIOR OU IGUAL à Meta?',
          context: { table: metasLargas, code: { language: 'text', source: vendasLojas } },
          answers: [3],
          explanation:
            'Totais: L1 jan 110 (meta 100, bateu), L1 fev 130 (meta 120, bateu), L2 jan 40 (meta 80), L2 fev 70 (meta 90), L2 mar 120 (meta 95, bateu). São 3 linhas.',
          skills: ['pbi.pq-merge-append', 'pbi.interpretation'],
          hints: [
            'Calcule o total de cada loja em cada mês a partir das vendas.',
            'Depois, compare cada total com a meta da mesma loja e do mesmo mês.',
            'L2 em março tem duas vendas. Some as duas antes de comparar com 95.',
          ],
          commonErrors: [
            { answer: 2, message: 'Confira L2 em março: as vendas de 03/03 (100) e 28/03 (20) somam 120, acima da meta de 95.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Qual foi o atingimento da loja L2 no trimestre (soma das vendas ÷ soma das metas), em % com 2 casas?',
          context: { table: metasLargas, code: { language: 'text', source: vendasLojas } },
          answers: [86.79],
          explanation:
            'Vendas da L2: 40 + 70 + 100 + 20 = 230. Metas da L2: 80 + 90 + 95 = 265. 230 / 265 = 86,79%. Note que a média dos atingimentos mensais (50%, 77,78% e 126,32%) daria outro número: o atingimento do período divide os totais.',
          skills: ['pbi.interpretation', 'pbi.divide'],
          hints: [
            'O atingimento do período compara totais, não médias de percentuais.',
            'Some todas as vendas da L2 no trimestre e todas as metas da L2.',
            'Divida a soma das vendas pela soma das metas e multiplique por 100.',
          ],
          commonErrors: [
            { answer: 84.7, message: 'Você tirou a média dos atingimentos mensais. O atingimento do trimestre divide o total vendido pelo total da meta.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'A gerente gostou e quer o painel definitivo, com filtros por dia da semana e por produto nas vendas. Um colega propõe carregar no modelo só a tabela mesclada (Loja, Mes, Total, Meta). Qual é a melhor arquitetura?',
          options: [
            'Carregar só a tabela mesclada, porque ela já tem tudo o que a gerente pediu',
            'Mesclar as metas dentro de cada venda diária, repetindo a meta mensal em cada linha',
            'Carregar só as metas e calcular as vendas com DAX a partir dos arquivos',
            'Carregar fVendas no grão diário e fMetas no grão mensal como tabelas separadas, ligadas a dLoja e à dCalendario (metas no primeiro dia do mês), e comparar com medidas',
          ],
          correct: 3,
          explanation:
            'A tabela mesclada perde o detalhe diário e de produto: os novos filtros não teriam onde agir. Duas fatos com grãos diferentes, ligadas por dimensões compartilhadas, deixam cada uma no seu nível e as medidas fazem a comparação. Repetir a meta em cada venda faria a soma da meta explodir.',
          skills: ['pbi.star-schema', 'pbi.grain'],
          hints: [
            'Os novos filtros (dia da semana, produto) existem no grão de qual tabela?',
            'Agregar no Power Query joga fora o detalhe que os filtros futuros vão precisar.',
            'Pense em duas fatos com grãos diferentes que se encontram por dimensões compartilhadas.',
          ],
          commonErrors: [
            { option: 0, message: 'A tabela mesclada está no grão Loja × Mes: não tem dia nem produto. Os filtros pedidos não teriam onde agir.' },
            { option: 1, message: 'Repetir a meta mensal em cada venda faz SUM da meta multiplicar pelo número de vendas do mês.' },
          ],
        },
      ],
    },
  ],
  exam: [
    {
      prompt: 'Qual tipo de junção mantém todas as linhas das duas tabelas, com null onde não há correspondência?',
      options: ['Interna', 'Externa esquerda', 'Externa completa', 'Anti direita'],
      correct: 2,
      skill: 'Tipos de junção',
      explanation: 'A externa completa une os pares encontrados com as linhas sem par dos dois lados.',
    },
    {
      prompt: 'Mesclando Pedidos (primeira) com Clientes (segunda), qual junção devolve os clientes sem nenhum pedido?',
      options: ['Anti esquerda', 'Anti direita', 'Interna', 'Externa esquerda'],
      correct: 1,
      skill: 'Junções anti',
      explanation: 'A anti direita devolve as linhas da segunda tabela que não encontraram par na primeira.',
    },
    {
      prompt: 'Depois de uma mesclagem externa esquerda, o total de Valor ficou maior que o da tabela original. Qual é a causa mais provável?',
      options: [
        'A junção externa esquerda sempre duplica linhas',
        'O tipo de Valor mudou durante a mesclagem',
        'Valores null foram somados como 1',
        'A chave tem valores repetidos na tabela da direita, e cada correspondência vira uma linha ao expandir',
      ],
      correct: 3,
      skill: 'Chaves duplicadas na mesclagem',
      explanation: 'Uma chave repetida do lado direito multiplica as linhas da esquerda. Garanta chave única antes de mesclar.',
    },
    {
      prompt: 'Na mesclagem padrão do Power Query, "c2" encontra "C2"?',
      options: [
        'Não: a comparação padrão diferencia maiúsculas de minúsculas; padronize as chaves (por exemplo, Text.Upper) antes',
        'Sim, sempre',
        'Só na junção interna',
        'Só se as duas colunas forem do tipo número',
      ],
      correct: 0,
      skill: 'Chaves de texto',
      explanation: 'Chaves de texto precisam ser padronizadas (maiúsculas, espaços) antes da mesclagem.',
    },
    {
      prompt: 'Você acrescenta três tabelas, e uma delas tem a coluna "valor" em vez de "Valor". O que acontece?',
      options: [
        'O Power Query junta as duas colunas automaticamente',
        'O acréscimo falha com erro',
        'O resultado fica com duas colunas, Valor e valor, cada uma com null nas linhas das tabelas que não a têm',
        'A tabela com "valor" é ignorada',
      ],
      correct: 2,
      skill: 'Acrescentar consultas',
      explanation: 'O acréscimo casa colunas pelo nome exato, e nomes em M diferenciam maiúsculas e minúsculas.',
    },
    {
      prompt: 'O pivot com "Não Agregar" falha com "Há muitos elementos na enumeração". O que isso indica?',
      options: [
        'Há colunas demais na tabela',
        'Alguma combinação de linha e coluna do pivot tem mais de um valor; é preciso agregar ou tratar as duplicatas',
        'A coluna de valores está como texto',
        'O pivot não funciona com datas',
      ],
      correct: 1,
      skill: 'Pivot',
      explanation: 'Sem agregação, cada célula do resultado só pode receber um valor.',
    },
    {
      prompt: 'Para contar clientes distintos por cidade numa tabela de pedidos, qual operação de Agrupar usar?',
      options: [
        'Contar Linhas',
        'Soma de ID_Cliente',
        'Máximo de ID_Cliente',
        'Contar Linhas Distintas sobre ID_Cliente',
      ],
      correct: 3,
      skill: 'Agrupar',
      explanation: 'Numa tabela de pedidos, Contar Linhas conta pedidos. Clientes distintos pedem uma contagem distinta da chave.',
    },
    {
      prompt: 'Para que servem os parâmetros no Power Query?',
      options: [
        'Para guardar valores que mudam (servidor, caminho, data de corte) num só lugar e reutilizá-los nas consultas',
        'Para criar medidas DAX',
        'Para acelerar o query folding',
        'Para esconder colunas do relatório',
      ],
      correct: 0,
      skill: 'Parâmetros',
      explanation: 'Um parâmetro troca o valor em todas as consultas que o usam e pode ser ajustado no serviço.',
    },
    {
      prompt: 'Uma consulta começa com uma instrução SQL digitada no conector. O que costuma acontecer com as etapas aplicadas depois?',
      options: [
        'Elas sempre são traduzidas para SQL',
        'Elas são ignoradas',
        'Em geral não dobram para a fonte e rodam no Power Query; prefira navegar até a tabela e transformar ali quando quiser folding',
        'Elas tornam a consulta somente leitura',
      ],
      correct: 2,
      skill: 'Query folding',
      explanation: 'Consultas nativas costumam encerrar o folding. "Exibir Consulta Nativa" ajuda a verificar até onde ele vai.',
    },
    {
      prompt: 'Consultas intermediárias (staging) alimentam a consulta final, mas não são usadas nos relatórios. O que fazer com elas?',
      options: [
        'Excluir, pois não são usadas',
        'Carregar e esconder no relatório',
        'Mesclar todas numa só tabela do modelo',
        'Desmarcar "Habilitar carga": continuam alimentando a consulta final sem ocupar o modelo',
      ],
      correct: 3,
      skill: 'Consultas de preparação',
      explanation: 'Sem carga, a consulta segue disponível como etapa e não vira tabela no modelo.',
    },
  ],
  boss: {
    id: 'pbi-pq-advanced-boss',
    kind: 'quiz',
    name: 'The Loom',
    epithet: 'Tecelão de Fios Dobrados',
    theme: 'Junções, chaves sujas e totais inflados no Power Query',
    artKey: 'serpent:powerbi:PQ',
    difficulty: 'medium',
    xpReward: 265,
    coinReward: 102,
    description:
      'Uma serpente de fios metálicos enrolada no tear do subsolo. Cada vez que ela passa por uma chave repetida, o tecido engrossa; cada vez que encontra uma letra minúscula, um fio fica para trás.',
    lore:
      'The Loom tece relatórios bonitos e errados. Os totais sobem um pouco a cada atualização, ninguém sabe por quê, e os pedidos de produtos sem cadastro desaparecem sem deixar rastro. Só um tecelão que conta as linhas de cada junção consegue desfazer o nó.',
    problem: `A papelaria Grafite mescla os pedidos com o cadastro de produtos para calcular a receita (Qtd × Preco). O total não bate com o caixa.

Mescla padrão: Pedidos (primeira tabela) com Produtos (segunda) por Cod, sem nenhuma etapa de limpeza antes.

Cada resposta certa causa 20 de dano.`,
    context: {
      table: {
        caption: 'Pedidos',
        columns: ['Pedido', 'Cod', 'Qtd'],
        rows: [
          [1, 'A10', 2],
          [2, 'a10', 1],
          [3, 'B20', 4],
          [4, 'C30', 1],
          [5, 'B20', 2],
        ],
      },
      code: {
        language: 'text',
        source: 'Produtos\nCod | Produto  | Preco\nA10 | Lápis    | 2\nB20 | Caderno  | 10\nB20 | Caderno  | 10\nD40 | Régua    | 5',
      },
    },
    objectives: [
      {
        id: 'pbi-pq-advanced-boss-inner',
        label: 'Contar o tecido',
        description: 'Linhas de uma junção interna com chaves sujas.',
        damage: 20,
        mode: 'answer',
        skill: 'Junção interna',
        recoveryStage: 'pbi-pq-advanced',
        question: 'Com a mescla padrão em Junção Interna, quantas linhas tem o resultado depois de expandir?',
        answers: [5],
        format: 'number',
      },
      {
        id: 'pbi-pq-advanced-boss-left',
        label: 'Os fios soltos',
        description: 'Linhas de uma junção externa esquerda.',
        damage: 20,
        mode: 'answer',
        skill: 'Junção externa esquerda',
        recoveryStage: 'pbi-pq-advanced',
        question: 'E com Junção Externa Esquerda, quantas linhas o resultado tem depois de expandir?',
        answers: [7],
        format: 'number',
      },
      {
        id: 'pbi-pq-advanced-boss-cause',
        label: 'O nó escondido',
        description: 'Explicar a receita inflada.',
        damage: 20,
        mode: 'choice',
        skill: 'Chaves duplicadas',
        recoveryStage: 'pbi-pq-advanced',
        question: 'A receita calculada depois da mescla é maior que a do caixa. Qual é a causa principal do excesso?',
        options: [
          'O pedido 2 foi contado duas vezes por causa do "a10" minúsculo',
          'B20 aparece duas vezes em Produtos; cada pedido de Caderno encontra duas linhas e é contado em dobro ao expandir',
          'A Régua (D40) foi somada sem ter pedido',
          'A junção externa esquerda sempre soma os valores null como zero',
        ],
        correct: 1,
      },
      {
        id: 'pbi-pq-advanced-boss-fixed',
        label: 'Tecido limpo',
        description: 'Receita depois de padronizar e deduplicar as chaves.',
        damage: 20,
        mode: 'answer',
        skill: 'Limpeza antes da mesclagem',
        recoveryStage: 'pbi-pq-advanced',
        question: 'Você aplica Text.Upper em Pedidos[Cod], remove as duplicatas de Produtos por Cod e refaz a mescla (Interna). Qual é a soma de Qtd × Preco?',
        answers: [66],
        format: 'number',
      },
      {
        id: 'pbi-pq-advanced-boss-orphans',
        label: 'O fio perdido',
        description: 'Escolher a junção que mostra pedidos sem cadastro.',
        damage: 20,
        mode: 'choice',
        skill: 'Junções anti',
        recoveryStage: 'pbi-pq-advanced',
        question: 'Depois da limpeza, o caixa quer a lista dos pedidos cujo produto não está cadastrado. Qual junção usar (Pedidos como primeira tabela) e o que ela devolve?',
        options: [
          'Anti direita; devolve a Régua (D40)',
          'Interna; devolve os pedidos 1, 2, 3 e 5',
          'Anti esquerda; devolve o pedido 4 (C30)',
          'Externa completa; devolve só o pedido 4',
        ],
        correct: 2,
      },
    ],
    hints: [
      { title: 'Compare letra por letra', cost: 10, body: 'A mesclagem padrão diferencia maiúsculas de minúsculas: "a10" e "A10" são chaves diferentes.' },
      { title: 'Chave repetida', cost: 20, body: 'Se uma chave aparece duas vezes na tabela da direita, cada pedido com essa chave vira duas linhas ao expandir.' },
      { title: 'Conte por pedido', cost: 30, body: 'Para cada pedido, conte quantas linhas de Produtos ele encontra (0, 1 ou 2). Na interna, quem encontra 0 sai; na externa esquerda, fica uma vez com null.' },
      { title: 'Quase lá', cost: 60, body: 'Sem limpeza: pedido 1 encontra 1 linha, 2 encontra 0, 3 e 5 encontram 2 cada, 4 encontra 0. Depois da limpeza, só o pedido 4 fica sem produto.' },
    ],
  },
}

export default stage
