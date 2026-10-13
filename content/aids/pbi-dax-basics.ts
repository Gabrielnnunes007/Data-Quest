import type { AidMap } from '../types.ts'

export default {
  'pbi-dax-basics-m1-e1': {
    skills: ['pbi.column-vs-measure'],
    hints: [
      'Para cada cálculo, pergunte: o valor é fixo para cada linha ou muda conforme os filtros do relatório?',
      'Colunas calculadas são calculadas linha a linha na atualização e servem para filtrar e agrupar. Medidas são calculadas no contexto de cada visual.',
      'Uma faixa usada num segmentador precisa existir em cada linha antes do filtro. Um nome completo também é fixo por linha. E os outros dois?',
    ],
    commonErrors: [
      { option: 2, message: 'A faixa de preço (I) é usada num segmentador, e segmentadores precisam de uma coluna com valor fixo em cada linha. Ela não pode ser medida.' },
    ],
  },
  'pbi-dax-basics-m1-e2': {
    skills: ['pbi.column-vs-measure', 'pbi.basic-measures'],
    hints: [
      'Primeiro a coluna calculada Total é preenchida em cada linha; depois a medida soma essa coluna.',
      'A coluna multiplica Qtd por PrecoUnit da própria linha. Sem filtros, SUM soma a coluna em todas as linhas.',
      'Calcule Qtd × PrecoUnit em cada um dos 6 pedidos (o primeiro dá 100) e some os resultados.',
    ],
    commonErrors: [
      { answer: 5330, message: 'Você multiplicou a soma das quantidades pela soma dos preços. A coluna multiplica linha a linha e só depois a medida soma.' },
    ],
  },
  'pbi-dax-basics-m1-e3': {
    skills: ['pbi.column-vs-measure', 'pbi.iterators'],
    hints: [
      'A coluna Faixa classifica cada linha usando o total daquela linha. Veja onde fica o limite.',
      'A coluna define o grupo da barra; a medida [Faturamento] soma, dentro de cada grupo, Qtd × PrecoUnit das linhas.',
      'Calcule Qtd × PrecoUnit de cada pedido, marque como "Pequeno" os que ficam abaixo de 100 e some só esses.',
    ],
    commonErrors: [
      { answer: 210, message: 'O pedido de total exatamente 100 é "Grande": a condição usa >= 100. Só os totais abaixo de 100 vão para "Pequeno".' },
    ],
  },
  'pbi-dax-basics-m1-e4': {
    skills: ['pbi.row-context', 'pbi.column-vs-measure'],
    hints: [
      'A fórmula é uma COLUNA calculada, mas usa SUM, uma função de agregação. Pense no que SUM enxerga em cada linha.',
      'Coluna calculada tem contexto de linha, mas contexto de linha não filtra a tabela. SUM agrega a coluna inteira.',
      'Se SUM vê todas as linhas de fVendas a cada linha calculada, o resultado muda de uma linha para outra?',
    ],
    commonErrors: [
      { option: 1, message: 'Contexto de linha não vira filtro sozinho. SUM ignora a linha atual e soma a coluna inteira; para virar filtro seria preciso CALCULATE.' },
    ],
  },
  'pbi-dax-basics-m1-e5': {
    skills: ['pbi.divide', 'pbi.iterators'],
    hints: [
      'A medida divide o faturamento total pela quantidade total, não pela quantidade de pedidos.',
      '[Faturamento] usa SUMX, que multiplica Qtd × PrecoUnit linha a linha e soma. O denominador é SUM(fVendas[Qtd]).',
      'Calcule o faturamento total, some as quantidades e divida. Arredonde para 2 casas.',
    ],
    commonErrors: [
      { answer: 68.33, message: 'Essa é a média simples do preço, que dá o mesmo peso a cada pedido. A medida pondera pela quantidade: faturamento dividido pela soma de Qtd.' },
      { answer: 128.33, message: 'Você dividiu o faturamento pelo número de pedidos. O denominador da medida é SUM(fVendas[Qtd]), a soma das quantidades.' },
    ],
  },
  'pbi-dax-basics-m2-e1': {
    skills: ['pbi.basic-measures', 'pbi.filter-context'],
    hints: [
      'O filtro do visual deixa só as linhas de Produto "A". Olhe a coluna Cliente dessas linhas.',
      'DISTINCTCOUNT conta valores diferentes: um cliente com vários pedidos de A conta uma vez.',
      'Liste os clientes das linhas do produto A e conte os nomes diferentes.',
    ],
    commonErrors: [
      { answer: 4, message: 'Você contou os clientes da tabela inteira. O visual está filtrado para Produto = "A", e só as linhas de A entram na contagem.' },
    ],
  },
  'pbi-dax-basics-m2-e2': {
    skills: ['pbi.divide', 'pbi.basic-measures'],
    hints: [
      'Fique só com as linhas de Produto "A". Tanto o numerador quanto o denominador são calculados nesse filtro.',
      '[Faturamento] soma Qtd × PrecoUnit das linhas visíveis; COUNTROWS conta quantos pedidos sobram.',
      'Calcule Qtd × PrecoUnit em cada pedido de A, some e divida pelo número desses pedidos.',
    ],
    commonErrors: [
      { answer: 50, message: 'Esse é o preço unitário de A. O ticket divide o faturamento (Qtd × PrecoUnit somado) pelo número de pedidos.' },
    ],
  },
  'pbi-dax-basics-m2-e3': {
    skills: ['pbi.basic-measures', 'pbi.divide'],
    hints: [
      'O numerador conta pedidos e o denominador conta clientes, sem nenhum filtro.',
      'COUNTROWS conta todas as linhas de fVendas; DISTINCTCOUNT conta os nomes diferentes da coluna Cliente.',
      'Conte as linhas da tabela e os clientes distintos (quem compra duas vezes conta uma) e divida.',
    ],
    commonErrors: [
      { answer: 1, message: 'Você contou um cliente por pedido. DISTINCTCOUNT conta cada cliente uma vez, e alguns clientes têm mais de um pedido.' },
    ],
  },
  'pbi-dax-basics-m2-e4': {
    skills: ['pbi.basic-measures', 'pbi.filter-context'],
    hints: [
      'O visual está filtrado para Produto "A". Olhe a coluna Qtd só dessas linhas.',
      'AVERAGE soma os valores visíveis da coluna e divide pela quantidade de valores.',
      'Pegue as quantidades dos pedidos de A, some e divida pelo número desses pedidos.',
    ],
    commonErrors: [
      { answer: 2.17, message: 'Essa é a média de Qtd da tabela inteira. O filtro Produto = "A" deixa só três linhas visíveis.' },
    ],
  },
  'pbi-dax-basics-m2-e5': {
    skills: ['pbi.unexpected-totals', 'pbi.filter-context'],
    hints: [
      'Na linha TOTAL não há filtro de Produto. A medida é recalculada com todas as linhas de fVendas.',
      'O total não é a soma nem a média das linhas: é a mesma fórmula avaliada sem o filtro do eixo.',
      'Calcule o faturamento de toda a tabela e divida pelo número de clientes distintos de toda a tabela.',
    ],
    commonErrors: [
      { answer: 356.67, message: 'Você somou os valores das linhas. O total recalcula a medida sem filtro de Produto: faturamento total dividido pelos clientes distintos.' },
      { answer: 118.89, message: 'Você fez a média das linhas por produto. O total recalcula a medida sem filtro de Produto: faturamento total dividido pelos clientes distintos.' },
    ],
  },
  'pbi-dax-basics-m3-e1': {
    skills: ['pbi.iterators', 'pbi.basic-measures'],
    hints: [
      'A medida não multiplica linha a linha: ela agrega cada coluna primeiro e depois multiplica.',
      'Calcule separadamente SUM(fVendas[Qtd]) e AVERAGE(fVendas[PrecoUnit]) sobre a tabela inteira.',
      'Some as 6 quantidades, faça a média simples dos 6 preços e multiplique os dois. Arredonde para 2 casas.',
    ],
    commonErrors: [
      { answer: 770, message: 'Esse é o faturamento real, calculado linha a linha. A medida agrega antes: soma das quantidades vezes a média dos preços.' },
    ],
  },
  'pbi-dax-basics-m3-e2': {
    skills: ['pbi.row-context', 'pbi.iterators'],
    hints: [
      'A mensagem diz que o DAX não sabe qual valor único de fVendas[Qtd] usar. Pense em qual linha ele deveria olhar.',
      'Uma medida não tem contexto de linha: ela enxerga um conjunto de linhas. Para multiplicar linha a linha, é preciso criar esse contexto.',
      'Funções terminadas em X percorrem uma tabela e avaliam a expressão em cada linha. Qual opção usa uma delas?',
    ],
    commonErrors: [
      { option: 0, message: 'O tipo das colunas não causa esse erro. A medida referencia uma coluna sem contexto de linha, e precisa de um iterador.' },
    ],
  },
  'pbi-dax-basics-m3-e3': {
    skills: ['pbi.iterators', 'pbi.basic-measures'],
    hints: [
      'As duas partes da multiplicação são somas sobre a tabela inteira.',
      'SUM(fVendas[PrecoUnit]) soma os preços unitários de todas as linhas, o que não tem significado de negócio, mas o DAX calcula sem erro.',
      'Some as quantidades, some os preços unitários e multiplique os dois totais.',
    ],
    commonErrors: [
      { answer: 770, message: 'Esse é o valor correto do faturamento, mas a medida do aprendiz multiplica a soma das quantidades pela soma dos preços.' },
    ],
  },
  'pbi-dax-basics-m3-e4': {
    skills: ['pbi.row-context', 'pbi.column-vs-measure'],
    hints: [
      'O preço está em outra tabela, dProduto, no lado "um" do relacionamento.',
      'Numa coluna calculada de fVendas, o contexto de linha não atravessa relacionamentos sozinho. Existe uma função que busca o valor relacionado no lado "um".',
      'Você precisa de um único preço, o do produto da linha atual. Descarte as opções que devolvem uma tabela ou somam todos os preços.',
    ],
    commonErrors: [
      { option: 3, message: 'O contexto de linha está em fVendas, não em dProduto. Referenciar dProduto[Preco] direto não diz qual produto usar; RELATED faz essa ponte.' },
      { option: 2, message: 'SUM(dProduto[Preco]) soma os preços de todos os produtos, e não o preço do produto da linha.' },
    ],
  },
  'pbi-dax-basics-m3-e5': {
    skills: ['pbi.iterators', 'pbi.filter-context'],
    hints: [
      'Com o filtro Cliente = "Ana", só duas linhas ficam visíveis. Calcule as duas medidas sobre elas.',
      '[Faturamento Rapido] multiplica a soma de Qtd pela média de PrecoUnit; [Faturamento] multiplica linha a linha e soma.',
      'Para Ana: some as quantidades, tire a média dos dois preços e multiplique. Depois calcule o faturamento real e subtraia.',
    ],
    commonErrors: [
      { answer: 118.33, message: 'Você calculou as medidas na tabela inteira (888,33 − 770). O visual está filtrado para Ana: use só as linhas dela.' },
    ],
  },
  'pbi-dax-basics-m4-e1': {
    skills: ['pbi.iterators'],
    hints: [
      'A medida trabalha linha a linha em fItens. O desconto é um valor em reais da linha, não um percentual.',
      'SUMX avalia Qtd × Preco − Desconto em cada linha e soma os resultados.',
      'Calcule para a primeira linha: 1 × 300 − 30. Faça o mesmo nas outras 6 e some.',
    ],
    commonErrors: [
      { answer: 1000, message: 'Esse é o faturamento bruto. A expressão desconta fItens[Desconto] de cada linha antes de somar.' },
    ],
  },
  'pbi-dax-basics-m4-e2': {
    skills: ['pbi.divide', 'pbi.grain'],
    hints: [
      'A tabela tem uma linha por item de pedido, e alguns pedidos têm mais de um item.',
      '[Pedidos] usa DISTINCTCOUNT, então conta números de pedido diferentes, não linhas.',
      'Use o faturamento líquido do cartão anterior e divida pela quantidade de números de pedido distintos.',
    ],
    commonErrors: [
      { answer: 134.86, message: 'Você dividiu pelas 7 linhas. [Pedidos] usa DISTINCTCOUNT de Pedido, e dois pedidos têm dois itens.' },
    ],
  },
  'pbi-dax-basics-m4-e3': {
    skills: ['pbi.divide', 'pbi.basic-measures'],
    hints: [
      'O numerador soma unidades (Qtd), não conta linhas.',
      'SUM(fItens[Qtd]) soma as quantidades de todas as linhas; [Pedidos] conta pedidos distintos.',
      'Some a coluna Qtd e divida pelo número de pedidos diferentes. Arredonde para 1 casa.',
    ],
    commonErrors: [
      { answer: 1.4, message: 'Você contou as linhas (7) no numerador. A medida soma Qtd, e alguns itens têm mais de uma unidade.' },
      { answer: 1.6, message: 'Você dividiu pelas 7 linhas. [Pedidos] usa DISTINCTCOUNT e conta só os pedidos diferentes.' },
    ],
  },
  'pbi-dax-basics-m4-e4': {
    skills: ['pbi.divide', 'pbi.iterators'],
    hints: [
      'Na linha de Lia, só os itens dela entram. Ela tem itens em mais de um pedido.',
      'O numerador soma os descontos; o denominador é o bruto (Qtd × Preco) calculado linha a linha com SUMX, antes do desconto.',
      'Some os descontos das linhas de Lia, calcule Qtd × Preco de cada uma delas, some, divida e expresse em %.',
    ],
    commonErrors: [
      { answer: 4.76, message: 'Você usou o valor líquido no denominador. A medida divide pelo bruto, SUMX(Qtd × Preco), sem descontar o desconto.' },
      { answer: 5.6, message: 'Esse é o desconto da loja inteira. Na linha de Lia, o contexto de filtro deixa só os itens dela.' },
    ],
  },
  'pbi-dax-basics-m4-e5': {
    skills: ['pbi.iterators', 'pbi.grain'],
    hints: [
      'AVERAGEX faz a média sobre as linhas da tabela que ele percorre. Qual é o grão de fItens?',
      'A média é a soma de Qtd × Preco − Desconto dividida pelo número de linhas iteradas, não pelo número de pedidos.',
      'Pegue o faturamento líquido total e divida pela quantidade de linhas de fItens.',
    ],
    commonErrors: [
      { answer: 188.8, message: 'Esse é o ticket por pedido. AVERAGEX itera fItens, cuja linha é o item, então a média é por item.' },
    ],
  },
  'pbi-dax-basics-m5-e1': {
    skills: ['pbi.basic-measures'],
    hints: [
      'Repare nos chamados sem DataFechamento.',
      'COUNTROWS conta todas as linhas da tabela; COUNT conta só os valores não vazios de uma coluna.',
      'Conte as linhas, conte as datas de fechamento preenchidas e subtraia.',
    ],
    commonErrors: [
      { answer: 0, message: 'COUNT não conta células vazias: ele só conta as datas de fechamento preenchidas, então a diferença não é zero.' },
    ],
  },
  'pbi-dax-basics-m5-e2': {
    skills: ['pbi.basic-measures'],
    hints: [
      'Há dois tipos de "nada" na tabela: notas vazias e uma nota zero.',
      'AVERAGE ignora valores em branco, mas o zero é um número e entra na média.',
      'Some as notas preenchidas (incluindo o 0) e divida pela quantidade de notas preenchidas.',
    ],
    commonErrors: [
      { answer: 4, message: 'Você dividiu por 6, como se os vazios fossem 0. AVERAGE ignora brancos e divide só pelas notas preenchidas.' },
      { answer: 8, message: 'Você ignorou também a nota 0. Zero é um valor e entra na média; só os vazios ficam de fora.' },
    ],
  },
  'pbi-dax-basics-m5-e3': {
    skills: ['pbi.iterators', 'pbi.divide'],
    hints: [
      'A medida calcula uma margem por loja e depois tira a média dessas margens.',
      'AVERAGEX avalia DIVIDE(Lucro, Valor) em cada linha e faz a média simples, sem pesar pelo tamanho da loja.',
      'Calcule a margem de cada loja em %, some as três e divida por 3.',
    ],
    commonErrors: [
      { answer: 10, message: 'Essa é a margem real (lucro total sobre valor total). A medida faz a média simples das margens de cada loja.' },
    ],
  },
  'pbi-dax-basics-m5-e4': {
    skills: ['pbi.divide'],
    hints: [
      'O problema aparece só quando [Meta] está em branco, no denominador.',
      'No operador /, BLANK no denominador é tratado como zero, e dividir por zero dá infinito. O DAX tem uma função de divisão segura.',
      'Procure a opção que troca o operador por uma função que lida com denominador zero ou vazio.',
    ],
    commonErrors: [
      { option: 2, message: 'Formatar como porcentagem só muda a exibição. O valor continua infinito, porque a divisão por BLANK não foi tratada.' },
    ],
  },
  'pbi-dax-basics-m5-e5': {
    skills: ['pbi.basic-measures', 'pbi.pq-clean'],
    hints: [
      'Os nomes diferem só em maiúsculas e minúsculas. A pergunta é como o modelo, não o Power Query, compara texto.',
      'O mecanismo do modelo (VertiPaq) não diferencia maiúsculas: grafias que só mudam a caixa viram o mesmo valor.',
      'Agrupe os nomes ignorando a caixa e conte quantos grupos sobram.',
    ],
    commonErrors: [
      { answer: 5, message: 'O Power Query vê 5 textos, mas o modelo não diferencia maiúsculas: "Ana" e "ana" contam como o mesmo cliente.' },
    ],
  },
} satisfies AidMap
