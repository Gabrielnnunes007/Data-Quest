import type { AidMap } from '../types.ts'

export default {
  'pbi-model-m1-e1': {
    skills: ['pbi.star-schema'],
    hints: [
      'Olhe as colunas de cada tabela: quais descrevem algo (nome, cidade, categoria) e qual registra acontecimentos com números?',
      'Uma tabela fato guarda eventos, tem várias chaves estrangeiras (IDs de outras tabelas) e colunas numéricas para somar.',
      'Procure a tabela que tem ID_Produto e ID_Loja ao mesmo tempo, além de Quantidade e Valor. As demais têm uma chave só e atributos descritivos.',
    ],
    commonErrors: [
      { option: 3, message: 'Calendario tem uma linha por data e só descreve o tempo (Ano, Mes, Trimestre). É uma dimensão, mesmo tendo uma coluna Data.' },
    ],
  },
  'pbi-model-m1-e2': {
    skills: ['pbi.star-schema', 'pbi.keys'],
    hints: [
      'A pergunta é sobre a coluna ID_Produto da fato, não sobre o número de pedidos.',
      'Numa dimensão cada chave aparece uma única vez. Então o que importa são os valores distintos de ID_Produto.',
      'Liste os ID_Produto da amostra e risque os repetidos: 10 aparece três vezes, mas vira uma linha só na dimensão.',
    ],
    commonErrors: [
      { answer: 8, message: 'Você contou as linhas da fato. A dimensão precisa de uma linha por produto distinto, e vários pedidos repetem o mesmo ID_Produto.' },
    ],
  },
  'pbi-model-m1-e3': {
    skills: ['pbi.grain'],
    hints: [
      'Leia a segunda frase do contexto: ela diz o que acontece com um pedido que tem 3 produtos.',
      'O grão é o nível de detalhe de uma linha da fato: o que exatamente uma linha representa.',
      'Se um pedido com 3 produtos gera 3 linhas, cada linha não é o pedido inteiro. Repare também que existe a coluna NumLinha.',
    ],
    commonErrors: [
      { option: 2, message: 'Se a linha fosse o pedido, um pedido com 3 produtos teria 1 linha, mas o contexto diz que gera 3. O grão é mais fino que o pedido.' },
    ],
  },
  'pbi-model-m1-e4': {
    skills: ['pbi.star-schema', 'pbi.grain'],
    hints: [
      'Separe as 9 colunas da planilha em três grupos: chaves, métricas numéricas e atributos descritivos.',
      'Na fato ficam as chaves que ligam às dimensões (e identificadores do evento) e os valores para agregar. Nomes, categorias e cidades vão para as dimensões.',
      'O enunciado já diz que Data e ID_Pedido ficam. Some a elas as outras chaves ID_ e as colunas numéricas de medida.',
    ],
    commonErrors: [
      { answer: 4, message: 'Você deixou só as chaves ou só parte delas. Quantidade e Valor são métricas do evento e também ficam na fato.' },
      { answer: 9, message: 'Essa é a planilha inteira. NomeProduto, Categoria e Cidade são atributos descritivos e saem para dProduto e dLoja.' },
    ],
  },
  'pbi-model-m1-e5': {
    skills: ['pbi.star-schema', 'pbi.grain'],
    hints: [
      'São dois preços diferentes: um muda a cada venda (com desconto), o outro é do produto e muda poucas vezes por ano.',
      'Pergunte de cada valor: ele descreve o produto ou mede um evento de venda? Atributos vão para a dimensão, medidas do evento vão para a fato.',
      'O valor que varia de uma venda para outra do mesmo produto não cabe numa linha por produto em dProduto.',
    ],
    commonErrors: [
      { option: 0, message: 'O preço com desconto muda a cada venda, então não cabe numa linha única por produto. Ele é uma medida do evento e pertence à fato.' },
    ],
  },
  'pbi-model-m2-e1': {
    skills: ['pbi.cardinality'],
    hints: [
      'O enunciado diz quantas vezes cada cliente aparece em cada tabela: uma vez em dCliente e várias em fVendas.',
      'A cardinalidade compara a unicidade da chave nos dois lados. O lado "um" é aquele em que a chave é única.',
      'Em qual das duas tabelas ID_Cliente não se repete? Essa tabela fica no lado "um".',
    ],
    commonErrors: [
      { option: 2, message: 'Os lados estão invertidos. dCliente tem uma linha por cliente, então a chave é única ali: ela é o lado "um", não o "muitos".' },
    ],
  },
  'pbi-model-m2-e2': {
    skills: ['pbi.filter-direction', 'pbi.star-schema'],
    hints: [
      'O segmentador está numa coluna de dProduto. Siga a seta de cada relacionamento a partir dela.',
      'Com direção única, o filtro só anda do lado "um" (dimensão) para o lado "muitos" (fato), nunca de volta.',
      'O filtro chega a fVendas. Para alcançar dCliente ele teria que subir de fVendas para outra dimensão: isso é permitido com direção única?',
    ],
    commonErrors: [
      { option: 3, message: 'Para filtrar dCliente o filtro precisaria subir de fVendas para a dimensão, e com direção única ele só desce (dimensão para fato).' },
    ],
  },
  'pbi-model-m2-e3': {
    skills: ['pbi.filter-direction', 'pbi.filter-context'],
    hints: [
      'O segmentador está em dCliente, mas a medida conta linhas de dProduto, outra dimensão.',
      'Com direção única, o filtro desce de dCliente para fVendas e para aí. Ele não sobe de fVendas para dProduto.',
      'Pergunte se dProduto recebe algum filtro. Se não recebe, COUNTROWS(dProduto) enxerga a tabela inteira, independentemente dos pedidos de Recife.',
    ],
    commonErrors: [
      { answer: 2, message: 'Você contou os produtos vendidos para Recife, mas isso só aconteceria com direção Ambas em dProduto ↔ fVendas. Com direção única, dProduto não é filtrada.' },
      { answer: 4, message: 'Você contou as vendas de Recife em fVendas. A medida conta linhas de dProduto, e essa tabela não recebe o filtro com direção única.' },
    ],
  },
  'pbi-model-m2-e4': {
    skills: ['pbi.cardinality', 'pbi.star-schema'],
    hints: [
      'As duas tabelas têm exatamente uma linha por produto. O que isso diz sobre ID_Produto em cada lado?',
      'Se a chave é única dos dois lados, a cardinalidade é 1:1. Pense também se faz sentido manter duas tabelas descrevendo a mesma coisa.',
      'Peso e Fornecedor são atributos do produto, como Nome e Categoria. A recomendação usual é simplificar o modelo no Power Query.',
    ],
    commonErrors: [
      { option: 2, message: 'Um-para-muitos exige que a chave se repita num dos lados. Aqui as duas tabelas têm uma linha por produto, então a chave é única nos dois.' },
    ],
  },
  'pbi-model-m2-e5': {
    skills: ['pbi.filter-direction', 'pbi.filter-context'],
    hints: [
      'Comece achando quais clientes são de Recife e quais pedidos de fVendas são deles.',
      'Com direção Ambas em dProduto ↔ fVendas, as linhas visíveis da fato também filtram dProduto: só ficam os produtos que aparecem nelas.',
      'Pegue os pedidos de C1 e C3 e liste os ID_Produto distintos dessas linhas. Repetidos contam uma vez.',
    ],
    commonErrors: [
      { answer: 6, message: 'Esse seria o resultado com direção única. Agora dProduto ↔ fVendas está em Ambas, então o filtro sobe da fato e reduz dProduto.' },
      { answer: 4, message: 'Você contou os pedidos de Recife. A medida conta produtos de dProduto, e dois desses pedidos repetem o mesmo produto.' },
    ],
  },
  'pbi-model-m3-e1': {
    skills: ['pbi.keys', 'pbi.cardinality'],
    hints: [
      'Olhe só a coluna ID_Cliente de dCliente. O nome pode mudar um pouco entre as linhas repetidas.',
      'Para ficar no lado "um", a chave precisa ser única. Procure um valor que aparece em mais de uma linha.',
      'Compare os nomes: há dois cadastros parecidos para a mesma pessoa em Natal. Qual ID eles compartilham?',
    ],
  },
  'pbi-model-m3-e2': {
    skills: ['pbi.star-schema', 'pbi.grain'],
    hints: [
      'As duas fatos têm grãos diferentes: vendas por dia e produto, metas por mês e categoria.',
      'Fatos com grãos diferentes se encontram por dimensões compartilhadas no nível comum entre elas, não ligando fato com fato.',
      'O nível comum é categoria e mês. Pense em quais dimensões conseguem filtrar fMetas nesse nível e também filtrar fVendas.',
    ],
    commonErrors: [
      { option: 1, message: 'Repetir a meta mensal em cada venda multiplica o valor quando você soma: com 4 vendas, a meta aparece 4 vezes. Fatos de grãos diferentes ficam separadas.' },
      { option: 0, message: 'Ligar fato com fato por Categoria cria um relacionamento muitos-para-muitos e ambíguo. As fatos devem se encontrar por dimensões compartilhadas.' },
    ],
  },
  'pbi-model-m3-e3': {
    skills: ['pbi.keys'],
    hints: [
      'O item "(Em branco)" aparece mesmo sem nenhuma Categoria vazia em dProduto. Então ele não vem dos dados da dimensão.',
      'Pense em integridade referencial: o que o motor faz com linhas da fato cuja chave não encontra par na dimensão?',
      'Compare os ID_Produto de fVendas com os de dProduto. Chaves órfãs na fato são agrupadas numa linha especial da dimensão.',
    ],
    commonErrors: [
      { option: 3, message: 'A direção do filtro não cria linhas novas no segmentador. O "(Em branco)" surge quando a fato tem chaves que não existem na dimensão.' },
    ],
  },
  'pbi-model-m3-e4': {
    skills: ['pbi.keys'],
    hints: [
      'Compare cada ID_Produto de fVendas com a lista de IDs que existem em dProduto.',
      'Linhas da fato cuja chave não existe na dimensão vão para o item "(Em branco)". A pergunta é sobre linhas, não sobre IDs distintos.',
      'Marque as linhas cujo ID_Produto não está entre 10, 11, 12 e 13 e conte todas elas, inclusive IDs que se repetem.',
    ],
    commonErrors: [
      { answer: 2, message: 'Você contou os IDs órfãos distintos. A pergunta é quantas linhas de fVendas caem no "(Em branco)", e um desses IDs aparece em mais de uma linha.' },
    ],
  },
  'pbi-model-m3-e5': {
    skills: ['pbi.grain', 'pbi.unexpected-totals'],
    hints: [
      'A meta é mensal por categoria, mas foi copiada para cada linha de venda.',
      'SUM soma a coluna em todas as linhas visíveis. Se o mesmo valor foi repetido em várias linhas, ele entra várias vezes.',
      'Quantas linhas de Bebidas em janeiro carregam a meta de 1.000? Cada uma contribui com esse valor para a soma.',
    ],
    commonErrors: [
      { answer: 1000, message: 'Esse é o valor real da meta, mas SUM soma a coluna Meta em todas as 4 vendas, e cada uma tem a meta copiada. Esse é o problema de misturar grãos.' },
    ],
  },
  'pbi-model-m4-e1': {
    skills: ['pbi.star-schema', 'pbi.keys'],
    hints: [
      'A dimensão dLoja descreve lojas. Quais colunas da planilha falam da loja?',
      'Uma dimensão tem a chave (única por loja) e os atributos descritivos daquela entidade. Métricas e atributos de outros assuntos ficam fora.',
      'Procure a opção que tem o código da loja e só atributos que mudam junto com ele, sem colunas de produto, de nota ou numéricas.',
    ],
    commonErrors: [
      { option: 3, message: 'Qtd e Valor são medidas de cada item vendido, não atributos da loja. Elas ficam em fVendas.' },
    ],
  },
  'pbi-model-m4-e2': {
    skills: ['pbi.star-schema', 'pbi.keys'],
    hints: [
      'A NF identifica o evento (a nota), mas não tem nenhum atributo para descrever.',
      'Um identificador de evento sem atributos próprios pode ficar na fato. Esse padrão tem um nome em modelagem dimensional.',
      'Pense no custo de cada alternativa: uma tabela com uma coluna só ajuda em quê? E colocar a nota em dLoja manteria CodLoja único?',
    ],
    commonErrors: [
      { option: 2, message: 'Uma dimensão com só uma coluna não descreve nada e aumenta o modelo. Identificadores sem atributos ficam na fato como dimensão degenerada.' },
      { option: 1, message: 'Uma loja emite muitas notas. Colocar NF em dLoja repetiria CodLoja em várias linhas e quebraria a unicidade da chave.' },
    ],
  },
  'pbi-model-m4-e3': {
    skills: ['pbi.filter-direction', 'pbi.filter-context'],
    hints: [
      'O segmentador está em Cidade, que é atributo da loja. Primeiro veja quais lojas ficam em Recife.',
      'O filtro em dLoja desce para fVendas: ficam todas as linhas da fato cujo CodLoja pertence a uma loja filtrada.',
      'Mais de uma loja pode estar em Recife. Conte as linhas da planilha de todas elas, não só de uma.',
    ],
    commonErrors: [
      { answer: 3, message: 'Você contou só a Farma Centro. A Farma Norte (L3) também fica em Recife, e as linhas dela também passam pelo filtro.' },
      { answer: 2, message: 'Você contou lojas, não linhas de fVendas. A pergunta é quantos itens de nota ficam visíveis.' },
    ],
  },
  'pbi-model-m4-e4': {
    skills: ['pbi.filter-direction', 'pbi.filter-context'],
    hints: [
      'O segmentador está em dProduto, mas a tabela visual lista lojas de dLoja.',
      'Com direção única, Dermo filtra fVendas mas não filtra dLoja. Porém o visual esconde linhas em que a medida fica em branco.',
      'Calcule COUNTROWS(fVendas) de Dermo para cada loja. As lojas sem nenhuma venda de Dermo ficam com a medida em branco.',
    ],
    commonErrors: [
      { answer: 3, message: 'dLoja de fato não é filtrada, mas o visual esconde as linhas cuja medida fica em branco. Uma das lojas não vendeu nada de Dermo.' },
    ],
  },
  'pbi-model-m4-e5': {
    skills: ['pbi.star-schema', 'pbi.keys'],
    hints: [
      'O pedido tem duas partes: o passado deve continuar em Recife e o futuro deve ir para Paulista.',
      'Uma dimensão que muda devagar pode guardar histórico. Pense em qual técnica mantém uma linha por versão de cada loja.',
      'Para que cada venda aponte para a versão certa, a dimensão precisa de uma chave própria por versão, além de quando cada versão valeu.',
    ],
    commonErrors: [
      { option: 3, message: 'Sobrescrever a cidade (SCD tipo 1) reescreve o passado: todas as vendas antigas de L3 passariam a aparecer em Paulista.' },
    ],
  },
  'pbi-model-m5-e1': {
    skills: ['pbi.inactive-relationship', 'pbi.filter-direction'],
    hints: [
      'dCalendario e dLoja já chegam às duas fatos. Pense em quantas rotas o filtro de dCalendario teria até fVendas com o atalho novo.',
      'O Power BI não permite dois caminhos ativos que levem o filtro de uma tabela a outra por rotas diferentes. Quando isso acontece, ele deixa um inativo.',
      'Com o atalho, o filtro de data poderia ir direto para a fato ou passar por dLoja antes. Qual das opções descreve esse conflito?',
    ],
    commonErrors: [
      { option: 0, message: 'Dimensões podem se relacionar entre si (é o que acontece num snowflake). O problema aqui é a ambiguidade de caminhos, não o tipo de tabela.' },
    ],
  },
  'pbi-model-m5-e2': {
    skills: ['pbi.keys', 'pbi.pq-clean'],
    hints: [
      'As duas chaves que sobraram diferem só em maiúsculas e minúsculas.',
      'O Power Query e o modelo comparam texto de jeitos diferentes. Pense em qual camada diferencia maiúsculas e qual não.',
      'Para o Remover Duplicatas, "ab12" e "AB12" são diferentes. Pergunte se o modelo, ao validar a chave do lado "um", também os vê como diferentes.',
    ],
    commonErrors: [
      { option: 2, message: 'Chaves órfãs na fato geram a linha "(Em branco)", mas não impedem o lado "um". O erro diz que dCliente não tem valores exclusivos.' },
    ],
  },
  'pbi-model-m5-e3': {
    skills: ['pbi.inactive-relationship', 'pbi.calendar'],
    hints: [
      'O gráfico usa dCalendario, e só um dos dois relacionamentos de data está ativo.',
      'Sem USERELATIONSHIP, o filtro do mês viaja pelo relacionamento ativo. Então o gráfico agrupa por DataPedido, não por DataEnvio.',
      'Selecione os pedidos com DataPedido em março de 2025 e some o Valor deles, ignorando a coluna DataEnvio.',
    ],
    commonErrors: [
      { answer: 180, message: 'Esse é o total por data de envio. O gráfico usa o relacionamento ativo, que é o de DataPedido; o de DataEnvio só vale com USERELATIONSHIP.' },
    ],
  },
  'pbi-model-m5-e4': {
    skills: ['pbi.star-schema', 'pbi.filter-direction'],
    hints: [
      'O segmentador usa uma coluna que mora dentro de fVendas. Para onde um filtro numa coluna da fato consegue ir?',
      'Filtros descem de dimensões para fatos. Uma coluna da fato só filtra a própria fato; ela não alcança fDevolucoes.',
      'As duas fatos já compartilham uma dimensão que tem Categoria. Use essa coluna no segmentador.',
    ],
    commonErrors: [
      { option: 1, message: 'Ligar direção Ambas em tudo até faria o filtro subir da fato, mas cria caminhos ambíguos e deixa o modelo lento e imprevisível. A correção é filtrar pela dimensão compartilhada.' },
    ],
  },
  'pbi-model-m5-e5': {
    skills: ['pbi.cardinality', 'pbi.unexpected-totals'],
    hints: [
      'Calcule primeiro as vendas reais somando todas as linhas de fVendas, sem pensar em gerentes.',
      'No total de um visual a medida é avaliada sem o filtro de Gerente, e não como a soma das linhas exibidas.',
      'As linhas por gerente se sobrepõem porque L1 tem dois gerentes. O total, porém, olha fVendas sem filtro de gerente.',
    ],
    commonErrors: [
      { answer: 1050, message: 'Você somou as linhas do visual, mas L1 conta para Ana e Bia. O total avalia a medida sem filtro de gerente e mostra as vendas reais.' },
    ],
  },
} satisfies AidMap
