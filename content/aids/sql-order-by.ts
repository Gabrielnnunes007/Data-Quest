import type { AidMap } from '../types.ts'

export default {
  'sql-order-by-m1-e1': {
    skills: ['sql.limit', 'sql.order-by'],
    hints: [
      'Para achar os mais caros, a lista de produtos precisa estar organizada pelo preço, e só o começo dela interessa.',
      'ORDER BY coluna DESC ordena do maior para o menor, e LIMIT n corta o resultado nas n primeiras linhas.',
      'Depois do FROM products, use ORDER BY unit_price DESC e termine com LIMIT 5.',
    ],
    explanation: 'SELECT name, unit_price FROM products ORDER BY unit_price DESC LIMIT 5\n\nO ORDER BY roda antes do LIMIT: primeiro os produtos são ordenados do mais caro ao mais barato, depois só as 5 primeiras linhas ficam. Sem DESC, a ordem seria crescente e você pegaria os mais baratos.',
    commonErrors: [
      { solution: 'SELECT name, unit_price FROM products ORDER BY unit_price LIMIT 5', message: 'Sem DESC a ordem é crescente, então vieram os 5 mais baratos. Use ORDER BY unit_price DESC.' },
    ],
  },
  'sql-order-by-m1-e2': {
    skills: ['sql.limit', 'sql.order-by', 'sql.where'],
    hints: [
      'Só as poções entram na disputa, e entre elas interessam as de menor preço.',
      'Filtre com WHERE antes de ordenar. A ordem crescente é o padrão do ORDER BY, e o LIMIT corta o topo.',
      "WHERE category = 'Poções' ORDER BY unit_price LIMIT 3.",
    ],
    explanation: "SELECT name, unit_price FROM products WHERE category = 'Poções' ORDER BY unit_price LIMIT 3\n\nO WHERE deixa só as poções, o ORDER BY sem DESC coloca as mais baratas no topo e o LIMIT 3 fica com elas.",
    commonErrors: [
      { solution: 'SELECT name, unit_price FROM products ORDER BY unit_price LIMIT 3', message: 'Sem filtro, a disputa inclui produtos de todas as categorias. O alquimista quer só poções: filtre a categoria com WHERE.' },
      { solution: "SELECT name, unit_price FROM products WHERE category = 'Poções' ORDER BY unit_price DESC LIMIT 3", message: 'Com DESC você pegou as 3 poções mais caras. As mais baratas vêm primeiro na ordem crescente.' },
    ],
  },
  'sql-order-by-m1-e3': {
    skills: ['sql.order-by', 'sql.in-between'],
    hints: [
      'Primeiro escolha as duas categorias de guerra; a ordem do resultado depende só do preço.',
      'Combine um filtro com IN e um ORDER BY crescente. Aqui não há LIMIT: todos os produtos dessas categorias aparecem.',
      "WHERE category IN ('Armas', 'Armaduras') ORDER BY unit_price.",
    ],
    explanation: "SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras') ORDER BY unit_price\n\nO ORDER BY ordena todas as linhas que passaram pelo WHERE. Como é do mais barato para o mais caro, a ordem crescente padrão basta.",
    commonErrors: [
      { solution: "SELECT name, category, unit_price FROM products WHERE category IN ('Armas', 'Armaduras') ORDER BY category, unit_price", message: 'Ordenar por categoria primeiro separa as armas das armaduras. A vitrine quer uma lista única, ordenada só pelo preço.' },
    ],
  },
  'sql-order-by-m1-e4': {
    skills: ['sql.order-by'],
    hints: [
      'São dois critérios de ordenação: um para separar as seções e outro para ordenar dentro de cada seção.',
      'ORDER BY aceita várias colunas separadas por vírgula, e cada uma pode ter sua própria direção.',
      'Ordene por category (crescente) e depois por unit_price DESC.',
    ],
    explanation: 'SELECT category, name, unit_price FROM products ORDER BY category, unit_price DESC\n\nA segunda coluna do ORDER BY só desempata linhas com o mesmo valor na primeira. O DESC vale apenas para unit_price; category continua em ordem alfabética.',
    commonErrors: [
      { solution: 'SELECT category, name, unit_price FROM products ORDER BY category, unit_price', message: 'Dentro de cada categoria a ordem ficou do mais barato para o mais caro. Acrescente DESC depois de unit_price.' },
      { solution: 'SELECT category, name, unit_price FROM products ORDER BY unit_price DESC, category', message: 'A ordem das colunas no ORDER BY importa: o primeiro critério é a categoria, e o preço só ordena dentro dela.' },
    ],
  },
  'sql-order-by-m1-e5': {
    skills: ['sql.limit', 'sql.order-by'],
    hints: [
      'É o mesmo ranking do mais caro para o mais barato, mas os 3 primeiros não entram.',
      'OFFSET n pula as n primeiras linhas do resultado ordenado, e o LIMIT diz quantas pegar depois disso.',
      'Ordene por unit_price DESC, pule 3 linhas e pegue as 3 seguintes: LIMIT 3 OFFSET ...',
    ],
    explanation: 'SELECT name, unit_price FROM products ORDER BY unit_price DESC LIMIT 3 OFFSET 3\n\nOFFSET 3 descarta as posições 1 a 3, e LIMIT 3 pega as posições 4, 5 e 6. Um OFFSET 4 pularia também o 4º colocado.',
    commonErrors: [
      { solution: 'SELECT name, unit_price FROM products ORDER BY unit_price DESC LIMIT 3 OFFSET 4', message: 'OFFSET 4 pula quatro linhas, então o 4º colocado ficou de fora. Para começar na 4ª posição, pule só 3.' },
      { solution: 'SELECT name, unit_price FROM products ORDER BY unit_price DESC LIMIT 6', message: 'Assim vêm as posições 1 a 6. A segunda prateleira não inclui o top 3: use OFFSET para pular essas linhas.' },
    ],
  },
  'sql-order-by-m2-e1': {
    skills: ['sql.order-by'],
    hints: [
      'Quem foi contratado há mais tempo tem a data de contratação mais antiga.',
      'Datas mais antigas são menores, então a ordem crescente do ORDER BY coloca os veteranos primeiro.',
      'Use ORDER BY hired_on, sem DESC.',
    ],
    explanation: 'SELECT name, hired_on FROM sellers ORDER BY hired_on\n\nDatas são comparadas cronologicamente: a ordem crescente vai da mais antiga para a mais recente, que é exatamente a ordem de antiguidade.',
    commonErrors: [
      { solution: 'SELECT name, hired_on FROM sellers ORDER BY hired_on DESC', message: 'DESC coloca primeiro os contratados mais recentemente. Os veteranos têm as datas menores: use a ordem crescente.' },
    ],
  },
  'sql-order-by-m2-e2': {
    skills: ['sql.order-by'],
    hints: [
      'A lista é agrupada visualmente pelo nível e, dentro de cada nível, segue a data de cadastro.',
      'Use duas colunas no ORDER BY, cada uma com sua direção: a primeira crescente, a segunda decrescente.',
      'ORDER BY tier, joined_on DESC.',
    ],
    explanation: 'SELECT name, tier, joined_on FROM customers ORDER BY tier, joined_on DESC\n\ntier ordena os grupos em ordem alfabética, e joined_on DESC ordena cada grupo do cadastro mais recente para o mais antigo.',
    commonErrors: [
      { solution: 'SELECT name, tier, joined_on FROM customers ORDER BY tier, joined_on', message: 'Dentro de cada nível a ordem ficou do cadastro mais antigo para o mais recente. Use DESC em joined_on.' },
    ],
  },
  'sql-order-by-m2-e3': {
    skills: ['sql.order-by'],
    hints: [
      'A antiguidade das lojas está na data de abertura da tabela stores.',
      'Ordem crescente de datas vai da mais antiga à mais recente.',
      'SELECT name, opened_on FROM stores ORDER BY opened_on.',
    ],
    explanation: 'SELECT name, opened_on FROM stores ORDER BY opened_on\n\nA loja mais antiga é a que abriu primeiro, ou seja, a de menor opened_on. A ordem crescente padrão resolve.',
    commonErrors: [
      { solution: 'SELECT name, opened_on FROM stores ORDER BY opened_on DESC', message: 'DESC coloca primeiro a loja aberta mais recentemente. Da mais antiga para a mais nova é a ordem crescente.' },
    ],
  },
  'sql-order-by-m2-e4': {
    skills: ['sql.order-by'],
    hints: [
      'Primeiro os vendedores ficam juntos por loja; dentro de cada loja, o mais novato vem antes.',
      'O mais novato tem a data de contratação mais recente, então esse segundo critério é decrescente.',
      'ORDER BY store_id, hired_on DESC.',
    ],
    explanation: 'SELECT store_id, name, hired_on FROM sellers ORDER BY store_id, hired_on DESC\n\nstore_id cria os blocos por loja, e hired_on DESC põe o contratado mais recente no topo de cada bloco.',
    commonErrors: [
      { solution: 'SELECT store_id, name, hired_on FROM sellers ORDER BY store_id, hired_on', message: 'Dentro de cada loja veio primeiro o mais antigo. A apresentação começa pelo mais novato: use DESC em hired_on.' },
    ],
  },
  'sql-order-by-m2-e5': {
    skills: ['sql.order-by', 'sql.null-filter'],
    hints: [
      'Antes de ordenar, tire da lista quem não tem cidade.',
      'Use IS NOT NULL no WHERE e depois um ORDER BY com dois critérios, ambos crescentes.',
      'WHERE city IS NOT NULL ORDER BY city, joined_on.',
    ],
    explanation: 'SELECT name, city, joined_on FROM customers WHERE city IS NOT NULL ORDER BY city, joined_on\n\nO WHERE descarta os cadastros sem cidade e o ORDER BY organiza por cidade e, dentro dela, por data de cadastro. Sem o filtro, os NULL apareceriam no fim da lista.',
    commonErrors: [
      { solution: 'SELECT name, city, joined_on FROM customers ORDER BY city, joined_on', message: 'Os clientes sem cidade continuam na lista, no fim dela. Filtre com city IS NOT NULL antes de ordenar.' },
    ],
  },
  'sql-order-by-m3-e1': {
    skills: ['sql.limit', 'sql.order-by', 'sql.dates'],
    hints: [
      'Só contam as vendas de abril de 2026; entre elas, as de maior total.',
      'Filtre o mês com um intervalo de datas, ordene pelo total do maior para o menor e limite a 3.',
      "Um filtro seguro para o mês é sale_date >= '2026-04-01' AND sale_date < '2026-05-01'. Depois, ORDER BY total DESC LIMIT 3.",
    ],
    explanation: "SELECT sale_id, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total DESC LIMIT 3\n\nO intervalo fechado no início e aberto no fim cobre o mês inteiro sem depender do último dia. O ORDER BY DESC com LIMIT 3 pega as maiores vendas.",
    commonErrors: [
      { solution: "SELECT sale_id, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total LIMIT 3", message: 'Sem DESC vieram as 3 menores vendas de abril. Para as maiores, ordene o total de forma decrescente.' },
      { solution: 'SELECT sale_id, total FROM sales ORDER BY total DESC LIMIT 3', message: 'Faltou o filtro de período: o prêmio é só para vendas de abril de 2026.' },
    ],
  },
  'sql-order-by-m3-e2': {
    skills: ['sql.ties', 'sql.order-by', 'sql.limit'],
    hints: [
      'As primeiras vendas do ano são as de data mais antiga, e há dias com mais de uma venda.',
      'Use dois critérios: a data e, para desempatar vendas do mesmo dia, o sale_id. Depois limite o resultado.',
      'ORDER BY sale_date, sale_id LIMIT 5.',
    ],
    explanation: 'SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date, sale_id LIMIT 5\n\nQuando duas vendas têm a mesma data, só o desempate por sale_id garante uma ordem fixa. Sem ele, o banco pode devolver as vendas do mesmo dia em qualquer ordem.',
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date DESC, sale_id LIMIT 5', message: 'DESC em sale_date traz as vendas mais recentes. As primeiras do ano têm as datas mais antigas.' },
    ],
  },
  'sql-order-by-m3-e3': {
    skills: ['sql.limit', 'sql.order-by', 'sql.dates'],
    hints: [
      'O período é o mesmo de antes, abril de 2026, mas agora o interesse está nos menores totais.',
      'Mantenha o filtro do mês e ordene o total de forma crescente antes do LIMIT.',
      "WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total LIMIT 3.",
    ],
    explanation: "SELECT sale_id, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total LIMIT 3\n\nA ordem crescente coloca as menores vendas no topo, e o LIMIT 3 fica com elas.",
    commonErrors: [
      { solution: "SELECT sale_id, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY total DESC LIMIT 3", message: 'Com DESC vieram as maiores vendas. As menores aparecem primeiro na ordem crescente.' },
    ],
  },
  'sql-order-by-m3-e4': {
    skills: ['sql.ties', 'sql.order-by', 'sql.limit'],
    hints: [
      'Agora a lista começa pelo fim do semestre, e o desempate também é invertido.',
      'Cada coluna do ORDER BY tem sua direção. Aqui as duas precisam de DESC.',
      'ORDER BY sale_date DESC, sale_id DESC LIMIT 5.',
    ],
    explanation: 'SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date DESC, sale_id DESC LIMIT 5\n\nDESC precisa ser escrito em cada coluna. ORDER BY sale_date DESC, sale_id deixaria o desempate crescente, contrário ao pedido.',
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date, total FROM sales ORDER BY sale_date DESC, sale_id LIMIT 5', message: 'O DESC vale só para sale_date. No desempate, o maior sale_id deve vir primeiro: escreva DESC também em sale_id.' },
    ],
  },
  'sql-order-by-m3-e5': {
    skills: ['sql.ties', 'sql.order-by', 'sql.where'],
    hints: [
      'Só as vendas de Caelum entram, e várias delas têm a mesma quantidade.',
      'Filtre pelo seller_id e use dois critérios decrescentes: quantidade e, para empates, o total.',
      'WHERE seller_id = 3 ORDER BY quantity DESC, total DESC.',
    ],
    explanation: 'SELECT sale_id, quantity, total FROM sales WHERE seller_id = 3 ORDER BY quantity DESC, total DESC\n\nO total só é usado para ordenar vendas com a mesma quantidade. Cada critério precisa do seu próprio DESC.',
    commonErrors: [
      { solution: 'SELECT sale_id, quantity, total FROM sales WHERE seller_id = 3 ORDER BY quantity DESC, total', message: 'No desempate, o maior total deve vir primeiro. O DESC de quantity não se estende ao total: escreva DESC nele também.' },
    ],
  },
  'sql-order-by-m4-e1': {
    skills: ['sql.limit', 'sql.order-by', 'sql.where'],
    hints: [
      'Só as vendas do Bazar de Lunaris contam, e o ranking é pelo valor da venda.',
      'Filtre o store_id, ordene o total do maior para o menor e limite o número de linhas.',
      'WHERE store_id = 5 ORDER BY total DESC LIMIT 5.',
    ],
    explanation: 'SELECT sale_id, sale_date, total FROM sales WHERE store_id = 5 ORDER BY total DESC LIMIT 5\n\nWHERE, ORDER BY e LIMIT trabalham em sequência: filtrar a loja, ordenar pelo total e cortar as 5 primeiras.',
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date, total FROM sales ORDER BY total DESC LIMIT 5', message: 'Sem filtro, o ranking pegou as maiores vendas de todas as lojas. Restrinja ao store_id 5.' },
    ],
  },
  'sql-order-by-m4-e2': {
    skills: ['sql.order-by', 'sql.expressions', 'sql.alias'],
    hints: [
      'A ordenação é pelo preço já com o imposto, que é uma coluna calculada.',
      'O ORDER BY roda depois do SELECT, então pode usar o alias de uma coluna calculada.',
      "Calcule ROUND(unit_price * 1.10, 2) AS preco_com_imposto, filtre as categorias com IN e termine com ORDER BY preco_com_imposto DESC.",
    ],
    explanation: "SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE category IN ('Armas', 'Armaduras') ORDER BY preco_com_imposto DESC\n\nDiferente do WHERE, o ORDER BY enxerga os aliases do SELECT. Ordenar por unit_price daria a mesma sequência, mas usar o alias deixa claro o critério.",
    commonErrors: [
      { solution: "SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE category IN ('Armas', 'Armaduras') ORDER BY preco_com_imposto", message: 'Sem DESC a lista começa pelo mais barato. A ala de guerra quer do mais caro para o mais barato.' },
    ],
  },
  'sql-order-by-m4-e3': {
    skills: ['sql.limit', 'sql.order-by', 'sql.null-filter'],
    hints: [
      'Três filtros antes do ranking: dois níveis aceitos e cidade preenchida. O ranking é pela data de cadastro.',
      'Use IN para os níveis, IS NOT NULL para a cidade, ORDER BY decrescente na data e LIMIT.',
      "WHERE tier IN ('prata', 'ouro') AND city IS NOT NULL ORDER BY joined_on DESC LIMIT 3.",
    ],
    explanation: "SELECT name, tier, joined_on FROM customers WHERE tier IN ('prata', 'ouro') AND city IS NOT NULL ORDER BY joined_on DESC LIMIT 3\n\nOs clientes mais novos são os de cadastro mais recente, por isso joined_on DESC. O WHERE garante que só os níveis certos, com cidade, entrem no ranking.",
    commonErrors: [
      { solution: "SELECT name, tier, joined_on FROM customers WHERE tier IN ('prata', 'ouro') AND city IS NOT NULL ORDER BY joined_on LIMIT 3", message: 'Em ordem crescente vieram os clientes mais antigos. Os mais novos têm o joined_on mais recente: use DESC.' },
    ],
  },
  'sql-order-by-m4-e4': {
    skills: ['sql.limit', 'sql.ties', 'sql.dates'],
    hints: [
      'Filtre o mês de maio, ordene como o cronista lê e descubra quantas linhas a 1ª página ocupa.',
      'Paginação usa LIMIT para o tamanho da página e OFFSET para pular as páginas anteriores.',
      'Com páginas de 5, a 2ª página pula 5 linhas: ORDER BY sale_date, sale_id LIMIT 5 OFFSET ...',
    ],
    explanation: "SELECT sale_id, sale_date, total FROM sales WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01' ORDER BY sale_date, sale_id LIMIT 5 OFFSET 5\n\nA página n começa depois de (n - 1) x 5 linhas, então a 2ª página usa OFFSET 5. O desempate por sale_id garante que nenhuma venda pule de página entre consultas.",
    commonErrors: [
      { solution: "SELECT sale_id, sale_date, total FROM sales WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01' ORDER BY sale_date, sale_id LIMIT 5 OFFSET 10", message: 'OFFSET 10 pula duas páginas e mostra a 3ª. Para a 2ª página, pule só a primeira, ou seja, 5 linhas.' },
      { solution: "SELECT sale_id, sale_date, total FROM sales WHERE sale_date >= '2026-05-01' AND sale_date < '2026-06-01' ORDER BY sale_date, sale_id LIMIT 5", message: 'Essa é a 1ª página. Use OFFSET para pular as 5 vendas que já foram lidas.' },
    ],
  },
  'sql-order-by-m4-e5': {
    skills: ['sql.ties', 'sql.limit', 'sql.order-by'],
    hints: [
      'Dois filtros (data a partir de abril e quantidade mínima) e um ranking com regra de desempate.',
      'O desempate entra como segundo critério do ORDER BY: entre totais iguais, a data mais recente primeiro.',
      "WHERE sale_date >= '2026-04-01' AND quantity >= 3 ORDER BY total DESC, sale_date DESC LIMIT 5.",
    ],
    explanation: "SELECT sale_id, sale_date, quantity, total FROM sales WHERE sale_date >= '2026-04-01' AND quantity >= 3 ORDER BY total DESC, sale_date DESC LIMIT 5\n\nComo há vendas com o mesmo total, só o segundo critério define a ordem entre elas. Venda mais recente é a de data maior, por isso sale_date DESC.",
    commonErrors: [
      { solution: "SELECT sale_id, sale_date, quantity, total FROM sales WHERE sale_date >= '2026-04-01' AND quantity >= 3 ORDER BY total DESC, sale_date LIMIT 5", message: 'No empate, a venda mais antiga ficou na frente. A mais recente tem a data maior: use sale_date DESC no desempate.' },
    ],
  },
  'sql-order-by-m5-e1': {
    skills: ['sql.order-by', 'sql.null-filter'],
    hints: [
      'Os clientes sem cidade têm city NULL. Veja onde eles aparecem numa ordenação comum.',
      'No PostgreSQL, NULL fica no fim da ordem crescente. NULLS FIRST, escrito logo depois da coluna, leva os vazios para o topo.',
      'ORDER BY city NULLS FIRST, name.',
    ],
    explanation: 'SELECT name, city FROM customers ORDER BY city NULLS FIRST, name\n\nO PostgreSQL trata NULL como maior que qualquer valor, então na ordem crescente os vazios ficariam no fim. NULLS FIRST inverte só isso, e name desempata dentro de cada cidade e também entre os sem cidade.',
    commonErrors: [
      { solution: 'SELECT name, city FROM customers ORDER BY city, name', message: 'Na ordem crescente do PostgreSQL os NULL vão para o fim. Use NULLS FIRST depois de city para trazê-los ao topo.' },
      { solution: 'SELECT name, city FROM customers ORDER BY city DESC, name', message: 'DESC traz os NULL para cima, mas inverte as cidades também. Mantenha a ordem alfabética e use NULLS FIRST.' },
    ],
  },
  'sql-order-by-m5-e2': {
    skills: ['sql.ties', 'sql.limit', 'sql.dates'],
    hints: [
      'Muitas vendas de abril têm a quantidade máxima, então só o critério principal não decide quem entra no top 3.',
      'Acrescente um segundo critério no ORDER BY para desempatar, também em ordem decrescente.',
      "Filtre abril e use ORDER BY quantity DESC, total DESC LIMIT 3.",
    ],
    explanation: "SELECT sale_id, quantity, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY quantity DESC, total DESC LIMIT 3\n\nSem o desempate, o banco escolheria arbitrariamente 3 das vendas de 5 unidades. Com total DESC, ficam as de maior valor entre elas.",
    commonErrors: [
      { solution: "SELECT sale_id, quantity, total FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' ORDER BY quantity DESC, total LIMIT 3", message: 'O desempate ficou crescente e vieram as vendas de 5 unidades com menor total. Use total DESC no desempate.' },
    ],
  },
  'sql-order-by-m5-e3': {
    skills: ['sql.order-by'],
    hints: [
      'As duas colunas da ordenação precisam estar invertidas: categoria e preço.',
      'O DESC vale só para a coluna imediatamente antes dele. Cada critério precisa do seu.',
      'Escreva DESC depois de category e também depois de unit_price.',
    ],
    explanation: 'SELECT category, name, unit_price FROM products ORDER BY category DESC, unit_price DESC\n\nORDER BY category, unit_price DESC deixaria category em ordem crescente. Cada coluna do ORDER BY tem sua própria direção, e o padrão é ASC.',
    commonErrors: [
      { solution: 'SELECT category, name, unit_price FROM products ORDER BY category, unit_price DESC', message: 'O DESC só se aplicou a unit_price e as categorias ficaram de A a Z. Escreva DESC também depois de category.' },
      { solution: 'SELECT category, name, unit_price FROM products ORDER BY category DESC, unit_price', message: 'As categorias estão certas, mas dentro delas a lista começa pelo mais barato. unit_price também precisa de DESC.' },
    ],
  },
  'sql-order-by-m5-e4': {
    skills: ['sql.order-by', 'sql.expressions', 'sql.alias'],
    hints: [
      'O filtro é sobre o preço depois do imposto, e há produtos que só passam de 100 depois dele.',
      'O WHERE é avaliado antes do SELECT e não conhece o alias, então repita a expressão no WHERE. O ORDER BY pode usar o alias.',
      'Use WHERE unit_price * 1.10 > 100 e ORDER BY preco_com_imposto.',
    ],
    explanation: 'SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE unit_price * 1.10 > 100 ORDER BY preco_com_imposto\n\nO WHERE precisa da expressão completa porque o alias ainda não existe nessa etapa. Filtrar por unit_price > 100 deixaria de fora produtos que só passam de 100 com o imposto.',
    commonErrors: [
      { solution: 'SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE unit_price > 100 ORDER BY preco_com_imposto', message: 'O filtro olhou o preço sem imposto e deixou de fora quem passa de 100 só depois dos 10%. Filtre pela expressão com imposto.' },
      { solution: 'SELECT name, ROUND(unit_price * 1.10, 2) AS preco_com_imposto FROM products WHERE unit_price * 1.10 > 100 ORDER BY preco_com_imposto DESC', message: 'A lista deve ir do mais barato para o mais caro. Tire o DESC.' },
    ],
  },
  'sql-order-by-m5-e5': {
    skills: ['sql.limit', 'sql.order-by'],
    hints: [
      'A 2ª página do ranking começa logo depois da 5ª posição.',
      'OFFSET diz quantas linhas pular. Para começar na posição 6, pule exatamente as 5 anteriores.',
      'WHERE store_id = 6 ORDER BY total DESC LIMIT 5 OFFSET 5.',
    ],
    explanation: 'SELECT sale_id, total FROM sales WHERE store_id = 6 ORDER BY total DESC LIMIT 5 OFFSET 5\n\nOFFSET conta linhas puladas, não a posição inicial: OFFSET 5 pula as posições 1 a 5 e começa na 6. OFFSET 6 pularia a 6ª posição.',
    commonErrors: [
      { solution: 'SELECT sale_id, total FROM sales WHERE store_id = 6 ORDER BY total DESC LIMIT 5 OFFSET 6', message: 'OFFSET 6 pula seis linhas e a 6ª posição some. OFFSET é a quantidade de linhas puladas, não a posição em que a página começa.' },
      { solution: 'SELECT sale_id, total FROM sales WHERE store_id = 6 ORDER BY total DESC LIMIT 10 OFFSET 5', message: 'LIMIT é o tamanho da página, não a última posição. Para as posições 6 a 10, pegue 5 linhas.' },
    ],
  },
} satisfies AidMap
