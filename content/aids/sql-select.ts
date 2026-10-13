import type { AidMap } from '../types.ts'

export default {
  'sql-select-m1-e1': {
    skills: ['sql.select'],
    hints: [
      'Toda a informação pedida mora numa tabela só. Qual tabela do dataset guarda as mercadorias?',
      'Um SELECT lista as colunas que você quer ver, separadas por vírgula, e o FROM diz de qual tabela elas vêm.',
      'A estrutura é SELECT coluna_1, coluna_2 FROM tabela. Confira na lista de tabelas o nome exato da coluna de preço unitário.',
    ],
    explanation: 'SELECT name, unit_price FROM products\n\nO SELECT escolhe as colunas e o FROM indica a tabela. Sem WHERE, todas as linhas de products aparecem, que é o que o tesoureiro pediu: a lista completa.',
    commonErrors: [
      { solution: 'SELECT * FROM products', message: 'O SELECT * traz todas as colunas da tabela. A missão pede só duas: o nome e o preço unitário, nessa ordem.' },
    ],
  },
  'sql-select-m1-e2': {
    skills: ['sql.select'],
    hints: [
      'Agora o pedido é sobre pessoas que vendem, não sobre mercadorias. Procure a tabela certa.',
      'O enunciado já dá o nome de uma das colunas (hired_on). A outra é o nome do vendedor.',
      'Siga o mesmo molde do exercício anterior: SELECT duas colunas FROM a tabela de vendedores.',
    ],
    explanation: 'SELECT name, hired_on FROM sellers\n\nMesmo padrão do inventário, em outra tabela: projetar só as colunas pedidas, na ordem pedida.',
  },
  'sql-select-m1-e3': {
    skills: ['sql.select'],
    hints: [
      'Cada venda é uma linha de uma tabela própria. Os quatro nomes de coluna já estão no enunciado.',
      'Quando o enunciado nomeia as colunas, copie esses nomes exatamente e na mesma ordem.',
      'SELECT sale_id, sale_date, ... FROM a tabela de vendas. Não precisa de filtro: são todas as vendas.',
    ],
    explanation: 'SELECT sale_id, sale_date, quantity, total FROM sales\n\nQuatro colunas, na ordem do enunciado, de todas as linhas da tabela sales.',
    commonErrors: [
      { solution: 'SELECT sale_id, sale_date, quantity FROM sales', message: 'Falta uma coluna: além de sale_id, sale_date e quantity, o tesoureiro quer o total de cada venda.' },
    ],
  },
  'sql-select-m1-e4': {
    skills: ['sql.select', 'sql.alias'],
    hints: [
      'Os dados são os mesmos do inventário. O que muda é o nome que cada coluna recebe no resultado.',
      'Um alias renomeia uma coluna só na saída da consulta, sem mudar a tabela. Ele vem depois da coluna, com AS.',
      'Escreva cada coluna como coluna_original AS novo_nome, por exemplo name AS produto, e repita para categoria e preço.',
    ],
    explanation: 'SELECT name AS produto, category AS categoria, unit_price AS preco FROM products\n\nO AS dá um apelido à coluna no resultado. Os apelidos ajudam quem lê o relatório, e a tabela original continua com os nomes em inglês.',
  },
  'sql-select-m1-e5': {
    skills: ['sql.expressions', 'sql.alias'],
    hints: [
      'A etiqueta é um texto montado a partir de duas colunas e de alguns caracteres fixos: espaço e parênteses.',
      'O operador || junta textos. Textos fixos vão entre aspas simples, como \' (\'.',
      'Monte a expressão em pedaços: name || \' (\' || category || \')\', e dê a ela o alias etiqueta.',
    ],
    explanation: "SELECT product_id, name || ' (' || category || ')' AS etiqueta FROM products\n\nCada || cola o próximo pedaço. Os parênteses e o espaço entram como textos literais entre aspas simples. Sem o alias, a coluna sairia com um nome automático.",
    commonErrors: [
      { solution: "SELECT product_id, name || '(' || category || ')' AS etiqueta FROM products", message: "Quase: falta o espaço antes do parêntese. O formato pedido é 'Nome (Categoria)', com um espaço entre o nome e o '('." },
    ],
  },
  'sql-select-m2-e1': {
    skills: ['sql.select'],
    hints: [
      'O censo é sobre as lojas, então a resposta vem da tabela que guarda as lojas do reino.',
      'Basta projetar três colunas com SELECT, na ordem pedida: nome, cidade e região.',
      'Use SELECT name, city, ... FROM stores, completando com a coluna de região.',
    ],
    explanation: 'SELECT name, city, region FROM stores\n\nUm SELECT simples com as três colunas, na ordem do enunciado, de todas as linhas de stores.',
    commonErrors: [
      { solution: 'SELECT name, city FROM stores', message: 'Falta a região. O conselho pediu nome, cidade e região de cada loja.' },
    ],
  },
  'sql-select-m2-e2': {
    skills: ['sql.distinct'],
    hints: [
      'Vários produtos dividem a mesma categoria. Se você só listar a coluna category, verá repetições.',
      'A palavra-chave DISTINCT logo depois do SELECT remove as linhas repetidas do resultado.',
      'Escreva SELECT DISTINCT seguido da coluna de categoria, a partir da tabela products.',
    ],
    explanation: 'SELECT DISTINCT category FROM products\n\nO DISTINCT elimina linhas duplicadas do resultado. Sem ele, cada categoria apareceria uma vez para cada produto que pertence a ela.',
    commonErrors: [
      { solution: 'SELECT category FROM products', message: 'Assim cada categoria aparece uma vez por produto. Use DISTINCT para mostrar cada categoria uma única vez.' },
    ],
  },
  'sql-select-m2-e3': {
    skills: ['sql.distinct'],
    hints: [
      'A região é um atributo das lojas, e mais de uma loja pode ficar na mesma região.',
      'Para ver cada valor uma vez só, use DISTINCT sobre a coluna desejada.',
      'O molde é SELECT DISTINCT region FROM ..., apontando para a tabela das lojas.',
    ],
    explanation: 'SELECT DISTINCT region FROM stores\n\nComo há regiões com mais de uma loja, o DISTINCT é o que garante que cada região apareça só uma vez.',
    commonErrors: [
      { solution: 'SELECT region FROM stores', message: 'Há regiões com mais de uma loja, então elas se repetem. Acrescente DISTINCT para listar cada região uma vez.' },
    ],
  },
  'sql-select-m2-e4': {
    skills: ['sql.distinct'],
    hints: [
      'O que interessa são os pares loja e vendedor que aparecem nas vendas, não as vendas em si.',
      'O DISTINCT vale para a linha inteira: com duas colunas, ele remove pares repetidos.',
      'Use SELECT DISTINCT store_id, seller_id FROM sales. Não é preciso um DISTINCT para cada coluna.',
    ],
    explanation: 'SELECT DISTINCT store_id, seller_id FROM sales\n\nCom várias colunas, o DISTINCT compara a combinação completa: um par só some se loja e vendedor forem iguais aos de outra linha.',
    commonErrors: [
      { solution: 'SELECT store_id, seller_id FROM sales', message: 'Assim aparece um par por venda, com muitas repetições. O DISTINCT antes das colunas deixa só as combinações únicas.' },
    ],
  },
  'sql-select-m2-e5': {
    skills: ['sql.distinct', 'sql.null-logic'],
    hints: [
      'O cruzamento é entre duas colunas da tabela customers, e algumas cidades estão vazias.',
      'DISTINCT sobre duas colunas devolve cada combinação uma vez, e trata os NULL como iguais entre si.',
      'SELECT DISTINCT city, tier FROM customers já resolve: não filtre os clientes sem cidade, eles formam combinações válidas.',
    ],
    explanation: 'SELECT DISTINCT city, tier FROM customers\n\nO DISTINCT considera o par (city, tier). Para ele, dois NULL contam como o mesmo valor, então cada combinação com cidade vazia aparece uma vez, como o enunciado pede.',
    commonErrors: [
      { solution: 'SELECT DISTINCT city, tier FROM customers WHERE city IS NOT NULL', message: 'O enunciado diz que cadastros sem cidade também formam uma combinação. Não filtre os NULL: o DISTINCT já agrupa os vazios.' },
      { solution: 'SELECT DISTINCT city FROM customers', message: 'Falta o nível. A combinação pedida é cidade e tier, então as duas colunas entram depois do DISTINCT.' },
    ],
  },
  'sql-select-m3-e1': {
    skills: ['sql.expressions', 'sql.alias'],
    hints: [
      'O novo preço sai do unit_price de cada produto. Não existe coluna pronta com o imposto.',
      'Você pode fazer contas dentro do SELECT e dar um nome ao resultado com AS.',
      'Somar 10% é o mesmo que multiplicar por 1.10: unit_price * 1.10 AS preco_com_imposto.',
    ],
    explanation: 'SELECT product_id, name, unit_price * 1.10 AS preco_com_imposto FROM products\n\nUma expressão no SELECT cria uma coluna calculada linha a linha. Multiplicar por 1.10 soma os 10% ao preço original.',
    commonErrors: [
      { solution: 'SELECT product_id, name, unit_price * 0.10 AS preco_com_imposto FROM products', message: 'unit_price * 0.10 é só o valor do imposto. O preço com imposto é o preço original mais esses 10%.' },
    ],
  },
  'sql-select-m3-e2': {
    skills: ['sql.expressions', 'sql.alias'],
    hints: [
      'A tabela sales guarda, em cada venda, a quantidade e o preço unitário praticado.',
      'Uma coluna calculada multiplica duas colunas da mesma linha e recebe um nome com AS.',
      'Mostre sale_id, total e quantity * unit_price com o alias valor_calculado.',
    ],
    explanation: 'SELECT sale_id, total, quantity * unit_price AS valor_calculado FROM sales\n\nA conta é feita em cada linha com os valores daquela venda, o que permite comparar lado a lado o total registrado e o recalculado.',
    commonErrors: [
      { solution: 'SELECT sale_id, total, quantity * total AS valor_calculado FROM sales', message: 'O recálculo multiplica a quantidade pelo preço de uma unidade (unit_price). O total já é o valor da venda inteira.' },
    ],
  },
  'sql-select-m3-e3': {
    skills: ['sql.expressions', 'sql.cast'],
    hints: [
      'O preço promocional é o unit_price com 20% a menos, e o resultado precisa de 2 casas decimais.',
      'Pagar 80% do preço dá o desconto de 20%. A função ROUND(valor, 2) arredonda para 2 casas.',
      'Envolva a conta no ROUND: ROUND(unit_price * 0.80, 2) AS preco_promocional.',
    ],
    explanation: 'SELECT name, unit_price, ROUND(unit_price * 0.80, 2) AS preco_promocional FROM products\n\nTirar 20% é o mesmo que ficar com 80% do preço. O ROUND com segundo argumento 2 limita o resultado a duas casas decimais.',
    commonErrors: [
      { solution: 'SELECT name, unit_price, ROUND(unit_price * 0.20, 2) AS preco_promocional FROM products', message: 'unit_price * 0.20 é o valor do desconto, não o preço final. Com 20% de desconto, o cliente paga 80% do preço.' },
    ],
  },
  'sql-select-m3-e4': {
    skills: ['sql.expressions', 'sql.cast'],
    hints: [
      'A comissão é calculada sobre o total de cada venda, que está na tabela sales.',
      'Calcule 7% multiplicando por 0.07 e use ROUND(..., 2) para deixar 2 casas decimais.',
      'A coluna nova fica assim: ROUND(total * 0.07, 2) AS comissao, ao lado de sale_id e seller_id.',
    ],
    explanation: 'SELECT sale_id, seller_id, ROUND(total * 0.07, 2) AS comissao FROM sales\n\n7% é 0.07. A conta é feita por venda e o ROUND garante centavos, sem casas decimais sobrando.',
    commonErrors: [
      { solution: 'SELECT sale_id, seller_id, ROUND(total * 0.7, 2) AS comissao FROM sales', message: '0.7 é 70%, não 7%. Em decimal, 7% se escreve 0.07.' },
    ],
  },
  'sql-select-m3-e5': {
    skills: ['sql.expressions', 'sql.cast', 'sql.alias'],
    hints: [
      'São duas colunas calculadas a partir do mesmo total de cada venda: o imposto e o total com imposto.',
      'Cada expressão do SELECT ganha seu próprio ROUND e seu próprio alias, separadas por vírgula.',
      'O imposto é total * 0.10 e o total com imposto é total * 1.10, cada um dentro de ROUND(..., 2).',
    ],
    explanation: 'SELECT sale_id, total, ROUND(total * 0.10, 2) AS imposto, ROUND(total * 1.10, 2) AS total_com_imposto FROM sales\n\nO imposto é só a parcela de 10%; o total com imposto é o original mais essa parcela, ou seja, 110%. Cada coluna calculada precisa do seu próprio arredondamento e alias.',
    commonErrors: [
      { solution: 'SELECT sale_id, total, ROUND(total * 0.10, 2) AS imposto, ROUND(total * 0.10, 2) AS total_com_imposto FROM sales', message: 'O total com imposto repete o valor do imposto. Ele deve ser o total original mais os 10%, ou seja, total * 1.10.' },
    ],
  },
  'sql-select-m4-e1': {
    skills: ['sql.expressions', 'sql.alias'],
    hints: [
      'Uma caixa tem 6 unidades de um mesmo produto, e o preço de uma unidade está em products.',
      'Multiplique a coluna de preço por um número fixo e nomeie o resultado com AS.',
      'A coluna nova é unit_price * 6, com o alias preco_caixa, depois de name e unit_price.',
    ],
    explanation: 'SELECT name, unit_price, unit_price * 6 AS preco_caixa FROM products\n\nMultiplicar uma coluna por uma constante cria uma coluna calculada para cada produto. O alias deixa claro o que ela representa.',
    commonErrors: [
      { solution: 'SELECT name, unit_price, unit_price + 6 AS preco_caixa FROM products', message: 'Somar 6 aumenta o preço em 6 moedas. Uma caixa com 6 unidades custa 6 vezes o preço unitário.' },
    ],
  },
  'sql-select-m4-e2': {
    skills: ['sql.expressions', 'sql.cast', 'sql.alias'],
    hints: [
      'As duas colunas novas partem do unit_price: primeiro o custo, depois o que sobra do preço.',
      'O custo é 60% do preço (multiplique por 0.60), e a margem é o preço menos esse custo. Cada uma leva ROUND(..., 2).',
      'Monte ROUND(unit_price * 0.60, 2) AS custo e ROUND(unit_price - unit_price * 0.60, 2) AS margem.',
    ],
    explanation: 'SELECT name, unit_price, ROUND(unit_price * 0.60, 2) AS custo, ROUND(unit_price - unit_price * 0.60, 2) AS margem FROM products\n\nO alias custo não pode ser reutilizado no mesmo SELECT, por isso a margem repete a conta do custo. Se o custo é 60%, a margem corresponde aos 40% restantes.',
    commonErrors: [
      { solution: 'SELECT name, unit_price, ROUND(unit_price * 0.60, 2) AS custo, ROUND(unit_price * 0.60, 2) AS margem FROM products', message: 'A margem está igual ao custo. Ela é o preço menos o custo, ou seja, o que sobra depois de tirar os 60%.' },
    ],
  },
  'sql-select-m4-e3': {
    skills: ['sql.expressions', 'sql.cast'],
    hints: [
      'O frete tem duas partes: uma que depende da quantity e outra que depende do total da venda.',
      'Some as duas parcelas numa só expressão: valor por unidade vezes a quantidade, mais o percentual do total. Arredonde com ROUND(..., 2).',
      'A expressão segue o molde ROUND(quantity * 2.50 + total * ..., 2) AS frete, com 5% escrito em decimal.',
    ],
    explanation: 'SELECT sale_id, quantity, total, ROUND(quantity * 2.50 + total * 0.05, 2) AS frete FROM sales\n\nAs multiplicações são feitas antes da soma, então a expressão já soma as duas parcelas do frete sem precisar de parênteses extras.',
    commonErrors: [
      { solution: 'SELECT sale_id, quantity, total, ROUND(quantity * 2.50, 2) AS frete FROM sales', message: 'Falta a segunda parte do frete: além de 2.50 por unidade, entram 5% do total da venda.' },
      { solution: 'SELECT sale_id, quantity, total, ROUND(2.50 + total * 0.05, 2) AS frete FROM sales', message: 'O 2.50 é por unidade transportada: ele precisa ser multiplicado pela quantity da venda.' },
    ],
  },
  'sql-select-m4-e4': {
    skills: ['sql.expressions', 'sql.cast'],
    hints: [
      'Primeiro descubra o total com frete; o custo por unidade é esse mesmo valor dividido pela quantity.',
      'Use parênteses para que a divisão aconteça sobre a soma inteira, e não só sobre a última parcela.',
      'O custo por unidade fica como ROUND((total + quantity * 2.50 + total * 0.05) / quantity, 2).',
    ],
    explanation: 'SELECT sale_id, ROUND(total + quantity * 2.50 + total * 0.05, 2) AS total_com_frete, ROUND((total + quantity * 2.50 + total * 0.05) / quantity, 2) AS custo_por_unidade FROM sales\n\nA divisão tem precedência sobre a soma. Sem os parênteses, só a última parcela seria dividida pela quantidade, e o custo por unidade sairia errado.',
    commonErrors: [
      { solution: 'SELECT sale_id, ROUND(total + quantity * 2.50 + total * 0.05, 2) AS total_com_frete, ROUND(total + quantity * 2.50 + total * 0.05 / quantity, 2) AS custo_por_unidade FROM sales', message: 'Sem parênteses, a divisão vale só para total * 0.05. Coloque a soma inteira entre parênteses antes de dividir pela quantity.' },
    ],
  },
  'sql-select-m4-e5': {
    skills: ['sql.expressions', 'sql.text-functions'],
    hints: [
      "A etiqueta mistura texto fixo ('Venda ', ': ', ' un. do produto ') com três colunas de sales.",
      'O operador || junta textos e números em sequência. Os pedaços fixos ficam entre aspas simples, com os espaços incluídos.',
      "Comece com 'Venda ' || sale_id || ': ' || quantity e continue colando o resto até o product_id.",
    ],
    explanation: "SELECT sale_id, 'Venda ' || sale_id || ': ' || quantity || ' un. do produto ' || product_id AS etiqueta FROM sales\n\nO || converte os números em texto e cola os pedaços na ordem. Os espaços dentro dos textos fixos são parte do formato, então precisam estar dentro das aspas.",
    commonErrors: [
      { solution: "SELECT sale_id, 'Venda ' || sale_id || ': ' || quantity || ' un. do produto ' || sale_id AS etiqueta FROM sales", message: 'O número no fim da etiqueta é o do produto vendido. Troque o último sale_id pela coluna product_id.' },
      { solution: "SELECT sale_id, 'Venda' || sale_id || ':' || quantity || 'un. do produto' || product_id AS etiqueta FROM sales", message: "Faltam os espaços. Eles fazem parte dos textos fixos: 'Venda ', ': ' e ' un. do produto '." },
    ],
  },
  'sql-select-m5-e1': {
    skills: ['sql.expressions', 'sql.cast'],
    hints: [
      'A conta é quantity dividido por 4, mas quantity é inteiro e o resultado precisa de casas decimais.',
      'No PostgreSQL, inteiro dividido por inteiro dá inteiro. Basta um dos lados ser decimal para a divisão manter as casas.',
      'Troque o divisor 4 por 4.0 (ou converta quantity para numeric) e dê o alias caixas.',
    ],
    explanation: 'SELECT sale_id, quantity, quantity / 4.0 AS caixas FROM sales\n\nCom 4.0 o divisor é decimal, então a divisão também é decimal: 3 / 4.0 = 0.75. Com 4, a divisão inteira jogaria fora a parte decimal e 3 / 4 daria 0.',
    commonErrors: [
      { solution: 'SELECT sale_id, quantity, quantity / 4 AS caixas FROM sales', message: 'quantity / 4 é uma divisão entre inteiros e descarta a parte decimal (3 / 4 vira 0). Use um divisor decimal, como 4.0.' },
    ],
  },
  'sql-select-m5-e2': {
    skills: ['sql.expressions', 'sql.cast'],
    hints: [
      'Primeiro o produto perde 5 moedas; o imposto de 10% incide sobre esse valor já descontado.',
      'Multiplicação vem antes da subtração. Use parênteses para forçar a subtração a acontecer primeiro.',
      'A estrutura é ROUND((unit_price - 5) * ..., 2) AS preco_final, com o fator do imposto no lugar dos pontos.',
    ],
    explanation: 'SELECT name, unit_price, ROUND((unit_price - 5) * 1.10, 2) AS preco_final FROM products\n\nOs parênteses fazem o desconto acontecer antes do imposto. Sem eles, o SQL calcularia 5 * 1.10 primeiro e subtrairia 5.50 do preço cheio.',
    commonErrors: [
      { solution: 'SELECT name, unit_price, ROUND(unit_price - 5 * 1.10, 2) AS preco_final FROM products', message: 'Sem parênteses, a multiplicação vem primeiro: você tirou 5.50 do preço e não aplicou o imposto. Coloque unit_price - 5 entre parênteses.' },
      { solution: 'SELECT name, unit_price, ROUND(unit_price * 1.10 - 5, 2) AS preco_final FROM products', message: 'Aqui o imposto foi aplicado antes do desconto. A ordem pedida é descontar 5 moedas primeiro e só depois somar 10%.' },
    ],
  },
  'sql-select-m5-e3': {
    skills: ['sql.expressions', 'sql.cast'],
    hints: [
      'O unit_price já é o preço base mais 10%. Você precisa voltar ao preço base.',
      'Se o preço base vezes 1.10 deu unit_price, a operação inversa da multiplicação é a divisão.',
      'Divida unit_price pelo mesmo fator que foi multiplicado e arredonde com ROUND(..., 2).',
    ],
    explanation: 'SELECT name, unit_price, ROUND(unit_price / 1.10, 2) AS preco_sem_imposto FROM products\n\nSe preço_final = base * 1.10, então base = preço_final / 1.10. Multiplicar por 0.90 tira 10% do preço final, que é mais do que o imposto somado sobre a base.',
    commonErrors: [
      { solution: 'SELECT name, unit_price, ROUND(unit_price * 0.90, 2) AS preco_sem_imposto FROM products', message: 'Tirar 10% do preço final não desfaz um acréscimo de 10%: os 10% de agora incidem sobre um valor maior. Divida pelo fator 1.10.' },
    ],
  },
  'sql-select-m5-e4': {
    skills: ['sql.text-functions', 'sql.null-logic'],
    hints: [
      'Alguns clientes têm city vazia (NULL). Veja o que acontece com a etiqueta deles se você usar ||.',
      'Qualquer || com NULL vira NULL. CONCAT_WS junta textos com um separador e pula os NULL.',
      "Use CONCAT_WS(' - ', name, city): o separador vem primeiro, depois os textos na ordem.",
    ],
    explanation: "SELECT customer_id, CONCAT_WS(' - ', name, city) AS etiqueta FROM customers\n\nCONCAT_WS ignora argumentos NULL e também não coloca o separador para eles, então quem não tem cidade recebe só o nome. Com name || ' - ' || city, essas etiquetas ficariam NULL.",
    commonErrors: [
      { solution: "SELECT customer_id, name || ' - ' || city AS etiqueta FROM customers", message: 'Para clientes sem cidade, name || ... || NULL resulta em NULL e a etiqueta fica vazia. Use uma função que ignore os NULL, como CONCAT_WS.' },
      { solution: "SELECT customer_id, CONCAT(name, ' - ', city) AS etiqueta FROM customers", message: "CONCAT ignora o NULL, mas mantém o separador: quem não tem cidade fica com 'Nome - '. O CONCAT_WS só coloca o separador entre valores existentes." },
    ],
  },
  'sql-select-m5-e5': {
    skills: ['sql.expressions', 'sql.cast'],
    hints: [
      'Pense em duas fatias tiradas da mesma base: cada desconto é medido no valor cheio de cada linha.',
      'Subtraia do total as duas parcelas, cada uma calculada como total vezes o seu percentual.',
      'O molde é ROUND(total - total * 0.10 - total * ..., 2) AS valor_liquido, com a comissão em decimal.',
    ],
    explanation: 'SELECT sale_id, total, ROUND(total - total * 0.10 - total * 0.07, 2) AS valor_liquido FROM sales\n\nAs duas parcelas usam o total original, o que equivale a ficar com 83% do total. Aplicar um percentual sobre o resultado do outro (total * 0.90 * 0.93) daria um líquido maior que o correto.',
    commonErrors: [
      { solution: 'SELECT sale_id, total, ROUND(total * 0.90 * 0.93, 2) AS valor_liquido FROM sales', message: 'Assim a comissão é calculada sobre o valor já sem imposto. O enunciado diz que os dois percentuais incidem sobre o mesmo total original.' },
    ],
  },
} satisfies AidMap
