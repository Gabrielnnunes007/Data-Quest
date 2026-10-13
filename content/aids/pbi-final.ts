import type { AidMap } from '../types.ts'

export default {
  'pbi-final-m1-e1': {
    skills: ['pbi.all-removefilters', 'pbi.basic-measures'],
    hints: [
      'Na linha Doces, o numerador conta clientes só dessa categoria. E o denominador?',
      'ALL(fVendas[Categoria]) dentro do CALCULATE remove o filtro de categoria, então o denominador conta os clientes distintos de todas as categorias.',
      'Conte os clientes distintos de Doces e os clientes distintos da tabela inteira (sem repetir quem compra em várias categorias) e divida.',
    ],
    commonErrors: [
      { answer: 37.5, message: 'Você usou como denominador a soma dos clientes das linhas (3 + 3 + 2). O denominador é DISTINCTCOUNT sem filtro de categoria, e cada cliente conta uma vez só.' },
    ],
  },
  'pbi-final-m1-e2': {
    skills: ['pbi.unexpected-totals', 'pbi.basic-measures'],
    hints: [
      'Veja quem comprou em cada categoria: há clientes que aparecem em mais de uma linha da tabela?',
      'A linha TOTAL recalcula a medida sem o filtro de Categoria. DISTINCTCOUNT não é aditivo: o total não precisa ser a soma das linhas.',
      'Liste os clientes distintos de fVendas inteira e compare com a contagem do total.',
    ],
    commonErrors: [
      { option: 0, message: 'Não é bug. O total conta clientes distintos sobre todas as linhas, e quem comprou em várias categorias aparece uma vez só.' },
    ],
  },
  'pbi-final-m1-e3': {
    skills: ['pbi.divide', 'pbi.basic-measures'],
    hints: [
      'Na linha Café, as duas medidas do DIVIDE são calculadas só com as linhas de Café.',
      '[Vendas] soma o Valor das linhas filtradas e [Clientes] conta clientes distintos dessas mesmas linhas.',
      'Some o Valor dos pedidos de Café, conte quantos clientes diferentes fizeram esses pedidos e divida, com 2 casas.',
    ],
    commonErrors: [
      { answer: 25, message: 'Você dividiu pelo total de clientes da cafeteria. Na linha Café, [Clientes] conta só os clientes que compraram Café.' },
    ],
  },
  'pbi-final-m1-e4': {
    skills: ['pbi.iterators', 'pbi.row-context'],
    hints: [
      'O total deve ser a soma das linhas. Qual medida itera pelas categorias e soma o resultado de cada uma?',
      'Um iterador como SUMX sobre VALUES(fVendas[Categoria]) avalia a medida categoria por categoria; a transição de contexto filtra cada uma.',
      'Teste cada opção na linha TOTAL: qual delas calcula [Clientes] para Café, Doces e Salgados separadamente e soma? Lembre que SUM não funciona em texto.',
    ],
    commonErrors: [
      { option: 3, message: 'CALCULATE com ALL(fVendas[Categoria]) remove o filtro de categoria e devolve 4 em todas as linhas. Ele não soma as categorias.' },
    ],
  },
  'pbi-final-m1-e5': {
    skills: ['pbi.row-context', 'pbi.filter-function'],
    hints: [
      'A medida percorre cada cliente distinto e testa uma condição sobre ele.',
      'Dentro do FILTER, o CALCULATE faz a transição de contexto: a linha do cliente vira filtro, e DISTINCTCOUNT conta só as categorias dele.',
      'Para cada cliente (Ana, Beto, Caio, Duda), conte em quantas categorias diferentes ele comprou e quantos passam de 1.',
    ],
    commonErrors: [
      { answer: 4, message: 'Você contou todos os clientes. A condição exige mais de uma categoria (> 1), e quem comprou em uma só não entra.' },
    ],
  },
  'pbi-final-m2-e1': {
    skills: ['pbi.divide', 'pbi.filter-context'],
    hints: [
      'O contexto é fevereiro de 2025: só os pedidos com Data em fevereiro entram.',
      '[Vendas] soma o Valor de fevereiro e [Clientes] conta os clientes distintos de fevereiro.',
      'Some o Valor dos pedidos de fevereiro, conte os clientes distintos desses pedidos e divida, com 2 casas.',
    ],
  },
  'pbi-final-m2-e2': {
    skills: ['pbi.row-context', 'pbi.all-removefilters', 'pbi.variables'],
    hints: [
      'Um cliente de fevereiro é "novo" só se nunca comprou antes de fevereiro. Isso exige olhar fora do mês.',
      'Para cada cliente, CALCULATE com REMOVEFILTERS(dCalendario) calcula a primeira compra de todos os tempos; ela é comparada com o início do período guardado na variável.',
      'Liste os clientes de fevereiro, ache a primeira compra de cada um em toda a tabela e conte os que começaram em fevereiro ou depois.',
    ],
    commonErrors: [
      { answer: 4, message: 'Você contou todos os clientes de fevereiro. Quem já tinha comprado em janeiro não é novo: a primeira compra é buscada sem o filtro do mês.' },
    ],
  },
  'pbi-final-m2-e3': {
    skills: ['pbi.prior-period', 'pbi.divide'],
    hints: [
      'Você precisa das vendas de fevereiro e das de janeiro de 2025.',
      'DATEADD(dCalendario[Data], -1, MONTH) leva o contexto de fevereiro para janeiro; o MoM divide a variação pelo mês anterior.',
      'Some o Valor de cada mês e calcule (fev - jan) / jan, com 2 casas.',
    ],
    commonErrors: [
      { answer: 55.17, message: 'Você dividiu pelas vendas de fevereiro. A base do MoM é o mês anterior, [Vendas Mes Ant], no denominador.' },
    ],
  },
  'pbi-final-m2-e4': {
    skills: ['pbi.row-context', 'pbi.interpretation'],
    hints: [
      'Primeiro descubra quem é cliente novo em fevereiro; depois some só as compras dessas pessoas no mês.',
      'Cliente novo é quem tem a primeira compra de todos os tempos dentro de fevereiro. Quem comprou em janeiro fica de fora.',
      'Identifique os clientes de fevereiro sem compra em janeiro e some o Valor dos pedidos deles em fevereiro.',
    ],
    commonErrors: [
      { answer: 145, message: 'Esse é o total de fevereiro. A pergunta pede só as compras dos clientes novos, sem quem já comprava em janeiro.' },
    ],
  },
  'pbi-final-m2-e5': {
    skills: ['pbi.prior-period', 'pbi.divide'],
    hints: [
      'O [Ticket] divide vendas por número de pedidos, não por clientes. Calcule para janeiro e para fevereiro.',
      '[Ticket Mes Ant] recalcula o Ticket no mês deslocado por DATEADD; a variação divide a diferença pelo ticket de janeiro.',
      'Ticket de cada mês = soma do Valor / quantidade de pedidos. Depois faça (fev - jan) / jan com 2 casas, sem arredondar o ticket de janeiro antes.',
    ],
    commonErrors: [
      { answer: 123.08, message: 'Essa é a variação das vendas. A medida compara o Ticket (vendas por pedido) de fevereiro com o de janeiro.' },
    ],
  },
  'pbi-final-m3-e1': {
    skills: ['pbi.all-removefilters', 'pbi.interpretation'],
    hints: [
      'A pergunta é sobre a fatia de Salgados no crescimento TOTAL, não sobre o crescimento de Salgados em si.',
      'O numerador é o [Crescimento] de Salgados; o denominador remove o filtro de categoria com ALL e calcula o crescimento da empresa toda.',
      'Calcule Vendas - Vendas LY de Salgados e da soma das três categorias e divida, com 2 casas.',
    ],
    commonErrors: [
      { answer: 28, message: 'Esse é o crescimento de Salgados sobre a própria base. A medida divide o crescimento de Salgados pelo crescimento total da empresa.' },
    ],
  },
  'pbi-final-m3-e2': {
    skills: ['pbi.grain', 'pbi.calendar'],
    hints: [
      'Compare o nível de detalhe de cada linha de fMetas com o nível de detalhe que o gráfico está pedindo.',
      'Uma tabela com grão mensal não tem como responder por dia sem uma regra de rateio; mostrar ou repetir o valor diário cria números falsos.',
      'Pense em limitar a meta aos níveis em que ela existe (ISINSCOPE ajuda a detectar o nível dia) ou em ratear explicitamente, se o negócio pedir.',
    ],
    commonErrors: [
      { option: 2, message: 'Repetir a meta mensal em todos os dias faz o total do mês virar a meta multiplicada pelo número de dias.' },
    ],
  },
  'pbi-final-m3-e3': {
    skills: ['pbi.prior-period', 'pbi.divide'],
    hints: [
      'Use só a linha de Doces da tabela.',
      'O YoY % divide a variação pelo valor do ano anterior. Se as vendas caíram, o resultado é negativo.',
      'Faça (Vendas 2025 - Vendas LY) / Vendas LY para Doces e converta em porcentagem, mantendo o sinal.',
    ],
    commonErrors: [
      { answer: 5, message: 'Confira o sinal: Doces vendeu menos em 2025 do que em 2024, então o YoY é negativo.' },
    ],
  },
  'pbi-final-m3-e4': {
    skills: ['pbi.all-removefilters', 'pbi.prior-period', 'pbi.interpretation'],
    hints: [
      'Participação é a fatia de Salgados no total de cada ano. Calcule a de 2025 e a de 2024.',
      '% Mix divide as vendas da categoria pelo total sem filtro de categoria (ALL). % Mix LY faz a mesma conta no ano anterior.',
      'Calcule Salgados / total de 2025 e Salgados / total de 2024, subtraia e multiplique por 100. Não divida uma participação pela outra.',
    ],
    commonErrors: [
      { answer: 13.23, message: 'Essa é a variação relativa da participação. A medida pede a diferença em pontos percentuais: participação de 2025 menos a de 2024.' },
      { answer: 28, message: 'Esse é o crescimento das vendas de Salgados. A pergunta é sobre a participação no total, que depende também do total de cada ano.' },
    ],
  },
  'pbi-final-m3-e5': {
    skills: ['pbi.grain', 'pbi.calendar'],
    hints: [
      'O rateio é igual por dia. Quantos dias tem janeiro?',
      'A meta diária é a meta do mês dividida pelo número de dias do mês. A meta acumulada multiplica a diária pelos dias decorridos.',
      'Divida a meta de janeiro pelos dias de janeiro e multiplique por 10, com 2 casas.',
    ],
    commonErrors: [
      { answer: 333.33, message: 'Você usou um mês de 30 dias. Janeiro tem 31, e o rateio igual usa os dias reais do mês.' },
    ],
  },
  'pbi-final-m4-e1': {
    skills: ['pbi.prior-period', 'pbi.divide'],
    hints: [
      'Você precisa das vendas de maio e das de abril de 2025.',
      'DATEADD com -1 MONTH leva o contexto de maio para abril; o MoM divide a variação pelo mês anterior.',
      'Some o Valor de abril e de maio e calcule (mai - abr) / abr, com 2 casas.',
    ],
    commonErrors: [
      { answer: 25.86, message: 'Você dividiu pelas vendas de maio. A base do MoM é o mês anterior, que vai no denominador.' },
    ],
  },
  'pbi-final-m4-e2': {
    skills: ['pbi.all-removefilters', 'pbi.filter-context'],
    hints: [
      'A célula tem dois filtros: o mês (maio) e o bairro (Boa Viagem). O denominador remove qual deles?',
      'ALL(fPedidos[Bairro]) remove só o filtro de bairro; o filtro de maio, que vem da dCalendario, continua valendo.',
      'Numerador: vendas de Boa Viagem em maio. Denominador: vendas de todos os bairros em maio. Divida com 2 casas.',
    ],
    commonErrors: [
      { answer: 21.78, message: 'Você dividiu pelo total de abril e maio. O ALL remove só o filtro de Bairro; o filtro de maio continua no denominador.' },
    ],
  },
  'pbi-final-m4-e3': {
    skills: ['pbi.row-context', 'pbi.prior-period'],
    hints: [
      'A medida percorre os clientes de maio e testa algo sobre cada um no mês anterior.',
      'No FILTER, o CALCULATE transforma o cliente em filtro e o DATEADD desloca o mês para abril; a condição é ter pedidos lá.',
      'Liste os clientes de maio e verifique, um a um, quem também tem pedido em abril.',
    ],
    commonErrors: [
      { answer: 5, message: 'Você contou todos os clientes de maio. Só entram os que também compraram no mês anterior.' },
    ],
  },
  'pbi-final-m4-e4': {
    skills: ['pbi.rls', 'pbi.ytd'],
    hints: [
      'Dois filtros agem juntos: a RLS da gerente e o período do YTD.',
      'A RLS deixa visíveis só as linhas do Espinheiro; TOTALYTD em maio acumula de 1º de janeiro até o fim de maio.',
      'Some o Valor dos pedidos do Espinheiro com data de janeiro até maio de 2025.',
    ],
    commonErrors: [
      { answer: 125, message: 'Você somou só maio. TOTALYTD acumula desde janeiro, então os pedidos do Espinheiro em abril também entram.' },
    ],
  },
  'pbi-final-m4-e5': {
    skills: ['pbi.inactive-relationship', 'pbi.star-schema'],
    hints: [
      'O mesmo conceito (bairro) aparece em dois papéis: entrega e coleta.',
      'Entre duas tabelas só pode haver um caminho de relacionamento ativo. Um segundo relacionamento fica inativo e é ativado numa medida com USERELATIONSHIP.',
      'Pense numa dimensão de bairro ligada às duas colunas, ou em duas cópias dela se os dois filtros precisarem funcionar ao mesmo tempo.',
    ],
    commonErrors: [
      { option: 3, message: 'O Power BI não permite dois relacionamentos ativos entre as mesmas tabelas: um deles fica inativo e precisa de USERELATIONSHIP.' },
    ],
  },
  'pbi-final-m5-e1': {
    skills: ['pbi.unexpected-totals', 'pbi.divide'],
    hints: [
      'A linha TOTAL não faz a média das linhas: ela recalcula a medida com os dois meses juntos.',
      'No total, SUM(fPedidos[Valor]) soma abril e maio, e COUNTROWS(fPedidos) conta os pedidos dos dois meses.',
      'Some todo o Valor da tabela, conte todos os pedidos e divida, com 2 casas.',
    ],
    commonErrors: [
      { answer: 55.88, message: 'Essa é a média simples dos tickets de abril e maio. O total recalcula a medida: soma de todo o Valor dividida por todos os pedidos.' },
    ],
  },
  'pbi-final-m5-e2': {
    skills: ['pbi.row-context', 'pbi.iterators', 'pbi.keys'],
    hints: [
      'A medida chama [Vendas] dentro de um SUMX. O que acontece com cada linha quando uma medida é chamada num iterador?',
      'Chamar uma medida dentro de um iterador dispara a transição de contexto: a linha atual vira um filtro com os valores de TODAS as colunas.',
      'Para cada uma das linhas idênticas de Ana, pense em quantas linhas da fVendas o filtro gerado encontra e some o resultado de cada linha.',
    ],
    commonErrors: [
      { answer: 150, message: 'Isso seria SUM. Com a medida dentro do SUMX, cada linha duplicada de Ana vira um filtro que encontra as duas linhas iguais.' },
    ],
  },
  'pbi-final-m5-e3': {
    skills: ['pbi.column-vs-measure', 'pbi.rls'],
    hints: [
      'TotalGasto é uma coluna calculada, não uma medida. Quando ela é calculada?',
      'Colunas calculadas são computadas na atualização do modelo, sem nenhuma RLS, e o valor fica gravado. A RLS age depois, nas consultas.',
      'Some todas as compras de Ana em fVendas, de todas as lojas.',
    ],
    commonErrors: [
      { answer: 100, message: 'Isso seria uma medida, avaliada com a RLS. TotalGasto é coluna calculada: foi gravada na atualização, sem RLS, e inclui as compras do Norte.' },
    ],
  },
  'pbi-final-m5-e4': {
    skills: ['pbi.ytd', 'pbi.basic-measures'],
    hints: [
      'DATESYTD em maio leva o contexto para janeiro a maio. A medida dentro dele é uma contagem distinta.',
      'Contagens distintas não são aditivas: o acumulado conta cada cliente uma vez, mesmo que ele apareça em vários meses.',
      'Liste os clientes de todos os pedidos de janeiro até maio e conte os nomes diferentes.',
    ],
    commonErrors: [
      { answer: 8, message: 'Você somou os clientes de abril e de maio. O acumulado conta clientes distintos no período inteiro, e quem comprou nos dois meses conta uma vez.' },
    ],
  },
  'pbi-final-m5-e5': {
    skills: ['pbi.calendar', 'pbi.prior-period', 'pbi.filter-context'],
    hints: [
      'Repare de qual tabela vem a coluna do eixo do gráfico.',
      'As funções de tempo deslocam as datas da dCalendario. Se o mês vem de uma coluna da fato, esse filtro não é deslocado e continua valendo.',
      'Pense no filtro que fica: sem filtro na dCalendario, SAMEPERIODLASTYEAR desloca o calendário todo, mas a coluna AnoMes da fato ainda prende o mês atual.',
    ],
    commonErrors: [
      { option: 1, message: 'DATEADD teria o mesmo problema: as duas deslocam datas da dCalendario, e o filtro do eixo está numa coluna da fato.' },
    ],
  },
} satisfies AidMap
