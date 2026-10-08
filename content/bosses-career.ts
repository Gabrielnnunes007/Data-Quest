import type { BossDef } from './types.ts'

/** Guardians of the Career Realm: quiz bosses built on realistic hiring cases. */

const HINT_COSTS = [10, 20, 30, 60] as const
const hints = (...items: [string, string][]) => items.map(([title, body], i) => ({ title, body, cost: HINT_COSTS[i] }))

export const theEmptyProfile: BossDef = {
  id: 'the-empty-profile',
  kind: 'quiz',
  name: 'O Perfil Vazio',
  epithet: 'Golem dos Repositórios Sem Nome',
  theme: 'GitHub como vitrine profissional',
  artKey: 'golem:career:GIT',
  difficulty: 'medium',
  xpReward: 220,
  coinReward: 85,
  description: 'Um golem feito de repositórios "teste1", forks esquecidos e quadradinhos verdes sem significado.',
  lore: 'Recrutadores abrem o perfil, veem o Perfil Vazio e fecham a aba em 10 segundos. Derrote-o e seu GitHub passa a falar por você.',
  problem: `Uma recrutadora técnica vai olhar o GitHub do Rafael, candidato a analista de dados júnior, por 60 segundos. Este é o perfil hoje. Responda à revisão.`,
  context: {
    code: {
      language: 'text',
      source: `github.com/rafa-2003
Bio: (vazia)    Foto: avatar padrão    README de perfil: não existe

Pinned (fixados): nenhum
Repositórios públicos (10):
  teste1, teste2, aula-python-3, Untitled, curso-sql-modulo-4,
  fork-de-awesome-python (fork sem alterações),
  analise-vendas-ecommerce   (README completo, SQL + Power BI, 34 commits)
  churn-telecom              (notebook + README com conclusões, 21 commits)
  dashboard-rh-powerbi       (README com prints, 12 commits)
  meu-site                   (HTML de 2019)

Último commit: há 3 dias (analise-vendas-ecommerce)`,
    },
  },
  objectives: [
    { id: 'empty-profile-pins', label: 'O que fixar', description: 'Escolher os repositórios em destaque.', damage: 20, mode: 'choice', skill: 'Pinned repositories', recoveryStage: 'car-github', question: 'Quais repositórios o Rafael deve fixar no perfil?', options: ['Os 6 mais recentes, para mostrar atividade', 'analise-vendas-ecommerce, churn-telecom e dashboard-rh-powerbi: projetos completos, com README e relevantes para a vaga', 'fork-de-awesome-python, porque o projeto original tem muitas estrelas', 'curso-sql-modulo-4 e aula-python-3, para mostrar que estuda'], correct: 1 },
    { id: 'empty-profile-readme-repo', label: 'README de perfil', description: 'Nome do repositório especial.', damage: 20, mode: 'answer', skill: 'README de perfil', recoveryStage: 'car-github', question: 'Para criar o README que aparece no topo do perfil, qual deve ser o nome exato do repositório público do Rafael?', answers: ['rafa-2003', 'rafa-2003/rafa-2003'], format: 'text' },
    { id: 'empty-profile-cleanup', label: 'O que fazer com o resto', description: 'Lidar com repositórios de curso.', damage: 20, mode: 'choice', skill: 'Curadoria do perfil', recoveryStage: 'car-github', question: 'O que fazer com teste1, teste2, Untitled e o fork sem alterações?', options: ['Deixar como estão: quantidade impressiona', 'Arquivar, tornar privados ou apagar, para que o perfil mostre só trabalho que representa o nível atual', 'Renomear todos para "projeto-final"', 'Fazer commits vazios para parecerem ativos'], correct: 1 },
    { id: 'empty-profile-count', label: 'Projetos de vitrine', description: 'Contar os projetos apresentáveis.', damage: 20, mode: 'answer', skill: 'Avaliar portfólio', recoveryStage: 'car-github', question: 'Quantos dos 10 repositórios já estão prontos para servir de vitrine (projeto de dados completo, com README)? Responda com um número.', answers: [3], format: 'number' },
    { id: 'empty-profile-bio', label: 'A primeira linha', description: 'Escolher a bio.', damage: 20, mode: 'choice', skill: 'Bio e headline', recoveryStage: 'car-github', question: 'Qual bio é a melhor para o objetivo do Rafael?', options: ['"Apaixonado por tecnologia 🚀"', '"Estudante"', '"Analista de Dados em formação | SQL, Python (pandas) e Power BI | projetos de vendas, churn e RH fixados abaixo"', '"Procuro qualquer vaga"'], correct: 2 },
  ],
  hints: hints(
    ['60 segundos', 'Pense no que a recrutadora consegue ver em um minuto: foto, bio, README de perfil e os repositórios fixados.'],
    ['Qualidade antes de quantidade', 'Projeto de vitrine tem problema de negócio, dados, análise e conclusão explicados no README. Exercício de curso não é vitrine.'],
    ['O repositório especial', 'O GitHub mostra no perfil o README de um repositório público com o mesmo nome do seu usuário.'],
    ['Quase lá', 'Fixe os 3 projetos completos, esconda o resto, crie o repositório com o nome do usuário e escreva uma bio com cargo-alvo e ferramentas.'],
  ),
}

export const theAtsSentinel: BossDef = {
  id: 'the-ats-sentinel',
  kind: 'quiz',
  name: 'A Sentinela ATS',
  epithet: 'Autômato que Lê Currículos',
  theme: 'Currículo, ATS e bullets de impacto',
  artKey: 'automaton:career:ATS',
  difficulty: 'medium',
  xpReward: 240,
  coinReward: 90,
  description: 'Uma máquina que filtra currículos antes de qualquer humano. Ela não entende colunas criativas nem frases vagas.',
  lore: 'A Sentinela guarda a porta de milhares de vagas. Ela não é cruel: só procura as palavras certas, em um formato que consiga ler.',
  problem: `A Camila vai se candidatar à vaga abaixo. Leia a vaga e o trecho do currículo e responda à Sentinela.`,
  context: {
    text: `**Vaga: Analista de Dados Júnior (Varejo)**
Requisitos: SQL, Python, Power BI, Excel, Git e noções de estatística. Diferencial: experiência com indicadores de vendas.

**Currículo da Camila (trecho)**
Formato: PDF em duas colunas, com ícones e barras de nível ("SQL ●●●●○").
Habilidades: SQL, Excel avançado, Power BI.
Experiência: Assistente Comercial, Loja Aurora (2023-2025)
• Responsável por relatórios.
• Criei um dashboard de vendas no Power BI que reduziu o fechamento mensal de 6 horas para 1h30.`,
  },
  objectives: [
    { id: 'ats-missing', label: 'Palavras ausentes', description: 'Contar os requisitos que faltam.', damage: 20, mode: 'answer', skill: 'Palavras-chave da vaga', recoveryStage: 'car-resume', question: 'Dos 6 requisitos da vaga (SQL, Python, Power BI, Excel, Git, estatística), quantos NÃO aparecem no currículo? Responda com um número.', answers: [3], format: 'number' },
    { id: 'ats-format', label: 'Formato legível', description: 'Corrigir o formato.', damage: 20, mode: 'choice', skill: 'Formato ATS', recoveryStage: 'car-resume', question: 'Qual mudança de formato mais ajuda a Sentinela a ler o currículo?', options: ['Adicionar mais cores', 'Uma coluna, títulos padrão (Experiência, Formação, Habilidades), texto selecionável e sem barras de nível', 'Transformar o currículo em imagem', 'Colocar as habilidades em um gráfico de radar'], correct: 1 },
    { id: 'ats-impact', label: 'O tamanho do impacto', description: 'Calcular a redução.', damage: 20, mode: 'answer', skill: 'Quantificar resultados', recoveryStage: 'car-resume', question: 'O fechamento caiu de 6 horas para 1h30. De quantos por cento foi a redução? Responda com um número.', answers: [75], format: 'number' },
    { id: 'ats-bullet', label: 'Reescrever o bullet', description: 'Escolher a melhor versão.', damage: 20, mode: 'choice', skill: 'Bullets de impacto', recoveryStage: 'car-resume', question: 'Qual versão substitui melhor "Responsável por relatórios"?', options: ['"Fazia relatórios todos os dias"', '"Automatizei 4 relatórios semanais de vendas com SQL e Excel, liberando 5h por semana da equipe comercial"', '"Responsável por relatórios e outras atividades"', '"Relatórios (Excel)"'], correct: 1 },
    { id: 'ats-honesty', label: 'O que falta', description: 'Lidar com requisitos ausentes.', damage: 20, mode: 'choice', skill: 'Honestidade e aderência', recoveryStage: 'car-resume', question: 'A Camila estuda Python há 2 meses e tem um projeto com pandas no GitHub. Como colocar isso?', options: ['Escrever "Python avançado"', 'Omitir Python', 'Listar Python (pandas) em Habilidades e citar o projeto com link, sem exagerar o nível', 'Copiar a descrição da vaga inteira no currículo'], correct: 2 },
  ],
  hints: hints(
    ['A Sentinela lê texto', 'Sistemas ATS extraem texto. Colunas, ícones, barras e imagens confundem a leitura e escondem palavras-chave.'],
    ['Requisito por requisito', 'Faça a lista de requisitos da vaga e marque um a um o que aparece no currículo.'],
    ['Verbo + o quê + resultado', 'Bons bullets começam com verbo de ação, dizem a ferramenta e terminam com um número de impacto.'],
    ['A conta', 'De 6h para 1,5h: a redução é 4,5h. Divida a redução pelo valor inicial e multiplique por 100.'],
  ),
}

export const theSilentNetwork: BossDef = {
  id: 'the-silent-network',
  kind: 'quiz',
  name: 'A Rede Silenciosa',
  epithet: 'Máscara das Conexões Sem Resposta',
  theme: 'LinkedIn, networking e mensagens',
  artKey: 'mask:career:in',
  difficulty: 'medium',
  xpReward: 250,
  coinReward: 95,
  description: 'Uma máscara que sorri para todos e não responde a ninguém. Ela vive de convites genéricos e perfis sem história.',
  lore: 'A Rede Silenciosa guarda as portas dos bastidores do mercado: indicações, conversas e vagas que nunca chegam aos sites. Só quem constrói relações de verdade passa por ela.',
  problem: `O Lucas quer usar o LinkedIn para conseguir a primeira vaga em dados. Veja o plano e o perfil dele e responda.`,
  context: {
    text: `**Perfil atual**
Título (headline): "Desempregado"
Sobre: vazio. Projetos: nenhum. Foto: de uma festa, cortada.

**Plano de networking**
Enviar 5 convites personalizados por dia útil (5 dias por semana) durante 4 semanas para analistas e líderes de dados da região. A taxa de aceite estimada para convites personalizados é de 40%.

**Mensagem que ele pretende mandar**
"Oi, tudo bem? Me arruma uma vaga aí?"`,
  },
  objectives: [
    { id: 'network-headline', label: 'O título', description: 'Escolher o headline.', damage: 20, mode: 'choice', skill: 'Headline', recoveryStage: 'car-linkedin', question: 'Qual título faz o perfil do Lucas aparecer nas buscas certas?', options: ['"Desempregado | Aceito qualquer vaga"', '"Analista de Dados Júnior | SQL · Python · Power BI | Projetos de vendas e churn"', '"Sonhador"', '"Open to work"'], correct: 1 },
    { id: 'network-math', label: 'Novas conexões', description: 'Calcular o resultado do plano.', damage: 20, mode: 'answer', skill: 'Planejamento de networking', recoveryStage: 'car-linkedin', question: 'Seguindo o plano, quantas conexões novas o Lucas deve ganhar em 4 semanas? Responda com um número.', answers: [40], format: 'number' },
    { id: 'network-message', label: 'A mensagem', description: 'Escolher a abordagem.', damage: 20, mode: 'choice', skill: 'Mensagens a profissionais', recoveryStage: 'car-linkedin', question: 'Qual mensagem tem mais chance de gerar uma conversa?', options: ['"Oi, tudo bem? Me arruma uma vaga aí?"', '"Oi, Ana! Li seu post sobre o dashboard de logística e me ajudou no meu projeto de vendas. Estou começando em dados e queria saber: o que você mais olha em um analista júnior?"', 'Enviar o currículo em PDF sem texto', '"Vi que você trabalha na empresa X. Tem vaga?" para 200 pessoas'], correct: 1 },
    { id: 'network-featured', label: 'Prova de trabalho', description: 'O que destacar.', damage: 20, mode: 'choice', skill: 'Seção Destaques', recoveryStage: 'car-linkedin', question: 'O que o Lucas deve colocar na seção de Destaques (Featured)?', options: ['Certificados de cursos de 2 horas', 'Links para os 2 ou 3 melhores projetos (GitHub ou dashboard publicado) com uma frase sobre o resultado', 'Memes sobre dados', 'Nada: a seção é opcional'], correct: 1 },
    { id: 'network-post', label: 'Conteúdo', description: 'Escolher o post.', damage: 20, mode: 'choice', skill: 'Publicações', recoveryStage: 'car-linkedin', question: 'Qual post ajuda o Lucas a ser lembrado por recrutadores?', options: ['"Estou triste, ninguém me contrata"', 'Uma análise curta de um projeto: a pergunta, um gráfico, o insight principal e o link para o código', 'Compartilhar vagas sem comentário', 'Um post por hora sobre qualquer assunto'], correct: 1 },
  ],
  hints: hints(
    ['As buscas dos recrutadores', 'Recrutadores buscam por cargo e ferramentas. O título é o campo que mais pesa nessa busca.'],
    ['Conversa, não pedido', 'Mensagem boa é pessoal, curta, mostra que você leu algo da pessoa e termina com uma pergunta fácil de responder.'],
    ['A conta do plano', '5 convites x 5 dias x 4 semanas = convites enviados. Aplique a taxa de aceite.'],
    ['Quase lá', 'Título com cargo e ferramentas, 100 convites x 40% de aceite, mensagem personalizada com pergunta e projetos nos Destaques.'],
  ),
}

export const theWhiteboardWraith: BossDef = {
  id: 'the-whiteboard-wraith',
  kind: 'quiz',
  name: 'O Espectro do Quadro Branco',
  epithet: 'Guardião da Entrevista Técnica',
  theme: 'SQL, estatística e case de entrevista',
  artKey: 'wraith:career:SQL',
  difficulty: 'hard',
  xpReward: 280,
  coinReward: 110,
  description: 'Ele aparece no quadro branco quando o entrevistador diz "pode pensar em voz alta". Quem trava em silêncio é engolido.',
  lore: 'O Espectro coleciona respostas certas dadas sem explicação e respostas erradas dadas com confiança. Ele só respeita quem mostra o raciocínio.',
  problem: `Esta é a etapa técnica de uma vaga de Analista de Dados Júnior em um e-commerce. O entrevistador mostra os dados abaixo e faz cinco perguntas.`,
  context: {
    text: `**clientes**: 1 Ana, 2 Bia, 3 Caio, 4 Davi
**pedidos** (pedido_id, cliente_id, valor): (10, 1, 120), (11, 1, 80), (12, 2, 200), (13, 2, 80), (14, 3, 520)

**Teste A/B do checkout**
Versão A: 1.000 visitantes, 50 compras. Versão B: 1.000 visitantes, 62 compras.`,
    code: {
      language: 'sql',
      source: `SELECT c.nome, COUNT(p.pedido_id) AS pedidos
FROM clientes c
LEFT JOIN pedidos p ON p.cliente_id = c.cliente_id
GROUP BY c.nome;`,
    },
  },
  objectives: [
    { id: 'whiteboard-rows', label: 'Linhas do resultado', description: 'Ler a consulta.', damage: 20, mode: 'answer', skill: 'LEFT JOIN + GROUP BY', recoveryStage: 'car-technical', question: 'Quantas linhas a consulta devolve? Responda com um número.', answers: [4], format: 'number' },
    { id: 'whiteboard-davi', label: 'O cliente sem pedido', description: 'Valor para o Davi.', damage: 20, mode: 'answer', skill: 'COUNT(coluna) com nulos', recoveryStage: 'car-technical', question: 'Qual valor aparece na coluna pedidos para o Davi? Responda com um número.', answers: [0], format: 'number' },
    { id: 'whiteboard-median', label: 'Pedido típico', description: 'Calcular a mediana.', damage: 20, mode: 'answer', skill: 'Média x mediana', recoveryStage: 'car-technical', question: 'A média dos 5 pedidos é 200. Qual é a mediana do valor dos pedidos? Responda com um número.', answers: [120], format: 'number' },
    { id: 'whiteboard-lift', label: 'Ganho do teste', description: 'Calcular o lift relativo.', damage: 20, mode: 'answer', skill: 'Taxa de conversão e lift', recoveryStage: 'car-technical', question: 'Em quantos por cento a taxa de conversão de B é maior que a de A (variação relativa)? Responda com um número.', answers: [24], format: 'number' },
    { id: 'whiteboard-decision', label: 'A recomendação', description: 'Interpretar o teste.', damage: 20, mode: 'choice', skill: 'Raciocínio de negócio', recoveryStage: 'car-technical', question: 'O gerente pergunta se já pode lançar a versão B para todos. Qual resposta mostra mais maturidade?', options: ['"Sim, B ganhou."', '"B parece melhor, mas com 50 x 62 compras a diferença pode ser acaso. Eu checaria a significância estatística e se o teste rodou tempo suficiente antes de decidir."', '"Não, testes A/B não funcionam."', '"Depende da cor do botão."'], correct: 1 },
  ],
  hints: hints(
    ['LEFT JOIN preserva', 'LEFT JOIN mantém todos os clientes, mesmo sem pedido. O GROUP BY deixa uma linha por cliente.'],
    ['COUNT ignora nulos', 'COUNT(p.pedido_id) não conta as linhas em que pedido_id é NULL, que é o caso de quem não tem pedido.'],
    ['Mediana', 'Ordene os valores (80, 80, 120, 200, 520) e pegue o do meio.'],
    ['Lift', 'A converte 5,0% e B 6,2%. Variação relativa = (6,2 - 5,0) / 5,0 x 100.'],
  ),
}

export const theMirrorWitch: BossDef = {
  id: 'the-mirror-witch',
  kind: 'quiz',
  name: 'A Bruxa do Espelho',
  epithet: 'Guardiã da Entrevista Comportamental',
  theme: 'STAR, perguntas difíceis, salário e perguntas ao entrevistador',
  artKey: 'witch:career:STAR',
  difficulty: 'hard',
  xpReward: 290,
  coinReward: 110,
  description: 'O espelho dela mostra como você soa para quem está do outro lado da mesa. Respostas vagas viram fumaça.',
  lore: 'A Bruxa do Espelho fez milhares de entrevistas. Ela sabe que a pergunta "fale de um erro" não é sobre o erro, e sim sobre o que você fez depois.',
  problem: `A Júlia está na entrevista comportamental com a gestora de dados. Leia a resposta dela para "Conte sobre uma vez em que você errou" e responda à Bruxa.`,
  context: {
    text: `**Resposta da Júlia**
"(1) No estágio, eu era responsável pelo relatório semanal de vendas da diretoria.
(2) Numa segunda-feira, percebi que o relatório da semana anterior tinha somado as devoluções como venda.
(3) Avisei minha gestora na hora, corrigi a consulta, reenviei o relatório com uma nota explicando a diferença e criei uma checagem que compara o total com o sistema financeiro antes de cada envio.
(4) Desde então, não tivemos nenhuma divergência em 8 meses, e a checagem virou padrão para outros dois relatórios."`,
  },
  objectives: [
    { id: 'mirror-action', label: 'O trecho da Ação', description: 'Identificar o A do STAR.', damage: 20, mode: 'answer', skill: 'Método STAR', recoveryStage: 'car-behavioral', question: 'No método STAR, qual trecho numerado da resposta corresponde à Ação? Responda com o número.', answers: [3], format: 'number' },
    { id: 'mirror-r', label: 'O R do STAR', description: 'Nomear a última etapa.', damage: 20, mode: 'answer', skill: 'Método STAR', recoveryStage: 'car-behavioral', question: 'O que significa o R do método STAR? Responda com uma palavra em português.', answers: ['resultado', 'resultados'], format: 'text' },
    { id: 'mirror-why', label: 'Por que funciona', description: 'Avaliar a resposta.', damage: 20, mode: 'choice', skill: 'Pergunta sobre erro', recoveryStage: 'car-behavioral', question: 'Por que a resposta da Júlia é forte?', options: ['Porque ela diz que nunca erra', 'Porque assume o erro, mostra ação rápida e transparente, previne a repetição e traz um resultado mensurável', 'Porque culpa o sistema', 'Porque é curta'], correct: 1 },
    { id: 'mirror-salary', label: 'A pergunta do salário', description: 'Responder à pretensão.', damage: 20, mode: 'choice', skill: 'Pretensão salarial', recoveryStage: 'car-behavioral', question: 'A gestora pergunta a pretensão salarial. A Júlia pesquisou que júnior na região ganha de R$ 3.800 a R$ 4.800. Qual é a melhor resposta?', options: ['"O que vocês pagarem está ótimo."', '"Pesquisei a faixa para júnior na região e minha pretensão é entre R$ 4.200 e R$ 4.600, considerando o pacote de benefícios. Está alinhado com o que vocês planejam?"', '"Quero R$ 9.000."', '"Prefiro não falar sobre isso."'], correct: 1 },
    { id: 'mirror-questions', label: 'Sua vez de perguntar', description: 'Escolher a pergunta final.', damage: 20, mode: 'choice', skill: 'Perguntas ao entrevistador', recoveryStage: 'car-behavioral', question: 'No fim, a gestora pergunta: "Você tem alguma pergunta?". Qual pergunta causa a melhor impressão?', options: ['"Não, tudo certo."', '"Quantos dias de folga eu tenho?"', '"Como seria o sucesso nesta vaga nos primeiros 90 dias, e quais dados a equipe mais usa hoje?"', '"Posso trabalhar só de casa desde o primeiro dia?"'], correct: 2 },
  ],
  hints: hints(
    ['STAR', 'Situação, Tarefa, Ação, Resultado. Encaixe cada trecho numerado em uma dessas etapas.'],
    ['Perguntas sobre erros', 'O entrevistador avalia responsabilidade, transparência e aprendizado. O erro em si importa menos que a resposta a ele.'],
    ['Salário com dados', 'Faixa pesquisada, valor coerente com o mercado e abertura para conversar sobre o pacote.'],
    ['Quase lá', 'A Ação é o trecho com o que ela fez. R é a última letra do STAR. Termine com uma pergunta sobre sucesso na vaga.'],
  ),
}

export const careerFinalBoss: BossDef = {
  id: 'career-final-boss',
  kind: 'quiz',
  name: 'O Comitê de Contratação',
  epithet: 'Guardião Final do Career Realm',
  theme: 'O processo seletivo completo, da candidatura à oferta',
  artKey: 'knight:final:JOB',
  difficulty: 'hard',
  xpReward: 500,
  coinReward: 200,
  description: 'Três cavaleiros em uma armadura só: o recrutador, a gestora e o diretor. Eles decidem juntos quem atravessa o portão.',
  lore: 'O Comitê de Contratação já viu candidatos brilhantes caírem por um e-mail sem resposta e candidatos medianos vencerem pela clareza. Ele avalia o processo inteiro, não um momento.',
  problem: `O Pedro está na reta final de dois processos seletivos para Analista de Dados Júnior. Leia a linha do tempo e as duas ofertas, e responda ao Comitê.`,
  context: {
    text: `**Linha do tempo**
• Segunda: candidatura na empresa Orion (vaga pede SQL, Power BI e comunicação com áreas de negócio).
• Quarta: teste técnico da Orion com prazo de 3 dias. O Pedro não sabe resolver uma das 5 questões.
• Sexta: entrevista final na empresa Vega.
• Segunda seguinte: duas ofertas na mesa.

**Oferta A (Orion)**: CLT, R$ 4.500 por mês, com 13º salário, férias remuneradas com 1/3 e plano de saúde.
**Oferta B (Vega)**: PJ, R$ 5.200 por mês, 12 meses por ano, sem benefícios.`,
  },
  objectives: [
    { id: 'committee-test', label: 'A questão travada', description: 'O que fazer no teste técnico.', damage: 20, mode: 'choice', skill: 'Teste técnico', recoveryStage: 'car-technical', question: 'O que o Pedro deve fazer com a questão que ele não sabe resolver?', options: ['Pedir para um amigo resolver', 'Entregar em branco sem comentário', 'Entregar a melhor tentativa explicando o raciocínio, as hipóteses e o que faria com mais tempo ou dados', 'Desistir do processo'], correct: 2 },
    { id: 'committee-annual', label: 'Oferta A em 12 meses', description: 'Calcular o bruto anual da CLT.', damage: 20, mode: 'answer', skill: 'Comparar ofertas', recoveryStage: 'car-final', question: 'Considerando 12 salários, o 13º e o 1/3 de férias, qual é o total bruto anual da oferta A, em reais? Responda com um número.', answers: [60000], format: 'number' },
    { id: 'committee-compare', label: 'A comparação justa', description: 'Interpretar as ofertas.', damage: 20, mode: 'choice', skill: 'Comparar ofertas', recoveryStage: 'car-final', question: 'A oferta B soma R$ 62.400 no ano. Qual leitura é a mais correta?', options: ['B é claramente melhor porque o número é maior', 'A diferença bruta é pequena; B não tem plano de saúde, férias pagas nem FGTS e tem impostos e custos de PJ, então A pode valer mais. É preciso comparar o líquido e os benefícios.', 'As duas são iguais', 'CLT é sempre pior'], correct: 1 },
    { id: 'committee-followup', label: 'Depois da entrevista', description: 'Escolher o follow-up.', damage: 20, mode: 'choice', skill: 'Follow-up', recoveryStage: 'car-behavioral', question: 'Depois da entrevista final na Vega, o que o Pedro deve fazer?', options: ['Ligar todo dia perguntando o resultado', 'Enviar no mesmo dia um e-mail curto agradecendo, retomando um ponto da conversa e reforçando o interesse', 'Não fazer nada para não incomodar', 'Mandar mensagem para o diretor no Instagram'], correct: 1 },
    { id: 'committee-decline', label: 'Recusar com elegância', description: 'Fechar a porta sem queimar a ponte.', damage: 20, mode: 'choice', skill: 'Profissionalismo', recoveryStage: 'car-final', question: 'O Pedro aceitou a oferta A. Como ele deve lidar com a Vega?', options: ['Simplesmente parar de responder', 'Responder em até 1 ou 2 dias agradecendo, informando que aceitou outra proposta e deixando a porta aberta para o futuro', 'Pedir para a Vega cobrir a oferta sem intenção de aceitar', 'Postar no LinkedIn que recusou a Vega'], correct: 1 },
  ],
  hints: hints(
    ['O processo inteiro', 'O Comitê avalia comportamento em cada etapa: honestidade no teste, cuidado na comunicação e maturidade na decisão.'],
    ['Teste técnico', 'Raciocínio explicado vale mais que uma resposta em branco. Nunca entregue trabalho de outra pessoa.'],
    ['CLT no ano', '12 salários + 13º = 13 salários. Some ainda 1/3 de um salário pelas férias.'],
    ['Quase lá', '4.500 x 13 + 4.500 / 3. Compare ofertas pelo líquido e pelos benefícios, e encerre processos com respeito.'],
  ),
}
