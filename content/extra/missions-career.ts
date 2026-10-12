import type { ContentExtra } from './apply.ts'

const K = 'kingdom'

/** Two new missions per stage: an applied business case and a pitfalls mission. */
export const extra: ContentExtra = {
  missions: {
    // ───────────────────────────── GitHub ─────────────────────────────
    'car-github': [
      {
        title: 'O Projeto Sob Encomenda',
        briefing: 'Uma recrutadora de uma rede de varejo pediu "o link de um projeto seu de dados" para mostrar ao gestor amanhã. Você tem uma pasta bagunçada e uma noite para transformá-la em vitrine.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Sua pasta se chama "projeto_final_v2_AGORA_VAI". Qual nome de repositório é o melhor para a vitrine?',
            options: [
              '"projeto_final_v2_AGORA_VAI"',
              '"analise-vendas-varejo-sql"',
              '"meu-projeto"',
              '"Projeto Final Curso Dados Turma 12 (2025)"',
            ],
            correct: 1,
            explanation: 'O nome aparece no perfil e no link. Curto, em minúsculas, com hífens e dizendo o assunto e a ferramenta, ele já conta ao recrutador do que se trata antes do clique.',
          },
          {
            kind: 'answer', format: 'text', difficulty: 'medium',
            prompt: 'A pasta tem vários arquivos .csv baixados do portal de dados, que não devem ir para o repositório. Qual linha você escreve no .gitignore para ignorar TODOS os arquivos com extensão .csv?',
            answers: ['*.csv', '**/*.csv'],
            explanation: 'O asterisco é um curinga: "*.csv" ignora qualquer arquivo terminado em .csv. No README, explique de onde baixar os dados para quem quiser reproduzir.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Qual frase é a melhor para a seção "Principais resultados" do README, pensando que o gestor que vai ler não é técnico?',
            options: [
              '"Usei JOIN, GROUP BY e CTEs em 14 consultas."',
              '"Três das seis lojas concentram 60% do faturamento; a queda de maio veio do ticket médio, não do número de pedidos. Recomendo revisar descontos e mix de produtos."',
              '"Os resultados estão no notebook, célula 47."',
              '"Foi um projeto muito desafiador e aprendi bastante."',
            ],
            correct: 1,
            explanation: 'Resultado em linguagem de negócio: o que os dados mostram, com número, e o que fazer com isso. As técnicas usadas cabem em outra seção do README.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Você editou o README direto pelo site do GitHub e depois, no computador, fez um commit no notebook. Ao rodar git push, o Git recusa: o repositório remoto tem commits que você não tem localmente. O que fazer?',
            options: [
              'Rodar git push --force para sobrescrever o que está no GitHub',
              'Apagar o repositório e criar outro',
              'Rodar git pull para trazer e integrar as mudanças do GitHub, resolver conflitos se houver, e então git push',
              'Fazer um novo commit e tentar o push de novo',
            ],
            correct: 2,
            explanation: 'O push é recusado porque o remoto andou na sua frente. git pull traz a edição feita no site e junta com a sua; depois o push passa. --force apagaria a edição do README.',
          },
          {
            kind: 'deliverable', evidence: 'url', difficulty: 'hard',
            prompt: 'Transforme um projeto seu em repositório de vitrine, pronto para ser enviado a uma recrutadora. Envie o link do repositório.',
            checklist: [
              'Nome descritivo, em minúsculas e com hífens',
              'README com problema de negócio, dados (e de onde baixar), como reproduzir, principais resultados e limitações',
              '.gitignore cobrindo dados brutos grandes e arquivos de segredo (.env)',
              'requirements.txt (ou instruções equivalentes) e caminhos de arquivo relativos',
              'Pelo menos 3 commits com mensagens que descrevem o que mudou',
            ],
          },
        ],
      },
      {
        title: 'As Rachaduras da Vitrine',
        briefing: 'Vitrines bonitas também trincam: segredos que continuam rastreados, gráficos de contribuição vazios, arquivos que o GitHub recusa. Encontre cada rachadura antes do recrutador.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você commitou o arquivo .env (com uma chave de API) e só depois adicionou ".env" ao .gitignore. Ainda não deu push. O que acontece?',
            options: [
              'Nada: o .gitignore remove o arquivo do repositório automaticamente',
              'O .gitignore só vale para arquivos ainda não rastreados; o .env continua no repositório. É preciso tirá-lo do rastreamento (git rm --cached .env) e, como ele já está em um commit, limpar esse commit ou trocar a chave',
              'O Git apaga o .env do seu computador',
              'O .env só vai para o GitHub se o repositório for privado',
            ],
            correct: 1,
            explanation: 'Armadilha clássica: o .gitignore não "desrastreia" nada. Arquivo já commitado continua sendo versionado até você removê-lo do índice, e a versão antiga segue no histórico.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Você tenta dar push de um CSV de 180 MB e o GitHub recusa. A partir de quantos MB o GitHub bloqueia um arquivo em um push comum (sem Git LFS)?',
            answers: [100],
            explanation: 'O GitHub avisa acima de 50 MB e bloqueia arquivos acima de 100 MB. Pior: o arquivo já está no commit local, então apagá-lo em um novo commit não resolve o push. Desfaça o commit, ignore os dados e aponte a fonte no README.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'O CSV com nome e telefone dos clientes está no .gitignore, mas o notebook publicado mostra df.head() com essas colunas. Qual é o problema?',
            options: [
              'Nenhum: o CSV não foi publicado',
              'As saídas das células ficam salvas no .ipynb: os dados pessoais foram publicados junto com o notebook. Limpe as saídas ou anonimize antes de commitar',
              'O GitHub esconde automaticamente as saídas do notebook',
              'Só é problema se o repositório tiver estrela',
            ],
            correct: 1,
            explanation: 'Notebook guarda código E resultados. Ignorar o arquivo de dados não basta se as tabelas impressas no notebook mostram dados pessoais.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Você fez commits a semana toda em um repositório seu, deu push na branch principal, e o gráfico de contribuições continua vazio. Qual é a causa mais provável?',
            options: [
              'O GitHub só conta commits feitos pelo site',
              'O e-mail configurado no Git (git config user.email) não está associado à sua conta do GitHub',
              'Commits só aparecem depois de 30 dias',
              'O repositório tem README demais',
            ],
            correct: 1,
            explanation: 'O GitHub atribui o commit pelo e-mail do autor. Se o e-mail do Git local não está cadastrado na conta, o commit não é contado como seu. Adicione o e-mail na conta ou corrija a configuração.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'O recrutador clonou seu projeto e a primeira célula quebrou: pd.read_csv("C:/Users/ana/Desktop/vendas.csv"). Qual é a correção certa?',
            options: [
              'Pedir para ele criar a pasta C:/Users/ana/Desktop',
              'Usar um caminho relativo à pasta do projeto (ex.: "data/vendas.csv") e explicar no README como obter o arquivo',
              'Colar os dados dentro do código',
              'Converter o notebook em PDF',
            ],
            correct: 1,
            explanation: 'Caminho absoluto só existe no seu computador. Caminhos relativos e instruções no README tornam o projeto reproduzível em qualquer máquina.',
          },
        ],
      },
    ],

    // ───────────────────────────── Currículo ─────────────────────────────
    'car-resume': [
      {
        title: 'O Pergaminho Sob Medida',
        briefing: 'Uma rede varejista abriu vaga de Analista de Dados Júnior pedindo SQL, Power BI e indicadores de vendas, com Python como diferencial. Ajuste o currículo usando o que já está no seu GitHub.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Seu GitHub tem quatro projetos. Quais dois destacar na seção de Projetos para esta vaga?',
            options: [
              'Classificação de flores Iris e previsão de sobreviventes do Titanic',
              'Análise de vendas de varejo com SQL e dashboard de indicadores comerciais no Power BI',
              'Bot do Discord e site pessoal em HTML',
              'Os quatro, em ordem de data',
            ],
            correct: 1,
            explanation: 'Destaque o que conversa com a vaga: domínio (varejo), ferramentas pedidas (SQL, Power BI) e o tipo de entrega (indicadores). Os outros podem ficar no GitHub.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Qual é a melhor forma de descrever o projeto de vendas no currículo?',
            options: [
              '"Projeto de vendas (curso)"',
              '"Análise de vendas de varejo (SQL, Power BI): 6 lojas e 6 meses de dados; identifiquei que a queda de maio veio do ticket médio e montei painel com faturamento, ticket e devoluções. github.com/ana-dados/analise-vendas-varejo-sql"',
              '"Fiz muitas consultas SQL complexas e um dashboard bonito"',
              '"Ver GitHub"',
            ],
            correct: 1,
            explanation: 'Projeto descrito como experiência: ferramentas da vaga, escala dos dados, um achado concreto e o link direto para o repositório.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'No seu trabalho atual, você automatizou uma planilha usada por 12 vendedores, e cada um economiza 3 horas por semana. Quantas horas por mês a equipe economiza, considerando 4 semanas?',
            answers: [144],
            explanation: '12 x 3 x 4 = 144 horas por mês. "Automatizei planilha que economiza 144 horas/mês da equipe de vendas" é um bullet de impacto; "fiz planilhas" não é.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'O formulário da candidatura tem um campo opcional "Por que você quer esta vaga?". Qual resposta é a melhor?',
            options: [
              'Deixar em branco: é opcional',
              'Três ou quatro frases específicas: o que chamou sua atenção na empresa e na vaga, qual projeto seu prova que você resolve esse tipo de problema (com link) e o que você quer aprender ali',
              'Colar o resumo do currículo',
              'Um texto de uma página contando sua trajetória desde a escola',
            ],
            correct: 1,
            explanation: 'Campo opcional é chance de se diferenciar. Curto, específico para a empresa e com prova concreta: quem lê em 20 segundos entende por que você combina.',
          },
          {
            kind: 'deliverable', evidence: 'text', difficulty: 'hard',
            prompt: 'Escolha uma vaga real de dados e reescreva para ela a seção de Projetos e o resumo do seu currículo. Cole o texto com o link da vaga.',
            checklist: [
              'Link da vaga escolhida no início',
              'Resumo de 2 ou 3 linhas com o cargo da vaga e as ferramentas que ela pede',
              '2 ou 3 projetos escolhidos pela aderência à vaga, cada um com ferramentas, um resultado e o link',
              'Termos da vaga usados com as mesmas palavras, sem exagerar o nível',
              'Nada inventado: tudo pode ser explicado em entrevista',
            ],
          },
        ],
      },
      {
        title: 'As Armadilhas do Pergaminho',
        briefing: 'Um currículo pode ser reprovado por detalhes que você nem percebe: PDF que vira imagem, porcentagens infladas, links quebrados. A Sentinela não perdoa.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você montou o currículo em um site de design e exportou em PDF. Qual é o teste mais simples para saber se um ATS consegue lê-lo?',
            options: [
              'Ver se ficou bonito na tela do celular',
              'Selecionar todo o texto do PDF, copiar e colar em um bloco de notas: se vier vazio, embaralhado ou fora de ordem, o ATS também vai ler errado',
              'Conferir se o arquivo tem menos de 1 MB',
              'Imprimir e olhar no papel',
            ],
            correct: 1,
            explanation: 'O ATS trabalha com o texto extraído. Se o PDF virou imagem ou se as colunas se misturam na cópia, as palavras-chave não são encontradas.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você conseguiu 3 clientes novos em um mês em que normalmente conseguia 1. Qual bullet é o mais honesto e forte?',
            options: [
              '"Aumentei a captação de clientes em 200%"',
              '"Triplicou a captação mensal (de 1 para 3 clientes) após segmentar a lista de contatos por perfil de compra"',
              '"Revolucionei as vendas da empresa"',
              '"Aumentei muito os clientes"',
            ],
            correct: 1,
            explanation: 'Porcentagem sobre base pequena impressiona e desconfia: 200% de 1 é 2 clientes a mais. Mostrar os números absolutos e a ação deixa o resultado verificável.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Na seção de Habilidades, você colocou barrinhas de nível: "SQL ●●●●○", "Python ●●●○○". Qual é o problema?',
            options: [
              'Nenhum: é visual e moderno',
              'O ATS não lê as bolinhas e o recrutador não sabe o que 4 de 5 significa; prefira texto com evidência, como "SQL (JOINs, agregações, CTEs; projeto de vendas no GitHub)"',
              'Deveriam ser estrelas',
              'Só é problema se todas estiverem cheias',
            ],
            correct: 1,
            explanation: 'Barras de nível são subjetivas e somem na extração de texto. O que convence é o que você fez com a ferramenta.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'O currículo leva ao link do seu melhor projeto. A recrutadora clica e vê "404 - Page not found". Qual é a causa mais provável e a prevenção?',
            options: [
              'O GitHub estava fora do ar; não há o que fazer',
              'O repositório é privado ou foi renomeado. Antes de enviar, abra cada link do currículo em uma janela anônima, sem estar logado',
              'A recrutadora precisa ter conta paga',
              'Links não funcionam em PDF',
            ],
            correct: 1,
            explanation: 'Você, logado, vê seus repositórios privados; a recrutadora não. Testar os links deslogado pega repositórios privados, renomeados e endereços com erro de digitação.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Você trabalhou de março de 2023 a fevereiro de 2025, contando o mês de entrada e o de saída. Quantos meses de experiência isso dá?',
            answers: [24],
            explanation: 'Março/2023 a fevereiro/2024 são 12 meses, e março/2024 a fevereiro/2025 mais 12: total de 24 (2 anos). Subtrair as datas direto dá 23, o erro de "contar a cerca e esquecer um poste".',
          },
        ],
      },
    ],

    // ───────────────────────────── LinkedIn ─────────────────────────────
    'car-linkedin': [
      {
        title: 'A Mesa da Guilda Certa',
        briefing: 'Abriu uma vaga júnior na empresa onde você mais quer trabalhar. Use perfil, rede e projetos para chegar até o time sem virar mais um currículo na pilha.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você quer conversar com alguém da empresa sobre a vaga. Quem é o melhor primeiro contato?',
            options: [
              'O CEO, porque ele decide tudo',
              'Uma pessoa do time de dados de lá com quem você tem algo em comum (mesma faculdade, comunidade ou um post dela que você comentou)',
              'Qualquer pessoa da empresa, com a mesma mensagem copiada',
              'Um recrutador de outra empresa',
            ],
            correct: 1,
            explanation: 'Alguém do próprio time conhece o trabalho e pode indicar. Ter um ponto em comum torna a mensagem natural e aumenta a chance de resposta.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'A pessoa respondeu: "Posso te indicar, me manda o que precisar." O que enviar para facilitar a indicação?',
            options: [
              'Só "valeu, vou mandar o currículo depois"',
              'O link da vaga, o currículo ajustado a ela e duas ou três linhas sobre por que você combina (com o link do projeto mais aderente), agradecendo a ajuda',
              'Todos os seus certificados',
              'Pedir que ela escreva a indicação por você e preencha a candidatura',
            ],
            correct: 1,
            explanation: 'Quem indica põe o nome em jogo. Entregue tudo pronto e fácil de repassar: vaga, currículo e o argumento em poucas linhas.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Seu post sobre o projeto de vendas teve 2.400 impressões e 96 interações (reações, comentários e compartilhamentos). Qual foi a taxa de engajamento, em %?',
            answers: [4],
            explanation: '96 / 2.400 = 0,04 = 4%. Medir o engajamento dos posts mostra quais formatos (gráfico, pergunta, bastidor do projeto) geram mais conversa.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Antes de a indicação chegar ao gestor, o que conferir no seu perfil?',
            options: [
              'Se a foto está com filtro',
              'Se LinkedIn, currículo e GitHub contam a mesma história: mesmo cargo-alvo, mesmas datas e cargos, e os projetos citados com links funcionando',
              'Se você tem mais de 500 conexões',
              'Se o perfil tem todas as competências possíveis listadas',
            ],
            correct: 1,
            explanation: 'O gestor vai cruzar as fontes. Datas diferentes ou um projeto citado que não existe no GitHub levantam dúvida sobre todo o resto.',
          },
          {
            kind: 'deliverable', evidence: 'text', difficulty: 'hard',
            prompt: 'Escolha uma empresa-alvo e uma pessoa real do time de dados de lá. Escreva a mensagem de primeiro contato que você enviaria (e envie, se fizer sentido). Cole o texto aqui.',
            checklist: [
              'Até 5 frases, com o nome da pessoa',
              'Um ponto em comum ou algo específico do trabalho dela',
              'Quem você é e o que está construindo, em uma frase',
              'Um pedido pequeno e claro (uma pergunta ou 15 minutos de conversa), sem pedir vaga logo de cara',
              'Tom educado e sem cobrança',
            ],
          },
        ],
      },
      {
        title: 'Os Falsos Brilhos do Salão',
        briefing: 'No Salão das Guildas, nem tudo que brilha ajuda: molduras que o chefe vê, cargos inflados, gráficos que mentem. Desvie de cada um.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você está empregado e procura vaga em dados sem que a empresa atual saiba. Como usar o "Open to Work"?',
            options: [
              'Ativar a moldura verde pública na foto',
              'Escolher a visibilidade apenas para recrutadores, sabendo que o LinkedIn tenta escondê-la dos recrutadores da sua empresa, mas não garante',
              'Escrever "procurando emprego" no título',
              'Não há como procurar vaga discretamente',
            ],
            correct: 1,
            explanation: 'A moldura pública é vista por todos, inclusive seu chefe. A opção só para recrutadores reduz a exposição, mas não é sigilo absoluto.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você foi estagiário de BI, mas fazia análises de verdade. Qual título colocar na experiência?',
            options: [
              '"Cientista de Dados", porque soa melhor',
              'O cargo oficial ("Estagiário de BI") e, na descrição, o que você fazia de fato, com resultados',
              '"Head de Dados"',
              'Deixar o cargo em branco',
            ],
            correct: 1,
            explanation: 'Cargo inflado é descoberto na checagem de referências ou na carteira de trabalho. A descrição é o lugar de mostrar a profundidade do trabalho.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            context: { text: 'Gráfico de barras do post: "Vendas da loja A: 96" e "Vendas da loja B: 100", com o eixo vertical começando em 95. A barra de B parece cinco vezes maior que a de A.' },
            prompt: 'O que há de errado com esse gráfico?',
            options: [
              'Nada: ele mostra que B vendeu mais',
              'O eixo começa em 95 e exagera a diferença: B vendeu cerca de 4% a mais, não cinco vezes mais. Em barras, o eixo deve começar no zero',
              'Deveria ser um gráfico de pizza',
              'Faltam cores',
            ],
            correct: 1,
            explanation: 'O comprimento da barra é o que o olho compara. Cortar o eixo distorce a proporção, e quem é da área percebe e perde a confiança no post.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Para ganhar alcance no post do projeto, um colega sugere marcar 20 profissionais famosos de dados que você não conhece. O que fazer?',
            options: [
              'Marcar os 20: mais marcações, mais alcance',
              'Marcar apenas quem tem relação real com o post (quem inspirou, ajudou ou citou o tema) e caprichar no conteúdo e nas hashtags relevantes',
              'Marcar os 20 e pedir que compartilhem',
              'Mandar o link do post por mensagem para cada um',
            ],
            correct: 1,
            explanation: 'Marcação sem relação é vista como spam e pode queimar sua imagem justamente com quem você queria impressionar.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'As visualizações do seu perfil caíram de 120 para 90 por semana (queda de 25%). Na semana seguinte voltaram de 90 para 120. De quantos por cento foi a alta? Arredonde para um número inteiro.',
            answers: [33],
            explanation: '(120 - 90) / 90 = 33,3%. A base mudou: cair 25% e subir 25% não leva de volta ao mesmo lugar. É preciso subir 33% para recuperar uma queda de 25%.',
          },
        ],
      },
    ],

    // ───────────────────────────── Entrevista técnica ─────────────────────────────
    'car-technical': [
      {
        title: 'O Mistério de Maio',
        briefing: 'Na etapa técnica, o gestor abre os registros de Eldoria: "o faturamento de maio caiu. Descubra de quanto, por quê e onde". Pense em voz alta e responda com dados.',
        difficulty: 'hard',
        exercises: [
          {
            dataset: K, difficulty: 'medium',
            prompt: 'Primeiro, o panorama: para cada mês, mostre o mês no formato AAAA-MM (mes), o número de vendas (pedidos) e o faturamento, soma de sales.total (faturamento), em ordem cronológica.',
            expectedColumns: ['mes', 'pedidos', 'faturamento'],
            ordered: true,
            solution: "SELECT to_char(sale_date, 'YYYY-MM') AS mes, COUNT(*) AS pedidos, SUM(total) AS faturamento FROM sales GROUP BY to_char(sale_date, 'YYYY-MM') ORDER BY mes",
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            context: { table: { caption: 'Resultado da consulta', columns: ['mes', 'pedidos', 'faturamento'], rows: [['2026-04', 19, 5442.9], ['2026-05', 22, 4735.2]] } },
            prompt: 'Em quantos por cento o faturamento caiu de abril para maio? Arredonde para um número inteiro.',
            answers: [13],
            explanation: '(5.442,90 - 4.735,20) / 5.442,90 = 707,70 / 5.442,90 ≈ 13%. Dar o tamanho da queda antes de procurar a causa evita discutir um problema sem saber se ele é grande.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            context: { table: { caption: 'Decomposição', columns: ['mes', 'pedidos', 'ticket_medio'], rows: [['2026-04', 19, 286.47], ['2026-05', 22, 215.24]] } },
            prompt: 'Faturamento = pedidos x ticket médio. Qual é a leitura correta da queda?',
            options: [
              'Caiu porque houve menos pedidos',
              'Os pedidos até subiram (de 19 para 22); a queda vem do ticket médio, que caiu cerca de 25%. A próxima pergunta é o que mudou no mix de produtos ou nos preços',
              'Não dá para dizer nada sem dados de um ano inteiro',
              'Pedidos e ticket caíram juntos',
            ],
            correct: 1,
            explanation: 'Decompor a métrica separa volume de valor. Com mais pedidos e ticket de 286,47 para 215,24 (queda de cerca de 25%), a investigação segue por categoria e preço, não por tráfego.',
          },
          {
            dataset: K, difficulty: 'hard',
            prompt: 'Agora, onde: para as vendas de maio de 2026, mostre cada categoria de produto (categoria), o número de vendas (pedidos) e o faturamento (faturamento). Cuidado com o último dia do mês.',
            expectedColumns: ['categoria', 'pedidos', 'faturamento'],
            solution: "SELECT p.category AS categoria, COUNT(*) AS pedidos, SUM(s.total) AS faturamento FROM sales s JOIN products p ON p.product_id = s.product_id WHERE s.sale_date >= '2026-05-01' AND s.sale_date < '2026-06-01' GROUP BY p.category",
          },
          {
            dataset: K, difficulty: 'hard',
            prompt: 'O gestor emenda: "e se descontarmos as devoluções?" Para cada loja, mostre o nome (loja) e o faturamento líquido (faturamento_liquido): soma de sales.total menos os reembolsos (returns.refund) das vendas daquela loja. Vendas sem devolução contam inteiras.',
            expectedColumns: ['loja', 'faturamento_liquido'],
            solution: 'SELECT st.name AS loja, SUM(s.total - COALESCE(r.refund, 0)) AS faturamento_liquido FROM sales s JOIN stores st ON st.store_id = s.store_id LEFT JOIN returns r ON r.sale_id = s.sale_id GROUP BY st.store_id, st.name',
          },
        ],
      },
      {
        title: 'As Pegadinhas do Quadro Branco',
        briefing: 'O entrevistador sorri e faz as perguntas que derrubam candidatos: contagens duplicadas, NULLs escondidos, JOINs que multiplicam linhas. Caia na armadilha só na cabeça, nunca na resposta.',
        difficulty: 'hard',
        exercises: [
          {
            dataset: K, difficulty: 'medium',
            prompt: 'Para cada loja, mostre o nome (loja) e quantos clientes DIFERENTES compraram nela (clientes). Um cliente que comprou várias vezes na mesma loja conta uma vez só.',
            expectedColumns: ['loja', 'clientes'],
            solution: 'SELECT st.name AS loja, COUNT(DISTINCT s.customer_id) AS clientes FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.store_id, st.name',
          },
          {
            dataset: K, difficulty: 'medium',
            prompt: 'Conte os clientes cadastrados por cidade: mostre a cidade (cidade) e o número de clientes (clientes). Clientes sem cidade preenchida devem aparecer agrupados como "Sem cidade".',
            expectedColumns: ['cidade', 'clientes'],
            solution: "SELECT COALESCE(city, 'Sem cidade') AS cidade, COUNT(*) AS clientes FROM customers GROUP BY COALESCE(city, 'Sem cidade')",
          },
          {
            dataset: K, difficulty: 'hard',
            context: { code: { language: 'sql', source: 'SELECT st.name AS loja, COUNT(DISTINCT se.seller_id) AS vendedores, SUM(s.total) AS faturamento\nFROM stores st\nJOIN sellers se ON se.store_id = st.store_id\nJOIN sales s ON s.store_id = st.store_id\nGROUP BY st.store_id, st.name' } },
            prompt: 'Um candidato escreveu a consulta mostrada para mostrar, por loja, o número de vendedores cadastrados e o faturamento. O faturamento saiu o dobro do real. Escreva a versão correta, com loja, vendedores e faturamento (soma de sales.total).',
            expectedColumns: ['loja', 'vendedores', 'faturamento'],
            solution: 'SELECT st.name AS loja, v.vendedores, f.faturamento FROM stores st JOIN (SELECT store_id, COUNT(*) AS vendedores FROM sellers GROUP BY store_id) v ON v.store_id = st.store_id JOIN (SELECT store_id, SUM(total) AS faturamento FROM sales GROUP BY store_id) f ON f.store_id = st.store_id',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            context: { code: { language: 'sql', source: 'SELECT 11 / 120 * 100 AS taxa_devolucao;' } },
            prompt: 'Houve 11 devoluções em 120 vendas. No PostgreSQL, qual valor a consulta mostrada retorna?',
            answers: [0],
            explanation: 'Divisão entre inteiros descarta a parte decimal: 11 / 120 = 0, e 0 x 100 = 0. Converta antes de dividir (11 * 100.0 / 120, ou 11::numeric / 120) para obter cerca de 9,17%.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            context: { code: { language: 'sql', source: 'SELECT name FROM customers\nWHERE customer_id NOT IN (SELECT customer_id FROM vip_list);' } },
            prompt: 'A tabela vip_list tem uma linha com customer_id NULL. O que a consulta mostrada retorna?',
            options: [
              'Todos os clientes que não estão na lista VIP',
              'Nenhuma linha: com um NULL na subconsulta, a comparação NOT IN nunca dá verdadeiro. Use NOT EXISTS ou filtre os NULLs na subconsulta',
              'Um erro de sintaxe',
              'Só os clientes com customer_id NULL',
            ],
            correct: 1,
            explanation: 'x NOT IN (1, 2, NULL) equivale a x <> 1 AND x <> 2 AND x <> NULL, e a última comparação é desconhecida (NULL). O WHERE descarta tudo. NOT EXISTS não sofre com isso.',
          },
        ],
      },
    ],

    // ───────────────────────────── Entrevista comportamental ─────────────────────────────
    'car-behavioral': [
      {
        title: 'A Banca dos Três Espelhos',
        briefing: 'Entrevista em painel: a gestora, um analista sênior e o RH. Eles vão cruzar o seu currículo, os seus projetos e as suas histórias. Mantenha a mesma verdade em todos os espelhos.',
        difficulty: 'medium',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: '"Conte sobre uma vez em que você usou dados para convencer alguém." Qual resposta é a mais forte?',
            options: [
              '"Eu sempre uso dados para convencer as pessoas, é o meu forte."',
              '"Na loja, a gerente queria cortar um produto que vendia pouco (S). Eu precisava mostrar se ele trazia clientes (T). Cruzei as vendas no Excel e vi que 40% de quem comprava o produto levava outros itens na mesma compra; apresentei em uma página (A). Ela manteve o produto e mudou a posição na prateleira, e o ticket médio desses clientes subiu (R)."',
              '"Nós fizemos uma análise e deu tudo certo."',
              '"Se acontecesse, eu montaria um dashboard bem completo."',
            ],
            correct: 1,
            explanation: 'Situação e tarefa curtas, ação em primeira pessoa com o que você fez de concreto, e um resultado. As outras são genéricas, coletivas ou hipotéticas.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'O analista sênior lê seu currículo: "reduzi em 75% o tempo do relatório mensal". Ele pergunta: "Como você mediu isso?" Qual é a melhor resposta?',
            options: [
              '"Foi uma estimativa, mais ou menos."',
              '"Antes eu levava cerca de 8 horas por mês, registradas na minha agenda de três fechamentos; depois da automação passou a levar 2 horas. Por isso 75%."',
              '"Meu chefe que disse."',
              '"Não lembro, faz tempo."',
            ],
            correct: 1,
            explanation: 'Todo número do currículo pode virar pergunta. Ter a linha de base, o depois e como você mediu transforma o bullet em prova.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'O RH pergunta a pretensão. Sua pesquisa indica R$ 3.800 a R$ 4.400 para o cargo; a vaga anuncia R$ 4.000 a R$ 4.600. Você decide citar o ponto médio do trecho em que as duas faixas se sobrepõem. Qual valor, em reais?',
            answers: [4200],
            explanation: 'A sobreposição é de R$ 4.000 a R$ 4.400; o ponto médio é R$ 4.200. Um número dentro da faixa da empresa e sustentado por pesquisa é fácil de defender.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: '"Conte sobre um conflito com alguém que pediu um número para ontem." Qual história mostra mais maturidade?',
            options: [
              'Você entregou o número sem checar, para agradar',
              'Você entendeu para que decisão o número servia, propôs entregar uma estimativa no mesmo dia com as ressalvas por escrito e o valor validado no dia seguinte, e a pessoa aceitou',
              'Você disse que não dava e encerrou a conversa',
              'Você reclamou com a liderança do prazo impossível',
            ],
            correct: 1,
            explanation: 'Entender a decisão por trás do pedido e negociar escopo e prazo, com transparência sobre a qualidade do dado, é o que se espera de um analista.',
          },
          {
            kind: 'deliverable', evidence: 'text', difficulty: 'hard',
            prompt: 'Escreva seu "Fale sobre você" para uma entrevista de Analista de Dados Júnior, para ser dito em 1 a 2 minutos. Cole o texto aqui.',
            checklist: [
              'Presente: quem você é e o que faz hoje, em uma ou duas frases',
              'Passado relevante: a experiência ou projeto que conecta você a dados, com um resultado',
              'Ferramentas que você usa de verdade, coerentes com currículo e GitHub',
              'Por que esta vaga ou esta área agora',
              'Entre 150 e 300 palavras, sem repetir o currículo linha por linha',
            ],
          },
        ],
      },
      {
        title: 'Os Reflexos Traiçoeiros',
        briefing: 'No Salão dos Espelhos, as respostas mais naturais são as que mais refletem mal: hipóteses no lugar de histórias, pretensão no período errado, perguntas que nem deveriam ser feitas.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'choice', difficulty: 'medium',
            prompt: '"Conte sobre uma vez em que você errou um número em uma entrega." Qual é a armadilha mais comum na resposta?',
            options: [
              'Contar uma história real com o que você fez para corrigir',
              'Responder no hipotético ("eu checaria tudo, eu avisaria...") em vez de contar algo que realmente aconteceu',
              'Dizer o que aprendeu',
              'Usar o método STAR',
            ],
            correct: 1,
            explanation: 'Pergunta comportamental pede um fato do passado. Resposta hipotética soa como fuga e não prova nada; o entrevistador vai insistir em "mas aconteceu?".',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: '"Onde você se vê daqui a 5 anos?" Qual resposta é a melhor para uma vaga júnior de dados?',
            options: [
              '"No seu lugar."',
              '"Quero crescer em análise de dados: dominar o negócio da área, assumir análises mais complexas e ser referência em algum tema, como métricas de produto. Esta vaga é um passo nessa direção."',
              '"Com minha própria empresa, longe daqui."',
              '"Não penso nisso."',
            ],
            correct: 1,
            explanation: 'A pergunta avalia se seus planos combinam com a vaga. Crescimento ligado à área mostra direção; respostas de brincadeira ou de saída rápida preocupam.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Um entrevistador pergunta se você é casada e se pretende ter filhos. Qual é a melhor forma de lidar?',
            options: [
              'Responder com detalhes para não parecer antipática',
              'Saber que a pergunta é inadequada (a Lei 9.029/1995 proíbe práticas discriminatórias por estado civil e situação familiar na contratação) e redirecionar com educação para a sua capacidade de assumir a vaga; se quiser, registrar o ocorrido com o RH',
              'Inventar uma resposta',
              'Levantar e sair da sala imediatamente',
            ],
            correct: 1,
            explanation: 'Você não é obrigada a responder. Redirecionar com calma preserva a conversa, e a informação sobre como a empresa entrevista também ajuda você a decidir.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Você quer receber R$ 57.200 brutos por ano em salários, contando o 13º (sem o terço de férias). No Brasil, a pretensão CLT é dita por mês. Qual valor mensal informar, em reais?',
            answers: [4400],
            explanation: 'Na CLT, o ano tem 13 salários (12 meses + 13º): 57.200 / 13 = 4.400. Dividir por 12 (4.766,67) faria você pedir um valor acima do que planejou.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Você quer receber R$ 3.500 na conta todo mês e diz ao RH: "minha pretensão é R$ 3.500". Qual é o problema?',
            options: [
              'Nenhum: o RH sempre entende como valor líquido',
              'Pretensão e oferta costumam ser em valor bruto. Do bruto saem descontos como INSS e, conforme a faixa, imposto de renda; R$ 3.500 brutos viram menos de R$ 3.500 na conta',
              'O valor é alto demais para júnior',
              'Pretensão deve ser dita em valor anual',
            ],
            correct: 1,
            explanation: 'Confundir bruto e líquido faz você aceitar menos do que precisa. Diga explicitamente que é bruto ou calcule o bruto que gera o líquido desejado.',
          },
        ],
      },
    ],

    // ───────────────────────────── Processo seletivo ─────────────────────────────
    'car-final': [
      {
        title: 'As Duas Chaves do Portão',
        briefing: 'Seu funil deu frutos: duas propostas. Uma CLT de R$ 4.500 e uma PJ de R$ 6.000 por mês. O Comitê quer ver se você compara pacotes como compara dados.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Na proposta CLT de R$ 4.500 por mês, quantos reais a empresa deposita de FGTS por mês?',
            answers: [360],
            explanation: 'O FGTS é 8% da remuneração, depositado pela empresa em conta vinculada (não é descontado do seu salário): 4.500 x 8% = 360.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Calcule o pacote anual bruto da CLT de R$ 4.500: 12 salários, 13º salário, terço constitucional de férias e o FGTS (8% sobre todos esses valores). Qual é o total, em reais?',
            answers: [64800],
            explanation: '12 x 4.500 = 54.000; 13º = 4.500; terço de férias = 1.500. Soma: 60.000. FGTS: 8% x 60.000 = 4.800. Total: 64.800 (sem contar benefícios como VR e plano de saúde).',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'A proposta PJ paga R$ 6.000 por mês, sem 13º nem férias remuneradas. Suponha imposto de 6% sobre a nota e contador de R$ 200 por mês. Quanto sobra em 12 meses, em reais?',
            answers: [65280],
            explanation: 'Por mês: 6.000 - 360 (6%) - 200 = 5.440. Em 12 meses: 65.280. Note que esse cálculo supõe 12 meses faturando, ou seja, nenhum mês de descanso pago.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'CLT: pacote de R$ 64.800 por ano. PJ: R$ 65.280 por ano, nas suposições acima. Qual é a conclusão mais sensata?',
            options: [
              'A PJ é claramente melhor, porque R$ 6.000 é maior que R$ 4.500',
              'Financeiramente as duas estão quase empatadas, e a PJ ainda precisa cobrir férias não pagas, a própria contribuição ao INSS e reserva para imprevistos; a CLT traz garantias como multa do FGTS na demissão sem justa causa e seguro-desemprego. A decisão deve pesar também benefícios, estabilidade e aprendizado',
              'A CLT é sempre melhor em qualquer cenário',
              'Não dá para comparar regimes diferentes',
            ],
            correct: 1,
            explanation: 'Os R$ 1.500 a mais por mês da PJ quase somem quando se compara o ano inteiro. Comparar no mesmo período e com as mesmas premissas evita escolher pelo número que parece maior.',
          },
          {
            kind: 'choice', difficulty: 'medium',
            prompt: 'Você aceitou a proposta CLT. Como confirmar, por conta própria, que o seu contrato foi registrado?',
            options: [
              'Não há como: só o RH sabe',
              'Consultando a Carteira de Trabalho Digital (aplicativo ou gov.br), onde aparecem o vínculo, a data de admissão e o salário informados pela empresa',
              'Esperando o primeiro holerite e torcendo',
              'Pedindo a um colega para olhar no sistema da empresa',
            ],
            correct: 1,
            explanation: 'A empresa informa a admissão pelo eSocial e o contrato aparece na Carteira de Trabalho Digital. Conferir dados como data e salário logo no início evita problemas futuros.',
          },
        ],
      },
      {
        title: 'As Letras Miúdas do Contrato',
        briefing: 'Depois do sim, vêm as contas que pegam iniciantes: 13º proporcional, férias pagas adiantado, descontos de vale-transporte e contratos que não são o que parecem.',
        difficulty: 'hard',
        exercises: [
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Você foi contratado pela CLT em 1º de agosto, com salário de R$ 3.600. Quanto de 13º salário, bruto, você recebe referente a esse ano, em reais?',
            answers: [1500],
            explanation: 'O 13º é proporcional aos meses trabalhados no ano (conta o mês com 15 dias ou mais): agosto a dezembro = 5 meses. 3.600 x 5 / 12 = 1.500. Quem espera o 13º inteiro no primeiro ano planeja errado.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'medium',
            prompt: 'Com salário de R$ 3.000, você vai tirar 30 dias de férias. Quanto recebe, bruto, pelas férias, em reais?',
            answers: [4000],
            explanation: 'Férias = salário do período + 1/3: 3.000 + 1.000 = 4.000, pagos até 2 dias antes do início. Atenção: é um adiantamento. O salário do mês seguinte vem menor, porque os dias de férias já foram pagos.',
          },
          {
            kind: 'answer', format: 'number', difficulty: 'hard',
            prompt: 'Seu salário é R$ 3.500 e o vale-transporte custa R$ 300 por mês. Quanto a empresa pode descontar do seu salário, no máximo, pelo vale-transporte, em reais?',
            answers: [210],
            explanation: 'O desconto é limitado a 6% do salário básico: 3.500 x 6% = 210. A empresa paga o restante (90). Se o vale custasse menos que 6% do salário, o desconto seria só o custo do vale.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'Seu contrato de experiência de 90 dias terminou na data prevista e a empresa decidiu não efetivar você. O que você recebe?',
            options: [
              'Nada: no contrato de experiência não há direitos',
              'Saldo de salário, 13º proporcional, férias proporcionais com 1/3, e pode sacar o FGTS; não há aviso prévio nem multa de 40%, porque o contrato acabou no prazo combinado',
              'Tudo o que receberia em uma demissão sem justa causa, incluindo multa de 40% do FGTS e seguro-desemprego',
              'Apenas o FGTS',
            ],
            correct: 1,
            explanation: 'Contrato de experiência é CLT: gera 13º, férias e FGTS proporcionais. Como termina no prazo acordado, não há aviso prévio nem multa de 40%, e não dá direito a seguro-desemprego.',
          },
          {
            kind: 'choice', difficulty: 'hard',
            prompt: 'A proposta é "PJ", mas exige horário fixo, chefe direto que dá ordens, exclusividade e trabalho pessoal todo dia, sem poder mandar outra pessoa. O que observar?',
            options: [
              'Nada: PJ é só uma forma de pagamento',
              'Essas são as características de uma relação de emprego (pessoalidade, habitualidade, subordinação e pagamento). Na prática é um emprego sem os direitos da CLT; avalie o risco e, se aceitar, peça um valor que compense 13º, férias e FGTS',
              'É ilegal ter chefe sendo PJ, então a empresa vai registrar você depois',
              'PJ sempre ganha mais, então vale a pena',
            ],
            correct: 1,
            explanation: 'Pela CLT, o que define o vínculo é como o trabalho acontece, não o nome do contrato. Saber disso ajuda a negociar e a entender o que você está abrindo mão.',
          },
        ],
      },
    ],
  },
}
