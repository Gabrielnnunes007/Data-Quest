import type { ContentExtra } from './apply.ts'

const K = 'kingdom'

export const extra: ContentExtra = {
  exercises: {
    // ───────────────────────────── GitHub ─────────────────────────────
    'car-github-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Você só tem espaço para fixar mais um repositório. Qual deles merece o destaque?',
        options: [
          '"exercicios-curso-aula-3", com os exercícios de uma aula',
          '"analise-churn-telecom", com README explicando o problema, notebook organizado e as conclusões',
          'Um fork de um projeto famoso, sem nenhuma alteração sua',
          '"teste123", um repositório vazio',
        ],
        correct: 1,
        explanation: 'Fixados devem ser projetos seus, completos e documentados. Forks sem contribuição e exercícios de curso não mostram como você resolve um problema.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Quantos repositórios (itens) você consegue fixar, no máximo, na seção de fixados do seu perfil do GitHub?',
        answers: [6],
        explanation: 'O GitHub permite fixar até 6 itens. Para quem está começando, 3 ou 4 projetos fortes costumam funcionar melhor que 6 medianos.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Seu perfil tem 25 repositórios públicos, sendo 18 de exercícios de cursos com nomes como "aula01". Um recrutador vai olhar por 30 segundos. Qual é a melhor ação?',
        options: [
          'Apagar todos os repositórios, inclusive os projetos, e começar do zero',
          'Deixar como está: quantidade impressiona',
          'Fixar os 3 ou 4 melhores projetos, juntar os exercícios em um repositório "estudos" (ou arquivá-los/torná-los privados) e dar nomes descritivos aos projetos',
          'Renomear todos os exercícios para "projeto-1", "projeto-2" e assim por diante',
        ],
        correct: 2,
        explanation: 'Curadoria guia o olhar do recrutador: destaque o que prova suas habilidades e tire o ruído do caminho, sem apagar seu histórico de estudo.',
      },
    ],
    'car-github-m2': [
      {
        kind: 'answer', format: 'text', difficulty: 'medium',
        prompt: 'Você já fez o commit localmente. Qual comando envia os commits para o repositório no GitHub? Escreva o comando principal (sem argumentos obrigatórios).',
        answers: ['git push', 'git push origin main', 'git push origin master', 'git push origin'],
        explanation: 'git push envia os commits locais para o remoto. Sem ele, o GitHub (e o recrutador) não vê seu trabalho novo.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Seu projeto usa um CSV de 2 GB baixado de um portal de dados abertos. Como lidar com ele no repositório?',
        options: [
          'Fazer commit do CSV inteiro para garantir a reprodução',
          'Colocar o arquivo no .gitignore e explicar no README de onde baixar os dados (ou incluir uma pequena amostra)',
          'Dividir o CSV em 40 commits de 50 MB',
          'Converter para Excel e fazer commit',
        ],
        correct: 1,
        explanation: 'O GitHub não é lugar de dados pesados (há limite de tamanho por arquivo). Documente a fonte e o passo a passo para obter os dados; uma amostra pequena ajuda quem quer testar rápido.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Você fez um commit com a mensagem "asdf" e ainda NÃO deu push. Qual é a forma correta de corrigir só a mensagem?',
        options: [
          'git commit --amend -m "Adiciona limpeza da base de clientes"',
          'Apagar a pasta .git e criar o repositório de novo',
          'git push --force e depois corrigir no site',
          'git add . novamente',
        ],
        correct: 0,
        explanation: 'git commit --amend reescreve o último commit local. Como ele ainda não foi enviado, não há risco de bagunçar o histórico de quem já baixou o repositório.',
      },
    ],
    'car-github-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'No README (Markdown), qual sintaxe cria um link clicável com o texto "Dashboard de vendas"?',
        options: [
          '<Dashboard de vendas>(https://...)',
          '[Dashboard de vendas](https://...)',
          '(Dashboard de vendas)[https://...]',
          '#Dashboard de vendas https://...',
        ],
        correct: 1,
        explanation: 'Em Markdown, o texto vai entre colchetes e a URL entre parênteses: [texto](url). Para imagem, o mesmo com ! na frente.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual é a melhor primeira linha para o README do seu perfil?',
        options: [
          '"Bem-vindo ao meu GitHub!!!"',
          '"Olá! Sou a Ana, analista de dados em formação, focada em SQL e Power BI aplicados a varejo. Abaixo estão meus principais projetos."',
          '"Aqui você encontra códigos."',
          '"Em construção."',
        ],
        correct: 1,
        explanation: 'A primeira linha diz quem você é, o cargo-alvo, as ferramentas e o domínio. O resto do README sustenta essa frase.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Seu melhor projeto é um dashboard de Power BI, mas o recrutador não tem o Power BI instalado. Como apresentá-lo no repositório?',
        options: [
          'Subir só o arquivo .pbix',
          'Pedir no README que o recrutador instale o Power BI Desktop',
          'Colocar no README prints ou um GIF do dashboard, os principais insights em texto e, se os dados forem públicos, um link para a versão publicada',
          'Não colocar no GitHub: dashboards não contam como projeto',
        ],
        correct: 2,
        explanation: 'Quem avalia precisa ver o resultado em segundos, sem instalar nada. Imagens, insights escritos e um link navegável resolvem isso; o .pbix fica como material de apoio.',
      },
    ],

    // ───────────────────────────── Currículo ─────────────────────────────
    'car-resume-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual é o melhor nome para o arquivo do currículo que você vai anexar na candidatura?',
        options: [
          'curriculo_final_v3_AGORAVAI.pdf',
          'Ana_Souza_Analista_de_Dados.pdf',
          'documento1.pdf',
          'cv.jpg',
        ],
        correct: 1,
        explanation: 'Nome e cargo-alvo no nome do arquivo facilitam a vida de quem baixa dezenas de currículos e passam profissionalismo. Imagem (.jpg) não tem texto selecionável para o ATS.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Por que é arriscado colocar suas habilidades dentro de ícones, caixas de texto, tabelas complexas ou no cabeçalho do documento?',
        options: [
          'Porque fica bonito demais',
          'Porque muitos ATS extraem mal o texto desses elementos, e as palavras-chave podem simplesmente não ser lidas',
          'Porque o recrutador não gosta de cores',
          'Não há risco algum',
        ],
        correct: 1,
        explanation: 'O ATS transforma o arquivo em texto puro. O que fica em elementos gráficos pode se perder ou sair embaralhado. Texto corrido em uma coluna é o caminho mais seguro.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Uma vaga em uma plataforma de recrutamento (como a Gupy) pede que você anexe o currículo E preencha um formulário com experiências, formação e habilidades. Qual é a melhor estratégia?',
        options: [
          'Anexar o currículo e deixar o formulário em branco, já que é repetido',
          'Preencher o formulário com cuidado, usando as mesmas palavras-chave do currículo e da vaga, porque os campos preenchidos também entram na triagem',
          'Preencher com qualquer coisa só para avançar',
          'Copiar e colar a descrição da vaga em todos os campos',
        ],
        correct: 1,
        explanation: 'Em muitas plataformas, a triagem usa os dados do formulário para calcular a aderência à vaga. Campos vazios ou vagos derrubam sua posição, mesmo com um bom PDF anexado.',
      },
    ],
    'car-resume-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Você criou uma planilha que reduziu o prazo de resposta a clientes de 5 dias para 2 dias. De quantos por cento foi a redução?',
        answers: [60],
        explanation: '(5 - 2) / 5 x 100 = 60%. "Reduzi em 60% o prazo de resposta" mostra o impacto de forma direta.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Você melhorou um processo, mas não tem o número exato do impacto. Qual é a melhor saída para o bullet?',
        options: [
          'Inventar um número redondo e convincente',
          'Usar uma estimativa honesta e defensável ("cerca de 10 horas por mês") ou mostrar a escala (quantas pessoas usam, volume de dados, frequência)',
          'Apagar o bullet',
          'Escrever "melhorei muito o processo"',
        ],
        correct: 1,
        explanation: 'Escala e estimativas honestas também comunicam impacto. Você precisa conseguir explicar de onde veio qualquer número que colocar no currículo.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Depois que você limpou a base de cadastros, a taxa de entrega de e-mails subiu de 80% para 92%. Em quantos PONTOS PERCENTUAIS ela subiu?',
        answers: [12],
        explanation: '92 - 80 = 12 pontos percentuais. Em termos relativos, o aumento foi de 15% (12 / 80). Confundir os dois em uma entrevista pega mal: escolha e diga qual está usando.',
      },
    ],
    'car-resume-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'A vaga separa "Requisitos" e "Diferenciais". Você atende a quase todos os requisitos e a nenhum diferencial. O que fazer?',
        options: [
          'Não se candidatar: faltam os diferenciais',
          'Candidatar-se: diferenciais são desejáveis, não obrigatórios. Destaque no currículo os requisitos que você atende',
          'Colocar os diferenciais no currículo mesmo sem tê-los',
          'Esperar até cumprir 100% da lista',
        ],
        correct: 1,
        explanation: 'Descrições de vaga são listas de desejos. Se você cobre a maior parte dos requisitos, vale a candidatura com o currículo ajustado.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'A vaga lista 10 requisitos obrigatórios e você comprova 7 deles no currículo. Qual é a sua aderência, em %?',
        answers: [70],
        explanation: '7 / 10 = 70%. Medir aderência ajuda a priorizar as vagas em que você tem mais chance e a ver quais lacunas estudar.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'A vaga pede "Power BI". Você fez dashboards em Tableau e Looker Studio, mas nunca usou Power BI. Como escrever no currículo?',
        options: [
          '"Power BI avançado", afinal é tudo parecido',
          '"Ferramentas de BI: Tableau e Looker Studio (dashboards de vendas)" e, se possível, fazer um projeto rápido em Power BI antes de citá-lo',
          'Omitir toda a experiência com BI',
          '"Power BI (básico)" mesmo sem nunca ter aberto a ferramenta',
        ],
        correct: 1,
        explanation: 'A habilidade transferível é real e pode ser dita com as palavras da vaga ("ferramentas de BI"). Citar a ferramenta exata só quando houver prova, nem que seja um projeto pequeno.',
      },
    ],

    // ───────────────────────────── LinkedIn ─────────────────────────────
    'car-linkedin-m1': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Além do título, onde mais as ferramentas (SQL, Power BI, Python) devem aparecer para o perfil ser encontrado nas buscas de recrutadores?',
        options: [
          'Só na foto de capa',
          'Na seção de Competências, com os nomes exatos, e nas descrições de experiências e projetos em que foram usadas',
          'Em nenhum outro lugar, para não repetir',
          'Apenas nas mensagens privadas',
        ],
        correct: 1,
        explanation: 'Recrutadores filtram por competências e palavras-chave. Citar a ferramenta junto de onde ela foi usada também dá contexto e credibilidade.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual URL pública de perfil é a melhor para colocar no currículo?',
        options: [
          'linkedin.com/in/ana-souza-8b2c7a19f',
          'linkedin.com/in/ana-souza-dados',
          'linkedin.com/in/aninha_123_gatinha',
          'Não colocar URL no currículo',
        ],
        correct: 1,
        explanation: 'O LinkedIn permite personalizar a URL. Uma URL curta com seu nome é fácil de ler, digitar e lembrar.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Você quer vagas em empresas brasileiras e também em empresas estrangeiras que contratam remotamente. Como organizar o idioma do perfil?',
        options: [
          'Traduzir tudo para o inglês e apagar o português',
          'Manter o perfil principal em português e criar um perfil em idioma adicional (inglês), recurso que o próprio LinkedIn oferece',
          'Misturar português e inglês na mesma frase',
          'Deixar só em português; quem quiser que traduza',
        ],
        correct: 1,
        explanation: 'O LinkedIn permite ter o perfil em mais de um idioma. Cada visitante vê a versão mais adequada, e você não perde as buscas em nenhuma das línguas.',
      },
    ],
    'car-linkedin-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Você enviou 40 mensagens personalizadas para pessoas da área e recebeu 10 respostas. Qual foi a sua taxa de resposta, em %?',
        answers: [25],
        explanation: '10 / 40 = 25%. Medir a taxa ajuda a testar e melhorar o texto das mensagens.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Há um mês você conversou com uma analista que trabalha na empresa X. Agora abriu uma vaga júnior lá. Qual é a melhor abordagem?',
        options: [
          'Não falar nada para não incomodar',
          'Mandar uma mensagem retomando a conversa, citar a vaga, mostrar em uma frase por que você tem aderência e perguntar se faz sentido ela indicar você ou com quem falar',
          'Mandar só o link da vaga com "me indica?"',
          'Pedir que ela fale com o gestor para garantir a vaga',
        ],
        correct: 1,
        explanation: 'Uma relação já construída torna o pedido natural. Facilite o trabalho de quem indica: contexto, aderência e um pedido claro e pequeno.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Você envia 60 convites personalizados. 50% aceitam; dos que aceitam, 20% topam uma conversa; e 1 em cada 3 conversas vira uma indicação. Quantas indicações você deve conseguir?',
        answers: [2],
        explanation: '60 x 0,5 = 30 conexões; 30 x 0,2 = 6 conversas; 6 / 3 = 2 indicações. Networking também é um funil: pequenas melhorias em cada etapa se multiplicam.',
      },
    ],
    'car-linkedin-m3': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Qual primeira linha de post tem mais chance de fazer alguém parar de rolar o feed?',
        options: [
          '"Bom dia, rede!"',
          '"Analisei 3 anos de dados de reclamações do consumidor e descobri que 40% delas vêm de só 2 tipos de problema."',
          '"Mais um post sobre dados."',
          '"Não sei se alguém vai ler isso, mas..."',
        ],
        correct: 1,
        explanation: 'A primeira linha aparece antes do "ver mais". Um resultado concreto e curioso é o melhor gancho.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'O que colocar na seção Destaques (Featured) do perfil?',
        options: [
          'Todos os certificados de cursos',
          'Os 2 ou 3 melhores projetos (link do GitHub ou do dashboard) e o post que melhor explica um deles',
          'Fotos de eventos sociais',
          'Nada: a seção é opcional',
        ],
        correct: 1,
        explanation: 'Destaques é a vitrine do LinkedIn: deve levar o visitante direto às provas do seu trabalho.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Você fez uma análise ótima com dados de clientes da empresa em que trabalha e quer postar. Qual é a atitude correta?',
        options: [
          'Postar os prints com nomes e CPFs para provar que é real',
          'Não expor dados internos nem pessoais (confidencialidade e LGPD): recriar a análise com dados públicos ou sintéticos, ou falar só do método, e pedir autorização à empresa',
          'Postar e apagar depois de uma hora',
          'Borrar só os nomes e manter o resto',
        ],
        correct: 1,
        explanation: 'Vazar dados da empresa ou de clientes é antiético, pode violar a LGPD e afasta recrutadores. Mostrar o método com dados públicos prova a mesma habilidade.',
      },
    ],

    // ───────────────────────────── Entrevista técnica ─────────────────────────────
    'car-technical-m1': [
      {
        dataset: K, difficulty: 'medium',
        prompt: 'O entrevistador pede: para cada categoria de produto (categoria), mostre o número de vendas (pedidos) e o ticket médio das vendas (ticket_medio, média de sales.total arredondada a 2 casas).',
        expectedColumns: ['categoria', 'pedidos', 'ticket_medio'],
        solution: 'SELECT p.category AS categoria, COUNT(*) AS pedidos, ROUND(AVG(s.total), 2) AS ticket_medio FROM sales s JOIN products p ON p.product_id = s.product_id GROUP BY p.category',
      },
      {
        dataset: K, difficulty: 'hard',
        prompt: 'Agora: liste os 3 vendedores com maior faturamento, do maior para o menor. Mostre o nome do vendedor (vendedor) e a soma de sales.total (faturamento).',
        expectedColumns: ['vendedor', 'faturamento'],
        ordered: true,
        solution: 'SELECT se.name AS vendedor, SUM(s.total) AS faturamento FROM sales s JOIN sellers se ON se.seller_id = s.seller_id GROUP BY se.seller_id, se.name ORDER BY faturamento DESC LIMIT 3',
      },
      {
        dataset: K, difficulty: 'hard',
        prompt: 'Pergunta final: quais clientes gastaram mais do que a média de gasto por cliente (considerando só quem comprou)? Mostre customer_id, name e o total gasto (faturamento).',
        expectedColumns: ['customer_id', 'name', 'faturamento'],
        solution: 'SELECT c.customer_id, c.name, SUM(s.total) AS faturamento FROM customers c JOIN sales s ON s.customer_id = c.customer_id GROUP BY c.customer_id, c.name HAVING SUM(s.total) > (SELECT AVG(t) FROM (SELECT SUM(total) AS t FROM sales GROUP BY customer_id) x)',
      },
    ],
    'car-technical-m2': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Tempos de entrega de 5 pedidos, em dias: 2, 4, 4, 6, 9. Qual é a média?',
        context: { table: { caption: 'entregas', columns: ['pedido', 'dias'], rows: [[1, 2], [2, 4], [3, 4], [4, 6], [5, 9]] } },
        answers: [5],
        explanation: '(2 + 4 + 4 + 6 + 9) / 5 = 25 / 5 = 5 dias. A mediana é 4 e a moda também é 4: a média fica acima porque o 9 puxa para cima.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Duas lojas vendem, em média, 100 unidades por dia. A loja A tem desvio padrão de 5; a loja B, de 40. O que isso diz?',
        options: [
          'A loja B vende mais',
          'As vendas da loja B variam muito mais de um dia para o outro; a loja A é mais previsível',
          'A loja A tem mais clientes',
          'Os dados estão errados, já que as médias são iguais',
        ],
        correct: 1,
        explanation: 'O desvio padrão mede a dispersão em torno da média. Mesma média com desvios diferentes significa comportamentos bem diferentes (estoque e escala precisam considerar isso).',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Depois de uma mudança no site, a taxa de conversão subiu de 4% para 5%. Qual foi o aumento RELATIVO, em %?',
        answers: [25],
        explanation: 'Subiu 1 ponto percentual, mas em termos relativos (5 - 4) / 4 = 25%. Em entrevista, deixe claro se está falando de pontos percentuais ou de variação relativa.',
      },
    ],
    'car-technical-m3': [
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Você decompôs a queda de vendas e viu que ela está concentrada no aplicativo, a partir do dia 12, em todas as regiões. Qual é o próximo passo mais inteligente?',
        options: [
          'Concluir que os clientes não gostam mais da marca',
          'Levantar hipóteses ligadas ao app naquela data (nova versão, erro no checkout, mudança de preço ou frete) e checar com dados de funil e com o time de produto',
          'Refazer a análise do zero com outra ferramenta',
          'Sugerir uma campanha de desconto imediatamente',
        ],
        correct: 1,
        explanation: 'Quando a queda tem lugar e data, procure o que mudou ali. Funil do app (visitas, carrinho, pagamento) e conversa com quem mexe no produto confirmam ou descartam as hipóteses.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        context: { table: { caption: 'Decomposição do faturamento', columns: ['mes', 'clientes', 'pedidos_por_cliente', 'ticket_medio'], rows: [['abril', 2000, 1.5, 100], ['maio', 1700, 1.5, 100]] } },
        prompt: 'Faturamento = clientes x pedidos por cliente x ticket médio. Em quantos por cento o faturamento caiu de abril para maio?',
        answers: [15],
        explanation: 'Abril: 2.000 x 1,5 x 100 = 300.000. Maio: 1.700 x 1,5 x 100 = 255.000. Queda de 45.000 / 300.000 = 15%, toda explicada pela perda de clientes.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: '"Lançamos um programa de fidelidade. Como você mediria se ele deu certo?" Qual é a resposta mais madura?',
        options: [
          'Contar quantas pessoas se cadastraram',
          'Definir uma métrica ligada ao objetivo (ex.: frequência de recompra ou retenção dos membros comparada a um grupo semelhante de não membros) e métricas de proteção, como margem e custo dos benefícios',
          'Ver se o faturamento total da empresa subiu no mês',
          'Perguntar aos clientes se gostaram',
        ],
        correct: 1,
        explanation: 'Sucesso precisa de métrica ligada ao objetivo, de comparação justa (quem já comprava muito tende a aderir) e de métricas que impeçam ganhar receita perdendo margem.',
      },
    ],

    // ───────────────────────────── Entrevista comportamental ─────────────────────────────
    'car-behavioral-m1': [
      {
        kind: 'answer', format: 'text', difficulty: 'medium',
        prompt: 'No método STAR, o que significa a letra R? Responda com uma palavra em português.',
        answers: ['resultado', 'resultados'],
        explanation: 'R é o Resultado: o que mudou por causa da sua ação. Sempre que puder, traga um número ou uma consequência concreta.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Leia a história e indique qual trecho é a TAREFA (T) do STAR.',
        context: { text: '1) "Na loja onde eu trabalhava, o relatório de estoque atrasava toda semana." 2) "Meu gestor me pediu para garantir que o relatório saísse toda segunda de manhã." 3) "Montei uma planilha com PROCV e tabela dinâmica que puxava os dados do sistema." 4) "O relatório passou a sair às 9h de segunda e as rupturas de estoque caíram."' },
        options: ['Trecho 1', 'Trecho 2', 'Trecho 3', 'Trecho 4'],
        correct: 1,
        explanation: '1 é a Situação, 2 a Tarefa (o que esperavam de você), 3 a Ação e 4 o Resultado.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Sua resposta STAR usa "nós" do começo ao fim: "nós analisamos, nós decidimos, nós entregamos". Qual é o problema e como corrigir?',
        options: [
          'Nenhum problema: falar "nós" mostra humildade',
          'O entrevistador não descobre o que VOCÊ fez. Reconheça o time na situação, mas conte a ação em primeira pessoa: "eu montei a consulta", "eu propus o indicador"',
          'O problema é a resposta ser curta demais',
          'Basta trocar "nós" por "a equipe"',
        ],
        correct: 1,
        explanation: 'A entrevista avalia você. Dá para valorizar o time e, ao mesmo tempo, deixar claro qual foi a sua contribuição.',
      },
    ],
    'car-behavioral-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: '"Conte sobre um erro que você cometeu." Qual resposta é a melhor?',
        options: [
          '"Nunca cometi um erro relevante."',
          '"Publiquei um relatório com um filtro errado. Percebi no dia seguinte, avisei meu gestor, corrigi e reenviei. Desde então uso um checklist de validação dos totais antes de enviar."',
          '"Meu erro foi confiar demais nos meus colegas."',
          '"Uma vez apaguei o banco de produção inteiro, mas não foi culpa minha."',
        ],
        correct: 1,
        explanation: 'A pergunta avalia responsabilidade e aprendizado: erro real, impacto contido, como você corrigiu e o que mudou no seu jeito de trabalhar.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: '"Por que devemos contratar você, e não alguém com mais experiência?" Qual resposta é a mais forte?',
        options: [
          '"Porque eu custo menos."',
          '"Porque os outros candidatos provavelmente não são tão dedicados."',
          '"Conheço o negócio de varejo por dentro após 4 anos em loja, já resolvi problemas reais com SQL e Power BI nos meus projetos e aprendo rápido: o projeto X eu fiz em 3 semanas, do zero ao dashboard."',
          '"Porque eu preciso muito desse emprego."',
        ],
        correct: 2,
        explanation: 'Mostre o que você traz de único (conhecimento do negócio, provas concretas, velocidade de aprendizado) sem diminuir os outros.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: '"Vi que você ficou um ano sem trabalhar. O que aconteceu?" Qual é a melhor forma de responder?',
        options: [
          'Inventar um emprego para cobrir o período',
          'Explicar de forma breve e honesta o motivo, contar o que fez de útil no período (estudos, projetos, cuidados familiares) e trazer a conversa para por que está pronto para esta vaga agora',
          'Dizer que prefere não falar sobre isso e encerrar o assunto',
          'Contar a história completa com todos os detalhes pessoais',
        ],
        correct: 1,
        explanation: 'Lacunas são comuns. Breve, honesto e voltado para o presente: o entrevistador quer saber se você está pronto, não julgar sua vida.',
      },
    ],
    'car-behavioral-m3': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'Para Analista de Dados Júnior na sua cidade, você encontrou três referências salariais: R$ 3.800 (site de avaliação de empresas), R$ 4.200 (pesquisa salarial da comunidade de dados) e R$ 4.000 (média de vagas anunciadas). Qual é a média das três referências, em reais?',
        answers: [4000],
        explanation: '(3.800 + 4.200 + 4.000) / 3 = 4.000. Usar várias fontes dá uma faixa defensável, por exemplo R$ 3.800 a R$ 4.200.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'No fim, o entrevistador pergunta: "Tem algo que você gostaria de acrescentar?" Qual é a melhor resposta?',
        options: [
          '"Não, obrigado."',
          'Um resumo de 30 segundos de por que você combina com a vaga, citando algo da conversa, ou um ponto forte que não apareceu ainda',
          'Perguntar que nota você tirou na entrevista',
          'Falar por mais 10 minutos sobre a sua trajetória',
        ],
        correct: 1,
        explanation: 'É a chance de fechar com a mensagem certa: curto, ligado ao que foi conversado e reforçando sua aderência.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Você pediu R$ 4.500 e a empresa ofereceu R$ 4.050. A oferta está quantos por cento abaixo do seu pedido?',
        answers: [10],
        explanation: '(4.500 - 4.050) / 4.500 = 450 / 4.500 = 10%. Saber o tamanho da diferença ajuda a decidir se vale negociar salário, benefícios ou uma revisão após a experiência.',
      },
    ],

    // ───────────────────────────── Processo seletivo ─────────────────────────────
    'car-final-m1': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        context: { table: { caption: 'Seu funil do mês', columns: ['etapa', 'quantidade'], rows: [['Candidaturas', 80], ['Respostas do RH', 12], ['Entrevistas técnicas', 4], ['Ofertas', 1]] } },
        prompt: 'Qual foi a taxa de conversão de entrevistas técnicas em ofertas, em %?',
        answers: [25],
        explanation: '1 / 4 = 25%. Cada etapa do funil tem a sua taxa; olhar só o total (1 / 80) esconde onde está o problema.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        prompt: 'Você ajustou o currículo e a taxa de resposta subiu para 20%. Mantendo as outras conversões (1 em cada 3 respostas vira entrevista técnica e 1 em cada 4 entrevistas técnicas vira oferta), quantas ofertas você deve esperar com 120 candidaturas?',
        answers: [2],
        explanation: '120 x 20% = 24 respostas; 24 / 3 = 8 entrevistas técnicas; 8 / 4 = 2 ofertas. Melhorar o topo do funil multiplica o resultado final.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        context: { table: { caption: 'Respostas por canal', columns: ['canal', 'candidaturas', 'respostas'], rows: [['Indicação', 10, 5], ['Sites de vagas', 70, 7]] } },
        prompt: 'Analisando o seu funil por canal, qual é a conclusão mais sensata?',
        options: [
          'Sites de vagas são melhores, porque geraram mais respostas no total',
          'Indicações tiveram 50% de resposta contra 10% dos sites: vale investir mais tempo em networking e indicações, sem abandonar candidaturas aderentes nos sites e lembrando que a amostra ainda é pequena',
          'Os canais são equivalentes',
          'Parar de se candidatar em sites imediatamente',
        ],
        correct: 1,
        explanation: 'Compare taxas, não totais: 5 / 10 = 50% contra 7 / 70 = 10%. A decisão é de priorização, com cautela porque 10 candidaturas ainda é pouco.',
      },
    ],
    'car-final-m2': [
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'No dataset do teste técnico, 8% das linhas não têm a data da venda. O que fazer?',
        options: [
          'Apagar as linhas sem comentar',
          'Investigar o padrão, escolher um tratamento (excluir, imputar ou separar), documentar a decisão e o impacto no README e, se possível, tirar a dúvida com quem enviou o teste',
          'Preencher todas com a data de hoje',
          'Desistir do teste porque os dados estão ruins',
        ],
        correct: 1,
        explanation: 'Dados imperfeitos fazem parte do teste. Avaliadores querem ver que você percebeu, decidiu com critério e explicou a escolha.',
      },
      {
        kind: 'choice', difficulty: 'medium',
        prompt: 'Faltando um dia para o prazo, você percebe que não vai conseguir fazer todas as análises. Qual é a melhor atitude?',
        options: [
          'Entregar atrasado sem avisar',
          'Priorizar as perguntas principais, entregar no prazo com uma seção de "próximos passos" e, se realmente precisar, pedir uma extensão com antecedência',
          'Copiar a solução de alguém na internet',
          'Não entregar nada',
        ],
        correct: 1,
        explanation: 'Gestão de prazo e priorização são avaliadas. Uma entrega focada e honesta sobre o que ficou de fora vale mais que tudo pela metade.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'Na conversa sobre o teste, o avaliador pergunta: "Por que você usou a média aqui, e não a mediana?" Você percebe que a mediana talvez fosse melhor. Como responder?',
        options: [
          'Defender a média a qualquer custo',
          'Explicar o raciocínio que usou, reconhecer que a distribuição tem valores extremos e que a mediana seria mais robusta, e dizer como isso mudaria a conclusão',
          'Dizer que foi um erro de digitação',
          'Responder que tanto faz',
        ],
        correct: 1,
        explanation: 'Reconhecer trade-offs sem ficar na defensiva mostra maturidade. O avaliador quer ver como você pensa e aprende, não perfeição.',
      },
    ],
    'car-final-m3': [
      {
        kind: 'answer', format: 'number', difficulty: 'medium',
        prompt: 'A oferta inclui vale-refeição de R$ 35 por dia útil. Considerando 22 dias úteis no mês, quantos reais de VR você recebe por mês?',
        answers: [770],
        explanation: '35 x 22 = 770. Benefícios como VR, VA e plano de saúde fazem parte do pacote e precisam entrar na comparação de ofertas.',
      },
      {
        kind: 'answer', format: 'number', difficulty: 'hard',
        context: { table: { caption: 'Duas ofertas CLT', columns: ['oferta', 'salario', 'vale_refeicao_mensal'], rows: [['A', 4000, 0], ['B', 3600, 800]] } },
        prompt: 'Somando salário e vale-refeição, quantos reais por mês a oferta B paga a mais que a oferta A?',
        answers: [400],
        explanation: 'A: 4.000. B: 3.600 + 800 = 4.400. B paga 400 a mais por mês, embora o salário seja menor. Lembre que 13º, férias e FGTS são calculados sobre o salário, não sobre o VR.',
      },
      {
        kind: 'choice', difficulty: 'hard',
        prompt: 'O RH fez uma oferta por telefone e pediu que você peça demissão do emprego atual ainda hoje para começar na segunda. Nada foi enviado por escrito. O que fazer?',
        options: [
          'Pedir demissão imediatamente para não perder a vaga',
          'Agradecer e pedir a proposta formal por escrito (cargo, salário, regime, benefícios e data de início) antes de pedir demissão',
          'Recusar a oferta por desconfiança',
          'Pedir demissão e negociar depois',
        ],
        correct: 1,
        explanation: 'Proposta por escrito protege as duas partes. Empresas sérias enviam a oferta formal; pedir demissão sem ela é um risco desnecessário.',
      },
    ],
  },

  exam: {
    'car-github': [
      { prompt: 'Qual é a diferença entre fazer um fork e um clone de um repositório?', options: ['São a mesma coisa', 'Fork cria uma cópia do repositório na sua conta do GitHub; clone baixa um repositório para o seu computador', 'Clone cria a cópia no GitHub e fork baixa para o computador', 'Fork apaga o repositório original'], correct: 1, skill: 'Fork e clone', explanation: 'O fork vive no GitHub, na sua conta; o clone é a cópia local para trabalhar. É comum fazer fork e depois clonar o seu fork.' },
      { prompt: 'Um recrutador consegue ver o código dos seus repositórios privados?', options: ['Sim, sempre', 'Não: projetos de vitrine precisam ser públicos para serem avaliados', 'Sim, se ele tiver conta paga', 'Só se ele seguir você'], correct: 1, skill: 'Visibilidade', explanation: 'Repositórios privados só são vistos por quem você convida. Portfólio tem que estar público (sem segredos nem dados sensíveis).' },
      { prompt: 'Para que serve o arquivo requirements.txt em um projeto Python?', options: ['Para listar os requisitos da vaga', 'Para listar as bibliotecas (e versões) necessárias para reproduzir o projeto', 'Para guardar senhas', 'Para descrever o problema de negócio'], correct: 1, skill: 'Reprodutibilidade', explanation: 'Com pip install -r requirements.txt, qualquer pessoa instala as dependências e roda o projeto do mesmo jeito.' },
      { prompt: 'Seu projeto usa uma base com nome, e-mail e CPF de clientes reais. Como publicá-lo no GitHub?', options: ['Subir a base completa: dados reais impressionam', 'Não publicar dados pessoais: usar dados públicos, anonimizados ou sintéticos e descrever a estrutura no README', 'Subir e colocar o repositório no fim da lista', 'Trocar só os nomes e manter CPFs e e-mails'], correct: 1, skill: 'Dados pessoais e LGPD', explanation: 'Publicar dados pessoais expõe pessoas e pode violar a LGPD. O portfólio prova método, não exige dados reais identificáveis.' },
      { prompt: 'O que mostra o comando git status?', options: ['A velocidade da internet', 'Quais arquivos foram modificados, quais estão preparados para o commit (staged) e quais não são rastreados', 'O histórico completo de commits', 'Os seguidores do repositório'], correct: 1, skill: 'Fluxo do Git', explanation: 'git status é o painel do momento: confira antes do add e do commit para não versionar nada por engano.' },
    ],
    'car-resume': [
      { prompt: 'Como descrever o seu inglês no currículo?', options: ['"Fluente", mesmo sem conseguir conversar', 'Com um nível honesto e específico, por exemplo: "Inglês intermediário: leitura técnica fluente, conversação em desenvolvimento"', 'Não mencionar idiomas', '"Inglês: sim"'], correct: 1, skill: 'Idiomas', explanation: 'Muitas empresas testam o inglês na entrevista. Ser específico evita surpresas e ainda mostra o que você já domina.' },
      { prompt: 'Qual é o melhor resumo (objetivo) no topo do currículo para quem busca a primeira vaga em dados?', options: ['"Busco uma oportunidade para crescer"', '"Analista de Dados Júnior com projetos em SQL, Python e Power BI aplicados a varejo; 3 anos de experiência em vendas e foco em transformar dados em decisões comerciais"', '"Pessoa proativa, resiliente e comunicativa"', '"Aceito qualquer vaga"'], correct: 1, skill: 'Resumo profissional', explanation: 'O resumo diz o cargo-alvo, as ferramentas, o diferencial e o domínio de negócio em 2 ou 3 linhas.' },
      { prompt: 'Você fez 25 cursos online. Como colocá-los no currículo?', options: ['Listar os 25 com carga horária', 'Selecionar os poucos mais relevantes para a vaga (ou agrupá-los) e deixar o espaço para projetos', 'Não citar nenhum', 'Colocar os certificados em anexo'], correct: 1, skill: 'Cursos e certificações', explanation: 'Uma página é pouco espaço: cursos complementam, projetos provam. Priorize o que a vaga pede.' },
      { prompt: 'Esconder palavras-chave da vaga em texto branco no currículo para enganar o ATS:', options: ['Aumenta muito suas chances', 'É desonesto e arriscado: o recrutador costuma ver o texto extraído e isso pode eliminar você', 'É uma prática recomendada', 'Só funciona em PDF'], correct: 1, skill: 'ATS', explanation: 'O ATS mostra o texto extraído a quem avalia. Palavras-chave devem estar visíveis e ligadas a experiências reais.' },
      { prompt: 'A vaga pede "ETL" e você escreveu "rotinas de extração, transformação e carga de dados". O que é melhor?', options: ['Manter só por extenso', 'Usar o termo exato da vaga junto da explicação, por exemplo "processos de ETL (extração, transformação e carga) em Python"', 'Trocar por "mexi com dados"', 'Remover a experiência'], correct: 1, skill: 'Palavras-chave', explanation: 'O ATS e o recrutador buscam o termo da vaga. Sigla e nome por extenso cobrem as duas formas de busca.' },
    ],
    'car-linkedin': [
      { prompt: 'Alguém da área aceitou conversar com você por 20 minutos. Como se preparar?', options: ['Pedir uma vaga logo no início', 'Pesquisar a trajetória da pessoa e a empresa, levar 3 ou 4 perguntas específicas, respeitar o tempo e agradecer depois', 'Improvisar tudo', 'Enviar o currículo antes sem pedir'], correct: 1, skill: 'Conversas de networking', explanation: 'Preparação mostra respeito pelo tempo do outro e torna a conversa útil, o que abre portas para indicações futuras.' },
      { prompt: 'Comentar em posts de profissionais de dados ajuda quando:', options: ['O comentário é "Top!" em 50 posts por dia', 'O comentário acrescenta algo: uma pergunta, uma experiência ou um ponto de vista sobre o tema', 'O comentário pede vaga', 'Nunca ajuda'], correct: 1, skill: 'Visibilidade', explanation: 'Comentários com conteúdo fazem a pessoa e a rede dela conhecerem você, muitas vezes antes de um convite.' },
      { prompt: 'Foto e capa (banner) do perfil:', options: ['Qualquer foto serve, inclusive de festa', 'Foto com o rosto bem visível e aparência profissional; a capa pode reforçar o cargo-alvo ou as ferramentas', 'Melhor não ter foto', 'Uma foto de paisagem'], correct: 1, skill: 'Perfil', explanation: 'Perfis com foto transmitem mais confiança. A capa é um espaço extra para comunicar o que você faz.' },
      { prompt: 'Você está em transição de carreira (veio do atendimento). Como descrever a experiência anterior no LinkedIn?', options: ['Apagar a experiência para não confundir', 'Manter e destacar o que conversa com dados: indicadores que acompanhava, planilhas, relatórios, problemas que ajudou a resolver', 'Mudar o cargo antigo para "Analista de Dados"', 'Escrever só o nome da empresa'], correct: 1, skill: 'Transição de carreira', explanation: 'A experiência anterior traz conhecimento de negócio. Mostrar o lado analítico dela é honesto e conta a seu favor.' },
      { prompt: 'Você se candidatou pela candidatura simplificada a uma vaga que tem muito a ver com você. Qual passo extra aumenta suas chances?', options: ['Nenhum: basta esperar', 'Enviar uma mensagem curta ao recrutador ou a alguém do time, mostrando em uma ou duas frases por que você tem aderência', 'Candidatar-se dez vezes na mesma vaga', 'Comentar "tenho interesse" no post da vaga e mais nada'], correct: 1, skill: 'Candidatura ativa', explanation: 'Vagas abertas recebem centenas de candidaturas. Um contato educado e específico faz seu perfil ser olhado por uma pessoa.' },
    ],
    'car-technical': [
      { prompt: 'Depois de um JOIN entre pedidos e itens do pedido, a soma do valor do frete ficou muito maior que o real. Qual é a causa mais provável?', options: ['Erro do banco de dados', 'A relação é 1 para N: cada pedido aparece uma vez por item, e o frete do pedido é somado várias vezes', 'O JOIN sempre soma em dobro', 'Faltou ORDER BY'], correct: 1, skill: 'SQL: granularidade', explanation: 'Antes de agregar, confira a granularidade do resultado. Valores do nível do pedido devem ser somados antes do JOIN ou em uma subconsulta.' },
      { prompt: 'Qual é a diferença entre COUNT(*) e COUNT(coluna)?', options: ['Nenhuma', 'COUNT(*) conta todas as linhas; COUNT(coluna) conta só as linhas em que a coluna não é NULL', 'COUNT(coluna) é sempre maior', 'COUNT(*) ignora linhas duplicadas'], correct: 1, skill: 'SQL', explanation: 'Pergunta clássica: NULLs não entram em COUNT(coluna). Para contar valores únicos, use COUNT(DISTINCT coluna).' },
      { prompt: '"Como você trataria valores ausentes em uma base?" Qual é a melhor resposta?', options: ['Sempre apagar as linhas', 'Depende: entender por que faltam, medir quanto faltam, escolher (excluir, imputar ou tratar como categoria) conforme o impacto e documentar a decisão', 'Sempre preencher com zero', 'Ignorar, pois não fazem diferença'], correct: 1, skill: 'Qualidade de dados', explanation: 'Não existe regra única. O entrevistador quer ver que você investiga a causa e avalia o efeito da escolha nas conclusões.' },
      { prompt: 'O tempo de resposta do suporte tem percentil 90 de 48 horas. O que isso significa?', options: ['A média é 48 horas', '90% dos atendimentos foram respondidos em até 48 horas', '90 atendimentos levaram 48 horas', '10% dos atendimentos foram respondidos em até 48 horas'], correct: 1, skill: 'Estatística descritiva', explanation: 'Percentis mostram a distribuição. O P90 indica a experiência dos casos mais lentos, que a média costuma esconder.' },
      { prompt: 'Em um teste de SQL ao vivo, você terminou a consulta. O que fazer antes de dizer "pronto"?', options: ['Nada: se rodou, está certo', 'Validar o resultado: conferir totais e contagens, olhar alguns casos de borda (NULL, duplicados) e explicar o que a consulta faz', 'Apagar e reescrever do zero', 'Pedir ao entrevistador que confira'], correct: 1, skill: 'Validação', explanation: 'Consulta que roda não é consulta correta. Mostrar o hábito de validar é um dos sinais mais fortes em uma entrevista técnica.' },
    ],
    'car-behavioral': [
      { prompt: '"Por que você quer trabalhar na nossa empresa?" Qual resposta é a melhor?', options: ['"Porque vocês estão contratando."', 'Citar algo específico que você pesquisou (produto, desafio de dados, cultura) e ligar com sua experiência e o que quer aprender', '"Porque a empresa é grande."', '"Tanto faz a empresa, quero trabalhar com dados."'], correct: 1, skill: 'Motivação', explanation: 'Pesquisa prévia mostra interesse real e ajuda a construir a ponte entre você e a vaga.' },
      { prompt: 'Qual é a melhor forma de se preparar para várias perguntas comportamentais diferentes?', options: ['Decorar respostas palavra por palavra', 'Montar um banco com 5 ou 6 histórias STAR reais (conflito, erro, prazo, iniciativa, aprendizado) que podem ser adaptadas a várias perguntas', 'Improvisar na hora', 'Usar a mesma história para todas as perguntas'], correct: 1, skill: 'Preparação', explanation: 'Um banco de histórias cobre a maioria das perguntas e soa natural, ao contrário de respostas decoradas.' },
      { prompt: 'Você foi chamado para uma entrevista em inglês em uma empresa global. Como se preparar?', options: ['Traduzir as respostas na hora', 'Treinar em voz alta o pitch e as principais histórias STAR em inglês, revisar o vocabulário técnico dos seus projetos e aceitar pedir para repetir uma pergunta', 'Pedir para fazer em português', 'Decorar um texto longo'], correct: 1, skill: 'Entrevista em inglês', explanation: 'Clareza vale mais que sotaque perfeito. Ensaiar as histórias principais em inglês reduz o nervosismo.' },
      { prompt: 'Para uma entrevista por vídeo, qual preparação faz mais diferença?', options: ['Nenhuma: é mais informal', 'Testar câmera, áudio e internet antes, escolher um lugar silencioso e iluminado e ter o currículo e anotações à mão', 'Deixar a câmera desligada', 'Entrar 1 minuto atrasado para não parecer ansioso'], correct: 1, skill: 'Entrevista online', explanation: 'Problemas técnicos evitáveis roubam tempo e atenção. A preparação deixa você focado na conversa.' },
      { prompt: '"Por que você está saindo do seu emprego atual?" Qual abordagem é a melhor?', options: ['Contar tudo de ruim sobre o chefe', 'Focar no que você busca (crescimento, trabalhar com dados) sem falar mal da empresa atual', 'Dizer que foi demitido injustamente e reclamar', 'Mentir sobre o emprego atual'], correct: 1, skill: 'Motivo de saída', explanation: 'Falar mal do empregador atual preocupa o entrevistador. Mostre para onde você vai, não só do que está fugindo.' },
    ],
    'car-final': [
      { prompt: 'Uma vaga "júnior" pede 3 anos de experiência, e você atende bem ao resto dos requisitos. O que fazer?', options: ['Ignorar a vaga', 'Candidatar-se mesmo assim com o currículo ajustado e projetos fortes: requisitos de tempo costumam ser flexíveis', 'Mentir sobre o tempo de experiência', 'Reclamar com a empresa'], correct: 1, skill: 'Leitura de vagas', explanation: 'Descrições de vaga são ideais, não regras rígidas. Projetos e aderência ao resto compensam parte do tempo pedido.' },
      { prompt: 'Uma empresa pede, como teste técnico, um projeto que parece exigir mais de 40 horas e se parece com trabalho real do negócio dela. O que considerar?', options: ['Fazer sem questionar', 'Perguntar o tempo esperado e o escopo mínimo, e avaliar se o esforço é razoável; pedido de trabalho real e extenso sem remuneração é um sinal de alerta', 'Recusar todo e qualquer teste técnico', 'Entregar sem documentação para economizar tempo'], correct: 1, skill: 'Avaliar processos', explanation: 'Testes devem ser proporcionais. Perguntar o escopo é profissional e ajuda você a investir bem o seu tempo.' },
      { prompt: 'Uma "vaga" de Analista de Dados pede que você pague um curso ou uma taxa para seguir no processo. O que isso indica?', options: ['É normal em vagas júnior', 'Muito provavelmente é golpe: empresas sérias não cobram para contratar', 'É uma forma de testar seu interesse', 'Indica que a vaga é muito disputada'], correct: 1, skill: 'Segurança na busca', explanation: 'Cobrança de taxa, pedido de dados bancários cedo demais ou contato só por mensagem com promessa fácil são sinais típicos de golpe.' },
      { prompt: 'Você aceitou uma oferta. O que fazer com os outros processos em andamento?', options: ['Sumir sem avisar', 'Avisar educadamente as outras empresas que aceitou uma proposta e agradecer, mantendo a porta aberta', 'Continuar nos processos para ter opções', 'Pedir para as outras empresas cobrirem a oferta sem intenção de aceitar'], correct: 1, skill: 'Profissionalismo', explanation: 'O mercado de dados é pequeno. Encerrar processos com educação preserva relações e futuras oportunidades.' },
      { prompt: 'Na CLT, o contrato de experiência pode durar, no máximo:', options: ['30 dias', '90 dias', '180 dias', '1 ano'], correct: 1, skill: 'Regras da CLT', explanation: 'O contrato de experiência tem limite de 90 dias (pode ser prorrogado uma vez dentro desse limite). É o período em que empresa e pessoa avaliam a relação.' },
    ],
  },
}
