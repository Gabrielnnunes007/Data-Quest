import type { NewStage } from './helpers.ts'

const D = 'ledger'

/** "Most recent version of each order_ref": the dedup step reused by many solutions. */
const ULT = 'ult AS (SELECT DISTINCT ON (order_ref) * FROM orders ORDER BY order_ref, entry_id DESC)'
/** Canonical client of each record: the smallest client_id that shares the normalized email. */
const CANON = "canon AS (SELECT client_id, CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id ELSE MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email))) END AS cliente FROM clients)"
/** Valid paid orders (the definition given in mission 7). */
const VALID = `${ULT},
validos AS (
  SELECT order_ref, client_id, UPPER(TRIM(item_code)) AS item_code, order_date, quantity, amount
  FROM ult
  WHERE LOWER(TRIM(status)) = 'pago'
    AND quantity BETWEEN 1 AND 100
    AND amount IS NOT NULL
    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'
)`
const CITY = "COALESCE(INITCAP(NULLIF(NULLIF(TRIM(c.city), ''), 'N/A')), 'Não informada')"
const MONEY = "REPLACE(TRIM(REPLACE(amount_text, 'R$', '')), ',', '.')::numeric"
const PAYDATE = "CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END"

const stage: NewStage = {
  id: 'sql-dirty-data',
  name: 'DADOS SUJOS',
  subtitle: 'O Livro-razão Remendado',
  description: 'Duplicatas, chaves órfãs, textos e datas inconsistentes, valores fora de faixa: perfilar, diagnosticar e limpar antes de calcular qualquer indicador.',
  narrative: 'A Guilda dos Mercadores fundiu às pressas os livros de dois sistemas antigos. O resultado é um livro-razão remendado: clientes cadastrados três vezes, pedidos lançados em dobro, códigos escritos de qualquer jeito e datas que apontam para séculos errados. Antes de qualquer relatório, alguém precisa separar o registro verdadeiro do ruído.',
  artKey: 'broom',
  published: true,
  xpReward: 170,
  coinReward: 60,
  missions: [
    // ------------------------------------------------------------------ M1
    {
      title: 'O Inventário da Bagunça',
      briefing: 'O tesoureiro da guilda abriu o livro-razão e recuou. Antes de limpar qualquer coisa, ele quer medir o tamanho do estrago: quantos registros, quantos vazios, quantas grafias diferentes para a mesma coisa. Perfilar os dados é o primeiro passo de toda limpeza. Use o dataset Livro-razão da Guilda (tabelas clients, items, orders e payments).',
      difficulty: 'hard',
      exercises: [
        {
          dataset: D,
          prompt: 'Faça o perfil do cadastro de clientes em uma única linha: o total de registros (total), quantos têm email realmente preenchido, isto é, nem NULL nem vazio depois de tirar os espaços (com_email), e quantos emails diferentes existem quando se ignoram maiúsculas e espaços nas pontas (emails_distintos, sem contar emails vazios).',
          expectedColumns: ['total', 'com_email', 'emails_distintos'],
          solution: "SELECT COUNT(*) AS total,\n       COUNT(NULLIF(TRIM(email), '')) AS com_email,\n       COUNT(DISTINCT LOWER(NULLIF(TRIM(email), ''))) AS emails_distintos\nFROM clients",
          skills: ['sql.dirty-data', 'sql.coalesce', 'sql.count-distinct'],
          hints: [
            'Olhe a coluna email com atenção: há NULL, há texto vazio e há o mesmo email escrito com maiúsculas e espaços diferentes.',
            'COUNT(coluna) ignora só NULL; um texto vazio conta como preenchido. NULLIF transforma um valor específico em NULL, e LOWER com TRIM padroniza o texto antes do DISTINCT.',
            "Conte COUNT(NULLIF(TRIM(email), '')) para os preenchidos e COUNT(DISTINCT LOWER(NULLIF(TRIM(email), ''))) para os distintos.",
          ],
          explanation: "SELECT COUNT(*) AS total,\n       COUNT(NULLIF(TRIM(email), '')) AS com_email,\n       COUNT(DISTINCT LOWER(NULLIF(TRIM(email), ''))) AS emails_distintos\nFROM clients\n\nNULLIF(TRIM(email), '') converte o vazio em NULL, e só então o COUNT o ignora. Padronizar com LOWER e TRIM antes do DISTINCT junta 'bram@guilda.el', 'Bram@Guilda.el' e ' bram@guilda.el', que são a mesma pessoa.",
          commonErrors: [
            { solution: 'SELECT COUNT(*) AS total, COUNT(email) AS com_email, COUNT(DISTINCT email) AS emails_distintos FROM clients', message: 'COUNT(email) conta o email vazio como preenchido, e COUNT(DISTINCT email) trata grafias diferentes do mesmo email como emails diferentes. Converta o vazio em NULL e padronize o texto antes de contar.' },
            { solution: 'SELECT COUNT(*) AS total, COUNT(email) AS com_email, COUNT(DISTINCT LOWER(TRIM(email))) AS emails_distintos FROM clients', message: "Você padronizou o texto, mas o email vazio ainda conta: ele vira '' e entra tanto em com_email quanto como um email distinto. Use NULLIF(TRIM(email), '') para tratá-lo como ausente." },
          ],
        },
        {
          dataset: D,
          prompt: 'Agora o perfil da tabela orders, também em uma linha: o número de linhas importadas (lancamentos), o número de pedidos diferentes pelo código de negócio order_ref (pedidos), quantos lançamentos estão sem cliente (sem_cliente) e quantos estão sem valor (sem_valor).',
          expectedColumns: ['lancamentos', 'pedidos', 'sem_cliente', 'sem_valor'],
          solution: 'SELECT COUNT(*) AS lancamentos,\n       COUNT(DISTINCT order_ref) AS pedidos,\n       COUNT(*) FILTER (WHERE client_id IS NULL) AS sem_cliente,\n       COUNT(*) - COUNT(amount) AS sem_valor\nFROM orders',
          skills: ['sql.dirty-data', 'sql.conditional-agg', 'sql.null-logic'],
          hints: [
            'Cada linha de orders é um lançamento da importação, mas o pedido de verdade é identificado por order_ref. Os dois números podem não bater.',
            'COUNT(*) conta linhas, COUNT(DISTINCT coluna) conta valores diferentes e COUNT(coluna) ignora NULL. A diferença entre COUNT(*) e COUNT(coluna) é a quantidade de NULLs.',
            'Use COUNT(DISTINCT order_ref) para os pedidos, COUNT(*) FILTER (WHERE client_id IS NULL) para os sem cliente e COUNT(*) - COUNT(amount) para os sem valor.',
          ],
          explanation: 'SELECT COUNT(*) AS lancamentos,\n       COUNT(DISTINCT order_ref) AS pedidos,\n       COUNT(*) FILTER (WHERE client_id IS NULL) AS sem_cliente,\n       COUNT(*) - COUNT(amount) AS sem_valor\nFROM orders\n\nHá mais lançamentos (77) do que pedidos (70): é o primeiro sinal de importação duplicada. COUNT(*) - COUNT(amount) mede os NULLs de amount sem precisar de outro filtro.',
          commonErrors: [
            { solution: 'SELECT COUNT(*) AS lancamentos, COUNT(order_ref) AS pedidos, COUNT(*) FILTER (WHERE client_id IS NULL) AS sem_cliente, COUNT(*) - COUNT(amount) AS sem_valor FROM orders', message: 'COUNT(order_ref) conta linhas com order_ref preenchido, inclusive as repetidas. Pedidos diferentes exigem COUNT(DISTINCT order_ref).' },
          ],
        },
        {
          kind: 'choice',
          prompt: "Um colega rodou o perfil abaixo sobre clients e escreveu no relatório: '22 clientes têm email e só 1 email aparece repetido'. Qual leitura está correta?",
          context: {
            table: { caption: 'Perfil da coluna email', columns: ['métrica', 'valor'], rows: [['COUNT(*)', 24], ['COUNT(email)', 22], ['COUNT(DISTINCT email)', 21]] },
          },
          options: [
            'As duas afirmações estão certas: COUNT(email) conta emails preenchidos e a diferença 22 - 21 mostra a única repetição.',
            'As duas afirmações podem estar erradas: COUNT(email) também conta textos vazios, e COUNT(DISTINCT email) trata como diferentes os emails que só mudam em maiúsculas ou espaços.',
            'Só a primeira está errada: COUNT(email) ignora NULL, mas o DISTINCT já desconsidera maiúsculas e espaços nas pontas.',
            'Só a segunda está errada: COUNT(email) é confiável, mas o DISTINCT deveria ter sido aplicado ao client_id.',
          ],
          correct: 1,
          explanation: "COUNT(email) só descarta NULL: um email '' entra na conta. E o DISTINCT compara o texto exato, então 'bram@guilda.el' e 'Bram@Guilda.el' contam como dois. O perfil confiável usa NULLIF(TRIM(email), '') e LOWER antes de contar: 21 preenchidos e 17 emails distintos.",
          skills: ['sql.interpretation', 'sql.dirty-data', 'sql.count-distinct'],
          hints: [
            'Pense no que cada função faz com um texto vazio e com o mesmo email escrito de jeitos diferentes.',
            'COUNT(coluna) só ignora NULL. DISTINCT compara o texto exatamente como está gravado, letra por letra.',
            "Um email '' é contado por COUNT(email), e 'Bram@Guilda.el' é diferente de 'bram@guilda.el' para o DISTINCT.",
          ],
          commonErrors: [
            { option: 0, message: 'COUNT(email) não sabe que um texto vazio é ausência de valor, e o DISTINCT não junta grafias diferentes do mesmo email. O perfil está superestimando os dois números.' },
          ],
        },
        {
          dataset: D,
          prompt: 'Monte a tabela de-para do status dos pedidos: cada grafia exatamente como está gravada (status_original), a forma padronizada em minúsculas e sem espaços nas pontas (status_padrao) e quantos lançamentos usam aquela grafia (lancamentos).',
          expectedColumns: ['status_original', 'status_padrao', 'lancamentos'],
          solution: 'SELECT status AS status_original, LOWER(TRIM(status)) AS status_padrao, COUNT(*) AS lancamentos\nFROM orders\nGROUP BY status',
          skills: ['sql.text-functions', 'sql.dirty-data', 'sql.group-by'],
          hints: [
            'O agrupamento é pela grafia original: cada variação de status vira uma linha da tabela de-para.',
            'A coluna padronizada é uma expressão sobre a própria coluna agrupada, então pode ficar no SELECT sem entrar no GROUP BY. Combine duas funções de texto.',
            'Agrupe por status e mostre status, LOWER(TRIM(status)) e COUNT(*).',
          ],
          explanation: "SELECT status AS status_original, LOWER(TRIM(status)) AS status_padrao, COUNT(*) AS lancamentos\nFROM orders\nGROUP BY status\n\nA tabela de-para mostra que sete grafias se reduzem a três status reais. LOWER resolve 'PAGO' e 'Cancelado', e TRIM resolve 'Pago ' e 'pendente '; um sem o outro deixa variações para trás.",
          commonErrors: [
            { solution: 'SELECT status AS status_original, TRIM(status) AS status_padrao, COUNT(*) AS lancamentos FROM orders GROUP BY status', message: "TRIM sozinho tira os espaços, mas 'PAGO' e 'Cancelado' continuam diferentes de 'pago' e 'cancelado'. Padronize também as maiúsculas com LOWER." },
          ],
        },
        {
          dataset: D,
          prompt: "Para cada categoria de items já padronizada (sem espaços nas pontas e com inicial maiúscula, como 'Armas'), mostre quantas grafias diferentes essa categoria tem hoje no cadastro (grafias) e quantos itens pertencem a ela (itens).",
          expectedColumns: ['categoria', 'grafias', 'itens'],
          solution: 'SELECT INITCAP(TRIM(category)) AS categoria, COUNT(DISTINCT category) AS grafias, COUNT(*) AS itens\nFROM items\nGROUP BY INITCAP(TRIM(category))',
          skills: ['sql.text-functions', 'sql.dirty-data', 'sql.count-distinct'],
          hints: [
            'O grupo é a categoria limpa, mas a contagem de grafias olha para o texto original de category.',
            'Agrupe por uma expressão (TRIM e INITCAP sobre category) e, dentro de cada grupo, conte os valores originais distintos.',
            'GROUP BY INITCAP(TRIM(category)) e, no SELECT, COUNT(DISTINCT category) e COUNT(*).',
          ],
          explanation: "SELECT INITCAP(TRIM(category)) AS categoria, COUNT(DISTINCT category) AS grafias, COUNT(*) AS itens\nFROM items\nGROUP BY INITCAP(TRIM(category))\n\nAgrupar pela expressão limpa junta 'ARMADURAS ' com 'Armaduras', e o COUNT(DISTINCT category) dentro do grupo revela quantas variações precisam ser corrigidas na origem. Sem o TRIM, 'ARMADURAS ' viraria 'Armaduras ' e formaria um grupo à parte.",
          commonErrors: [
            { solution: 'SELECT INITCAP(category) AS categoria, COUNT(DISTINCT category) AS grafias, COUNT(*) AS itens FROM items GROUP BY INITCAP(category)', message: "Sem TRIM, 'ARMADURAS ' e 'poções ' mantêm o espaço final e formam grupos separados de 'Armaduras' e 'Poções'. Tire os espaços antes de padronizar." },
          ],
        },
        {
          dataset: D,
          prompt: 'Datas fora do período aparecem rápido num perfil por ano. Para cada ano de order_date (ano), mostre quantos lançamentos existem (lancamentos), a data mais antiga (primeira) e a mais recente (ultima), do ano mais antigo para o mais recente.',
          expectedColumns: ['ano', 'lancamentos', 'primeira', 'ultima'],
          ordered: true,
          solution: 'SELECT EXTRACT(YEAR FROM order_date) AS ano, COUNT(*) AS lancamentos, MIN(order_date) AS primeira, MAX(order_date) AS ultima\nFROM orders\nGROUP BY EXTRACT(YEAR FROM order_date)\nORDER BY ano',
          skills: ['sql.dirty-data', 'sql.dates', 'sql.aggregate'],
          hints: [
            'O livro deveria cobrir só 2026. Agrupar por ano mostra de uma vez se existe algo fora disso.',
            'EXTRACT(YEAR FROM data) devolve o ano. Junto do agrupamento, MIN e MAX mostram os limites de cada grupo.',
            'GROUP BY EXTRACT(YEAR FROM order_date) com COUNT(*), MIN(order_date) e MAX(order_date), e ORDER BY ano.',
          ],
          explanation: 'SELECT EXTRACT(YEAR FROM order_date) AS ano, COUNT(*) AS lancamentos, MIN(order_date) AS primeira, MAX(order_date) AS ultima\nFROM orders\nGROUP BY EXTRACT(YEAR FROM order_date)\nORDER BY ano\n\nO perfil revela 1900 (data de preenchimento padrão do sistema legado) e 2062 (2026 digitado com os dígitos trocados). Um filtro por mês esconderia esses casos; um perfil por ano os expõe.',
          commonErrors: [
            { solution: 'SELECT EXTRACT(YEAR FROM order_date) AS ano, COUNT(*) AS lancamentos, MIN(order_date) AS primeira, MAX(order_date) AS ultima FROM orders GROUP BY EXTRACT(YEAR FROM order_date) ORDER BY ano DESC', message: 'A ordem pedida é do ano mais antigo para o mais recente. Com DESC, a lista começa por 2062.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M2
    {
      title: 'Nomes, Cidades e Vazios Disfarçados',
      briefing: 'No cadastro da guilda, um mesmo lugar aparece como "Eldoria", "eldoria" e " ELDORIA ", e a ausência de cidade às vezes é NULL, às vezes texto vazio, às vezes "N/A". Seu trabalho é padronizar textos e reconhecer o vazio disfarçado, sem perder nenhum cliente no caminho.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: D,
          prompt: 'Padronize os nomes do cadastro: para cada client_id, mostre o nome sem espaços nas pontas e com cada palavra iniciando em maiúscula (nome).',
          difficulty: 'medium',
          expectedColumns: ['client_id', 'nome'],
          solution: 'SELECT client_id, INITCAP(TRIM(name)) AS nome\nFROM clients',
          skills: ['sql.text-functions', 'sql.dirty-data'],
          hints: [
            "Compare 'doran velho', 'FENRIK ALTO' e 'Elsa Brumal  ': são problemas diferentes de maiúsculas e espaços.",
            'Uma função remove espaços das pontas; outra coloca a primeira letra de cada palavra em maiúscula e o resto em minúscula.',
            'Combine as duas: INITCAP(TRIM(name)).',
          ],
          explanation: "SELECT client_id, INITCAP(TRIM(name)) AS nome\nFROM clients\n\nINITCAP resolve tanto 'doran velho' quanto 'FENRIK ALTO', e TRIM tira os espaços que fariam ' Cira Luzmar' parecer outra pessoa em comparações e agrupamentos.",
          commonErrors: [
            { solution: 'SELECT client_id, TRIM(name) AS nome FROM clients', message: "TRIM só remove espaços. 'doran velho' e 'FENRIK ALTO' continuam fora do padrão: use INITCAP para ajustar as maiúsculas." },
          ],
        },
        {
          dataset: D,
          prompt: "Para cada client_id, mostre a cidade padronizada (cidade): sem espaços nas pontas e com inicial maiúscula. Valores que não representam uma cidade (NULL, texto vazio ou 'N/A') devem virar NULL.",
          expectedColumns: ['client_id', 'cidade'],
          solution: "SELECT client_id, INITCAP(NULLIF(NULLIF(TRIM(city), ''), 'N/A')) AS cidade\nFROM clients",
          skills: ['sql.coalesce', 'sql.text-functions', 'sql.dirty-data'],
          hints: [
            "Há três formas de 'sem cidade' no cadastro. Uma já é NULL; as outras duas são textos que só parecem dados.",
            'NULLIF(a, b) devolve NULL quando a = b. Dá para encadear dois NULLIF, um para cada texto que significa ausência.',
            "Comece com TRIM(city), passe por NULLIF(..., '') e NULLIF(..., 'N/A') e aplique INITCAP no final.",
          ],
          explanation: "SELECT client_id, INITCAP(NULLIF(NULLIF(TRIM(city), ''), 'N/A')) AS cidade\nFROM clients\n\nTRIM vem primeiro para que '  ' também vire vazio, e os dois NULLIF transformam os vazios disfarçados em NULL de verdade. Assim, COUNT, COALESCE e IS NULL passam a funcionar como esperado.",
          commonErrors: [
            { solution: 'SELECT client_id, INITCAP(TRIM(city)) AS cidade FROM clients', message: "A padronização ficou boa, mas '' e 'N/A' continuam como se fossem cidades. Converta esses valores em NULL com NULLIF." },
            { solution: "SELECT client_id, INITCAP(NULLIF(TRIM(city), '')) AS cidade FROM clients", message: "O texto vazio virou NULL, mas 'N/A' ainda aparece como uma cidade. Ele também é um vazio disfarçado." },
          ],
        },
        {
          dataset: D,
          prompt: "Quantos clientes há em cada cidade? Mostre a cidade padronizada (cidade) e o número de clientes (clientes). Clientes sem cidade utilizável (NULL, vazio ou 'N/A') entram juntos no grupo 'Não informada'.",
          expectedColumns: ['cidade', 'clientes'],
          solution: "SELECT COALESCE(INITCAP(NULLIF(NULLIF(TRIM(city), ''), 'N/A')), 'Não informada') AS cidade, COUNT(*) AS clientes\nFROM clients\nGROUP BY 1",
          skills: ['sql.coalesce', 'sql.dirty-data', 'sql.group-by'],
          hints: [
            'O agrupamento precisa ser feito sobre a cidade já limpa; agrupar pelo texto original separa Valdris em três grupos.',
            "Primeiro transforme vazio e 'N/A' em NULL; depois troque NULL pelo rótulo com COALESCE. A ordem das funções importa.",
            "Use COALESCE(INITCAP(NULLIF(NULLIF(TRIM(city), ''), 'N/A')), 'Não informada') no SELECT e agrupe por essa expressão.",
          ],
          explanation: "SELECT COALESCE(INITCAP(NULLIF(NULLIF(TRIM(city), ''), 'N/A')), 'Não informada') AS cidade, COUNT(*) AS clientes\nFROM clients\nGROUP BY 1\n\nCOALESCE só enxerga NULL. Por isso os dois NULLIF vêm antes: sem eles, '' e 'N/A' formariam grupos próprios e 'Não informada' ficaria com um cliente só.",
          commonErrors: [
            { solution: "SELECT COALESCE(INITCAP(TRIM(city)), 'Não informada') AS cidade, COUNT(*) AS clientes FROM clients GROUP BY 1", message: "COALESCE só substitui NULL. O texto vazio e 'N/A' viraram grupos próprios em vez de entrar em 'Não informada'." },
            { solution: "SELECT COALESCE(city, 'Não informada') AS cidade, COUNT(*) AS clientes FROM clients GROUP BY 1", message: "Agrupar pelo texto original separa 'Valdris', 'VALDRIS' e 'valdris'. Padronize espaços e maiúsculas antes de agrupar." },
          ],
        },
        {
          kind: 'choice',
          prompt: "O atendimento quer a lista de clientes sem cidade utilizável para ligar e completar o cadastro. Lembrando que a ausência aparece como NULL, como texto vazio e como 'N/A', qual filtro traz todos esses clientes e só eles?",
          options: [
            "WHERE city IN ('', 'N/A')",
            "WHERE city IS NULL OR TRIM(city) IN ('', 'N/A')",
            "WHERE city = NULL OR TRIM(city) IN ('', 'N/A')",
            "WHERE COALESCE(TRIM(city), '') = ''",
          ],
          correct: 1,
          explanation: "NULL não é igual nem diferente de nada: city IN (...) e city = NULL dão desconhecido para o cliente sem cidade, e o WHERE o descarta. É preciso testar IS NULL à parte. A opção com COALESCE pega NULL e vazio, mas deixa 'N/A' de fora.",
          skills: ['sql.null-filter', 'sql.dirty-data', 'sql.logic'],
          hints: [
            'Teste mentalmente cada filtro com três clientes: um com city NULL, um com city vazio e um com city igual a N/A.',
            'Qualquer comparação com NULL, inclusive dentro de IN, resulta em desconhecido, e o WHERE só mantém o que for verdadeiro.',
            "O filtro certo trata NULL com um operador próprio e compara o texto já sem espaços com os dois marcadores de ausência.",
          ],
          commonErrors: [
            { option: 0, message: 'city IN (...) nunca é verdadeiro para NULL: o cliente com city NULL fica de fora. NULL precisa de IS NULL.' },
          ],
        },
        {
          dataset: D,
          prompt: "Para cada client_id, mostre o email pronto para uso (email): em minúsculas, sem espaços nas pontas, e NULL quando o email estiver ausente ou vazio.",
          difficulty: 'medium',
          expectedColumns: ['client_id', 'email'],
          solution: "SELECT client_id, LOWER(NULLIF(TRIM(email), '')) AS email\nFROM clients",
          skills: ['sql.text-functions', 'sql.coalesce', 'sql.dirty-data'],
          hints: [
            'Procure no cadastro um email que não é NULL mas também não tem conteúdo.',
            "Padronize com LOWER e TRIM, mas lembre que TRIM de um texto vazio continua sendo '' e não NULL.",
            "Aplique NULLIF(TRIM(email), '') e envolva o resultado em LOWER.",
          ],
          explanation: "SELECT client_id, LOWER(NULLIF(TRIM(email), '')) AS email\nFROM clients\n\nUm email '' não serve para contato e confunde contagens. Convertê-lo em NULL faz com que ele seja tratado como ausente em todo o resto do processo.",
          commonErrors: [
            { solution: 'SELECT client_id, LOWER(TRIM(email)) AS email FROM clients', message: "O email vazio do cliente 9 continua como '' em vez de NULL. Use NULLIF depois do TRIM." },
          ],
        },
        {
          dataset: D,
          prompt: "O atendimento recebeu um contato do email '  Bram@guilda.EL ' (assim mesmo, com espaços e maiúsculas) e quer saber a quais registros do cadastro ele pode corresponder. Liste o client_id de todos os registros com esse email, desconsiderando maiúsculas e espaços nas pontas.",
          expectedColumns: ['client_id'],
          solution: "SELECT client_id\nFROM clients\nWHERE LOWER(TRIM(email)) = LOWER(TRIM('  Bram@guilda.EL '))",
          skills: ['sql.text-functions', 'sql.where', 'sql.dirty-data'],
          hints: [
            'Os dois lados da comparação estão sujos: o valor digitado pelo atendimento e os emails gravados no cadastro.',
            'Para comparar textos ignorando maiúsculas e espaços, aplique a mesma padronização dos dois lados do sinal de igual.',
            "WHERE LOWER(TRIM(email)) = LOWER(TRIM('  Bram@guilda.EL ')) encontra todas as grafias.",
          ],
          explanation: "SELECT client_id\nFROM clients\nWHERE LOWER(TRIM(email)) = LOWER(TRIM('  Bram@guilda.EL '))\n\nA mesma pessoa tem três registros (2, 18 e 21), cada um com o email gravado de um jeito. Padronizar só um dos lados da comparação acharia, no máximo, um deles.",
          commonErrors: [
            { solution: "SELECT client_id FROM clients WHERE email = 'bram@guilda.el'", message: "A comparação exata só acha o registro gravado exatamente assim. Os registros 18 e 21 têm o mesmo email com maiúsculas e espaços diferentes." },
            { solution: "SELECT client_id FROM clients WHERE LOWER(email) = LOWER(TRIM('  Bram@guilda.EL '))", message: "Você limpou o valor procurado, mas não o gravado: ' bram@guilda.el' tem um espaço no início e fica de fora. Aplique TRIM dos dois lados." },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M3
    {
      title: 'Ecos da Importação Dupla',
      briefing: 'A importação dos livros rodou duas vezes em alguns dias e o cadastro antigo deixava a mesma pessoa se registrar de novo. Duplicatas não dão erro: elas só inflam totais em silêncio. Encontre cada eco, decida qual versão vale e prove quanto o relatório estava errado.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: D,
          prompt: 'Quais pedidos (order_ref) aparecem em mais de um lançamento de orders? Mostre order_ref e quantos lançamentos cada um tem (lancamentos).',
          difficulty: 'medium',
          expectedColumns: ['order_ref', 'lancamentos'],
          solution: 'SELECT order_ref, COUNT(*) AS lancamentos\nFROM orders\nGROUP BY order_ref\nHAVING COUNT(*) > 1',
          skills: ['sql.dedup', 'sql.having', 'sql.dirty-data'],
          hints: [
            'O código de negócio do pedido é order_ref; entry_id é só o número da linha importada.',
            'Agrupe pelo código e filtre os grupos com mais de uma linha. Filtro sobre agregado vai no HAVING.',
            'GROUP BY order_ref HAVING COUNT(*) > 1.',
          ],
          explanation: 'SELECT order_ref, COUNT(*) AS lancamentos\nFROM orders\nGROUP BY order_ref\nHAVING COUNT(*) > 1\n\nSete pedidos têm dois lançamentos. Isso ainda não diz se são cópias idênticas ou versões diferentes do mesmo pedido: essa é a próxima pergunta.',
          commonErrors: [
            { solution: 'SELECT order_ref, COUNT(*) AS lancamentos FROM orders GROUP BY order_ref', message: 'Sem o HAVING, aparecem todos os 70 pedidos, inclusive os que têm um único lançamento. Filtre os grupos com COUNT(*) > 1.' },
          ],
        },
        {
          dataset: D,
          prompt: 'Entre os pedidos repetidos, alguns são cópias idênticas (todas as colunas iguais, exceto entry_id) e outros são versões diferentes do mesmo pedido. Mostre order_ref e o número de cópias (copias) apenas dos pedidos com cópias idênticas.',
          expectedColumns: ['order_ref', 'copias'],
          solution: 'SELECT order_ref, COUNT(*) AS copias\nFROM orders\nGROUP BY order_ref, client_id, item_code, order_date, quantity, amount, status\nHAVING COUNT(*) > 1',
          skills: ['sql.dedup', 'sql.having', 'sql.granularity'],
          hints: [
            'Duas linhas são cópias idênticas quando coincidem em todas as colunas de conteúdo. Só o número do lançamento muda.',
            'Se o agrupamento usar todas as colunas menos entry_id, cada grupo com mais de uma linha é um conjunto de cópias exatas.',
            'GROUP BY order_ref, client_id, item_code, order_date, quantity, amount, status HAVING COUNT(*) > 1.',
          ],
          explanation: "SELECT order_ref, COUNT(*) AS copias\nFROM orders\nGROUP BY order_ref, client_id, item_code, order_date, quantity, amount, status\nHAVING COUNT(*) > 1\n\nSeis pedidos são cópias exatas. O G-1012 tem dois lançamentos, mas com status diferentes ('pendente' e depois 'pago'): é uma correção, e apagar 'qualquer um dos dois' poderia manter a versão errada.",
          commonErrors: [
            { solution: 'SELECT order_ref, COUNT(*) AS copias FROM orders GROUP BY order_ref HAVING COUNT(*) > 1', message: 'Agrupar só por order_ref mistura cópias idênticas com versões diferentes. O G-1012 mudou de status entre os lançamentos e não é uma cópia.' },
          ],
        },
        {
          dataset: D,
          prompt: 'A regra da guilda: para cada order_ref, vale o lançamento mais recente (maior entry_id). Mostre entry_id, order_ref e status apenas dos lançamentos que sobrevivem a essa regra, um por pedido.',
          expectedColumns: ['entry_id', 'order_ref', 'status'],
          solution: 'SELECT DISTINCT ON (order_ref) entry_id, order_ref, status\nFROM orders\nORDER BY order_ref, entry_id DESC',
          skills: ['sql.distinct-on', 'sql.dedup', 'sql.window-rank'],
          hints: [
            'Você precisa de uma linha por order_ref, e a escolha da linha depende de um critério de ordenação.',
            'DISTINCT ON (coluna) mantém a primeira linha de cada grupo segundo o ORDER BY. ROW_NUMBER particionado com filtro rn = 1 faz o mesmo.',
            'SELECT DISTINCT ON (order_ref) ... ORDER BY order_ref, entry_id DESC: o DESC coloca o lançamento mais recente em primeiro.',
          ],
          explanation: "SELECT DISTINCT ON (order_ref) entry_id, order_ref, status\nFROM orders\nORDER BY order_ref, entry_id DESC\n\nO ORDER BY decide qual linha o DISTINCT ON mantém: com entry_id DESC, o G-1012 fica com o lançamento 77, já 'pago'. A ordem ascendente manteria a versão 'pendente', que foi corrigida depois.",
          commonErrors: [
            { solution: 'SELECT DISTINCT ON (order_ref) entry_id, order_ref, status FROM orders ORDER BY order_ref, entry_id', message: "Com entry_id em ordem crescente, o DISTINCT ON mantém o lançamento mais antigo. Para o G-1012 isso preserva o status 'pendente', que foi corrigido depois." },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'O relatório de receita da guilda somava amount de todos os lançamentos com status pago (em qualquer grafia). Em quantos reais esse total estava inflado pela importação dupla? Compare com a mesma soma usando só o lançamento mais recente de cada order_ref.',
          answers: [1770],
          explanation: 'A soma ingênua dá 86928,30 e a soma com o lançamento mais recente de cada pedido dá 85158,30: diferença de 1770,00. São as cinco cópias pagas (G-1004, G-1029, G-1036, G-1044 e G-1066). O G-1012 não infla nada, porque só uma das suas versões está paga.',
          skills: ['sql.dedup', 'sql.validation', 'sql.dirty-data'],
          hints: [
            'Calcule dois números e subtraia: a soma sobre todos os lançamentos e a soma sobre os lançamentos deduplicados, com o mesmo filtro de status.',
            "O status pago aparece como 'pago', 'PAGO' e 'Pago '. O filtro precisa padronizar o texto nas duas somas.",
            "Use uma CTE com DISTINCT ON (order_ref) ... ORDER BY order_ref, entry_id DESC e filtre LOWER(TRIM(status)) = 'pago' antes de somar.",
          ],
          commonErrors: [
            { answer: 2162, message: "Essa diferença aparece quando a deduplicação mantém o lançamento mais antigo: o G-1012 fica 'pendente' e seus 392,00 somem da soma limpa. A regra é manter o mais recente." },
          ],
        },
        {
          dataset: D,
          prompt: 'Agora as pessoas duplicadas no cadastro. Considerando o email padronizado (minúsculas, sem espaços nas pontas) e ignorando clientes sem email utilizável, mostre cada email que aparece em mais de um registro (email), o menor client_id desse email (id_principal) e o número de registros (registros).',
          expectedColumns: ['email', 'id_principal', 'registros'],
          solution: "SELECT LOWER(TRIM(email)) AS email, MIN(client_id) AS id_principal, COUNT(*) AS registros\nFROM clients\nWHERE NULLIF(TRIM(email), '') IS NOT NULL\nGROUP BY LOWER(TRIM(email))\nHAVING COUNT(*) > 1",
          skills: ['sql.dedup', 'sql.text-functions', 'sql.having'],
          hints: [
            'A chave para detectar a mesma pessoa é o email, mas só depois de padronizado. E clientes sem email não são duplicatas uns dos outros.',
            'Agrupe pela expressão padronizada, descarte antes os emails ausentes ou vazios no WHERE e filtre os grupos com HAVING.',
            "WHERE NULLIF(TRIM(email), '') IS NOT NULL, GROUP BY LOWER(TRIM(email)), MIN(client_id) e HAVING COUNT(*) > 1.",
          ],
          explanation: "SELECT LOWER(TRIM(email)) AS email, MIN(client_id) AS id_principal, COUNT(*) AS registros\nFROM clients\nWHERE NULLIF(TRIM(email), '') IS NOT NULL\nGROUP BY LOWER(TRIM(email))\nHAVING COUNT(*) > 1\n\nGROUP BY junta todos os NULL em um único grupo: sem o WHERE, Gaia e Tomas, que não têm email, apareceriam como uma 'duplicata'. A padronização é o que revela Bram (três registros), Cira e Hugo.",
          commonErrors: [
            { solution: 'SELECT email, MIN(client_id) AS id_principal, COUNT(*) AS registros FROM clients GROUP BY email HAVING COUNT(*) > 1', message: "Sem padronizar, só o Hugo aparece, porque é o único com o email gravado exatamente igual duas vezes. E o grupo dos emails NULL aparece como se fosse uma duplicata." },
            { solution: 'SELECT LOWER(TRIM(email)) AS email, MIN(client_id) AS id_principal, COUNT(*) AS registros FROM clients GROUP BY LOWER(TRIM(email)) HAVING COUNT(*) > 1', message: 'Clientes sem email caíram todos no mesmo grupo NULL e viraram uma falsa duplicata. Exclua os emails ausentes antes de agrupar.' },
          ],
        },
        {
          dataset: D,
          prompt: 'Construa o mapa de identidades: para cada client_id, mostre o id canônico da pessoa (id_canonico), que é o menor client_id com o mesmo email padronizado. Clientes sem email utilizável (NULL ou vazio) são canônicos de si mesmos.',
          expectedColumns: ['client_id', 'id_canonico'],
          solution: "SELECT client_id,\n       CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id\n            ELSE MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email)))\n       END AS id_canonico\nFROM clients",
          skills: ['sql.dedup', 'sql.window-partition', 'sql.case'],
          hints: [
            'Cada registro continua sendo uma linha no resultado; o que muda é que ele ganha o id do registro principal da sua pessoa.',
            'MIN(...) OVER (PARTITION BY ...) dá o menor id do grupo sem agrupar as linhas. Mas pense no que acontece com os registros cujo email é NULL.',
            "Envolva a janela num CASE: quando NULLIF(TRIM(email), '') IS NULL, devolva o próprio client_id; senão, MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email))).",
          ],
          explanation: "SELECT client_id,\n       CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id\n            ELSE MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email)))\n       END AS id_canonico\nFROM clients\n\nPARTITION BY coloca todos os NULL na mesma partição, então Tomas (24) seria 'fundido' com Gaia (7) só porque os dois não têm email. O CASE impede que a ausência de dado vire uma identidade compartilhada.",
          commonErrors: [
            { solution: 'SELECT client_id, MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email))) AS id_canonico FROM clients', message: 'Os registros sem email caíram na mesma partição: o cliente 24 recebeu o id 7, como se Tomas e Gaia fossem a mesma pessoa. Trate o email ausente à parte.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M4
    {
      title: 'Chaves sem Dono',
      briefing: 'Alguns pedidos apontam para clientes que não existem, outros não apontam para ninguém, e códigos de item foram digitados de qualquer jeito. Um INNER JOIN apagaria esses pedidos sem avisar. Aqui você decide o que é órfão de verdade, o que é só sujeira de digitação e como manter o total do relatório honesto.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: D,
          prompt: 'Liste os lançamentos de orders cujo client_id está preenchido mas não existe em clients: mostre entry_id e client_id.',
          expectedColumns: ['entry_id', 'client_id'],
          solution: 'SELECT o.entry_id, o.client_id\nFROM orders o\nLEFT JOIN clients c ON c.client_id = o.client_id\nWHERE c.client_id IS NULL\n  AND o.client_id IS NOT NULL',
          skills: ['sql.orphan-keys', 'sql.anti-join', 'sql.null-filter'],
          hints: [
            'Existem dois tipos de problema na chave de cliente: id que aponta para lugar nenhum e id ausente. O pedido é só o primeiro tipo.',
            'Um anti-join (LEFT JOIN e filtro no lado direito IS NULL) encontra as chaves sem correspondência, mas também pega as chaves NULL.',
            'Depois do LEFT JOIN, filtre c.client_id IS NULL e acrescente o.client_id IS NOT NULL.',
          ],
          explanation: 'SELECT o.entry_id, o.client_id\nFROM orders o\nLEFT JOIN clients c ON c.client_id = o.client_id\nWHERE c.client_id IS NULL\n  AND o.client_id IS NOT NULL\n\nO anti-join sozinho mistura órfãos (ids 99 e 77) com lançamentos sem cliente. São problemas diferentes, com tratamentos diferentes na origem, então vale separar.',
          commonErrors: [
            { solution: 'SELECT o.entry_id, o.client_id FROM orders o LEFT JOIN clients c ON c.client_id = o.client_id WHERE c.client_id IS NULL', message: 'O anti-join também trouxe os dois lançamentos com client_id NULL. Eles não apontam para um cliente inexistente: simplesmente não têm cliente. Exclua-os com o.client_id IS NOT NULL.' },
          ],
        },
        {
          dataset: D,
          prompt: 'Alguns item_code de orders não batem com nenhum item do cadastro. Para cada código distinto nessa situação (item_code), mostre o código do cadastro que corresponde a ele depois de remover espaços nas pontas e passar para maiúsculas (codigo_corrigido), ou NULL quando nem assim há correspondência.',
          expectedColumns: ['item_code', 'codigo_corrigido'],
          solution: 'SELECT DISTINCT o.item_code, i.item_code AS codigo_corrigido\nFROM orders o\nLEFT JOIN items i ON i.item_code = UPPER(TRIM(o.item_code))\nWHERE o.item_code NOT IN (SELECT item_code FROM items)',
          skills: ['sql.orphan-keys', 'sql.join-condition', 'sql.text-functions'],
          hints: [
            "São duas etapas: achar os códigos que não batem como estão gravados e, para eles, tentar a correspondência com o código limpo.",
            'A condição de um JOIN pode usar expressões. Um LEFT JOIN mantém os códigos que continuam sem par, com NULL no lado do cadastro.',
            'Filtre o.item_code NOT IN (SELECT item_code FROM items) e faça LEFT JOIN items i ON i.item_code = UPPER(TRIM(o.item_code)).',
          ],
          explanation: "SELECT DISTINCT o.item_code, i.item_code AS codigo_corrigido\nFROM orders o\nLEFT JOIN items i ON i.item_code = UPPER(TRIM(o.item_code))\nWHERE o.item_code NOT IN (SELECT item_code FROM items)\n\nTrês dos quatro códigos são falsos órfãos ('p-03', ' P-05', 'P-07 '): recuperam o item ao padronizar. Só 'P-99' é órfão de verdade. NOT IN é seguro aqui porque items.item_code nunca é NULL.",
          commonErrors: [
            { solution: 'SELECT DISTINCT o.item_code, i.item_code AS codigo_corrigido FROM orders o JOIN items i ON i.item_code = UPPER(TRIM(o.item_code)) WHERE o.item_code NOT IN (SELECT item_code FROM items)', message: "Com INNER JOIN, o código 'P-99', que não tem correspondência nem depois de limpo, desaparece. Justamente ele é o órfão de verdade: use LEFT JOIN." },
            { solution: 'SELECT DISTINCT o.item_code, i.item_code AS codigo_corrigido FROM orders o LEFT JOIN items i ON i.item_code = o.item_code WHERE o.item_code NOT IN (SELECT item_code FROM items)', message: 'A junção usou o código sujo, então nenhum código encontra par e todos parecem órfãos. Padronize o código de orders dentro da condição do JOIN.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O tesoureiro quer o faturamento por cliente, e há uma exigência: a soma das linhas do relatório precisa bater com o total do caixa. Alguns pedidos têm client_id inexistente ou NULL e ninguém sabe ainda a quem pertencem. Qual abordagem atende melhor?',
          options: [
            'INNER JOIN com clients: pedidos sem cliente válido não são confiáveis e devem sair do relatório.',
            "LEFT JOIN com clients e COALESCE(nome, 'Cliente desconhecido'): o total bate e o problema fica visível em uma linha própria.",
            'Apagar de orders os lançamentos órfãos antes de rodar o relatório, para que o JOIN não encontre problemas.',
            'Atribuir os pedidos órfãos ao cliente de menor id, para que nenhum valor fique sem dono.',
          ],
          correct: 1,
          explanation: "Com LEFT JOIN nenhum pedido se perde, então a soma bate com o caixa, e o grupo 'Cliente desconhecido' mostra quanto dinheiro depende de correção no cadastro. O INNER JOIN some com o valor sem avisar; apagar ou reatribuir dados destrói a evidência e inventa informação.",
          skills: ['sql.orphan-keys', 'sql.left-join', 'sql.validation'],
          hints: [
            'Releia a exigência: a soma das linhas precisa bater com o caixa. Quais opções perdem valor no caminho?',
            'INNER JOIN descarta linhas sem correspondência. Alterar ou apagar dados na origem para fazer um relatório funcionar também tem custo.',
            'A melhor opção preserva todos os pedidos e torna o problema visível, sem inventar um dono para ele.',
          ],
          commonErrors: [
            { option: 0, message: 'O INNER JOIN tira os pedidos órfãos do relatório sem avisar: a soma deixa de bater com o caixa e ninguém fica sabendo do problema.' },
          ],
        },
        {
          dataset: D,
          prompt: "Monte o faturamento por cliente com status pago (em qualquer grafia), usando só o lançamento mais recente de cada order_ref. Mostre o nome padronizado do cliente (cliente, com espaços removidos e iniciais maiúsculas) e a soma de amount (faturamento). Pedidos cujo cliente não existe ou está ausente entram juntos como 'Cliente desconhecido'. Valores fora de faixa ainda não devem ser tratados.",
          expectedColumns: ['cliente', 'faturamento'],
          solution: `WITH ${ULT}\nSELECT COALESCE(INITCAP(TRIM(c.name)), 'Cliente desconhecido') AS cliente, SUM(u.amount) AS faturamento\nFROM ult u\nLEFT JOIN clients c ON c.client_id = u.client_id\nWHERE LOWER(TRIM(u.status)) = 'pago'\nGROUP BY 1`,
          skills: ['sql.orphan-keys', 'sql.left-join', 'sql.dedup'],
          hints: [
            'São três cuidados ao mesmo tempo: deduplicar os lançamentos, padronizar o status e não perder os pedidos sem cliente válido.',
            'Deduplique em uma CTE, depois faça LEFT JOIN com clients. O nome do cliente vem NULL para os órfãos, e é aí que entra o rótulo.',
            "Agrupe por COALESCE(INITCAP(TRIM(c.name)), 'Cliente desconhecido') e filtre LOWER(TRIM(u.status)) = 'pago'.",
          ],
          explanation: `WITH ${ULT}\nSELECT COALESCE(INITCAP(TRIM(c.name)), 'Cliente desconhecido') AS cliente, SUM(u.amount) AS faturamento\nFROM ult u\nLEFT JOIN clients c ON c.client_id = u.client_id\nWHERE LOWER(TRIM(u.status)) = 'pago'\nGROUP BY 1\n\nO LEFT JOIN mantém os três pedidos pagos de clientes inexistentes no grupo 'Cliente desconhecido' (398,00), então a soma do relatório bate com o total pago. Agrupar pelo nome padronizado ainda junta os registros duplicados de Bram, Cira e Hugo.`,
          commonErrors: [
            { solution: `WITH ${ULT} SELECT INITCAP(TRIM(c.name)) AS cliente, SUM(u.amount) AS faturamento FROM ult u JOIN clients c ON c.client_id = u.client_id WHERE LOWER(TRIM(u.status)) = 'pago' GROUP BY 1`, message: "O INNER JOIN descartou os pedidos de clientes inexistentes: 398,00 sumiram do relatório. Use LEFT JOIN e o rótulo 'Cliente desconhecido'." },
            { solution: "SELECT COALESCE(INITCAP(TRIM(c.name)), 'Cliente desconhecido') AS cliente, SUM(o.amount) AS faturamento FROM orders o LEFT JOIN clients c ON c.client_id = o.client_id WHERE LOWER(TRIM(o.status)) = 'pago' GROUP BY 1", message: 'Sem deduplicar, as cópias da importação somam duas vezes. Use só o lançamento mais recente de cada order_ref.' },
          ],
        },
        {
          dataset: D,
          prompt: "Do lado do caixa, há pagamentos que não podem ser casados com um pedido. Liste payment_id e o motivo (motivo): 'pedido inexistente' quando o order_ref do pagamento não existe em orders, ou 'pagamento repetido' quando o pedido existe mas já tinha recebido um pagamento anterior (de payment_id menor).",
          expectedColumns: ['payment_id', 'motivo'],
          solution: "WITH p AS (\n  SELECT payment_id, order_ref,\n         ROW_NUMBER() OVER (PARTITION BY order_ref ORDER BY payment_id) AS n\n  FROM payments\n)\nSELECT payment_id,\n       CASE WHEN NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref) THEN 'pedido inexistente'\n            ELSE 'pagamento repetido' END AS motivo\nFROM p\nWHERE n > 1\n   OR NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)",
          skills: ['sql.orphan-keys', 'sql.exists', 'sql.dedup'],
          hints: [
            'São dois problemas diferentes do lado de payments: chave sem par em orders e o mesmo pedido pago mais de uma vez.',
            'NOT EXISTS detecta o order_ref inexistente. Para o repetido, numere os pagamentos de cada order_ref por payment_id: o primeiro é legítimo, os seguintes não.',
            "Numere com ROW_NUMBER() OVER (PARTITION BY order_ref ORDER BY payment_id) numa CTE e mantenha n > 1 OR NOT EXISTS (...), rotulando com CASE.",
          ],
          explanation: "WITH p AS (\n  SELECT payment_id, order_ref,\n         ROW_NUMBER() OVER (PARTITION BY order_ref ORDER BY payment_id) AS n\n  FROM payments\n)\nSELECT payment_id,\n       CASE WHEN NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref) THEN 'pedido inexistente'\n            ELSE 'pagamento repetido' END AS motivo\nFROM p\nWHERE n > 1\n   OR NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)\n\nOs pagamentos 48 e 49 apontam para pedidos que não existem, e o 47 paga de novo o G-1020. O primeiro pagamento de cada pedido continua válido; só o excedente é sinalizado.",
          commonErrors: [
            { solution: "SELECT payment_id, 'pedido inexistente' AS motivo FROM payments p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.order_ref = p.order_ref)", message: 'Faltou o pagamento repetido: o G-1020 foi pago duas vezes, e o segundo pagamento (47) também não pode ser casado com um pedido.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Considere só o lançamento mais recente de cada order_ref. Quantos pedidos desapareceriam de um relatório que fizesse INNER JOIN de orders com clients (por client_id) e com items (comparando item_code exatamente como está gravado)?',
          answers: [9],
          explanation: "Cinco pedidos perdem o cliente (ids 99 e 77 inexistentes e dois NULL) e quatro perdem o item ('p-03', ' P-05', 'P-07 ' e 'P-99'). Nenhum pedido tem os dois problemas, então são 9 pedidos fora do relatório, três deles só por causa de digitação.",
          skills: ['sql.orphan-keys', 'sql.inner-join', 'sql.validation'],
          hints: [
            'Um pedido desaparece de um INNER JOIN se faltar par em qualquer uma das duas junções.',
            'Use LEFT JOIN nas duas tabelas e conte os pedidos em que o lado de clients OU o lado de items ficou NULL.',
            'Sobre a CTE deduplicada, faça os dois LEFT JOIN e conte COUNT(DISTINCT order_ref) WHERE c.client_id IS NULL OR i.item_code IS NULL.',
          ],
          commonErrors: [
            { answer: 6, message: 'Esse número só considera um dos lados ou normalizou os códigos de item. A pergunta é sobre o INNER JOIN com o código exatamente como está gravado: os falsos órfãos também somem.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M5
    {
      title: 'Datas e Moedas de Dois Sistemas',
      briefing: "A tabela payments guarda datas e valores como texto, e cada sistema escrevia de um jeito: o novo grava '2026-03-14' e '240.00'; o legado grava '14/03/2026' e 'R$ 240,00'. Para converter: to_date(texto, 'DD/MM/YYYY') lê uma data no formato brasileiro, texto::date lê o formato ISO, REPLACE troca pedaços de texto e texto::numeric transforma em número. Converta, reconcilie e interprete o que os números dizem.",
      difficulty: 'hard',
      exercises: [
        {
          dataset: D,
          prompt: "Converta a data de cada pagamento para o tipo date. Mostre payment_id e a data convertida (data_pagamento), lembrando que paid_on vem como 'YYYY-MM-DD' em alguns registros e como 'DD/MM/YYYY' em outros.",
          expectedColumns: ['payment_id', 'data_pagamento'],
          solution: "SELECT payment_id,\n       CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY')\n            ELSE paid_on::date END AS data_pagamento\nFROM payments",
          skills: ['sql.dates', 'sql.cast', 'sql.case'],
          hints: [
            'Uma conversão única não serve para os dois formatos. É preciso reconhecer o formato de cada linha antes de converter.',
            "Um padrão LIKE com _ (um caractere qualquer) reconhece 'DD/MM/YYYY'. Para esse formato use to_date com máscara; para o ISO, o cast direto funciona.",
            "CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END.",
          ],
          explanation: "SELECT payment_id,\n       CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY')\n            ELSE paid_on::date END AS data_pagamento\nFROM payments\n\nO CASE escolhe a conversão pelo formato do texto. Converter '15/01/2026' com cast direto ou com máscara de mês primeiro falha (não existe mês 15) ou, pior, troca dia e mês sem erro quando o dia é até 12.",
        },
        {
          dataset: D,
          prompt: "Complete a consulta do contexto para que valor seja o número de cada pagamento, funcionando tanto para '240.00' quanto para 'R$ 98,00'. Mostre payment_id e valor.",
          context: {
            text: 'Consulta incompleta deixada pelo escriba:',
            code: { language: 'sql', source: "SELECT payment_id,\n       ( ??? )::numeric AS valor\nFROM payments" },
          },
          expectedColumns: ['payment_id', 'valor'],
          solution: `SELECT payment_id,\n       ${MONEY} AS valor\nFROM payments`,
          skills: ['sql.cast', 'sql.text-functions', 'sql.dirty-data'],
          hints: [
            "Liste o que impede 'R$ 98,00' de virar número: um prefixo de moeda, um espaço e a vírgula como separador decimal.",
            'REPLACE(texto, de, para) troca todas as ocorrências de um trecho. Encadeie as trocas e use TRIM para o espaço que sobrar.',
            "Remova 'R$' com REPLACE, aplique TRIM e depois troque ',' por '.' antes do ::numeric.",
          ],
          explanation: `SELECT payment_id,\n       ${MONEY} AS valor\nFROM payments\n\nA mesma expressão serve aos dois formatos: no texto do sistema novo não há 'R$' nem vírgula, então os REPLACE não mudam nada. Isso só é seguro porque nenhum valor usa separador de milhar; com '1.200,00' a troca simples quebraria.`,
          commonErrors: [
            { solution: "SELECT payment_id, REPLACE(REPLACE(amount_text, 'R$', ''), ',', '')::numeric AS valor FROM payments", message: "Remover a vírgula em vez de trocá-la por ponto multiplica por 100 os valores do sistema legado: 'R$ 98,00' vira 9800. A vírgula é o separador decimal." },
          ],
        },
        {
          dataset: D,
          prompt: "Quanto entrou no caixa em cada mês? Some todos os pagamentos de payments pelo mês da data de pagamento. Mostre o mês no formato 'YYYY-MM' (mes) e o valor recebido (recebido), em ordem cronológica.",
          expectedColumns: ['mes', 'recebido'],
          ordered: true,
          solution: `WITH p AS (\n  SELECT ${PAYDATE} AS data_pagamento,\n         ${MONEY} AS valor\n  FROM payments\n)\nSELECT to_char(data_pagamento, 'YYYY-MM') AS mes, SUM(valor) AS recebido\nFROM p\nGROUP BY 1\nORDER BY 1`,
          skills: ['sql.date-trunc', 'sql.cast', 'sql.cte'],
          hints: [
            'Data e valor estão em texto e em dois formatos. Converta os dois antes de pensar em agrupar.',
            'Faça a conversão numa CTE e agrupe na consulta de fora, pelo mês da data já convertida.',
            "Na CTE, use o CASE com to_date e a expressão com REPLACE; fora dela, to_char(data_pagamento, 'YYYY-MM'), SUM(valor) e ORDER BY 1.",
          ],
          explanation: `WITH p AS (\n  SELECT ${PAYDATE} AS data_pagamento,\n         ${MONEY} AS valor\n  FROM payments\n)\nSELECT to_char(data_pagamento, 'YYYY-MM') AS mes, SUM(valor) AS recebido\nFROM p\nGROUP BY 1\nORDER BY 1\n\nAgrupar pelo texto original (por exemplo, os 7 primeiros caracteres de paid_on) criaria grupos como '09/01/2'. Converter primeiro garante que os dois sistemas caiam no mesmo calendário.`,
          commonErrors: [
            { solution: `SELECT LEFT(paid_on, 7) AS mes, SUM(${MONEY}) AS recebido FROM payments GROUP BY 1 ORDER BY 1`, message: "Cortar o texto de paid_on só funciona para o formato ISO. As datas do sistema legado viram grupos como '09/01/2'. Converta a data antes de agrupar." },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O tesoureiro comparou o faturado (pedidos pagos, versão mais recente, pelo mês do pedido) com o recebido (pagamentos convertidos, pelo mês do pagamento). Abril chamou atenção. Qual explicação é a mais provável para a diferença de abril?',
          context: {
            table: {
              caption: 'Faturado x recebido (R$)',
              columns: ['mes', 'faturado', 'recebido'],
              rows: [['2026-01', 5360.0, 5360.0], ['2026-02', 2963.9, 3195.8], ['2026-03', 1663.0, 1943.0], ['2026-04', 71922.2, 1482.2], ['2026-05', 1442.0, 1882.0], ['2026-06', 1807.2, 1871.7]],
            },
          },
          options: [
            'Os clientes de abril atrasaram os pagamentos, que devem cair nos meses seguintes.',
            'Um lançamento fora de faixa (500 unidades de um item de 140,00) inflou o faturado; ele nunca foi pago.',
            'As cópias da importação dupla de abril (G-1036 e G-1044) ainda estão somadas no faturado.',
            'A conversão das datas do sistema legado jogou pagamentos de abril para outro mês.',
          ],
          correct: 1,
          explanation: 'A diferença de abril (cerca de 70 mil) é do tamanho de um único lançamento: G-1046, com 500 unidades a 140,00. Atrasos e conversões de data deslocam valores pequenos entre meses vizinhos, e as cópias já foram removidas ao usar só a versão mais recente. Um desvio desse tamanho pede uma checagem de valores fora de faixa.',
          skills: ['sql.interpretation', 'sql.dirty-data', 'sql.validation'],
          hints: [
            'Compare a ordem de grandeza da diferença de abril com a dos outros meses.',
            'Atrasos e erros de data movem dinheiro entre meses, mas a soma do semestre continuaria parecida. Aqui o faturado do semestre é muito maior que o recebido.',
            'Procure em orders um lançamento de abril cujo valor sozinho explique uma diferença de cerca de 70 mil.',
          ],
          commonErrors: [
            { option: 0, message: 'Atrasos deslocariam valores para maio e junho, mas os meses seguintes não recebem nada perto de 70 mil a mais. A diferença é de um lançamento só, fora de faixa.' },
          ],
        },
        {
          dataset: D,
          prompt: 'Reconcilie pedidos e pagamentos. Considerando o lançamento mais recente de cada order_ref com status pago (qualquer grafia), mostre order_ref, o valor do pedido (valor_pedido) e o total pago para ele (valor_pago, 0 quando não houver pagamento), apenas quando os dois valores forem diferentes. Um valor de pedido ausente também conta como diferente.',
          expectedColumns: ['order_ref', 'valor_pedido', 'valor_pago'],
          solution: `WITH ${ULT},\npag AS (\n  SELECT order_ref, SUM(${MONEY}) AS pago\n  FROM payments\n  GROUP BY order_ref\n)\nSELECT u.order_ref, u.amount AS valor_pedido, COALESCE(p.pago, 0) AS valor_pago\nFROM ult u\nLEFT JOIN pag p ON p.order_ref = u.order_ref\nWHERE LOWER(TRIM(u.status)) = 'pago'\n  AND u.amount IS DISTINCT FROM COALESCE(p.pago, 0)`,
          skills: ['sql.validation', 'sql.null-logic', 'sql.cte-chain'],
          hints: [
            'Um pedido pode ter mais de um pagamento. Antes de comparar, cada lado precisa estar na granularidade de um pedido.',
            'Agregue payments por order_ref numa CTE e junte com os pedidos deduplicados por LEFT JOIN. Para comparar valores que podem ser NULL, <> não basta.',
            'Use u.amount IS DISTINCT FROM COALESCE(p.pago, 0): ele trata NULL como um valor comparável, ao contrário de <>.',
          ],
          explanation: `WITH ${ULT},\npag AS (\n  SELECT order_ref, SUM(${MONEY}) AS pago\n  FROM payments\n  GROUP BY order_ref\n)\nSELECT u.order_ref, u.amount AS valor_pedido, COALESCE(p.pago, 0) AS valor_pago\nFROM ult u\nLEFT JOIN pag p ON p.order_ref = u.order_ref\nWHERE LOWER(TRIM(u.status)) = 'pago'\n  AND u.amount IS DISTINCT FROM COALESCE(p.pago, 0)\n\nAgregar os pagamentos antes do JOIN evita o fan-out do G-1020, que foi pago duas vezes. IS DISTINCT FROM mantém o G-1060, cujo valor é NULL: com <>, a comparação daria desconhecido e ele sumiria da reconciliação.`,
          commonErrors: [
            { solution: `WITH ${ULT}, pag AS (SELECT order_ref, SUM(${MONEY}) AS pago FROM payments GROUP BY order_ref) SELECT u.order_ref, u.amount AS valor_pedido, COALESCE(p.pago, 0) AS valor_pago FROM ult u LEFT JOIN pag p ON p.order_ref = u.order_ref WHERE LOWER(TRIM(u.status)) = 'pago' AND u.amount <> COALESCE(p.pago, 0)`, message: 'Com <>, a comparação com o valor NULL do G-1060 dá desconhecido e ele some da lista. Use IS DISTINCT FROM para tratar NULL como diferente.' },
          ],
        },
        {
          kind: 'answer',
          format: 'number',
          prompt: 'Quantos dias, em média, a guilda espera entre o pedido e o pagamento? Use o lançamento mais recente de cada order_ref, a data do primeiro pagamento de cada pedido e só os pedidos que têm pagamento. Responda com duas casas decimais.',
          answers: [2.46],
          explanation: 'Agregando os pagamentos por pedido (MIN da data convertida) e juntando com os 46 pedidos deduplicados que têm pagamento, a média de order_date até o pagamento é 2,46 dias. Sem agregar, o G-1020 entra duas vezes; sem deduplicar, as cópias da importação entram em dobro.',
          skills: ['sql.date-math', 'sql.fan-out', 'sql.cte-chain'],
          hints: [
            'Há duas fontes de duplicação aqui: lançamentos repetidos em orders e um pedido pago duas vezes em payments.',
            'Leve cada lado à granularidade de um pedido antes do JOIN: deduplique orders e agregue payments por order_ref com MIN da data convertida.',
            'Subtrair duas datas no PostgreSQL dá o número de dias. Calcule ROUND(AVG(data_pagamento - order_date), 2).',
          ],
          commonErrors: [
            { answer: 2.45, message: 'O pagamento duplicado do G-1020 entrou duas vezes na média. Agregue payments por order_ref (MIN da data) antes de juntar com os pedidos.' },
            { answer: 2.5, message: 'As cópias da importação dupla entraram na média. Use só o lançamento mais recente de cada order_ref.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M6
    {
      title: 'Valores Fora do Mapa',
      briefing: 'Quantidade zero, quantidade negativa, quinhentas unidades de um escudo, um pedido em 1900 e outro em 2062. Valores fora de faixa não quebram a consulta, quebram a conclusão. E algumas armadilhas de NULL esperam quem filtra sem pensar. Período válido do livro: o ano de 2026; fechamento do relatório: 2026-06-30.',
      difficulty: 'hard',
      exercises: [
        {
          dataset: D,
          prompt: "Liste os lançamentos de orders com algum valor fora de faixa: entry_id e o problema (problema), com estes rótulos, nesta prioridade: 'quantidade inválida' (quantity <= 0), 'quantidade suspeita' (quantity > 100), 'valor ausente' (amount NULL) e 'data fora do período' (order_date fora de 2026).",
          expectedColumns: ['entry_id', 'problema'],
          solution: "SELECT entry_id,\n       CASE WHEN quantity <= 0 THEN 'quantidade inválida'\n            WHEN quantity > 100 THEN 'quantidade suspeita'\n            WHEN amount IS NULL THEN 'valor ausente'\n            ELSE 'data fora do período' END AS problema\nFROM orders\nWHERE quantity <= 0 OR quantity > 100 OR amount IS NULL\n   OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'",
          skills: ['sql.dirty-data', 'sql.case', 'sql.null-filter'],
          hints: [
            'São duas partes: o WHERE escolhe as linhas com qualquer problema e o CASE dá o rótulo de cada uma.',
            'O CASE para na primeira condição verdadeira, então a ordem dos WHEN é a prioridade pedida. Para valor ausente, lembre como se testa NULL.',
            "No WHERE, junte as quatro condições com OR (a data fora de 2026 é order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'); o último rótulo pode ficar no ELSE.",
          ],
          explanation: "SELECT entry_id,\n       CASE WHEN quantity <= 0 THEN 'quantidade inválida'\n            WHEN quantity > 100 THEN 'quantidade suspeita'\n            WHEN amount IS NULL THEN 'valor ausente'\n            ELSE 'data fora do período' END AS problema\nFROM orders\nWHERE quantity <= 0 OR quantity > 100 OR amount IS NULL\n   OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'\n\nO ELSE é seguro porque o WHERE já garantiu que toda linha tem ao menos um problema. Um teste amount = NULL nunca seria verdadeiro e deixaria o G-1060 de fora.",
          commonErrors: [
            { solution: "SELECT entry_id, CASE WHEN quantity <= 0 THEN 'quantidade inválida' WHEN quantity > 100 THEN 'quantidade suspeita' WHEN amount = NULL THEN 'valor ausente' ELSE 'data fora do período' END AS problema FROM orders WHERE quantity <= 0 OR quantity > 100 OR amount = NULL OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'", message: 'amount = NULL nunca é verdadeiro, então o lançamento sem valor sumiu da lista. Teste ausência com IS NULL.' },
          ],
        },
        {
          dataset: D,
          prompt: 'Qual o efeito das anomalias no ticket médio? Considerando o lançamento mais recente de cada order_ref com status pago, mostre em uma linha o ticket médio de todos eles (ticket_bruto) e o ticket médio só dos que têm quantity entre 1 e 100 e order_date em 2026 (ticket_limpo), ambos com duas casas decimais.',
          expectedColumns: ['ticket_bruto', 'ticket_limpo'],
          solution: `WITH ${ULT}\nSELECT ROUND(AVG(amount), 2) AS ticket_bruto,\n       ROUND(AVG(amount) FILTER (WHERE quantity BETWEEN 1 AND 100\n                                   AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'), 2) AS ticket_limpo\nFROM ult\nWHERE LOWER(TRIM(status)) = 'pago'`,
          skills: ['sql.conditional-agg', 'sql.dirty-data', 'sql.dedup'],
          hints: [
            'As duas médias saem do mesmo conjunto de pedidos pagos; só uma delas descarta as anomalias.',
            'Uma agregação com FILTER (WHERE ...) calcula sobre um subconjunto sem precisar de outra consulta. Deduplique antes numa CTE.',
            "Na CTE deduplicada com status pago, calcule ROUND(AVG(amount), 2) e ROUND(AVG(amount) FILTER (WHERE quantity BETWEEN 1 AND 100 AND ...), 2).",
          ],
          explanation: `WITH ${ULT}\nSELECT ROUND(AVG(amount), 2) AS ticket_bruto,\n       ROUND(AVG(amount) FILTER (WHERE quantity BETWEEN 1 AND 100\n                                   AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'), 2) AS ticket_limpo\nFROM ult\nWHERE LOWER(TRIM(status)) = 'pago'\n\nUm único lançamento de 70 mil multiplica o ticket médio. AVG já ignora o amount NULL, então ele não precisa de filtro extra, mas a média bruta mostra por que nenhum indicador deve ser publicado antes da checagem de faixa.`,
          commonErrors: [
            { solution: "SELECT ROUND(AVG(amount), 2) AS ticket_bruto, ROUND(AVG(amount) FILTER (WHERE quantity BETWEEN 1 AND 100 AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'), 2) AS ticket_limpo FROM orders WHERE LOWER(TRIM(status)) = 'pago'", message: 'Sem deduplicar, as cópias da importação entram nas duas médias. Use só o lançamento mais recente de cada order_ref.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O lançamento G-1046 registra 500 unidades do Escudo de Integridade (70 mil). O cliente nunca comprou mais de 4 unidades e não há pagamento para esse pedido. O relatório mensal sai hoje. Qual tratamento é o mais defensável?',
          options: [
            'Excluir o lançamento da consulta sem mencionar, porque claramente é um erro.',
            'Corrigir para 5 unidades direto na tabela, porque provavelmente foi um zero a mais.',
            'Manter o valor no relatório como está, porque não cabe ao analista julgar os dados.',
            'Marcar o lançamento como suspeito, publicar os indicadores sem ele informando a exclusão e pedir confirmação à origem.',
          ],
          correct: 3,
          explanation: 'Sinalizar e excluir de forma explícita protege o relatório sem destruir a evidência. Corrigir no palpite inventa um dado; excluir em silêncio esconde o problema de quem lê; manter distorce todos os indicadores do mês. A correção definitiva cabe a quem conhece o pedido.',
          skills: ['sql.dirty-data', 'sql.interpretation', 'sql.business-metric'],
          hints: [
            'Pense em três coisas: a qualidade do indicador publicado hoje, a transparência para quem lê e o dado original.',
            'Desconfie das opções que alteram a origem com base em suposição ou que escondem a decisão tomada.',
            'A melhor opção não altera o dado original, não distorce o indicador e deixa a decisão registrada.',
          ],
          commonErrors: [
            { option: 1, message: 'Corrigir para 5 é um palpite: podia ser 50, 5 ou um pedido de outro item. Alterar a origem sem confirmação troca um erro visível por um erro invisível.' },
          ],
        },
        {
          dataset: D,
          prompt: "Cruze cadastro e pedidos em busca de datas impossíveis. Liste client_id e o motivo (motivo): 'cadastro com data impossível' quando signup_date é anterior a 2020-01-01 ou posterior ao fechamento (2026-06-30), ou 'comprou antes de se cadastrar' quando o cliente tem algum lançamento com order_date em 2026 anterior ao seu signup_date.",
          expectedColumns: ['client_id', 'motivo'],
          solution: "SELECT client_id, 'cadastro com data impossível' AS motivo\nFROM clients\nWHERE signup_date < DATE '2020-01-01' OR signup_date > DATE '2026-06-30'\nUNION ALL\nSELECT c.client_id, 'comprou antes de se cadastrar'\nFROM clients c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.client_id = c.client_id\n    AND o.order_date >= DATE '2026-01-01' AND o.order_date < DATE '2027-01-01'\n    AND o.order_date < c.signup_date\n)",
          skills: ['sql.dirty-data', 'sql.exists', 'sql.set-ops'],
          hints: [
            'São duas regras independentes, uma só sobre clients e outra que compara clients com orders.',
            'Escreva uma consulta para cada regra e empilhe os resultados com UNION ALL. A segunda regra é uma pergunta de existência com uma condição entre as duas tabelas.',
            "Na segunda parte, use EXISTS (SELECT 1 FROM orders o WHERE o.client_id = c.client_id AND o.order_date em 2026 AND o.order_date < c.signup_date).",
          ],
          explanation: "SELECT client_id, 'cadastro com data impossível' AS motivo\nFROM clients\nWHERE signup_date < DATE '2020-01-01' OR signup_date > DATE '2026-06-30'\nUNION ALL\nSELECT c.client_id, 'comprou antes de se cadastrar'\nFROM clients c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.client_id = c.client_id\n    AND o.order_date >= DATE '2026-01-01' AND o.order_date < DATE '2027-01-01'\n    AND o.order_date < c.signup_date\n)\n\nA restrição a 2026 importa: sem ela, o pedido com a data de preenchimento 1900-01-01 acusaria a cliente 5 de comprar antes do cadastro, quando o erro está no pedido. Uma regra de qualidade não deve propagar o erro de outra.",
          commonErrors: [
            { solution: "SELECT client_id, 'cadastro com data impossível' AS motivo FROM clients WHERE signup_date < DATE '2020-01-01' OR signup_date > DATE '2026-06-30' UNION ALL SELECT c.client_id, 'comprou antes de se cadastrar' FROM clients c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.client_id = c.client_id AND o.order_date < c.signup_date)", message: 'Sem limitar os pedidos a 2026, o lançamento com data 1900-01-01 acusa a cliente 5. O erro está na data do pedido, não no cadastro dela.' },
          ],
        },
        {
          dataset: D,
          prompt: 'A consulta do contexto deveria listar os clientes que nunca fizeram nenhum lançamento em orders, mas devolve zero linhas, embora existam clientes sem pedidos. Escreva a versão correta, retornando client_id.',
          context: {
            code: { language: 'sql', source: 'SELECT client_id\nFROM clients\nWHERE client_id NOT IN (SELECT client_id FROM orders)' },
          },
          expectedColumns: ['client_id'],
          solution: 'SELECT c.client_id\nFROM clients c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.client_id = c.client_id)',
          skills: ['sql.exists', 'sql.null-logic', 'sql.debug'],
          hints: [
            'Olhe os valores que a subconsulta devolve. Algum deles é especial?',
            'Se a lista do NOT IN contém um NULL, a comparação com ele é desconhecida e nenhuma linha passa. NOT EXISTS não sofre desse problema.',
            "Troque por NOT EXISTS (SELECT 1 FROM orders o WHERE o.client_id = c.client_id), ou filtre WHERE client_id IS NOT NULL dentro da subconsulta.",
          ],
          explanation: 'SELECT c.client_id\nFROM clients c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.client_id = c.client_id)\n\nOrders tem lançamentos com client_id NULL. x NOT IN (..., NULL) equivale a x <> ... AND x <> NULL, e x <> NULL é desconhecido, então nenhum cliente passa. NOT EXISTS compara linha a linha e ignora os NULL.',
          commonErrors: [
            { solution: 'SELECT client_id FROM clients WHERE client_id NOT IN (SELECT client_id FROM orders)', message: 'Essa é a consulta original: o NULL dentro da subconsulta faz o NOT IN nunca ser verdadeiro. Use NOT EXISTS ou elimine os NULL da lista.' },
          ],
        },
        {
          dataset: D,
          prompt: 'Quantos compradores a guilda realmente tem? Considerando o lançamento mais recente de cada order_ref com status pago e apenas clientes existentes no cadastro, mostre em uma linha quantos registros de cliente distintos compraram (registros) e quantas pessoas distintas isso representa (pessoas), usando como pessoa o id canônico: o menor client_id com o mesmo email padronizado, ou o próprio id quando não há email utilizável.',
          expectedColumns: ['registros', 'pessoas'],
          solution: `WITH ${ULT},\n${CANON}\nSELECT COUNT(DISTINCT u.client_id) AS registros, COUNT(DISTINCT k.cliente) AS pessoas\nFROM ult u\nJOIN canon k ON k.client_id = u.client_id\nWHERE LOWER(TRIM(u.status)) = 'pago'`,
          skills: ['sql.dedup', 'sql.count-distinct', 'sql.cte-chain'],
          hints: [
            'Registro e pessoa não são a mesma coisa neste cadastro: Bram tem três registros e todos compraram.',
            'Monte numa CTE o mapa de identidades (id canônico por client_id) e junte com os pedidos deduplicados. Cuidado com os clientes sem email no mapa.',
            "Conte COUNT(DISTINCT u.client_id) e COUNT(DISTINCT k.cliente), onde k.cliente vem do CASE com MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email))).",
          ],
          explanation: `WITH ${ULT},\n${CANON}\nSELECT COUNT(DISTINCT u.client_id) AS registros, COUNT(DISTINCT k.cliente) AS pessoas\nFROM ult u\nJOIN canon k ON k.client_id = u.client_id\nWHERE LOWER(TRIM(u.status)) = 'pago'\n\nContar client_id superestima a base de clientes, porque registros duplicados de uma mesma pessoa contam como pessoas diferentes. O INNER JOIN com o mapa já descarta os órfãos, como o enunciado pede.`,
          commonErrors: [
            { solution: `WITH ${ULT}, canon AS (SELECT client_id, CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id ELSE MIN(client_id) OVER (PARTITION BY email) END AS cliente FROM clients) SELECT COUNT(DISTINCT u.client_id) AS registros, COUNT(DISTINCT k.cliente) AS pessoas FROM ult u JOIN canon k ON k.client_id = u.client_id WHERE LOWER(TRIM(u.status)) = 'pago'`, message: 'Particionar pelo email cru deixa de fundir os registros que só diferem por maiúsculas ou espaços, e a contagem de pessoas fica alta demais. Padronize com LOWER(TRIM(email)) antes de particionar.' },
          ],
        },
      ],
    },
    // ------------------------------------------------------------------ M7
    {
      title: 'O Relatório Limpo da Guilda',
      briefing: "Chegou a hora de entregar o relatório oficial. Um pedido válido é: o lançamento mais recente de cada order_ref; status pago em qualquer grafia; quantity entre 1 e 100; amount preenchido; order_date em 2026. Códigos de item comparam depois de UPPER(TRIM()). A pessoa de um registro é o id canônico (menor client_id com o mesmo email padronizado, ou o próprio id sem email utilizável). Cada pergunta abaixo usa essa definição; nada de dica de técnica.",
      difficulty: 'hard',
      exercises: [
        {
          dataset: D,
          prompt: "Faturamento por categoria de item: mostre a categoria padronizada (categoria, sem espaços nas pontas e com inicial maiúscula) e a soma de amount dos pedidos válidos (faturamento). Pedidos cujo item não existe no cadastro entram como 'Sem categoria'.",
          expectedColumns: ['categoria', 'faturamento'],
          solution: `WITH ${VALID}\nSELECT COALESCE(INITCAP(TRIM(i.category)), 'Sem categoria') AS categoria, SUM(v.amount) AS faturamento\nFROM validos v\nLEFT JOIN items i ON i.item_code = v.item_code\nGROUP BY 1`,
          skills: ['sql.cte-chain', 'sql.dirty-data', 'sql.left-join'],
          hints: [
            'Monte primeiro o conjunto de pedidos válidos, com todas as regras do briefing, e só depois pense na categoria.',
            'Em CTEs encadeadas: deduplique, aplique os filtros de status e faixa, normalize o código. Depois faça LEFT JOIN com items e padronize a categoria.',
            "Na consulta final, agrupe por COALESCE(INITCAP(TRIM(i.category)), 'Sem categoria') e some amount.",
          ],
          explanation: `WITH ${VALID}\nSELECT COALESCE(INITCAP(TRIM(i.category)), 'Sem categoria') AS categoria, SUM(v.amount) AS faturamento\nFROM validos v\nLEFT JOIN items i ON i.item_code = v.item_code\nGROUP BY 1\n\nCada regra elimina um tipo de ruído numa etapa nomeada, o que deixa a consulta auditável. O código normalizado recupera os falsos órfãos, e o LEFT JOIN mantém o pedido do item 'P-99' visível em 'Sem categoria'.`,
          commonErrors: [
            { solution: `WITH ${VALID} SELECT INITCAP(TRIM(i.category)) AS categoria, SUM(v.amount) AS faturamento FROM validos v JOIN items i ON i.item_code = v.item_code GROUP BY 1`, message: "O INNER JOIN descartou o pedido do item inexistente 'P-99', e o total do relatório deixou de bater com o total dos pedidos válidos. Mantenha-o como 'Sem categoria'." },
            { solution: `WITH ${ULT}, validos AS (SELECT order_ref, client_id, item_code, order_date, quantity, amount FROM ult WHERE LOWER(TRIM(status)) = 'pago' AND quantity BETWEEN 1 AND 100 AND amount IS NOT NULL AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01') SELECT COALESCE(INITCAP(TRIM(i.category)), 'Sem categoria') AS categoria, SUM(v.amount) AS faturamento FROM validos v LEFT JOIN items i ON i.item_code = v.item_code GROUP BY 1`, message: "Sem normalizar o código do item, ' P-05' não encontra o Pergaminho de Consulta e o pedido cai em 'Sem categoria'. Compare com UPPER(TRIM(item_code))." },
          ],
        },
        {
          dataset: D,
          prompt: "Faturamento por cidade: mostre a cidade padronizada da pessoa (cidade) e a soma de amount dos pedidos válidos (faturamento). Use a cidade do registro canônico da pessoa; cidade NULL, vazia ou 'N/A' vira 'Não informada', e pedidos de clientes inexistentes ou ausentes entram como 'Cliente desconhecido'.",
          expectedColumns: ['cidade', 'faturamento'],
          solution: `WITH ${VALID},\n${CANON}\nSELECT CASE WHEN k.cliente IS NULL THEN 'Cliente desconhecido' ELSE ${CITY} END AS cidade,\n       SUM(v.amount) AS faturamento\nFROM validos v\nLEFT JOIN canon k ON k.client_id = v.client_id\nLEFT JOIN clients c ON c.client_id = k.cliente\nGROUP BY 1`,
          skills: ['sql.cte-chain', 'sql.coalesce', 'sql.orphan-keys'],
          hints: [
            "Há dois tipos de ausência no resultado: a pessoa existe mas não tem cidade, ou o pedido não tem pessoa. Eles têm rótulos diferentes.",
            'Junte os pedidos válidos ao mapa de identidades e, a partir do id canônico, volte a clients para buscar a cidade. Tudo com LEFT JOIN, para não perder pedidos.',
            "Use CASE WHEN k.cliente IS NULL THEN 'Cliente desconhecido' ELSE COALESCE(INITCAP(NULLIF(NULLIF(TRIM(c.city), ''), 'N/A')), 'Não informada') END.",
          ],
          explanation: `WITH ${VALID},\n${CANON}\nSELECT CASE WHEN k.cliente IS NULL THEN 'Cliente desconhecido' ELSE ${CITY} END AS cidade,\n       SUM(v.amount) AS faturamento\nFROM validos v\nLEFT JOIN canon k ON k.client_id = v.client_id\nLEFT JOIN clients c ON c.client_id = k.cliente\nGROUP BY 1\n\nO teste de k.cliente IS NULL separa o pedido sem pessoa da pessoa sem cidade antes do COALESCE, que sozinho jogaria os dois casos no mesmo grupo. Os dois LEFT JOIN garantem que a soma das cidades bata com o total dos pedidos válidos.`,
          commonErrors: [
            { solution: `WITH ${VALID}, ${CANON} SELECT ${CITY} AS cidade, SUM(v.amount) AS faturamento FROM validos v LEFT JOIN canon k ON k.client_id = v.client_id LEFT JOIN clients c ON c.client_id = k.cliente GROUP BY 1`, message: "Os pedidos de clientes inexistentes caíram em 'Não informada', misturados com pessoas reais sem cidade. São problemas diferentes: separe 'Cliente desconhecido' antes do COALESCE." },
          ],
        },
        {
          dataset: D,
          prompt: "Evolução mensal: mostre o mês do pedido no formato 'YYYY-MM' (mes), o número de pedidos válidos (pedidos) e o faturamento (faturamento), em ordem cronológica.",
          expectedColumns: ['mes', 'pedidos', 'faturamento'],
          ordered: true,
          solution: `WITH ${VALID}\nSELECT to_char(order_date, 'YYYY-MM') AS mes, COUNT(*) AS pedidos, SUM(amount) AS faturamento\nFROM validos\nGROUP BY 1\nORDER BY 1`,
          skills: ['sql.cte-chain', 'sql.date-trunc', 'sql.dirty-data'],
          hints: [
            'Com o conjunto de pedidos válidos pronto, a pergunta é uma agregação mensal comum.',
            'Depois da deduplicação, cada linha de pedidos válidos é um pedido, então COUNT(*) já conta pedidos.',
            "Agrupe por to_char(order_date, 'YYYY-MM'), conte, some amount e ordene pelo mês.",
          ],
          explanation: `WITH ${VALID}\nSELECT to_char(order_date, 'YYYY-MM') AS mes, COUNT(*) AS pedidos, SUM(amount) AS faturamento\nFROM validos\nGROUP BY 1\nORDER BY 1\n\nCom as regras aplicadas antes, abril deixa de ter 70 mil e os meses 1900-01 e 2062-03 desaparecem. A limpeza toda está na CTE; a análise final é simples justamente por isso.`,
          commonErrors: [
            { solution: `WITH ${ULT} SELECT to_char(order_date, 'YYYY-MM') AS mes, COUNT(*) AS pedidos, SUM(amount) AS faturamento FROM ult WHERE LOWER(TRIM(status)) = 'pago' GROUP BY 1 ORDER BY 1`, message: 'Faltaram as regras de faixa: o lançamento de 500 unidades infla abril e as quantidades zero e negativa entram na contagem. Aplique a definição completa de pedido válido.' },
          ],
        },
        {
          kind: 'choice',
          prompt: 'O relatório antigo somava amount de todos os lançamentos pagos (86928,30). O relatório limpo, com a definição de pedido válido, dá um total bem menor. Qual problema de qualidade responde pela maior parte dessa diferença?',
          options: [
            'A importação dupla, que somava cópias de pedidos pagos.',
            'O lançamento de 500 unidades, que nunca deveria ter entrado.',
            'Os pedidos de clientes inexistentes, que não pertencem a ninguém.',
            'As grafias diferentes de status, que faziam pedidos cancelados contarem como pagos.',
          ],
          correct: 1,
          explanation: 'O lançamento de 500 unidades vale 70 mil sozinho, enquanto as cópias somam 1770 e a quantidade negativa tira 280. Pedidos de clientes inexistentes continuam no relatório limpo (como desconhecidos), e as grafias de status nunca transformaram cancelado em pago: o filtro padronizado só junta variações de pago.',
          skills: ['sql.interpretation', 'sql.validation', 'sql.dirty-data'],
          hints: [
            'Estime o tamanho de cada problema em reais e compare com a diferença total.',
            'Alguns problemas da lista nem removem valor do relatório limpo; outros removem pouco.',
            'Some mentalmente: cópias da importação, o lançamento gigante e a quantidade negativa. Qual domina?',
          ],
          commonErrors: [
            { option: 0, message: 'A importação dupla inflava o total em 1770,00, uma parte pequena da diferença. Um único lançamento fora de faixa vale cerca de 70 mil.' },
          ],
        },
        {
          dataset: D,
          prompt: "Monte o painel de qualidade do livro: uma linha por problema (problema) com o número de ocorrências (ocorrencias), usando exatamente estes rótulos e regras sobre a tabela orders como está: 'lançamento duplicado' (lançamentos além do primeiro de cada order_ref), 'cliente inexistente' (client_id preenchido e ausente em clients), 'cliente ausente' (client_id NULL), 'item inexistente' (sem item mesmo após UPPER(TRIM())) e 'fora de faixa' (quantity fora de 1 a 100, amount NULL ou order_date fora de 2026).",
          expectedColumns: ['problema', 'ocorrencias'],
          solution: "SELECT 'lançamento duplicado' AS problema, COUNT(*) - COUNT(DISTINCT order_ref) AS ocorrencias FROM orders\nUNION ALL\nSELECT 'cliente inexistente', COUNT(*) FROM orders o\n  WHERE o.client_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM clients c WHERE c.client_id = o.client_id)\nUNION ALL\nSELECT 'cliente ausente', COUNT(*) FROM orders WHERE client_id IS NULL\nUNION ALL\nSELECT 'item inexistente', COUNT(*) FROM orders o\n  WHERE NOT EXISTS (SELECT 1 FROM items i WHERE i.item_code = UPPER(TRIM(o.item_code)))\nUNION ALL\nSELECT 'fora de faixa', COUNT(*) FROM orders\n  WHERE quantity NOT BETWEEN 1 AND 100 OR amount IS NULL\n     OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'",
          skills: ['sql.set-ops', 'sql.dirty-data', 'sql.validation'],
          hints: [
            'Cada problema é uma contagem independente sobre orders. O resultado final é a pilha dessas contagens.',
            'Escreva uma consulta de uma linha por problema, com o rótulo como texto fixo, e empilhe com UNION ALL. Para os duplicados, compare a contagem de linhas com a de pedidos distintos.',
            "Duplicados: COUNT(*) - COUNT(DISTINCT order_ref). Inexistentes: NOT EXISTS contra clients e contra items (com UPPER(TRIM(item_code))). Fora de faixa: quantity NOT BETWEEN 1 AND 100 OR amount IS NULL OR data fora de 2026.",
          ],
          explanation: "SELECT 'lançamento duplicado' AS problema, COUNT(*) - COUNT(DISTINCT order_ref) AS ocorrencias FROM orders\nUNION ALL\nSELECT 'cliente inexistente', COUNT(*) FROM orders o\n  WHERE o.client_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM clients c WHERE c.client_id = o.client_id)\nUNION ALL\nSELECT 'cliente ausente', COUNT(*) FROM orders WHERE client_id IS NULL\nUNION ALL\nSELECT 'item inexistente', COUNT(*) FROM orders o\n  WHERE NOT EXISTS (SELECT 1 FROM items i WHERE i.item_code = UPPER(TRIM(o.item_code)))\nUNION ALL\nSELECT 'fora de faixa', COUNT(*) FROM orders\n  WHERE quantity NOT BETWEEN 1 AND 100 OR amount IS NULL\n     OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'\n\nUm painel de qualidade fixo, com regras explícitas, permite acompanhar a limpeza ao longo do tempo. Sem o client_id IS NOT NULL, os ausentes seriam contados também como inexistentes, e o mesmo problema apareceria duas vezes.",
          commonErrors: [
            { solution: "SELECT 'lançamento duplicado' AS problema, COUNT(*) - COUNT(DISTINCT order_ref) AS ocorrencias FROM orders UNION ALL SELECT 'cliente inexistente', COUNT(*) FROM orders o WHERE NOT EXISTS (SELECT 1 FROM clients c WHERE c.client_id = o.client_id) UNION ALL SELECT 'cliente ausente', COUNT(*) FROM orders WHERE client_id IS NULL UNION ALL SELECT 'item inexistente', COUNT(*) FROM orders o WHERE NOT EXISTS (SELECT 1 FROM items i WHERE i.item_code = UPPER(TRIM(o.item_code))) UNION ALL SELECT 'fora de faixa', COUNT(*) FROM orders WHERE quantity NOT BETWEEN 1 AND 100 OR amount IS NULL OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'", message: "Os lançamentos com client_id NULL também passam no NOT EXISTS e foram contados como 'cliente inexistente', além de 'cliente ausente'. Exija client_id preenchido na regra de inexistente." },
            { solution: "SELECT 'lançamento duplicado' AS problema, COUNT(*) - COUNT(DISTINCT order_ref) AS ocorrencias FROM orders UNION ALL SELECT 'cliente inexistente', COUNT(*) FROM orders o WHERE o.client_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM clients c WHERE c.client_id = o.client_id) UNION ALL SELECT 'cliente ausente', COUNT(*) FROM orders WHERE client_id IS NULL UNION ALL SELECT 'item inexistente', COUNT(*) FROM orders o WHERE NOT EXISTS (SELECT 1 FROM items i WHERE i.item_code = o.item_code) UNION ALL SELECT 'fora de faixa', COUNT(*) FROM orders WHERE quantity NOT BETWEEN 1 AND 100 OR amount IS NULL OR order_date < DATE '2026-01-01' OR order_date >= DATE '2027-01-01'", message: "Sem UPPER(TRIM()), os códigos digitados de outro jeito foram contados como itens inexistentes. Só 'P-99' é órfão de verdade." },
          ],
        },
        {
          dataset: D,
          prompt: 'Para o prêmio de fidelidade, mostre as 3 pessoas com maior faturamento em pedidos válidos: o nome padronizado do registro canônico (cliente, sem espaços nas pontas e com iniciais maiúsculas) e o faturamento (faturamento), do maior para o menor. Pedidos sem cliente existente não participam.',
          expectedColumns: ['cliente', 'faturamento'],
          ordered: true,
          solution: `WITH ${VALID},\n${CANON}\nSELECT INITCAP(TRIM(c.name)) AS cliente, SUM(v.amount) AS faturamento\nFROM validos v\nJOIN canon k ON k.client_id = v.client_id\nJOIN clients c ON c.client_id = k.cliente\nGROUP BY k.cliente, c.name\nORDER BY faturamento DESC\nLIMIT 3`,
          skills: ['sql.cte-chain', 'sql.dedup', 'sql.limit'],
          hints: [
            'O prêmio é por pessoa, não por registro: os registros duplicados de uma mesma pessoa precisam somar juntos.',
            'Junte os pedidos válidos ao mapa de identidades, agrupe pelo id canônico e busque o nome no registro canônico.',
            'Agrupe por k.cliente (e pelo nome do registro canônico), some amount, ordene por faturamento DESC e limite a 3.',
          ],
          explanation: `WITH ${VALID},\n${CANON}\nSELECT INITCAP(TRIM(c.name)) AS cliente, SUM(v.amount) AS faturamento\nFROM validos v\nJOIN canon k ON k.client_id = v.client_id\nJOIN clients c ON c.client_id = k.cliente\nGROUP BY k.cliente, c.name\nORDER BY faturamento DESC\nLIMIT 3\n\nAgrupar pelo client_id original dividiria o faturamento de Bram em três registros e o tiraria do pódio. O id canônico junta a pessoa, e o nome vem do registro principal.`,
          commonErrors: [
            { solution: `WITH ${VALID} SELECT INITCAP(TRIM(c.name)) AS cliente, SUM(v.amount) AS faturamento FROM validos v JOIN clients c ON c.client_id = v.client_id GROUP BY v.client_id, c.name ORDER BY faturamento DESC LIMIT 3`, message: 'Agrupando pelo client_id original, os registros duplicados da mesma pessoa competem separados e o pódio muda. Agrupe pelo id canônico.' },
          ],
        },
      ],
    },
  ],
  exam: [
    { prompt: "Num perfil de dados, COUNT(email) = 22 e COUNT(*) = 24. O que se pode afirmar com segurança?", options: ['22 clientes têm email válido', '2 registros têm email NULL; textos vazios ainda podem estar entre os 22', 'Não há emails vazios no cadastro', 'Há 2 emails duplicados'], correct: 1, skill: 'Perfilar dados', explanation: "COUNT(coluna) só ignora NULL. Um email '' é contado como preenchido, então 22 é um limite superior para emails utilizáveis." },
    { prompt: "Qual expressão transforma ' ', '' e 'N/A' em NULL e padroniza o restante de city?", options: ["COALESCE(TRIM(city), 'N/A')", "INITCAP(NULLIF(NULLIF(TRIM(city), ''), 'N/A'))", "NULLIF(city, 'N/A')", "INITCAP(TRIM(city))"], correct: 1, skill: 'Vazios disfarçados', explanation: "TRIM reduz ' ' a '', os dois NULLIF convertem '' e 'N/A' em NULL e INITCAP padroniza o que sobrou." },
    { prompt: 'Duas linhas de orders têm o mesmo order_ref mas status diferentes. Qual é a melhor forma de deduplicar?', options: ['SELECT DISTINCT * FROM orders', 'Manter uma linha por order_ref segundo uma regra explícita, como o maior entry_id', 'Manter qualquer uma das duas, já que o pedido é o mesmo', 'Apagar as duas linhas'], correct: 1, skill: 'Deduplicação', explanation: 'DISTINCT * não remove linhas diferentes. Quando as versões divergem, a deduplicação precisa de um critério declarado (DISTINCT ON ou ROW_NUMBER com ORDER BY).' },
    { prompt: 'Para encontrar a mesma pessoa cadastrada várias vezes, você agrupa por LOWER(TRIM(email)). Que cuidado extra é necessário?', options: ['Nenhum', 'Excluir emails NULL ou vazios, que formariam um falso grupo de duplicatas', 'Usar UPPER em vez de LOWER', 'Agrupar também por client_id'], correct: 1, skill: 'Duplicatas de cadastro', explanation: 'GROUP BY e PARTITION BY colocam todos os NULL juntos. Clientes sem email não são a mesma pessoa só por não terem email.' },
    { prompt: "item_code ' P-05' em orders não encontra 'P-05' em items. Como classificar esse caso?", options: ['Órfão verdadeiro: o item não existe', 'Falso órfão: a chave existe, mas foi gravada com sujeira de digitação', 'Erro do banco de dados', 'Duplicata de item'], correct: 1, skill: 'Chaves órfãs', explanation: 'Depois de UPPER(TRIM()) o código encontra o item. Falsos órfãos se resolvem com padronização; órfãos verdadeiros exigem correção na origem ou um grupo de desconhecidos.' },
    { prompt: 'WHERE client_id NOT IN (SELECT client_id FROM orders) devolve zero linhas. Qual a causa mais provável?', options: ['Todos os clientes compraram', 'A subconsulta devolve pelo menos um NULL', 'Faltou DISTINCT na subconsulta', 'NOT IN não funciona com inteiros'], correct: 1, skill: 'NOT IN e NULL', explanation: 'Com um NULL na lista, x NOT IN (...) nunca é verdadeiro. NOT EXISTS ou um filtro IS NOT NULL na subconsulta resolvem.' },
    { prompt: "paid_on tem '2026-03-14' e '14/03/2026'. Qual conversão é correta para as duas formas?", options: ['paid_on::date em todas as linhas', "to_date(paid_on, 'DD/MM/YYYY') em todas as linhas", "CASE WHEN paid_on LIKE '__/__/____' THEN to_date(paid_on, 'DD/MM/YYYY') ELSE paid_on::date END", "LEFT(paid_on, 10)"], correct: 2, skill: 'Datas em texto', explanation: 'Cada formato precisa da sua conversão. O CASE reconhece o formato pela forma do texto e aplica a leitura certa.' },
    { prompt: 'Para listar pedidos cujo valor difere do total pago, por que usar IS DISTINCT FROM em vez de <>?', options: ['É mais rápido', 'Porque <> com NULL dá desconhecido e a linha some do resultado', 'Porque <> não compara números decimais', 'Não há diferença'], correct: 1, skill: 'Comparações com NULL', explanation: 'IS DISTINCT FROM trata NULL como um valor comparável: NULL é diferente de 0. Com <>, um pedido sem valor desapareceria da reconciliação.' },
    { prompt: 'Um único lançamento com 500 unidades fez o ticket médio do mês triplicar. Qual é a conduta adequada?', options: ['Corrigir para 5 unidades na tabela', 'Excluir sem registrar', 'Sinalizar, reportar com e sem o lançamento e confirmar com a origem', 'Ignorar, pois a média é robusta'], correct: 2, skill: 'Valores fora de faixa', explanation: 'A média é sensível a extremos. Sinalizar e tornar a decisão explícita protege o indicador sem inventar ou esconder dados.' },
    { prompt: 'Na limpeza, por que montar as regras em CTEs encadeadas (deduplicar, filtrar, normalizar) em vez de uma única consulta compacta?', options: ['CTEs são sempre mais rápidas', 'Cada etapa fica nomeada e verificável, e uma regra pode ser auditada ou trocada sem reescrever o resto', 'O PostgreSQL exige CTEs para DISTINCT ON', 'Para usar menos memória'], correct: 1, skill: 'Pipeline de limpeza', explanation: 'Etapas nomeadas tornam a limpeza auditável: dá para contar linhas em cada passo e explicar exatamente o que foi removido e por quê.' },
  ],
  boss: {
    id: 'sql-dirty-data-boss',
    name: 'A Tecelã de Ruído',
    epithet: 'Senhora dos Registros Remendados',
    theme: 'Dados sujos: duplicatas, órfãos, textos, datas e valores fora de faixa',
    artKey: 'witch:sql:RAW',
    dataset: D,
    difficulty: 'hard',
    xpReward: 285,
    coinReward: 110,
    description: 'Uma tecelã que costura registros falsos entre os verdadeiros. Cada fio de ruído que ela tece parece um dado legítimo até alguém conferir os totais.',
    lore: 'Quando a guilda fundiu seus livros, a Tecelã se escondeu entre as linhas: duplicou pedidos, trocou letras de códigos e plantou datas de outros séculos. Ela só desfaz o feitiço diante de quem prova, número por número, que sabe separar o registro do ruído.',
    problem: `A Tecelã exige o livro-razão limpo. Use as regras da guilda:
• pedido válido: o lançamento mais recente de cada order_ref (maior entry_id), status pago em qualquer grafia, quantity entre 1 e 100, amount preenchido e order_date em 2026;
• id canônico de um cliente: o menor client_id com o mesmo email padronizado (minúsculas, sem espaços nas pontas); sem email utilizável, o próprio client_id;
• pagamentos: paid_on vem como 'YYYY-MM-DD' ou 'DD/MM/YYYY', e amount_text como '240.00' ou 'R$ 240,00'.

Ela quer:
1. Por client_id: o id canônico.
2. Por order_ref (pedidos que receberam pagamento): o total recebido, convertido para número.
3. A lista de order_ref (uma coluna) dos pedidos cuja versão mais recente tem status pago e cujo amount é diferente do total recebido (sem pagamento conta como 0; amount ausente conta como diferente).
4. Por mês do pedido (mes, 'YYYY-MM'): o faturamento dos pedidos válidos.
5. Por cidade padronizada do registro canônico (cidade; NULL, vazio ou 'N/A' viram 'Não informada'): quantas pessoas distintas têm pedidos válidos. Pedidos sem cliente existente ficam de fora.`,
    objectives: [
      { id: 'sql-dirty-data-boss-identity', label: 'Mapa de identidades', description: 'Id canônico, por client_id.', damage: 20, mode: 'column', keyColumns: ['client_id'], skill: 'Deduplicar cadastro', recoveryStage: 'sql-dirty-data', solution: `SELECT client_id, CASE WHEN NULLIF(TRIM(email), '') IS NULL THEN client_id ELSE MIN(client_id) OVER (PARTITION BY LOWER(TRIM(email))) END AS v FROM clients`, solutionColumn: 'v' },
      { id: 'sql-dirty-data-boss-received', label: 'Moeda dos dois sistemas', description: 'Total recebido, por order_ref.', damage: 20, mode: 'column', keyColumns: ['order_ref'], skill: 'Converter texto em número', recoveryStage: 'sql-dirty-data', solution: `SELECT order_ref, SUM(${MONEY}) AS v FROM payments GROUP BY order_ref`, solutionColumn: 'v' },
      { id: 'sql-dirty-data-boss-reconcile', label: 'Pedidos que não fecham', description: 'order_ref pagos com valor diferente do recebido.', damage: 20, mode: 'resultset', skill: 'Reconciliar com NULL', recoveryStage: 'sql-dirty-data', solution: `WITH ${ULT}, pag AS (SELECT order_ref, SUM(${MONEY}) AS pago FROM payments GROUP BY order_ref) SELECT u.order_ref FROM ult u LEFT JOIN pag p ON p.order_ref = u.order_ref WHERE LOWER(TRIM(u.status)) = 'pago' AND u.amount IS DISTINCT FROM COALESCE(p.pago, 0)` },
      { id: 'sql-dirty-data-boss-monthly', label: 'O mês verdadeiro', description: 'Faturamento dos pedidos válidos, por mês.', damage: 20, mode: 'column', keyColumns: ['mes'], skill: 'Pipeline de limpeza', recoveryStage: 'sql-dirty-data', solution: `WITH ${VALID} SELECT to_char(order_date, 'YYYY-MM') AS mes, SUM(amount) AS v FROM validos GROUP BY 1`, solutionColumn: 'v' },
      { id: 'sql-dirty-data-boss-people', label: 'Pessoas por cidade', description: 'Pessoas distintas com pedidos válidos, por cidade.', damage: 20, mode: 'column', keyColumns: ['cidade'], skill: 'Contar pessoas, não registros', recoveryStage: 'sql-dirty-data', solution: `WITH ${VALID}, ${CANON} SELECT ${CITY} AS cidade, COUNT(DISTINCT k.cliente) AS v FROM validos v JOIN canon k ON k.client_id = v.client_id JOIN clients c ON c.client_id = k.cliente GROUP BY 1`, solutionColumn: 'v' },
    ],
    hints: [
      { title: 'Uma CTE por regra', cost: 10, body: 'Não tente limpar tudo numa consulta só. Deduplique numa CTE, filtre status e faixas na seguinte e só então agregue.' },
      { title: 'O NULL não é uma identidade', cost: 20, body: 'Ao agrupar ou particionar por email, todos os emails ausentes caem juntos. Trate o cliente sem email como canônico de si mesmo.' },
      { title: 'Texto antes de número', cost: 30, body: "Para amount_text, tire 'R$' com REPLACE, aplique TRIM e troque ',' por '.' antes do ::numeric. Agregue os pagamentos por order_ref antes de juntar com orders, e compare com IS DISTINCT FROM." },
      { title: 'Solução parcial', cost: 60, body: "WITH ult AS (\n  SELECT DISTINCT ON (order_ref) * FROM orders\n  ORDER BY order_ref, entry_id DESC\n), validos AS (\n  SELECT * FROM ult\n  WHERE LOWER(TRIM(status)) = 'pago'\n    AND quantity BETWEEN 1 AND 100 AND amount IS NOT NULL\n    AND order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'\n)\nSELECT to_char(order_date, 'YYYY-MM') AS mes, SUM(amount) AS faturamento\nFROM validos GROUP BY 1;\n\nFaltam o mapa de identidades, o total recebido, a reconciliação e as pessoas por cidade." },
    ],
  },
}

export default stage
