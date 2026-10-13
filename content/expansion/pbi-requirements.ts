import type { NewStage } from './helpers.ts'

const stage: NewStage = {
  id: 'pbi-requirements',
  name: 'REQUISITOS E KPIS',
  subtitle: 'O Balcão dos Pedidos',
  description:
    'Transforme pedidos de negócio em medidas: defina KPIs sem ambiguidade, escolha o grão certo, trate metas, desenhe páginas para cada público e valide os números com quem vai usá-los.',
  narrative:
    'No Balcão dos Pedidos da cidade neon, ninguém chega com uma especificação. Chegam frases: "quero saber se a campanha deu certo", "me mostra os clientes ativos", "preciso de um painel para a diretoria". Cada frase esconde uma definição, um grão, uma meta e um público. Quem constrói a medida antes de entender o pedido entrega um número certo para a pergunta errada.',
  artKey: 'target',
  published: true,
  xpReward: 138,
  coinReward: 44,
  missions: [
    // -----------------------------------------------------------------------
    // M1. Integração: do pedido à medida
    // -----------------------------------------------------------------------
    {
      title: 'Do Pedido à Medida',
      briefing:
        'O primeiro atendimento do dia: frases soltas de gerentes que precisam virar medidas DAX. Para cada uma, descubra o que exatamente se mede, sobre qual conjunto e com qual denominador.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'choice',
          prompt:
            'O diretor comercial pede: "quero saber quanto cada vendedor vende, em média, por cliente atendido no mês". O visual terá Vendedor e Mês. fVendas tem uma linha por item, com Pedido, ID_Cliente e Valor. Qual medida responde ao pedido?',
          options: [
            'DIVIDE ( SUM ( fVendas[Valor] ), COUNTROWS ( fVendas ) )',
            'AVERAGE ( fVendas[Valor] )',
            'DIVIDE ( SUM ( fVendas[Valor] ), DISTINCTCOUNT ( fVendas[ID_Cliente] ) )',
            'DIVIDE ( SUM ( fVendas[Valor] ), COUNTROWS ( dCliente ) )',
          ],
          correct: 2,
          explanation:
            '"Por cliente atendido" define o denominador: clientes distintos que compraram no contexto (vendedor e mês). COUNTROWS(fVendas) e AVERAGE dão média por item; COUNTROWS(dCliente) usaria todos os clientes cadastrados, inclusive os que não foram atendidos.',
          skills: ['pbi.requirements', 'pbi.basic-measures', 'pbi.divide'],
          hints: [
            'Sublinhe no pedido a expressão que diz por quem a venda deve ser dividida.',
            'Cliente atendido é quem aparece na fato no contexto do visual, contado uma vez só.',
            'O denominador deve contar IDs de cliente diferentes dentro da tabela de vendas.',
          ],
          commonErrors: [
            { option: 3, message: 'dCliente tem todos os clientes cadastrados, inclusive quem não comprou com o vendedor no mês. O pedido fala em clientes atendidos.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O marketing pede a "taxa de recompra": percentual dos clientes que compraram no 1º trimestre e voltaram a comprar no 2º trimestre. Qual é a taxa, em %?',
          context: {
            table: {
              caption: 'Clientes com compra em cada trimestre',
              columns: ['Trimestre', 'Clientes'],
              rows: [
                ['T1', 'Ana, Beto, Caio, Duda, Edu'],
                ['T2', 'Beto, Duda, Fabi, Gil'],
              ],
            },
          },
          answers: [40],
          explanation:
            'A base (denominador) são os 5 clientes do T1. Desses, Beto e Duda compraram no T2. 2 / 5 = 40%. Fabi e Gil são novos no T2 e não entram em nenhuma das duas partes.',
          skills: ['pbi.requirements', 'pbi.divide'],
          hints: [
            'Defina primeiro quem forma a base da taxa: o pedido fala de clientes de qual trimestre?',
            'O numerador são os clientes da base que também aparecem no período seguinte.',
            'Conte quantos clientes do T1 estão na lista do T2 e divida pelo tamanho da lista do T1.',
          ],
          commonErrors: [
            { answer: 50, message: 'Você dividiu pelos clientes do T2. A base da recompra são os clientes do T1: 2 de 5.' },
            { answer: 28.57, message: 'Você dividiu por todos os clientes distintos dos dois trimestres. A base são só os clientes do T1.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O financeiro definiu: "receita líquida = valor bruto menos desconto, considerando só pedidos entregues; devolvidos e cancelados ficam fora". Qual é a receita líquida do período?',
          context: {
            table: {
              caption: 'fPedidos',
              columns: ['Pedido', 'ValorBruto', 'Desconto', 'Status'],
              rows: [
                [1, 500, 50, 'Entregue'],
                [2, 300, 0, 'Devolvido'],
                [3, 200, 20, 'Entregue'],
                [4, 400, 40, 'Cancelado'],
                [5, 100, 0, 'Entregue'],
              ],
            },
          },
          answers: [730],
          explanation:
            'Pedidos entregues: 1, 3 e 5. Receita líquida = (500 - 50) + (200 - 20) + (100 - 0) = 450 + 180 + 100 = 730. A definição tem duas regras (status e desconto), e as duas mudam o número.',
          skills: ['pbi.requirements', 'pbi.iterators'],
          hints: [
            'A definição tem duas partes: quais pedidos entram e o que se subtrai de cada um.',
            'Filtre primeiro pelo status pedido; depois calcule bruto menos desconto em cada linha que sobrou.',
            'Só os pedidos 1, 3 e 5 entram; subtraia o desconto de cada um e some.',
          ],
          commonErrors: [
            { answer: 800, message: 'Você filtrou os entregues, mas esqueceu de descontar o desconto de cada pedido.' },
            { answer: 1390, message: 'Você descontou os descontos, mas manteve devolvidos e cancelados. A definição considera só os entregues.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Para a mesma definição de receita líquida (bruto menos desconto, só pedidos entregues), qual medida está correta?',
          options: [
            'SUM ( fPedidos[ValorBruto] ) - SUM ( fPedidos[Desconto] )',
            'SUMX ( FILTER ( fPedidos, fPedidos[Status] <> "Cancelado" ), fPedidos[ValorBruto] - fPedidos[Desconto] )',
            'CALCULATE ( SUMX ( fPedidos, fPedidos[ValorBruto] - fPedidos[Desconto] ), fPedidos[Status] = "Entregue" )',
            'CALCULATE ( SUM ( fPedidos[ValorBruto] ), fPedidos[Status] = "Entregue" ) - SUM ( fPedidos[Desconto] )',
          ],
          correct: 2,
          explanation:
            'O CALCULATE restringe o contexto aos pedidos entregues e o SUMX subtrai o desconto linha a linha. A opção com <> "Cancelado" mantém os devolvidos; a última subtrai os descontos de todos os pedidos, inclusive dos que não foram entregues.',
          skills: ['pbi.calculate', 'pbi.iterators', 'pbi.requirements'],
          hints: [
            'Confira em cada opção se as duas regras da definição foram aplicadas ao MESMO conjunto de pedidos.',
            'O filtro de status precisa valer tanto para o valor bruto quanto para o desconto.',
            'Procure a opção em que o filtro "Entregue" envolve o cálculo inteiro de bruto menos desconto.',
          ],
          commonErrors: [
            { option: 3, message: 'O filtro de status só vale para o valor bruto: o SUM(Desconto) de fora do CALCULATE subtrai descontos de pedidos cancelados e devolvidos.' },
            { option: 1, message: 'Excluir só os cancelados deixa os devolvidos dentro da receita, contra a definição do financeiro.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O diretor quer "a margem da empresa", definida como lucro total sobre receita total. O analista mostrou a média das margens das categorias. Qual é a margem definida pelo diretor, em %?',
          context: {
            table: {
              caption: 'Resultado por categoria',
              columns: ['Categoria', 'Receita', 'Custo', 'Margem %'],
              rows: [
                ['Bebidas', 2000, 1200, '40%'],
                ['Lanches', 1000, 700, '30%'],
                ['Doces', 1000, 400, '60%'],
              ],
            },
          },
          answers: [42.5],
          explanation:
            'Lucro total = 4000 - 2300 = 1700; receita total = 4000. 1700 / 4000 = 42,5%. A média simples das margens (43,33%) dá a Doces, que é pequena, o mesmo peso de Bebidas.',
          skills: ['pbi.requirements', 'pbi.divide', 'pbi.unexpected-totals'],
          hints: [
            'A definição diz o que dividir pelo quê; a coluna de margens por categoria não entra nela.',
            'Calcule o lucro total da empresa (receita menos custo, somados) antes de dividir.',
            'Some receitas e custos das três categorias e divida a diferença pela receita total.',
          ],
          commonErrors: [
            { answer: 43.33, message: '43,33% é a média simples das margens. A definição pede lucro total dividido por receita total, que pondera pela receita.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Você herdou a medida abaixo, sem documentação, e a gerente pergunta: "que pergunta ela responde?". Qual é a descrição correta, para colocar na descrição da medida?',
          context: {
            code: {
              language: 'dax',
              source:
                'Clientes Ativos =\nCALCULATE (\n    DISTINCTCOUNT ( fVendas[ID_Cliente] ),\n    DATESINPERIOD ( dCalendario[Data], MAX ( dCalendario[Data] ), -90, DAY )\n)',
            },
          },
          options: [
            'Clientes cadastrados nos últimos 90 dias',
            'Clientes distintos com pelo menos uma compra nos 90 dias que terminam na última data do período do visual',
            'Clientes que compraram em todos os dias dos últimos 90 dias',
            'Clientes com compra no mês selecionado',
          ],
          correct: 1,
          explanation:
            'DATESINPERIOD cria uma janela de 90 dias que termina no MAX da data do contexto, e DISTINCTCOUNT conta quem aparece na fato nessa janela. Num visual mensal, cada mês olha para os 90 dias que terminam no último dia dele, e não só para o próprio mês.',
          skills: ['pbi.requirements', 'pbi.moving-window'],
          hints: [
            'Leia a medida de dentro para fora: primeiro a janela de datas, depois o que é contado nela.',
            'DATESINPERIOD com -90 e DAY volta 90 dias a partir da data indicada; a data é o MAX do contexto.',
            'A contagem é feita na fato de vendas, sobre IDs distintos de cliente que aparecem nessa janela.',
          ],
          commonErrors: [
            { option: 3, message: 'Num visual mensal, a janela vai 90 dias para trás a partir do fim do mês, então inclui clientes que compraram nos meses anteriores.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M2. Grão e casos-limite
    // -----------------------------------------------------------------------
    {
      title: 'Grão e Exceções',
      briefing:
        'Os pedidos do segundo turno chegam cheios de exceções: metas mensais que precisam descer para as lojas, fretes repetidos, cancelamentos que mudam de mês, lojas novas sem meta. Cada exceção pede uma regra explícita.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A meta de outubro da região Sul é 90.000. O comercial definiu: "a meta de cada loja é a meta da região rateada pela participação da loja nas vendas do ano anterior". Qual é a meta de outubro da loja Lume?',
          context: {
            table: {
              caption: 'Vendas do ano anterior (região Sul)',
              columns: ['Loja', 'Vendas LY'],
              rows: [['Lume', 300000], ['Brasa', 150000]],
            },
          },
          answers: [60000],
          explanation:
            'Participação de Lume = 300.000 / 450.000 = 2/3. Meta = 90.000 × 2/3 = 60.000. A meta nasce no grão região × mês; descer para loja exige uma regra de rateio definida pelo negócio, não uma divisão igual.',
          skills: ['pbi.requirements', 'pbi.grain'],
          hints: [
            'A meta foi definida num nível acima da loja; o pedido diz qual critério usar para distribuí-la.',
            'Calcule quanto Lume representa das vendas do ano anterior da região.',
            'Multiplique a meta da região pela fração de Lume nas vendas do ano anterior.',
          ],
          commonErrors: [
            { answer: 45000, message: '45.000 é a divisão igual entre as duas lojas. A regra do comercial rateia pela participação nas vendas do ano anterior.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O logístico pede o "custo total de frete do dia". fItens tem uma linha por item, e a coluna Frete traz o frete do pedido repetido em cada item. Qual é o custo de frete correto?',
          context: {
            table: {
              caption: 'fItens',
              columns: ['Pedido', 'Item', 'Frete'],
              rows: [[1, 'A', 20], [1, 'B', 20], [1, 'C', 20], [2, 'A', 15], [3, 'D', 10], [3, 'E', 10]],
            },
          },
          answers: [45],
          explanation:
            'O frete é um atributo do pedido, não do item. Cada pedido conta uma vez: 20 + 15 + 10 = 45. SUM(fItens[Frete]) daria 95, porque repete o frete do pedido 1 três vezes e o do pedido 3 duas.',
          skills: ['pbi.grain', 'pbi.requirements'],
          hints: [
            'Pergunte a qual entidade o frete pertence: ao item ou ao pedido?',
            'Um valor do pedido repetido em várias linhas de item não pode ser somado linha a linha.',
            'Pegue o frete uma vez por pedido distinto e some.',
          ],
          commonErrors: [
            { answer: 95, message: '95 soma o frete em todas as linhas de item, repetindo o mesmo frete do pedido. Some uma vez por pedido.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Ainda sobre o frete repetido em fItens, qual solução é a mais adequada para o modelo?',
          options: [
            'Frete = AVERAGE ( fItens[Frete] )',
            'Frete = DIVIDE ( SUM ( fItens[Frete] ), COUNTROWS ( fItens ) )',
            'Frete = SUM ( fItens[Frete] ) e avisar que o número é aproximado',
            'Levar o frete para uma tabela no grão de pedido (fPedidos) e somar lá; enquanto ela não existir, SUMX ( VALUES ( fItens[Pedido] ), CALCULATE ( MAX ( fItens[Frete] ) ) )',
          ],
          correct: 3,
          explanation:
            'Cada fato deve guardar medidas do seu próprio grão. Uma fPedidos com uma linha por pedido resolve de vez; o SUMX sobre pedidos distintos com MAX pega o frete uma vez por pedido e funciona em qualquer filtro. Média por item não é custo total.',
          skills: ['pbi.grain', 'pbi.iterators', 'pbi.star-schema'],
          hints: [
            'O problema é de grão: um atributo de pedido está guardado numa tabela de itens.',
            'A solução estrutural muda o modelo; a provisória precisa iterar algo com uma linha por pedido.',
            'Procure a opção que soma um frete por pedido distinto, ou que move o frete para o grão de pedido.',
          ],
          commonErrors: [
            { option: 0, message: 'A média do frete por item não é o custo total do dia; o pedido logístico é uma soma, contada uma vez por pedido.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O KPI "taxa de cancelamento" foi definido como: pedidos cancelados ÷ pedidos criados, atribuídos ao mês de CRIAÇÃO do pedido. Qual é a taxa de janeiro, em %?',
          context: {
            table: {
              caption: 'Pedidos por mês de criação e de cancelamento',
              columns: ['Mês de criação', 'Pedidos criados', 'Cancelados em jan', 'Cancelados em fev'],
              rows: [['Jan', 40, 3, 2], ['Fev', 50, 0, 4]],
            },
          },
          answers: [12.5],
          explanation:
            'Pelo mês de criação, janeiro tem 40 pedidos e 3 + 2 = 5 cancelados (inclusive os cancelados em fevereiro). 5 / 40 = 12,5%. No modelo, isso significa usar a data de criação (relacionamento ativo) mesmo para contar cancelamentos, e o número de janeiro pode mudar depois que o mês fecha.',
          skills: ['pbi.requirements', 'pbi.inactive-relationship'],
          hints: [
            'A definição escolhe qual data manda: a de criação. Os cancelamentos acompanham o pedido.',
            'Todo pedido criado em janeiro e cancelado em qualquer mês conta para janeiro.',
            'Some os cancelamentos dos pedidos criados em janeiro e divida pelos pedidos criados em janeiro.',
          ],
          commonErrors: [
            { answer: 7.5, message: '7,5% usa só os cancelamentos ocorridos em janeiro. Pela definição, os pedidos de janeiro cancelados em fevereiro também contam para janeiro.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O KPI "clientes novos" foi definido como "clientes cuja primeira compra de todos os tempos ocorreu no mês". O sistema atual só tem vendas a partir de jan/2024 (migração), e o gráfico mostra 12.000 novos em jan/2024 e cerca de 900 nos meses seguintes. Como tratar?',
          options: [
            'Publicar assim: o pico mostra que janeiro de 2024 foi um mês excepcional',
            'Trocar a definição para "clientes com compra no mês"',
            'Mostrar a série a partir de um mês com histórico suficiente (por exemplo, jan/2025) ou trazer o histórico do sistema antigo, e registrar a limitação na documentação do KPI',
            'Dividir os 12.000 igualmente pelos meses de 2024',
          ],
          correct: 2,
          explanation:
            'Em jan/2024, todos os clientes antigos parecem novos porque não há compras anteriores no sistema. É um efeito do início dos dados, não do negócio. Ou se traz o histórico, ou se mostra o KPI só quando ele é confiável, com a limitação registrada.',
          skills: ['pbi.requirements', 'pbi.interpretation'],
          hints: [
            'Pense em quem aparece como "novo" no primeiro mês de dados de qualquer sistema.',
            'Sem histórico anterior, a regra "primeira compra de todos os tempos" não consegue separar novos de antigos.',
            'A resposta certa preserva a definição e trata o período em que os dados não a sustentam.',
          ],
          commonErrors: [
            { option: 0, message: 'O pico é artificial: todos os clientes antigos fazem a "primeira compra" do sistema em jan/2024. Publicar assim engana a diretoria.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A loja Nova abriu este mês e ainda não tem meta cadastrada. O cartão [Atingimento] = DIVIDE([Vendas], [Meta]), sem filtros, mostra um valor que animou a diretoria. Qual valor, em %?',
          context: {
            table: {
              caption: 'Vendas e Meta por loja',
              columns: ['Loja', 'Vendas', 'Meta'],
              rows: [['Lume', 900, 1000], ['Brasa', 1100, 1000], ['Nova', 500, null]],
            },
          },
          answers: [125],
          explanation:
            'No cartão, Vendas = 2500 (com a loja Nova) e Meta = 2000 (sem meta para Nova): 125%. Comparando só lojas com meta, o atingimento é 2000 / 2000 = 100%. O requisito precisa dizer o que fazer com lojas sem meta: excluí-las do numerador ou cadastrar uma meta.',
          skills: ['pbi.requirements', 'pbi.divide', 'pbi.unexpected-totals'],
          hints: [
            'Compare quais lojas entram no numerador e quais entram no denominador do cartão.',
            'Uma loja sem meta soma vendas, mas não soma meta: o atingimento agregado fica distorcido.',
            'Some as vendas das três lojas e divida pela soma das metas existentes.',
          ],
          commonErrors: [
            { answer: 100, message: '100% seria o atingimento sem a loja Nova. O cartão soma as vendas da Nova no numerador e não tem meta dela no denominador.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M3. Erro pouco evidente: o KPI que responde outra pergunta
    // -----------------------------------------------------------------------
    {
      title: 'O KPI que Mente',
      briefing:
        'Os indicadores desta ala do balcão estão todos "funcionando": nenhum dá erro, todos mostram números plausíveis. O problema é que alguns respondem a uma pergunta diferente da que o negócio fez.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O negócio define "cliente ativo" como quem comprou nos últimos 90 dias. A medida atual conta dCliente[Status] = "Ativo", campo preenchido à mão no CRM. Data de referência: 30/09/2026. Pela definição do negócio, quantos clientes estão ativos?',
          context: {
            table: {
              caption: 'dCliente (com a data da última compra)',
              columns: ['Cliente', 'Status (CRM)', 'Ultima compra'],
              rows: [
                ['A', 'Ativo', '2026-09-10'],
                ['B', 'Ativo', '2026-03-15'],
                ['C', 'Inativo', '2026-08-20'],
                ['D', 'Ativo', '2025-12-01'],
                ['E', 'Ativo', '2026-09-28'],
                ['F', 'Inativo', '2025-06-01'],
              ],
            },
          },
          answers: [3],
          explanation:
            'A janela de 90 dias até 30/09/2026 começa no início de julho. Compraram nela: A (10/09), C (20/08) e E (28/09) = 3. A medida atual mostra 4 (A, B, D, E), porque o campo do CRM está desatualizado: B e D não compram há meses e C voltou a comprar.',
          skills: ['pbi.requirements', 'pbi.interpretation'],
          hints: [
            'Ignore a coluna de status do CRM: a definição do negócio é baseada em comportamento de compra.',
            'Determine o início da janela de 90 dias que termina em 30/09/2026.',
            'Conte os clientes cuja última compra é de julho, agosto ou setembro de 2026.',
          ],
          commonErrors: [
            { answer: 4, message: '4 é a contagem do campo Status do CRM. Pela definição (compra nos últimos 90 dias), B e D não estão ativos e C está.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O KPI de churn mensal foi definido como "clientes perdidos no mês ÷ clientes ativos no INÍCIO do mês". A medida em produção é a de baixo. Qual é o problema?',
          context: {
            code: { language: 'dax', source: 'Churn % =\nDIVIDE ( [Clientes Perdidos], [Clientes Ativos Fim do Mes] )' },
          },
          options: [
            'Nenhum: início e fim do mês dão sempre o mesmo resultado',
            'DIVIDE deveria ser trocado pelo operador /',
            'A medida deveria usar SUMX sobre os clientes',
            'O denominador está errado: a base no fim do mês já exclui os perdidos (e inclui os novos), então o churn fica distorcido; é preciso usar a base no início do mês',
          ],
          correct: 3,
          explanation:
            'A base de churn é quem podia ser perdido: os ativos no início do período. A base no fim já perdeu os clientes que saíram e ganhou os novos, o que muda a taxa conforme o volume de aquisição.',
          skills: ['pbi.requirements', 'pbi.divide'],
          hints: [
            'Compare o que a definição pede no denominador com o que a medida usa.',
            'Quem está ativo no fim do mês já não inclui os clientes perdidos durante o mês.',
            'Procure a opção que aponta a diferença de base entre início e fim do período.',
          ],
          commonErrors: [
            { option: 0, message: 'As bases mudam ao longo do mês: perdas saem e clientes novos entram. Com aquisição forte, o churn sobre a base final parece menor.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A meta é de 100 por mês. A medida [Atingimento YTD] = DIVIDE([Vendas YTD], [Meta]) mostra 620% em junho. Qual valor ela deveria mostrar em junho, em %? (2 casas)',
          context: {
            table: {
              caption: 'Vendas e meta de jan a jun',
              columns: ['Mes', 'Vendas', 'Meta'],
              rows: [['Jan', 90, 100], ['Fev', 110, 100], ['Mar', 100, 100], ['Abr', 95, 100], ['Mai', 105, 100], ['Jun', 120, 100]],
            },
          },
          answers: [103.33],
          explanation:
            'O numerador acumula o ano (620), mas o denominador é só a meta de junho (100): 620%. A comparação precisa estar no mesmo período: vendas YTD ÷ meta YTD = 620 / 600 = 103,33%. A medida certa usa algo como TOTALYTD([Meta], dCalendario[Data]) no denominador.',
          skills: ['pbi.ytd', 'pbi.requirements', 'pbi.divide'],
          hints: [
            'Verifique se numerador e denominador cobrem o mesmo intervalo de tempo.',
            'Se as vendas são acumuladas do ano, a meta também precisa ser acumulada até o mesmo mês.',
            'Some as vendas de janeiro a junho e divida pela soma das metas de janeiro a junho.',
          ],
          commonErrors: [
            { answer: 620, message: '620% é o valor errado que a medida mostra: vendas acumuladas divididas pela meta de um mês só.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A pesquisa de satisfação usa o NPS: % de promotores (notas 9 e 10) menos % de detratores (notas 0 a 6). O painel atual mostra a média das notas. Qual é o NPS das respostas abaixo?',
          context: {
            table: {
              caption: 'Notas recebidas',
              columns: ['Resposta', 'Nota'],
              rows: [[1, 10], [2, 9], [3, 9], [4, 8], [5, 7], [6, 6], [7, 3], [8, 10], [9, 5], [10, 9]],
            },
          },
          answers: [20],
          explanation:
            'Promotores (9 ou 10): 5 de 10 = 50%. Detratores (0 a 6): notas 6, 3 e 5 = 30%. NPS = 50 - 30 = 20. A média das notas (7,6) é outro indicador, com outra escala: o painel estava respondendo a outra pergunta.',
          skills: ['pbi.requirements', 'pbi.basic-measures'],
          hints: [
            'Classifique cada nota em promotor, neutro ou detrator antes de qualquer conta.',
            'Os neutros (7 e 8) entram no total de respostas, mas não somam nem subtraem.',
            'Calcule o percentual de promotores e o de detratores sobre as 10 respostas e subtraia.',
          ],
          commonErrors: [
            { answer: 7.6, message: '7,6 é a média das notas, que é o que o painel mostra hoje. O NPS é % de promotores menos % de detratores.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O KPI "ticket médio por pedido" ficou bem abaixo do que o financeiro calcula. fVendas tem uma linha por item de pedido. Qual é o diagnóstico?',
          context: {
            code: { language: 'dax', source: 'Ticket Medio = DIVIDE ( SUM ( fVendas[Valor] ), COUNTROWS ( fVendas ) )' },
          },
          options: [
            'O denominador conta linhas de item, não pedidos; com vários itens por pedido, o ticket fica menor. Use DISTINCTCOUNT ( fVendas[Pedido] )',
            'DIVIDE arredonda o resultado para baixo',
            'O numerador deveria usar SUMX',
            'O financeiro deve estar incluindo impostos; a medida está certa',
          ],
          correct: 0,
          explanation:
            'O grão da fato é o item. COUNTROWS conta itens, então a medida calcula "valor médio por item". O requisito pede por pedido: o denominador é o número de pedidos distintos.',
          skills: ['pbi.grain', 'pbi.basic-measures'],
          hints: [
            'Descubra o que cada linha de fVendas representa.',
            'COUNTROWS conta linhas da tabela; se cada linha é um item, ele conta itens.',
            'Troque mentalmente o denominador por algo que conte cada pedido uma vez só.',
          ],
          commonErrors: [
            { option: 3, message: 'Antes de culpar a outra fonte, verifique o grão: a medida divide pelo número de itens, não de pedidos.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Num cartão filtrado em 2025, a medida [Crescimento %] abaixo mostra um valor negativo, embora as vendas tenham subido de 1.000 (2024) para 1.200 (2025). Qual valor ela mostra, em %? (2 casas)',
          context: {
            code: { language: 'dax', source: 'Crescimento % =\nDIVIDE ( [Vendas LY] - [Vendas], [Vendas] )' },
          },
          answers: [-16.67],
          explanation:
            'A medida inverte a ordem e a base: (1000 - 1200) / 1200 = -16,67%. A definição de crescimento é (atual - anterior) / anterior = (1200 - 1000) / 1000 = +20%.',
          skills: ['pbi.prior-period', 'pbi.divide'],
          hints: [
            'Leia com atenção a ordem dos termos do numerador e qual valor está no denominador.',
            'Substitua [Vendas] por 1.200 e [Vendas LY] por 1.000 na fórmula exatamente como ela está escrita.',
            'Calcule (1000 - 1200) / 1200.',
          ],
          commonErrors: [
            { answer: 20, message: '+20% é o crescimento correto, mas a medida, como está escrita, calcula (1000 - 1200) / 1200.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M4. Decisões: grão, metas, páginas e público
    // -----------------------------------------------------------------------
    {
      title: 'A Planta da Torre',
      briefing:
        'Com as definições acertadas, é hora de desenhar a torre: quem vai ler cada andar, em que grão cada número existe e como a meta conversa com o realizado. Cada escolha tem uma restrição do negócio.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'choice',
          prompt:
            'Três públicos vão usar o mesmo modelo: a diretoria (abre no celular, uma vez por semana, quer saber se está no rumo), os gerentes de loja (todo dia, querem saber o que fazer hoje) e os analistas (exploram causas). Qual estrutura de páginas atende melhor?',
          options: [
            'Uma única página com todos os visuais, para que todos vejam tudo',
            'Uma página executiva com 3 a 5 KPIs contra meta e tendência (com layout para celular); uma página operacional por loja com o detalhe do dia; e páginas de análise com drill through para os analistas',
            'Uma página por medida do modelo',
            'Exportar tabelas para Excel para cada público',
          ],
          correct: 1,
          explanation:
            'Cada público tem uma pergunta e uma frequência diferentes. Separar as páginas por decisão (rumo, ação do dia, investigação) mantém cada página enxuta, e o drill through liga o resumo ao detalhe sem poluir a visão executiva.',
          skills: ['pbi.requirements', 'pbi.visual-choice'],
          hints: [
            'Liste, para cada público, a pergunta que ele faz e com que frequência.',
            'Uma página deve servir a uma decisão; detalhes podem ficar a um clique de distância.',
            'Procure a opção que separa resumo, operação e investigação e liga as páginas entre si.',
          ],
          commonErrors: [
            { option: 0, message: 'Uma página com tudo obriga a diretoria a procurar os 3 números que importam no meio de dezenas de visuais.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'A meta é mensal (fMetas com uma linha por loja e mês), as vendas são diárias. O gerente pede um gráfico diário de "como estou em relação à meta". Qual abordagem atende sem distorcer a meta?',
          options: [
            'Relacionar fMetas a dCalendario pela data de 1º do mês e mostrar a meta por dia',
            'Repetir a meta mensal em todos os dias do mês',
            'Comparar vendas acumuladas no mês até o dia com a meta proporcional aos dias decorridos (meta do mês × dias decorridos ÷ dias do mês), calculada numa medida',
            'Mostrar só a meta anual, que é mais estável',
          ],
          correct: 2,
          explanation:
            'A meta não existe por dia, mas a pergunta "estou no ritmo?" pode ser respondida comparando o acumulado do mês com a meta proporcional ao tempo decorrido. Mostrar a meta inteira no dia 1, ou repeti-la em todos os dias, distorce a leitura.',
          skills: ['pbi.grain', 'pbi.requirements', 'pbi.ytd'],
          hints: [
            'A meta tem grão mensal; a pergunta do gerente é sobre o ritmo dentro do mês.',
            'Compare grandezas compatíveis: acumulado até o dia contra a parte da meta que corresponde aos dias passados.',
            'Procure a opção que distribui a meta proporcionalmente ao tempo dentro de uma medida.',
          ],
          commonErrors: [
            { option: 1, message: 'Repetir a meta mensal em cada dia faz o total do mês virar 30 vezes a meta, e cada dia parece muito abaixo do esperado.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Outubro tem 31 dias e meta de 31.000. Hoje é dia 13 (13 dias completos) e as vendas acumuladas do mês são 11.700. Qual é o atingimento proporcional (pro rata) da meta, em %?',
          answers: [90],
          explanation:
            'Meta proporcional = 31.000 × 13 / 31 = 13.000. Atingimento = 11.700 / 13.000 = 90%. Contra a meta cheia, o cartão mostraria 37,74%, um número que parece péssimo só porque o mês não acabou.',
          skills: ['pbi.requirements', 'pbi.divide'],
          hints: [
            'Antes de dividir, ajuste a meta para o pedaço do mês que já passou.',
            'A meta proporcional é a meta do mês multiplicada pela fração de dias decorridos.',
            'Calcule 31.000 × 13 / 31 e depois divida 11.700 por esse valor.',
          ],
          commonErrors: [
            { answer: 37.74, message: '37,74% compara 13 dias de vendas com a meta do mês inteiro. O pedido é o atingimento proporcional aos dias decorridos.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O marketing quer classificar clientes em faixas (Ouro se comprou mais de R$ 5.000) e exige: "a faixa deve ser calculada para o ano escolhido no segmentador". Como implementar?',
          options: [
            'Coluna calculada em dCliente com a soma de todas as compras do cliente',
            'Coluna calculada em dCliente com as compras do ano atual (YEAR(TODAY()))',
            'Segmentação dinâmica: uma tabela de faixas (sem relacionamento) e uma medida que conta os clientes cujo [Vendas] no contexto do segmentador cai em cada faixa',
            'Uma faixa fixa no Power Query, atualizada uma vez por ano',
          ],
          correct: 2,
          explanation:
            'Colunas calculadas são avaliadas na atualização do modelo e não enxergam segmentadores. Se a faixa depende do ano escolhido, ela precisa ser calculada por uma medida, no contexto de filtro do visual.',
          skills: ['pbi.column-vs-measure', 'pbi.requirements'],
          hints: [
            'O requisito diz que a classificação muda conforme a escolha do usuário no relatório.',
            'Pense em quando uma coluna calculada é avaliada e se ela vê os filtros do segmentador.',
            'Procure a opção em que a faixa é decidida por uma medida avaliada no contexto do visual.',
          ],
          commonErrors: [
            { option: 1, message: 'A coluna com YEAR(TODAY()) é calculada na atualização e fica fixa no ano corrente; escolher 2024 no segmentador não muda a faixa.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O KPI "tempo médio de entrega" foi definido por pedido. fItens tem uma linha por item e repete em cada item os dias de entrega do pedido. Qual é o tempo médio correto, em dias?',
          context: {
            table: {
              caption: 'Resumo de fItens',
              columns: ['Pedido', 'Itens no pedido', 'DiasEntrega (repetido em cada item)'],
              rows: [[1, 4, 2], [2, 1, 10], [3, 1, 6]],
            },
          },
          answers: [6],
          explanation:
            'Por pedido: (2 + 10 + 6) / 3 = 6 dias. AVERAGE(fItens[DiasEntrega]) daria (4×2 + 10 + 6) / 6 = 4, porque o pedido com 4 itens pesa 4 vezes. A medida certa itera os pedidos: AVERAGEX(VALUES(fItens[Pedido]), CALCULATE(MAX(fItens[DiasEntrega]))).',
          skills: ['pbi.grain', 'pbi.iterators'],
          hints: [
            'A definição diz qual entidade é contada uma vez na média.',
            'Se a média for feita nas linhas de item, pedidos com muitos itens pesam mais.',
            'Tire a média dos dias de entrega dos 3 pedidos, cada um contando uma vez.',
          ],
          commonErrors: [
            { answer: 4, message: '4 é a média por linha de item: o pedido 1 conta 4 vezes. A definição é por pedido.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O diretor enviou uma lista de 14 indicadores e quer "todos na primeira página". A página executiva será vista no celular, em reuniões curtas. Qual é a melhor conduta?',
          options: [
            'Colocar os 14 cartões em fonte pequena, para caber',
            'Escolher 4 deles ao acaso e descartar os outros',
            'Pedir ao TI para decidir',
            'Conversar sobre quais decisões a página apoia, priorizar de 3 a 5 KPIs ligados a essas decisões (com meta e tendência) e levar os demais para páginas de detalhe acessíveis por navegação ou drill through',
          ],
          correct: 3,
          explanation:
            'Requisito não é só a lista pedida: é o uso. Priorizar com o próprio diretor, a partir das decisões, mantém a página legível e não perde nenhum indicador, que continua disponível nas páginas de detalhe.',
          skills: ['pbi.requirements', 'pbi.visual-choice'],
          hints: [
            'Pense em quanto tempo e em que tela a página será lida.',
            'A priorização deve ser feita com quem pediu, a partir das decisões que a página precisa apoiar.',
            'Procure a opção que prioriza sem descartar: os indicadores restantes continuam acessíveis.',
          ],
          commonErrors: [
            { option: 0, message: 'Catorze cartões numa tela de celular viram ruído: ninguém identifica em segundos o que exige ação.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M5. Interpretar resultados
    // -----------------------------------------------------------------------
    {
      title: 'Leitura do Painel',
      briefing:
        'O painel ficou pronto e os números estão certos. Agora vem a parte que define se ele vale alguma coisa: explicar ao conselho o que os números dizem, e o que eles não dizem.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'choice',
          prompt:
            'O atingimento da empresa é 96,67% (vendas 2.900 contra meta 3.000). O conselho quer saber "onde está o problema". Qual leitura é a correta?',
          context: {
            table: {
              caption: 'Vendas x Meta por região',
              columns: ['Regiao', 'Vendas', 'Meta'],
              rows: [['Sul', 1150, 1000], ['Norte', 720, 900], ['Leste', 1030, 1100]],
            },
          },
          options: [
            'Todas as regiões estão próximas da meta, a diferença é pequena e espalhada',
            'O Leste é o principal problema, porque tem a maior meta',
            'O Sul puxa o resultado para baixo',
            'O Norte concentra a maior parte do que falta (-180 de -250 nas regiões abaixo da meta); o Sul (+150) compensa e esconde parte do problema no total',
          ],
          correct: 3,
          explanation:
            'Diferenças por região: Sul +150, Norte -180, Leste -70. O total de -100 esconde que as regiões abaixo da meta somam -250, e que o Norte sozinho responde por 72% disso (atingimento de 80%).',
          skills: ['pbi.interpretation', 'pbi.requirements'],
          hints: [
            'Calcule a diferença (vendas - meta) de cada região, não só o atingimento total.',
            'Um total perto de 100% pode esconder regiões muito acima compensando regiões muito abaixo.',
            'Compare o tamanho de cada diferença negativa com a soma das diferenças negativas.',
          ],
          commonErrors: [
            { option: 0, message: 'O total de 96,67% esconde o Norte em 80% da meta, compensado pelo Sul em 115%.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'De agosto para setembro, o número de pedidos caiu de 1.000 para 800, e o ticket médio subiu de 50 para 55. Qual foi a variação das vendas, em %?',
          answers: [-12],
          explanation:
            'Vendas = pedidos × ticket. Agosto: 1.000 × 50 = 50.000. Setembro: 800 × 55 = 44.000. 44.000 / 50.000 - 1 = -12%. O aumento de 10% no ticket não compensou a queda de 20% no volume (0,8 × 1,1 = 0,88).',
          skills: ['pbi.interpretation'],
          hints: [
            'Decomponha as vendas em dois fatores que você já conhece.',
            'Vendas é o produto do número de pedidos pelo ticket médio.',
            'Calcule as vendas dos dois meses e compare com a variação percentual.',
          ],
          commonErrors: [
            { answer: -10, message: 'Somar -20% com +10% não funciona para fatores que se multiplicam: 0,8 × 1,1 = 0,88, ou seja, -12%.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Um ranking de lojas por taxa de conversão mostra a loja Nova em 1º lugar (50%: 2 vendas em 4 visitas) e a loja Matriz em último (12%: 1.200 vendas em 10.000 visitas). O diretor quer premiar a Nova. Qual é a melhor leitura?',
          options: [
            'Premiar a Nova: 50% é quatro vezes melhor que 12%',
            'Com 4 visitas, a taxa da Nova não é confiável; mostrar o volume (visitas) ao lado da taxa, definir um mínimo de visitas para entrar no ranking e reavaliar com mais dados',
            'Excluir a Matriz do ranking, porque é grande demais',
            'Trocar a taxa de conversão pela média das taxas das lojas',
          ],
          correct: 1,
          explanation:
            'Taxas com denominadores minúsculos oscilam muito: uma venda a mais ou a menos muda a taxa da Nova em 25 pontos. Um KPI comparativo precisa de base mínima e de contexto de volume para não premiar o acaso.',
          skills: ['pbi.interpretation', 'pbi.requirements'],
          hints: [
            'Olhe para o denominador de cada taxa antes de comparar os percentuais.',
            'Com poucas observações, uma única venda muda muito o percentual.',
            'Procure a leitura que acrescenta o volume e um critério mínimo ao ranking.',
          ],
          commonErrors: [
            { option: 0, message: 'Duas vendas em quatro visitas podem ser puro acaso. Com uma venda a menos, a Nova cairia para 25%.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A meta anual é R$ 12 mi. Até setembro (9 meses), o realizado é R$ 8,1 mi. Qual média mensal de vendas, em R$ mi, é necessária de outubro a dezembro para bater a meta?',
          answers: [1.3],
          explanation:
            'Falta 12 - 8,1 = 3,9 mi em 3 meses: 1,3 mi por mês. A média até agora é 0,9 mi por mês; o painel deve mostrar que o ritmo precisa subir 44%, e não só que o atingimento está em 67,5%.',
          skills: ['pbi.interpretation', 'pbi.requirements'],
          hints: [
            'Calcule quanto ainda falta para a meta anual.',
            'Divida o que falta pelos meses que ainda restam no ano.',
            'Restam outubro, novembro e dezembro; quanto falta dividido por 3?',
          ],
          commonErrors: [
            { answer: 0.9, message: '0,9 mi é a média mensal realizada até setembro. A pergunta é quanto é preciso vender por mês daqui para frente.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O cartão "Ticket médio" está vermelho (-8% vs mês anterior), enquanto Vendas subiu 15% e Pedidos subiu 25%. O gerente quer cortar a campanha que "derrubou o ticket". Qual leitura é a correta?',
          options: [
            'Os números são inconsistentes entre si; algum deles está errado',
            'A queda do ticket indica perda de receita e a campanha deve ser cortada',
            'Os números são coerentes (1,25 × 0,92 = 1,15): a campanha trouxe muitos pedidos menores, e as vendas cresceram. O ticket caiu, mas o resultado total melhorou; avaliar margem antes de decidir',
            'O ticket deveria ser calculado como média das vendas diárias',
          ],
          correct: 2,
          explanation:
            'Vendas = pedidos × ticket: 1,25 × 0,92 = 1,15, exatamente os +15% observados. Um KPI isolado em vermelho não conta a história; o painel deve mostrar os componentes juntos para evitar decisões erradas.',
          skills: ['pbi.interpretation'],
          hints: [
            'Verifique se as três variações são coerentes entre si antes de tirar conclusões.',
            'Vendas é o produto de pedidos pelo ticket; as variações se multiplicam.',
            'Multiplique 1,25 por 0,92 e compare com a variação das vendas.',
          ],
          commonErrors: [
            { option: 1, message: 'A receita subiu 15%. A queda do ticket veio de mais pedidos pequenos, não de perda de vendas.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A conversão melhorou nos dois canais de um período para o outro, mas a conversão geral caiu. Qual é a conversão geral do período 2, em %? (2 casas)',
          context: {
            table: {
              caption: 'Visitas e vendas por canal',
              columns: ['Periodo', 'Canal', 'Visitas', 'Vendas'],
              rows: [
                [1, 'Loja', 100, 30],
                [1, 'Site', 100, 5],
                [2, 'Loja', 50, 16],
                [2, 'Site', 250, 15],
              ],
            },
          },
          answers: [10.33],
          explanation:
            'Período 2: (16 + 15) / (50 + 250) = 31 / 300 = 10,33%, contra 35 / 200 = 17,5% no período 1. Loja foi de 30% para 32% e Site de 5% para 6%, mas o mix mudou: o Site, que converte menos, passou a ter a maior parte das visitas.',
          skills: ['pbi.interpretation', 'pbi.divide'],
          hints: [
            'A conversão geral é calculada com os totais, não com a média das taxas dos canais.',
            'Some as vendas e as visitas dos dois canais no período 2 antes de dividir.',
            'Divida 31 vendas por 300 visitas.',
          ],
          commonErrors: [
            { answer: 19, message: '19% é a média simples das taxas dos canais (32% e 6%). A conversão geral divide o total de vendas pelo total de visitas.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M6. Armadilhas
    // -----------------------------------------------------------------------
    {
      title: 'Armadilhas do Balcão',
      briefing:
        'Algumas armadilhas não estão no DAX: estão na forma como o pedido foi escrito ou como o número será lido. O balcão está cheio delas, disfarçadas de frases simples.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O e-mail do diretor diz: "o churn subiu 1% no trimestre". O churn passou de 4% para 5%. Qual foi a variação RELATIVA do churn, em %?',
          answers: [25],
          explanation:
            'De 4% para 5% são +1 ponto percentual (p.p.), mas a variação relativa é 5 / 4 - 1 = +25%. Em KPIs que já são percentuais, deixe explícito se a variação é em p.p. ou relativa.',
          skills: ['pbi.interpretation', 'pbi.requirements'],
          hints: [
            'Diferencie a distância entre dois percentuais da variação proporcional entre eles.',
            'Ponto percentual é a subtração simples; variação relativa divide pela base anterior.',
            'Divida o churn novo pelo churn antigo e subtraia 1.',
          ],
          commonErrors: [
            { answer: 1, message: '1 é a variação em pontos percentuais. A variação relativa divide pela base: 5 / 4 - 1 = 25%.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'O requisito pede "média de vendas por dia útil" de outubro/2025. Outubro teve vendas de R$ 690.000, 31 dias corridos e 23 dias úteis. Qual é o valor do KPI, em R$?',
          answers: [30000],
          explanation:
            '690.000 / 23 = 30.000 por dia útil. Por dia corrido seriam 22.258,06. "Média diária" é ambígua: o requisito precisa dizer qual calendário usar, e o modelo precisa de uma coluna de dia útil na dCalendario.',
          skills: ['pbi.requirements', 'pbi.calendar'],
          hints: [
            'O requisito escolhe um tipo específico de dia para o denominador.',
            'Dias úteis excluem fins de semana e feriados; o enunciado já informa quantos foram.',
            'Divida as vendas do mês pelo número de dias úteis.',
          ],
          commonErrors: [
            { answer: 22258.06, message: 'Você dividiu pelos 31 dias corridos. O requisito pede a média por dia útil.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O KPI "tempo médio de atendimento" tem meta de no máximo 8 minutos. O cartão usa a mesma regra de cor dos KPIs de vendas: verde quando o valor está acima da meta. Este mês o tempo foi de 11 minutos. O que acontece e o que fazer?',
          options: [
            'O cartão fica vermelho, o que está correto',
            'O cartão fica verde, comunicando sucesso quando o atendimento piorou; para KPIs em que menor é melhor, a regra de cor precisa ser invertida (verde quando abaixo ou igual à meta)',
            'O cartão não muda de cor porque a meta é em minutos',
            'Basta trocar as cores para azul e laranja',
          ],
          correct: 1,
          explanation:
            '11 está acima de 8, então a regra copiada pinta de verde. A polaridade do KPI (maior é melhor ou menor é melhor) faz parte da definição e precisa ser registrada e aplicada na formatação.',
          skills: ['pbi.formatting', 'pbi.requirements'],
          hints: [
            'Aplique a regra de cor exatamente como está descrita ao valor de 11 minutos.',
            'Nem todo KPI melhora quando sobe: alguns têm polaridade invertida.',
            'Procure a opção que identifica o erro de polaridade e diz como corrigir a regra.',
          ],
          commonErrors: [
            { option: 0, message: 'Pela regra copiada (verde acima da meta), 11 minutos fica verde. É justamente essa a armadilha.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'As vendas cresceram 10% em agosto e caíram 10% em setembro. O resumo do gerente diz "ficamos no mesmo patamar de julho". Qual é a variação de setembro em relação a julho, em %?',
          answers: [-1],
          explanation:
            'Variações percentuais se multiplicam: 1,10 × 0,90 = 0,99, ou seja, -1% em relação a julho. A queda de 10% incide sobre uma base maior que a do aumento.',
          skills: ['pbi.interpretation'],
          hints: [
            'Escolha um valor qualquer para julho (por exemplo, 100) e aplique as duas variações em sequência.',
            'A segunda variação incide sobre o valor de agosto, não sobre o de julho.',
            'Multiplique 1,10 por 0,90 e compare com 1.',
          ],
          commonErrors: [
            { answer: 0, message: 'Somar +10% e -10% dá zero, mas as variações se multiplicam: 1,1 × 0,9 = 0,99.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'O painel mostra que o "ticket médio dos clientes ativos" subiu 18% no ano, e o comercial quer atribuir a alta à nova política de preços. No mesmo período, 30% dos clientes de menor gasto deixaram de comprar. Qual é a leitura mais cuidadosa?',
          options: [
            'A alta comprova o sucesso da política de preços',
            'O ticket deveria ser calculado sobre todos os clientes cadastrados, inclusive os que não compram há anos',
            'A alta pode ser em boa parte efeito de composição: a saída dos clientes de menor gasto eleva a média de quem ficou. Comparar o ticket dos mesmos clientes nos dois períodos isola o efeito do preço',
            'A queda de clientes não afeta o ticket médio',
          ],
          correct: 2,
          explanation:
            'Quando o grupo medido muda, a média muda mesmo que ninguém mude de comportamento (viés de sobrevivência). Para avaliar a política, compare o mesmo conjunto de clientes antes e depois.',
          skills: ['pbi.interpretation', 'pbi.requirements'],
          hints: [
            'Pergunte quem estava no grupo medido no início e no fim do ano.',
            'Se os clientes de menor gasto saem, a média dos que ficam sobe sem que ninguém compre mais.',
            'Procure a leitura que separa efeito de composição de efeito de preço.',
          ],
          commonErrors: [
            { option: 0, message: 'A saída dos clientes de menor gasto já eleva a média sozinha. Sem comparar os mesmos clientes, não dá para atribuir a alta ao preço.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'A meta de 2026 foi definida como "crescer 20% sobre a receita recorrente de 2025". A receita de 2025 foi R$ 1.250.000, dos quais R$ 250.000 vieram de uma venda extraordinária que não se repete. Qual é a meta de 2026, em R$?',
          answers: [1200000],
          explanation:
            'Receita recorrente de 2025 = 1.250.000 - 250.000 = 1.000.000. Meta = 1.000.000 × 1,2 = 1.200.000. Aplicar os 20% sobre o total (1.500.000) transformaria um evento único numa meta impossível.',
          skills: ['pbi.requirements'],
          hints: [
            'A definição da meta diz sobre qual base os 20% incidem.',
            'Retire da receita de 2025 o que não é recorrente antes de aplicar o crescimento.',
            'Multiplique a receita recorrente de 2025 por 1,2.',
          ],
          commonErrors: [
            { answer: 1500000, message: '1.500.000 aplica os 20% sobre a receita total, incluindo a venda extraordinária. A base é só a receita recorrente.' },
          ],
        },
      ],
    },
    // -----------------------------------------------------------------------
    // M7. Desafio final
    // -----------------------------------------------------------------------
    {
      title: 'O Contrato da Cafeteria',
      briefing:
        'A rede Grão de Vidro assinou contrato com o balcão. O pedido chegou numa frase: "quero um painel mensal para a diretoria e para os gerentes, com faturamento líquido, ticket médio por pedido, % da meta por loja e quantos clientes voltaram a comprar". Cumpra cada requisito e prove que os números estão certos.',
      difficulty: 'hard',
      exercises: [
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Grão de Vidro, setembro. Ficou acertado que faturamento líquido = soma de Valor dos pedidos com Status "Concluído" (cancelados ficam fora). Qual é o faturamento líquido de setembro?',
          context: {
            table: {
              caption: 'fPedidos (setembro/2026)',
              columns: ['Pedido', 'Loja', 'Cliente', 'Status', 'Valor'],
              rows: [
                [1, 'Centro', 'Ana', 'Concluído', 120],
                [2, 'Centro', 'Beto', 'Cancelado', 80],
                [3, 'Centro', 'Ana', 'Concluído', 60],
                [4, 'Porto', 'Caio', 'Concluído', 200],
                [5, 'Porto', 'Duda', 'Concluído', 90],
                [6, 'Porto', 'Caio', 'Concluído', 50],
                [7, 'Porto', 'Edu', 'Cancelado', 40],
                [8, 'Porto', 'Duda', 'Cancelado', 30],
              ],
            },
          },
          answers: [520],
          explanation:
            'Concluídos: 120 + 60 + 200 + 90 + 50 = 520. Os cancelados (80, 40 e 30) ficam fora. Em DAX: CALCULATE(SUM(fPedidos[Valor]), fPedidos[Status] = "Concluído").',
          skills: ['pbi.requirements', 'pbi.calculate'],
          hints: [
            'Aplique a regra de status antes de somar.',
            'Só os pedidos concluídos entram; identifique quais são os cancelados.',
            'Some o Valor de todos os pedidos, exceto os três cancelados.',
          ],
          commonErrors: [
            { answer: 670, message: '670 inclui os pedidos cancelados. A definição acertada considera só os concluídos.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Grão de Vidro, setembro. O ticket médio por pedido foi definido como faturamento líquido ÷ número de pedidos concluídos. Qual é o ticket médio da rede?',
          context: {
            table: {
              caption: 'fPedidos (setembro/2026)',
              columns: ['Pedido', 'Loja', 'Status', 'Valor'],
              rows: [
                [1, 'Centro', 'Concluído', 120],
                [2, 'Centro', 'Cancelado', 80],
                [3, 'Centro', 'Concluído', 60],
                [4, 'Porto', 'Concluído', 200],
                [5, 'Porto', 'Concluído', 90],
                [6, 'Porto', 'Concluído', 50],
                [7, 'Porto', 'Cancelado', 40],
                [8, 'Porto', 'Cancelado', 30],
              ],
            },
          },
          answers: [104],
          explanation:
            'Faturamento líquido 520 ÷ 5 pedidos concluídos = 104. Dividir por todos os 8 pedidos (65) misturaria cancelados no denominador e deixaria numerador e denominador com bases diferentes.',
          skills: ['pbi.requirements', 'pbi.divide'],
          hints: [
            'Numerador e denominador precisam usar o mesmo conjunto de pedidos.',
            'Conte só os pedidos concluídos no denominador.',
            'Divida o faturamento líquido pelo número de pedidos com status Concluído.',
          ],
          commonErrors: [
            { answer: 65, message: 'Você dividiu pelos 8 pedidos, incluindo os cancelados. O denominador deve ter o mesmo filtro do numerador.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Grão de Vidro, setembro. As metas de faturamento líquido são Centro 200 e Porto 300. Qual é o % da meta da loja Porto? (2 casas)',
          context: {
            table: {
              caption: 'fPedidos da loja Porto (setembro/2026)',
              columns: ['Pedido', 'Status', 'Valor'],
              rows: [[4, 'Concluído', 200], [5, 'Concluído', 90], [6, 'Concluído', 50], [7, 'Cancelado', 40], [8, 'Cancelado', 30]],
            },
          },
          answers: [113.33],
          explanation:
            'Faturamento líquido do Porto = 200 + 90 + 50 = 340. 340 / 300 = 113,33%. A meta foi definida sobre faturamento líquido, então os cancelados (40 e 30) ficam fora; com eles, o número seria 136,67%.',
          skills: ['pbi.requirements', 'pbi.divide'],
          hints: [
            'A meta e o realizado precisam usar a mesma definição de faturamento.',
            'Exclua os pedidos cancelados do Porto antes de comparar com a meta.',
            'Divida o faturamento líquido do Porto por 300.',
          ],
          commonErrors: [
            { answer: 136.67, message: '136,67% inclui os pedidos cancelados. A meta é de faturamento líquido, que exclui cancelados.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Grão de Vidro. Para o requisito "quantos clientes voltaram a comprar", qual pergunta é a mais importante de levar à diretoria ANTES de escrever a medida?',
          options: [
            'Qual cor usar no cartão',
            'Se o número deve aparecer em um cartão ou em uma tabela',
            'Qual é a janela e a regra: "voltou" significa ter 2 ou mais pedidos concluídos no mesmo mês, ou comprar neste mês tendo comprado no mês anterior? Pedidos cancelados contam?',
            'Se a medida deve usar DISTINCTCOUNT ou COUNTROWS',
          ],
          correct: 2,
          explanation:
            'A frase admite definições diferentes, que dão números diferentes. A escolha da função DAX ou do visual vem depois; primeiro o negócio precisa fixar o período de referência e o tratamento de cancelados.',
          skills: ['pbi.requirements'],
          hints: [
            'Pense em pelo menos duas formas diferentes de interpretar "voltou a comprar".',
            'Uma pergunta de requisito define a regra do negócio; perguntas de função e de visual são de implementação.',
            'Procure a opção que define o período de referência e o que conta como compra.',
          ],
          commonErrors: [
            { option: 3, message: 'DISTINCTCOUNT ou COUNTROWS é uma escolha de implementação. Sem saber o que "voltar" significa, qualquer função dá um número sem definição.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt:
            'Grão de Vidro, setembro. A diretoria definiu: "cliente que voltou a comprar = cliente com 2 ou mais pedidos concluídos no mês". Quantos clientes atendem a essa definição?',
          context: {
            table: {
              caption: 'fPedidos (setembro/2026)',
              columns: ['Pedido', 'Cliente', 'Status'],
              rows: [
                [1, 'Ana', 'Concluído'],
                [2, 'Beto', 'Cancelado'],
                [3, 'Ana', 'Concluído'],
                [4, 'Caio', 'Concluído'],
                [5, 'Duda', 'Concluído'],
                [6, 'Caio', 'Concluído'],
                [7, 'Edu', 'Cancelado'],
                [8, 'Duda', 'Cancelado'],
              ],
            },
          },
          answers: [2],
          explanation:
            'Pedidos concluídos por cliente: Ana 2, Caio 2, Duda 1 (o segundo foi cancelado), Beto 0, Edu 0. Só Ana e Caio = 2. Em DAX: COUNTROWS(FILTER(VALUES(fPedidos[Cliente]), CALCULATE(COUNTROWS(fPedidos), fPedidos[Status] = "Concluído") >= 2)).',
          skills: ['pbi.requirements', 'pbi.row-context', 'pbi.filter-function'],
          hints: [
            'Conte, para cada cliente, apenas os pedidos com status Concluído.',
            'Atenção aos clientes com dois pedidos em que um deles foi cancelado.',
            'Liste os clientes com pelo menos 2 pedidos concluídos e conte-os.',
          ],
          commonErrors: [
            { answer: 3, message: 'Você contou Duda, que tem 2 pedidos, mas um deles foi cancelado. A definição exige 2 pedidos concluídos.' },
          ],
        },
        {
          kind: 'choice',
          prompt:
            'Grão de Vidro. As medidas estão prontas. Qual plano de validação com o negócio dá mais confiança antes de publicar o painel?',
          options: [
            'Publicar e esperar que os usuários reclamem de algum número',
            'Conferir se os visuais não mostram erros de DAX',
            'Pedir a um colega de TI que olhe o arquivo',
            'Reconciliar um mês já fechado com o número oficial do financeiro, revisar com cada gerente os números da própria loja, testar casos-limite (cancelados, clientes com um pedido) e registrar cada definição na descrição da medida',
          ],
          correct: 3,
          explanation:
            'Validação de requisito compara o painel com uma referência independente (o fechamento do financeiro), envolve quem conhece a operação (os gerentes), testa as regras nas bordas e deixa as definições documentadas para quem vier depois.',
          skills: ['pbi.requirements', 'pbi.interpretation'],
          hints: [
            'Ausência de erro de DAX não significa que o número responde ao que o negócio pediu.',
            'Uma boa validação compara com uma fonte independente e envolve quem conhece a operação.',
            'Procure o plano que combina reconciliação, revisão com usuários, casos-limite e documentação.',
          ],
          commonErrors: [
            { option: 1, message: 'Uma medida pode rodar sem erro e ainda assim responder a outra pergunta. Validar exige comparar com o negócio.' },
          ],
        },
      ],
    },
  ],
  exam: [
    {
      prompt: 'O gerente pede "o ticket médio". Qual é a primeira coisa a esclarecer antes de escrever a medida?',
      options: [
        'A cor do cartão',
        'Qual é a unidade do denominador (por pedido, por cliente, por item) e quais pedidos entram (cancelados, devoluções)',
        'Se a medida vai usar VAR',
        'Em qual página o cartão ficará',
      ],
      correct: 1,
      skill: 'Definição de KPI',
      explanation: 'Médias dependem do denominador e do conjunto considerado. A mesma frase pode gerar números muito diferentes.',
    },
    {
      prompt: 'A meta existe por região e mês; as vendas, por loja e dia. Em qual nível as duas podem ser comparadas sem nenhuma regra adicional?',
      options: [
        'Loja e dia',
        'Loja e mês',
        'Região e mês (ou acima)',
        'Produto e dia',
      ],
      correct: 2,
      skill: 'Granularidade',
      explanation: 'Fatos de grãos diferentes se comparam no grão comum mais alto. Descer abaixo dele exige uma regra de rateio.',
    },
    {
      prompt: 'Uma taxa de churn deve usar qual base no denominador?',
      options: [
        'Os clientes ativos no início do período',
        'Os clientes ativos no fim do período',
        'Todos os clientes já cadastrados',
        'Os clientes novos do período',
      ],
      correct: 0,
      skill: 'Definição de KPI',
      explanation: 'Churn mede a perda sobre quem podia ser perdido: a base do início do período.',
    },
    {
      prompt: 'O churn passou de 5% para 6%. Qual frase está correta?',
      options: [
        'O churn subiu 1%',
        'O churn subiu 6%',
        'O churn subiu 1 ponto percentual, ou 20% em termos relativos',
        'O churn subiu 11%',
      ],
      correct: 2,
      skill: 'Pontos percentuais',
      explanation: '6 - 5 = 1 p.p.; 6 / 5 - 1 = 20% de variação relativa.',
    },
    {
      prompt: 'Uma classificação de clientes precisa mudar conforme o período escolhido no segmentador. Onde ela deve ser calculada?',
      options: [
        'Numa coluna calculada',
        'No Power Query',
        'Numa medida, avaliada no contexto de filtro do visual',
        'Numa tabela importada do Excel',
      ],
      correct: 2,
      skill: 'Coluna x medida',
      explanation: 'Colunas calculadas são fixadas na atualização e não enxergam segmentadores; medidas são avaliadas no contexto do visual.',
    },
    {
      prompt: 'No meio do mês, qual comparação com a meta mensal é mais justa num painel diário?',
      options: [
        'Vendas do mês até hoje contra a meta do mês inteiro',
        'Vendas do mês até hoje contra a meta proporcional aos dias decorridos',
        'Vendas de hoje contra a meta do mês',
        'Vendas do mês anterior contra a meta atual',
      ],
      correct: 1,
      skill: 'Metas',
      explanation: 'A meta proporcional (pro rata) compara grandezas do mesmo período e mostra se o ritmo está adequado.',
    },
    {
      prompt: 'Uma loja sem meta cadastrada entra no cartão de atingimento total. Qual é o efeito?',
      options: [
        'Nenhum, porque DIVIDE ignora a loja',
        'O atingimento cai, porque a meta fica maior',
        'O cartão mostra erro',
        'O atingimento sobe, porque as vendas da loja entram no numerador e nada entra no denominador',
      ],
      correct: 3,
      skill: 'Metas e casos-limite',
      explanation: 'Numerador e denominador precisam cobrir o mesmo conjunto; a regra para lojas sem meta deve estar no requisito.',
    },
    {
      prompt: 'Num KPI em que menor é melhor (tempo de atendimento), como deve ser a regra de cor em relação à meta?',
      options: [
        'Verde quando o valor estiver abaixo ou igual à meta',
        'Verde quando o valor estiver acima da meta',
        'Sempre vermelho, para chamar atenção',
        'Sem cor, porque metas de tempo não admitem formatação',
      ],
      correct: 0,
      skill: 'Polaridade de KPI',
      explanation: 'A polaridade faz parte da definição do KPI e precisa guiar a formatação condicional.',
    },
    {
      prompt: 'A conversão de cada canal subiu, mas a conversão geral caiu. Qual é a explicação mais provável?',
      options: [
        'Erro no DAX',
        'Os canais estão com relacionamento bidirecional',
        'Mudança de mix: o canal que converte menos passou a ter uma fatia maior das visitas',
        'O total deveria ser a média das taxas',
      ],
      correct: 2,
      skill: 'Interpretação de taxas',
      explanation: 'A taxa geral é ponderada pelo volume de cada canal; mudanças de composição podem inverter a tendência (paradoxo de Simpson).',
    },
    {
      prompt: 'Qual é a validação mais forte de um painel antes de publicá-lo para a diretoria?',
      options: [
        'Verificar se não há erros de sintaxe nas medidas',
        'Reconciliar com um número oficial já fechado e revisar os números com quem conhece a operação',
        'Conferir se o arquivo abre rápido',
        'Pedir que outra pessoa refaça o mesmo painel',
      ],
      correct: 1,
      skill: 'Validação com o negócio',
      explanation: 'Comparar com uma referência independente e com quem vive a operação é o que mostra se o número responde à pergunta certa.',
    },
  ],
  boss: {
    id: 'pbi-requirements-boss',
    kind: 'quiz',
    name: 'A Névoa',
    epithet: 'A Que Pede Sem Dizer',
    theme: 'Requisitos e KPIs',
    artKey: 'witch:powerbi:KPI',
    difficulty: 'hard',
    xpReward: 285,
    coinReward: 112,
    description:
      'Uma bruxa feita de fumaça neon que fala apenas em frases vagas. Quem responde antes de perguntar se perde nela para sempre.',
    lore:
      'A Névoa chega ao Balcão dos Pedidos com uma frase pronta: "quero saber se deu certo". Analistas apressados constroem painéis inteiros a partir dela e descobrem, no dia da apresentação, que "dar certo" significava outra coisa. Ela só se dissipa diante de quem define o que medir, contra o quê e para quem.',
    problem: `A rede Vitral fez uma campanha de cupons em setembro e a diretora pediu: "quero saber se a campanha deu certo".

Depois de uma conversa, ficou acertado:
• Resultado da campanha = variação % das vendas de setembro sobre a média mensal de junho a agosto (a linha de base).
• Taxa de uso de cupons = cupons usados ÷ cupons distribuídos.
• O painel será lido pela diretoria, no celular, na reunião mensal.

Responda às perguntas do caso. Cada resposta certa causa 20 de dano.`,
    context: {
      table: {
        caption: 'Vendas mensais e cupons da rede Vitral',
        columns: ['Mês', 'Vendas (R$ mil)', 'Cupons distribuídos', 'Cupons usados'],
        rows: [
          ['Junho', 100, 0, 0],
          ['Julho', 110, 0, 0],
          ['Agosto', 90, 0, 0],
          ['Setembro', 118, 2000, 260],
        ],
      },
    },
    objectives: [
      {
        id: 'pbi-requirements-boss-question',
        label: 'A pergunta certa',
        description: 'Escolher a primeira pergunta a fazer à diretora.',
        damage: 20,
        mode: 'choice',
        skill: 'Levantamento de requisitos',
        recoveryStage: 'pbi-requirements',
        question: 'Antes do acordo acima, qual era a pergunta mais importante a fazer à diretora?',
        options: [
          'O que "dar certo" significa para ela: mais vendas do que em qual período de comparação, uso de cupons, novos clientes? E qual valor seria considerado sucesso?',
          'Qual tipo de gráfico ela prefere',
          'Se o painel deve ter tema escuro',
          'Quantas páginas o relatório deve ter',
        ],
        correct: 0,
      },
      {
        id: 'pbi-requirements-boss-uplift',
        label: 'A linha de base',
        description: 'Calcular o resultado da campanha.',
        damage: 20,
        mode: 'answer',
        skill: 'Definição de KPI',
        recoveryStage: 'pbi-requirements',
        question: 'Pela definição acertada, qual foi o resultado da campanha, em %?',
        answers: [18],
        format: 'number',
      },
      {
        id: 'pbi-requirements-boss-coupons',
        label: 'Os cupons perdidos',
        description: 'Calcular a taxa de uso de cupons.',
        damage: 20,
        mode: 'answer',
        skill: 'Definição de KPI',
        recoveryStage: 'pbi-requirements',
        question: 'Qual foi a taxa de uso de cupons, em %?',
        answers: [13],
        format: 'number',
      },
      {
        id: 'pbi-requirements-boss-baseline',
        label: 'A comparação traiçoeira',
        description: 'Avaliar uma comparação proposta por um colega.',
        damage: 20,
        mode: 'choice',
        skill: 'Interpretação de resultados',
        recoveryStage: 'pbi-requirements',
        question: 'Um colega sugere mostrar só "setembro contra agosto: +31,1%". Qual é a melhor resposta?',
        options: [
          'Ótimo: quanto maior o número, melhor para a campanha',
          'Indiferente: qualquer comparação serve',
          'Agosto foi o mês mais fraco da linha de base (90); comparar só com ele exagera o efeito. A definição acertada usa a média de junho a agosto (100), que dá +18%',
          'O certo seria comparar com setembro do ano passado sem perguntar a ninguém',
        ],
        correct: 2,
      },
      {
        id: 'pbi-requirements-boss-page',
        label: 'O andar da diretoria',
        description: 'Desenhar a página para o público certo.',
        damage: 20,
        mode: 'choice',
        skill: 'Páginas e público',
        recoveryStage: 'pbi-requirements',
        question: 'Como deve ser a página da campanha para a diretoria?',
        options: [
          'Uma tabela com todos os cupons usados, um por linha',
          'Vinte visuais com todas as quebras possíveis, para não faltar nada',
          'Um gráfico de pizza com as vendas dos quatro meses',
          'Layout para celular com os dois KPIs acordados (resultado contra a linha de base e taxa de uso de cupons), um gráfico de colunas dos quatro meses com a linha de base marcada e um título que diga a conclusão',
        ],
        correct: 3,
      },
    ],
    hints: [
      { title: 'Defina antes de medir', cost: 10, body: 'Toda pergunta "deu certo?" esconde uma comparação. Contra qual período, e qual critério de sucesso?' },
      { title: 'A base é uma média', cost: 20, body: 'A linha de base acordada é a média de junho, julho e agosto, não o mês imediatamente anterior.' },
      { title: 'Taxas e bases', cost: 30, body: 'Uma taxa de uso divide o que foi usado pelo que estava disponível; confira qual coluna é o denominador.' },
      { title: 'Quase lá', cost: 60, body: 'Linha de base = (100 + 110 + 90) / 3 = 100. Setembro = 118. Cupons: 260 usados de 2.000 distribuídos.' },
    ],
  },
}

export default stage
