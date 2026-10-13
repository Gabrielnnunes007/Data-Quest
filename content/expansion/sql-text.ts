import type { NewStage } from './helpers.ts'

const K = 'kingdom'
const G = 'gatekeeper'

const stage: NewStage = {
  id: 'sql-text',
  name: 'TEXTO E CONVERSÃO',
  subtitle: 'O Scriptório das Letras Gastas',
  description: 'Transforme textos e tipos: maiúsculas e minúsculas, TRIM, SUBSTRING, LENGTH, concatenação, CAST e ROUND.',
  narrative: 'No Scriptório de Eldoria, os copistas reescrevem cada registro à mão. Nomes chegam com espaços sobrando, códigos misturam letras e números, datas viram texto. Quem domina as funções de texto decide como o reino lê os próprios arquivos.',
  artKey: 'book',
  published: true,
  xpReward: 80,
  coinReward: 30,
  missions: [
    {
      title: 'A Mesa dos Copistas',
      briefing: 'O mestre copista entrega a primeira pilha de fichas. Cada função do scriptório tem um uso: erguer letras, medir palavras, recortar códigos e trocar o tipo de um valor. Aprenda uma de cada vez.',
      difficulty: 'easy',
      exercises: [
        {
          dataset: K,
          prompt: 'As placas das lojas são pintadas em letras maiúsculas. Para cada loja, mostre name e a cidade escrita toda em maiúsculas (cidade).',
          expectedColumns: ['name', 'cidade'],
          solution: 'SELECT name, UPPER(city) AS cidade FROM stores',
          skills: ['sql.text-functions', 'sql.alias'],
          hints: [
            'A cidade de cada loja está na coluna city de stores. Só a forma de escrever muda, o conteúdo é o mesmo.',
            'Existe uma função que devolve o texto com todas as letras em maiúsculas, e outra que faz o contrário.',
            'Aplique UPPER(city) e dê o alias cidade ao resultado, ao lado de name.',
          ],
          explanation: 'SELECT name, UPPER(city) AS cidade\nFROM stores\n\nUPPER devolve uma cópia do texto em maiúsculas sem alterar o que está gravado na tabela. LOWER faz o caminho inverso, e as duas são úteis para comparar textos sem depender de como foram digitados.',
          commonErrors: [
            { solution: 'SELECT name, LOWER(city) AS cidade FROM stores', message: 'LOWER converte para minúsculas. As placas pedem maiúsculas: a função certa é UPPER.' },
          ],
        },
        {
          dataset: K,
          prompt: "O ferreiro grava o nome de cada arma na lâmina e cobra por letra. Para os produtos da categoria 'Armas', mostre name e a quantidade de caracteres do nome (tamanho), contando os espaços.",
          expectedColumns: ['name', 'tamanho'],
          solution: "SELECT name, LENGTH(name) AS tamanho FROM products WHERE category = 'Armas'",
          skills: ['sql.text-functions', 'sql.where'],
          hints: [
            'Você precisa medir o texto da coluna name, mas só das linhas da categoria Armas.',
            'LENGTH(texto) devolve o número de caracteres, e espaços também contam como caracteres.',
            "Use LENGTH(name) AS tamanho no SELECT e filtre com WHERE category = 'Armas'.",
          ],
          explanation: "SELECT name, LENGTH(name) AS tamanho\nFROM products\nWHERE category = 'Armas'\n\nLENGTH conta todos os caracteres, incluindo espaços e letras acentuadas (cada uma conta como 1). O filtro do WHERE continua funcionando como antes: a função só é aplicada às linhas que sobraram.",
          commonErrors: [
            { solution: "SELECT name, LENGTH(category) AS tamanho FROM products WHERE category = 'Armas'", message: "A medida está sendo feita na categoria, que é sempre 'Armas' e tem 5 letras. O ferreiro cobra pelo nome do produto: meça name." },
          ],
        },
        {
          dataset: G,
          prompt: "No Arquivo do Sul, cada cliente tem um código antigo no formato 'S-101'. Para cada cliente, mostre customer_id, legacy_code e só a parte numérica do código (numero), ou seja, tudo a partir do terceiro caractere, ainda como texto.",
          expectedColumns: ['customer_id', 'legacy_code', 'numero'],
          solution: 'SELECT customer_id, legacy_code, SUBSTRING(legacy_code FROM 3) AS numero FROM customers',
          skills: ['sql.text-functions'],
          hints: [
            "O código tem sempre duas posições fixas no começo: a letra S e o hífen. O número começa logo depois.",
            'SUBSTRING recorta um pedaço do texto a partir de uma posição. No SQL, a primeira posição é 1, não 0.',
            'SUBSTRING(legacy_code FROM 3) devolve tudo do terceiro caractere até o fim.',
          ],
          explanation: "SELECT customer_id, legacy_code,\n       SUBSTRING(legacy_code FROM 3) AS numero\nFROM customers\n\nSem o FOR, SUBSTRING vai da posição inicial até o fim do texto. Como as posições começam em 1, 'S' é a 1, '-' é a 2 e o número começa na 3. A forma SUBSTRING(texto, 3) é equivalente.",
          commonErrors: [
            { solution: 'SELECT customer_id, legacy_code, SUBSTRING(legacy_code FROM 2) AS numero FROM customers', message: "Começar na posição 2 inclui o hífen: o resultado fica '-101'. As posições começam em 1, então o número começa na 3." },
          ],
        },
        {
          dataset: K,
          prompt: "No mercado de trocas só circulam moedas inteiras. Para os produtos da categoria 'Poções', mostre name, unit_price e o preço convertido para número inteiro com CAST (preco_inteiro).",
          expectedColumns: ['name', 'unit_price', 'preco_inteiro'],
          solution: "SELECT name, unit_price, CAST(unit_price AS integer) AS preco_inteiro FROM products WHERE category = 'Poções'",
          skills: ['sql.cast', 'sql.where'],
          hints: [
            'unit_price é do tipo numeric, com centavos. O pedido é trocar o tipo do valor, não apagar casas no texto.',
            'CAST(valor AS tipo) converte um valor para outro tipo. A forma curta do PostgreSQL é valor::tipo.',
            "Use CAST(unit_price AS integer) AS preco_inteiro e mantenha o filtro category = 'Poções'.",
          ],
          explanation: "SELECT name, unit_price,\n       CAST(unit_price AS integer) AS preco_inteiro\nFROM products\nWHERE category = 'Poções'\n\nNo PostgreSQL, converter numeric para integer arredonda para o inteiro mais próximo (45.50 vira 46 e 27.30 vira 27), não apenas corta os centavos. unit_price::integer faz exatamente a mesma conversão.",
          commonErrors: [
            { solution: 'SELECT name, unit_price, CAST(unit_price AS integer) AS preco_inteiro FROM products', message: "A conversão está certa, mas faltou o filtro: o mercado pediu só os produtos da categoria 'Poções'." },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: "Um copista recebeu o nome de um produto com espaços sobrando nas pontas e rodou a expressão abaixo. Que número ela devolve?",
          context: { code: { language: 'sql', source: "SELECT LENGTH(TRIM('  Mapa das Tabelas  '));" } },
          answers: [16],
          skills: ['sql.text-functions'],
          hints: [
            'Resolva de dentro para fora: primeiro o TRIM, depois o LENGTH sobre o que sobrou.',
            'TRIM remove os espaços do começo e do fim do texto, mas mantém os espaços entre as palavras.',
            "Depois do TRIM sobra 'Mapa das Tabelas'. Conte as letras das três palavras e some os dois espaços do meio.",
          ],
          explanation: "TRIM tira os dois espaços do início e os dois do fim, e sobra 'Mapa das Tabelas'. São 4 + 3 + 7 letras mais 2 espaços internos, total 16. Sem o TRIM, o LENGTH contaria também os 4 espaços das pontas e daria 20.",
          commonErrors: [
            { answer: 20, message: 'Você contou os espaços das pontas. TRIM remove os espaços do começo e do fim antes do LENGTH medir o texto.' },
            { answer: 14, message: 'TRIM não mexe nos espaços entre as palavras, só nos das pontas. Os 2 espaços internos continuam sendo contados.' },
          ],
        },
      ],
    },
    {
      title: 'Fichas Sob Medida',
      briefing: 'Os pedidos começam a chegar de todos os salões do palácio: logins para o novo registro, listas curtas, meses de venda e códigos do Arquivo do Sul. Cada ficha exige uma função diferente aplicada no lugar certo da consulta.',
      difficulty: 'easy',
      exercises: [
        {
          dataset: K,
          prompt: "O registro do palácio vai criar um login para cada cliente: o nome todo em minúsculas, com o espaço trocado por ponto (por exemplo, 'alda.ventoforte'). Complete a consulta do contexto, preenchendo a lacuna, e mostre customer_id, name e login.",
          context: { code: { language: 'sql', source: "SELECT customer_id, name,\n       ____(REPLACE(name, ' ', '.')) AS login\nFROM customers;" } },
          expectedColumns: ['customer_id', 'name', 'login'],
          solution: "SELECT customer_id, name, LOWER(REPLACE(name, ' ', '.')) AS login FROM customers",
          skills: ['sql.text-functions'],
          hints: [
            'REPLACE já cuida do espaço virar ponto. Falta só uma transformação em volta dele.',
            "O login de exemplo não tem nenhuma letra maiúscula. Qual função deixa todas as letras minúsculas?",
            "Preencha a lacuna com LOWER: LOWER(REPLACE(name, ' ', '.')).",
          ],
          explanation: "SELECT customer_id, name,\n       LOWER(REPLACE(name, ' ', '.')) AS login\nFROM customers\n\nAs funções se aninham de dentro para fora: REPLACE troca cada espaço por ponto e LOWER passa o resultado para minúsculas. A ordem poderia ser invertida, LOWER por dentro e REPLACE por fora, com o mesmo resultado.",
          commonErrors: [
            { solution: "SELECT customer_id, name, UPPER(REPLACE(name, ' ', '.')) AS login FROM customers", message: "UPPER deixa tudo em maiúsculas ('ALDA.VENTOFORTE'). O login pedido é todo em minúsculas: use LOWER." },
            { solution: "SELECT customer_id, name, LOWER(REPLACE(name, ' ', '')) AS login FROM customers", message: "Trocar o espaço por texto vazio cola o nome no sobrenome ('aldaventoforte'). O formato pede um ponto no lugar do espaço." },
          ],
        },
        {
          dataset: K,
          prompt: 'O crachá novo da guilda só cabe nomes curtos. Liste o name dos vendedores cujo nome tem no máximo 4 caracteres, em ordem alfabética.',
          expectedColumns: ['name'],
          ordered: true,
          solution: 'SELECT name FROM sellers WHERE LENGTH(name) <= 4 ORDER BY name',
          skills: ['sql.text-functions', 'sql.where', 'sql.order-by'],
          hints: [
            'O filtro não compara o nome com um valor: compara o tamanho do nome com um número.',
            'Uma função de texto pode ser usada dentro do WHERE, igual a uma coluna.',
            'WHERE LENGTH(name) <= 4 e depois ORDER BY name.',
          ],
          explanation: 'SELECT name\nFROM sellers\nWHERE LENGTH(name) <= 4\nORDER BY name\n\nO WHERE aceita qualquer expressão, inclusive o resultado de uma função. "No máximo 4" inclui o 4, por isso o operador é <=.',
          commonErrors: [
            { solution: 'SELECT name FROM sellers WHERE LENGTH(name) < 4 ORDER BY name', message: '"No máximo 4" inclui os nomes de exatamente 4 letras, como Aric e Dara. Use <= em vez de <.' },
          ],
        },
        {
          dataset: K,
          prompt: "O cronista organiza as vendas do vendedor Ivo (seller_id 9) por mês. Mostre sale_id, sale_date e o mês da venda no formato 'AAAA-MM' (mes), obtido convertendo a data para texto e ficando com os 7 primeiros caracteres. Dica: LEFT(texto, n) devolve os n primeiros caracteres.",
          expectedColumns: ['sale_id', 'sale_date', 'mes'],
          solution: 'SELECT sale_id, sale_date, LEFT(CAST(sale_date AS text), 7) AS mes FROM sales WHERE seller_id = 9',
          skills: ['sql.cast', 'sql.text-functions'],
          hints: [
            "Uma data como 2026-03-15, convertida para texto, vira '2026-03-15'. O mês está nos primeiros caracteres.",
            'Funções de texto trabalham com texto. Converta a data primeiro com CAST(... AS text) ou ::text, e só depois recorte.',
            'LEFT(CAST(sale_date AS text), 7) devolve o ano e o mês. Não esqueça o filtro do vendedor 9.',
          ],
          explanation: "SELECT sale_id, sale_date,\n       LEFT(CAST(sale_date AS text), 7) AS mes\nFROM sales\nWHERE seller_id = 9\n\nO CAST transforma a data em texto no formato ISO 'AAAA-MM-DD', e os 7 primeiros caracteres são o ano, o hífen e o mês. SUBSTRING(sale_date::text FROM 1 FOR 7) chega ao mesmo resultado.",
          commonErrors: [
            { solution: 'SELECT sale_id, sale_date, LEFT(CAST(sale_date AS text), 4) AS mes FROM sales WHERE seller_id = 9', message: "Com 4 caracteres sobra só o ano ('2026'). O formato 'AAAA-MM' tem 7 caracteres: ano, hífen e mês." },
          ],
        },
        {
          dataset: G,
          prompt: "O maior código do cadastro de clientes é 'S-112'. Liste os pedidos do Arquivo do Sul (south_orders) cujo número do código de cliente é maior que 112: mostre order_id, client_code e o número do código convertido para inteiro (numero), do menor número para o maior.",
          expectedColumns: ['order_id', 'client_code', 'numero'],
          ordered: true,
          solution: 'SELECT order_id, client_code, CAST(SUBSTRING(client_code FROM 3) AS integer) AS numero FROM south_orders WHERE CAST(SUBSTRING(client_code FROM 3) AS integer) > 112 ORDER BY numero',
          skills: ['sql.cast', 'sql.text-functions', 'sql.order-by'],
          hints: [
            "client_code é texto ('S-150'). Para comparar com 112 como número, primeiro isole os dígitos e depois troque o tipo.",
            'Combine as duas funções: SUBSTRING recorta a parte numérica e CAST(... AS integer) transforma em número.',
            'Repita CAST(SUBSTRING(client_code FROM 3) AS integer) no WHERE (com > 112) e use ORDER BY numero.',
          ],
          explanation: 'SELECT order_id, client_code,\n       CAST(SUBSTRING(client_code FROM 3) AS integer) AS numero\nFROM south_orders\nWHERE CAST(SUBSTRING(client_code FROM 3) AS integer) > 112\nORDER BY numero\n\nO alias numero não existe ainda quando o WHERE roda, por isso a expressão é repetida no filtro; no ORDER BY o alias já pode ser usado. Converter para integer garante comparação numérica, e não alfabética.',
          commonErrors: [
            { solution: 'SELECT order_id, client_code, CAST(SUBSTRING(client_code FROM 3) AS integer) AS numero FROM south_orders WHERE CAST(SUBSTRING(client_code FROM 3) AS integer) > 112', message: 'Os pedidos certos aparecem, mas sem ORDER BY a ordem não é garantida. O pedido é do menor número para o maior.' },
          ],
        },
        {
          kind: 'choice',
          prompt: "Um escrivão extraiu números de códigos com SUBSTRING e ordenou pela coluna extraída. Esperava 9, 10, 100, mas recebeu a ordem do contexto. Qual é a explicação e a correção?",
          context: { table: { caption: 'ORDER BY numero (numero = SUBSTRING(codigo FROM 3))', columns: ['codigo', 'numero'], rows: [['S-10', '10'], ['S-100', '100'], ['S-9', '9']] } },
          options: [
            'numero ainda é texto e foi ordenado caractere a caractere; converter com CAST(... AS integer) antes de ordenar resolve',
            'faltou DESC no ORDER BY; com ordem decrescente os números ficariam certos',
            'SUBSTRING começou na posição errada; usar FROM 2 resolve a ordem',
            'o ORDER BY ignora colunas calculadas e manteve a ordem de inserção da tabela',
          ],
          correct: 0,
          skills: ['sql.cast', 'sql.order-by', 'sql.interpretation'],
          hints: [
            'Repare que todos os valores de numero estão alinhados como texto e que a ordem começa por "1".',
            'Textos são comparados caractere a caractere: "10" vem antes de "9" porque "1" vem antes de "9".',
            'Para ordenar como número, o valor precisa ser do tipo número. Qual função troca o tipo?',
          ],
          explanation: "SUBSTRING devolve texto, e texto é ordenado como num dicionário: '10' e '100' começam com '1', que vem antes de '9'. Convertendo com CAST(SUBSTRING(codigo FROM 3) AS integer), a ordenação passa a ser numérica: 9, 10, 100. DESC apenas inverteria a ordem alfabética.",
          commonErrors: [
            { option: 1, message: "DESC só inverte a ordem alfabética ('9', '100', '10'). O problema é o tipo: texto não é ordenado como número." },
          ],
        },
      ],
    },
    {
      title: 'Erratas do Scriptório',
      briefing: 'Alguns copistas tiveram pressa: siglas cortadas, etiquetas que somem e comparações que não encontram nada. Corrija os erros e depois prepare as etiquetas da vitrine e da caravana de abril.',
      difficulty: 'medium',
      exercises: [
        {
          dataset: K,
          prompt: "Um copista tentou criar a sigla de 3 letras maiúsculas da cidade de cada loja ('ELD' para Eldoria), mas a consulta do contexto devolve só 2 letras. Corrija-a e mostre store_id e a sigla (sigla).",
          context: { code: { language: 'sql', source: 'SELECT store_id, UPPER(SUBSTRING(city, 0, 3)) AS sigla\nFROM stores;' } },
          expectedColumns: ['store_id', 'sigla'],
          solution: 'SELECT store_id, UPPER(SUBSTRING(city FROM 1 FOR 3)) AS sigla FROM stores',
          skills: ['sql.text-functions', 'sql.debug'],
          hints: [
            'A parte com problema é o recorte do texto, não o UPPER. Confira de qual posição o SUBSTRING começa.',
            'No SQL a primeira letra está na posição 1. Começando em 0, a janela de 3 posições cobre uma posição "vazia" antes do texto.',
            'Use SUBSTRING(city FROM 1 FOR 3), ou SUBSTRING(city, 1, 3), ou LEFT(city, 3), dentro do UPPER.',
          ],
          explanation: "SELECT store_id, UPPER(SUBSTRING(city FROM 1 FOR 3)) AS sigla\nFROM stores\n\nSUBSTRING(city, 0, 3) pede as posições 0, 1 e 2; como a posição 0 não existe, sobram só 2 letras. Começando em 1, as três primeiras letras entram. LEFT(city, 3) é um atalho equivalente.",
          commonErrors: [
            { solution: 'SELECT store_id, UPPER(SUBSTRING(city, 0, 3)) AS sigla FROM stores', message: "Esta é a consulta original: começando na posição 0, a sigla fica com 2 letras ('EL'). As posições começam em 1." },
            { solution: 'SELECT store_id, SUBSTRING(city FROM 1 FOR 3) AS sigla FROM stores', message: "O recorte está certo, mas o UPPER sumiu: a sigla ficou 'Eld' em vez de 'ELD'." },
          ],
        },
        {
          dataset: K,
          prompt: "As etiquetas das devoluções deveriam ter o formato 'Devolução 1: Defeito', mas a consulta do contexto deixa a etiqueta inteira vazia (NULL) quando o motivo não foi registrado. Corrija-a para que, sem motivo, a etiqueta seja só 'Devolução 3'. Mostre return_id e etiqueta.",
          context: { code: { language: 'sql', source: "SELECT return_id,\n       'Devolução ' || return_id || ': ' || reason AS etiqueta\nFROM returns;" } },
          expectedColumns: ['return_id', 'etiqueta'],
          solution: "SELECT return_id, CONCAT_WS(': ', 'Devolução ' || return_id, reason) AS etiqueta FROM returns",
          skills: ['sql.text-functions', 'sql.null-logic', 'sql.debug'],
          hints: [
            'Olhe as devoluções em que reason é NULL. O que acontece quando o operador || encontra um NULL?',
            'Com ||, qualquer pedaço NULL torna o texto inteiro NULL. CONCAT e CONCAT_WS ignoram os NULL.',
            "CONCAT_WS(separador, ...) só coloca o separador entre os valores presentes: CONCAT_WS(': ', 'Devolução ' || return_id, reason).",
          ],
          explanation: "SELECT return_id,\n       CONCAT_WS(': ', 'Devolução ' || return_id, reason) AS etiqueta\nFROM returns\n\nO || propaga o NULL: basta um pedaço vazio para a etiqueta inteira sumir. CONCAT_WS ignora os argumentos NULL e só coloca o separador entre valores que existem, então sem motivo não sobra o ': ' pendurado.",
          commonErrors: [
            { solution: "SELECT return_id, CONCAT('Devolução ', return_id, ': ', reason) AS etiqueta FROM returns", message: "CONCAT ignora o NULL, mas o ': ' continua lá: a etiqueta fica 'Devolução 3: '. CONCAT_WS só coloca o separador entre valores presentes." },
            { solution: "SELECT return_id, 'Devolução ' || return_id || ': ' || reason AS etiqueta FROM returns", message: 'Esta é a consulta original: com ||, o motivo NULL torna a etiqueta inteira NULL.' },
          ],
        },
        {
          dataset: K,
          prompt: "A vitrine nova identifica os produtos de mais de 100 moedas por um código: as 3 primeiras letras da categoria em maiúsculas, um hífen e o product_id (por exemplo, 'ARM-8'). Mostre product_id, name e codigo apenas desses produtos.",
          expectedColumns: ['product_id', 'name', 'codigo'],
          solution: "SELECT product_id, name, UPPER(LEFT(category, 3)) || '-' || product_id AS codigo FROM products WHERE unit_price > 100",
          skills: ['sql.text-functions', 'sql.expressions', 'sql.where'],
          hints: [
            'O código junta três pedaços: um recorte da categoria, um hífen fixo e o id do produto.',
            'Recorte com LEFT ou SUBSTRING, passe para maiúsculas com UPPER e cole os pedaços com ||.',
            "UPPER(LEFT(category, 3)) || '-' || product_id AS codigo, com WHERE unit_price > 100.",
          ],
          explanation: "SELECT product_id, name,\n       UPPER(LEFT(category, 3)) || '-' || product_id AS codigo\nFROM products\nWHERE unit_price > 100\n\nO || converte o product_id para texto automaticamente quando o outro lado já é texto. Armas e Armaduras geram o mesmo prefixo 'ARM', e é o id que torna cada código único.",
          commonErrors: [
            { solution: "SELECT product_id, name, LEFT(category, 3) || '-' || product_id AS codigo FROM products WHERE unit_price > 100", message: "Faltou passar o prefixo para maiúsculas: o código ficou 'Arm-8' em vez de 'ARM-8'." },
            { solution: "SELECT product_id, name, UPPER(LEFT(category, 3)) || product_id AS codigo FROM products WHERE unit_price > 100", message: "Faltou o hífen entre o prefixo e o id: o código ficou 'ARM8' em vez de 'ARM-8'. Cada pedaço fixo do formato entra como um texto entre aspas no ||." },
          ],
        },
        {
          kind: 'choice',
          prompt: "Um cadastro importado de outra guilda grava a mesma cidade de várias formas: 'ELDORIA', 'Eldoria' e 'eldoria ' (com um espaço no fim). Qual filtro encontra as três?",
          options: [
            "WHERE LOWER(TRIM(city)) = 'eldoria'",
            "WHERE LOWER(city) = 'eldoria'",
            "WHERE TRIM(city) = 'Eldoria'",
            "WHERE UPPER(city) = 'Eldoria'",
          ],
          correct: 0,
          skills: ['sql.text-functions', 'sql.where'],
          hints: [
            'São dois problemas diferentes nas três grafias: a caixa das letras e um espaço sobrando.',
            'Cada função resolve um problema: TRIM tira espaços das pontas, LOWER ou UPPER padronizam a caixa.',
            'Procure a opção que aplica as duas correções e compara com um texto já no mesmo padrão.',
          ],
          explanation: "TRIM remove o espaço do fim de 'eldoria ' e LOWER iguala a caixa de 'ELDORIA' e 'Eldoria'; juntas, as três grafias viram 'eldoria'. Só LOWER deixa o espaço e falha em 'eldoria '. Só TRIM não resolve a caixa. UPPER(city) nunca será igual a 'Eldoria', que tem minúsculas.",
          commonErrors: [
            { option: 1, message: "LOWER resolve a caixa, mas 'eldoria ' tem um espaço no fim e continua diferente de 'eldoria'. Combine com TRIM." },
          ],
        },
        {
          dataset: K,
          prompt: "A caravana de abril de 2026 precisa de etiquetas para os pedidos grandes, com 4 unidades ou mais. Para essas vendas, mostre sale_id e a etiqueta no formato 'PEDIDO 45 | 4 UN | R$ 143.33', em que o valor é o total com 5% de frete, arredondado para 2 casas. Ordene por sale_id.",
          expectedColumns: ['sale_id', 'etiqueta'],
          ordered: true,
          solution: "SELECT sale_id, 'PEDIDO ' || sale_id || ' | ' || quantity || ' UN | R$ ' || ROUND(total * 1.05, 2) AS etiqueta FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' AND quantity >= 4 ORDER BY sale_id",
          skills: ['sql.text-functions', 'sql.cast', 'sql.where'],
          hints: [
            'São três tarefas: filtrar abril e a quantidade, calcular o valor com frete e montar o texto.',
            'Monte a etiqueta com || juntando textos fixos e colunas. O valor com frete é total * 1.05, arredondado com ROUND.',
            "'PEDIDO ' || sale_id || ' | ' || quantity || ' UN | R$ ' || ROUND(total * 1.05, 2), com o filtro de abril e quantity >= 4.",
          ],
          explanation: "SELECT sale_id,\n       'PEDIDO ' || sale_id || ' | ' || quantity || ' UN | R$ ' || ROUND(total * 1.05, 2) AS etiqueta\nFROM sales\nWHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01'\n  AND quantity >= 4\nORDER BY sale_id\n\nO ROUND precisa acontecer antes da concatenação: depois que o número vira texto, não dá mais para arredondar. Os espaços dentro das aspas fazem parte do formato e precisam estar exatamente iguais.",
          commonErrors: [
            { solution: "SELECT sale_id, 'PEDIDO ' || sale_id || ' | ' || quantity || ' UN | R$ ' || ROUND(total * 1.05, 2) AS etiqueta FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' AND quantity > 4 ORDER BY sale_id", message: 'Com > 4 ficam de fora os pedidos de exatamente 4 unidades. "4 unidades ou mais" pede >=.' },
            { solution: "SELECT sale_id, 'PEDIDO ' || sale_id || ' | ' || quantity || ' UN | R$ ' || ROUND(total, 2) AS etiqueta FROM sales WHERE sale_date >= '2026-04-01' AND sale_date < '2026-05-01' AND quantity >= 4 ORDER BY sale_id", message: 'O valor da etiqueta precisa incluir os 5% de frete: multiplique o total por 1.05 antes de arredondar.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: "Qual é o resultado de UPPER('Myrr')?", options: ["'MYRR'", "'myrr'", "'Myrr'", "'M'"], correct: 0, skill: 'UPPER e LOWER', explanation: 'UPPER devolve o texto com todas as letras em maiúsculas. LOWER faria o contrário.' },
    { prompt: "Quanto vale LENGTH(' Eldoria ') (com um espaço antes e outro depois)?", options: ['9', '7', '8', 'Erro, porque há espaços'], correct: 0, skill: 'LENGTH', explanation: "LENGTH conta todos os caracteres, inclusive os espaços: 7 letras mais 2 espaços. Para medir sem eles, use LENGTH(TRIM(...))." },
    { prompt: "O que SUBSTRING('Valdris' FROM 2 FOR 3) devolve?", options: ["'ald'", "'Val'", "'lda'", "'aldris'"], correct: 0, skill: 'SUBSTRING', explanation: "As posições começam em 1. A partir da posição 2 ('a'), pegando 3 caracteres, sobra 'ald'." },
    { prompt: "Qual é o resultado de 'Cliente: ' || NULL?", options: ['NULL', "'Cliente: '", "'Cliente: NULL'", 'Erro de tipo'], correct: 0, skill: 'Concatenação e NULL', explanation: 'Com o operador ||, qualquer pedaço NULL torna o resultado inteiro NULL. CONCAT e CONCAT_WS ignoram os NULL.' },
    { prompt: 'Para montar "Nome - Cidade" sem perder os clientes sem cidade, qual expressão é a mais adequada?', options: ["CONCAT_WS(' - ', name, city)", "name || ' - ' || city", "UPPER(name || ' - ' || city)", "TRIM(name || ' - ' || city)"], correct: 0, skill: 'CONCAT_WS', explanation: "CONCAT_WS ignora os argumentos NULL e não deixa o separador sobrando. As outras opções usam ||, que vira NULL quando city é NULL." },
    { prompt: 'No PostgreSQL, quanto vale CAST(27.50 AS integer)?', options: ['28', '27', '27.5', 'Erro, porque há casas decimais'], correct: 0, skill: 'CAST', explanation: 'Converter numeric para integer arredonda para o inteiro mais próximo, e 0.5 arredonda para longe do zero. Não é um simples corte dos centavos.' },
    { prompt: "Por que a comparação '10' < '9' é verdadeira?", options: ['Os valores são textos e são comparados caractere a caractere', 'O PostgreSQL ordena números ao contrário', "O operador < não funciona com o número 10", 'Porque 10 tem mais dígitos'], correct: 0, skill: 'Texto x número', explanation: "Como texto, '1' vem antes de '9', então '10' é menor. Para comparar como número, converta com CAST(... AS integer) ou ::integer." },
    { prompt: 'Para que serve TRIM(nome)?', options: ['Remover espaços do começo e do fim do texto', 'Remover todos os espaços, inclusive entre as palavras', 'Cortar o texto em um tamanho fixo', 'Converter o texto para minúsculas'], correct: 0, skill: 'TRIM', explanation: 'TRIM limpa só as pontas. Os espaços entre as palavras continuam. Para trocar caracteres no meio do texto, use REPLACE.' },
    { prompt: 'Quanto vale ROUND(18.456, 1)?', options: ['18.5', '18.4', '18.46', '18'], correct: 0, skill: 'ROUND', explanation: 'O segundo argumento é o número de casas decimais. Com 1 casa, 18.456 vira 18.5, porque a casa seguinte (5) arredonda para cima.' },
    { prompt: "Qual é a relação entre CAST(sale_date AS text) e sale_date::text?", options: ['São equivalentes; :: é a forma curta do PostgreSQL', 'A segunda só funciona com números', 'A primeira arredonda a data', 'A segunda transforma a data em número'], correct: 0, skill: 'CAST e ::', explanation: 'valor::tipo é o atalho do PostgreSQL para CAST(valor AS tipo). CAST é o padrão SQL e funciona em outros bancos também.' },
  ],
  boss: {
    id: 'sql-text-boss',
    name: 'O Escriba Velado',
    epithet: 'Guardião das Letras Gastas',
    theme: 'UPPER / LOWER / SUBSTRING / LENGTH / || / CAST',
    artKey: 'mask:sql:Aa',
    dataset: K,
    difficulty: 'easy',
    xpReward: 215,
    coinReward: 85,
    description: 'Uma máscara de pergaminho que fala por anagramas. Ela só devolve a voz a quem escreve cada registro no formato exato.',
    lore: 'O Escriba Velado copiou todos os livros do Scriptório e decidiu que nenhum texto sairia dali sem a sua aprovação. Ele não aceita letra fora da caixa, código sem hífen nem data escrita do jeito errado.',
    problem: `O Escriba Velado exige cinco transcrições. Cada uma deve trazer a chave pedida ao lado do valor.

• Por loja (store_id): a sigla da cidade, com as 3 primeiras letras em maiúsculas ('ELD' para Eldoria).
• Por cliente (customer_id): o login, com o nome em minúsculas e o espaço trocado por ponto ('alda.ventoforte').
• Por produto (product_id): a quantidade de caracteres do nome, contando os espaços.
• Por venda (sale_id): o mês da venda como texto no formato 'AAAA-MM'.
• Por produto (product_id): o código da vitrine, com as 3 primeiras letras da categoria em maiúsculas, um hífen e o product_id ('ARM-8').`,
    objectives: [
      { id: 'sql-text-boss-sigla', label: 'Siglas das cidades', description: 'Sigla de 3 letras maiúsculas da cidade, por store_id.', damage: 20, mode: 'column', keyColumns: ['store_id'], skill: 'SUBSTRING e UPPER', recoveryStage: 'sql-text', solution: 'SELECT store_id, UPPER(LEFT(city, 3)) AS v FROM stores', solutionColumn: 'v' },
      { id: 'sql-text-boss-login', label: 'Logins do palácio', description: 'Nome em minúsculas com ponto no lugar do espaço, por customer_id.', damage: 20, mode: 'column', keyColumns: ['customer_id'], skill: 'LOWER e REPLACE', recoveryStage: 'sql-text', solution: "SELECT customer_id, LOWER(REPLACE(name, ' ', '.')) AS v FROM customers", solutionColumn: 'v' },
      { id: 'sql-text-boss-length', label: 'Medida dos nomes', description: 'Número de caracteres do nome, por product_id.', damage: 20, mode: 'column', keyColumns: ['product_id'], skill: 'LENGTH', recoveryStage: 'sql-text', solution: 'SELECT product_id, LENGTH(name) AS v FROM products', solutionColumn: 'v' },
      { id: 'sql-text-boss-month', label: 'Meses das vendas', description: "Mês 'AAAA-MM' da venda, por sale_id.", damage: 20, mode: 'column', keyColumns: ['sale_id'], skill: 'CAST de data para texto', recoveryStage: 'sql-text', solution: 'SELECT sale_id, LEFT(CAST(sale_date AS text), 7) AS v FROM sales', solutionColumn: 'v' },
      { id: 'sql-text-boss-code', label: 'Códigos da vitrine', description: "Prefixo da categoria em maiúsculas, hífen e id, por product_id.", damage: 20, mode: 'column', keyColumns: ['product_id'], skill: 'Concatenação com ||', recoveryStage: 'sql-text', solution: "SELECT product_id, UPPER(LEFT(category, 3)) || '-' || product_id AS v FROM products", solutionColumn: 'v' },
    ],
    hints: [
      { title: 'De dentro para fora', cost: 10, body: 'Funções aninhadas são avaliadas de dentro para fora. Primeiro recorte ou troque o texto, depois mude a caixa das letras.' },
      { title: 'Posição 1', cost: 20, body: 'No SQL, a primeira letra de um texto está na posição 1. SUBSTRING(texto FROM 1 FOR 3) e LEFT(texto, 3) pegam as três primeiras.' },
      { title: 'Data não é texto', cost: 30, body: "Para recortar uma data, converta antes: CAST(sale_date AS text) ou sale_date::text devolvem 'AAAA-MM-DD'." },
      { title: 'Solução parcial', cost: 60, body: "SELECT store_id, UPPER(LEFT(city, 3)) AS sigla\nFROM stores;\n\nPara o código da vitrine, cole os pedaços com ||: prefixo, '-' e product_id." },
    ],
  },
}

export default stage
