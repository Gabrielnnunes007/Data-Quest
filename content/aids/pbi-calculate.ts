import type { AidMap } from '../types.ts'

export default {
  'pbi-calculate-m1-e1': {
    skills: ['pbi.calculate', 'pbi.filter-context'],
    hints: [
      'O cartão não tem filtros, então o único filtro é o que a própria medida coloca.',
      'CALCULATE avalia [Vendas] num contexto de filtro modificado: aqui, só a categoria Bebidas.',
      'Some a coluna Valor de todas as linhas de Bebidas, em todas as regiões.',
    ],
    commonErrors: [
      { answer: 1500, message: 'Esse é o total de todas as categorias. O CALCULATE aplica o filtro Categoria = "Bebidas" antes de somar.' },
    ],
  },
  'pbi-calculate-m1-e2': {
    skills: ['pbi.calculate', 'pbi.filter-context'],
    hints: [
      'A célula Norte × Snacks chega com dois filtros: um de Regiao e um de Categoria. A medida mexe em um deles.',
      'Um filtro booleano no CALCULATE substitui o filtro existente na mesma coluna e mantém os filtros das outras colunas.',
      'O filtro de Categoria da coluna da matriz é trocado por Bebidas; o de Regiao continua Norte. Procure essa combinação na tabela.',
    ],
    commonErrors: [
      { answer: 200, message: 'Esse é o valor de Norte × Snacks. O filtro do CALCULATE substitui Snacks por Bebidas na coluna Categoria.' },
      { answer: 0, message: 'O filtro do CALCULATE não se soma ao de Snacks (o que daria vazio): ele substitui o filtro de Categoria.' },
    ],
  },
  'pbi-calculate-m1-e3': {
    skills: ['pbi.calculate'],
    hints: [
      'A medida filtra a coluna Regiao, mas por mais de um valor ao mesmo tempo.',
      'O operador IN com uma lista { } funciona como um OU dentro da mesma coluna: a linha passa se a Regiao for qualquer um dos valores.',
      'Some todas as linhas de Norte e de Sul, de todas as categorias.',
    ],
    commonErrors: [
      { answer: 1500, message: 'Esse é o total de todas as regiões. O IN deixa passar só Norte e Sul; Leste fica de fora.' },
    ],
  },
  'pbi-calculate-m1-e4': {
    skills: ['pbi.calculate'],
    hints: [
      'A medida tem dois argumentos de filtro, um em Categoria e outro em Regiao.',
      'Vários argumentos de filtro no CALCULATE são combinados com E: a linha precisa atender a todos.',
      'Fique só com as linhas de Snacks e, delas, tire a região Sul. Some o que sobrar.',
    ],
    commonErrors: [
      { answer: 450, message: 'Esse é o total de Snacks em todas as regiões. O segundo filtro, Regiao <> "Sul", também vale.' },
      { answer: 1000, message: 'Você combinou os filtros com OU. No CALCULATE, argumentos de filtro separados se combinam com E.' },
    ],
  },
  'pbi-calculate-m1-e5': {
    skills: ['pbi.calculate', 'pbi.filter-context'],
    hints: [
      'A linha Norte tem dois filtros chegando: Regiao da linha e Categoria do segmentador.',
      'O filtro do CALCULATE substitui o filtro da mesma coluna (Regiao), mas não mexe nos filtros de outras colunas.',
      'Troque Norte por Sul e mantenha Bebidas. Procure essa combinação na tabela.',
    ],
    commonErrors: [
      { answer: 600, message: 'Você somou todo o Sul, mas o segmentador de Categoria continua valendo. O CALCULATE só substituiu o filtro de Regiao.' },
      { answer: 300, message: 'Esse é Norte × Bebidas. O filtro do CALCULATE substitui Norte por Sul na coluna Regiao.' },
    ],
  },
  'pbi-calculate-m2-e1': {
    skills: ['pbi.all-removefilters', 'pbi.divide'],
    hints: [
      'O numerador é calculado no contexto da barra Sul. O denominador usa ALL.',
      'ALL(dLoja[Regiao]) dentro do CALCULATE remove o filtro de Regiao: o denominador vira o total de todas as regiões.',
      'Some as vendas do Sul, some as vendas de todas as regiões e divida, expressando em %.',
    ],
    commonErrors: [
      { answer: 100, message: 'O denominador não usa o mesmo filtro do numerador: ALL remove o filtro de Regiao e o total passa a ser de todas as regiões.' },
    ],
  },
  'pbi-calculate-m2-e2': {
    skills: ['pbi.all-removefilters', 'pbi.filter-context'],
    hints: [
      'Na matriz, a célula Sul × Bebidas tem filtro de Regiao e de Categoria. O ALL remove só um deles.',
      'ALL(dLoja[Regiao]) tira o filtro de Regiao e mantém o de Categoria. O denominador é o total de Bebidas.',
      'Divida Sul × Bebidas pela soma de Bebidas em todas as regiões e arredonde para 2 casas.',
    ],
    commonErrors: [
      { answer: 33.33, message: 'Você dividiu pelo total geral. ALL(dLoja[Regiao]) só remove o filtro de Regiao; o filtro Bebidas da coluna continua no denominador.' },
      { answer: 83.33, message: 'Você dividiu pelo total do Sul, como se o ALL tivesse removido a Categoria. Ele remove o filtro de Regiao.' },
    ],
  },
  'pbi-calculate-m2-e3': {
    skills: ['pbi.all-removefilters', 'pbi.divide'],
    hints: [
      'Agora a medida remove o filtro de Categoria, e o gráfico é por Categoria.',
      'O numerador são as vendas de Snacks; o denominador, com ALL(dProduto[Categoria]), é o total de todas as categorias.',
      'Some Snacks nas três regiões, divida pelo total geral e expresse em %.',
    ],
    commonErrors: [
      { answer: 100, message: 'O denominador usa ALL(dProduto[Categoria]), que remove o filtro de Snacks: ele é o total de todas as categorias.' },
    ],
  },
  'pbi-calculate-m2-e4': {
    skills: ['pbi.all-removefilters', 'pbi.filter-context'],
    hints: [
      'A célula Norte × Snacks tem filtro de Regiao e de Categoria. Qual dos dois a medida remove?',
      'ALL(dProduto[Categoria]) remove só o filtro de Categoria. O filtro de Norte continua no denominador.',
      'Divida Norte × Snacks pelo total do Norte (todas as categorias) e expresse em %.',
    ],
    commonErrors: [
      { answer: 13.33, message: 'Você dividiu pelo total geral. ALL(dProduto[Categoria]) mantém o filtro de Regiao, então o denominador é só o Norte.' },
      { answer: 44.44, message: 'Você dividiu pelo total de Snacks, como se o ALL removesse Regiao. Ele remove o filtro de Categoria.' },
    ],
  },
  'pbi-calculate-m2-e5': {
    skills: ['pbi.all-removefilters', 'pbi.allselected'],
    hints: [
      'O segmentador deixa só Norte e Sul. A pergunta é se o denominador respeita esse segmentador.',
      'ALL remove todos os filtros da coluna, inclusive os de segmentadores. Só ALLSELECTED respeitaria a seleção.',
      'Divida as vendas do Norte pelo total de todas as regiões, incluindo Leste, e arredonde para 2 casas.',
    ],
    commonErrors: [
      { answer: 45.45, message: 'Esse seria o resultado com ALLSELECTED. ALL também ignora o segmentador, então o denominador inclui a região Leste.' },
    ],
  },
  'pbi-calculate-m3-e1': {
    skills: ['pbi.all-removefilters', 'pbi.filter-context'],
    hints: [
      'A tabela tem Regiao e Cidade. A linha de Curitiba chega com os dois filtros.',
      'ALLEXCEPT(dLoja, dLoja[Regiao]) remove todos os filtros de dLoja, menos o de Regiao.',
      'O denominador é o total da região de Curitiba. Divida as vendas da cidade por ele e arredonde para 2 casas.',
    ],
    commonErrors: [
      { answer: 27.78, message: 'Você dividiu pelo total geral. ALLEXCEPT preserva o filtro de Regiao, então o denominador é só o Sul.' },
    ],
  },
  'pbi-calculate-m3-e2': {
    skills: ['pbi.filter-function', 'pbi.filter-context'],
    hints: [
      'A medida A substitui o filtro de Cor da linha. A pergunta é o que KEEPFILTERS muda nesse comportamento.',
      'KEEPFILTERS faz a interseção do novo filtro com o filtro que já existe, em vez de substituí-lo.',
      'Na linha Vermelho, a interseção de Cor = "Vermelho" com Cor = "Azul" tem alguma linha? E na linha Azul?',
    ],
    commonErrors: [
      { option: 0, message: 'Esse é o comportamento da medida A, que substitui o filtro. KEEPFILTERS mantém o filtro da linha e faz a interseção com Azul.' },
    ],
  },
  'pbi-calculate-m3-e3': {
    skills: ['pbi.all-removefilters', 'pbi.divide'],
    hints: [
      'A medida usa ALL na tabela dLoja inteira, não numa coluna.',
      'ALL(dLoja) remove todos os filtros de dLoja (cidade, região e qualquer outra coluna): o denominador é o total geral.',
      'Divida as vendas de Belém pela soma de todas as cidades e expresse em %.',
    ],
    commonErrors: [
      { answer: 60, message: 'Você dividiu pelo total do Norte. ALL(dLoja) remove todos os filtros de dLoja, inclusive a região: o denominador é o total geral.' },
    ],
  },
  'pbi-calculate-m3-e4': {
    skills: ['pbi.filter-function', 'pbi.row-context'],
    hints: [
      'FILTER percorre dLoja linha a linha, uma cidade por vez, e testa [Vendas] > 200 em cada uma.',
      'Uma medida dentro de um iterador sofre transição de contexto: [Vendas] é calculada só para a cidade da linha atual.',
      'Veja quais cidades têm vendas acima de 200 e some só as vendas delas.',
    ],
    commonErrors: [
      { answer: 900, message: 'Você testou [Vendas] > 200 no total geral. Dentro do FILTER, a transição de contexto faz [Vendas] ser calculada cidade a cidade.' },
    ],
  },
  'pbi-calculate-m3-e5': {
    skills: ['pbi.all-removefilters', 'pbi.filter-context'],
    hints: [
      'Repare: o único filtro da página é em Cidade. Não há filtro aplicado diretamente na coluna Regiao.',
      'ALLEXCEPT só preserva filtros aplicados diretamente nas colunas listadas. Os demais filtros de dLoja, como o de Cidade, são removidos.',
      'Sem filtro em Regiao para preservar, o denominador perde todos os filtros de dLoja. Divida Manaus por esse total.',
    ],
    commonErrors: [
      { answer: 40, message: 'Isso aconteceria se Regiao estivesse filtrada no visual. ALLEXCEPT não deduz a região a partir da cidade: o filtro de Cidade é removido e nada fica.' },
      { answer: 100, message: 'ALLEXCEPT remove o filtro de Cidade no denominador. Ele não fica igual ao numerador.' },
    ],
  },
  'pbi-calculate-m4-e1': {
    skills: ['pbi.calculate'],
    hints: [
      'A medida filtra a coluna Canal com uma lista de dois valores.',
      'O IN funciona como um OU dentro da mesma coluna: passam as linhas de Site e as de App.',
      'Some todas as categorias dos canais Site e App, deixando a Loja física de fora.',
    ],
    commonErrors: [
      { answer: 2000, message: 'Esse é o total de todos os canais. O IN deixa passar só Site e App; a Loja fica de fora.' },
    ],
  },
  'pbi-calculate-m4-e2': {
    skills: ['pbi.all-removefilters', 'pbi.filter-context'],
    hints: [
      'A célula App × Acessórios tem filtro de canal e de categoria. ALL(dCanal) remove só um deles.',
      'ALL(dCanal) remove o filtro de canal e mantém o de Acessórios: o denominador é Acessórios em todos os canais.',
      'Some Acessórios nos três canais e divida o valor do App por essa soma.',
    ],
    commonErrors: [
      { answer: 7.5, message: 'Você dividiu pelo total geral. ALL(dCanal) remove só o filtro de canal; o filtro de Acessórios continua no denominador.' },
      { answer: 33.33, message: 'Você dividiu pelo total do App. A medida remove o filtro de canal, não o de categoria.' },
    ],
  },
  'pbi-calculate-m4-e3': {
    skills: ['pbi.all-removefilters', 'pbi.filter-context'],
    hints: [
      'O numerador respeita o segmentador e a barra. O denominador usa REMOVEFILTERS() sem argumentos.',
      'REMOVEFILTERS() sem argumentos remove todos os filtros do modelo, inclusive o do segmentador de canal.',
      'Numerador: Notebooks somado só nos canais selecionados. Denominador: o total de todas as vendas. Divida e expresse em %.',
    ],
    commonErrors: [
      { answer: 34.48, message: 'Você usou o total da seleção (Site e App) no denominador. REMOVEFILTERS() remove também o filtro do segmentador.' },
      { answer: 40, message: 'O numerador respeita o segmentador: a Loja física não está selecionada, então as vendas de Notebooks dela não entram.' },
    ],
  },
  'pbi-calculate-m4-e4': {
    skills: ['pbi.filter-function', 'pbi.row-context'],
    hints: [
      'FILTER percorre as categorias, mas a linha Site do visual continua filtrando o canal.',
      'Para cada categoria, [Vendas] sofre transição de contexto e é calculada no contexto da linha atual, ou seja, só no Site.',
      'Calcule as vendas de cada categoria só no Site e veja quais passam de 400. Atenção ao operador estrito.',
    ],
    commonErrors: [
      { answer: 900, message: 'Você testou as categorias pelo total geral. Dentro do FILTER, [Vendas] é avaliada no contexto da linha Site, e lá Celulares não passa de 400.' },
    ],
  },
  'pbi-calculate-m4-e5': {
    skills: ['pbi.all-removefilters', 'pbi.divide'],
    hints: [
      'A gerente quer o peso da categoria dentro do canal. Qual filtro a medida apaga e qual mantém?',
      'REMOVEFILTERS(dProduto) apaga o filtro de categoria e mantém o de canal: o denominador é o total do canal.',
      'Some todas as categorias da Loja e divida Loja × Celulares por esse total. Arredonde para 2 casas.',
    ],
    commonErrors: [
      { answer: 22.22, message: 'Você dividiu pelo total de Celulares. A medida remove o filtro de dProduto, não o de canal: o denominador é o total da Loja.' },
      { answer: 10, message: 'Você dividiu pelo total geral. REMOVEFILTERS(dProduto) mantém o filtro de canal.' },
    ],
  },
  'pbi-calculate-m5-e1': {
    skills: ['pbi.all-removefilters', 'pbi.filter-context'],
    hints: [
      'O visual filtra por Cidade. A medida remove o filtro de qual coluna?',
      'ALL(dLoja[Regiao]) remove só filtros em Regiao. O filtro que o visual aplica em Cidade continua valendo no denominador.',
      'Se o denominador continua filtrado por Salvador, compare-o com o numerador.',
    ],
    commonErrors: [
      { answer: 24, message: 'Isso seria com ALL(dLoja). ALL(dLoja[Regiao]) não remove o filtro de Cidade, que é o que o visual aplica.' },
      { answer: 60, message: 'Você usou o total da região no denominador. Mas o filtro de Cidade continua: ALL só tirou o filtro de Regiao, que nem existia.' },
    ],
  },
  'pbi-calculate-m5-e2': {
    skills: ['pbi.row-context', 'pbi.column-vs-measure'],
    hints: [
      'A fórmula é uma coluna calculada em dCliente que usa SUM sobre outra tabela, fVendas.',
      'Coluna calculada tem contexto de linha, mas não contexto de filtro. Sem CALCULATE, não há transição de contexto.',
      'Se a linha de Bia não vira filtro, SUM enxerga quais linhas de fVendas?',
    ],
    commonErrors: [
      { answer: 50, message: 'Isso só aconteceria com CALCULATE, que faz a transição de contexto. Sem ele, SUM soma a fato inteira em todas as linhas.' },
    ],
  },
  'pbi-calculate-m5-e3': {
    skills: ['pbi.filter-function', 'pbi.row-context'],
    hints: [
      'O erro está no filtro: [Vendas] > 1000 compara uma medida, não uma coluna.',
      'Filtros booleanos no CALCULATE só aceitam condições sobre colunas. Para filtrar por uma medida, itere uma tabela com FILTER.',
      'Você quer testar [Vendas] cliente a cliente. Procure a opção que percorre os clientes e avalia a medida em cada um.',
    ],
    commonErrors: [
      { option: 3, message: 'O IF testa [Vendas] do contexto inteiro (o total, num cartão), não cliente a cliente. Para filtrar clientes pela medida, use FILTER sobre os clientes.' },
    ],
  },
  'pbi-calculate-m5-e4': {
    skills: ['pbi.filter-function', 'pbi.all-removefilters'],
    hints: [
      'A medida usa ALL(fVendas) dentro do FILTER, e o filtro da linha vem de dLoja.',
      'Uma tabela usada como filtro no CALCULATE carrega as colunas da tabela expandida, incluindo dLoja. ALL(fVendas) substitui o filtro de Norte.',
      'Se o filtro de Regiao some, a linha Norte vê todas as vendas acima de 100, de qualquer região.',
    ],
    commonErrors: [
      { answer: 120, message: 'Esse seria o resultado com o filtro de coluna fVendas[Valor] > 100. ALL(fVendas) remove também o filtro de dLoja, pela tabela expandida.' },
    ],
  },
  'pbi-calculate-m5-e5': {
    skills: ['pbi.all-removefilters', 'pbi.unexpected-totals'],
    hints: [
      'A tabela só escondia os produtos sem venda porque [Vendas] ficava em branco neles.',
      'O visual esconde uma linha só quando todas as medidas estão em branco. ALL(dProduto) ignora o produto da linha.',
      'A nova medida mostra o total de 2025 em toda linha de produto. Algum dos 10 produtos fica com as duas medidas em branco?',
    ],
    commonErrors: [
      { answer: 4, message: 'A nova medida ignora o filtro de produto e nunca fica em branco, então os produtos sem venda em 2025 deixam de ser escondidos.' },
    ],
  },
} satisfies AidMap
