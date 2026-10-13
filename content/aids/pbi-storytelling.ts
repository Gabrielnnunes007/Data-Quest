import type { AidMap } from '../types.ts'

export default {
  'pbi-storytelling-m1-e1': {
    skills: ['pbi.storytelling'],
    hints: [
      'Pense em onde o olhar de quem abre a página pousa primeiro e no que ele precisa ver nesse instante.',
      'A leitura ocidental segue um padrão em Z ou em F, começando pelo canto superior esquerdo. A hierarquia visual deve acompanhar isso.',
      'Organize a página do geral para o detalhe: primeiro "como estamos", depois tendências e, por fim, os detalhes.',
    ],
    commonErrors: [
      { option: 0, message: 'No rodapé, os KPIs são os últimos a ser vistos. O executivo deve achar o número principal no primeiro olhar, no topo.' },
    ],
  },
  'pbi-storytelling-m1-e2': {
    skills: ['pbi.storytelling', 'pbi.requirements'],
    hints: [
      'Um número sozinho responde "quanto". O executivo também precisa saber se isso é bom ou ruim.',
      'Um bom cartão de KPI traz o valor com uma referência (meta ou período anterior) e, se possível, a tendência.',
      'Procure o cartão que combina valor legível, comparação com a meta e um sinal da evolução recente.',
    ],
    commonErrors: [
      { option: 0, message: 'O número grande é legível, mas sem referência ninguém sabe se R$ 1.240.000 é bom ou ruim. Falta a comparação com a meta ou com o passado.' },
    ],
  },
  'pbi-storytelling-m1-e3': {
    skills: ['pbi.storytelling', 'pbi.formatting'],
    hints: [
      'A mensagem é sobre uma região só. Hoje, as 6 cores fortes competem pela atenção.',
      'Cor é um recurso escasso: use cor de destaque só no que importa e tons neutros no contexto.',
      'Pense em manter as outras regiões como pano de fundo neutro e dar destaque e rótulo direto só à região da mensagem.',
    ],
    commonErrors: [
      { option: 1, message: 'Uma legenda maior continua obrigando o leitor a decodificar 6 cores. Destacar só a região da mensagem leva o olhar direto a ela.' },
    ],
  },
  'pbi-storytelling-m1-e4': {
    skills: ['pbi.requirements', 'pbi.divide'],
    hints: [
      'A fórmula já está no enunciado: Faturamento / Meta - 1.',
      'Divida o faturamento pela meta; o resultado abaixo de 1 indica que a meta não foi atingida. O "- 1" transforma isso em variação.',
      'Calcule 1.175.000 / 1.250.000, subtraia 1 e converta para porcentagem, mantendo o sinal.',
    ],
    commonErrors: [
      { answer: 94, message: 'Esse é o atingimento (Faturamento / Meta). O cartão pede a variação vs meta, que subtrai 1 do atingimento.' },
      { answer: 6, message: 'Confira o sinal: o faturamento ficou abaixo da meta, então a variação vs meta é negativa.' },
    ],
  },
  'pbi-storytelling-m1-e5': {
    skills: ['pbi.storytelling'],
    hints: [
      'O conselho precisa entender o que aconteceu, por que e o que fazer. Em que ordem essas perguntas devem aparecer?',
      'Uma boa narrativa vai do "o quê" (KPI) para o "onde" e o "por quê" (drivers) e termina no "e agora" (ação).',
      'Procure a estrutura que começa pela queda e pela meta, desce para onde ela se concentra e deixa o detalhe acessível sem competir com a mensagem.',
    ],
    commonErrors: [
      { option: 3, message: 'Uma tabela com todas as vendas transfere o trabalho de análise para o conselho. O painel deve conduzir do KPI à causa e à ação.' },
    ],
  },
  'pbi-storytelling-m2-e1': {
    skills: ['pbi.performance', 'pbi.cardinality'],
    hints: [
      'Pense em como o modelo de importação guarda os dados: por linha ou por coluna?',
      'O VertiPaq comprime cada coluna separadamente, e colunas com muitos valores distintos comprimem mal.',
      'Procure a ação que diminui a quantidade de colunas e o número de valores distintos das que sobram.',
    ],
    commonErrors: [
      { option: 2, message: 'Colunas calculadas são gravadas no modelo e ocupam memória; medidas não. Trocar medidas por colunas aumenta o modelo.' },
    ],
  },
  'pbi-storytelling-m2-e2': {
    skills: ['pbi.performance', 'pbi.cardinality'],
    hints: [
      'Depois da separação, cada coluna nova tem seu próprio limite de valores distintos.',
      'A coluna Data tem no máximo um valor por dia do ano. A coluna Hora tem no máximo um valor por segundo de um dia.',
      'Conte os dias de 2025 e os segundos de um dia (horas x minutos x segundos) e some os dois números.',
    ],
    commonErrors: [
      { answer: 86400, message: 'Esse é só o máximo da coluna Hora. A pergunta pede a soma das duas colunas: some também os valores distintos de Data.' },
    ],
  },
  'pbi-storytelling-m2-e3': {
    skills: ['pbi.performance'],
    hints: [
      'Compare os três tempos: qual deles concentra quase todo o tempo do visual?',
      'O Performance Analyzer separa o tempo da consulta DAX (motor e medidas) do tempo de exibição do visual (renderização).',
      'Se a maior parte está na consulta DAX, o que precisa ser otimizado é a medida ou o modelo, não o tipo de gráfico.',
    ],
    commonErrors: [
      { option: 2, message: 'A exibição do visual levou só 150 ms. Quase todo o tempo está na consulta DAX, então trocar o gráfico não resolve.' },
    ],
  },
  'pbi-storytelling-m2-e4': {
    skills: ['pbi.performance', 'pbi.cardinality'],
    hints: [
      'Truncar descarta os centavos. Quais valores inteiros podem sobrar entre R$ 0,00 e R$ 999,99?',
      'Após o truncamento, cada valor vira o inteiro abaixo dele: 999,99 vira 999 e 0,50 vira 0.',
      'Conte quantos inteiros existem de 0 até 999, lembrando de incluir os dois extremos.',
    ],
    commonErrors: [
      { answer: 999, message: 'Faltou contar o zero: de 0 a 999, incluindo os dois extremos, há um valor a mais do que 999.' },
    ],
  },
  'pbi-storytelling-m2-e5': {
    skills: ['pbi.performance', 'pbi.calendar'],
    hints: [
      'Já existe uma dCalendario marcada. O que a opção "Data/hora automática" cria por trás de cada coluna de data?',
      'Com "Data/hora automática" ligada, o Power BI cria uma tabela de datas oculta para cada coluna de data do modelo, e todas ocupam memória.',
      'Pense em desligar o que gera tabelas ocultas e centralizar a análise de tempo na tabela de datas que já existe.',
    ],
    commonErrors: [
      { option: 0, message: 'As tabelas automáticas ficam ocultas, mas são tabelas de verdade e ocupam memória, uma para cada coluna de data.' },
    ],
  },
  'pbi-storytelling-m3-e1': {
    skills: ['pbi.rls', 'pbi.filter-direction'],
    hints: [
      'A regra filtra dLoja, mas o cartão soma Valor de fVendas. Como o filtro chega à fato?',
      'O filtro da RLS em dLoja se propaga pelo relacionamento 1:* para fVendas, como qualquer filtro de dimensão.',
      'Descubra quais lojas são do Sul no texto e some o Valor de todas as linhas de fVendas dessas lojas.',
    ],
    commonErrors: [
      { answer: 300, message: 'Você somou só a loja L1. Pelo texto, há mais de uma loja no Sul, e todas as linhas delas entram.' },
    ],
  },
  'pbi-storytelling-m3-e2': {
    skills: ['pbi.rls'],
    hints: [
      'São 40 gerentes e as regiões mudam todo trimestre. O que precisaria ser editado a cada mudança?',
      'A RLS dinâmica guarda quem vê o quê numa tabela de dados e usa a identidade do usuário logado na regra.',
      'Pense numa tabela de permissões (e-mail, região) e numa função DAX que devolve o e-mail de quem está acessando.',
    ],
    commonErrors: [
      { option: 0, message: 'Uma função por gerente com região fixa exige editar e republicar a cada mudança. Com 40 pessoas e trocas trimestrais, isso não se sustenta.' },
    ],
  },
  'pbi-storytelling-m3-e3': {
    skills: ['pbi.rls'],
    hints: [
      'O usuário está em duas funções ao mesmo tempo. As funções se somam ou se cruzam?',
      'No Power BI, funções de RLS são combinadas por união: o usuário vê o que qualquer uma das funções permite.',
      'Ache as lojas do Sul e do Leste no texto e some o Valor de todas as linhas dessas lojas.',
    ],
    commonErrors: [
      { answer: 0, message: 'As funções de RLS não se cruzam (interseção), elas se somam (união). O usuário vê Sul e também Leste.' },
    ],
  },
  'pbi-storytelling-m3-e4': {
    skills: ['pbi.rls', 'pbi.publishing'],
    hints: [
      'A pista está na função do gerente no workspace, não na regra DAX.',
      'A RLS se aplica a quem consome o conteúdo; papéis de workspace com permissão de edição não são filtrados.',
      'Pense em quais papéis do workspace podem editar o conjunto de dados e em qual deles a RLS realmente é aplicada.',
    ],
    commonErrors: [
      { option: 0, message: 'Uma regra com erro de sintaxe nem seria salva. O gerente vê tudo por causa do papel Membro no workspace, que não é filtrado pela RLS.' },
    ],
  },
  'pbi-storytelling-m3-e5': {
    skills: ['pbi.rls', 'pbi.filter-context'],
    hints: [
      'Comece pela tabela de permissões: quantas linhas bia@empresa.com tem, e com quais regiões?',
      'CALCULATETABLE(VALUES(Permissoes[Regiao]), ...) devolve todas as regiões do usuário logado, e o IN aceita qualquer uma delas.',
      'Liste as regiões de bia, ache as lojas dessas regiões e some o Valor de todas as linhas delas em fVendas.',
    ],
    commonErrors: [
      { answer: 350, message: 'Você considerou só a primeira linha de bia na tabela de permissões. VALUES devolve todas as regiões dela, e o IN aceita qualquer uma.' },
    ],
  },
  'pbi-storytelling-m4-e1': {
    skills: ['pbi.divide', 'pbi.requirements'],
    hints: [
      'O cartão da rede não tem filtro de unidade: ele vê as quatro unidades juntas.',
      'A medida é uma razão de somas: soma todas as faltas, soma todos os agendamentos e só então divide.',
      'Some a coluna Faltas, some a coluna Agendamentos e divida. Não tire a média das taxas das unidades.',
    ],
    commonErrors: [
      { answer: 8.5, message: 'Essa é a média simples das taxas das unidades, que dá o mesmo peso a todas. A medida divide a soma das faltas pela soma dos agendamentos.' },
    ],
  },
  'pbi-storytelling-m4-e2': {
    skills: ['pbi.storytelling', 'pbi.interpretation'],
    hints: [
      'O gráfico é de TAXA de faltas. Calcule a taxa de cada unidade antes de julgar os títulos.',
      'Um bom título de gráfico é uma conclusão: diz qual é o achado e dá uma referência para comparação.',
      'Divida Faltas por Agendamentos em cada unidade e veja qual título descreve corretamente o que os números mostram.',
    ],
    commonErrors: [
      { option: 3, message: 'Muitos agendamentos não é um problema, é volume. O gráfico é de taxa de faltas, e a taxa do Centro está perto da média da rede.' },
    ],
  },
  'pbi-storytelling-m4-e3': {
    skills: ['pbi.rls', 'pbi.divide'],
    hints: [
      'A RLS deixa a gerente ver só as unidades da tabela de permissões dela. O cartão é recalculado para esse recorte.',
      'A medida é uma razão de somas: ela soma faltas e agendamentos das unidades visíveis e divide no final.',
      'Some Faltas e Agendamentos só das duas unidades de bia e divida um pelo outro. Não tire a média das duas taxas.',
    ],
    commonErrors: [
      { answer: 9.5, message: 'Essa é a média das taxas das duas unidades. A medida soma faltas e agendamentos das unidades visíveis antes de dividir.' },
    ],
  },
  'pbi-storytelling-m4-e4': {
    skills: ['pbi.visual-choice', 'pbi.storytelling'],
    hints: [
      'A pergunta é "funcionou depois de julho?": ela compara um antes com um depois.',
      'Para avaliar uma intervenção, o visual precisa mostrar a métrica ao longo do tempo, marcar o momento do evento e ter um grupo de referência.',
      'Pense numa linha mensal da taxa do Norte com uma marcação no início da campanha e as outras unidades para comparar.',
    ],
    commonErrors: [
      { option: 3, message: 'A taxa anual num cartão mistura os meses antes e depois da campanha, e não mostra se houve mudança a partir de julho.' },
    ],
  },
  'pbi-storytelling-m4-e5': {
    skills: ['pbi.requirements', 'pbi.interpretation'],
    hints: [
      'A meta é uma taxa, mas a pergunta pede uma quantidade de faltas a reduzir.',
      'Com os agendamentos fixos, calcule quantas faltas correspondem a 8% deles e compare com as faltas atuais.',
      'Multiplique os agendamentos do Norte por 8% e subtraia o resultado das faltas atuais do Norte.',
    ],
    commonErrors: [
      { answer: 64, message: 'Esse é o número de faltas permitido na meta. A pergunta é quantas faltas a MENOS o Norte precisa ter em relação ao número atual.' },
    ],
  },
  'pbi-storytelling-m5-e1': {
    skills: ['pbi.interpretation', 'pbi.storytelling'],
    hints: [
      'O cartão diz "+2%", mas 22 menos 20 é uma diferença de pontos percentuais. A pergunta pede outra coisa.',
      'Crescimento relativo divide a diferença pelo valor de partida.',
      'Divida a diferença em p.p. pela margem de 2024 (o ponto de partida) e expresse o resultado em porcentagem.',
    ],
    commonErrors: [
      { answer: 2, message: 'A diferença de 2 é em pontos percentuais (p.p.). O crescimento relativo divide essa diferença pela margem de 2024.' },
    ],
  },
  'pbi-storytelling-m5-e2': {
    skills: ['pbi.interpretation', 'pbi.divide'],
    hints: [
      'Use só as linhas de 2025, mas some os dois canais.',
      'A conversão geral é uma razão de somas: total de compras dividido pelo total de visitas, não a média das conversões dos canais.',
      'Some as compras de App e Site em 2025, some as visitas dos dois e divida. Compare depois com 2024 para ver a armadilha.',
    ],
    commonErrors: [
      { answer: 21, message: 'Essa é a média das conversões dos canais. A conversão geral divide o total de compras pelo total de visitas, e as visitas migraram para o Site.' },
      { answer: 24.29, message: 'Essa é a conversão geral de 2024. A pergunta pede a de 2025, com as linhas de 2025 da tabela.' },
    ],
  },
  'pbi-storytelling-m5-e3': {
    skills: ['pbi.performance'],
    hints: [
      'Ocultar e remover são ações diferentes. Qual delas mexe nos dados que o modelo carrega?',
      'Ocultar uma coluna só a esconde da lista de campos; ela continua importada e comprimida na memória.',
      'Pense em onde as colunas entram no modelo e em qual ferramenta é possível tirá-las antes do carregamento.',
    ],
    commonErrors: [
      { option: 3, message: 'O Power BI não recria colunas. Elas continuam no modelo porque ocultar só esconde da lista de campos; é preciso removê-las no Power Query.' },
    ],
  },
  'pbi-storytelling-m5-e4': {
    skills: ['pbi.storytelling', 'pbi.interpretation'],
    hints: [
      'Repare na base: de 10 para 40 vendas. Quanto isso representa perto das unidades grandes?',
      'Percentuais sobre bases pequenas parecem enormes. O leitor precisa ver também o valor absoluto da variação.',
      'Pense em mostrar quantas vendas a mais a Oeste fez, junto do percentual, e em deixar claro que ela é uma unidade nova e pequena.',
    ],
    commonErrors: [
      { option: 0, message: '+300% sobre uma base de 10 vendas são só 30 vendas a mais. Sem a base, o título exagera o peso da Oeste para o conselho.' },
    ],
  },
  'pbi-storytelling-m5-e5': {
    skills: ['pbi.rls', 'pbi.filter-direction'],
    hints: [
      'A regra está em dLoja. O cartão conta linhas de dCliente, outra dimensão. O filtro chega até ela?',
      'Com direção única, o filtro vai da dimensão para a fato (dLoja para fVendas), mas não sobe da fato para outra dimensão (fVendas para dCliente).',
      'Pense em quantas linhas dCliente tem sem nenhum filtro, já que a RLS de dLoja não a alcança.',
    ],
    commonErrors: [
      { answer: 2, message: 'Esses são os clientes que compraram no Sul. Com direção única, o filtro de dLoja não sobe de fVendas para dCliente, então COUNTROWS(dCliente) não é filtrado.' },
    ],
  },
} satisfies AidMap
