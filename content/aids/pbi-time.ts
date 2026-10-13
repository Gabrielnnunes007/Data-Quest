import type { AidMap } from '../types.ts'

export default {
  'pbi-time-m1-e1': {
    skills: ['pbi.calendar'],
    hints: [
      'Pense no que as funções de inteligência de tempo fazem: elas deslocam e acumulam datas dia a dia. O que acontece se faltar um dia?',
      'Para ser marcada como tabela de datas, a coluna de data precisa ter valores únicos, sem horas e sem lacunas entre o primeiro e o último dia.',
      'Teste cada opção: com ela, um deslocamento de um ano sempre acha o dia correspondente? O tipo da coluna precisa ser data, e a direção do relacionamento não entra nos requisitos.',
    ],
    commonErrors: [
      { option: 0, message: 'Um calendário só com as datas que tiveram venda tem buracos. As funções de tempo precisam de todos os dias contínuos, inclusive os sem venda.' },
    ],
  },
  'pbi-time-m1-e2': {
    skills: ['pbi.calendar'],
    hints: [
      'Olhe as duas datas passadas para CALENDAR: o início e o fim do intervalo. Que ano é esse?',
      'CALENDAR gera uma linha por dia, incluindo a data inicial e a data final.',
      'Conte os dias de 2024 inteiro e lembre de verificar se 2024 é bissexto (fevereiro com 29 dias).',
    ],
    commonErrors: [
      { answer: 365, message: 'Você contou um ano comum. 2024 é bissexto, então fevereiro tem 29 dias e o ano tem um dia a mais.' },
    ],
  },
  'pbi-time-m1-e3': {
    skills: ['pbi.calendar'],
    hints: [
      'As datas de venda começam em março de 2025 e terminam em agosto de 2026. Mas CALENDARAUTO não para exatamente nessas datas.',
      'CALENDARAUTO procura a menor e a maior data do modelo e estende o intervalo para cobrir os anos completos (de 1º de janeiro a 31 de dezembro).',
      'Descubra o primeiro dia do ano da menor data e o último dia do ano da maior data, e conte os dias desses anos, checando se algum é bissexto.',
    ],
    commonErrors: [
      { answer: 529, message: 'Você contou só de 10/03/2025 a 20/08/2026. CALENDARAUTO estende o intervalo para os anos completos, de 1º de janeiro a 31 de dezembro.' },
    ],
  },
  'pbi-time-m1-e4': {
    skills: ['pbi.calendar', 'pbi.formatting'],
    hints: [
      'Abr, Ago, Dez, Fev: em que ordem estão esses nomes? É a ordem do calendário ou outra?',
      'Colunas de texto são ordenadas alfabeticamente. O Power BI permite ordenar uma coluna pelos valores de outra coluna da mesma tabela.',
      'Você precisa de uma coluna numérica com o número do mês (1 a 12) na dCalendario para servir de critério de ordenação de NomeMes.',
    ],
    commonErrors: [
      { option: 1, message: 'Marcar como tabela de datas habilita a inteligência de tempo, mas não muda a ordem de uma coluna de texto. Isso é feito com Classificar por coluna.' },
    ],
  },
  'pbi-time-m1-e5': {
    skills: ['pbi.calendar'],
    hints: [
      'O intervalo vai de 01/07/2023 a 30/06/2025: são dois anos fiscais. Algum fevereiro bissexto cai dentro dele?',
      'CALENDAR inclui os dois limites. Divida o intervalo em dois anos fiscais de julho a junho e conte cada um.',
      'O primeiro ano fiscal (jul/2023 a jun/2024) contém fevereiro de 2024; verifique se ele tem dia 29. O segundo (jul/2024 a jun/2025) contém fevereiro de 2025.',
    ],
    commonErrors: [
      { answer: 730, message: 'Faltou o dia 29/02/2024: o ano fiscal de jul/2023 a jun/2024 inclui fevereiro de um ano bissexto.' },
    ],
  },
  'pbi-time-m2-e1': {
    skills: ['pbi.ytd'],
    hints: [
      'A pergunta é sobre março de 2025: use só a coluna 2025 da tabela.',
      'TOTALYTD acumula a medida desde 1º de janeiro do ano até a última data do contexto atual.',
      'Em março de 2025, o acumulado soma janeiro, fevereiro e março da coluna 2025.',
    ],
    commonErrors: [
      { answer: 135, message: 'Esse é o valor só de março. TOTALYTD acumula desde janeiro do mesmo ano até o mês do contexto.' },
    ],
  },
  'pbi-time-m2-e2': {
    skills: ['pbi.prior-period'],
    hints: [
      'O contexto é abril de 2025. A medida não quer o valor desse mês, e sim o de outro período.',
      'SAMEPERIODLASTYEAR desloca as datas do contexto exatamente um ano para trás.',
      'Ache na tabela a linha de abril e leia a coluna do ano anterior a 2025.',
    ],
    commonErrors: [
      { answer: 160, message: 'Esse é o valor de abril de 2025. SAMEPERIODLASTYEAR desloca o contexto um ano para trás, para abril de 2024.' },
    ],
  },
  'pbi-time-m2-e3': {
    skills: ['pbi.ytd'],
    hints: [
      'Mesma medida do exercício de março, agora no contexto de abril de 2025.',
      'TOTALYTD soma do início do ano até a última data do contexto, então abril entra no acumulado.',
      'Some os quatro meses de 2025 até abril, sem misturar valores de 2024.',
    ],
    commonErrors: [
      { answer: 160, message: 'Esse é só o valor de abril. O YTD acumula janeiro, fevereiro, março e abril de 2025.' },
    ],
  },
  'pbi-time-m2-e4': {
    skills: ['pbi.ytd', 'pbi.prior-period'],
    hints: [
      'Há duas medidas encadeadas: o YTD e um CALCULATE que muda o período antes de calcular esse YTD.',
      'SAMEPERIODLASTYEAR leva o contexto de março de 2025 para março de 2024, e [Vendas YTD] é avaliado já nesse contexto deslocado.',
      'Calcule o acumulado de janeiro a março usando a coluna 2024.',
    ],
    commonErrors: [
      { answer: 395, message: 'Esse é o YTD de 2025. O CALCULATE com SAMEPERIODLASTYEAR desloca o contexto para 2024 antes de acumular.' },
      { answer: 150, message: 'Esse é só março de 2024. A medida interna é um YTD, então ela acumula de janeiro a março de 2024.' },
    ],
  },
  'pbi-time-m2-e5': {
    skills: ['pbi.prior-period', 'pbi.ytd', 'pbi.divide'],
    hints: [
      'A medida compara dois acumulados, não dois meses isolados. Você precisa do YTD de 2025 e do YTD de 2024 até abril.',
      'Calcule [Vendas YTD] em abril de 2025 e [Vendas YTD LY] (o mesmo acumulado deslocado para 2024) e aplique a fórmula do DIVIDE.',
      'Some jan a abr de cada ano, faça (YTD 2025 - YTD 2024) / YTD 2024 e converta para porcentagem.',
    ],
    commonErrors: [
      { answer: 23.08, message: 'Esse é o YoY só de abril. A medida compara os acumulados de janeiro a abril dos dois anos.' },
    ],
  },
  'pbi-time-m3-e1': {
    skills: ['pbi.prior-period', 'pbi.divide'],
    hints: [
      'Você precisa de dois números da linha de fevereiro: o de 2025 e o do ano anterior.',
      'O YoY % é a diferença entre o valor atual e o do ano anterior, dividida pelo valor do ano anterior.',
      'Faça (fev/2025 - fev/2024) / fev/2024 e multiplique por 100.',
    ],
    commonErrors: [
      { answer: 20, message: 'Você dividiu pelo valor de 2025. O denominador do YoY é a base, ou seja, [Vendas LY] (o ano anterior).' },
    ],
  },
  'pbi-time-m3-e2': {
    skills: ['pbi.prior-period', 'pbi.divide'],
    hints: [
      'MoM compara com o mês anterior, não com o mesmo mês do ano passado. Fique só na coluna 2025.',
      'DATEADD(dCalendario[Data], -1, MONTH) desloca o contexto de março para fevereiro do mesmo ano.',
      'Use março de 2025 como valor atual e fevereiro de 2025 como base: (mar - fev) / fev.',
    ],
    commonErrors: [
      { answer: -11.11, message: 'Você dividiu pelo valor de março. A base do MoM é o mês anterior ([Vendas Mes Ant]), que vai no denominador.' },
    ],
  },
  'pbi-time-m3-e3': {
    skills: ['pbi.divide', 'pbi.prior-period'],
    hints: [
      'Compare as duas fórmulas: em qual delas há uma conta feita FORA do DIVIDE?',
      'Sem vendas no ano anterior, [Vendas LY] é BLANK, e DIVIDE retorna BLANK quando o denominador está em branco ou é zero.',
      'Pense no que vale BLANK - 1 em DAX: numa subtração, o BLANK é tratado como zero.',
    ],
    commonErrors: [
      { option: 2, message: 'As duas medidas usam [Vendas LY], que já tem SAMEPERIODLASTYEAR. A diferença está no - 1 aplicado fora do DIVIDE sobre um BLANK.' },
    ],
  },
  'pbi-time-m3-e4': {
    skills: ['pbi.prior-period', 'pbi.divide'],
    hints: [
      'Use a linha de abril: valor de 2025 e valor de 2024.',
      'O YoY % divide a variação pelo valor do ano anterior; o resultado não é inteiro, por isso a pergunta pede 2 casas.',
      'Faça (abr/2025 - abr/2024) / abr/2024, multiplique por 100 e arredonde para 2 casas.',
    ],
    commonErrors: [
      { answer: 18.75, message: 'Você dividiu pelo valor de 2025. A base do YoY é o ano anterior, que vai no denominador.' },
    ],
  },
  'pbi-time-m3-e5': {
    skills: ['pbi.prior-period', 'pbi.unexpected-totals'],
    hints: [
      'O visual está no nível de trimestre, então o contexto é o 1º trimestre inteiro, não um mês.',
      'A medida é recalculada no contexto do trimestre: [Vendas] e [Vendas LY] viram somas de janeiro a março antes da divisão.',
      'Some jan a mar de 2025 e de 2024 e aplique (T1 2025 - T1 2024) / T1 2024. Não tire a média dos YoY mensais.',
    ],
    commonErrors: [
      { answer: 8.33, message: 'Essa é a média dos YoY mensais. A medida é recalculada sobre as somas do trimestre: compare o total do T1 2025 com o do T1 2024.' },
    ],
  },
  'pbi-time-m4-e1': {
    skills: ['pbi.ytd'],
    hints: [
      'O contexto é maio de 2025: use a coluna 2025 e ignore junho.',
      'TOTALYTD acumula desde 1º de janeiro até a última data do contexto (31 de maio).',
      'Some os valores de 2025 de janeiro até maio, inclusive.',
    ],
    commonErrors: [
      { answer: 1430, message: 'Você somou o semestre inteiro. Em maio, o YTD vai de janeiro a maio; junho ainda não entrou.' },
    ],
  },
  'pbi-time-m4-e2': {
    skills: ['pbi.prior-period', 'pbi.ytd', 'pbi.divide'],
    hints: [
      'A comparação é entre acumulados até maio, um de 2025 e outro de 2024.',
      '[Vendas YTD LY] é o YTD calculado num contexto deslocado um ano para trás com SAMEPERIODLASTYEAR.',
      'Some jan a mai de cada ano e calcule (YTD 2025 - YTD 2024) / YTD 2024, com 2 casas.',
    ],
    commonErrors: [
      { answer: 8, message: 'Esse é o YoY só de maio. A medida compara os acumulados de janeiro a maio dos dois anos.' },
    ],
  },
  'pbi-time-m4-e3': {
    skills: ['pbi.ytd'],
    hints: [
      'QTD é parecido com YTD, mas o acumulado reinicia em outro ponto do calendário.',
      'TOTALQTD acumula desde o primeiro dia do trimestre da data do contexto até ela.',
      'Descubra em qual trimestre maio está e qual é o primeiro mês desse trimestre; some de lá até maio, em 2025.',
    ],
    commonErrors: [
      { answer: 1190, message: 'Esse é o acumulado do ano. TOTALQTD reinicia a cada trimestre, então só entram os meses do trimestre de maio.' },
    ],
  },
  'pbi-time-m4-e4': {
    skills: ['pbi.moving-window'],
    hints: [
      'A janela é móvel: ela parte da última data do contexto e olha para trás.',
      'DATESINPERIOD(dCalendario[Data], MAX(dCalendario[Data]), -3, MONTH) devolve as datas dos 3 meses que terminam na data máxima, incluindo o mês atual.',
      'Em junho de 2025, a data máxima é 30/06. Liste quais 3 meses entram (contando junho) e some os valores de 2025.',
    ],
    commonErrors: [
      { answer: 760, message: 'Você somou os 3 meses anteriores a junho. A janela termina na data máxima do contexto, então junho também entra.' },
    ],
  },
  'pbi-time-m4-e5': {
    skills: ['pbi.prior-period', 'pbi.interpretation'],
    hints: [
      'Calcule o YoY de cada um dos seis meses e só depois compare com o limite de 10%.',
      'YoY % = (Vendas - Vendas LY) / Vendas LY, mês a mês. A pergunta diz ACIMA de 10%: um valor exatamente igual não conta.',
      'Faça a conta linha a linha e confira com cuidado janeiro, cujo YoY fica bem na fronteira.',
    ],
    commonErrors: [
      { answer: 3, message: 'Você incluiu janeiro, que fica exatamente em 10%. A pergunta pede meses ACIMA de 10%.' },
    ],
  },
  'pbi-time-m5-e1': {
    skills: ['pbi.prior-period', 'pbi.calendar'],
    hints: [
      'O gráfico é por mês: o contexto é o mês de fevereiro de 2025 inteiro, não dias soltos.',
      'Quando o contexto é um mês completo, SAMEPERIODLASTYEAR devolve o mês completo do ano anterior, com todos os dias dele.',
      'Pense se o dia 29/02/2024 faz parte de fevereiro de 2024 inteiro e some o que o texto informa.',
    ],
    commonErrors: [
      { answer: 560, message: 'Você deixou de fora o dia 29. Com o mês inteiro no contexto, o deslocamento traz fevereiro de 2024 completo, inclusive 29/02.' },
    ],
  },
  'pbi-time-m5-e2': {
    skills: ['pbi.unexpected-totals', 'pbi.prior-period'],
    hints: [
      'A linha TOTAL de uma matriz não soma nem faz média das linhas: ela recalcula a medida.',
      'No total, o contexto é janeiro a março de 2025 juntos, então [Vendas] e [Vendas LY] são somas do trimestre.',
      'Some os três meses de 2025 e de 2024 e aplique (total 2025 - total 2024) / total 2024.',
    ],
    commonErrors: [
      { answer: 16.67, message: 'Essa é a média dos percentuais das linhas. O total recalcula o YoY sobre as somas dos três meses de cada ano.' },
    ],
  },
  'pbi-time-m5-e3': {
    skills: ['pbi.prior-period', 'pbi.interpretation'],
    hints: [
      'O filtro do cartão é o ano de 2025 inteiro. 2025 tem dados em todos os meses?',
      'SAMEPERIODLASTYEAR desloca todas as datas do contexto: com o ano 2025 inteiro, [Vendas LY] traz o ano de 2024 inteiro, inclusive julho a dezembro.',
      'Some os seis meses de 2025 e os doze meses de 2024 e aplique a fórmula do YoY. O sinal do resultado diz muito sobre a armadilha.',
    ],
    commonErrors: [
      { answer: 1.42, message: 'Esse seria o YoY de jan a jun comparado com jan a jun. Mas o filtro é o ano inteiro, e [Vendas LY] traz 2024 completo.' },
    ],
  },
  'pbi-time-m5-e4': {
    skills: ['pbi.divide', 'pbi.calendar'],
    hints: [
      'Repare no denominador da medida: ele conta linhas de qual tabela?',
      'COUNTROWS(dCalendario) no contexto de março conta todos os dias do calendário em março, inclusive domingos e feriados.',
      'Divida as vendas de março pelo número de dias que março tem no calendário, não pelos dias de funcionamento.',
    ],
    commonErrors: [
      { answer: 31, message: 'Você dividiu pelos 20 dias de funcionamento. A medida usa COUNTROWS(dCalendario), que conta todos os dias de março.' },
    ],
  },
  'pbi-time-m5-e5': {
    skills: ['pbi.ytd', 'pbi.calendar'],
    hints: [
      'Sem filtro de data, quais datas estão no contexto do cartão? E qual é a última delas?',
      'TOTALYTD acumula do início do ano até a ÚLTIMA data do contexto. Sem filtro, essa data é a última da dCalendario.',
      'Veja até quando vai a dCalendario e se esse ano tem alguma venda carregada.',
    ],
    commonErrors: [
      { option: 2, message: 'O cartão não sabe qual é a última data com vendas: sem filtro, o YTD usa a última data da dCalendario, que fica em 2026.' },
    ],
  },
} satisfies AidMap
