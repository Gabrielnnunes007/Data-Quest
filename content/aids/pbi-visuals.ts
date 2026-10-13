import type { AidMap } from '../types.ts'

export default {
  'pbi-visuals-m1-e1': {
    skills: ['pbi.visual-choice'],
    hints: [
      'A pergunta tem duas palavras-chave: evolução mês a mês e sazonalidade. As duas falam de tempo.',
      'Para séries temporais longas, o visual precisa mostrar direção, picos e repetições ao longo de um eixo contínuo.',
      'Imagine os 24 pontos lado a lado num eixo de meses: qual visual liga esses pontos e deixa a tendência à vista?',
    ],
    commonErrors: [
      { option: 3, message: 'Uma tabela com 24 colunas mostra os números, mas obriga a ler célula por célula. Tendência e sazonalidade aparecem melhor num visual com eixo de tempo.' },
    ],
  },
  'pbi-visuals-m1-e2': {
    skills: ['pbi.visual-choice'],
    hints: [
      'O pedido é comparar 12 categorias e achar as maiores: é um ranking, não uma evolução no tempo.',
      'Comprimentos alinhados na mesma base são a forma mais precisa de comparar valores; ângulos e áreas são difíceis de ler.',
      'Pense num visual em que cada categoria vira uma barra e a ordenação coloca as 3 maiores no topo.',
    ],
    commonErrors: [
      { option: 0, message: 'Com 12 fatias, ângulos parecidos ficam impossíveis de comparar e o ranking não salta aos olhos. Comprimentos alinhados resolvem isso.' },
    ],
  },
  'pbi-visuals-m1-e3': {
    skills: ['pbi.visual-choice'],
    hints: [
      'O diretor quer ver o caminho de um total (2024) até outro (2025), passando pela contribuição de cada região.',
      'Existe um visual próprio para "ponte" entre dois valores: ele mostra cada variação positiva ou negativa como um degrau.',
      'O visual começa em R$ 2 mi, sobe ou desce um degrau por região e termina em R$ 2,4 mi. Qual das opções faz isso?',
    ],
    commonErrors: [
      { option: 2, message: 'A linha com os dois anos mostra o início e o fim, mas não quanto cada região somou ou subtraiu. Para decompor a variação, use a cascata.' },
    ],
  },
  'pbi-visuals-m1-e4': {
    skills: ['pbi.visual-choice', 'pbi.formatting'],
    hints: [
      'São duas dimensões cruzadas (lojas e meses), num total de 96 combinações.',
      'Uma grade com uma dimensão nas linhas e outra nas colunas mantém cada valor legível; a cor pode destacar os mais fracos.',
      'Pense numa matriz com Loja nas linhas e Mês nas colunas e em qual tipo de formatação condicional faz os valores baixos aparecerem de longe.',
    ],
    commonErrors: [
      { option: 1, message: 'Oito séries sobrepostas e sem rótulos viram um emaranhado: fica difícil achar a combinação loja-mês mais fraca.' },
    ],
  },
  'pbi-visuals-m1-e5': {
    skills: ['pbi.visual-choice'],
    hints: [
      'A pergunta é sobre PARTICIPAÇÃO dos canais, e o total do mês oscila muito. Isso muda a escolha.',
      'Quando o que importa é a composição ao longo do tempo, o visual deve normalizar cada período para que o total vire 100%.',
      'Compare colunas empilhadas com valores absolutos e colunas empilhadas em 100%: em qual delas a oscilação do total não atrapalha?',
    ],
    commonErrors: [
      { option: 3, message: 'Nas colunas empilhadas absolutas, a altura total oscila e mistura volume com participação. Normalize cada mês para comparar a fatia de cada canal.' },
    ],
  },
  'pbi-visuals-m2-e1': {
    skills: ['pbi.interactions'],
    hints: [
      'O problema é repetir a mesma seleção de ano em várias páginas.',
      'O Power BI tem um recurso que liga segmentadores de páginas diferentes para que compartilhem a mesma seleção.',
      'Esse recurso fica no menu Exibir e permite escolher em quais páginas o segmentador aparece e sincroniza.',
    ],
    commonErrors: [
      { option: 0, message: 'Editar Interações controla como os visuais da MESMA página se afetam. Para levar a seleção a outras páginas, é outro recurso.' },
    ],
  },
  'pbi-visuals-m2-e2': {
    skills: ['pbi.interactions', 'pbi.filter-context'],
    hints: [
      'Há duas fontes de filtro possíveis para o cartão: o segmentador de Ano e o clique na barra Norte.',
      'Com a interação "Nenhum", o clique no gráfico não filtra o cartão. O segmentador, porém, continua valendo.',
      'Some o Valor de todas as linhas de 2025, de todas as regiões.',
    ],
    commonErrors: [
      { answer: 500, message: 'Você aplicou o clique na barra Norte. Com a interação "Nenhum", o gráfico não filtra o cartão; só o segmentador de Ano vale.' },
    ],
  },
  'pbi-visuals-m2-e3': {
    skills: ['pbi.interactions'],
    hints: [
      'Pense no que acontece com a coluna afetada depois do clique: ela continua do mesmo tamanho ou muda?',
      'Um dos modos mostra a parte selecionada dentro do todo; o outro redesenha o visual só com os dados selecionados.',
      'Imagine uma coluna de 100 em que 30 são da seleção: em um modo você vê 30 destacado sobre 100 apagado; no outro, só 30.',
    ],
    commonErrors: [
      { option: 1, message: 'Há diferença visual: um modo mantém o total da coluna apagado ao fundo e destaca a parte, o outro mostra só a parte selecionada.' },
    ],
  },
  'pbi-visuals-m2-e4': {
    skills: ['pbi.interactions', 'pbi.filter-context'],
    hints: [
      'Há filtros em três níveis: relatório, página e visual. Nenhum deles substitui o outro.',
      'Os filtros de relatório, página e visual se combinam com E: uma linha só entra se passar por todos.',
      'Marque as linhas com Ano = 2025, Canal = "Loja" e Regiao = "Sul" ao mesmo tempo e some o Valor delas.',
    ],
    commonErrors: [
      { answer: 470, message: 'Você ignorou o filtro de página Canal = "Loja". Os três níveis de filtro se acumulam.' },
    ],
  },
  'pbi-visuals-m2-e5': {
    skills: ['pbi.interactions', 'pbi.filter-context'],
    hints: [
      'Repare no Ctrl: ele muda o efeito do segundo clique em relação ao primeiro.',
      'Ctrl + clique adiciona itens à seleção em vez de substituí-los. O segmentador de Ano continua filtrando ao mesmo tempo.',
      'Some as linhas de 2025 cuja Regiao é uma das duas barras clicadas.',
    ],
    commonErrors: [
      { answer: 200, message: 'Sem o Ctrl, o segundo clique substituiria o primeiro. Com Ctrl, as duas barras ficam selecionadas e o filtro vale para as duas regiões.' },
    ],
  },
  'pbi-visuals-m3-e1': {
    skills: ['pbi.formatting'],
    hints: [
      'A regra não olha as Vendas sozinhas: ela olha a razão entre Vendas e Meta de cada loja.',
      'Calcule o atingimento (Vendas / Meta) loja por loja e compare com o limite de 90%. A regra é "menor que", estrita.',
      'Faça a divisão para A até F, anote o percentual e conte quantas lojas ficam abaixo de 90%.',
    ],
  },
  'pbi-visuals-m3-e2': {
    skills: ['pbi.formatting'],
    hints: [
      'Pense em quem usa leitor de tela, quem navega só pelo teclado e quem tem daltonismo ou baixa visão.',
      'Acessibilidade combina várias práticas: texto alternativo, ordem de tabulação, contraste e sinais que não dependem só da cor.',
      'Elimine as opções que dificultam a leitura para alguém (cor como único sinal, fonte minúscula, falta de títulos).',
    ],
    commonErrors: [
      { option: 0, message: 'Vermelho e verde são justamente as cores que pessoas com daltonismo mais confundem. A informação não pode depender só da cor.' },
    ],
  },
  'pbi-visuals-m3-e3': {
    skills: ['pbi.formatting'],
    hints: [
      'Calcule o Crescimento de cada loja antes de pensar nas cores.',
      'Crescimento = Vendas / Vendas LY - 1. Atenção às fronteiras: amarelo inclui o 0% e exclui o 10%.',
      'Faça a conta para A até F e preste atenção nas lojas que ficam exatamente em 0% ou em 10%.',
    ],
    commonErrors: [
      { answer: 4, message: 'Uma loja com crescimento de exatamente 10% fica verde, porque a regra do verde é maior ou igual a 10%.' },
      { answer: 2, message: 'Uma loja com crescimento de exatamente 0% fica amarela: a faixa amarela começa em 0%, inclusive.' },
    ],
  },
  'pbi-visuals-m3-e4': {
    skills: ['pbi.formatting', 'pbi.basic-measures'],
    hints: [
      'A lógica é complexa e envolve vários fatores. Onde dá para escrever lógica complexa no Power BI?',
      'A formatação condicional pode ler a cor de um campo: uma medida DAX pode devolver um código hexadecimal de cor.',
      'Pense numa medida que retorna textos como "#D64545" conforme as regras, usada no estilo de formatação adequado.',
    ],
    commonErrors: [
      { option: 1, message: 'Uma regra manual por loja não escala e quebra quando metas ou lojas mudam. Centralize a lógica numa medida que devolve a cor.' },
    ],
  },
  'pbi-visuals-m3-e5': {
    skills: ['pbi.formatting', 'pbi.interpretation'],
    hints: [
      'O gradiente vai do menor ao maior valor. O que um outlier enorme faz com essa faixa?',
      'Quando um valor extremo comprime o resto, ou você muda a métrica para algo comparável, ou controla os limites da escala.',
      'Pense numa métrica relativa (como percentual da meta) ou em fixar mínimo e máximo, sem esconder nenhum dado.',
    ],
    commonErrors: [
      { option: 2, message: 'Mais cores não resolvem: o outlier continua esticando a escala. E arco-íris dificulta a leitura de ordem e a acessibilidade.' },
    ],
  },
  'pbi-visuals-m4-e1': {
    skills: ['pbi.visual-choice'],
    hints: [
      'São 7 lojas e duas medidas (Vendas e Meta), e a pergunta é quem ficou abaixo.',
      'Comparar valor realizado com valor esperado fica fácil quando os dois estão na mesma base, lado a lado ou com a meta como marcador.',
      'Imagine uma barra por loja com a meta ao lado e as lojas ordenadas pelo atingimento.',
    ],
    commonErrors: [
      { option: 1, message: 'Sete medidores ocupam muito espaço e cada um tem sua escala, o que dificulta comparar lojas entre si.' },
    ],
  },
  'pbi-visuals-m4-e2': {
    skills: ['pbi.interactions', 'pbi.unexpected-totals'],
    hints: [
      'O filtro Superior N fica no nível do visual. Ele afeta só as linhas mostradas ou também o total?',
      'O filtro de nível de visual vale para o visual inteiro, inclusive para a linha TOTAL: o total soma só as lojas que sobraram.',
      'Ordene as lojas por Vendas, pegue as 3 maiores e some só elas.',
    ],
    commonErrors: [
      { answer: 3130, message: 'Você somou todas as lojas. O Superior N filtra o visual inteiro, e o total considera só as 3 lojas que ficaram.' },
    ],
  },
  'pbi-visuals-m4-e3': {
    skills: ['pbi.interactions', 'pbi.filter-context'],
    hints: [
      'O drill through leva filtros da página de origem para a página de detalhe. Quais filtros?',
      'O campo de drill through (Loja) sempre é levado. Com "Manter todos os filtros" ativado, os demais filtros da origem, como o segmentador, também vão.',
      'Aplique ao mesmo tempo Loja = D e o ano do segmentador da página principal.',
    ],
    commonErrors: [
      { answer: 760, message: 'Você somou os dois anos. Com "Manter todos os filtros", o segmentador de Ano da página de origem também chega à página de detalhe.' },
    ],
  },
  'pbi-visuals-m4-e4': {
    skills: ['pbi.visual-choice'],
    hints: [
      'A diretora quer comparar formatos de curvas sem que as linhas se misturem.',
      'Existe um recurso que repete o mesmo gráfico para cada categoria, em painéis separados com a mesma escala.',
      'Pense num gráfico de linhas desenhado quatro vezes, uma por região, com eixos alinhados.',
    ],
    commonErrors: [
      { option: 0, message: 'Eixos secundários dão escalas diferentes a cada série e continuam sobrepondo as linhas. Isso piora a comparação.' },
    ],
  },
  'pbi-visuals-m4-e5': {
    skills: ['pbi.interactions', 'pbi.filter-context'],
    hints: [
      'Agora há um segmentador de Regiao na página. Ele age antes ou depois do Superior N?',
      'O Superior N é avaliado sobre o que sobra depois dos outros filtros: ele escolhe as N maiores entre as lojas visíveis.',
      'Fique só com as lojas do Sul, ordene por Vendas, pegue as 3 maiores e some.',
    ],
    commonErrors: [
      { answer: 0, message: 'O Superior N não escolhe as 3 maiores da empresa para depois aplicar o Sul. Ele escolhe as 3 maiores entre as lojas que o segmentador deixou.' },
      { answer: 1910, message: 'Você ignorou o segmentador de Regiao. O Superior N é calculado depois dele, só entre as lojas do Sul.' },
    ],
  },
  'pbi-visuals-m5-e1': {
    skills: ['pbi.formatting', 'pbi.interpretation'],
    hints: [
      'O olho compara a altura desenhada das colunas, não os números dos rótulos.',
      'Com o eixo começando em 940, a parte visível de cada coluna é o valor menos 940.',
      'Calcule a altura visível de A e de B e divida uma pela outra.',
    ],
    commonErrors: [
      { answer: 1.04, message: 'Essa é a razão real entre os valores. A pergunta é quanto B PARECE maior, ou seja, a razão entre as alturas acima de 940.' },
    ],
  },
  'pbi-visuals-m5-e2': {
    skills: ['pbi.unexpected-totals', 'pbi.basic-measures'],
    hints: [
      'Ano é uma coluna numérica. O que o Power BI faz por padrão com colunas numéricas arrastadas para um visual?',
      'Colunas numéricas recebem a agregação Soma automaticamente, e então deixam de agrupar as linhas.',
      'Some os valores da coluna Ano de todas as linhas de fMetas.',
    ],
  },
  'pbi-visuals-m5-e3': {
    skills: ['pbi.unexpected-totals', 'pbi.basic-measures'],
    hints: [
      'PrecoUnit é numérica e ninguém mexeu na agregação. Qual é a agregação padrão?',
      'Numa tabela por Produto, a coluna numérica é resumida com Soma sobre todas as linhas daquele produto.',
      'Some o PrecoUnit de todas as vendas do produto A.',
    ],
    commonErrors: [
      { answer: 50, message: 'Esse seria o preço real, mas a coluna foi arrastada com a agregação padrão, que é Soma sobre todas as vendas do produto.' },
    ],
  },
  'pbi-visuals-m5-e4': {
    skills: ['pbi.interactions', 'pbi.filter-context'],
    hints: [
      'O segmentador de Regiao não tem nenhum item marcado. Isso filtra tudo fora ou não filtra nada?',
      'No Power BI, um segmentador sem seleção não aplica filtro: equivale a todos os itens. O segmentador de Ano continua valendo.',
      'Some o Valor de todas as linhas de 2025, de todas as regiões.',
    ],
    commonErrors: [
      { answer: 0, message: 'Segmentador sem nenhuma seleção não filtra nada, é o mesmo que "tudo". Só o filtro de Ano vale.' },
    ],
  },
  'pbi-visuals-m5-e5': {
    skills: ['pbi.formatting', 'pbi.interpretation'],
    hints: [
      'O gráfico tem dois eixos Y com unidades e escalas totalmente diferentes: reais e percentuais.',
      'Com eixo secundário, a posição vertical de uma série em relação à outra depende de como cada eixo foi configurado.',
      'Pergunte-se: se o eixo direito fosse de 0% a 100%, a linha ainda "cruzaria" as colunas em março?',
    ],
    commonErrors: [
      { option: 2, message: 'Margem em % e faturamento em reais nem têm a mesma unidade. O cruzamento é só efeito das escalas escolhidas para os dois eixos.' },
    ],
  },
} satisfies AidMap
