import type { ContentExtra } from '../extra/apply.ts'

/**
 * Power BI City: one interpretation/correction exercise at the end of every
 * mission of the intermediate and advanced stages, and two new missions
 * (6 exercises each) for pbi-storytelling and pbi-final.
 */

const regiaoCategoria = {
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

const canalCategoria = {
  caption: 'Vendas da Volt por dCanal[Canal] e dProduto[Categoria]',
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

const meses2425 = {
  caption: 'Vendas mensais',
  columns: ['Mês', '2024', '2025'],
  rows: [
    ['Jan', 100, 110],
    ['Fev', 120, 150],
    ['Mar', 150, 135],
    ['Abr', 130, 160],
  ],
}

const semestre = {
  caption: 'Vendas mensais do semestre',
  columns: ['Mês', '2024', '2025'],
  rows: [
    ['Jan', 200, 220],
    ['Fev', 180, 210],
    ['Mar', 240, 230],
    ['Abr', 210, 260],
    ['Mai', 250, 270],
    ['Jun', 230, 240],
  ],
}

const aurora = {
  caption: 'fVendas da cafeteria Aurora',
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

const saborExpress = {
  caption: 'fPedidos do Sabor Express',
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

const folhaNova = {
  caption: 'Livraria Folha Nova, em R$ mil (fVendas e fMetas ligadas a dLoja)',
  columns: ['Regiao', 'Loja', 'Vendas 2024', 'Vendas 2025', 'Meta 2025'],
  rows: [
    ['Sul', 'Pelotas', 400, 420, 450],
    ['Sul', 'Joinville', 600, 690, 650],
    ['Norte', 'Belém', 500, 470, 550],
    ['Norte', 'Manaus', 300, 330, 300],
    ['Leste', 'Vitória', 200, 240, 250],
  ],
}

const folhaNovaReq =
  'Requisitos do conselho: (R1) KPI da rede com a comparação com a meta; (R2) título que diga o resultado; (R3) cada gerente regional vê só as suas regiões (RLS dinâmica em dLoja, relacionamentos 1:* com direção única); (R4) página abrindo em menos de 3 segundos.'

const pedalNeon = {
  caption: 'fViagens da Pedal Neon, com o Bairro vindo de dEstacao (dEstacao → fViagens, 1:*, direção única)',
  columns: ['Viagem', 'Data', 'Usuario', 'Bairro', 'Valor'],
  rows: [
    [1, '2025-03-04', 'U1', 'Centro', 5],
    [2, '2025-03-10', 'U2', 'Orla', 8],
    [3, '2025-03-18', 'U1', 'Orla', 8],
    [4, '2025-03-25', 'U3', 'Centro', 5],
    [5, '2025-04-02', 'U1', 'Centro', 5],
    [6, '2025-04-09', 'U4', 'Orla', 8],
    [7, '2025-04-15', 'U2', 'Parque', 6],
    [8, '2025-04-22', 'U4', 'Parque', 6],
    [9, '2025-04-29', 'U5', 'Centro', 5],
  ],
}

const pedalNeonReq =
  'Requisitos do Prefeito: (R1) receita do mês com variação contra o mês anterior; (R2) usuários ativos distintos por mês; (R3) peso de cada bairro na receita DENTRO do mês; (R4) cada gerente de bairro vê só o seu bairro (RLS em dEstacao); (R5) título que responda "por que a receita mudou".'

const extra: ContentExtra = {
  exercises: {
    // ---------------------------------------------------------------- pbi-calculate
    'pbi-calculate-m1': [
      {
        kind: 'choice',
        difficulty: 'medium',
        prompt: 'Um colega quer as vendas de Bebidas e Snacks juntas e escreveu a medida abaixo. No cartão sem filtros ela aparece em branco. Qual é o diagnóstico e a correção?',
        context: {
          table: regiaoCategoria,
          code: { language: 'dax', source: 'Vendas Bebidas e Snacks =\nCALCULATE (\n    [Vendas],\n    dProduto[Categoria] = "Bebidas",\n    dProduto[Categoria] = "Snacks"\n)' },
        },
        options: [
          'Os argumentos de filtro do CALCULATE se combinam com E: nenhum produto é Bebidas e Snacks ao mesmo tempo. Usar dProduto[Categoria] IN { "Bebidas", "Snacks" }',
          'O segundo filtro substitui o primeiro; basta inverter a ordem dos dois argumentos',
          'Juntar os dois testes num só argumento com &&: dProduto[Categoria] = "Bebidas" && dProduto[Categoria] = "Snacks"',
          'CALCULATE aceita só um argumento de filtro; é preciso criar duas medidas e somá-las num visual',
        ],
        correct: 0,
        explanation: 'Vários argumentos de filtro no CALCULATE são combinados com E. Como uma linha de dProduto não pode ter as duas categorias, o resultado é vazio. Com IN { "Bebidas", "Snacks" } (ou ||) a medida devolve 1.500. O && repete o mesmo E num argumento só.',
        skills: ['pbi.calculate', 'pbi.filter-context'],
        hints: [
          'Pense em uma única linha de dProduto: ela consegue cumprir os dois filtros ao mesmo tempo?',
          'Quando o CALCULATE recebe vários argumentos de filtro, todos precisam valer juntos (E lógico).',
          'Procure a opção que troca o E por uma lista de valores aceitos na mesma coluna.',
        ],
        commonErrors: [
          { option: 2, message: '&& também é um E: a mesma linha precisaria ser Bebidas e Snacks. A medida continua em branco. Use IN ou ||.' },
          { option: 1, message: 'Os filtros não se substituem entre si; eles se somam como condições. A ordem não muda nada.' },
        ],
      },
    ],
    'pbi-calculate-m2': [
      {
        kind: 'choice',
        difficulty: 'medium',
        prompt: 'Num gráfico de barras por Regiao, [Vendas] mostra Norte 500, Sul 600 e Leste 400, mas a medida abaixo mostra 100% em todas as barras. Qual é a causa?',
        context: {
          table: regiaoCategoria,
          code: { language: 'dax', source: '% Regiao =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto[Categoria] ) ) )' },
        },
        options: [
          'O relacionamento entre dLoja e fVendas está inativo, por isso a medida não enxerga as regiões',
          'O ALL remove o filtro de Categoria, que nem está no gráfico; o filtro de Regiao continua no denominador, que fica igual ao numerador. O correto é ALL ( dLoja[Regiao] )',
          'DIVIDE devolve 1 sempre que o denominador vem de um CALCULATE; trocar por / resolve',
          'A medida está certa: cada região é 100% dela mesma, e o gráfico deveria usar Categoria no eixo',
        ],
        correct: 1,
        explanation: 'O denominador precisa remover o filtro que vem do eixo (Regiao). ALL(dProduto[Categoria]) remove um filtro que nem existe no gráfico, então o denominador de cada barra é a própria região. Com ALL(dLoja[Regiao]) o denominador vira 1.500 e o Sul fica com 40%. O relacionamento está ativo: [Vendas] já separa as regiões corretamente.',
        skills: ['pbi.all-removefilters', 'pbi.unexpected-totals'],
        hints: [
          'Compare o filtro que o eixo do gráfico aplica com o filtro que o ALL está removendo.',
          'Se o denominador mantém o mesmo filtro do numerador, a divisão dá sempre 1.',
          'O ALL do denominador deve apontar para a coluna que está no eixo: a região, não a categoria.',
        ],
        commonErrors: [
          { option: 0, message: 'Se o relacionamento estivesse inativo, [Vendas] mostraria 1.500 em todas as barras, e ela mostra 500, 600 e 400. O problema está no ALL.' },
          { option: 3, message: 'A pergunta é o peso de cada região no total. Para isso o denominador precisa ignorar o filtro de Regiao.' },
        ],
      },
    ],
    'pbi-calculate-m3': [
      {
        kind: 'choice',
        prompt: 'A medida % na Regiao abaixo funcionava numa tabela com Regiao e Cidade. Alguém acrescentou a coluna dLoja[Loja] (várias lojas por cidade) e agora todas as linhas mostram 100%. Qual reescrita devolve, em cada linha, o peso no total da sua região?',
        context: {
          code: { language: 'dax', source: '% na Regiao =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Cidade] ) ) )' },
        },
        options: [
          'DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja ) ) )',
          'DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALLSELECTED ( dLoja[Cidade] ) ) )',
          'DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALLEXCEPT ( dLoja, dLoja[Regiao] ) ) )',
          'DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Regiao] ) ) )',
        ],
        correct: 2,
        explanation: 'Com Loja no visual, ALL(dLoja[Cidade]) deixa o filtro de Loja no denominador, que vira a própria loja: 100%. ALLEXCEPT(dLoja, dLoja[Regiao]) remove todos os filtros de dLoja (Cidade, Loja e qualquer outra coluna) e guarda só Regiao. ALL(dLoja) também tira a região e dá o peso no total geral.',
        skills: ['pbi.all-removefilters', 'pbi.unexpected-totals'],
        hints: [
          'Liste os filtros de dLoja que cada linha da tabela aplica agora que Loja entrou no visual.',
          'O denominador precisa remover todos esses filtros, menos o de Regiao.',
          'Procure a função que remove os filtros de uma tabela inteira e guarda só as colunas que você indicar.',
        ],
        commonErrors: [
          { option: 0, message: 'ALL(dLoja) tira também o filtro de Regiao: o resultado deixa de ser 100%, mas vira o peso no total geral, não na região.' },
          { option: 1, message: 'ALLSELECTED(dLoja[Cidade]) continua sem mexer no filtro de Loja, então o denominador segue igual ao numerador.' },
        ],
      },
    ],
    'pbi-calculate-m4': [
      {
        kind: 'choice',
        prompt: 'Na matriz Canal × Categoria com [% no Canal] (a medida com REMOVEFILTERS ( dProduto )), Notebooks mostra 50% no Site e 54,55% na Loja. A gerente conclui: "a Loja física vende mais notebooks que o Site". Como você responde?',
        context: {
          table: canalCategoria,
          code: { language: 'dax', source: '% no Canal = DIVIDE ( [Vendas], CALCULATE ( [Vendas], REMOVEFILTERS ( dProduto ) ) )' },
        },
        options: [
          'Ela está certa: 54,55% é maior que 50%, então a Loja vende mais notebooks',
          'Os percentuais estão errados: o denominador deveria usar ALL ( dCanal )',
          'Não dá para comparar, porque o App não vende notebooks',
          'Cada percentual é relativo ao total do próprio canal (Site 1.000, Loja 550). Em valor, o Site vendeu 500 em notebooks e a Loja 300: notebooks pesam mais na Loja, mas o Site vende mais',
        ],
        correct: 3,
        explanation: 'REMOVEFILTERS(dProduto) mantém o filtro de Canal, então o denominador é o total de cada canal. 300 / 550 = 54,55% e 500 / 1.000 = 50%. Percentuais com bases diferentes falam de composição (mix), não de volume: para comparar volume, olhe [Vendas].',
        skills: ['pbi.interpretation', 'pbi.all-removefilters'],
        hints: [
          'Descubra qual é o denominador de cada célula: o total de quê?',
          'REMOVEFILTERS(dProduto) remove a categoria, mas o filtro do canal continua. Cada canal tem um total diferente.',
          'Compare os valores absolutos de Notebooks no Site e na Loja antes de concordar com a gerente.',
        ],
        commonErrors: [
          { option: 0, message: 'Um percentual maior sobre uma base menor não significa mais vendas. A Loja vendeu 300 em notebooks; o Site, 500.' },
          { option: 1, message: 'Com ALL(dCanal) a medida responderia outra pergunta (peso no total de todos os canais). Para o peso dentro do canal, ela está certa.' },
        ],
      },
    ],
    'pbi-calculate-m5': [
      {
        kind: 'choice',
        prompt: 'A medida A = CALCULATE ( [Vendas], dLoja[Regiao] = "Sul" ) mostra 600 em todas as linhas de uma tabela por Regiao. Um juiz novato a reescreveu como B, dizendo que "é a mesma coisa, só que explícita". O que B mostra nessa tabela?',
        context: {
          table: regiaoCategoria,
          code: { language: 'dax', source: 'B =\nCALCULATE ( [Vendas], FILTER ( dLoja, dLoja[Regiao] = "Sul" ) )' },
        },
        options: [
          '600 em todas as linhas, como a medida A',
          '600 só na linha Sul e no total; Norte e Leste ficam em branco',
          'O total geral, 1.500, em todas as linhas',
          'Um erro, porque FILTER não pode ser usado dentro de CALCULATE',
        ],
        correct: 1,
        explanation: 'O filtro booleano da medida A vira FILTER(ALL(dLoja[Regiao]), ...) e substitui a região da linha. Já FILTER(dLoja, ...) percorre só as linhas de dLoja visíveis no contexto: na linha Norte, não há loja do Sul, a tabela resultante é vazia e o resultado é BLANK. No total, o filtro alcança as lojas do Sul: 600.',
        skills: ['pbi.filter-function', 'pbi.filter-context'],
        hints: [
          'Pense em quais linhas de dLoja o FILTER enxerga quando está na linha Norte da tabela.',
          'FILTER sobre uma tabela respeita o contexto de filtro atual; o filtro booleano direto ignora o filtro da mesma coluna.',
          'Avalie B linha por linha: Norte, Sul, Leste e o total. Em quais delas sobra alguma loja do Sul?',
        ],
        commonErrors: [
          { option: 0, message: 'FILTER(dLoja, ...) não é equivalente ao filtro booleano: ele itera só as lojas já filtradas pela linha, então Norte e Leste ficam em branco.' },
        ],
      },
    ],

    // ---------------------------------------------------------------- pbi-time
    'pbi-time-m1': [
      {
        kind: 'choice',
        difficulty: 'medium',
        prompt: 'A coluna fVendas[DataHora] tem data e hora (ex.: 05/03/2025 14:32) e foi relacionada com dCalendario[Data]. Num gráfico por mês, quase todas as vendas caem numa barra "(Em branco)". Qual é a correção?',
        options: [
          'Marcar dCalendario como tabela de datas',
          'Mudar a direção do relacionamento para Ambas',
          'Trocar CALENDAR por CALENDARAUTO para incluir as horas',
          'Criar no Power Query uma coluna só com a data (tipo Data) a partir de DataHora e relacionar dCalendario por essa coluna',
        ],
        correct: 3,
        explanation: 'dCalendario[Data] guarda cada dia à meia-noite. 05/03/2025 14:32 não é igual a nenhum valor do calendário, então a venda fica sem dimensão e cai na linha em branco. Separar a data (sem hora) na fato faz as chaves baterem. Marcar a tabela de datas não muda a correspondência das chaves.',
        skills: ['pbi.calendar', 'pbi.keys'],
        hints: [
          'A linha "(Em branco)" aparece quando um valor da fato não encontra par na dimensão.',
          'Compare o valor guardado em dCalendario[Data] (um dia) com o de fVendas[DataHora] (um dia com horário).',
          'As duas colunas do relacionamento precisam ter a mesma granularidade: só a data.',
        ],
        commonErrors: [
          { option: 0, message: 'Marcar como tabela de datas valida o calendário para as funções de tempo, mas não faz 14:32 bater com meia-noite.' },
        ],
      },
    ],
    'pbi-time-m2': [
      {
        kind: 'choice',
        difficulty: 'medium',
        prompt: 'No painel de abril de 2025, o gerente pôs lado a lado [Vendas YTD] = 555 e [Vendas LY] = 130 e escreveu no título "crescemos 327% no ano". O que está errado e qual é a comparação correta?',
        context: { table: meses2425 },
        options: [
          'Nada: 555 / 130 − 1 = 327% é o crescimento do ano',
          'Ele comparou um acumulado com um único mês. O correto é [Vendas YTD] contra [Vendas YTD LY] (500): crescimento de 11%',
          'Ele deveria comparar [Vendas] de abril (160) com [Vendas YTD LY] (500): queda de 68%',
          'O YTD está errado: em abril ele deveria mostrar só 160',
        ],
        correct: 1,
        explanation: 'Os dois lados de uma comparação precisam cobrir o mesmo tipo de período. 555 é jan a abr de 2025; 130 é só abril de 2024. O par correto é YTD contra YTD LY: 555 / 500 − 1 = 11%. Para o mês, seria 160 contra 130.',
        skills: ['pbi.ytd', 'pbi.prior-period', 'pbi.interpretation'],
        hints: [
          'Olhe que período cada número cobre: um mês ou vários meses somados?',
          'Uma variação só faz sentido entre períodos equivalentes: acumulado com acumulado, mês com mês.',
          'Some jan a abr de 2024 e compare com o acumulado de 2025.',
        ],
        commonErrors: [
          { option: 2, message: 'Esse par mistura de novo um mês (160) com um acumulado (500). Compare acumulado com acumulado.' },
          { option: 0, message: 'A conta está certa, mas os períodos não são comparáveis: quatro meses de 2025 contra um mês de 2024.' },
        ],
      },
    ],
    'pbi-time-m3': [
      {
        kind: 'choice',
        prompt: 'O cartão de fevereiro de 2025 mostra YoY de −25% e a diretoria entrou em alerta. A medida usada está abaixo. Qual é o diagnóstico?',
        context: {
          table: meses2425,
          code: { language: 'dax', source: 'YoY % = DIVIDE ( [Vendas LY] - [Vendas], [Vendas LY] )' },
        },
        options: [
          'Está certo: fevereiro caiu 25% contra 2024',
          'O numerador está invertido: o certo é [Vendas] − [Vendas LY]. Fevereiro cresceu 25% (150 contra 120)',
          'O denominador deveria ser [Vendas]: o crescimento real é de 20%',
          'SAMEPERIODLASTYEAR trouxe janeiro de 2024 em vez de fevereiro',
        ],
        correct: 1,
        explanation: 'Variação é (atual − base) / base. A medida faz (120 − 150) / 120 = −25%, o mesmo valor com o sinal trocado. O certo é (150 − 120) / 120 = +25%. Dividir por [Vendas] daria 20%, que mede outra coisa.',
        skills: ['pbi.prior-period', 'pbi.divide'],
        hints: [
          'Confira com a tabela: fevereiro de 2025 vendeu mais ou menos que fevereiro de 2024?',
          'Variação percentual é (valor atual menos a base) dividido pela base.',
          'Calcule com os valores 150 e 120 e compare o sinal com o do cartão.',
        ],
        commonErrors: [
          { option: 0, message: 'A tabela mostra 150 em 2025 contra 120 em 2024: houve alta. O sinal da medida está trocado.' },
          { option: 2, message: 'A base de uma variação é o período anterior. Dividir por [Vendas] dá 20%, que não é o YoY.' },
        ],
      },
    ],
    'pbi-time-m4': [
      {
        kind: 'choice',
        prompt: '[Vendas 3M] (janela móvel de 3 meses, DATESINPERIOD) passou de 660 em março para 700 em abril de 2025. O diretor anota: "abril vendeu 40". O que explica a alta de 40?',
        context: { table: semestre },
        options: [
          'Abril vendeu 40 a mais que março',
          'A janela de abril tem quatro meses e a de março, três',
          'Abril (260) entrou na janela e janeiro (220) saiu: 260 − 220 = 40',
          'Abril vendeu exatamente 40',
        ],
        correct: 2,
        explanation: 'Março soma jan a mar (220 + 210 + 230 = 660); abril soma fev a abr (210 + 230 + 260 = 700). Os meses do meio se repetem, então a diferença é o mês que entra menos o que sai. Abril vendeu 260 e cresceu 30 sobre março.',
        skills: ['pbi.moving-window', 'pbi.interpretation'],
        hints: [
          'Escreva quais meses compõem a janela de março e a de abril.',
          'Na diferença entre duas janelas vizinhas, os meses em comum se cancelam.',
          'Sobra só o mês que entrou e o mês que saiu da janela. Quais são?',
        ],
        commonErrors: [
          { option: 0, message: 'Abril vendeu 260 e março 230: diferença de 30. A janela muda pelo mês que entra e pelo que sai.' },
          { option: 3, message: 'Uma janela móvel soma três meses. A variação de 40 não é a venda de um mês.' },
        ],
      },
    ],
    'pbi-time-m5': [
      {
        kind: 'choice',
        prompt: 'fVendas tem vendas de 2024 e 2025, mas dCalendario foi criada com CALENDAR ( DATE ( 2025, 1, 1 ), DATE ( 2025, 12, 31 ) ). [Vendas LY] fica em branco em todos os meses de 2025, e um cartão sem filtros com [Vendas] mostra o total dos dois anos. Qual é a explicação?',
        context: { code: { language: 'dax', source: 'Vendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )' } },
        options: [
          'SAMEPERIODLASTYEAR só funciona com CALENDARAUTO',
          'O relacionamento precisa ser bidirecional para o ano anterior aparecer',
          'As vendas de 2024 foram apagadas pelo relacionamento',
          'As funções de tempo só devolvem datas que existem no calendário. Sem dias de 2024 em dCalendario, o período deslocado fica vazio; as vendas de 2024 ficam sem par e só aparecem quando nada filtra o calendário. O calendário precisa cobrir todos os anos da fato',
        ],
        correct: 3,
        explanation: 'SAMEPERIODLASTYEAR desloca as datas do contexto um ano para trás, mas só devolve datas presentes em dCalendario[Data]. Como 2024 não existe lá, o filtro fica vazio. As vendas de 2024 continuam na fato (o cartão sem filtro as soma), mas não têm data na dimensão. Calendário completo resolve as duas coisas.',
        skills: ['pbi.calendar', 'pbi.prior-period'],
        hints: [
          'Veja quais anos existem em dCalendario e quais existem em fVendas.',
          'As funções de inteligência de tempo trabalham sobre as datas da tabela calendário, não sobre as da fato.',
          'Pergunte-se: para onde SAMEPERIODLASTYEAR tenta levar o filtro de março de 2025, e essa data existe no calendário?',
        ],
        commonErrors: [
          { option: 2, message: 'O cartão sem filtros mostra os dois anos: as vendas de 2024 estão lá. Elas só não têm datas correspondentes no calendário.' },
        ],
      },
    ],

    // ---------------------------------------------------------------- pbi-visuals
    'pbi-visuals-m1': [
      {
        kind: 'choice',
        difficulty: 'medium',
        prompt: 'Um analista entregou um gráfico de LINHAS com as categorias de produto no eixo X (Bebidas, Higiene, Limpeza, Mercearia, Padaria) e Vendas no eixo Y. Qual é o problema e a correção?',
        options: [
          'Nenhum: linhas são o melhor visual para comparar valores',
          'Faltam marcadores nos pontos; com eles o gráfico fica correto',
          'A linha sugere uma evolução contínua entre categorias que não têm ordem nem sequência. Barras ordenadas pelo valor comparam melhor',
          'Trocar por um gráfico de pizza, porque são só cinco categorias',
        ],
        correct: 2,
        explanation: 'Linhas ligam pontos em sequência e o leitor lê subida e descida como tendência. Categorias sem ordem natural não têm "entre": Higiene não vem depois de Bebidas. Barras ordenadas do maior para o menor mostram a comparação e o ranking.',
        skills: ['pbi.visual-choice'],
        hints: [
          'O que uma linha ligando dois pontos comunica ao leitor?',
          'Linhas pressupõem um eixo ordenado, como tempo. Categorias de produto não têm sequência.',
          'Procure a opção que troca o tipo de gráfico por um que compare categorias independentes.',
        ],
        commonErrors: [
          { option: 1, message: 'Marcadores não tiram a ideia de continuidade: a linha continua ligando categorias que não têm ordem.' },
          { option: 3, message: 'Pizza dificulta comparar fatias parecidas. Para comparar categorias, barras ordenadas são mais precisas.' },
        ],
      },
    ],
    'pbi-visuals-m2': [
      {
        kind: 'choice',
        prompt: 'A página tem um segmentador Ano = 2025, um gráfico de barras de Vendas por Regiao e um cartão de Vendas. O cartão mostra 1.080, mas as barras mostram Norte 800, Sul 880 e Leste 200. Qual é a causa mais provável?',
        context: {
          table: {
            caption: 'fVendas',
            columns: ['Regiao', 'Ano', 'Valor'],
            rows: [
              ['Norte', 2024, 300],
              ['Norte', 2025, 420],
              ['Sul', 2024, 500],
              ['Sul', 2025, 380],
              ['Leste', 2025, 200],
              ['Norte', 2025, 80],
            ],
          },
        },
        options: [
          'Em Editar Interações, o segmentador está com "Nenhum" sobre o gráfico: as barras somam todos os anos, e só o cartão respeita 2025',
          'O gráfico está em modo Realçar, que mostra o total de todos os anos em tom apagado',
          'O Norte aparece duplicado porque há duas linhas de 2025',
          'O segmentador está sincronizado com outra página e perdeu o efeito no cartão',
        ],
        correct: 0,
        explanation: 'As barras batem com a soma de 2024 e 2025 (Norte 300 + 420 + 80, Sul 500 + 380, Leste 200), e o cartão bate com 2025 (1.080). Só o gráfico ignora o ano: é a interação do segmentador com ele que está em "Nenhum". Realçar vale para cliques entre visuais, não para segmentadores.',
        skills: ['pbi.interactions', 'pbi.unexpected-totals'],
        hints: [
          'Some os valores da tabela por região com e sem o filtro de ano e veja qual visual bate com cada conta.',
          'Um visual que ignora o segmentador costuma ter a interação desligada em Editar Interações.',
          'O cartão (1.080) bate com 2025. As barras batem com qual período?',
        ],
        commonErrors: [
          { option: 1, message: 'Realçar se aplica a cliques de um visual em outro. Aqui o problema é o segmentador: o gráfico soma 2024 e 2025.' },
        ],
      },
    ],
    'pbi-visuals-m3': [
      {
        kind: 'answer',
        format: 'number',
        prompt: 'A medida [Atingimento] = DIVIDE([Vendas], [Meta]) devolve decimais (0,95 aparece como 95% por causa da formatação). Na formatação condicional, a regra foi digitada como "se o valor for menor que 90, fundo vermelho". Quantas lojas ficam vermelhas?',
        context: {
          table: {
            caption: 'Vendas e metas por loja',
            columns: ['Loja', 'Vendas', 'Meta'],
            rows: [
              ['A', 950, 1000],
              ['B', 800, 1000],
              ['C', 1200, 1100],
              ['D', 430, 500],
              ['E', 880, 1000],
              ['F', 600, 600],
            ],
          },
        },
        answers: [6],
        explanation: 'A regra compara o valor guardado, não o formatado. Todos os atingimentos ficam entre 0,8 e 1,1, todos menores que 90, então as 6 lojas ficam vermelhas. A regra certa é "menor que 0,9": só B (0,80), D (0,86) e E (0,88).',
        skills: ['pbi.formatting', 'pbi.unexpected-totals'],
        hints: [
          'A formatação de porcentagem muda só a exibição. Que número a medida devolve de fato para a loja A?',
          'A regra compara esse número guardado (0,95, 1,09...) com o limite digitado (90).',
          'Calcule o atingimento de cada loja como decimal e conte quantos ficam abaixo de 90.',
        ],
        commonErrors: [
          { answer: 3, message: 'Essas seriam as lojas vermelhas com a regra correta (menor que 0,9). Como foi digitado 90, todos os decimais ficam abaixo do limite.' },
        ],
      },
    ],
    'pbi-visuals-m4': [
      {
        kind: 'choice',
        prompt: 'A página principal tem um segmentador Ano = 2025. A diretora faz drill through da loja D para a página "Detalhe da Loja", que tem Loja como campo de drill through e "Manter todos os filtros" DESLIGADO. O cartão de Vendas do detalhe mostra 760, e ela acha que é bug. Qual é a explicação?',
        context: {
          table: { caption: 'Vendas da loja D', columns: ['Loja', 'Ano', 'Vendas'], rows: [['D', 2024, 300], ['D', 2025, 460]] },
        },
        options: [
          'Drill through sempre ignora os segmentadores da página de origem',
          'A loja D tem duas linhas em dLoja e foi somada duas vezes',
          'A página principal deveria usar Realçar em vez de Filtrar',
          'Com "Manter todos os filtros" desligado, só o campo de drill (Loja = D) vai para o detalhe; o ano fica para trás e o cartão soma 2024 e 2025 (300 + 460)',
        ],
        correct: 3,
        explanation: 'O drill through leva o valor do campo configurado (Loja). Os demais filtros da origem, como o segmentador de Ano, só são levados com "Manter todos os filtros" ligado (ou com Ano também como campo de drill). Por isso o detalhe mostra 760, e não 460.',
        skills: ['pbi.interactions'],
        hints: [
          'Some as vendas da loja D com e sem o filtro de ano e compare com 760.',
          'O drill through leva o campo configurado. O que acontece com os outros filtros da página de origem?',
          'Veja qual opção da página de detalhe controla se os filtros da origem acompanham o drill.',
        ],
        commonErrors: [
          { option: 0, message: 'Não é "sempre": com "Manter todos os filtros" ligado, o segmentador de Ano acompanha o drill e o cartão mostraria 460.' },
        ],
      },
    ],
    'pbi-visuals-m5': [
      {
        kind: 'choice',
        prompt: 'Uma loja ficou fechada em março para reforma. O gráfico de linhas de Vendas por dCalendario[NomeMes] (eixo categórico) vai direto de fevereiro (300) para abril (320), e o gerente escreve "loja estável no trimestre". O que está acontecendo e como corrigir?',
        options: [
          'Março sumiu do eixo porque a medida dá BLANK nesse mês. Fazer a medida devolver 0 nos meses sem vendas do período (ou exibir itens sem dados) mostra a queda',
          'O gráfico está certo: BLANK é tratado como zero e a linha já considera isso',
          'O eixo precisa ser ordenado por valor para março aparecer',
          'Trocar o gráfico de linhas por um gráfico de pizza por mês',
        ],
        correct: 0,
        explanation: 'Num eixo categórico, o Power BI esconde os itens em que a medida é BLANK. Março desaparece e a linha liga fevereiro a abril, escondendo a interrupção. Com a medida devolvendo 0 nesses meses (por exemplo, [Vendas] + 0 restrito ao período com dados), março aparece no zero e a história fica honesta.',
        skills: ['pbi.visual-choice', 'pbi.unexpected-totals'],
        hints: [
          'Conte os meses do eixo: falta algum?',
          'Itens em que a medida devolve BLANK não aparecem no eixo por padrão. BLANK não é desenhado como zero.',
          'Procure a opção que faz março voltar ao eixo com valor zero.',
        ],
        commonErrors: [
          { option: 1, message: 'O Power BI não desenha BLANK como zero: o mês some do eixo e a linha liga fevereiro a abril.' },
        ],
      },
    ],

    // ---------------------------------------------------------------- pbi-storytelling
    'pbi-storytelling-m1': [
      {
        kind: 'choice',
        difficulty: 'medium',
        prompt: 'O painel usa a mesma regra de cor em todos os cartões de KPI: verde quando a variação contra a meta é positiva, vermelho quando é negativa. O cartão "Custo de frete: R$ 540 mil, +8% vs meta" aparece verde. O que fazer?',
        options: [
          'Nada: variação positiva é sempre boa notícia',
          'Para indicadores em que menor é melhor (custos, prazos, faltas), inverter a regra: acima da meta é vermelho. Manter também o sinal ou um ícone, para não depender só da cor',
          'Tirar a cor de todos os cartões para evitar confusão',
          'Mostrar a variação sem sinal (8%) para não assustar',
        ],
        correct: 1,
        explanation: 'A cor precisa dizer se o resultado é bom, e isso depende da direção do indicador. Frete 8% acima da meta é ruim; em verde, o executivo lê o contrário em dez segundos. Cada KPI precisa da sua regra, e sinal ou ícone ajudam quem não distingue cores.',
        skills: ['pbi.storytelling', 'pbi.formatting'],
        hints: [
          'Pergunte o que significa, para o negócio, o custo ficar acima da meta.',
          'A regra de cor deve seguir a direção do indicador: em custos, quanto menor, melhor.',
          'Escolha a opção que ajusta a regra por tipo de KPI sem esconder informação.',
        ],
        commonErrors: [
          { option: 0, message: 'Para custo, +8% contra a meta significa gastar mais que o planejado: é notícia ruim, e o verde inverte a mensagem.' },
        ],
      },
    ],
    'pbi-storytelling-m2': [
      {
        kind: 'choice',
        prompt: 'O VertiPaq Analyzer mostrou as colunas abaixo. Você precisa reduzir o modelo o máximo possível sem quebrar nenhum visual, medida ou regra. Qual é a primeira ação?',
        context: {
          table: {
            caption: 'Maiores colunas do modelo',
            columns: ['Coluna', 'Tamanho (MB)', 'Valores distintos', 'Usada em'],
            rows: [
              ['fVendas[IdTransacao]', 310, '40.000.000', 'nada (nenhum visual, medida ou relacionamento)'],
              ['fVendas[DataHora]', 220, '25.000.000', 'gráfico de vendas por dia'],
              ['fVendas[Valor]', 60, '90.000', 'todas as medidas'],
              ['dCliente[Email]', 15, '300.000', 'regra de RLS dinâmica'],
            ],
          },
        },
        options: [
          'Ocultar fVendas[IdTransacao] na lista de campos',
          'Remover fVendas[DataHora], a maior coluna usada',
          'Remover fVendas[IdTransacao] no Power Query',
          'Remover dCliente[Email], porque e-mails têm alta cardinalidade',
        ],
        correct: 2,
        explanation: 'IdTransacao é a maior coluna e nada depende dela: removê-la no Power Query libera 310 MB sem efeito colateral. Ocultar não reduz nada. Remover DataHora quebra o gráfico diário (o certo seria separá-la em Data e Hora, um bom segundo passo), e remover Email quebra a RLS.',
        skills: ['pbi.performance'],
        hints: [
          'Cruze duas colunas da tabela: o tamanho e o "Usada em".',
          'Só uma coluna grande não é usada por nada. Lembre a diferença entre ocultar e remover.',
          'A ação certa tira a coluna do modelo, e isso é feito antes da carga.',
        ],
        commonErrors: [
          { option: 0, message: 'Ocultar só tira a coluna da lista de campos; ela continua carregada e ocupando os mesmos 310 MB.' },
          { option: 1, message: 'DataHora é usada no gráfico por dia. Removê-la quebra o visual; separar em Data e Hora reduz sem quebrar.' },
        ],
      },
    ],
    'pbi-storytelling-m3': [
      {
        kind: 'choice',
        prompt: 'A regra de RLS da função "Sul" foi criada na tabela fVendas: [Regiao] = "Sul". O gerente do Sul vê o cartão de vendas correto, mas a tabela com dLoja[Loja] lista todas as lojas da rede, inclusive as do Norte. Qual é a correção?',
        context: { text: 'dLoja → fVendas, 1:*, direção única. fVendas também tem a coluna Regiao copiada de dLoja.' },
        options: [
          'Mudar o relacionamento dLoja–fVendas para direção Ambas, sem mais nada',
          'Dar ao gerente a função Membro no workspace',
          'Republicar o relatório para a regra ser aplicada em todas as tabelas',
          'Mover a regra para dLoja ([Regiao] = "Sul"): o filtro desce da dimensão para a fato e protege as duas',
        ],
        correct: 3,
        explanation: 'A RLS filtra a tabela onde está e propaga pelos relacionamentos no sentido do filtro (do lado 1 para o lado *). Na fato, ela não sobe para dLoja, que continua inteira. Na dimensão, ela filtra dLoja e, pelo relacionamento, fVendas. Direção Ambas sozinha não basta: o filtro de segurança só sobe com a opção específica de aplicar segurança nas duas direções.',
        skills: ['pbi.rls', 'pbi.filter-direction'],
        hints: [
          'Em que sentido o filtro corre no relacionamento dLoja → fVendas?',
          'Uma regra na fato filtra a fato, mas não volta para a dimensão com direção única.',
          'Pense em qual tabela a regra precisa estar para filtrar dLoja e fVendas ao mesmo tempo.',
        ],
        commonErrors: [
          { option: 0, message: 'Direção Ambas não leva o filtro de segurança para a dimensão por padrão. Colocar a regra na dimensão é a correção simples e segura.' },
          { option: 1, message: 'Membros do workspace não são afetados pela RLS: o gerente passaria a ver tudo.' },
        ],
      },
    ],
    'pbi-storytelling-m4': [
      {
        kind: 'choice',
        prompt: 'Um colega criou [Taxa Media] = AVERAGEX ( VALUES ( dUnidade[Unidade] ), [Taxa de Faltas] ), que mostra 8,50% no cartão da rede, contra 8,57% de [Taxa de Faltas]. Ele quer usar a dele no KPI "porque trata todas as unidades igualmente". Qual usar?',
        context: {
          table: {
            caption: 'Agendamentos e faltas do trimestre',
            columns: ['Unidade', 'Agendamentos', 'Faltas'],
            rows: [
              ['Centro', 1200, 96],
              ['Norte', 800, 104],
              ['Sul', 1000, 70],
              ['Oeste', 500, 30],
            ],
          },
        },
        options: [
          '[Taxa Media], porque cada unidade deve pesar o mesmo no KPI da rede',
          'Tanto faz: a diferença é pequena demais para importar',
          '[Taxa de Faltas]: 300 faltas em 3.500 agendamentos é a taxa real da rede. A média das taxas dá a Oeste (500 agendamentos) o mesmo peso do Centro (1.200)',
          'Nenhuma: o KPI da rede deveria somar as taxas das unidades (34%)',
        ],
        correct: 2,
        explanation: 'A taxa da rede responde "de cada 100 agendamentos, quantos faltaram": 300 / 3.500 = 8,57%. A média simples das taxas (8 + 13 + 7 + 6) / 4 = 8,5% pondera igual unidades de tamanhos diferentes. Hoje a diferença é pequena, mas com unidades mais desiguais ela pode inverter conclusões.',
        skills: ['pbi.interpretation', 'pbi.iterators'],
        hints: [
          'Calcule a taxa de cada unidade e compare a média delas com a taxa total da rede.',
          'Uma média de razões não pondera pelo tamanho de cada unidade. Que pergunta o KPI da rede responde?',
          'Pense em qual medida divide o total de faltas pelo total de agendamentos.',
        ],
        commonErrors: [
          { option: 0, message: 'O KPI da rede mede a proporção de faltas sobre todos os agendamentos. Pesar igual uma unidade de 500 e uma de 1.200 distorce essa proporção.' },
        ],
      },
    ],
    'pbi-storytelling-m5': [
      {
        kind: 'choice',
        prompt: 'O rascunho do painel tem o título "Cada funcionário a mais traz R$ 75 mil em vendas: contratar é a saída". O que fazer com esse título?',
        context: {
          table: {
            caption: 'Lojas da rede',
            columns: ['Loja', 'Funcionarios', 'Area (m²)', 'Vendas (R$ mil)'],
            rows: [
              ['A', 4, 200, 300],
              ['B', 6, 350, 480],
              ['C', 8, 450, 650],
              ['D', 12, 700, 900],
            ],
          },
        },
        options: [
          'Manter: os números mostram que mais funcionários significam mais vendas',
          'Trocar a tabela por um gráfico de dispersão e manter o título',
          'Remover a loja D, que distorce a relação',
          'Reescrever: os dados mostram associação, não causa. Lojas maiores têm mais funcionários e mais vendas ao mesmo tempo. O título deve descrever a relação e sugerir um teste (vendas por m², piloto de contratação)',
        ],
        correct: 3,
        explanation: 'Funcionários, área e vendas crescem juntos: a área (tamanho da loja) explica as outras duas. O título afirma causa e propõe uma decisão cara sem evidência. Um título honesto descreve a associação e indica como testar a hipótese.',
        skills: ['pbi.storytelling', 'pbi.interpretation'],
        hints: [
          'Olhe a coluna de área: o que acontece com ela quando funcionários e vendas sobem?',
          'Duas medidas que crescem juntas podem ter uma causa comum. Correlação não prova causa.',
          'Escolha a opção que corrige a afirmação do título, não só o visual.',
        ],
        commonErrors: [
          { option: 1, message: 'Mudar o visual não corrige a afirmação: o título continua tratando associação como causa.' },
          { option: 0, message: 'As lojas com mais funcionários também são as maiores. Os dados não separam o efeito do tamanho do efeito da equipe.' },
        ],
      },
    ],

    // ---------------------------------------------------------------- pbi-final
    'pbi-final-m1': [
      {
        kind: 'answer',
        format: 'number',
        prompt: 'Um colega trocou [Clientes] por COUNT ( fVendas[Cliente] ) e comemorou: "agora o total bate com a soma das categorias". Para testar, você abre uma tabela por mês. Qual valor a medida nova mostra em janeiro de 2025?',
        context: { table: aurora, code: { language: 'dax', source: 'Clientes = COUNT ( fVendas[Cliente] )' } },
        answers: [3],
        explanation: 'COUNT conta linhas com Cliente preenchido, ou seja, pedidos. Janeiro tem 3 pedidos (Ana, Beto, Ana), mas só 2 clientes: Ana entra duas vezes. O total "bater" foi coincidência dos dados: a medida passou a medir outra coisa.',
        skills: ['pbi.basic-measures', 'pbi.unexpected-totals'],
        hints: [
          'Filtre mentalmente a tabela para os pedidos de janeiro.',
          'COUNT conta valores não vazios, repetidos ou não. DISTINCTCOUNT conta cada cliente uma vez.',
          'Conte as linhas de janeiro com Cliente preenchido, sem eliminar repetições.',
        ],
        commonErrors: [
          { answer: 2, message: 'Esse seria o número de clientes distintos. COUNT não elimina repetições: Ana conta duas vezes em janeiro.' },
        ],
      },
    ],
    'pbi-final-m2': [
      {
        kind: 'choice',
        prompt: 'Numa matriz por mês, [Novos Clientes] mostra 2 em janeiro, 2 em fevereiro e nada em março. O marketing conclui: "faltam os dados de março". O que está acontecendo?',
        context: {
          table: aurora,
          code: { language: 'dax', source: 'Novos Clientes =\nVAR ClientesPeriodo = VALUES ( fVendas[Cliente] )\nVAR InicioPeriodo = MIN ( dCalendario[Data] )\nRETURN\n    COUNTROWS (\n        FILTER (\n            ClientesPeriodo,\n            CALCULATE ( MIN ( fVendas[Data] ), REMOVEFILTERS ( dCalendario ) ) >= InicioPeriodo\n        )\n    )' },
        },
        options: [
          'Os dados de março não foram carregados; é preciso atualizar o modelo',
          'REMOVEFILTERS ( dCalendario ) apagou o filtro de março do visual',
          'Caio é novo em março, mas valores iguais a 1 ficam escondidos',
          'Março tem venda (Caio, R$ 10), mas nenhum cliente novo: Caio comprou pela primeira vez em fevereiro. COUNTROWS de uma tabela vazia devolve BLANK, não 0; para mostrar 0, some 0 ao resultado',
        ],
        correct: 3,
        explanation: 'Em março, ClientesPeriodo = {Caio}, e a primeira compra dele (02/02) é anterior a 01/03. O FILTER fica vazio e COUNTROWS devolve BLANK, que aparece como célula vazia. O dado existe; o que falta é deixar claro que o resultado é zero.',
        skills: ['pbi.variables', 'pbi.interpretation'],
        hints: [
          'Confira na tabela se existe venda em março e de quem é.',
          'Esse cliente já tinha comprado antes de março? O que COUNTROWS devolve quando o FILTER não deixa nenhuma linha?',
          'Diferencie "sem dados" de "resultado zero" e pense em como a medida poderia mostrar 0.',
        ],
        commonErrors: [
          { option: 0, message: 'A tabela tem a venda de Caio em 03/03. O vazio vem do COUNTROWS sobre uma tabela vazia, não de carga.' },
          { option: 1, message: 'REMOVEFILTERS age só dentro do CALCULATE, para achar a primeira compra de cada cliente. O filtro de março continua valendo em VALUES e no MIN do calendário.' },
        ],
      },
    ],
    'pbi-final-m3': [
      {
        kind: 'choice',
        prompt: 'Numa tabela por Categoria, [Contribuicao %] mostra Café 66,67% e Salgados 46,67%. O gerente reclama: "só essas duas já passam de 100%, a medida está errada". O que responder?',
        context: {
          table: {
            caption: 'Vendas por categoria',
            columns: ['Categoria', 'Vendas LY (2024)', 'Vendas (2025)'],
            rows: [
              ['Café', 1000, 1200],
              ['Doces', 800, 760],
              ['Salgados', 500, 640],
            ],
          },
          code: { language: 'dax', source: 'Crescimento = [Vendas] - [Vendas LY]\n\nContribuicao % =\nDIVIDE (\n    [Crescimento],\n    CALCULATE ( [Crescimento], ALL ( dProduto[Categoria] ) )\n)' },
        },
        options: [
          'Está errada: o denominador deveria ser [Vendas] de 2025 inteiro',
          'A medida está certa: Doces caiu 40 e contribuiu com −13,33%. Café (+200) e Salgados (+140) somam mais que o crescimento líquido (+300) porque compensam essa queda; as três somam 100%',
          'Está errada: ALL deveria ser ALLSELECTED',
          'A contribuição de Café deveria ser 200 / 2.300 = 8,70%',
        ],
        correct: 1,
        explanation: 'O crescimento líquido é 200 − 40 + 140 = 300. Café 200 / 300 = 66,67%, Salgados 46,67% e Doces −13,33%. Quando alguma parte cai, as que sobem passam de 100% do líquido. Vale mostrar isso num gráfico de cascata, para o negativo ficar visível.',
        skills: ['pbi.interpretation', 'pbi.all-removefilters'],
        hints: [
          'Calcule o crescimento de cada categoria, inclusive a que não está na reclamação.',
          'Se uma categoria encolheu, a contribuição dela é negativa e as outras precisam compensar.',
          'Some as três contribuições com sinal e veja se fecham 100%.',
        ],
        commonErrors: [
          { option: 0, message: 'A pergunta é quanto do crescimento veio de cada categoria; o denominador é o crescimento total, como na medida.' },
          { option: 3, message: '200 / 2.300 é o peso do crescimento de Café sobre as vendas da base, não a contribuição para o crescimento.' },
        ],
      },
    ],
    'pbi-final-m4': [
      {
        kind: 'answer',
        format: 'number',
        prompt: 'A gerente do Espinheiro está na função de RLS com a regra [Bairro] = "Espinheiro" em fPedidos. Ela abre a matriz Mês × Bairro com a medida abaixo. Qual valor ela vê em maio × Espinheiro, em %?',
        context: { table: saborExpress, code: { language: 'dax', source: '% Bairro = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( fPedidos[Bairro] ) ) )' } },
        answers: [100],
        explanation: 'A RLS age antes de qualquer medida: para essa usuária, fPedidos só tem as linhas do Espinheiro. ALL remove filtros do visual, mas não devolve linhas escondidas pela segurança. O denominador vira 125 (35 + 90), igual ao numerador: 100%. Para mostrar o peso no total da cidade, seria preciso uma tabela agregada fora do alcance da regra.',
        skills: ['pbi.rls', 'pbi.all-removefilters'],
        hints: [
          'Antes de calcular, pense em quais linhas de fPedidos essa usuária consegue ver.',
          'ALL remove filtros de contexto, mas não remove o filtro de segurança da RLS.',
          'Calcule numerador e denominador usando só os pedidos do Espinheiro em maio.',
        ],
        commonErrors: [
          { answer: 43.1, message: 'Esse é o valor para quem vê todos os bairros (125 / 290). Com a RLS, o ALL não traz de volta os outros bairros.' },
        ],
      },
    ],
    'pbi-final-m5': [
      {
        kind: 'answer',
        format: 'number',
        prompt: 'Em junho, o Sabor Express passou a aceitar pedidos de convidados, que chegam com Cliente nulo. Num cartão filtrado para junho, qual valor [Clientes] = DISTINCTCOUNT ( fPedidos[Cliente] ) mostra?',
        context: {
          table: {
            caption: 'fPedidos de junho de 2025',
            columns: ['Pedido', 'Data', 'Cliente', 'Valor'],
            rows: [
              [10, '2025-06-03', 'Ana', 50],
              [11, '2025-06-07', null, 40],
              [12, '2025-06-12', null, 65],
              [13, '2025-06-20', 'Bruno', 30],
            ],
          },
        },
        answers: [3],
        explanation: 'DISTINCTCOUNT conta o BLANK como um valor distinto: Ana, Bruno e o vazio = 3. Os dois convidados viram um "cliente" fantasma. DISTINCTCOUNTNOBLANK (ou um filtro de Cliente não vazio) devolve 2, e o número de convidados pode virar uma medida à parte.',
        skills: ['pbi.basic-measures', 'pbi.unexpected-totals'],
        hints: [
          'Liste os valores distintos da coluna Cliente em junho, sem esquecer as células vazias.',
          'Para DISTINCTCOUNT, o vazio é um valor como outro qualquer, contado uma vez.',
          'Conte Ana, Bruno e veja se o vazio entra como mais um.',
        ],
        commonErrors: [
          { answer: 2, message: 'DISTINCTCOUNT inclui o BLANK como um valor distinto. Quem ignora vazios é DISTINCTCOUNTNOBLANK.' },
          { answer: 4, message: 'Os dois pedidos sem cliente têm o mesmo valor (vazio) e contam uma vez só.' },
        ],
      },
    ],
  },

  missions: {
    // ---------------------------------------------------------------- pbi-storytelling M6, M7
    'pbi-storytelling': [
      {
        title: 'A Planta da Torre',
        briefing: 'Antes de abrir o painel para a cidade inteira, o arquiteto da torre precisa decidir como os dados sobem até o topo: conexão, atualização, memória e testes. Cada andar tem um limite que não pode ser ignorado.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice',
            difficulty: 'medium',
            prompt: 'A rede precisa decidir o modo de conexão do novo painel. Qual escolha atende às condições abaixo?',
            context: { text: 'Fonte: banco SQL da rede. Depois de compactado, o modelo ocupa 600 MB (cabe no limite da licença). A carga noturna do banco termina às 5h e os dados não mudam durante o dia. A diretoria quer visuais rápidos e usa medidas de inteligência de tempo.' },
            options: [
              'DirectQuery, porque os dados ficam sempre atualizados',
              'Importação com atualização agendada logo depois das 5h',
              'Importar só uma amostra de 10% das linhas para ficar leve',
              'Exportar o banco para Excel todo dia e importar o Excel',
            ],
            correct: 1,
            explanation: 'Os dados mudam uma vez por dia e o modelo cabe na memória: importar dá a melhor velocidade e todo o DAX. Uma atualização após a carga noturna entrega o dado do dia. DirectQuery mandaria cada clique ao banco sem ganho de atualidade, porque nada muda durante o dia.',
            skills: ['pbi.publishing', 'pbi.performance'],
            hints: [
              'Veja com que frequência os dados de origem mudam e se o modelo cabe na memória.',
              'DirectQuery só se paga quando o dado muda o tempo todo ou não cabe no modelo; ele custa velocidade.',
              'Escolha o modo que deixa os visuais rápidos e atualiza uma vez, depois da carga noturna.',
            ],
            commonErrors: [
              { option: 0, message: 'Os dados só mudam às 5h. DirectQuery deixaria cada visual mais lento sem trazer nenhum dado mais novo.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'O modelo importa de um SQL Server instalado num servidor interno da empresa, sem acesso pela internet. No Power BI Desktop a atualização funciona. Publicado, a atualização agendada falha dizendo que a fonte não está acessível. Qual é a solução?',
            options: [
              'Atualizar no Desktop e republicar o arquivo todo dia',
              'Trocar o modelo para DirectQuery, que não precisa de atualização',
              'Instalar um gateway de dados local na rede da empresa, cadastrar a fonte nele e associá-la ao modelo publicado',
              'Colocar a senha do banco na descrição do modelo publicado',
            ],
            correct: 2,
            explanation: 'O serviço roda na nuvem e não enxerga a rede interna. O gateway local é a ponte: fica dentro da rede, acessa o banco e entrega os dados ao serviço com as credenciais cadastradas. DirectQuery para uma fonte interna também precisaria do gateway.',
            skills: ['pbi.publishing'],
            hints: [
              'Compare onde o Desktop roda e onde o serviço do Power BI roda.',
              'O serviço na nuvem precisa de uma ponte para alcançar uma fonte dentro da rede da empresa.',
              'Procure a opção que instala algo dentro da rede interna e o liga ao modelo publicado.',
            ],
            commonErrors: [
              { option: 0, message: 'Republicar todo dia é um trabalho manual que depende de uma pessoa. O gateway resolve o acesso de forma automática.' },
              { option: 1, message: 'DirectQuery também precisa alcançar o banco interno a cada consulta; sem gateway, falharia do mesmo jeito.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'A diretoria pediu atualização "de hora em hora, das 8h às 18h". Qual agendamento você propõe, considerando as condições abaixo?',
            context: { text: 'Licença Pro: até 8 atualizações agendadas por dia por modelo. A atualização leva 10 minutos. O sistema de origem só recebe dados novos quando os caixas fecham, às 12h e às 19h.' },
            options: [
              'Usar as 8 atualizações permitidas, distribuídas entre 8h e 18h',
              'Migrar todo o modelo para DirectQuery para ter dados ao vivo',
              'Contratar capacidade maior para chegar às 11 atualizações pedidas',
              'Agendar 2 atualizações, logo depois dos fechamentos (por exemplo, 12h15 e 19h15), e explicar à diretoria quando o dado muda',
            ],
            correct: 3,
            explanation: 'Atualizar quando a origem não mudou só consome recursos. Os dados mudam duas vezes por dia, então duas atualizações logo após os fechamentos entregam tudo o que existe de novo. O pedido "de hora em hora" vem da vontade de ver o dado fresco; explicar o ritmo da origem resolve isso.',
            skills: ['pbi.publishing', 'pbi.requirements'],
            hints: [
              'Antes de olhar o limite da licença, veja quando a origem recebe dados novos.',
              'Uma atualização só traz informação nova se a origem mudou desde a anterior.',
              'Encaixe as atualizações logo depois dos momentos em que o dado muda.',
            ],
            commonErrors: [
              { option: 0, message: 'Seis das oito atualizações trariam exatamente os mesmos dados. O dado só muda às 12h e às 19h.' },
              { option: 2, message: 'Pagar por mais atualizações não traz dado novo: a origem só muda duas vezes por dia.' },
            ],
          },
          {
            kind: 'answer',
            format: 'number',
            prompt: 'A fato de vendas guarda 5 anos (1.825 dias) e processar cada dia leva 6 segundos. Hoje a atualização completa recarrega tudo. Com a atualização incremental configurada para arquivar 5 anos e atualizar só os últimos 10 dias, quantos segundos leva o processamento das vendas numa atualização comum?',
            answers: [60],
            explanation: 'A atualização incremental divide a fato em partições por período e só reprocessa as recentes: 10 dias × 6 s = 60 s, contra 1.825 × 6 = 10.950 s (cerca de 3 horas) da carga completa. Os dias arquivados ficam como estão.',
            skills: ['pbi.publishing', 'pbi.performance'],
            hints: [
              'Na atualização incremental, quais dias são reprocessados a cada atualização?',
              'Os dias arquivados não são recarregados; só a janela de atualização entra no processamento.',
              'Multiplique o número de dias da janela pelo tempo de cada dia.',
            ],
            commonErrors: [
              { answer: 10950, message: 'Esse é o tempo da carga completa. Na incremental, só os últimos 10 dias são reprocessados.' },
            ],
          },
          {
            kind: 'choice',
            difficulty: 'medium',
            prompt: 'fVendas tem 200 milhões de linhas e o modelo está perto do limite de memória da licença. O analista quer a margem (Valor − Custo) em todos os visuais, somada por qualquer dimensão. Como implementar?',
            options: [
              'Coluna calculada Margem = fVendas[Valor] - fVendas[Custo], porque fica pré-calculada e mais rápida',
              'Coluna personalizada no Power Query com Valor − Custo',
              'Medida Margem = SUM ( fVendas[Valor] ) - SUM ( fVendas[Custo] ), calculada na consulta, sem ocupar memória',
              'Uma tabela nova com a margem de cada venda, ligada à fato',
            ],
            correct: 2,
            explanation: 'A margem somada é igual à soma dos valores menos a soma dos custos, então uma medida resolve sem guardar nada por linha. Coluna calculada, coluna do Power Query e tabela nova armazenam 200 milhões de valores a mais, justamente o que o limite de memória não permite.',
            skills: ['pbi.column-vs-measure', 'pbi.performance'],
            hints: [
              'Veja a restrição principal: memória. Quais opções guardam um valor a mais por linha?',
              'Medidas são calculadas na hora da consulta; colunas (do DAX ou do Power Query) ficam armazenadas.',
              'Repare que a soma das diferenças é igual à diferença das somas.',
            ],
            commonErrors: [
              { option: 0, message: 'A coluna calculada guarda 200 milhões de valores no modelo, que já está no limite. A medida dá o mesmo resultado sem ocupar memória.' },
              { option: 1, message: 'A coluna do Power Query também é armazenada no modelo; só muda onde ela é calculada.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'Antes de liberar o painel com RLS dinâmica (USERPRINCIPALNAME) para 40 gerentes, você precisa provar que cada um vê só a sua região, sem pedir a senha de ninguém. Como testar?',
            options: [
              'Abrir o relatório publicado com a sua conta de Administrador do workspace e conferir os números',
              'Usar "Exibir como" com a função e informando o e-mail de alguns gerentes, conferindo os totais esperados de cada um',
              'Publicar e esperar os gerentes avisarem se algo estiver errado',
              'Criar uma cópia do relatório por região e comparar com o original',
            ],
            correct: 1,
            explanation: '"Exibir como" (no Desktop e no serviço) simula a função e o usuário informado, então USERPRINCIPALNAME devolve o e-mail do gerente escolhido. Você confere os totais sem senha de ninguém. Administradores, Membros e Colaboradores não são filtrados pela RLS, então testar com a sua conta não prova nada.',
            skills: ['pbi.rls', 'pbi.publishing'],
            hints: [
              'Seu teste precisa reproduzir o que um gerente específico veria.',
              'Lembre quem é afetado pela RLS no workspace e qual recurso simula outro usuário.',
              'Procure a opção que simula a função junto com o e-mail de um gerente.',
            ],
            commonErrors: [
              { option: 0, message: 'Administradores do workspace não são filtrados pela RLS: você veria tudo, mesmo com a regra errada.' },
            ],
          },
        ],
      },
      {
        title: 'O Relatório do Conselho',
        briefing: 'A livraria Folha Nova vai apresentar o ano ao conselho da cidade neon. O painel precisa de um KPI honesto, segurança por região, desempenho e um título que diga a verdade. Cumpra todos os requisitos antes que as portas da torre se abram.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer',
            format: 'number',
            difficulty: 'medium',
            prompt: 'Requisito R1: o cartão da rede mostra [vs Meta] = DIVIDE ( [Vendas], [Meta] ) − 1 para 2025. Qual valor ele mostra, em % com 2 casas?',
            context: { text: folhaNovaReq, table: folhaNova },
            answers: [-2.27],
            explanation: 'Vendas 2025 da rede = 420 + 690 + 470 + 330 + 240 = 2.150; meta = 2.200. 2.150 / 2.200 − 1 = −2,27%. A rede cresceu 7,5% sobre 2024, mas ficou abaixo da meta.',
            skills: ['pbi.requirements', 'pbi.divide'],
            hints: [
              'O cartão da rede não tem filtro de loja: use os totais de 2025.',
              'Some as vendas de 2025 e as metas de 2025 de todas as lojas antes de dividir.',
              'Divida o total de vendas pelo total da meta e subtraia 1.',
            ],
            commonErrors: [
              { answer: 7.5, message: 'Esse é o crescimento sobre 2024. O R1 pede a comparação com a meta.' },
              { answer: 97.73, message: 'Esse é o atingimento (vendas / meta). A medida subtrai 1 e mostra a distância até a meta.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'Requisito R2: qual título deve ir no topo da página?',
            context: { text: folhaNovaReq, table: folhaNova },
            options: [
              '"Rede bate recorde: vendas crescem 7,5% em 2025"',
              '"Vendas 2025 por loja e região"',
              '"Rede cresce 7,5%, mas fecha 2,3% abaixo da meta; Belém concentra a maior distância (R$ 80 mil)"',
              '"Joinville é a loja que mais preocupa"',
            ],
            correct: 2,
            explanation: 'O título deve dizer o resultado e onde está o problema. A rede cresceu, mas não bateu a meta, e Belém é a loja mais distante dela (470 contra 550). Falar só do crescimento esconde a meta perdida; Joinville passou da meta.',
            skills: ['pbi.storytelling', 'pbi.interpretation'],
            hints: [
              'Compare os totais da rede com 2024 e com a meta: as duas comparações contam a mesma história?',
              'Um bom título traz a conclusão principal e aponta onde agir. Calcule Vendas − Meta por loja.',
              'Descarte títulos que só descrevem o gráfico ou que escondem uma das comparações.',
            ],
            commonErrors: [
              { option: 0, message: 'O crescimento é verdadeiro, mas o título esconde que a rede ficou abaixo da meta, que é o que o conselho cobra.' },
              { option: 3, message: 'Joinville vendeu 690 com meta de 650: passou da meta. A maior distância é de Belém.' },
            ],
          },
          {
            kind: 'answer',
            format: 'number',
            prompt: 'Requisito R3: a gerente bia@folhanova.com tem duas linhas na tabela de permissões, Norte e Leste. Qual valor ela vê no cartão [Atingimento] = DIVIDE ( [Vendas], [Meta] ) de 2025, em % com 2 casas?',
            context: {
              text: `${folhaNovaReq} Regra em dLoja: [Regiao] IN CALCULATETABLE ( VALUES ( Permissoes[Regiao] ), Permissoes[Email] = USERPRINCIPALNAME () )`,
              table: folhaNova,
            },
            answers: [94.55],
            explanation: 'A regra filtra dLoja para Norte e Leste, e o filtro desce para fVendas e fMetas. Vendas = 470 + 330 + 240 = 1.040; meta = 550 + 300 + 250 = 1.100. 1.040 / 1.100 = 94,55%.',
            skills: ['pbi.rls', 'pbi.divide'],
            hints: [
              'Primeiro descubra quais lojas sobram para essa gerente depois da regra.',
              'A regra está em dLoja, e as duas fatos (vendas e metas) são filtradas por ela.',
              'Some vendas e metas de 2025 das lojas do Norte e do Leste e divida.',
            ],
            commonErrors: [
              { answer: 97.73, message: 'Esse é o atingimento da rede inteira. A RLS deixa só as lojas do Norte e do Leste.' },
              { answer: 94.12, message: 'Você considerou só o Norte. A tabela de permissões dá Norte e Leste à gerente.' },
            ],
          },
          {
            kind: 'answer',
            format: 'text',
            prompt: 'O conselho pergunta: "qual loja ficou abaixo da meta mesmo crescendo mais que a rede (7,5%) sobre 2024?". Responda com o nome da loja.',
            context: { text: folhaNovaReq, table: folhaNova },
            answers: ['Vitória', 'Vitoria'],
            explanation: 'Crescimento sobre 2024: Pelotas 5%, Joinville 15%, Belém −6%, Manaus 10%, Vitória 20%. Acima de 7,5% ficam Joinville, Manaus e Vitória; dessas, só Vitória (240 contra meta de 250) ficou abaixo da meta. A meta dela foi ambiciosa; a loja não está mal.',
            skills: ['pbi.interpretation', 'pbi.prior-period'],
            hints: [
              'São dois filtros ao mesmo tempo: crescimento acima de 7,5% e vendas abaixo da meta.',
              'Calcule o crescimento de cada loja (2025 / 2024 − 1) e compare vendas com meta.',
              'Separe as lojas que cresceram mais que a rede e, entre elas, veja qual não alcançou a meta.',
            ],
            commonErrors: [
              { answer: 'Belém', message: 'Belém ficou abaixo da meta, mas encolheu 6% sobre 2024. A pergunta pede quem cresceu mais que a rede.' },
              { answer: 'Pelotas', message: 'Pelotas ficou abaixo da meta, mas cresceu 5%, menos que a rede (7,5%).' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'Requisito R4: no Performance Analyzer, a medida abaixo leva 6 segundos de consulta DAX em cada visual (fVendas tem 50 milhões de linhas). Qual reescrita resolve mantendo o resultado?',
            context: {
              text: folhaNovaReq,
              code: { language: 'dax', source: 'Vendas Sul =\nCALCULATE (\n    [Vendas],\n    FILTER ( fVendas, RELATED ( dLoja[Regiao] ) = "Sul" )\n)' },
            },
            options: [
              'CALCULATE ( [Vendas], dLoja[Regiao] = "Sul" )',
              'SUMX ( FILTER ( fVendas, RELATED ( dLoja[Regiao] ) = "Sul" ), fVendas[Valor] )',
              'Criar a coluna calculada fVendas[Regiao] = RELATED ( dLoja[Regiao] ) e manter o FILTER sobre fVendas',
              'Trocar o visual por uma tabela, que renderiza mais rápido',
            ],
            correct: 0,
            explanation: 'FILTER sobre fVendas percorre 50 milhões de linhas e chama RELATED em cada uma. O filtro booleano em dLoja[Regiao] filtra uma dimensão de poucas linhas e deixa o relacionamento propagar para a fato. O resultado é o mesmo e a consulta fica muito mais barata. O gargalo está na consulta DAX, não na renderização.',
            skills: ['pbi.performance', 'pbi.filter-function'],
            hints: [
              'Veja qual tabela o FILTER percorre e quantas linhas ela tem.',
              'Filtrar uma coluna da dimensão e deixar o relacionamento propagar costuma ser muito mais leve que iterar a fato.',
              'Procure a opção que filtra direto a coluna de dLoja, sem percorrer fVendas.',
            ],
            commonErrors: [
              { option: 1, message: 'SUMX com o mesmo FILTER continua percorrendo as 50 milhões de linhas da fato. O custo não muda.' },
              { option: 3, message: 'O Performance Analyzer mostra que o tempo está na consulta DAX. Mudar o visual não acelera a medida.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'Revisão final antes da reunião. Qual item do plano de entrega viola os requisitos e precisa ser corrigido?',
            context: { text: folhaNovaReq },
            options: [
              'O KPI de vendas contra a meta fica no topo à esquerda, com a variação e uma linha de tendência',
              'A RLS foi testada com "Exibir como" para os e-mails de três gerentes, e os totais conferiram',
              'Para os gerentes abrirem no celular sem login, o relatório será compartilhado com "Publicar na Web"',
              'O título da página resume o resultado: crescimento, meta perdida e a loja mais distante da meta',
            ],
            correct: 2,
            explanation: '"Publicar na Web" gera um link público, sem login e sem RLS: qualquer pessoa veria todas as regiões, o que quebra o R3. O caminho é publicar num workspace ou app e dar acesso de Visualizador, onde a RLS vale, inclusive no aplicativo móvel.',
            skills: ['pbi.publishing', 'pbi.rls'],
            hints: [
              'Releia o R3 e pense em quem consegue abrir cada forma de compartilhamento.',
              'A RLS depende de saber quem é o usuário. Um link sem login sabe?',
              'Procure o item que torna o relatório acessível a qualquer pessoa.',
            ],
            commonErrors: [
              { option: 1, message: 'Testar com "Exibir como" é exatamente o que garante o R3. O problema está na forma de compartilhar.' },
            ],
          },
        ],
      },
    ],

    // ---------------------------------------------------------------- pbi-final M6, M7
    'pbi-final': [
      {
        title: 'Os Arquivos Rasgados',
        briefing: 'Os arquivos que chegam à Prefeitura vêm rasgados: códigos repetidos, chaves órfãs, devoluções, datas ambíguas e lojas sem meta. Antes de qualquer gráfico, conserte o que os dados escondem.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice',
            prompt: 'Você removeu duplicatas de dCliente[Codigo] no Power Query, mas ao criar o relacionamento 1:* com fVendas o Power BI ainda acusa valores duplicados no lado 1. Entre os códigos há "ab12" e "AB12". Qual é a causa e a correção?',
            options: [
              'O Power Query não removeu nada; é preciso remover duplicatas de novo depois de carregar',
              'Os códigos têm espaços invisíveis; basta aparar (Trim) a coluna',
              'Trocar o relacionamento para muitos-para-muitos e seguir em frente',
              'O Power Query diferencia maiúsculas de minúsculas, mas o modelo não: "ab12" e "AB12" viram o mesmo valor. Padronizar a caixa (por exemplo, Text.Upper) antes de remover duplicatas, nas duas tabelas',
            ],
            correct: 3,
            explanation: 'Remover duplicatas no Power Query compara texto com diferença de caixa, então "ab12" e "AB12" sobrevivem. O motor do modelo compara sem diferença de caixa e enxerga duplicata. Padronizar a caixa nos dois lados resolve sem esconder o problema num relacionamento muitos-para-muitos.',
            skills: ['pbi.keys', 'pbi.pq-clean'],
            hints: [
              'Olhe os dois códigos citados: para quem eles são diferentes e para quem são iguais?',
              'O Power Query e o modelo não comparam textos do mesmo jeito quanto a maiúsculas e minúsculas.',
              'A correção deixa os códigos com a mesma caixa antes de remover duplicatas.',
            ],
            commonErrors: [
              { option: 2, message: 'Muitos-para-muitos esconde a duplicata e pode somar vendas de dois clientes como um só. Corrija a chave.' },
              { option: 1, message: 'Aparar remove espaços, mas "ab12" e "AB12" não têm espaços: a diferença é a caixa.' },
            ],
          },
          {
            kind: 'answer',
            format: 'number',
            prompt: 'Numa tabela de Vendas por dProduto[Categoria], aparece uma linha extra com a categoria vazia. Qual valor ela mostra?',
            context: {
              text: 'dProduto: P1 = Café, P2 = Doces. dProduto → fVendas, 1:*, por CodProduto.',
              table: {
                caption: 'fVendas',
                columns: ['Pedido', 'CodProduto', 'Valor'],
                rows: [
                  [1, 'P1', 100],
                  [2, 'P2', 50],
                  [3, 'P3', 30],
                  [4, 'P1', 20],
                  [5, 'P4', 10],
                ],
              },
            },
            answers: [40],
            explanation: 'P3 e P4 não existem em dProduto. Essas vendas ficam órfãs e o modelo as agrupa na linha em branco da dimensão: 30 + 10 = 40. O total continua 210; o conserto é cadastrar os produtos ou investigar a origem das chaves.',
            skills: ['pbi.keys', 'pbi.unexpected-totals'],
            hints: [
              'Confira, linha a linha, se cada CodProduto da fato existe na dimensão.',
              'Vendas cuja chave não existe na dimensão não somem: o modelo as junta numa linha em branco.',
              'Some os valores das vendas com códigos que não estão em dProduto.',
            ],
            commonErrors: [
              { answer: 0, message: 'As vendas órfãs não são descartadas. Elas aparecem na linha em branco da dimensão.' },
            ],
          },
          {
            kind: 'answer',
            format: 'number',
            prompt: 'O negócio define: Ticket = receita líquida / número de pedidos de VENDA (devoluções não contam como pedido). A medida atual é DIVIDE ( SUM ( fVendas[Valor] ), COUNTROWS ( fVendas ) ). Qual valor o ticket correto deve mostrar?',
            context: {
              table: {
                caption: 'fVendas (devoluções entram com valor negativo)',
                columns: ['Linha', 'Tipo', 'Pedido', 'Valor'],
                rows: [
                  [1, 'Venda', 1, 100],
                  [2, 'Venda', 2, 60],
                  [3, 'Venda', 3, 80],
                  [4, 'Devolução', 2, -60],
                ],
              },
            },
            answers: [60],
            explanation: 'Receita líquida = 100 + 60 + 80 − 60 = 180. Pedidos de venda = 3 (a devolução não é pedido novo). 180 / 3 = 60. A medida atual divide por 4 linhas e mostra 45: a devolução entra duas vezes, no valor e na contagem.',
            skills: ['pbi.basic-measures', 'pbi.requirements'],
            hints: [
              'Separe o que entra no numerador (receita líquida) e o que entra no denominador (pedidos de venda).',
              'A devolução reduz a receita, mas não é um pedido. COUNTROWS da fato inteira conta essa linha.',
              'Some todos os valores, com o negativo, e divida pela quantidade de linhas do tipo Venda.',
            ],
            commonErrors: [
              { answer: 45, message: 'Esse é o valor da medida atual: ela conta a devolução como um pedido. Pela definição, só vendas entram no denominador.' },
              { answer: 80, message: 'Você usou a receita bruta (240). A definição pede receita líquida, com a devolução descontada.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'Um fornecedor envia um CSV com datas como "03/04/2025" no padrão americano (mês/dia). Ao mudar o tipo para Data no Power Query com o idioma do arquivo em português, as vendas de 4 de março aparecem em 3 de abril, e "04/13/2025" vira erro. Qual é a correção?',
            options: [
              'Usar "Alterar tipo > Usando a localidade" com Data e a localidade Inglês (Estados Unidos) nessa coluna',
              'Substituir os erros por nulo e seguir',
              'Deixar a coluna como texto e relacionar com dCalendario mesmo assim',
              'Trocar o idioma de todo o arquivo .pbix para inglês',
            ],
            correct: 0,
            explanation: 'Com localidade pt-BR, "03/04/2025" é lido como dia 3 do mês 4 (3 de abril), quando o fornecedor quis dizer 4 de março, e "04/13/2025" vira erro porque não existe mês 13. Alterar o tipo usando a localidade de origem (en-US) interpreta mês/dia corretamente só nessa coluna. Substituir erros esconde vendas, e trocar o idioma do arquivo afeta todas as outras colunas.',
            skills: ['pbi.pq-types', 'pbi.pq-clean'],
            hints: [
              'Os erros aparecem justamente em datas com o segundo número maior que 12. O que isso revela sobre o padrão?',
              'A conversão de texto para data segue uma localidade. A do arquivo não é a mesma da sua máquina.',
              'Procure a opção que muda o tipo informando a localidade de origem, só para essa coluna.',
            ],
            commonErrors: [
              { option: 1, message: 'Substituir por nulo apaga as datas com dia maior que 12, e as outras continuam trocadas.' },
              { option: 3, message: 'Mudar o idioma do arquivo inteiro pode quebrar outras fontes que estão em pt-BR. Ajuste só a coluna.' },
            ],
          },
          {
            kind: 'answer',
            format: 'number',
            prompt: 'A loja C abriu este ano e ainda não tem linha em fMetas. Qual valor o cartão da rede mostra para [Atingimento] = DIVIDE ( [Vendas], [Meta] ), em %?',
            context: {
              table: {
                caption: 'Vendas e metas por loja',
                columns: ['Loja', 'Vendas', 'Meta'],
                rows: [
                  ['A', 900, 1000],
                  ['B', 1100, 1000],
                  ['C', 300, null],
                ],
              },
            },
            answers: [115],
            explanation: 'No cartão, [Vendas] soma as três lojas (2.300), mas [Meta] só tem A e B (2.000). 2.300 / 2.000 = 115%: as vendas da loja nova inflam o atingimento. Para comparar o que é comparável, use só lojas com meta no numerador (100%) ou cadastre a meta de C.',
            skills: ['pbi.divide', 'pbi.unexpected-totals'],
            hints: [
              'No cartão da rede, cada medida soma tudo o que encontra. Quais lojas entram em [Vendas] e quais em [Meta]?',
              'Uma loja sem meta continua somando vendas no numerador, mas não acrescenta nada ao denominador.',
              'Some as vendas das três lojas e as metas existentes e divida.',
            ],
            commonErrors: [
              { answer: 100, message: 'Esse seria o atingimento só das lojas com meta. O cartão soma também as vendas da loja C no numerador.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'A consulta de vendas combina todos os CSVs de uma pasta. No painel, janeiro mostra R$ 1.000, mas o sistema de origem fechou janeiro em R$ 500; os outros meses batem. Na pasta estão "vendas_jan.csv" e "vendas_jan (1).csv". Qual é a correção mais segura?',
            options: [
              'Remover linhas duplicadas da consulta inteira, comparando todas as colunas',
              'Dividir o valor de janeiro por 2 com uma medida específica',
              'Tirar a cópia da pasta (ou filtrar os nomes de arquivo esperados na consulta) e validar que a contagem de PedidoID distintos é igual ao número de linhas',
              'Apagar janeiro do relatório até o fornecedor reenviar os dados',
            ],
            correct: 2,
            explanation: 'O arquivo de janeiro entrou duas vezes. Remover a cópia (ou filtrar os nomes na etapa da pasta) ataca a causa, e conferir PedidoID distintos contra linhas detecta a repetição se voltar a acontecer. Remover duplicatas por todas as colunas pode apagar vendas reais idênticas; a medida que divide por 2 quebra no mês seguinte.',
            skills: ['pbi.pq-merge-append', 'pbi.pq-clean'],
            hints: [
              'Só janeiro dobrou. Veja os nomes de arquivo na pasta.',
              'Corrija a causa (o arquivo repetido) e acrescente uma checagem que use uma chave do pedido.',
              'Desconfie de soluções que removem linhas iguais sem chave ou que ajustam só o número exibido.',
            ],
            commonErrors: [
              { option: 0, message: 'Sem chave, duas vendas reais iguais (mesmo cliente, data e valor) também seriam apagadas. Corrija o arquivo repetido e valide pela chave do pedido.' },
            ],
          },
        ],
      },
      {
        title: 'O Painel do Prefeito',
        briefing: 'O Prefeito quer, enfim, um painel das bicicletas compartilhadas Pedal Neon, que cruzam a cidade à noite. São cinco requisitos, e nenhum pode falhar: modelo, DAX, tempo, segurança e a história contada no topo. É o último teste antes do gabinete.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer',
            format: 'number',
            difficulty: 'medium',
            prompt: 'R1: qual é a variação da receita de abril de 2025 contra março, em % com 2 casas?',
            context: {
              text: pedalNeonReq,
              table: pedalNeon,
              code: { language: 'dax', source: 'Receita = SUM ( fViagens[Valor] )\nReceita Mes Ant = CALCULATE ( [Receita], DATEADD ( dCalendario[Data], -1, MONTH ) )\nMoM % = DIVIDE ( [Receita] - [Receita Mes Ant], [Receita Mes Ant] )' },
            },
            answers: [15.38],
            explanation: 'Março = 5 + 8 + 8 + 5 = 26; abril = 5 + 8 + 6 + 6 + 5 = 30. (30 − 26) / 26 = 15,38%. A base da variação é o mês anterior.',
            skills: ['pbi.prior-period', 'pbi.divide'],
            hints: [
              'Separe as viagens de março e de abril pela data.',
              'DATEADD com −1 MONTH leva o filtro de abril para março: esse é o denominador.',
              'Some a receita de cada mês e calcule (abril − março) / março.',
            ],
            commonErrors: [
              { answer: 13.33, message: 'Você dividiu pela receita de abril. A base da variação é o mês anterior, março (26).' },
            ],
          },
          {
            kind: 'answer',
            format: 'number',
            prompt: 'R3: numa matriz Mês × Bairro, qual valor [% Bairro no Mes] mostra em abril × Orla, em % com 2 casas?',
            context: {
              text: pedalNeonReq,
              table: pedalNeon,
              code: { language: 'dax', source: '% Bairro no Mes = DIVIDE ( [Receita], CALCULATE ( [Receita], ALL ( dEstacao[Bairro] ) ) )' },
            },
            answers: [26.67],
            explanation: 'ALL(dEstacao[Bairro]) remove o bairro, e o filtro de mês continua: o denominador é a receita de abril, 30. A Orla teve uma viagem de 8 em abril: 8 / 30 = 26,67%.',
            skills: ['pbi.all-removefilters', 'pbi.filter-context'],
            hints: [
              'Quais filtros a célula abril × Orla aplica, e qual deles o ALL remove?',
              'O denominador mantém o mês e ignora o bairro: é a receita de abril inteira.',
              'Some as viagens da Orla em abril e divida pela receita total de abril.',
            ],
            commonErrors: [
              { answer: 14.29, message: 'Você dividiu pela receita de março e abril juntos (56). O filtro de mês continua no denominador.' },
              { answer: 33.33, message: 'Você dividiu pela receita da Orla nos dois meses. O denominador é abril inteiro, todos os bairros.' },
            ],
          },
          {
            kind: 'answer',
            format: 'number',
            prompt: 'R2 e R4 juntos: a gerente da Orla está na função de RLS com a regra [Bairro] = "Orla" em dEstacao. Qual valor ela vê em [Usuarios Ativos] = DISTINCTCOUNT ( fViagens[Usuario] ) em março de 2025?',
            context: { text: pedalNeonReq, table: pedalNeon },
            answers: [2],
            explanation: 'A regra filtra dEstacao e o filtro desce para fViagens: só as viagens da Orla ficam visíveis. Em março são as viagens 2 (U2) e 3 (U1): 2 usuários distintos. A rede toda teve 3 em março (U1, U2, U3).',
            skills: ['pbi.rls', 'pbi.basic-measures'],
            hints: [
              'Primeiro aplique a RLS: quais viagens sobram para essa gerente?',
              'O filtro da regra em dEstacao desce para fViagens pelo relacionamento.',
              'Entre as viagens da Orla em março, conte os usuários diferentes.',
            ],
            commonErrors: [
              { answer: 3, message: 'Esse é o número da cidade inteira em março. Com a RLS, a gerente só enxerga as viagens da Orla.' },
            ],
          },
          {
            kind: 'answer',
            format: 'number',
            prompt: 'O Prefeito quer saber quem puxou a alta da receita de março para abril. Que percentual do crescimento total (abril − março) veio do bairro Parque? Responda em %.',
            context: { text: pedalNeonReq, table: pedalNeon },
            answers: [300],
            explanation: 'Por bairro: Centro 10 → 10 (0), Orla 16 → 8 (−8), Parque 0 → 12 (+12). Crescimento total = +4. Parque explica 12 / 4 = 300% da alta: ele sozinho cobriu a queda da Orla e ainda gerou todo o crescimento.',
            skills: ['pbi.interpretation', 'pbi.prior-period'],
            hints: [
              'Calcule a receita de cada bairro em março e em abril.',
              'A contribuição de um bairro é a variação dele dividida pela variação total da cidade.',
              'Com uma queda na Orla, a contribuição do Parque pode passar de 100%.',
            ],
            commonErrors: [
              { answer: 40, message: 'Você dividiu a receita do Parque em abril pela receita de abril (12 / 30). A pergunta é sobre o crescimento: 12 / 4.' },
              { answer: 100, message: 'O Parque cresceu 12, e a cidade só 4, porque a Orla caiu 8. A contribuição passa de 100%.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'R5: o Prefeito perguntou "por que a receita subiu em abril?". Qual título responde?',
            context: { text: pedalNeonReq, table: pedalNeon },
            options: [
              '"Receita por bairro: março e abril de 2025"',
              '"Orla perde metade da receita em abril"',
              '"Centro mantém a receita estável"',
              '"Receita sobe 15% em abril, puxada pelo Parque (+R$ 12), que compensou a queda da Orla (−R$ 8)"',
            ],
            correct: 3,
            explanation: 'O título precisa responder à pergunta feita: a alta veio do Parque, que também cobriu a queda da Orla. A queda da Orla é verdadeira e merece destaque, mas sozinha não explica por que a receita subiu.',
            skills: ['pbi.storytelling', 'pbi.requirements'],
            hints: [
              'Releia a pergunta do Prefeito: ela pede a causa de uma alta.',
              'Use as variações por bairro do exercício anterior para ver o que explica o total.',
              'Um bom título junta o resultado (alta de 15%) e o que o explica.',
            ],
            commonErrors: [
              { option: 1, message: 'A queda da Orla é real, mas o Prefeito perguntou por que a receita subiu. A resposta é o Parque.' },
            ],
          },
          {
            kind: 'choice',
            prompt: 'Qual plano de entrega cumpre os cinco requisitos (R1 a R5)?',
            context: { text: pedalNeonReq },
            options: [
              'Cartão de receita com MoM %; Usuarios Ativos = COUNT ( fViagens[Usuario] ); matriz Mês × Bairro com ALL ( dEstacao[Bairro] ); RLS em dEstacao testada com "Exibir como"; título com a conclusão',
              'Cartão de receita com MoM %; Usuarios Ativos = DISTINCTCOUNT ( fViagens[Usuario] ); matriz Mês × Bairro com ALL ( dEstacao[Bairro] ); RLS em dEstacao testada com "Exibir como"; título com a conclusão',
              'Cartão de receita com MoM %; Usuarios Ativos = DISTINCTCOUNT ( fViagens[Usuario] ); matriz Mês × Bairro com ALL ( dCalendario ); RLS em dEstacao testada com "Exibir como"; título com a conclusão',
              'Cartão de receita com MoM %; Usuarios Ativos = DISTINCTCOUNT ( fViagens[Usuario] ); matriz Mês × Bairro com ALL ( dEstacao[Bairro] ); uma página por bairro, ocultando as dos outros gerentes; título com a conclusão',
            ],
            correct: 1,
            explanation: 'COUNT conta viagens, não usuários (quebra o R2). ALL(dCalendario) remove o mês e dá o peso do bairro em todo o período (quebra o R3). Ocultar páginas não é segurança: os dados continuam acessíveis (quebra o R4). Só o segundo plano atende a tudo.',
            skills: ['pbi.requirements', 'pbi.rls', 'pbi.basic-measures'],
            hints: [
              'Os planos diferem em um único ponto cada. Compare-os item a item.',
              'Teste cada diferença contra o requisito correspondente: usuários distintos, peso dentro do mês, segurança real.',
              'Descarte o plano que conta viagens, o que remove o filtro de mês e o que confunde ocultar com proteger.',
            ],
            commonErrors: [
              { option: 0, message: 'COUNT conta viagens: U1 com três viagens vale 3. O R2 pede usuários distintos.' },
              { option: 3, message: 'Ocultar páginas não impede o acesso aos dados. O R4 exige RLS.' },
            ],
          },
        ],
      },
    ],
  },
}

export default extra
