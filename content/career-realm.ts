import type { BossDef, CampaignDef, ExamQuestionDef, StageDef } from './types.ts'
import {
  careerFinalBoss, theAtsSentinel, theEmptyProfile, theMirrorWitch, theSilentNetwork, theWhiteboardWraith,
} from './bosses-career.ts'

const K = 'kingdom'

function exam(stage: string, items: Omit<ExamQuestionDef, 'id'>[]): ExamQuestionDef[] {
  return items.map((it, i) => ({ ...it, id: `${stage}-q${i + 1}` }))
}

/** Deterministic rotation of choice options so the right answer moves around. */
function shiftOf(id: string): number {
  let h = 11
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 9973
  return h % 4
}
function rotate<T extends { id: string; options: string[]; correct: number }>(item: T): T {
  const n = item.options.length
  const k = shiftOf(item.id) % n
  const options = item.options.map((_, j) => item.options[(j - k + n) % n])
  return { ...item, options, correct: (item.correct + k) % n }
}
function rotateBoss(boss: BossDef): BossDef {
  return { ...boss, objectives: boss.objectives.map((o) => (o.mode === 'choice' ? rotate(o) : o)) }
}
function balance(stage: StageDef): StageDef {
  return {
    ...stage,
    exam: stage.exam.map(rotate),
    boss: stage.boss && rotateBoss(stage.boss),
    missions: stage.missions.map((m) => ({
      ...m,
      exercises: m.exercises.map((e) => (e.kind === 'choice' ? rotate(e) : e)),
    })),
  }
}

const github: StageDef = {
  id: 'car-github',
  name: 'GitHub',
  subtitle: 'A Vitrine de Pedra',
  description: 'Transforme o GitHub em vitrine: perfil completo, README de perfil, repositórios fixados e um histórico de commits que conta uma história.',
  narrative: 'Na entrada do Career Realm há uma vitrine de pedra onde cada aventureiro expõe suas obras. Recrutadores passam rápido; só param diante das vitrines bem cuidadas.',
  artKey: 'flag',
  published: true,
  xpReward: 80,
  coinReward: 30,
  examPassScore: 4,
  boss: theEmptyProfile,
  missions: [
    {
      id: 'car-github-m1',
      title: 'Primeira Impressão',
      briefing: 'Um recrutador abre seu perfil. O que ele vê nos primeiros segundos decide se ele continua.',
      exercises: [
        {
          id: 'car-github-m1-e1', kind: 'choice',
          prompt: 'Qual elemento do perfil do GitHub tem mais peso na primeira impressão de um recrutador de dados?',
          options: ['O número de seguidores', 'Os repositórios fixados (pinned) com projetos completos e README claro', 'A quantidade de forks', 'A cor do tema'],
          correct: 1,
          explanation: 'Os fixados aparecem logo abaixo da bio e mostram seu melhor trabalho sem que o recrutador precise procurar.',
        },
        {
          id: 'car-github-m1-e2', kind: 'answer', format: 'text',
          prompt: 'Seu usuário no GitHub é "ana-dados". Qual deve ser o nome do repositório público cujo README aparece no topo do seu perfil?',
          answers: ['ana-dados', 'ana-dados/ana-dados'],
          explanation: 'O GitHub exibe no perfil o README.md de um repositório público com o mesmo nome do usuário.',
        },
      ],
    },
    {
      id: 'car-github-m2',
      title: 'Commits que Contam História',
      briefing: 'O histórico de commits mostra como você trabalha. Mensagens vagas escondem o seu raciocínio.',
      exercises: [
        {
          id: 'car-github-m2-e1', kind: 'choice',
          prompt: 'Qual mensagem de commit é a mais profissional?',
          options: ['"update"', '"Adiciona análise de churn por plano e gráfico de retenção mensal"', '"asdf"', '"mudanças"'],
          correct: 1,
          explanation: 'Um bom commit diz o que mudou em uma frase no imperativo (ou com verbo de ação). Quem lê o histórico entende a evolução do projeto.',
        },
        {
          id: 'car-github-m2-e2', kind: 'answer', format: 'text',
          prompt: 'Você editou o notebook e quer registrar a mudança. Depois de "git add analise.ipynb", qual comando cria o commit com a mensagem? Escreva o comando sem a mensagem (ex.: git ... -m).',
          answers: ['git commit -m', 'git commit'],
          explanation: 'git add prepara os arquivos; git commit -m "mensagem" grava a mudança no histórico. git push envia ao GitHub.',
        },
      ],
    },
    {
      id: 'car-github-m3',
      title: 'O README de Perfil',
      briefing: 'Seu README de perfil é a sua apresentação em 20 segundos.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-github-m3-e1', kind: 'choice', difficulty: 'medium',
          prompt: 'Qual estrutura de README de perfil é a mais eficaz para quem busca a primeira vaga em dados?',
          options: ['Uma lista de 40 badges de tecnologias', 'Uma frase de quem você é e o cargo-alvo, as ferramentas principais, 2 ou 3 projetos com link e resultado, e como entrar em contato', 'Um GIF animado e nada mais', 'O currículo inteiro copiado'],
          correct: 1,
          explanation: 'Clareza vence enfeite: cargo-alvo, ferramentas, provas (projetos) e contato.',
        },
        {
          id: 'car-github-m3-e2', kind: 'deliverable', evidence: 'url', difficulty: 'medium',
          prompt: 'Crie o README do seu perfil no GitHub e fixe seus melhores projetos. Envie o link do seu perfil.',
          checklist: [
            'Repositório com o mesmo nome do seu usuário, com README.md',
            'Uma frase com seu objetivo (ex.: Analista de Dados Júnior) e suas ferramentas principais',
            '2 ou 3 projetos com link e uma linha sobre o resultado de cada um',
            'Repositórios de vitrine fixados; testes e exercícios de curso fora do destaque',
            'Foto profissional e link para o LinkedIn',
          ],
        },
      ],
    },
  ],
  exam: exam('car-github', [
    { prompt: 'Você encontrou uma senha no histórico de commits de um repositório público. Apagar o arquivo em um novo commit resolve?', options: ['Sim, o arquivo some', 'Não: a senha continua no histórico. Troque a senha imediatamente e, se necessário, reescreva o histórico', 'Sim, se o repositório for renomeado', 'Só se o commit for de ontem'], correct: 1, skill: 'Segurança no Git', explanation: 'O histórico guarda todas as versões. A primeira ação é invalidar o segredo; limpar o histórico vem depois.' },
    { prompt: 'Para que serve o arquivo .gitignore?', options: ['Para listar colaboradores', 'Para impedir que arquivos como .env, dados grandes e saídas temporárias entrem no repositório', 'Para esconder o repositório', 'Para ignorar erros do Python'], correct: 1, skill: '.gitignore', explanation: 'O .gitignore evita que segredos e arquivos pesados ou gerados sejam versionados por engano.' },
    { prompt: 'Quantos quadradinhos verdes de contribuição um recrutador espera ver?', options: ['Todos os dias do ano', 'Não existe número mágico: projetos bons e bem documentados pesam mais que constância artificial', 'Pelo menos 1.000 por ano', 'Nenhum'], correct: 1, skill: 'Gráfico de contribuições', explanation: 'Commits vazios para "pintar o gráfico" não enganam ninguém. Qualidade e clareza importam mais.' },
    { prompt: 'Qual é a diferença entre git commit e git push?', options: ['São a mesma coisa', 'commit grava a mudança no repositório local; push envia os commits para o repositório remoto (GitHub)', 'push grava localmente e commit envia', 'commit apaga arquivos'], correct: 1, skill: 'Fluxo do Git', explanation: 'O commit é local. Sem push, o GitHub não vê a mudança.' },
    { prompt: 'Um projeto de vitrine deve ter no README, no mínimo:', options: ['Só o título', 'O problema de negócio, os dados usados, como reproduzir, os principais resultados e as ferramentas', 'O código inteiro colado', 'A lista de cursos feitos'], correct: 1, skill: 'README de projeto', explanation: 'O README é a porta de entrada do projeto. Quem lê precisa entender o porquê, o como e o resultado.' },
  ]),
}

const resume: StageDef = {
  id: 'car-resume',
  name: 'Currículo',
  subtitle: 'O Pergaminho que Passa pelo Portão',
  description: 'Escreva um currículo de uma página que passa pelos filtros ATS e convence um humano: palavras-chave da vaga, bullets com impacto e números.',
  narrative: 'Antes de qualquer conversa, seu pergaminho atravessa o portão da Sentinela. Ela lê cada linha procurando as palavras certas em um formato que consiga entender.',
  artKey: 'idcard',
  published: true,
  xpReward: 95,
  coinReward: 34,
  examPassScore: 4,
  boss: theAtsSentinel,
  missions: [
    {
      id: 'car-resume-m1',
      title: 'O Formato Certo',
      briefing: 'Antes do conteúdo, o formato: se o ATS não lê, ninguém lê.',
      exercises: [
        {
          id: 'car-resume-m1-e1', kind: 'choice',
          prompt: 'Para uma vaga júnior de dados, qual formato de currículo é o mais seguro?',
          options: ['Infográfico colorido em duas colunas', 'Uma página, uma coluna, títulos padrão, texto selecionável em PDF ou DOCX', 'Uma foto do currículo impresso', 'Cinco páginas com todos os cursos'],
          correct: 1,
          explanation: 'Uma coluna e títulos padrão são lidos corretamente pelos ATS e pelos humanos com pressa.',
        },
        {
          id: 'car-resume-m1-e2', kind: 'choice',
          prompt: 'Qual é a melhor ordem das seções para quem está fazendo transição de carreira para dados?',
          options: ['Hobbies, Formação, Experiência', 'Resumo com o cargo-alvo, Habilidades, Projetos de dados, Experiência, Formação', 'Experiência de 10 anos atrás primeiro', 'Cursos, Cursos, Cursos'],
          correct: 1,
          explanation: 'Quem está em transição precisa mostrar cedo as habilidades e os projetos da nova área.',
        },
      ],
    },
    {
      id: 'car-resume-m2',
      title: 'Bullets de Impacto',
      briefing: 'Cada linha da experiência precisa provar valor, não descrever tarefas.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-resume-m2-e1', kind: 'answer', format: 'number', difficulty: 'medium',
          prompt: 'Você automatizou um relatório que levava 8 horas por mês e agora leva 2 horas. De quantos por cento foi a redução de tempo?',
          answers: [75],
          explanation: '(8 - 2) / 8 x 100 = 75%. Escrever "reduzi em 75% o tempo do relatório mensal" é muito mais forte que "fazia relatórios".',
        },
        {
          id: 'car-resume-m2-e2', kind: 'choice', difficulty: 'medium',
          prompt: 'Qual bullet é o mais forte?',
          options: ['"Responsável pela parte de dados"', '"Criei dashboard de vendas no Power BI usado por 12 gerentes, reduzindo de 2 dias para 2 horas o fechamento semanal"', '"Trabalhei com Excel"', '"Proativo e comunicativo"'],
          correct: 1,
          explanation: 'Verbo de ação + ferramenta + quem usou + resultado mensurável.',
        },
      ],
    },
    {
      id: 'car-resume-m3',
      title: 'Feito para a Vaga',
      briefing: 'Um currículo genérico perde para um currículo ajustado a cada vaga.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-resume-m3-e1', kind: 'answer', format: 'number', difficulty: 'medium',
          prompt: 'A vaga pede: SQL, Python, Power BI, Excel, estatística e storytelling. Seu currículo menciona SQL, Excel e storytelling. Quantos requisitos da vaga estão faltando no currículo?',
          answers: [3],
          explanation: 'Faltam Python, Power BI e estatística. Se você tem essas habilidades, elas precisam aparecer com as mesmas palavras da vaga.',
        },
        {
          id: 'car-resume-m3-e2', kind: 'deliverable', evidence: 'url', difficulty: 'medium',
          prompt: 'Escreva seu currículo de uma página para uma vaga real de Analista de Dados Júnior e publique o PDF (Google Drive com link de visualização, GitHub ou site). Envie o link.',
          checklist: [
            'Uma página, uma coluna, títulos padrão e texto selecionável',
            'Resumo de 2 ou 3 linhas com o cargo-alvo',
            'Palavras-chave da vaga escolhida presentes de forma honesta',
            'Pelo menos 3 bullets com verbo de ação e um número de impacto',
            'Links para GitHub, LinkedIn e o principal projeto',
          ],
        },
      ],
    },
  ],
  exam: exam('car-resume', [
    { prompt: 'O que é um ATS?', options: ['Um teste de inglês', 'Um sistema que recebe e filtra candidaturas, extraindo o texto do currículo e buscando palavras-chave', 'Um tipo de entrevista', 'Uma certificação'], correct: 1, skill: 'ATS', explanation: 'Muitas empresas usam ATS. Se ele não consegue ler o currículo, a candidatura nem chega a um humano.' },
    { prompt: 'Você tem um projeto de Python com pandas e estuda há 3 meses. Como descrever?', options: ['"Python avançado"', '"Python (pandas): análise de churn com 50 mil linhas, link no GitHub"', 'Não mencionar', '"Especialista em IA"'], correct: 1, skill: 'Honestidade', explanation: 'Mostre a prova concreta. Exagerar o nível cai na primeira pergunta técnica.' },
    { prompt: 'Foto, idade, estado civil e CPF no currículo:', options: ['São obrigatórios', 'Não são necessários e podem expor dados pessoais; deixe de fora', 'Ajudam o ATS', 'Devem ficar no topo'], correct: 1, skill: 'Dados pessoais', explanation: 'Currículo moderno foca em competências. Dados pessoais sensíveis não ajudam na avaliação.' },
    { prompt: 'Qual é o melhor uso da seção de Projetos para quem não tem experiência em dados?', options: ['Listar nomes de cursos', 'Descrever 2 ou 3 projetos como se fossem experiências: problema, ferramentas, resultado e link', 'Deixar vazia', 'Colocar só o link do GitHub'], correct: 1, skill: 'Projetos', explanation: 'Projetos bem descritos substituem a experiência que ainda falta.' },
    { prompt: 'Ajustar o currículo para cada vaga significa:', options: ['Inventar experiências', 'Reordenar e reescrever com as palavras da vaga, destacando o que é mais relevante para ela', 'Mudar só a cor', 'Mandar o mesmo arquivo para todas'], correct: 1, skill: 'Personalização', explanation: 'O conteúdo é verdadeiro em todas as versões; muda a ênfase e o vocabulário.' },
  ]),
}

const linkedin: StageDef = {
  id: 'car-linkedin',
  name: 'LinkedIn',
  subtitle: 'O Salão das Guildas',
  description: 'Monte um perfil que aparece nas buscas certas, publique seu trabalho e converse com pessoas da área sem parecer spam.',
  narrative: 'No Salão das Guildas, as melhores oportunidades circulam em conversas, não em murais. Quem chega com um bom perfil e uma boa pergunta é convidado a sentar à mesa.',
  artKey: 'handshake',
  published: true,
  xpReward: 105,
  coinReward: 37,
  examPassScore: 4,
  boss: theSilentNetwork,
  missions: [
    {
      id: 'car-linkedin-m1',
      title: 'O Perfil Encontrável',
      briefing: 'Recrutadores buscam por cargo e ferramentas. Seu perfil precisa ter essas palavras nos lugares certos.',
      exercises: [
        {
          id: 'car-linkedin-m1-e1', kind: 'choice',
          prompt: 'Qual título (headline) é o melhor para quem busca a primeira vaga em dados?',
          options: ['"Buscando oportunidades"', '"Analista de Dados | SQL · Power BI · Python | Projetos de vendas e RH"', '"Estudante de tudo"', '"CEO de mim mesmo"'],
          correct: 1,
          explanation: 'O título entra nas buscas. Cargo-alvo e ferramentas fazem você aparecer para quem contrata.',
        },
        {
          id: 'car-linkedin-m1-e2', kind: 'choice',
          prompt: 'O que a seção "Sobre" deve conter?',
          options: ['Uma citação motivacional', 'Quem você é, o que sabe fazer com dados, provas (projetos com resultados) e o que está buscando', 'A lista de todas as empresas em que se candidatou', 'Nada: ninguém lê'],
          correct: 1,
          explanation: 'O "Sobre" é o seu pitch escrito: curto, concreto e com chamada para os projetos.',
        },
      ],
    },
    {
      id: 'car-linkedin-m2',
      title: 'Conversas, Não Pedidos',
      briefing: 'Networking é construir relações. Pedir vaga para desconhecidos raramente funciona.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-linkedin-m2-e1', kind: 'answer', format: 'number', difficulty: 'medium',
          prompt: 'Você envia 4 convites personalizados por dia útil (5 dias por semana) durante 3 semanas, com taxa de aceite de 50%. Quantas conexões novas você deve ganhar?',
          answers: [30],
          explanation: '4 x 5 x 3 = 60 convites; 50% de aceite = 30 conexões. Constância pequena gera rede grande.',
        },
        {
          id: 'car-linkedin-m2-e2', kind: 'choice', difficulty: 'medium',
          prompt: 'Qual mensagem de convite tem mais chance de gerar uma conversa com uma analista sênior?',
          options: ['"Me aceita?"', '"Oi, Marina! Vi sua palestra sobre métricas de produto e apliquei a ideia de coortes no meu projeto. Posso te fazer uma pergunta rápida sobre como você começou na área?"', 'Convite sem mensagem para 300 pessoas', '"Tem vaga na sua empresa?"'],
          correct: 1,
          explanation: 'Mensagem pessoal, que mostra interesse real e pede algo pequeno, gera respostas.',
        },
      ],
    },
    {
      id: 'car-linkedin-m3',
      title: 'Mostre o Trabalho',
      briefing: 'Publicar o que você aprende faz recrutadores lembrarem de você.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-linkedin-m3-e1', kind: 'choice', difficulty: 'medium',
          prompt: 'Qual post sobre um projeto tem mais valor para sua imagem profissional?',
          options: ['"Terminei mais um curso!" com o certificado', 'A pergunta do projeto, um gráfico, o principal insight em uma frase, o que você aprendeu e o link para o código', 'Um texto longo sem imagem nem link', 'Um meme sobre Excel'],
          correct: 1,
          explanation: 'Post de projeto mostra como você pensa. Certificado mostra só que você assistiu às aulas.',
        },
        {
          id: 'car-linkedin-m3-e2', kind: 'deliverable', evidence: 'url', difficulty: 'medium',
          prompt: 'Atualize seu LinkedIn e publique um post sobre um projeto de dados seu. Envie o link do post.',
          checklist: [
            'Título com cargo-alvo e ferramentas',
            '"Sobre" com quem você é, o que faz com dados e o que busca',
            'Projetos na seção Destaques (Featured) com link',
            'Post com pergunta, gráfico, insight principal e link para o código',
            'Pelo menos 10 convites personalizados enviados para pessoas da área',
          ],
        },
      ],
    },
  ],
  exam: exam('car-linkedin', [
    { prompt: 'Por que a maioria das vagas não chega aos sites de emprego ou é preenchida antes?', options: ['Porque é proibido divulgar', 'Porque indicações e redes de contato preenchem muitas vagas antes ou junto da divulgação', 'Porque recrutadores não gostam de sites', 'Isso não acontece'], correct: 1, skill: 'Networking', explanation: 'Indicações aceleram e reduzem o risco de contratação. Rede de contatos é um canal real de vagas.' },
    { prompt: 'Uma recrutadora respondeu sua mensagem dizendo que não há vagas agora. A melhor resposta é:', options: ['Não responder', 'Agradecer, perguntar se pode acompanhar as próximas oportunidades e manter contato com conteúdo relevante', 'Insistir todo dia', 'Pedir indicação para outra empresa imediatamente'], correct: 1, skill: 'Relacionamento', explanation: 'Um "não agora" é o começo de uma relação. Educação e constância deixam você na lista para a próxima vaga.' },
    { prompt: 'O recurso "Open to Work" deve ser usado:', options: ['Nunca', 'Com cargos e localidades específicos; a moldura pública é opcional e pode ser trocada pela visibilidade só para recrutadores', 'Com "qualquer vaga"', 'Só por quem tem 10 anos de experiência'], correct: 1, skill: 'Open to Work', explanation: 'Definir cargos e locais faz os recrutadores certos encontrarem você.' },
    { prompt: 'Recomendações no LinkedIn são mais fortes quando:', options: ['Vêm de familiares', 'Vêm de quem acompanhou seu trabalho (gestor, colega, professor de projeto) e citam algo concreto que você fez', 'São longas e genéricas', 'São trocadas com desconhecidos'], correct: 1, skill: 'Recomendações', explanation: 'Uma recomendação específica de quem viu seu trabalho vale mais que dez genéricas.' },
    { prompt: 'Com que frequência faz sentido publicar quando você está começando?', options: ['Dez vezes por dia', 'Com constância sustentável (ex.: 1 vez por semana) e conteúdo do que você está construindo ou aprendendo', 'Uma vez por ano', 'Só quando conseguir o emprego'], correct: 1, skill: 'Constância', explanation: 'Constância vence volume. Um post semanal sobre seus projetos cria memória nos recrutadores.' },
  ]),
}

const technical: StageDef = {
  id: 'car-technical',
  name: 'Entrevista Técnica',
  subtitle: 'O Quadro Branco',
  description: 'Treine as perguntas técnicas mais comuns de vagas júnior: leitura de SQL, estatística básica, métricas e cases de negócio, sempre pensando em voz alta.',
  narrative: 'No salão do quadro branco, o giz range sozinho. Ali o importante não é acertar de primeira, e sim mostrar como você pensa até chegar lá.',
  artKey: 'target',
  published: true,
  xpReward: 125,
  coinReward: 42,
  examPassScore: 4,
  boss: theWhiteboardWraith,
  missions: [
    {
      id: 'car-technical-m1',
      title: 'SQL ao Vivo',
      briefing: 'O entrevistador abre o editor e pede uma consulta no reino de Eldoria. Mostre que você sabe agregar e juntar tabelas.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-technical-m1-e1', dataset: K, difficulty: 'medium',
          prompt: 'Pergunta clássica de entrevista: para cada região (region), mostre o faturamento total (faturamento) das lojas da região.',
          expectedColumns: ['region', 'faturamento'],
          solution: 'SELECT st.region, SUM(s.total) AS faturamento FROM sales s JOIN stores st ON st.store_id = s.store_id GROUP BY st.region',
        },
        {
          id: 'car-technical-m1-e2', dataset: K, difficulty: 'hard',
          prompt: 'Segunda pergunta: liste customer_id e name dos clientes que nunca compraram.',
          expectedColumns: ['customer_id', 'name'],
          solution: 'SELECT c.customer_id, c.name FROM customers c LEFT JOIN sales s ON s.customer_id = c.customer_id WHERE s.sale_id IS NULL',
        },
      ],
    },
    {
      id: 'car-technical-m2',
      title: 'Estatística de Bolso',
      briefing: 'Perguntas rápidas de estatística aparecem em quase toda entrevista de dados.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-technical-m2-e1', kind: 'answer', format: 'number', difficulty: 'medium',
          prompt: 'Salários de uma equipe (R$ mil): 3, 3, 4, 5, 25. Qual é a mediana?',
          answers: [4],
          context: { table: { caption: 'salarios (R$ mil)', columns: ['pessoa', 'salario'], rows: [['A', 3], ['B', 3], ['C', 4], ['D', 5], ['E', 25]] } },
          explanation: 'Ordenados, o valor do meio é 4. A média (8) é puxada pelo 25; por isso a mediana representa melhor o salário típico.',
        },
        {
          id: 'car-technical-m2-e2', kind: 'choice', difficulty: 'medium',
          prompt: 'O entrevistador diz: "sorvete e afogamentos sobem juntos no verão. Sorvete causa afogamento?" Qual resposta é a melhor?',
          options: ['Sim, os dados mostram', 'Não necessariamente: correlação não é causalidade. Uma terceira variável (calor, mais gente na praia) explica as duas', 'Depende do sabor', 'Sim, se a correlação for maior que 0,5'],
          correct: 1,
          explanation: 'Variáveis de confusão criam correlações sem causa direta. Mencionar isso mostra maturidade analítica.',
        },
      ],
    },
    {
      id: 'car-technical-m3',
      title: 'O Case de Negócio',
      briefing: '"As vendas caíram 20% no mês passado. Como você investigaria?" A pergunta mais temida e a que mais diferencia candidatos.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'car-technical-m3-e1', kind: 'choice', difficulty: 'hard',
          prompt: 'Qual é o melhor primeiro passo para investigar a queda de 20% nas vendas?',
          options: ['Dizer que foi a economia', 'Confirmar o dado (mudou a fonte? o mês teve menos dias úteis?) e depois quebrar a métrica: vendas = clientes x pedidos por cliente x ticket, por canal, região e produto', 'Refazer o dashboard', 'Pedir mais dados sem saber quais'],
          correct: 1,
          explanation: 'Primeiro valide o dado, depois decomponha a métrica para encontrar onde a queda está concentrada.',
        },
        {
          id: 'car-technical-m3-e2', kind: 'answer', format: 'number', difficulty: 'hard',
          context: { table: { caption: 'Resumo do mês', columns: ['mes', 'pedidos', 'ticket_medio'], rows: [['maio', 1000, 150], ['junho', 1000, 120]] } },
          prompt: 'O número de pedidos se manteve e o ticket médio caiu de 150 para 120. Em quantos por cento caiu o faturamento?',
          answers: [20],
          explanation: 'Faturamento = pedidos x ticket: 150.000 para 120.000, queda de 20%. A causa está no ticket (mix de produtos, descontos), não no volume.',
        },
      ],
    },
  ],
  exam: exam('car-technical', [
    { prompt: 'Você não sabe a resposta de uma pergunta técnica. Qual é a melhor atitude?', options: ['Inventar com confiança', 'Dizer o que sabe, explicar como chegaria à resposta e o que pesquisaria', 'Ficar em silêncio', 'Mudar de assunto'], correct: 1, skill: 'Pensar em voz alta', explanation: 'Entrevistadores avaliam raciocínio. Mostrar o caminho vale mais que um palpite.' },
    { prompt: 'Diferença entre WHERE e HAVING:', options: ['Nenhuma', 'WHERE filtra linhas antes da agregação; HAVING filtra grupos depois da agregação', 'HAVING é mais rápido', 'WHERE só funciona com números'], correct: 1, skill: 'SQL', explanation: 'Clássica de entrevista: a ordem lógica é FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.' },
    { prompt: 'Em um teste A/B, por que olhar a significância estatística?', options: ['Para deixar o relatório mais longo', 'Para avaliar se a diferença observada pode ser explicada pelo acaso', 'Porque é obrigatório por lei', 'Para escolher a cor do botão'], correct: 1, skill: 'Testes A/B', explanation: 'Diferenças pequenas com amostras pequenas podem ser ruído.' },
    { prompt: 'Qual métrica é mais robusta a valores extremos?', options: ['Média', 'Mediana', 'Soma', 'Máximo'], correct: 1, skill: 'Estatística descritiva', explanation: 'A mediana depende da posição, não do tamanho dos valores extremos.' },
    { prompt: 'Ao receber um case, qual é a primeira coisa a fazer?', options: ['Começar a calcular', 'Fazer perguntas de esclarecimento: objetivo, período, métrica e definição de sucesso', 'Pedir o gabarito', 'Desenhar um gráfico'], correct: 1, skill: 'Cases', explanation: 'Clarificar o problema evita resolver a pergunta errada e mostra senioridade.' },
  ]),
}

const behavioral: StageDef = {
  id: 'car-behavioral',
  name: 'Entrevista Comportamental',
  subtitle: 'O Salão dos Espelhos',
  description: 'Conte histórias com o método STAR, responda às perguntas difíceis, fale de salário com dados e termine a entrevista com boas perguntas.',
  narrative: 'No Salão dos Espelhos, cada resposta é refletida de volta para você. Histórias vagas se desfazem; histórias com situação, ação e resultado ficam de pé.',
  artKey: 'chat',
  published: true,
  xpReward: 135,
  coinReward: 45,
  examPassScore: 4,
  boss: theMirrorWitch,
  missions: [
    {
      id: 'car-behavioral-m1',
      title: 'O Método STAR',
      briefing: 'Situação, Tarefa, Ação, Resultado: a estrutura que transforma lembranças em respostas fortes.',
      exercises: [
        {
          id: 'car-behavioral-m1-e1', kind: 'answer', format: 'text',
          prompt: 'No método STAR, o que significa a letra A? Responda com uma palavra em português.',
          answers: ['acao', 'acoes'],
          explanation: 'A é a Ação: o que VOCÊ fez. É a parte mais importante da resposta e deve ser contada em primeira pessoa.',
        },
        {
          id: 'car-behavioral-m1-e2', kind: 'choice',
          prompt: 'Qual erro é o mais comum ao usar o STAR?',
          options: ['Falar demais da situação e de menos da ação e do resultado', 'Usar números', 'Falar em primeira pessoa', 'Ser específico'],
          correct: 0,
          explanation: 'A situação é contexto: 1 ou 2 frases. O peso da resposta deve estar no que você fez e no que mudou.',
        },
      ],
    },
    {
      id: 'car-behavioral-m2',
      title: 'Perguntas Difíceis',
      briefing: '"Fale de um erro", "por que trocar de área?", "qual seu ponto fraco?". Prepare-se antes.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-behavioral-m2-e1', kind: 'choice', difficulty: 'medium',
          prompt: '"Por que você quer sair da sua área atual para dados?" Qual resposta é a melhor?',
          options: ['"Porque paga mais."', '"No meu trabalho em vendas, comecei a montar planilhas para entender por que alguns clientes voltavam. Percebi que gosto de transformar números em decisões, estudei SQL e Power BI e fiz dois projetos com dados reais do setor."', '"Porque minha área atual é chata."', '"Porque todo mundo está indo para dados."'],
          correct: 1,
          explanation: 'A melhor resposta liga o passado ao futuro com uma história concreta e mostra ação (estudo e projetos).',
        },
        {
          id: 'car-behavioral-m2-e2', kind: 'deliverable', evidence: 'text', difficulty: 'medium',
          prompt: 'Escreva sua resposta, no método STAR, para "Conte sobre um problema difícil que você resolveu". Use uma situação real (trabalho, estudo ou projeto).',
          checklist: [
            'Situação e tarefa em no máximo 2 frases',
            'Ação contada em primeira pessoa, com o que você decidiu e fez',
            'Resultado com um número ou uma mudança concreta',
            'Um aprendizado no final, em uma frase',
            'Resposta que pode ser dita em até 2 minutos',
          ],
        },
      ],
    },
    {
      id: 'car-behavioral-m3',
      title: 'Salário e Perguntas Finais',
      briefing: 'O fim da entrevista também é avaliado.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-behavioral-m3-e1', kind: 'choice', difficulty: 'medium',
          prompt: 'Qual é a melhor forma de responder à pretensão salarial?',
          options: ['"Qualquer valor."', 'Citar uma faixa baseada em pesquisa de mercado para o cargo e a região, e perguntar se está alinhada ao planejado', 'Recusar responder', 'Pedir o dobro para negociar'],
          correct: 1,
          explanation: 'Faixa pesquisada mostra preparo e evita tanto subvalorização quanto eliminação por valor fora da realidade.',
        },
        {
          id: 'car-behavioral-m3-e2', kind: 'choice', difficulty: 'medium',
          prompt: 'Qual destas é a melhor pergunta para fazer ao entrevistador?',
          options: ['"Quanto tempo até eu ser promovido?"', '"Quais são os principais desafios de dados da equipe hoje e como seria um bom primeiro trimestre nessa vaga?"', '"Vocês fazem happy hour?"', '"Não tenho perguntas."'],
          correct: 1,
          explanation: 'Perguntas sobre desafios e expectativas mostram interesse real pelo trabalho e ajudam você a decidir.',
        },
      ],
    },
  ],
  exam: exam('car-behavioral', [
    { prompt: '"Qual é o seu maior defeito?" Qual abordagem é a melhor?', options: ['"Sou perfeccionista" sem exemplo', 'Um ponto real e não eliminatório, com o que você já está fazendo para melhorar', '"Não tenho defeitos"', 'Um defeito grave para parecer sincero'], correct: 1, skill: 'Pergunta de ponto fraco', explanation: 'Autoconhecimento e plano de melhoria é o que a pergunta avalia.' },
    { prompt: 'Qual é a duração ideal de "Fale sobre você"?', options: ['10 segundos', 'Entre 1 e 2 minutos: presente, passado relevante e por que esta vaga', '15 minutos', 'O tempo que for necessário para contar a vida toda'], correct: 1, skill: 'Pitch pessoal', explanation: 'Um pitch curto e estruturado abre a conversa sem cansar.' },
    { prompt: 'Você discordou de um colega sobre a análise. Qual história conta melhor sua maturidade?', options: ['Você impôs sua opinião', 'Vocês compararam os dados, testaram as duas hipóteses e decidiram pelo que os dados mostraram', 'Você deixou para lá', 'Você reclamou com o chefe'], correct: 1, skill: 'Conflito', explanation: 'Resolver conflitos com dados e colaboração é exatamente o que se espera de um analista.' },
    { prompt: 'Depois da entrevista, o follow-up ideal é:', options: ['Nenhum', 'Um e-mail curto no mesmo dia agradecendo e retomando um ponto da conversa', 'Ligar no dia seguinte', 'Mandar o currículo de novo'], correct: 1, skill: 'Follow-up', explanation: 'Um agradecimento breve reforça o interesse e deixa uma boa última impressão.' },
    { prompt: 'Perguntas sobre "trabalho em equipe" avaliam principalmente:', options: ['Quantos amigos você tem', 'Como você comunica, colabora, lida com conflitos e assume responsabilidades', 'Se você gosta de futebol', 'Sua formação acadêmica'], correct: 1, skill: 'Trabalho em equipe', explanation: 'Dados é trabalho com pessoas: áreas de negócio, engenharia e liderança.' },
  ]),
}

const final: StageDef = {
  id: 'car-final',
  name: 'O Processo Seletivo',
  subtitle: 'O Portão da Cidadela',
  description: 'Junte tudo: organize a busca de vagas, passe pelo teste técnico com integridade, compare ofertas e feche processos com profissionalismo.',
  narrative: 'Diante do último portão, o Comitê de Contratação observa cada passo do caminho. Não basta brilhar em uma entrevista: é preciso conduzir o processo inteiro como um profissional.',
  artKey: 'briefcase',
  published: true,
  xpReward: 150,
  coinReward: 50,
  examPassScore: 4,
  boss: careerFinalBoss,
  missions: [
    {
      id: 'car-final-m1',
      title: 'O Funil de Candidaturas',
      briefing: 'Buscar emprego é um projeto de dados: meça o seu funil.',
      difficulty: 'medium',
      exercises: [
        {
          id: 'car-final-m1-e1', kind: 'answer', format: 'number', difficulty: 'medium',
          context: { table: { caption: 'Seu funil do mês', columns: ['etapa', 'quantidade'], rows: [['Candidaturas', 80], ['Respostas do RH', 12], ['Entrevistas técnicas', 4], ['Ofertas', 1]] } },
          prompt: 'Qual foi a taxa de resposta das candidaturas, em %?',
          answers: [15],
          explanation: '12 / 80 = 15%. Se essa taxa estiver baixa, o problema costuma estar no currículo ou na escolha das vagas, não na entrevista.',
        },
        {
          id: 'car-final-m1-e2', kind: 'choice', difficulty: 'medium',
          prompt: 'Com o funil acima, onde está o maior gargalo e o que fazer primeiro?',
          options: ['Nas ofertas: pedir salários menores', 'Na passagem de candidatura para resposta (85% sem retorno): ajustar o currículo às vagas e priorizar vagas mais aderentes e indicações', 'Nas entrevistas técnicas: desistir de dados', 'Não há gargalo'],
          correct: 1,
          explanation: 'A maior perda do funil está na primeira etapa. Melhorar aderência e usar indicações multiplica todo o resto.',
        },
      ],
    },
    {
      id: 'car-final-m2',
      title: 'O Teste Técnico',
      briefing: 'Testes para casa avaliam o trabalho e a forma como você o entrega.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'car-final-m2-e1', kind: 'choice', difficulty: 'hard',
          prompt: 'Você recebeu um teste técnico com prazo de 3 dias. Qual entrega é a mais forte?',
          options: ['Só os arquivos de código, sem explicação', 'Código organizado, um README com as hipóteses, as decisões, os resultados principais em linguagem de negócio e as limitações', 'Um PDF com 40 gráficos', 'Entregar no último minuto, sem revisar'],
          correct: 1,
          explanation: 'Avaliadores querem ver raciocínio, clareza e honestidade sobre limitações, não só o código.',
        },
        {
          id: 'car-final-m2-e2', kind: 'deliverable', evidence: 'url', difficulty: 'hard',
          prompt: 'Simule um teste técnico: escolha um dataset público, responda a 3 perguntas de negócio com SQL ou Python e publique o resultado no GitHub. Envie o link.',
          checklist: [
            'README com o contexto, as 3 perguntas e as respostas em linguagem de negócio',
            'Código organizado e reproduzível (consultas SQL ou notebook)',
            'Pelo menos um gráfico que sustente uma recomendação',
            'Seção de hipóteses e limitações',
            'Entrega feita dentro de um prazo de 3 dias que você mesmo definiu',
          ],
        },
      ],
    },
    {
      id: 'car-final-m3',
      title: 'A Oferta',
      briefing: 'Receber uma oferta é o começo de uma decisão, não o fim.',
      difficulty: 'hard',
      exercises: [
        {
          id: 'car-final-m3-e1', kind: 'answer', format: 'number', difficulty: 'hard',
          prompt: 'Uma oferta CLT paga R$ 3.900 por mês. Considerando 12 salários, o 13º e o 1/3 de férias, qual é o total bruto anual, em reais?',
          answers: [52000],
          explanation: '3.900 x 13 = 50.700, mais 3.900 / 3 = 1.300 de terço de férias: 52.000. Compare propostas sempre no mesmo período e considerando benefícios.',
        },
        {
          id: 'car-final-m3-e2', kind: 'choice', difficulty: 'hard',
          prompt: 'A oferta chegou um pouco abaixo da sua faixa. Qual é a melhor forma de negociar?',
          options: ['Aceitar e reclamar depois', 'Agradecer, demonstrar interesse e propor um valor com base na pesquisa de mercado e no que você entrega, perguntando se há flexibilidade (salário ou benefícios)', 'Recusar sem conversar', 'Inventar uma oferta concorrente'],
          correct: 1,
          explanation: 'Negociação respeitosa e baseada em dados é normal e esperada. Mentir sobre ofertas destrói confiança.',
        },
      ],
    },
  ],
  exam: exam('car-final', [
    { prompt: 'Quantas vagas faz sentido aplicar por semana?', options: ['O máximo possível, sem ler a descrição', 'Um número sustentável de vagas aderentes, com currículo ajustado, acompanhando a taxa de resposta', 'Uma por mês', 'Só vagas sênior'], correct: 1, skill: 'Estratégia de busca', explanation: 'Qualidade e aderência aumentam a taxa de resposta mais que volume cego.' },
    { prompt: 'Usar IA ou ajuda de terceiros para fazer o teste técnico por você:', options: ['É aceitável se ninguém descobrir', 'É desonesto e costuma ser descoberto na entrevista seguinte, quando pedem para explicar o código', 'É obrigatório', 'Melhora suas chances a longo prazo'], correct: 1, skill: 'Integridade', explanation: 'A etapa seguinte quase sempre discute a solução. Entregue o que você consegue explicar.' },
    { prompt: 'Você recebeu uma oferta e ainda espera resposta de outra empresa de que gosta mais. O que fazer?', options: ['Aceitar e depois desistir', 'Pedir um prazo razoável para a primeira e avisar a segunda que tem uma proposta, perguntando sobre o cronograma', 'Ignorar a oferta', 'Mentir sobre o salário oferecido'], correct: 1, skill: 'Gestão de ofertas', explanation: 'Transparência sobre prazos é comum e respeitosa com as duas empresas.' },
    { prompt: 'Depois de uma reprovação, a atitude mais útil é:', options: ['Desistir da área', 'Pedir feedback de forma educada, registrar o que aprendeu e ajustar a preparação', 'Reclamar publicamente da empresa', 'Aplicar de novo no dia seguinte para a mesma vaga'], correct: 1, skill: 'Resiliência', explanation: 'Cada processo é um dado. Quem aprende com o funil melhora a próxima tentativa.' },
    { prompt: 'Na comparação de uma oferta PJ com uma CLT, o que precisa entrar na conta?', options: ['Só o valor mensal', 'Impostos e custos do PJ, 13º, férias, FGTS e benefícios da CLT, além de estabilidade e aprendizado', 'Só o plano de saúde', 'Só a distância de casa'], correct: 1, skill: 'Comparar ofertas', explanation: 'O valor mensal bruto engana. Compare o pacote anual líquido e o que cada vaga oferece de crescimento.' },
  ]),
}

export const careerRealm: CampaignDef = {
  id: 'career-realm',
  subjectId: 'career',
  name: 'Career Realm',
  tagline: 'A cidade das oportunidades.',
  narrative:
    'Escritórios, guildas e conselhos. No Career Realm você transforma o que aprendeu em oportunidades: um GitHub que fala por você, um currículo que passa pelos filtros, uma rede de contatos viva e a coragem de encarar cada etapa do processo seletivo.',
  stages: [github, resume, linkedin, technical, behavioral, final].map(balance),
}
