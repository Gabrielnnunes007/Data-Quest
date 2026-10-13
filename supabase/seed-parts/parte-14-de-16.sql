-- DATA QUEST seed, parte 14 de 16. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into public.exam_questions (id, stage_id, position, prompt, options, skill_tag, archived_at) values
  ($q$en-grammar-q1$q$, $q$en-grammar$q$, 1, $q$Qual frase está correta?$q$, $q$["\"We have launched the dashboard yesterday.\"","\"We launched the dashboard yesterday.\"","\"We have launch the dashboard yesterday.\"","\"We did launched the dashboard yesterday.\""]$q$::jsonb, $q$Past simple x present perfect$q$, null),
  ($q$en-grammar-q2$q$, $q$en-grammar$q$, 2, $q$"I have worked here ___ three years." / "I have worked here ___ 2023."$q$, $q$["since / for","for / for","during / since","for / since"]$q$::jsonb, $q$Since x for$q$, null),
  ($q$en-grammar-q3$q$, $q$en-grammar$q$, 3, $q$Qual frase expressa uma hipótese irreal no presente?$q$, $q$["\"If we had more data, we would build a better model.\"","\"If we have more data, we would build a better model.\"","\"If we had more data, we will build a better model.\"","\"If we would have more data, we build a better model.\""]$q$::jsonb, $q$Condicionais$q$, null),
  ($q$en-grammar-q4$q$, $q$en-grammar$q$, 4, $q$Complete: "This change will ______ the monthly KPIs, so let the finance team know."$q$, $q$["effect","affection","affect","effecting"]$q$::jsonb, $q$Affect x effect$q$, null),
  ($q$en-grammar-q5$q$, $q$en-grammar$q$, 5, $q$Qual frase de documentação está na voz passiva correta?$q$, $q$["\"The data is validate before loading.\"","\"The data validated before loading.\"","\"The data are validating before loading.\"","\"The data is validated before loading.\""]$q$::jsonb, $q$Voz passiva$q$, null),
  ($q$en-grammar-q6$q$, $q$en-grammar$q$, 6, $q$Qual frase usa "fewer" e "less" corretamente?$q$, $q$["\"This version has less errors and uses fewer memory.\"","\"This version has fewer errors and uses less memory.\"","\"This version has less errors and uses less memory.\"","\"This version has fewer errors and uses fewer memory.\""]$q$::jsonb, $q$Fewer x less$q$, null),
  ($q$en-grammar-q7$q$, $q$en-grammar$q$, 7, $q$Complete: "How ______ rows does the table have?"$q$, $q$["many","more","lot","much"]$q$::jsonb, $q$Much x many$q$, null),
  ($q$en-grammar-q8$q$, $q$en-grammar$q$, 8, $q$No code review, alguém escreve: "You should have checked the filters before publishing." O que a frase expressa?$q$, $q$["Um elogio pelo cuidado com os filtros","Uma pergunta sobre os filtros","Uma instrução para o futuro","Uma crítica: era melhor ter checado os filtros, mas isso não foi feito"]$q$::jsonb, $q$Modais no passado$q$, null),
  ($q$en-grammar-q9$q$, $q$en-grammar$q$, 9, $q$Qual pergunta direta está correta?$q$, $q$["\"Where stored is the file?\"","\"Where the file is stored?\"","\"Where is stored the file?\"","\"Where is the file stored?\""]$q$::jsonb, $q$Formação de perguntas$q$, null),
  ($q$en-grammar-q10$q$, $q$en-grammar$q$, 10, $q$Complete: "The table lost ___ index after the migration, and ___ now much slower."$q$, $q$["its / it's","its / its","it's / it's","it's / its"]$q$::jsonb, $q$Its x it's$q$, null),
  ($q$en-interview-q1$q$, $q$en-interview$q$, 1, $q$No fim da entrevista: "Do you have any questions for us?". Qual é a melhor resposta?$q$, $q$["\"No, I think you covered everything.\"","\"What does success look like for this role in the first six months?\"","\"How many vacation days do I get?\" (como única pergunta)","\"Did I get the job?\""]$q$::jsonb, $q$Perguntas ao entrevistador$q$, null),
  ($q$en-interview-q2$q$, $q$en-interview$q$, 2, $q$Em respostas STAR, por que é importante dizer "I" em vez de só "we"?$q$, $q$["Porque \"we\" é gramaticalmente errado","Porque o entrevistador precisa saber qual foi a SUA contribuição","Porque trabalho em equipe é malvisto","Porque \"I\" soa mais formal"]$q$::jsonb, $q$Método STAR$q$, null),
  ($q$en-interview-q3$q$, $q$en-interview$q$, 3, $q$"What are your salary expectations?" Qual resposta é mais profissional?$q$, $q$["\"Based on my research for mid-level data analyst roles and my experience, I'm looking for something in the range of X to Y, but I'm open to discussing the full package.\"","\"As much as possible.\"","\"Whatever you want to pay.\"","\"I don't talk about money.\""]$q$::jsonb, $q$Negociação$q$, null),
  ($q$en-interview-q4$q$, $q$en-interview$q$, 4, $q$Qual frase mostra melhor uma qualidade com evidência?$q$, $q$["\"I'm a fast learner.\"","\"I'm very passionate about data.\"","\"I'm a hard worker and a team player.\"","\"I learned Power BI in three weeks to deliver a dashboard my team needed, and it's still used by 30 people.\""]$q$::jsonb, $q$Evidências$q$, null),
  ($q$en-interview-q5$q$, $q$en-interview$q$, 5, $q$Você não entendeu a pergunta do entrevistador por causa do sotaque. O que fazer?$q$, $q$["Responder qualquer coisa para não parecer perdido","Ficar em silêncio até ele repetir","\"Sorry, could you rephrase the question?\" ou \"Just to make sure I understood, are you asking about...?\"","Pedir para trocar a entrevista para português"]$q$::jsonb, $q$Clarificação$q$, null),
  ($q$en-interview-q6$q$, $q$en-interview$q$, 6, $q$"What's your greatest weakness?" Qual resposta é mais eficaz?$q$, $q$["\"I used to struggle with presenting to large groups, so I started volunteering to present our team's monthly results. It's still a growth area, but I'm much more confident now.\"","\"I'm always late for meetings.\"","\"I'm a perfectionist and I work too hard.\"","\"I don't have weaknesses.\""]$q$::jsonb, $q$Perguntas comportamentais$q$, null),
  ($q$en-interview-q7$q$, $q$en-interview$q$, 7, $q$"Why are you leaving your current job?" Qual resposta é mais profissional?$q$, $q$["\"I got bored.\"","\"My boss is terrible and the company is a mess.\"","\"I've learned a lot there, but I'm looking for a role where I can work more deeply with data and grow into analytics engineering.\"","\"I just want more money.\""]$q$::jsonb, $q$Perguntas de motivação$q$, null),
  ($q$en-interview-q8$q$, $q$en-interview$q$, 8, $q$O entrevistador diz: "Walk me through a project you're proud of." O que ele espera?$q$, $q$["Que você descreva o projeto passo a passo: contexto, o que você fez, as decisões e o resultado","Que você mostre o código-fonte inteiro","Que você fale só do resultado em uma frase","Que você faça um tour pelo escritório"]$q$::jsonb, $q$Perguntas de projeto$q$, null),
  ($q$en-interview-q9$q$, $q$en-interview$q$, 9, $q$Uma recrutadora pergunta: "What's your notice period?". O que ela quer saber?$q$, $q$["Quanto tempo de aviso prévio você precisa cumprir antes de começar","Em que horário você prefere trabalhar","Quanto tempo você levou para se formar","Quanto tempo de férias você quer"]$q$::jsonb, $q$Vocabulário de contratação$q$, null),
  ($q$en-interview-q10$q$, $q$en-interview$q$, 10, $q$Depois da entrevista, qual e-mail de agradecimento é o melhor?$q$, $q$["Não mandar nada para não incomodar","\"Thanks. When will I hear back?\"","\"Hi Sam, thank you for your time today. I enjoyed learning about how your team is rebuilding the pricing dashboards, and it made me even more excited about the role. Please let me know if you need anything else from me. Best regards,\"","\"Hi Sam, I think I did great. Hire me!\""]$q$::jsonb, $q$E-mail pós-entrevista$q$, null),
  ($q$en-final-q1$q$, $q$en-final$q$, 1, $q$Um stakeholder pergunta em inglês por que dois relatórios mostram números diferentes. Qual é o melhor primeiro passo?$q$, $q$["Dizer que o outro relatório está errado","Esperar que ele esqueça","Pedir que ele escolha o número de que mais gosta","\"Thanks for flagging this. Let me check the definitions and filters behind each report and get back to you today.\""]$q$::jsonb, $q$Comunicação com stakeholders$q$, null),
  ($q$en-final-q2$q$, $q$en-final$q$, 2, $q$Num README: "This script must not be run in production." O que isso significa?$q$, $q$["O script não deve ser executado em produção","O script pode ser executado em produção, se quiser","O script precisa ser executado em produção","O script não foi testado em produção ainda"]$q$::jsonb, $q$Leitura técnica$q$, null),
  ($q$en-final-q3$q$, $q$en-final$q$, 3, $q$Qual frase descreve corretamente um dado?$q$, $q$["\"Sales has increased of 15% on last month.\"","\"Sales increased by 15% compared to last month.\"","\"Sales increased in 15% than last month.\"","\"Sales was increase 15% from last month.\""]$q$::jsonb, $q$Descrever resultados$q$, null),
  ($q$en-final-q4$q$, $q$en-final$q$, 4, $q$Num e-mail ao cliente, qual frase pede confirmação de forma educada?$q$, $q$["\"Confirm this now.\"","\"You need to answer me.\"","\"Could you confirm whether the June 30 date still works for you?\"","\"Why didn't you answer?\""]$q$::jsonb, $q$E-mails$q$, null),
  ($q$en-final-q5$q$, $q$en-final$q$, 5, $q$Numa entrevista, perguntam algo técnico que você não sabe. O que funciona melhor?$q$, $q$["Inventar uma resposta confiante","\"I haven't worked with that directly, but here's how I would approach it...\" e explicar seu raciocínio","Mudar de assunto","Dizer só \"I don't know\" e ficar em silêncio"]$q$::jsonb, $q$Entrevista$q$, null),
  ($q$en-final-q6$q$, $q$en-final$q$, 6, $q$Na apresentação final, o cliente pergunta: "Could you walk us through your methodology?". Qual é o próximo passo?$q$, $q$["Mostrar de novo o slide de conclusão","Dizer que a metodologia é confidencial","Pedir que leiam as consultas SQL sozinhos","Explicar passo a passo como a análise foi feita: dados usados, filtros, definições e limitações"]$q$::jsonb, $q$Apresentação de resultados$q$, null),
  ($q$en-final-q7$q$, $q$en-final$q$, 7, $q$O cliente vai acrescentando "só mais uma análise" a cada semana, sem mudar prazo nem orçamento. Como isso se chama em inglês?$q$, $q$["Sign-off","Kickoff","Scope creep","Deadline"]$q$::jsonb, $q$Gestão de escopo$q$, null),
  ($q$en-final-q8$q$, $q$en-final$q$, 8, $q$Karen escreve: "We need sign-off from Legal before sharing the deck externally." O que isso significa?$q$, $q$["O deck deve ser enviado só para o jurídico","O jurídico precisa assinar o deck como autor","É preciso a aprovação formal do jurídico antes de compartilhar o deck fora da empresa","O jurídico vai desligar o acesso ao deck"]$q$::jsonb, $q$Vocabulário de projeto$q$, null),
  ($q$en-final-q9$q$, $q$en-final$q$, 9, $q$Você termina o e-mail para o cliente com "I'll keep you posted." O que você está prometendo?$q$, $q$["Enviar o relatório pelo correio","Manter o cliente informado sobre o andamento","Publicar o resultado nas redes sociais","Encerrar o projeto"]$q$::jsonb, $q$Expressões de trabalho$q$, null),
  ($q$en-final-q10$q$, $q$en-final$q$, 10, $q$Qual frase está correta para falar de um plano que depende da aprovação do cliente?$q$, $q$["\"If the client will approve the scope, we start on Monday.\"","\"If the client approves the scope, we will start on Monday.\"","\"If the client approved the scope, we will start on Monday.\"","\"If the client approve the scope, we would started on Monday.\""]$q$::jsonb, $q$Condicionais$q$, null),
  ($q$car-github-q1$q$, $q$car-github$q$, 1, $q$Você encontrou uma senha no histórico de commits de um repositório público. Apagar o arquivo em um novo commit resolve?$q$, $q$["Sim, se o repositório for renomeado","Só se o commit for de ontem","Sim, o arquivo some","Não: a senha continua no histórico. Troque a senha imediatamente e, se necessário, reescreva o histórico"]$q$::jsonb, $q$Segurança no Git$q$, null),
  ($q$car-github-q2$q$, $q$car-github$q$, 2, $q$Para que serve o arquivo .gitignore?$q$, $q$["Para impedir que arquivos como .env, dados grandes e saídas temporárias entrem no repositório","Para esconder o repositório","Para ignorar erros do Python","Para listar colaboradores"]$q$::jsonb, $q$.gitignore$q$, null),
  ($q$car-github-q3$q$, $q$car-github$q$, 3, $q$Quantos quadradinhos verdes de contribuição um recrutador espera ver?$q$, $q$["Todos os dias do ano","Não existe número mágico: projetos bons e bem documentados pesam mais que constância artificial","Pelo menos 1.000 por ano","Nenhum"]$q$::jsonb, $q$Gráfico de contribuições$q$, null),
  ($q$car-github-q4$q$, $q$car-github$q$, 4, $q$Qual é a diferença entre git commit e git push?$q$, $q$["commit apaga arquivos","São a mesma coisa","commit grava a mudança no repositório local; push envia os commits para o repositório remoto (GitHub)","push grava localmente e commit envia"]$q$::jsonb, $q$Fluxo do Git$q$, null),
  ($q$car-github-q5$q$, $q$car-github$q$, 5, $q$Um projeto de vitrine deve ter no README, no mínimo:$q$, $q$["O código inteiro colado","A lista de cursos feitos","Só o título","O problema de negócio, os dados usados, como reproduzir, os principais resultados e as ferramentas"]$q$::jsonb, $q$README de projeto$q$, null),
  ($q$car-github-q6$q$, $q$car-github$q$, 6, $q$Qual é a diferença entre fazer um fork e um clone de um repositório?$q$, $q$["Fork apaga o repositório original","São a mesma coisa","Fork cria uma cópia do repositório na sua conta do GitHub; clone baixa um repositório para o seu computador","Clone cria a cópia no GitHub e fork baixa para o computador"]$q$::jsonb, $q$Fork e clone$q$, null),
  ($q$car-github-q7$q$, $q$car-github$q$, 7, $q$Um recrutador consegue ver o código dos seus repositórios privados?$q$, $q$["Sim, sempre","Não: projetos de vitrine precisam ser públicos para serem avaliados","Sim, se ele tiver conta paga","Só se ele seguir você"]$q$::jsonb, $q$Visibilidade$q$, null),
  ($q$car-github-q8$q$, $q$car-github$q$, 8, $q$Para que serve o arquivo requirements.txt em um projeto Python?$q$, $q$["Para listar as bibliotecas (e versões) necessárias para reproduzir o projeto","Para guardar senhas","Para descrever o problema de negócio","Para listar os requisitos da vaga"]$q$::jsonb, $q$Reprodutibilidade$q$, null),
  ($q$car-github-q9$q$, $q$car-github$q$, 9, $q$Seu projeto usa uma base com nome, e-mail e CPF de clientes reais. Como publicá-lo no GitHub?$q$, $q$["Subir e colocar o repositório no fim da lista","Trocar só os nomes e manter CPFs e e-mails","Subir a base completa: dados reais impressionam","Não publicar dados pessoais: usar dados públicos, anonimizados ou sintéticos e descrever a estrutura no README"]$q$::jsonb, $q$Dados pessoais e LGPD$q$, null),
  ($q$car-github-q10$q$, $q$car-github$q$, 10, $q$O que mostra o comando git status?$q$, $q$["O histórico completo de commits","Os seguidores do repositório","A velocidade da internet","Quais arquivos foram modificados, quais estão preparados para o commit (staged) e quais não são rastreados"]$q$::jsonb, $q$Fluxo do Git$q$, null),
  ($q$car-resume-q1$q$, $q$car-resume$q$, 1, $q$O que é um ATS?$q$, $q$["Um tipo de entrevista","Uma certificação","Um teste de inglês","Um sistema que recebe e filtra candidaturas, extraindo o texto do currículo e buscando palavras-chave"]$q$::jsonb, $q$ATS$q$, null),
  ($q$car-resume-q2$q$, $q$car-resume$q$, 2, $q$Você tem um projeto de Python com pandas e estuda há 3 meses. Como descrever?$q$, $q$["\"Python (pandas): análise de churn com 50 mil linhas, link no GitHub\"","Não mencionar","\"Especialista em IA\"","\"Python avançado\""]$q$::jsonb, $q$Honestidade$q$, null),
  ($q$car-resume-q3$q$, $q$car-resume$q$, 3, $q$Foto, idade, estado civil e CPF no currículo:$q$, $q$["São obrigatórios","Não são necessários e podem expor dados pessoais; deixe de fora","Ajudam o ATS","Devem ficar no topo"]$q$::jsonb, $q$Dados pessoais$q$, null),
  ($q$car-resume-q4$q$, $q$car-resume$q$, 4, $q$Qual é o melhor uso da seção de Projetos para quem não tem experiência em dados?$q$, $q$["Colocar só o link do GitHub","Listar nomes de cursos","Descrever 2 ou 3 projetos como se fossem experiências: problema, ferramentas, resultado e link","Deixar vazia"]$q$::jsonb, $q$Projetos$q$, null),
  ($q$car-resume-q5$q$, $q$car-resume$q$, 5, $q$Ajustar o currículo para cada vaga significa:$q$, $q$["Mudar só a cor","Mandar o mesmo arquivo para todas","Inventar experiências","Reordenar e reescrever com as palavras da vaga, destacando o que é mais relevante para ela"]$q$::jsonb, $q$Personalização$q$, null),
  ($q$car-resume-q6$q$, $q$car-resume$q$, 6, $q$Como descrever o seu inglês no currículo?$q$, $q$["Com um nível honesto e específico, por exemplo: \"Inglês intermediário: leitura técnica fluente, conversação em desenvolvimento\"","Não mencionar idiomas","\"Inglês: sim\"","\"Fluente\", mesmo sem conseguir conversar"]$q$::jsonb, $q$Idiomas$q$, null),
  ($q$car-resume-q7$q$, $q$car-resume$q$, 7, $q$Qual é o melhor resumo (objetivo) no topo do currículo para quem busca a primeira vaga em dados?$q$, $q$["\"Pessoa proativa, resiliente e comunicativa\"","\"Aceito qualquer vaga\"","\"Busco uma oportunidade para crescer\"","\"Analista de Dados Júnior com projetos em SQL, Python e Power BI aplicados a varejo; 3 anos de experiência em vendas e foco em transformar dados em decisões comerciais\""]$q$::jsonb, $q$Resumo profissional$q$, null),
  ($q$car-resume-q8$q$, $q$car-resume$q$, 8, $q$Você fez 25 cursos online. Como colocá-los no currículo?$q$, $q$["Colocar os certificados em anexo","Listar os 25 com carga horária","Selecionar os poucos mais relevantes para a vaga (ou agrupá-los) e deixar o espaço para projetos","Não citar nenhum"]$q$::jsonb, $q$Cursos e certificações$q$, null),
  ($q$car-resume-q9$q$, $q$car-resume$q$, 9, $q$Esconder palavras-chave da vaga em texto branco no currículo para enganar o ATS:$q$, $q$["Aumenta muito suas chances","É desonesto e arriscado: o recrutador costuma ver o texto extraído e isso pode eliminar você","É uma prática recomendada","Só funciona em PDF"]$q$::jsonb, $q$ATS$q$, null),
  ($q$car-resume-q10$q$, $q$car-resume$q$, 10, $q$A vaga pede "ETL" e você escreveu "rotinas de extração, transformação e carga de dados". O que é melhor?$q$, $q$["Manter só por extenso","Usar o termo exato da vaga junto da explicação, por exemplo \"processos de ETL (extração, transformação e carga) em Python\"","Trocar por \"mexi com dados\"","Remover a experiência"]$q$::jsonb, $q$Palavras-chave$q$, null),
  ($q$car-linkedin-q1$q$, $q$car-linkedin$q$, 1, $q$Por que a maioria das vagas não chega aos sites de emprego ou é preenchida antes?$q$, $q$["Porque indicações e redes de contato preenchem muitas vagas antes ou junto da divulgação","Porque recrutadores não gostam de sites","Isso não acontece","Porque é proibido divulgar"]$q$::jsonb, $q$Networking$q$, null),
  ($q$car-linkedin-q2$q$, $q$car-linkedin$q$, 2, $q$Uma recrutadora respondeu sua mensagem dizendo que não há vagas agora. A melhor resposta é:$q$, $q$["Não responder","Agradecer, perguntar se pode acompanhar as próximas oportunidades e manter contato com conteúdo relevante","Insistir todo dia","Pedir indicação para outra empresa imediatamente"]$q$::jsonb, $q$Relacionamento$q$, null),
  ($q$car-linkedin-q3$q$, $q$car-linkedin$q$, 3, $q$O recurso "Open to Work" deve ser usado:$q$, $q$["Só por quem tem 10 anos de experiência","Nunca","Com cargos e localidades específicos; a moldura pública é opcional e pode ser trocada pela visibilidade só para recrutadores","Com \"qualquer vaga\""]$q$::jsonb, $q$Open to Work$q$, null),
  ($q$car-linkedin-q4$q$, $q$car-linkedin$q$, 4, $q$Recomendações no LinkedIn são mais fortes quando:$q$, $q$["São longas e genéricas","São trocadas com desconhecidos","Vêm de familiares","Vêm de quem acompanhou seu trabalho (gestor, colega, professor de projeto) e citam algo concreto que você fez"]$q$::jsonb, $q$Recomendações$q$, null),
  ($q$car-linkedin-q5$q$, $q$car-linkedin$q$, 5, $q$Com que frequência faz sentido publicar quando você está começando?$q$, $q$["Com constância sustentável (ex.: 1 vez por semana) e conteúdo do que você está construindo ou aprendendo","Uma vez por ano","Só quando conseguir o emprego","Dez vezes por dia"]$q$::jsonb, $q$Constância$q$, null),
  ($q$car-linkedin-q6$q$, $q$car-linkedin$q$, 6, $q$Alguém da área aceitou conversar com você por 20 minutos. Como se preparar?$q$, $q$["Pedir uma vaga logo no início","Pesquisar a trajetória da pessoa e a empresa, levar 3 ou 4 perguntas específicas, respeitar o tempo e agradecer depois","Improvisar tudo","Enviar o currículo antes sem pedir"]$q$::jsonb, $q$Conversas de networking$q$, null),
  ($q$car-linkedin-q7$q$, $q$car-linkedin$q$, 7, $q$Comentar em posts de profissionais de dados ajuda quando:$q$, $q$["O comentário acrescenta algo: uma pergunta, uma experiência ou um ponto de vista sobre o tema","O comentário pede vaga","Nunca ajuda","O comentário é \"Top!\" em 50 posts por dia"]$q$::jsonb, $q$Visibilidade$q$, null),
  ($q$car-linkedin-q8$q$, $q$car-linkedin$q$, 8, $q$Foto e capa (banner) do perfil:$q$, $q$["Melhor não ter foto","Uma foto de paisagem","Qualquer foto serve, inclusive de festa","Foto com o rosto bem visível e aparência profissional; a capa pode reforçar o cargo-alvo ou as ferramentas"]$q$::jsonb, $q$Perfil$q$, null),
  ($q$car-linkedin-q9$q$, $q$car-linkedin$q$, 9, $q$Você está em transição de carreira (veio do atendimento). Como descrever a experiência anterior no LinkedIn?$q$, $q$["Escrever só o nome da empresa","Apagar a experiência para não confundir","Manter e destacar o que conversa com dados: indicadores que acompanhava, planilhas, relatórios, problemas que ajudou a resolver","Mudar o cargo antigo para \"Analista de Dados\""]$q$::jsonb, $q$Transição de carreira$q$, null),
  ($q$car-linkedin-q10$q$, $q$car-linkedin$q$, 10, $q$Você se candidatou pela candidatura simplificada a uma vaga que tem muito a ver com você. Qual passo extra aumenta suas chances?$q$, $q$["Enviar uma mensagem curta ao recrutador ou a alguém do time, mostrando em uma ou duas frases por que você tem aderência","Candidatar-se dez vezes na mesma vaga","Comentar \"tenho interesse\" no post da vaga e mais nada","Nenhum: basta esperar"]$q$::jsonb, $q$Candidatura ativa$q$, null),
  ($q$car-technical-q1$q$, $q$car-technical$q$, 1, $q$Você não sabe a resposta de uma pergunta técnica. Qual é a melhor atitude?$q$, $q$["Mudar de assunto","Inventar com confiança","Dizer o que sabe, explicar como chegaria à resposta e o que pesquisaria","Ficar em silêncio"]$q$::jsonb, $q$Pensar em voz alta$q$, null),
  ($q$car-technical-q2$q$, $q$car-technical$q$, 2, $q$Diferença entre WHERE e HAVING:$q$, $q$["HAVING é mais rápido","WHERE só funciona com números","Nenhuma","WHERE filtra linhas antes da agregação; HAVING filtra grupos depois da agregação"]$q$::jsonb, $q$SQL$q$, null),
  ($q$car-technical-q3$q$, $q$car-technical$q$, 3, $q$Em um teste A/B, por que olhar a significância estatística?$q$, $q$["Para avaliar se a diferença observada pode ser explicada pelo acaso","Porque é obrigatório por lei","Para escolher a cor do botão","Para deixar o relatório mais longo"]$q$::jsonb, $q$Testes A/B$q$, null),
  ($q$car-technical-q4$q$, $q$car-technical$q$, 4, $q$Qual métrica é mais robusta a valores extremos?$q$, $q$["Média","Mediana","Soma","Máximo"]$q$::jsonb, $q$Estatística descritiva$q$, null),
  ($q$car-technical-q5$q$, $q$car-technical$q$, 5, $q$Ao receber um case, qual é a primeira coisa a fazer?$q$, $q$["Desenhar um gráfico","Começar a calcular","Fazer perguntas de esclarecimento: objetivo, período, métrica e definição de sucesso","Pedir o gabarito"]$q$::jsonb, $q$Cases$q$, null),
  ($q$car-technical-q6$q$, $q$car-technical$q$, 6, $q$Depois de um JOIN entre pedidos e itens do pedido, a soma do valor do frete ficou muito maior que o real. Qual é a causa mais provável?$q$, $q$["A relação é 1 para N: cada pedido aparece uma vez por item, e o frete do pedido é somado várias vezes","O JOIN sempre soma em dobro","Faltou ORDER BY","Erro do banco de dados"]$q$::jsonb, $q$SQL: granularidade$q$, null),
  ($q$car-technical-q7$q$, $q$car-technical$q$, 7, $q$Qual é a diferença entre COUNT(*) e COUNT(coluna)?$q$, $q$["COUNT(coluna) é sempre maior","COUNT(*) ignora linhas duplicadas","Nenhuma","COUNT(*) conta todas as linhas; COUNT(coluna) conta só as linhas em que a coluna não é NULL"]$q$::jsonb, $q$SQL$q$, null),
  ($q$car-technical-q8$q$, $q$car-technical$q$, 8, $q$"Como você trataria valores ausentes em uma base?" Qual é a melhor resposta?$q$, $q$["Ignorar, pois não fazem diferença","Sempre apagar as linhas","Depende: entender por que faltam, medir quanto faltam, escolher (excluir, imputar ou tratar como categoria) conforme o impacto e documentar a decisão","Sempre preencher com zero"]$q$::jsonb, $q$Qualidade de dados$q$, null),
  ($q$car-technical-q9$q$, $q$car-technical$q$, 9, $q$O tempo de resposta do suporte tem percentil 90 de 48 horas. O que isso significa?$q$, $q$["A média é 48 horas","90% dos atendimentos foram respondidos em até 48 horas","90 atendimentos levaram 48 horas","10% dos atendimentos foram respondidos em até 48 horas"]$q$::jsonb, $q$Estatística descritiva$q$, null),
  ($q$car-technical-q10$q$, $q$car-technical$q$, 10, $q$Em um teste de SQL ao vivo, você terminou a consulta. O que fazer antes de dizer "pronto"?$q$, $q$["Nada: se rodou, está certo","Validar o resultado: conferir totais e contagens, olhar alguns casos de borda (NULL, duplicados) e explicar o que a consulta faz","Apagar e reescrever do zero","Pedir ao entrevistador que confira"]$q$::jsonb, $q$Validação$q$, null),
  ($q$car-behavioral-q1$q$, $q$car-behavioral$q$, 1, $q$"Qual é o seu maior defeito?" Qual abordagem é a melhor?$q$, $q$["\"Não tenho defeitos\"","Um defeito grave para parecer sincero","\"Sou perfeccionista\" sem exemplo","Um ponto real e não eliminatório, com o que você já está fazendo para melhorar"]$q$::jsonb, $q$Pergunta de ponto fraco$q$, null),
  ($q$car-behavioral-q2$q$, $q$car-behavioral$q$, 2, $q$Qual é a duração ideal de "Fale sobre você"?$q$, $q$["Entre 1 e 2 minutos: presente, passado relevante e por que esta vaga","15 minutos","O tempo que for necessário para contar a vida toda","10 segundos"]$q$::jsonb, $q$Pitch pessoal$q$, null),
  ($q$car-behavioral-q3$q$, $q$car-behavioral$q$, 3, $q$Você discordou de um colega sobre a análise. Qual história conta melhor sua maturidade?$q$, $q$["Você impôs sua opinião","Vocês compararam os dados, testaram as duas hipóteses e decidiram pelo que os dados mostraram","Você deixou para lá","Você reclamou com o chefe"]$q$::jsonb, $q$Conflito$q$, null),
  ($q$car-behavioral-q4$q$, $q$car-behavioral$q$, 4, $q$Depois da entrevista, o follow-up ideal é:$q$, $q$["Mandar o currículo de novo","Nenhum","Um e-mail curto no mesmo dia agradecendo e retomando um ponto da conversa","Ligar no dia seguinte"]$q$::jsonb, $q$Follow-up$q$, null),
  ($q$car-behavioral-q5$q$, $q$car-behavioral$q$, 5, $q$Perguntas sobre "trabalho em equipe" avaliam principalmente:$q$, $q$["Se você gosta de futebol","Sua formação acadêmica","Quantos amigos você tem","Como você comunica, colabora, lida com conflitos e assume responsabilidades"]$q$::jsonb, $q$Trabalho em equipe$q$, null),
  ($q$car-behavioral-q6$q$, $q$car-behavioral$q$, 6, $q$"Por que você quer trabalhar na nossa empresa?" Qual resposta é a melhor?$q$, $q$["Citar algo específico que você pesquisou (produto, desafio de dados, cultura) e ligar com sua experiência e o que quer aprender","\"Porque a empresa é grande.\"","\"Tanto faz a empresa, quero trabalhar com dados.\"","\"Porque vocês estão contratando.\""]$q$::jsonb, $q$Motivação$q$, null),
  ($q$car-behavioral-q7$q$, $q$car-behavioral$q$, 7, $q$Qual é a melhor forma de se preparar para várias perguntas comportamentais diferentes?$q$, $q$["Improvisar na hora","Usar a mesma história para todas as perguntas","Decorar respostas palavra por palavra","Montar um banco com 5 ou 6 histórias STAR reais (conflito, erro, prazo, iniciativa, aprendizado) que podem ser adaptadas a várias perguntas"]$q$::jsonb, $q$Preparação$q$, null),
  ($q$car-behavioral-q8$q$, $q$car-behavioral$q$, 8, $q$Você foi chamado para uma entrevista em inglês em uma empresa global. Como se preparar?$q$, $q$["Decorar um texto longo","Traduzir as respostas na hora","Treinar em voz alta o pitch e as principais histórias STAR em inglês, revisar o vocabulário técnico dos seus projetos e aceitar pedir para repetir uma pergunta","Pedir para fazer em português"]$q$::jsonb, $q$Entrevista em inglês$q$, null),
  ($q$car-behavioral-q9$q$, $q$car-behavioral$q$, 9, $q$Para uma entrevista por vídeo, qual preparação faz mais diferença?$q$, $q$["Nenhuma: é mais informal","Testar câmera, áudio e internet antes, escolher um lugar silencioso e iluminado e ter o currículo e anotações à mão","Deixar a câmera desligada","Entrar 1 minuto atrasado para não parecer ansioso"]$q$::jsonb, $q$Entrevista online$q$, null),
  ($q$car-behavioral-q10$q$, $q$car-behavioral$q$, 10, $q$"Por que você está saindo do seu emprego atual?" Qual abordagem é a melhor?$q$, $q$["Contar tudo de ruim sobre o chefe","Focar no que você busca (crescimento, trabalhar com dados) sem falar mal da empresa atual","Dizer que foi demitido injustamente e reclamar","Mentir sobre o emprego atual"]$q$::jsonb, $q$Motivo de saída$q$, null),
  ($q$car-final-q1$q$, $q$car-final$q$, 1, $q$Quantas vagas faz sentido aplicar por semana?$q$, $q$["O máximo possível, sem ler a descrição","Um número sustentável de vagas aderentes, com currículo ajustado, acompanhando a taxa de resposta","Uma por mês","Só vagas sênior"]$q$::jsonb, $q$Estratégia de busca$q$, null),
  ($q$car-final-q2$q$, $q$car-final$q$, 2, $q$Usar IA ou ajuda de terceiros para fazer o teste técnico por você:$q$, $q$["Melhora suas chances a longo prazo","É aceitável se ninguém descobrir","É desonesto e costuma ser descoberto na entrevista seguinte, quando pedem para explicar o código","É obrigatório"]$q$::jsonb, $q$Integridade$q$, null),
  ($q$car-final-q3$q$, $q$car-final$q$, 3, $q$Você recebeu uma oferta e ainda espera resposta de outra empresa de que gosta mais. O que fazer?$q$, $q$["Ignorar a oferta","Mentir sobre o salário oferecido","Aceitar e depois desistir","Pedir um prazo razoável para a primeira e avisar a segunda que tem uma proposta, perguntando sobre o cronograma"]$q$::jsonb, $q$Gestão de ofertas$q$, null),
  ($q$car-final-q4$q$, $q$car-final$q$, 4, $q$Depois de uma reprovação, a atitude mais útil é:$q$, $q$["Pedir feedback de forma educada, registrar o que aprendeu e ajustar a preparação","Reclamar publicamente da empresa","Aplicar de novo no dia seguinte para a mesma vaga","Desistir da área"]$q$::jsonb, $q$Resiliência$q$, null),
  ($q$car-final-q5$q$, $q$car-final$q$, 5, $q$Na comparação de uma oferta PJ com uma CLT, o que precisa entrar na conta?$q$, $q$["Só o valor mensal","Impostos e custos do PJ, 13º, férias, FGTS e benefícios da CLT, além de estabilidade e aprendizado","Só o plano de saúde","Só a distância de casa"]$q$::jsonb, $q$Comparar ofertas$q$, null),
  ($q$car-final-q6$q$, $q$car-final$q$, 6, $q$Uma vaga "júnior" pede 3 anos de experiência, e você atende bem ao resto dos requisitos. O que fazer?$q$, $q$["Ignorar a vaga","Candidatar-se mesmo assim com o currículo ajustado e projetos fortes: requisitos de tempo costumam ser flexíveis","Mentir sobre o tempo de experiência","Reclamar com a empresa"]$q$::jsonb, $q$Leitura de vagas$q$, null),
  ($q$car-final-q7$q$, $q$car-final$q$, 7, $q$Uma empresa pede, como teste técnico, um projeto que parece exigir mais de 40 horas e se parece com trabalho real do negócio dela. O que considerar?$q$, $q$["Perguntar o tempo esperado e o escopo mínimo, e avaliar se o esforço é razoável; pedido de trabalho real e extenso sem remuneração é um sinal de alerta","Recusar todo e qualquer teste técnico","Entregar sem documentação para economizar tempo","Fazer sem questionar"]$q$::jsonb, $q$Avaliar processos$q$, null),
  ($q$car-final-q8$q$, $q$car-final$q$, 8, $q$Uma "vaga" de Analista de Dados pede que você pague um curso ou uma taxa para seguir no processo. O que isso indica?$q$, $q$["É uma forma de testar seu interesse","Indica que a vaga é muito disputada","É normal em vagas júnior","Muito provavelmente é golpe: empresas sérias não cobram para contratar"]$q$::jsonb, $q$Segurança na busca$q$, null),
  ($q$car-final-q9$q$, $q$car-final$q$, 9, $q$Você aceitou uma oferta. O que fazer com os outros processos em andamento?$q$, $q$["Pedir para as outras empresas cobrirem a oferta sem intenção de aceitar","Sumir sem avisar","Avisar educadamente as outras empresas que aceitou uma proposta e agradecer, mantendo a porta aberta","Continuar nos processos para ter opções"]$q$::jsonb, $q$Profissionalismo$q$, null),
  ($q$car-final-q10$q$, $q$car-final$q$, 10, $q$Na CLT, o contrato de experiência pode durar, no máximo:$q$, $q$["90 dias","180 dias","1 ano","30 dias"]$q$::jsonb, $q$Regras da CLT$q$, null)
on conflict (id) do update set stage_id = excluded.stage_id, position = excluded.position, prompt = excluded.prompt, options = excluded.options, skill_tag = excluded.skill_tag, archived_at = excluded.archived_at;

insert into private.exam_answers (question_id, correct_index, explanation) values
  ($q$sql-select-q1$q$, 3, $q$Selecionar só as colunas necessárias deixa a consulta mais clara e mais leve.$q$),
  ($q$sql-select-q2$q$, 2, $q$Expressões no SELECT criam colunas no resultado; AS dá um nome a elas.$q$),
  ($q$sql-select-q3$q$, 1, $q$SELECT é uma operação de leitura e não altera a tabela.$q$),
  ($q$sql-select-q4$q$, 4, $q$DISTINCT remove linhas duplicadas do resultado.$q$),
  ($q$sql-select-q5$q$, 3, $q$Um bom nome transforma um número em informação de negócio.$q$),
  ($q$sql-select-q6$q$, 2, $q$Primeiro vem SELECT com as colunas, depois FROM com a tabela de origem.$q$),
  ($q$sql-select-q7$q$, 1, $q$DISTINCT vale para a linha inteira do resultado: remove combinações repetidas de todas as colunas listadas.$q$),
  ($q$sql-select-q8$q$, 4, $q$Sem AS, o banco inventa um nome genérico para expressões. Um alias deixa o resultado legível.$q$),
  ($q$sql-select-q9$q$, 3, $q$Listar as colunas deixa a consulta mais leve, explícita e estável quando novas colunas surgem na tabela.$q$),
  ($q$sql-select-q10$q$, 4, $q$Tirar 15% é multiplicar por 0,85; ROUND(x, 2) arredonda para 2 casas decimais.$q$),
  ($q$sql-filters-q1$q$, 3, $q$NULL não é igual a nada, nem a si mesmo; use IS NULL.$q$),
  ($q$sql-filters-q2$q$, 1, $q$AND é avaliado antes de OR. Use parênteses para deixar a intenção explícita.$q$),
  ($q$sql-filters-q3$q$, 4, $q$IN compara contra uma lista de valores de forma clara.$q$),
  ($q$sql-filters-q4$q$, 3, $q$BETWEEN inclui os dois limites (para colunas do tipo date).$q$),
  ($q$sql-filters-q5$q$, 2, $q$% representa qualquer sequência de caracteres; 'A%' significa começa com A.$q$),
  ($q$sql-filters-q6$q$, 4, $q$NOT IN exclui todos os valores da lista. A versão com OR é sempre verdadeira, pois todo valor é diferente de pelo menos um dos dois.$q$),
  ($q$sql-filters-q7$q$, 1, $q$Com % dos dois lados, 'ar' pode aparecer no início, no meio ou no fim. O = não interpreta curingas.$q$),
  ($q$sql-filters-q8$q$, 3, $q$Comparações com NULL não são verdadeiras. Para incluí-los, use city <> 'Eldoria' OR city IS NULL.$q$),
  ($q$sql-filters-q9$q$, 2, $q$Com timestamps, BETWEEN até o dia 31 corta os registros após a meia-noite; o intervalo semiaberto evita isso.$q$),
  ($q$sql-filters-q10$q$, 2, $q$Com AND, a linha precisa atender às duas condições ao mesmo tempo.$q$),
  ($q$sql-order-by-q1$q$, 1, $q$Sem ASC ou DESC, a ordenação é crescente.$q$),
  ($q$sql-order-by-q2$q$, 1, $q$Sem ORDER BY, o banco não garante nenhuma ordem.$q$),
  ($q$sql-order-by-q3$q$, 3, $q$Uma coluna de desempate (como o id) torna o resultado determinístico.$q$),
  ($q$sql-order-by-q4$q$, 2, $q$Cada coluna do ORDER BY tem sua própria direção.$q$),
  ($q$sql-order-by-q5$q$, 1, $q$Ordene de forma decrescente e limite o resultado.$q$),
  ($q$sql-order-by-q6$q$, 4, $q$No PostgreSQL, NULL é tratado como maior que qualquer valor: fica no fim em ASC e no início em DESC. NULLS FIRST/LAST muda isso.$q$),
  ($q$sql-order-by-q7$q$, 3, $q$OFFSET 3 pula os 3 primeiros e LIMIT 3 pega os 3 seguintes, sempre sobre a ordenação decrescente.$q$),
  ($q$sql-order-by-q8$q$, 3, $q$Primeiro filtra as linhas, depois ordena o que sobrou e só então corta a quantidade pedida.$q$),
  ($q$sql-order-by-q9$q$, 4, $q$ORDER BY é avaliado depois do SELECT, por isso pode usar os aliases criados nele (ao contrário do WHERE).$q$),
  ($q$sql-order-by-q10$q$, 3, $q$Sem desempate, a escolha entre linhas empatadas não é garantida. Adicione uma coluna de desempate ou reveja a pergunta.$q$),
  ($q$sql-group-by-q1$q$, 4, $q$WHERE atua nas linhas; HAVING atua no resultado das agregações.$q$),
  ($q$sql-group-by-q2$q$, 3, $q$Toda coluna não agregada precisa estar no GROUP BY.$q$),
  ($q$sql-group-by-q3$q$, 2, $q$COUNT(coluna) ignora NULL; COUNT(*) conta todas as linhas.$q$),
  ($q$sql-group-by-q4$q$, 1, $q$Clientes que compraram várias vezes só devem contar uma vez.$q$),
  ($q$sql-group-by-q5$q$, 4, $q$Ticket médio é o valor médio por venda: AVG(total) ou SUM(total)/COUNT(*).$q$),
  ($q$sql-group-by-q6$q$, 4, $q$WHERE filtra as linhas, GROUP BY forma os grupos e HAVING filtra os grupos já agregados.$q$),
  ($q$sql-group-by-q7$q$, 2, $q$O WHERE roda antes da agregação, quando SUM ainda não foi calculado. Filtros sobre agregados vão no HAVING.$q$),
  ($q$sql-group-by-q8$q$, 1, $q$Sem GROUP BY, a tabela inteira vira um único grupo e a agregação devolve uma linha.$q$),
  ($q$sql-group-by-q9$q$, 1, $q$Cada combinação distinta das colunas do GROUP BY vira um grupo.$q$),
  ($q$sql-group-by-q10$q$, 4, $q$Arredonde o resultado da agregação, não cada valor antes dela, para não acumular erro.$q$),
  ($q$sql-join-q1$q$, 1, $q$LEFT JOIN preserva todas as linhas da tabela da esquerda.$q$),
  ($q$sql-join-q2$q$, 4, $q$Filtrar a tabela da direita no WHERE remove as linhas sem correspondência.$q$),
  ($q$sql-join-q3$q$, 3, $q$Duas relações 1:N juntas multiplicam linhas. Agregue antes de juntar.$q$),
  ($q$sql-join-q4$q$, 2, $q$Um LEFT JOIN seguido de IS NULL encontra linhas sem correspondência (ou use NOT EXISTS).$q$),
  ($q$sql-join-q5$q$, 1, $q$ON descreve como uma linha de uma tabela se relaciona com a outra.$q$),
  ($q$sql-join-q6$q$, 4, $q$INNER JOIN só mantém as linhas que têm correspondência nas duas tabelas.$q$),
  ($q$sql-join-q7$q$, 3, $q$Clientes sem compras aparecem com uma linha de NULLs; COUNT(*) contaria 1, mas COUNT(s.sale_id) ignora o NULL e dá 0.$q$),
  ($q$sql-join-q8$q$, 2, $q$Quando as duas tabelas têm colunas com o mesmo nome (como name), o prefixo evita ambiguidade.$q$),
  ($q$sql-join-q9$q$, 3, $q$Sem condição de junção, cada linha de uma tabela combina com todas da outra: 120 x 15 = 1800.$q$),
  ($q$sql-join-q10$q$, 3, $q$No ON, o filtro só restringe quais linhas da direita casam; as linhas da esquerda continuam todas no resultado.$q$),
  ($q$sql-case-q1$q$, 3, $q$O CASE para na primeira condição verdadeira. Por isso, ordene da condição mais restrita para a mais ampla.$q$),
  ($q$sql-case-q2$q$, 2, $q$COALESCE retorna o primeiro valor não nulo da lista.$q$),
  ($q$sql-case-q3$q$, 4, $q$NULLIF(dias, 0) vira NULL quando dias é 0, e dividir por NULL resulta em NULL em vez de erro.$q$),
  ($q$sql-case-q4$q$, 4, $q$Funções de agregação ignoram NULL. Se o vazio significa zero, use COALESCE antes de agregar.$q$),
  ($q$sql-case-q5$q$, 3, $q$A agregação condicional cria várias métricas na mesma linha. No PostgreSQL, COUNT(*) FILTER (WHERE ...) faz o mesmo.$q$),
  ($q$sql-case-q6$q$, 2, $q$Sem ELSE, o CASE devolve NULL quando nenhuma condição é verdadeira. Declare um ELSE para não deixar lacunas.$q$),
  ($q$sql-case-q7$q$, 2, $q$Qualquer operação aritmética com NULL resulta em NULL. Use COALESCE se o vazio deve valer zero.$q$),
  ($q$sql-case-q8$q$, 4, $q$COUNT(coluna) ignora NULL. COUNT(*) - COUNT(reason) dá exatamente quantas devoluções estão sem motivo.$q$),
  ($q$sql-case-q9$q$, 3, $q$COALESCE avalia os argumentos da esquerda para a direita e devolve o primeiro que não for NULL.$q$),
  ($q$sql-case-q10$q$, 1, $q$O CASE devolve o valor quando a condição vale e 0 caso contrário; somando, só as vendas grandes entram. COUNT contaria vendas, não somaria valores.$q$),
  ($q$sql-dates-q1$q$, 4, $q$EXTRACT(campo FROM data) devolve partes da data: YEAR, MONTH, DAY, DOW, QUARTER...$q$),
  ($q$sql-dates-q2$q$, 2, $q$Subtrair duas datas do tipo date retorna um inteiro de dias.$q$),
  ($q$sql-dates-q3$q$, 1, $q$date_trunc('month', ...) leva cada data ao primeiro dia do mês, ótimo para agrupar e ordenar.$q$),
  ($q$sql-dates-q4$q$, 1, $q$Com timestamp, o limite superior BETWEEN é 31/01 00:00. Intervalos semiabertos (>= início e < fim) são mais seguros.$q$),
  ($q$sql-dates-q5$q$, 4, $q$No PostgreSQL, DOW vai de 0 (domingo) a 6 (sábado).$q$),
  ($q$sql-dates-q6$q$, 2, $q$QUARTER é uma das partes aceitas por EXTRACT. Dividir o mês por 3 erra vários meses (janeiro daria 0, março daria 1, abril daria 1...).$q$),
  ($q$sql-dates-q7$q$, 1, $q$Somar um inteiro a um date avança aquele número de dias, respeitando a virada de mês e de ano.$q$),
  ($q$sql-dates-q8$q$, 4, $q$AGE devolve um intervalo em anos, meses e dias, considerando o calendário real. Dividir dias por 360 ou 365 gera erros nas bordas.$q$),
  ($q$sql-dates-q9$q$, 4, $q$O número do mês ignora o ano. Use date_trunc('month', ...) ou to_char(..., 'YYYY-MM') para separar os anos.$q$),
  ($q$sql-dates-q10$q$, 4, $q$date_trunc arredonda a data para baixo até a unidade pedida e devolve uma data/hora, ótima para agrupar e ordenar. Use ::date se quiser só a data.$q$),
  ($q$sql-subqueries-q1$q$, 1, $q$Ela pode ser usada onde se espera um único valor, como em WHERE preco > (...).$q$),
  ($q$sql-subqueries-q2$q$, 4, $q$Ela depende da linha atual da consulta de fora.$q$),
  ($q$sql-subqueries-q3$q$, 3, $q$EXISTS para na primeira linha encontrada.$q$),
  ($q$sql-subqueries-q4$q$, 2, $q$Prefira NOT EXISTS quando a coluna pode ter NULL.$q$),
  ($q$sql-subqueries-q5$q$, 1, $q$Ela permite tratar um resultado intermediário como se fosse uma tabela.$q$),
  ($q$sql-subqueries-q6$q$, 4, $q$Com = a subquery precisa ser escalar. Para uma lista de valores, use IN ou EXISTS.$q$),
  ($q$sql-subqueries-q7$q$, 3, $q$valor IN (subquery) é verdadeiro quando o valor aparece em alguma linha do resultado.$q$),
  ($q$sql-subqueries-q8$q$, 2, $q$EXISTS só testa a existência de linhas; o que vai no SELECT da subquery é irrelevante.$q$),
  ($q$sql-subqueries-q9$q$, 4, $q$Uma subquery escalar não correlacionada é calculada uma vez e o valor aparece em todas as linhas.$q$),
  ($q$sql-subqueries-q10$q$, 3, $q$> ALL exige superar todos os valores da lista (equivale a > MAX); > ANY basta superar um deles (equivale a > MIN).$q$),
  ($q$sql-cte-q1$q$, 3, $q$CTEs deixam a lógica de negócio explícita, etapa por etapa.$q$),
  ($q$sql-cte-q2$q$, 2, $q$A CTE é parte da consulta e deixa de existir quando ela termina.$q$),
  ($q$sql-cte-q3$q$, 1, $q$CTEs separadas por vírgula podem referenciar as anteriores.$q$),
  ($q$sql-cte-q4$q$, 4, $q$Primeiro agregue, depois compare cada parte com o todo.$q$),
  ($q$sql-cte-q5$q$, 3, $q$Divisão entre inteiros trunca. Use 100.0 ou CAST para obter decimais.$q$),
  ($q$sql-cte-q6$q$, 1, $q$A CTE é declarada em WITH nome AS (...) e usada logo em seguida pela consulta principal.$q$),
  ($q$sql-cte-q7$q$, 1, $q$Esse reuso é uma grande vantagem: define-se a etapa uma vez e usa-se no FROM e numa subquery, por exemplo.$q$),
  ($q$sql-cte-q8$q$, 4, $q$A CTE recursiva tem uma parte inicial e uma parte que se refere a ela mesma, ideal para árvores e hierarquias.$q$),
  ($q$sql-cte-q9$q$, 3, $q$Agregando cada lado no mesmo grão (mês) antes do JOIN, cada mês aparece uma vez de cada lado e nada é contado em dobro.$q$),
  ($q$sql-cte-q10$q$, 1, $q$COALESCE devolve o primeiro valor não nulo da lista, transformando NULL em 0.$q$),
  ($q$sql-window-functions-q1$q$, 1, $q$A window function preserva o detalhe enquanto enxerga o grupo.$q$),
  ($q$sql-window-functions-q2$q$, 4, $q$RANK pula posições após empates; DENSE_RANK não pula.$q$),
  ($q$sql-window-functions-q3$q$, 3, $q$Cada partição é uma janela independente.$q$),
  ($q$sql-window-functions-q4$q$, 2, $q$LAG acessa a linha anterior dentro da janela ordenada.$q$),
  ($q$sql-window-functions-q5$q$, 2, $q$WHERE é avaliado antes das janelas. Calcule em uma CTE e filtre depois.$q$),
  ($q$sql-window-functions-q6$q$, 3, $q$DENSE_RANK dá a mesma posição aos empatados e não pula a posição seguinte.$q$),
  ($q$sql-window-functions-q7$q$, 3, $q$OVER() sem partição nem ordem considera todas as linhas como uma janela só.$q$),
  ($q$sql-window-functions-q8$q$, 2, $q$Com ORDER BY dentro de OVER, a moldura padrão é RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.$q$),
  ($q$sql-window-functions-q9$q$, 4, $q$ROWS BETWEEN 2 PRECEDING AND CURRENT ROW limita a janela às duas linhas anteriores mais a atual.$q$),
  ($q$sql-window-functions-q10$q$, 3, $q$LEAD olha para a frente (próxima linha); LAG olha para trás.$q$),
  ($q$sql-business-q1$q$, 3, $q$Antes do SQL vem a definição: o que é crescer e em qual nível.$q$),
  ($q$sql-business-q2$q$, 2, $q$Totais inflados quase sempre indicam fan-out em JOINs.$q$),
  ($q$sql-business-q3$q$, 1, $q$Top N por grupo = agregação + window function + filtro.$q$),
  ($q$sql-business-q4$q$, 4, $q$Faturamento = ticket médio x número de vendas.$q$),
  ($q$sql-business-q5$q$, 3, $q$Granularidade clara evita interpretações erradas em dashboards e decisões.$q$),
  ($q$sql-business-q6$q$, 2, $q$Taxa pede numerador e denominador no mesmo grão: vendas devolvidas sobre vendas da loja.$q$),
  ($q$sql-business-q7$q$, 1, $q$O LEFT JOIN mantém todas as vendas; as sem devolução ficam com return_id NULL, e COUNT(return_id) conta só as devolvidas.$q$),
  ($q$sql-business-q8$q$, 4, $q$AVG(total) é o ticket médio por compra. Gasto por cliente divide o faturamento pelo número de clientes distintos.$q$),
  ($q$sql-business-q9$q$, 3, $q$Sem COALESCE a comparação com NULL é desconhecida e a loja some sem explicação. Ausência de vendas é faturamento zero.$q$),
  ($q$sql-business-q10$q$, 1, $q$Um ranking diz quem venceu; a diferença e a participação dizem por quanto, e isso muda a decisão.$q$),
  ($q$sql-final-boss-q1$q$, 3, $q$Quando um lado do JOIN tem várias linhas por chave, as linhas do outro lado se repetem e as somas inflam.$q$),
  ($q$sql-final-boss-q2$q$, 2, $q$ROW_NUMBER desempata arbitrariamente; RANK e DENSE_RANK dão a mesma posição a valores iguais.$q$),
  ($q$sql-final-boss-q3$q$, 4, $q$SUM(...) OVER () traz o total geral para cada linha agregada, sem subquery.$q$),
  ($q$sql-final-boss-q4$q$, 4, $q$Coortes agrupam clientes pelo momento em que começaram, para comparar como cada grupo se comporta depois.$q$),
  ($q$sql-final-boss-q5$q$, 3, $q$Diagnostique com EXPLAIN, filtre cedo e, para dashboards, considere pré-agregar.$q$),
  ($q$sql-final-boss-q6$q$, 2, $q$A curva ABC aplica o princípio de Pareto: a classe A concentra o grosso do faturamento em poucos itens.$q$),
  ($q$sql-final-boss-q7$q$, 1, $q$O numerador acumula do maior para o menor; o denominador traz o total geral para cada linha.$q$),
  ($q$sql-final-boss-q8$q$, 4, $q$A coorte nasce da primeira compra; tudo o que vem depois (retenção, receita) é medido em relação a ela.$q$),
  ($q$sql-final-boss-q9$q$, 3, $q$Agregar, ranquear, filtrar e só então enriquecer com nomes mantém a lógica clara e o volume de dados pequeno.$q$),
  ($q$sql-final-boss-q10$q$, 1, $q$ROW_NUMBER nunca repete números; em empates a escolha é arbitrária. Use RANK quando empates precisam aparecer, ou desempate com uma segunda coluna.$q$),
  ($q$py-basics-q1$q$, 1, $q$A list comprehension [expressão for item in iterável] cria uma nova lista aplicando a expressão a cada item.$q$),
  ($q$py-basics-q2$q$, 2, $q$dict.get(chave, padrão) devolve o padrão quando a chave não existe, sem levantar KeyError.$q$),
  ($q$py-basics-q3$q$, 3, $q$Sem return explícito, toda função Python devolve None; por isso .apply com uma função sem return gera uma coluna vazia.$q$),
  ($q$py-basics-q4$q$, 4, $q$Listas podem ser alteradas (append, remoção); tuplas não, o que as torna boas para registros fixos como df.shape.$q$),
  ($q$py-basics-q5$q$, 2, $q$Métodos vetorizados rodam em código otimizado e expressam a intenção em uma linha; laços são para lógica que não tem equivalente vetorizado.$q$),
  ($q$py-basics-q6$q$, 2, $q$range(início, fim, passo) começa no início e para antes do fim: 2, 4 e 6.$q$),
  ($q$py-basics-q7$q$, 2, $q$Índices negativos contam do fim: -2 é o penúltimo item, e a fatia [-2:] vai até o final.$q$),
  ($q$py-basics-q8$q$, 4, $q$items() devolve pares (chave, valor); iterar o dicionário direto devolve só as chaves.$q$),
  ($q$py-basics-q9$q$, 4, $q$Parâmetros com valor padrão são opcionais: se não forem passados, usam o padrão definido na assinatura.$q$),
  ($q$py-basics-q10$q$, 1, $q$filter mantém os itens em que a função devolve True; a list comprehension com if faz o mesmo de forma mais legível.$q$),
  ($q$py-dataframes-q1$q$, 2, $q$shape é a tupla (linhas, colunas).$q$),
  ($q$py-dataframes-q2$q$, 1, $q$loc seleciona por rótulo e inclui o limite final; iloc seleciona por posição e exclui o limite final, como fatias de lista.$q$),
  ($q$py-dataframes-q3$q$, 3, $q$Para várias colunas, passe uma lista dentro dos colchetes: df[[...]] devolve um DataFrame.$q$),
  ($q$py-dataframes-q4$q$, 4, $q$info() lista cada coluna com seu dtype e a contagem de não nulos; describe() resume estatísticas numéricas.$q$),
  ($q$py-dataframes-q5$q$, 1, $q$np.where(condição, valor_se_verdadeiro, valor_se_falso) cria a coluna de forma vetorizada.$q$),
  ($q$py-dataframes-q6$q$, 1, $q$Um nome entre colchetes simples devolve a Series da coluna; uma lista de nomes devolve sempre um DataFrame.$q$),
  ($q$py-dataframes-q7$q$, 3, $q$head() mostra as primeiras linhas (5 por padrão); tail() mostra as últimas.$q$),
  ($q$py-dataframes-q8$q$, 1, $q$loc inclui o rótulo final (0 a 4 = 5 linhas); iloc segue as fatias do Python e exclui a posição final (0 a 3 = 4 linhas).$q$),
  ($q$py-dataframes-q9$q$, 1, $q$rename recebe um dicionário {nome antigo: nome novo} no parâmetro columns e devolve um novo DataFrame.$q$),
  ($q$py-dataframes-q10$q$, 2, $q$object indica texto ou tipos mistos; contas sobre essa coluna falham ou concatenam strings até convertê-la com pd.to_numeric ou astype.$q$),
  ($q$py-filters-q1$q$, 1, $q$Em pandas, combine máscaras com & (e), | (ou) e ~ (não), sempre com parênteses por causa da precedência.$q$),
  ($q$py-filters-q2$q$, 3, $q$O padrão é inclusive="both"; mude o parâmetro inclusive para excluir limites.$q$),
  ($q$py-filters-q3$q$, 2, $q$~ inverte a máscara booleana; notin não existe e "not" não funciona elemento a elemento.$q$),
  ($q$py-filters-q4$q$, 1, $q$O parâmetro na define o valor da máscara para nulos; na=False exclui essas linhas sem erro.$q$),
  ($q$py-filters-q5$q$, 4, $q$Dentro de query, @nome referencia uma variável do ambiente Python.$q$),
  ($q$py-filters-q6$q$, 2, $q$A comparação gera uma máscara booleana; só ao passá-la dentro de df[...] as linhas são filtradas.$q$),
  ($q$py-filters-q7$q$, 4, $q$True vale 1 e False vale 0, então somar a máscara conta as linhas que atendem à condição.$q$),
  ($q$py-filters-q8$q$, 4, $q$Comparar com None não funciona elemento a elemento; use isna() ou notna() para testar valores ausentes.$q$),
  ($q$py-filters-q9$q$, 3, $q$contains testa se o trecho aparece em qualquer posição; case=False ignora a caixa. Para o começo, use str.startswith.$q$),
  ($q$py-filters-q10$q$, 1, $q$Um recorte pode ser uma visão do original; .copy() deixa explícito que é independente e loc com máscara altera o original de forma segura.$q$),
  ($q$py-sorting-q1$q$, 2, $q$Sem atribuição (ou inplace=True), o DataFrame original continua igual.$q$),
  ($q$py-sorting-q2$q$, 3, $q$ascending aceita uma lista com uma direção para cada coluna.$q$),
  ($q$py-sorting-q3$q$, 4, $q$dense não pula posições após empates; min daria 1, 1, 1, 4 e average daria 2, 2, 2, 4.$q$),
  ($q$py-sorting-q4$q$, 1, $q$nlargest ordena de forma decrescente pela coluna e pega as primeiras n linhas, de forma mais eficiente.$q$),
  ($q$py-sorting-q5$q$, 3, $q$reset_index(drop=True) descarta o índice antigo e cria um novo sequencial.$q$),
  ($q$py-sorting-q6$q$, 3, $q$Por padrão os NaN vão para o fim; use na_position="first" para colocá-los no início.$q$),
  ($q$py-sorting-q7$q$, 2, $q$sort_index ordena pelos rótulos do índice; é útil, por exemplo, depois de um groupby ou para voltar à ordem original.$q$),
  ($q$py-sorting-q8$q$, 2, $q$method="min" dá aos empatados a menor posição do grupo e pula a seguinte; dense daria 1, 2, 2, 3 e average daria 1, 2.5, 2.5, 4.$q$),
  ($q$py-sorting-q9$q$, 4, $q$O padrão keep="first" corta em n linhas pela ordem de aparição; keep="all" manteria todos os empatados.$q$),
  ($q$py-sorting-q10$q$, 3, $q$O parâmetro key recebe uma função aplicada à coluna antes de comparar, sem alterar os valores exibidos.$q$),
  ($q$py-groupby-q1$q$, 1, $q$count desconsidera NaN da coluna escolhida, enquanto size conta linhas, com ou sem nulos.$q$),
  ($q$py-groupby-q2$q$, 3, $q$Named aggregation define nome, coluna de origem e função de uma vez, evitando colunas MultiIndex.$q$),
  ($q$py-groupby-q3$q$, 4, $q$transform devolve um resultado do mesmo tamanho do DataFrame original, alinhado ao índice.$q$),
  ($q$py-groupby-q4$q$, 1, $q$reset_index devolve as chaves do índice para colunas; as_index=False faz isso já no groupby.$q$),
  ($q$py-groupby-q5$q$, 2, $q$groupby.filter avalia uma condição por grupo e devolve as linhas originais dos grupos aprovados.$q$),
  ($q$py-groupby-q6$q$, 4, $q$Agrupar por várias chaves gera um MultiIndex; reset_index ou as_index=False transforma os níveis em colunas.$q$),
  ($q$py-groupby-q7$q$, 4, $q$agg resume cada grupo em uma linha; transform repete o resultado do grupo em cada linha, alinhado ao índice original.$q$),
  ($q$py-groupby-q8$q$, 3, $q$nunique conta valores distintos; count contaria todas as colheitas, repetindo o mesmo coletor.$q$),
  ($q$py-groupby-q9$q$, 2, $q$O padrão dropna=True descarta chaves nulas; use groupby(..., dropna=False) para manter um grupo para elas.$q$),
  ($q$py-groupby-q10$q$, 1, $q$pivot_table agrupa por duas chaves e espalha uma delas em colunas; equivale a groupby([...]).sum().unstack().$q$),
  ($q$py-cleaning-q1$q$, 3, $q$errors="coerce" converte o que der e transforma o resto em NaN, que depois pode ser tratado com dropna ou fillna.$q$),
  ($q$py-cleaning-q2$q$, 2, $q$O padrão compara todas as colunas e keep="first"; use subset para comparar só algumas.$q$),
  ($q$py-cleaning-q3$q$, 4, $q$strip remove espaços das pontas e title deixa a primeira letra de cada palavra maiúscula.$q$),
  ($q$py-cleaning-q4$q$, 1, $q$Apagar linhas descarta informação válida das outras colunas; marcar a ausência mantém o volume e a transparência.$q$),
  ($q$py-cleaning-q5$q$, 3, $q$subset limita a verificação de nulos às colunas indicadas.$q$),
  ($q$py-cleaning-q6$q$, 2, $q$Trocar a vírgula só muda o texto; a coluna continua com dtype de texto até ser convertida para número.$q$),
  ($q$py-cleaning-q7$q$, 4, $q$duplicated() marca com True cada repetição (keep="first"); somar os True conta as cópias.$q$),
  ($q$py-cleaning-q8$q$, 1, $q$subset define as colunas comparadas e keep="last" preserva a última ocorrência; keep=False apagaria todas as cópias.$q$),
  ($q$py-cleaning-q9$q$, 1, $q$strip só remove espaços das pontas; a regex \s+ troca qualquer sequência de espaços por um só.$q$),
  ($q$py-cleaning-q10$q$, 1, $q$Para o pandas, "Ayla Musgo" e "ayla musgo " são valores diferentes; sem padronizar, uma pessoa vira vários grupos.$q$),
  ($q$py-merge-q1$q$, 2, $q$how="left" preserva a tabela da esquerda inteira; inner mantém só as chaves presentes nas duas.$q$),
  ($q$py-merge-q2$q$, 1, $q$Chaves duplicadas do lado direito geram uma linha para cada par; use validate="many_to_one" para pegar isso cedo.$q$),
  ($q$py-merge-q3$q$, 3, $q$Colunas repetidas que não são chave recebem sufixos; suffixes=("_loja", "_produto") deixa os nomes claros.$q$),
  ($q$py-merge-q4$q$, 4, $q$concat empilha linhas (axis=0); merge combina colunas a partir de chaves.$q$),
  ($q$py-merge-q5$q$, 2, $q$left_on e right_on indicam a chave de cada lado quando os nomes diferem.$q$),
  ($q$py-merge-q6$q$, 2, $q$indicator=True cria _merge com both, left_only ou right_only; left_only é o anti-join usado para achar órfãos.$q$),
  ($q$py-merge-q7$q$, 3, $q$validate confere a cardinalidade esperada e levanta erro se a chave da direita não for única.$q$),
  ($q$py-merge-q8$q$, 3, $q$O left preserva as linhas sem par com NaN; fillna(0) transforma a ausência em zero. dropna ou inner descartariam essas linhas.$q$),
  ($q$py-merge-q9$q$, 3, $q$Marcar cada parte com assign (ou usar keys=) antes do concat preserva a origem; axis=1 colocaria as tabelas lado a lado.$q$),
  ($q$py-merge-q10$q$, 4, $q$concat preserva os índices de cada parte; ignore_index=True gera um índice novo e contínuo.$q$),
  ($q$py-dates-q1$q$, 2, $q$O acessor .dt só existe em colunas datetime; pd.to_datetime faz a conversão.$q$),
  ($q$py-dates-q2$q$, 3, $q$A subtração gera timedelta64; .dt.days extrai a parte de dias.$q$),
  ($q$py-dates-q3$q$, 1, $q$O número do mês ignora o ano; períodos mensais preservam a linha do tempo.$q$),
  ($q$py-dates-q4$q$, 4, $q$resample gera todos os períodos entre a primeira e a última data; groupby por semana só gera as semanas existentes.$q$),
  ($q$py-dates-q5$q$, 3, $q$Subtrair um Timedelta de uma data de referência cria o limite da janela.$q$),
  ($q$py-dates-q6$q$, 1, $q$dt.quarter devolve o trimestre; dt.month, o mês; dt.dayofweek, o dia da semana.$q$),
  ($q$py-dates-q7$q$, 1, $q$dayofweek começa em 0 = segunda-feira, então sábado é 5 e domingo é 6.$q$),
  ($q$py-dates-q8$q$, 1, $q$%Y é o ano com 4 dígitos e %m o mês com 2 dígitos; o texto "AAAA-MM" ordena corretamente em ordem cronológica.$q$),
  ($q$py-dates-q9$q$, 1, $q$Somar um Timedelta a uma coluna datetime gera outra data; somar um inteiro não tem unidade definida.$q$),
  ($q$py-dates-q10$q$, 4, $q$Operações com NaT resultam em NaT/NaN; agregações como mean ignoram esses valores, por isso filtre o status se quiser deixar a regra explícita.$q$)
on conflict (question_id) do update set correct_index = excluded.correct_index, explanation = excluded.explanation;

insert into private.exam_answers (question_id, correct_index, explanation) values
  ($q$py-reshape-q1$q$, 1, $q$pivot só reorganiza e exige pares únicos; pivot_table agrega com aggfunc (média por padrão).$q$),
  ($q$py-reshape-q2$q$, 4, $q$melt transforma colunas em pares (variável, valor), gerando o formato longo.$q$),
  ($q$py-reshape-q3$q$, 3, $q$Sem aggfunc, pivot_table calcula a média; para totais, informe aggfunc="sum".$q$),
  ($q$py-reshape-q4$q$, 1, $q$normalize="index" divide cada célula pelo total da sua linha; "columns" pela coluna; True pelo total geral.$q$),
  ($q$py-reshape-q5$q$, 2, $q$Dados "tidy" permitem que a mesma tabela seja agrupada e filtrada por qualquer dimensão sem reescrever colunas.$q$),
  ($q$py-reshape-q6$q$, 3, $q$margins aplica a mesma agregação a cada linha e coluna inteira, gerando os totais; margins_name muda o rótulo.$q$),
  ($q$py-reshape-q7$q$, 3, $q$var_name recebe o nome da coluna de origem de cada valor; value_name recebe o conteúdo da célula.$q$),
  ($q$py-reshape-q8$q$, 4, $q$O formato longo tem uma linha por célula da matriz: 3 categorias x 4 zonas = 12.$q$),
  ($q$py-reshape-q9$q$, 2, $q$Por padrão crosstab conta; com values e aggfunc ele agrega a coluna informada, como uma pivot_table.$q$),
  ($q$py-reshape-q10$q$, 4, $q$normalize="all" divide cada célula pelo total geral, então a tabela inteira soma 1; multiplique por 100 para percentuais.$q$),
  ($q$py-final-q1$q$, 2, $q$Agregue cada tabela no nível certo antes de juntar, ou valide a cardinalidade com validate=.$q$),
  ($q$py-final-q2$q$, 4, $q$Sem valor anterior não há variação; decida explicitamente se o relatório mostra vazio ou 0.$q$),
  ($q$py-final-q3$q$, 3, $q$Poucos itens (classe A) concentram a maior parte do faturamento; o acumulado mostra onde cortar.$q$),
  ($q$py-final-q4$q$, 1, $q$Primeiro agregue no nível zona x espécie; depois escolha a linha de maior valor em cada zona.$q$),
  ($q$py-final-q5$q$, 3, $q$True vale 1 e False vale 0, então a média é a proporção; multiplique por 100 para percentual.$q$),
  ($q$py-final-q6$q$, 1, $q$Quem nunca comprou não aparece em sales, então o groupby nunca gera zero; é preciso partir do cadastro e achar quem ficou sem par.$q$),
  ($q$py-final-q7$q$, 1, $q$Agregar cada tabela no nível do relatório (mês) antes de juntar evita fan-out e soma dupla.$q$),
  ($q$py-final-q8$q$, 2, $q$np.select avalia as condições em ordem e usa a primeira verdadeira; por isso as faixas vão da mais restritiva para a mais ampla.$q$),
  ($q$py-final-q9$q$, 4, $q$(1500 / 1200 - 1) * 100 = 25%; o denominador é sempre o período anterior.$q$),
  ($q$py-final-q10$q$, 2, $q$Participações sobre o mesmo total geral sempre somam 100 (a menos de arredondamento); somas muito diferentes indicam denominador errado ou linhas duplicadas.$q$),
  ($q$pbi-model-q1$q$, 2, $q$Atributos descritivos ficam nas dimensões; a fato guarda chaves e valores numéricos.$q$),
  ($q$pbi-model-q2$q$, 3, $q$Filtros em duas direções podem propagar por mais de um caminho e tornam o comportamento do modelo difícil de prever.$q$),
  ($q$pbi-model-q3$q$, 1, $q$Desnormalizar a hierarquia em uma única dimensão simplifica o modelo, os filtros e o DAX.$q$),
  ($q$pbi-model-q4$q$, 4, $q$Chaves precisam ser únicas na dimensão e estáveis; nomes e cidades se repetem ou mudam.$q$),
  ($q$pbi-model-q5$q$, 2, $q$Só um caminho pode estar ativo; USERELATIONSHIP ativa o relacionamento inativo dentro de CALCULATE.$q$),
  ($q$pbi-model-q6$q$, 4, $q$Definir o grão diz o que cada linha significa, quais dimensões se ligam à fato e o que pode ser somado.$q$),
  ($q$pbi-model-q7$q$, 3, $q$Linhas órfãs da fato são agrupadas numa linha em branco criada automaticamente na dimensão.$q$),
  ($q$pbi-model-q8$q$, 1, $q$Filtrar pela chave da fato não alcança outras fatos nem traz os atributos; a dimensão é o ponto de entrada certo.$q$),
  ($q$pbi-model-q9$q$, 2, $q$A fato é estreita e longa: chaves + métricas. Os textos descritivos ficam nas dimensões.$q$),
  ($q$pbi-model-q10$q$, 1, $q$A tabela ponte guarda cada par válido e transforma o muitos-para-muitos em dois relacionamentos um-para-muitos.$q$),
  ($q$pbi-power-query-q1$q$, 1, $q$Mesclar é um join (lado a lado); Acrescentar é um union (um embaixo do outro).$q$),
  ($q$pbi-power-query-q2$q$, 3, $q$Com folding, a fonte filtra e agrega antes de enviar os dados, o que deixa a atualização muito mais rápida.$q$),
  ($q$pbi-power-query-q3$q$, 2, $q$Table.AddColumn recebe uma função; "each" cria a função que roda em cada linha, e [Coluna] acessa o valor da linha.$q$),
  ($q$pbi-power-query-q4$q$, 4, $q$Um número como texto não soma, uma data como texto não funciona com dCalendario, e tipos certos comprimem melhor.$q$),
  ($q$pbi-power-query-q5$q$, 1, $q$O conector Pasta combina todos os arquivos automaticamente a cada atualização, aplicando a mesma lógica.$q$),
  ($q$pbi-power-query-q6$q$, 3, $q$Cada etapa aplicada é uma linha do código M; o Editor Avançado mostra a consulta inteira.$q$),
  ($q$pbi-power-query-q7$q$, 1, $q$"Preencher para baixo" copia o último valor não nulo para as células null abaixo dele.$q$),
  ($q$pbi-power-query-q8$q$, 2, $q$Com parâmetros, a origem muda num lugar só (inclusive no serviço), sem mexer nas etapas.$q$),
  ($q$pbi-power-query-q9$q$, 2, $q$Consultas sem carga continuam alimentando as outras, mas não viram tabelas no modelo.$q$),
  ($q$pbi-power-query-q10$q$, 3, $q$Padronize com Aparar e Maiúsculas antes; senão a chave continua repetida para o relacionamento.$q$),
  ($q$pbi-dax-basics-q1$q$, 2, $q$Colunas ocupam memória e são fixas por linha; medidas respondem aos filtros de cada célula.$q$),
  ($q$pbi-dax-basics-q2$q$, 1, $q$COUNTROWS conta as linhas visíveis da tabela no contexto de filtro.$q$),
  ($q$pbi-dax-basics-q3$q$, 3, $q$DIVIDE trata divisão por zero com segurança e deixa visuais limpos.$q$),
  ($q$pbi-dax-basics-q4$q$, 4, $q$Contagens distintas não são aditivas: o total recalcula a medida sobre todas as linhas, e não soma as linhas do visual.$q$),
  ($q$pbi-dax-basics-q5$q$, 2, $q$Iteradores (SUMX, AVERAGEX...) avaliam a expressão linha a linha e então agregam.$q$),
  ($q$pbi-dax-basics-q6$q$, 3, $q$Medidas explícitas centralizam a lógica e servem de blocos para outras medidas.$q$),
  ($q$pbi-dax-basics-q7$q$, 3, $q$A variável é avaliada uma vez e pode ser usada várias vezes; também facilita depurar.$q$),
  ($q$pbi-dax-basics-q8$q$, 3, $q$A primeira é a média por venda; a segunda, a média por cliente. Respondem a perguntas diferentes.$q$),
  ($q$pbi-dax-basics-q9$q$, 3, $q$Colunas criadas antes do modelo comprimem melhor e deixam o DAX para os cálculos que dependem de contexto.$q$),
  ($q$pbi-dax-basics-q10$q$, 3, $q$COUNTROWS conta linhas; DISTINCTCOUNT conta valores únicos e inclui o vazio como um valor. Use DISTINCTCOUNTNOBLANK para ignorá-lo e obter 300.$q$),
  ($q$pbi-calculate-q1$q$, 2, $q$CALCULATE é a função que altera o contexto de filtro antes de calcular a expressão.$q$),
  ($q$pbi-calculate-q2$q$, 4, $q$REMOVEFILTERS() sem argumentos remove todos os filtros do modelo (exceto RLS).$q$),
  ($q$pbi-calculate-q3$q$, 2, $q$Filtros booleanos são atalhos para FILTER(ALL(coluna), ...). FILTER sobre a tabela inteira respeita o contexto atual e é mais pesado: prefira filtrar colunas.$q$),
  ($q$pbi-calculate-q4$q$, 1, $q$ALLEXCEPT remove os filtros de dProduto menos Categoria: o denominador vira o total da categoria.$q$),
  ($q$pbi-calculate-q5$q$, 3, $q$Dentro de um iterador, chamar uma medida converte a linha atual em filtros equivalentes.$q$),
  ($q$pbi-calculate-q6$q$, 1, $q$ALL com uma coluna afeta só ela; ALL com a tabela limpa todas as colunas daquela tabela.$q$),
  ($q$pbi-calculate-q7$q$, 1, $q$Argumentos de filtro diferentes se combinam por interseção.$q$),
  ($q$pbi-calculate-q8$q$, 1, $q$IN (ou ||) aceita vários valores na mesma coluna. Dois argumentos separados viram E e não retornam nada.$q$),
  ($q$pbi-calculate-q9$q$, 1, $q$Com ALLSELECTED, as barras somam 100% dentro do que está selecionado, ao contrário de ALL, que ignora também os segmentadores.$q$),
  ($q$pbi-calculate-q10$q$, 3, $q$KEEPFILTERS mantém o filtro atual e adiciona o novo; onde os dois não se cruzam, o resultado fica em branco.$q$),
  ($q$pbi-time-q1$q$, 2, $q$A data automática cria uma tabela oculta por coluna de data; uma dCalendario única é mais leve e flexível.$q$),
  ($q$pbi-time-q2$q$, 3, $q$SAMEPERIODLASTYEAR desloca as datas do contexto exatamente um ano para trás.$q$),
  ($q$pbi-time-q3$q$, 1, $q$SAMEPERIODLASTYEAR equivale a DATEADD(datas, -1, YEAR).$q$),
  ($q$pbi-time-q4$q$, 4, $q$Datas com hora não encontram par exato na dimensão. Separe a data (sem hora) no Power Query.$q$),
  ($q$pbi-time-q5$q$, 1, $q$Sem base de comparação, não existe crescimento percentual; DIVIDE devolve BLANK em vez de erro.$q$),
  ($q$pbi-time-q6$q$, 2, $q$O argumento de fim de ano muda o ponto em que o acumulado recomeça.$q$),
  ($q$pbi-time-q7$q$, 3, $q$DATESINPERIOD devolve as datas de uma janela que termina na última data do contexto e volta 3 meses.$q$),
  ($q$pbi-time-q8$q$, 3, $q$TOTALMTD, TOTALQTD e TOTALYTD acumulam do início do mês, trimestre ou ano até a data do contexto.$q$),
  ($q$pbi-time-q9$q$, 4, $q$Compare período parcial com período parcial: limite as datas à última data com vendas antes de deslocar.$q$),
  ($q$pbi-time-q10$q$, 1, $q$Marcar a tabela garante que as funções de tempo funcionem de forma confiável, mesmo quando o relacionamento não usa uma coluna do tipo data.$q$),
  ($q$pbi-visuals-q1$q$, 2, $q$Ângulos são difíceis de comparar; pizza só funciona com poucas fatias e diferenças claras.$q$),
  ($q$pbi-visuals-q2$q$, 3, $q$Drill down navega níveis (ano > mês); drill through abre uma página de detalhe filtrada.$q$),
  ($q$pbi-visuals-q3$q$, 1, $q$A dispersão mostra correlação entre duas variáveis numéricas, com um ponto por item.$q$),
  ($q$pbi-visuals-q4$q$, 4, $q$A interação padrão é realce ou filtro cruzado; ela pode ser alterada em Editar Interações.$q$),
  ($q$pbi-visuals-q5$q$, 2, $q$Barras codificam valor pelo comprimento; cortar o eixo distorce a proporção percebida.$q$),
  ($q$pbi-visuals-q6$q$, 2, $q$A matriz funciona como uma tabela dinâmica; a tabela é uma lista plana.$q$),
  ($q$pbi-visuals-q7$q$, 4, $q$Indicadores combinados com botões criam navegação, alternância de visões e roteiros de apresentação.$q$),
  ($q$pbi-visuals-q8$q$, 1, $q$Grandezas em escalas diferentes pedem dois eixos: colunas para o valor e linha para o percentual.$q$),
  ($q$pbi-visuals-q9$q$, 1, $q$O filtro Top N é recalculado a cada mudança de contexto, então o ranking se atualiza sozinho.$q$),
  ($q$pbi-visuals-q10$q$, 4, $q$Uma página configurada como dica de ferramenta é exibida no hover, já filtrada pelo item apontado.$q$),
  ($q$pbi-storytelling-q1$q$, 3, $q$Um título-conclusão diz ao leitor o que olhar e o que concluir.$q$),
  ($q$pbi-storytelling-q2$q$, 1, $q$Ele mostra quanto tempo cada visual gasta em consulta DAX, exibição e outros, e permite copiar a consulta para análise.$q$),
  ($q$pbi-storytelling-q3$q$, 2, $q$"Exibir como" simula a visão de uma função ou usuário no próprio Desktop.$q$),
  ($q$pbi-storytelling-q4$q$, 4, $q$Apps separam o ambiente de desenvolvimento do consumo e facilitam distribuir versões estáveis.$q$),
  ($q$pbi-storytelling-q5$q$, 1, $q$Cada visual gera consultas; menos visuais deixam a página mais rápida e mais fácil de entender.$q$),
  ($q$pbi-storytelling-q6$q$, 1, $q$Escolha pela necessidade de atualidade e pelo volume; Importação é o padrão quando possível.$q$),
  ($q$pbi-storytelling-q7$q$, 1, $q$O gateway faz a ponte entre o serviço na nuvem e fontes que estão na rede local.$q$),
  ($q$pbi-storytelling-q8$q$, 2, $q$Modelos duplicados divergem com o tempo; um modelo compartilhado evita "duas versões do faturamento".$q$),
  ($q$pbi-storytelling-q9$q$, 4, $q$Quando tudo é colorido, nada se destaca. Destaque com moderação e de forma consistente.$q$),
  ($q$pbi-storytelling-q10$q$, 1, $q$Filtros sobre colunas são resolvidos pelo motor de armazenamento; FILTER sobre a fato inteira materializa e percorre todas as linhas.$q$),
  ($q$pbi-final-q1$q$, 1, $q$Totais em DAX reavaliam a medida com menos filtros; médias, contagens distintas e percentuais não somam.$q$),
  ($q$pbi-final-q2$q$, 3, $q$No serviço, Visualizadores são filtrados pela RLS; no Desktop você vê tudo, a menos que use "Exibir como".$q$),
  ($q$pbi-final-q3$q$, 2, $q$Fatos de grãos diferentes se comparam pelas dimensões que têm em comum, no grão mais alto que ambas suportam.$q$),
  ($q$pbi-final-q4$q$, 4, $q$Filtrar na origem reduz o volume importado, o tempo de atualização e o tamanho do modelo.$q$),
  ($q$pbi-final-q5$q$, 1, $q$Deslocar o contexto um ano para trás e avaliar o YTD nele dá o acumulado do ano anterior no mesmo ponto.$q$),
  ($q$pbi-final-q6$q$, 1, $q$Cada chave repetida na tabela de pesquisa gera uma linha a mais no resultado. Garanta chaves únicas antes de mesclar.$q$),
  ($q$pbi-final-q7$q$, 3, $q$CALCULATE aceita vários filtros ao mesmo tempo: um de categoria e um de datas deslocadas.$q$),
  ($q$pbi-final-q8$q$, 4, $q$A RLS é aplicada antes de qualquer medida; ALL e REMOVEFILTERS removem filtros do relatório, não as regras de segurança.$q$),
  ($q$pbi-final-q9$q$, 4, $q$CALENDARAUTO varre o modelo inteiro. Para controlar o intervalo, defina início e fim explicitamente.$q$),
  ($q$pbi-final-q10$q$, 2, $q$No modo Importação, o serviço mostra os dados da última atualização bem-sucedida. Confira o histórico de atualização antes de mexer no DAX.$q$),
  ($q$proj-planning-q1$q$, 1, $q$Sem saber qual decisão o projeto apoia, não dá para escolher dados, métricas nem formato de entrega.$q$),
  ($q$proj-planning-q2$q$, 2, $q$Duas áreas com fórmulas diferentes para "cliente ativo" chegam a números diferentes. Definição explícita evita discussões sobre o número em vez da decisão.$q$),
  ($q$proj-planning-q3$q$, 3, $q$Cada "só mais um gráfico" parece pequeno, mas somados atrasam a entrega. Registrar o que está fora do escopo é a defesa.$q$),
  ($q$proj-planning-q4$q$, 1, $q$1,10 / 1,25 = 0,88: a receita por cliente caiu cerca de 12%. Métricas de razão revelam o que o total esconde.$q$),
  ($q$proj-planning-q5$q$, 1, $q$Ela define grupos comparáveis (frete acima/abaixo de R$ 30) e uma métrica observável (taxa de abandono).$q$),
  ($q$proj-planning-q6$q$, 2, $q$20 - 5 = 15% (pontos percentuais) e 20 × 0,95 = 19% (variação relativa). Escrever a meta sem ambiguidade evita discussões quando o resultado chegar.$q$),
  ($q$proj-planning-q7$q$, 1, $q$Sem saber de onde se parte, é impossível dizer se o programa funcionou. A baseline é o "antes" da comparação.$q$),
  ($q$proj-planning-q8$q$, 1, $q$O charter é escrito antes da análise e alinha objetivo, escopo, prazo e pessoas. O código é resultado do trabalho, não parte da abertura.$q$),
  ($q$proj-planning-q9$q$, 3, $q$Quem executa a ação traz contexto sobre o que é viável e precisa entender a recomendação. Mantê-lo informado aumenta a adoção.$q$),
  ($q$proj-planning-q10$q$, 1, $q$Reduzir cancelamento com descontos agressivos pode derrubar a receita por aluno. A métrica de proteção revela esse efeito colateral.$q$),
  ($q$proj-data-q1$q$, 1, $q$O dicionário permite que outra pessoa entenda e reutilize os dados sem precisar perguntar ao autor.$q$),
  ($q$proj-data-q2$q$, 2, $q$Quando um valor do nível "pedido" aparece repetido no nível "item", somar duplica o resultado. Sempre confira a granularidade.$q$),
  ($q$proj-data-q3$q$, 4, $q$Os valores existem (não são nulos), mas estão fora do intervalo plausível: é um problema de validade.$q$),
  ($q$proj-data-q4$q$, 4, $q$O LEFT JOIN mantém todos os clientes; os que não têm venda ficam com as colunas de sales nulas.$q$),
  ($q$proj-data-q5$q$, 2, $q$O tratamento certo depende da causa. O que não pode é a decisão ficar invisível para quem lê a análise.$q$),
  ($q$proj-data-q6$q$, 3, $q$A chave deveria identificar uma única linha. Duplicatas inflam contagens e somas.$q$),
  ($q$proj-data-q7$q$, 2, $q$COUNT(coluna) ignora nulos e COUNT(*) conta todas as linhas; a diferença é o número de nulos. "= NULL" nunca é verdadeiro: use IS NULL.$q$),
  ($q$proj-data-q8$q$, 1, $q$Dados mudam com o tempo. Sem a data da extração, ninguém sabe por que seu número difere do sistema hoje.$q$),
  ($q$proj-data-q9$q$, 4, $q$JOIN com uma tabela de granularidade mais fina multiplica as linhas. Agregue antes de juntar ou some a coluna no nível certo.$q$),
  ($q$proj-data-q10$q$, 4, $q$Um valor "inválido" pode ter significado de negócio. Entender a causa antes de corrigir e documentar a decisão mantém a análise confiável.$q$),
  ($q$proj-analysis-q1$q$, 2, $q$Na exploração você testa muitas coisas; na entrega você mostra só o que ajuda a decisão.$q$),
  ($q$proj-analysis-q2$q$, 3, $q$Totais absolutos favorecem quem é maior. Taxas e métricas normalizadas permitem comparação justa.$q$),
  ($q$proj-analysis-q3$q$, 4, $q$Uma variável de confusão (calor) aumenta as duas coisas. Correlação sozinha não prova causa.$q$),
  ($q$proj-analysis-q4$q$, 1, $q$Uma recomendação acionável tem a evidência, a ação, o responsável implícito e um prazo.$q$),
  ($q$proj-analysis-q5$q$, 2, $q$Quando a média é bem maior que a mediana, há valores extremos à direita. A mediana representa melhor a compra típica.$q$),
  ($q$proj-analysis-q6$q$, 1, $q$Faturamento = quantidade × ticket. Decompor mostra onde está o problema, e o calendário pode explicar parte da variação.$q$),
  ($q$proj-analysis-q7$q$, 4, $q$Ao juntar grupos de tamanhos muito diferentes, o total pode contar outra história. Compare também dentro dos segmentos.$q$),
  ($q$proj-analysis-q8$q$, 3, $q$Concentração indica onde está o valor, mas também um risco. A recomendação boa aproveita e protege, sem cortes precipitados.$q$),
  ($q$proj-analysis-q9$q$, 2, $q$Média de médias ignora o tamanho de cada grupo. Some numerador e denominador antes de dividir.$q$),
  ($q$proj-analysis-q10$q$, 2, $q$Uma métrica fora do padrão é um sinal para investigar (drill-down). Recomendar sem entender a causa pode atacar o problema errado.$q$),
  ($q$proj-dashboard-q1$q$, 4, $q$Um KPI indica se o objetivo está sendo atingido. Métricas de vaidade, como curtidas, raramente guiam decisões.$q$),
  ($q$proj-dashboard-q2$q$, 1, $q$O olho compara comprimentos alinhados com muito mais precisão do que ângulos de fatias.$q$),
  ($q$proj-dashboard-q3$q$, 2, $q$O mesmo dado serve públicos diferentes em níveis diferentes. Conheça quem vai usar antes de desenhar.$q$),
  ($q$proj-dashboard-q4$q$, 3, $q$Números ganham significado com comparação. Adicione variação e meta ao cartão.$q$),
  ($q$proj-dashboard-q5$q$, 4, $q$Cor é um sinal. Se tudo é colorido, nada se destaca. Lembre também de daltonismo: não dependa só de vermelho/verde.$q$),
  ($q$proj-dashboard-q6$q$, 3, $q$Poucos indicadores, bem escolhidos e com contexto, permitem leitura em segundos. Excesso de números dilui a atenção.$q$),
  ($q$proj-dashboard-q7$q$, 2, $q$Dispersão mostra a relação entre duas variáveis numéricas e revela padrões e outliers.$q$),
  ($q$proj-dashboard-q8$q$, 1, $q$O efeito 3D faz as fatias da frente parecerem maiores. Se precisar de partes de um todo, prefira barras ou uma pizza simples com poucas fatias.$q$),
  ($q$proj-dashboard-q9$q$, 4, $q$O título deve dizer o tema, o período e a atualização, para o leitor saber o que está vendo.$q$),
  ($q$proj-dashboard-q10$q$, 4, $q$Painéis são usados quando ajudam uma decisão recorrente. Valide as perguntas com o usuário antes de desenhar.$q$),
  ($q$proj-portfolio-q1$q$, 3, $q$Arquivos listados no .gitignore não entram no staging. Atenção: ele não remove o que já foi commitado.$q$),
  ($q$proj-portfolio-q2$q$, 1, $q$add prepara, commit grava no histórico local e push envia para o repositório remoto.$q$),
  ($q$proj-portfolio-q3$q$, 1, $q$Mensagens descritivas transformam o histórico em documentação: dá para entender o que mudou sem abrir o código.$q$),
  ($q$proj-portfolio-q4$q$, 2, $q$O GitHub bloqueia arquivos acima de 100 MB, e repositórios pesados são ruins de clonar. Documente a origem e mantenha uma amostra.$q$),
  ($q$proj-portfolio-q5$q$, 3, $q$Os repositórios fixados são a vitrine do perfil. Fixe projetos completos com README, não exercícios de curso.$q$),
  ($q$proj-portfolio-q6$q$, 3, $q$git clone baixa o repositório com todo o histórico. git init cria um repositório vazio novo.$q$),
  ($q$proj-portfolio-q7$q$, 2, $q$git status é o painel do repositório: rode antes do add e do commit para conferir o que vai entrar.$q$),
  ($q$proj-portfolio-q8$q$, 1, $q$O .gitignore só vale para arquivos não rastreados. Para dados sensíveis já publicados, é preciso também limpar o histórico.$q$),
  ($q$proj-portfolio-q9$q$, 4, $q$Sem licença, o código fica com todos os direitos reservados. A MIT é simples e permissiva. LGPD é a lei de proteção de dados, não uma licença.$q$),
  ($q$proj-portfolio-q10$q$, 4, $q$Qualidade e clareza vencem quantidade. O recrutador precisa ver rapidamente o que você sabe fazer e com que resultado.$q$),
  ($q$proj-final-q1$q$, 1, $q$Cada etapa depende da anterior; começar pela ferramenta costuma gerar painéis que não respondem nada.$q$),
  ($q$proj-final-q2$q$, 2, $q$Sem experimento, a diferença pode ser autosseleção. Comunique a evidência com o nível de certeza correto.$q$),
  ($q$proj-final-q3$q$, 3, $q$Limitações bem escritas aumentam a credibilidade e evitam que a análise seja usada fora do seu alcance.$q$),
  ($q$proj-final-q4$q$, 4, $q$Recrutadores procuram evidência de raciocínio de negócio e comunicação, não só sintaxe.$q$),
  ($q$proj-final-q5$q$, 1, $q$Intervalos com premissas são honestos e úteis; um piloto reduz a incerteza antes do investimento total.$q$),
  ($q$proj-final-q6$q$, 1, $q$Executivos leem pouco e decidem muito. O resumo executivo entrega a conclusão primeiro.$q$),
  ($q$proj-final-q7$q$, 4, $q$15.000 / 5.000 = 3 meses. Payback é um jeito simples de mostrar à diretoria em quanto tempo o investimento volta.$q$),
  ($q$proj-final-q8$q$, 3, $q$O piloto transforma a estimativa em evidência e permite ajustar a ação antes de escalar.$q$),
  ($q$proj-final-q9$q$, 2, $q$O ciclo se fecha quando a métrica definida no planejamento é monitorada depois da ação.$q$),
  ($q$proj-final-q10$q$, 2, $q$Mostrar intenção (setor, pergunta, decisão) revela raciocínio de negócio, o que diferencia um projeto de um exercício.$q$),
  ($q$en-vocabulary-q1$q$, 2, $q$"Pretend" significa fingir. "Pretender" em português é intend / plan to / be going to.$q$),
  ($q$en-vocabulary-q2$q$, 3, $q$Database é o sistema (Postgres, BigQuery...). Dataset é um conjunto de dados específico, que pode vir de um banco, de um CSV ou de uma API.$q$),
  ($q$en-vocabulary-q3$q$, 2, $q$Library = biblioteca (de código, neste caso). Livraria em inglês é bookstore.$q$),
  ($q$en-vocabulary-q4$q$, 1, $q$Baseline é o ponto de partida/referência: sem ele não dá para medir o efeito de uma mudança.$q$),
  ($q$en-vocabulary-q5$q$, 4, $q$"Data" não tem plural com -s. No inglês de negócios é tratado como incontável ("the data is"); "a piece of data" ou "a data point" para um item.$q$),
  ($q$en-vocabulary-q6$q$, 3, $q$Pull = puxar (trazer as mudanças do repositório remoto). Push = empurrar (enviar as suas). É um par que muitos brasileiros confundem por causa do som.$q$),
  ($q$en-vocabulary-q7$q$, 2, $q$Agenda = pauta da reunião. A "agenda" do dia a dia em inglês é calendar ou schedule. AOB = any other business (outros assuntos).$q$),
  ($q$en-vocabulary-q8$q$, 1, $q$Ad hoc = para um fim específico, pontual, fora da rotina. Análises ad hoc são comuns em times de dados e costumam competir com o trabalho planejado.$q$),
  ($q$en-vocabulary-q9$q$, 3, $q$Sample = amostra. Pedir um sample antes do export completo ajuda a checar formato, colunas e qualidade sem esperar o arquivo inteiro.$q$),
  ($q$en-vocabulary-q10$q$, 1, $q$Benchmark (verbo ou substantivo) = comparar com uma referência ou a própria referência. Diferente de baseline, que é o seu próprio ponto de partida.$q$),
  ($q$en-reading-q1$q$, 2, $q$Optional = não obrigatório. Default = valor usado quando você não informa nenhum.$q$),
  ($q$en-reading-q2$q$, 4, $q$Workaround é um "jeitinho" para contornar o problema enquanto a correção oficial não chega.$q$),
  ($q$en-reading-q3$q$, 1, $q$TL;DR = "too long; didn't read": o resumo para quem não vai ler tudo.$q$),
  ($q$en-reading-q4$q$, 2, $q$"As of" + data/versão = a partir de. Indica quando a mudança passou a valer.$q$),
  ($q$en-reading-q5$q$, 3, $q$"Skipped" = puladas/ignoradas; "due to" = por causa de; "malformed" = em formato inválido. É um aviso, não um erro fatal, mas você perdeu 12 linhas.$q$),
  ($q$en-reading-q6$q$, 3, $q$Case-sensitive = diferencia maiúsculas de minúsculas. O oposto é case-insensitive.$q$),
  ($q$en-reading-q7$q$, 3, $q$Breaking change = mudança que quebra compatibilidade com o código existente. Antes de atualizar, revise onde você usa o recurso.$q$),
  ($q$en-reading-q8$q$, 1, $q$"Returns None if inplace=True": o método altera o objeto no lugar e devolve None. Atribuir o retorno a df apaga a sua referência ao DataFrame.$q$),
  ($q$en-reading-q9$q$, 1, $q$Timed out = o tempo de espera esgotou. Costuma indicar rede, firewall ou servidor fora do ar; senha errada gera "authentication failed".$q$),
  ($q$en-reading-q10$q$, 4, $q$"Closing as a duplicate of" = fechando por ser duplicata de. Acompanhe a issue #482 para saber da correção.$q$),
  ($q$en-emails-q1$q$, 3, $q$"Please find attached..." (ou "I've attached...") é o padrão. "Follow attached" é tradução literal de "segue anexo" e não existe em inglês.$q$),
  ($q$en-emails-q2$q$, 2, $q$"Kind regards" ou "Best regards" são neutros e profissionais. "Cheers" é informal e funciona com colegas próximos.$q$),
  ($q$en-emails-q3$q$, 1, $q$"Loop someone in" = incluir alguém na conversa para que fique a par.$q$),
  ($q$en-emails-q4$q$, 4, $q$"Would you mind + -ing" e "Could you please" suavizam o pedido. Imperativos diretos soam rudes em inglês de trabalho.$q$),
  ($q$en-emails-q5$q$, 2, $q$Reply all só quando a resposta interessa a todos. Um agradecimento vai apenas para quem enviou.$q$),
  ($q$en-emails-q6$q$, 4, $q$"Please advise" = por favor, me oriente/diga como proceder. Pede uma resposta com decisão ou instrução.$q$),
  ($q$en-emails-q7$q$, 3, $q$"As discussed" / "As per our conversation" = conforme conversamos. "Combinar" no sentido de acordar é agree, não combine.$q$),
  ($q$en-emails-q8$q$, 3, $q$Bcc (blind carbon copy) = cópia oculta: ninguém vê os outros destinatários. Também evita uma avalanche de "reply all".$q$),
  ($q$en-emails-q9$q$, 1, $q$Um bom follow-up é educado, lembra o pedido, dá o prazo e o motivo e oferece ajuda ("anything blocking you?"). Sem prazo, o pedido continua sem prioridade.$q$),
  ($q$en-emails-q10$q$, 2, $q$Responder na thread mantém a conversa organizada e não notifica o canal inteiro. @channel é para avisos que realmente interessam a todos.$q$),
  ($q$en-meetings-q1$q$, 3, $q$A diferença absoluta entre taxas é 2 percentage points; a variação relativa é (12-10)/10 = 20%.$q$),
  ($q$en-meetings-q2$q$, 1, $q$Plateau = estabilizar num patamar. Skyrocket = disparar; plummet = despencar; peak = atingir o pico.$q$),
  ($q$en-meetings-q3$q$, 4, $q$Reconhecer, não inventar e se comprometer com um retorno ("get back to you") com prazo mostra profissionalismo.$q$),
  ($q$en-meetings-q4$q$, 2, $q$"On track" = no caminho certo, dentro do prazo. O oposto é "behind schedule" ou "off track".$q$),
  ($q$en-meetings-q5$q$, 1, $q$"As you can see on this slide" + a mensagem principal guia a atenção da audiência. Em inglês, gráfico é "chart" ou "graph"; "graphic" é outra coisa.$q$),
  ($q$en-meetings-q6$q$, 1, $q$Touch base = fazer um contato rápido para alinhar/atualizar. Parecido com "check in" ou "catch up".$q$),
  ($q$en-meetings-q7$q$, 3, $q$YoY = year over year. MoM = month over month; YTD = year to date (acumulado no ano).$q$),
  ($q$en-meetings-q8$q$, 3, $q$Elaborate on = desenvolver, detalhar. Responda com o porquê ou um exemplo concreto.$q$),
  ($q$en-meetings-q9$q$, 3, $q$In line with = em linha com, de acordo com. Acima seria "beat/exceeded expectations"; abaixo, "fell short of/missed expectations".$q$),
  ($q$en-meetings-q10$q$, 3, $q$Spike = pico súbito e curto. Dip = queda pequena e temporária; plateau = estabilização; decline = queda gradual.$q$)
on conflict (question_id) do update set correct_index = excluded.correct_index, explanation = excluded.explanation;

insert into private.exam_answers (question_id, correct_index, explanation) values
  ($q$en-grammar-q1$q$, 2, $q$Com marcadores de tempo encerrado (yesterday, last week, in 2024) usa-se past simple.$q$),
  ($q$en-grammar-q2$q$, 4, $q$For + duração (for three years); since + ponto de início (since 2023).$q$),
  ($q$en-grammar-q3$q$, 1, $q$Segunda condicional: if + past simple, would + verbo. Usada para situações hipotéticas.$q$),
  ($q$en-grammar-q4$q$, 3, $q$Affect é o verbo (afetar); effect é o substantivo (efeito): "the effect of the change".$q$),
  ($q$en-grammar-q5$q$, 4, $q$Be + particípio passado: is validated. Sem o "be" ou sem o particípio, a frase quebra.$q$),
  ($q$en-grammar-q6$q$, 2, $q$Fewer para contáveis (errors, rows, users); less para incontáveis (memory, time, data).$q$),
  ($q$en-grammar-q7$q$, 1, $q$Many com substantivos contáveis no plural (rows); much com incontáveis (how much data, how much time).$q$),
  ($q$en-grammar-q8$q$, 4, $q$Should have + particípio = deveria ter feito (e não fez). Usado para críticas ou arrependimentos sobre o passado.$q$),
  ($q$en-grammar-q9$q$, 4, $q$Em perguntas diretas, o auxiliar vem antes do sujeito: Where IS the file stored? Em perguntas indiretas a ordem volta ao normal: "Do you know where the file is stored?"$q$),
  ($q$en-grammar-q10$q$, 1, $q$Its = possessivo (dele/dela); it's = it is. "Its index" e "it's (it is) much slower".$q$),
  ($q$en-interview-q1$q$, 2, $q$Perguntas sobre expectativas, time e desafios mostram interesse genuíno. Não ter nenhuma pergunta passa desinteresse.$q$),
  ($q$en-interview-q2$q$, 2, $q$Contextualize o time, mas deixe claro o que você fez. O entrevistador avalia você, não o time.$q$),
  ($q$en-interview-q3$q$, 1, $q$Uma faixa baseada em pesquisa de mercado, com abertura para discutir o pacote completo, é clara sem fechar portas.$q$),
  ($q$en-interview-q4$q$, 4, $q$Afirmações genéricas não convencem. Um exemplo concreto com resultado mostra a qualidade sem precisar dizer o adjetivo.$q$),
  ($q$en-interview-q5$q$, 3, $q$Pedir para reformular ou confirmar o entendimento é natural e profissional, até entre nativos.$q$),
  ($q$en-interview-q6$q$, 1, $q$Fraqueza real, não crítica para a vaga, com o que você está fazendo para melhorar. Clichês como "perfectionist" soam ensaiados.$q$),
  ($q$en-interview-q7$q$, 3, $q$Foque no que você busca, não no que você quer evitar. Nunca critique o empregador atual na entrevista.$q$),
  ($q$en-interview-q8$q$, 1, $q$"Walk me through" = me explique passo a passo. Estruture como um STAR e destaque suas decisões e o impacto.$q$),
  ($q$en-interview-q9$q$, 1, $q$Notice period = aviso prévio. Exemplo de resposta: "I need to give 30 days' notice, so I could start in early November."$q$),
  ($q$en-interview-q10$q$, 3, $q$Um follow-up curto, enviado no mesmo dia, que agradece, cita um ponto específico da conversa e reforça o interesse deixa uma ótima impressão.$q$),
  ($q$en-final-q1$q$, 4, $q$Agradecer, investigar a causa (definições, filtros, datas) e dar um prazo de retorno é a resposta profissional.$q$),
  ($q$en-final-q2$q$, 1, $q$"Must not" = proibição. Cuidado: "don't have to" significa "não precisa", que é bem diferente.$q$),
  ($q$en-final-q3$q$, 2, $q$"Increase by" + variação e "compared to" / "from... to" para o período de comparação.$q$),
  ($q$en-final-q4$q$, 3, $q$"Could you confirm whether..." é educado e específico sobre o que você precisa.$q$),
  ($q$en-final-q5$q$, 2, $q$Honestidade + raciocínio estruturado mostram como você pensa, que é o que o entrevistador quer avaliar.$q$),
  ($q$en-final-q6$q$, 4, $q$"Walk us through" = explicar passo a passo. Tenha um slide de apoio (appendix) com fontes, definições e limitações para essa pergunta.$q$),
  ($q$en-final-q7$q$, 3, $q$Scope creep = crescimento gradual e não controlado do escopo. Kickoff é a reunião de início; sign-off é a aprovação formal.$q$),
  ($q$en-final-q8$q$, 3, $q$Sign-off = aprovação formal. "Externally" = fora da empresa.$q$),
  ($q$en-final-q9$q$, 2, $q$"Keep you posted" = manter você atualizado. Depois de dizer isso, mande de fato as atualizações.$q$),
  ($q$en-final-q10$q$, 2, $q$Primeira condicional (possibilidade real): if + presente simples (approves), will + verbo (will start). Nunca "will" na oração com if.$q$),
  ($q$car-github-q1$q$, 4, $q$O histórico guarda todas as versões. A primeira ação é invalidar o segredo; limpar o histórico vem depois.$q$),
  ($q$car-github-q2$q$, 1, $q$O .gitignore evita que segredos e arquivos pesados ou gerados sejam versionados por engano.$q$),
  ($q$car-github-q3$q$, 2, $q$Commits vazios para "pintar o gráfico" não enganam ninguém. Qualidade e clareza importam mais.$q$),
  ($q$car-github-q4$q$, 3, $q$O commit é local. Sem push, o GitHub não vê a mudança.$q$),
  ($q$car-github-q5$q$, 4, $q$O README é a porta de entrada do projeto. Quem lê precisa entender o porquê, o como e o resultado.$q$),
  ($q$car-github-q6$q$, 3, $q$O fork vive no GitHub, na sua conta; o clone é a cópia local para trabalhar. É comum fazer fork e depois clonar o seu fork.$q$),
  ($q$car-github-q7$q$, 2, $q$Repositórios privados só são vistos por quem você convida. Portfólio tem que estar público (sem segredos nem dados sensíveis).$q$),
  ($q$car-github-q8$q$, 1, $q$Com pip install -r requirements.txt, qualquer pessoa instala as dependências e roda o projeto do mesmo jeito.$q$),
  ($q$car-github-q9$q$, 4, $q$Publicar dados pessoais expõe pessoas e pode violar a LGPD. O portfólio prova método, não exige dados reais identificáveis.$q$),
  ($q$car-github-q10$q$, 4, $q$git status é o painel do momento: confira antes do add e do commit para não versionar nada por engano.$q$),
  ($q$car-resume-q1$q$, 4, $q$Muitas empresas usam ATS. Se ele não consegue ler o currículo, a candidatura nem chega a um humano.$q$),
  ($q$car-resume-q2$q$, 1, $q$Mostre a prova concreta. Exagerar o nível cai na primeira pergunta técnica.$q$),
  ($q$car-resume-q3$q$, 2, $q$Currículo moderno foca em competências. Dados pessoais sensíveis não ajudam na avaliação.$q$),
  ($q$car-resume-q4$q$, 3, $q$Projetos bem descritos substituem a experiência que ainda falta.$q$),
  ($q$car-resume-q5$q$, 4, $q$O conteúdo é verdadeiro em todas as versões; muda a ênfase e o vocabulário.$q$),
  ($q$car-resume-q6$q$, 1, $q$Muitas empresas testam o inglês na entrevista. Ser específico evita surpresas e ainda mostra o que você já domina.$q$),
  ($q$car-resume-q7$q$, 4, $q$O resumo diz o cargo-alvo, as ferramentas, o diferencial e o domínio de negócio em 2 ou 3 linhas.$q$),
  ($q$car-resume-q8$q$, 3, $q$Uma página é pouco espaço: cursos complementam, projetos provam. Priorize o que a vaga pede.$q$),
  ($q$car-resume-q9$q$, 2, $q$O ATS mostra o texto extraído a quem avalia. Palavras-chave devem estar visíveis e ligadas a experiências reais.$q$),
  ($q$car-resume-q10$q$, 2, $q$O ATS e o recrutador buscam o termo da vaga. Sigla e nome por extenso cobrem as duas formas de busca.$q$),
  ($q$car-linkedin-q1$q$, 1, $q$Indicações aceleram e reduzem o risco de contratação. Rede de contatos é um canal real de vagas.$q$),
  ($q$car-linkedin-q2$q$, 2, $q$Um "não agora" é o começo de uma relação. Educação e constância deixam você na lista para a próxima vaga.$q$),
  ($q$car-linkedin-q3$q$, 3, $q$Definir cargos e locais faz os recrutadores certos encontrarem você.$q$),
  ($q$car-linkedin-q4$q$, 4, $q$Uma recomendação específica de quem viu seu trabalho vale mais que dez genéricas.$q$),
  ($q$car-linkedin-q5$q$, 1, $q$Constância vence volume. Um post semanal sobre seus projetos cria memória nos recrutadores.$q$),
  ($q$car-linkedin-q6$q$, 2, $q$Preparação mostra respeito pelo tempo do outro e torna a conversa útil, o que abre portas para indicações futuras.$q$),
  ($q$car-linkedin-q7$q$, 1, $q$Comentários com conteúdo fazem a pessoa e a rede dela conhecerem você, muitas vezes antes de um convite.$q$),
  ($q$car-linkedin-q8$q$, 4, $q$Perfis com foto transmitem mais confiança. A capa é um espaço extra para comunicar o que você faz.$q$),
  ($q$car-linkedin-q9$q$, 3, $q$A experiência anterior traz conhecimento de negócio. Mostrar o lado analítico dela é honesto e conta a seu favor.$q$),
  ($q$car-linkedin-q10$q$, 1, $q$Vagas abertas recebem centenas de candidaturas. Um contato educado e específico faz seu perfil ser olhado por uma pessoa.$q$),
  ($q$car-technical-q1$q$, 3, $q$Entrevistadores avaliam raciocínio. Mostrar o caminho vale mais que um palpite.$q$),
  ($q$car-technical-q2$q$, 4, $q$Clássica de entrevista: a ordem lógica é FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.$q$),
  ($q$car-technical-q3$q$, 1, $q$Diferenças pequenas com amostras pequenas podem ser ruído.$q$),
  ($q$car-technical-q4$q$, 2, $q$A mediana depende da posição, não do tamanho dos valores extremos.$q$),
  ($q$car-technical-q5$q$, 3, $q$Clarificar o problema evita resolver a pergunta errada e mostra senioridade.$q$),
  ($q$car-technical-q6$q$, 1, $q$Antes de agregar, confira a granularidade do resultado. Valores do nível do pedido devem ser somados antes do JOIN ou em uma subconsulta.$q$),
  ($q$car-technical-q7$q$, 4, $q$Pergunta clássica: NULLs não entram em COUNT(coluna). Para contar valores únicos, use COUNT(DISTINCT coluna).$q$),
  ($q$car-technical-q8$q$, 3, $q$Não existe regra única. O entrevistador quer ver que você investiga a causa e avalia o efeito da escolha nas conclusões.$q$),
  ($q$car-technical-q9$q$, 2, $q$Percentis mostram a distribuição. O P90 indica a experiência dos casos mais lentos, que a média costuma esconder.$q$),
  ($q$car-technical-q10$q$, 2, $q$Consulta que roda não é consulta correta. Mostrar o hábito de validar é um dos sinais mais fortes em uma entrevista técnica.$q$),
  ($q$car-behavioral-q1$q$, 4, $q$Autoconhecimento e plano de melhoria é o que a pergunta avalia.$q$),
  ($q$car-behavioral-q2$q$, 1, $q$Um pitch curto e estruturado abre a conversa sem cansar.$q$),
  ($q$car-behavioral-q3$q$, 2, $q$Resolver conflitos com dados e colaboração é exatamente o que se espera de um analista.$q$),
  ($q$car-behavioral-q4$q$, 3, $q$Um agradecimento breve reforça o interesse e deixa uma boa última impressão.$q$),
  ($q$car-behavioral-q5$q$, 4, $q$Dados é trabalho com pessoas: áreas de negócio, engenharia e liderança.$q$),
  ($q$car-behavioral-q6$q$, 1, $q$Pesquisa prévia mostra interesse real e ajuda a construir a ponte entre você e a vaga.$q$),
  ($q$car-behavioral-q7$q$, 4, $q$Um banco de histórias cobre a maioria das perguntas e soa natural, ao contrário de respostas decoradas.$q$),
  ($q$car-behavioral-q8$q$, 3, $q$Clareza vale mais que sotaque perfeito. Ensaiar as histórias principais em inglês reduz o nervosismo.$q$),
  ($q$car-behavioral-q9$q$, 2, $q$Problemas técnicos evitáveis roubam tempo e atenção. A preparação deixa você focado na conversa.$q$),
  ($q$car-behavioral-q10$q$, 2, $q$Falar mal do empregador atual preocupa o entrevistador. Mostre para onde você vai, não só do que está fugindo.$q$),
  ($q$car-final-q1$q$, 2, $q$Qualidade e aderência aumentam a taxa de resposta mais que volume cego.$q$),
  ($q$car-final-q2$q$, 3, $q$A etapa seguinte quase sempre discute a solução. Entregue o que você consegue explicar.$q$),
  ($q$car-final-q3$q$, 4, $q$Transparência sobre prazos é comum e respeitosa com as duas empresas.$q$),
  ($q$car-final-q4$q$, 1, $q$Cada processo é um dado. Quem aprende com o funil melhora a próxima tentativa.$q$),
  ($q$car-final-q5$q$, 2, $q$O valor mensal bruto engana. Compare o pacote anual líquido e o que cada vaga oferece de crescimento.$q$),
  ($q$car-final-q6$q$, 2, $q$Descrições de vaga são ideais, não regras rígidas. Projetos e aderência ao resto compensam parte do tempo pedido.$q$),
  ($q$car-final-q7$q$, 1, $q$Testes devem ser proporcionais. Perguntar o escopo é profissional e ajuda você a investir bem o seu tempo.$q$),
  ($q$car-final-q8$q$, 4, $q$Cobrança de taxa, pedido de dados bancários cedo demais ou contato só por mensagem com promessa fácil são sinais típicos de golpe.$q$),
  ($q$car-final-q9$q$, 3, $q$O mercado de dados é pequeno. Encerrar processos com educação preserva relações e futuras oportunidades.$q$),
  ($q$car-final-q10$q$, 1, $q$O contrato de experiência tem limite de 90 dias (pode ser prorrogado uma vez dentro desse limite). É o período em que empresa e pessoa avaliam a relação.$q$)
on conflict (question_id) do update set correct_index = excluded.correct_index, explanation = excluded.explanation;

update public.bosses set archived_at = now() where archived_at is null and id <> all (array[$q$the-archivist$q$, $q$valdris$q$, $q$the-order-knight$q$, $q$the-merchant$q$, $q$the-gatekeeper$q$, $q$the-alchemist$q$, $q$the-chronos$q$, $q$the-hydra$q$, $q$the-cartographer$q$, $q$the-oracle$q$, $q$the-counselor$q$, $q$the-sovereign$q$, $q$the-sovereign-nightmare$q$, $q$serpent-of-indentation$q$, $q$column-golem$q$, $q$sieve-witch$q$, $q$knight-of-order$q$, $q$aggregator-automaton$q$, $q$swamp-wraith$q$, $q$two-faced-mask$q$, $q$sap-serpent$q$, $q$loom-golem$q$, $q$python-final-boss$q$, $q$python-final-nightmare$q$, $q$pbi-the-architect$q$, $q$pbi-the-alchemist$q$, $q$pbi-the-abacus$q$, $q$pbi-the-warden$q$, $q$pbi-the-chronomancer$q$, $q$pbi-the-mirage$q$, $q$pbi-the-herald$q$, $q$powerbi-final-boss$q$, $q$powerbi-final-nightmare$q$, $q$proj-scope-wraith$q$, $q$proj-corrupted-ledger$q$, $q$proj-insight-automaton$q$, $q$proj-vanity-mask$q$, $q$portfolio-boss$q$, $q$portfolio-boss-nightmare$q$, $q$project-final-boss$q$, $q$project-final-nightmare$q$, $q$en-lexicon-wraith$q$, $q$en-changelog-golem$q$, $q$en-inbox-serpent$q$, $q$en-boardroom-mask$q$, $q$en-syntax-automaton$q$, $q$en-behavioral-witch$q$, $q$interview-boss$q$, $q$interview-boss-nightmare$q$, $q$the-empty-profile$q$, $q$the-ats-sentinel$q$, $q$the-silent-network$q$, $q$the-whiteboard-wraith$q$, $q$the-mirror-witch$q$, $q$career-final-boss$q$, $q$career-final-nightmare$q$]::text[]);
insert into public.bosses (id, stage_id, name, epithet, theme, description, lore, problem, art_key, dataset_id, difficulty, max_hp, xp_reward, coin_reward, kind, context, requires_boss_id, archived_at) values
  ($q$the-archivist$q$, $q$sql-select$q$, $q$O Arquivista$q$, $q$Guardião dos Registros Adormecidos$q$, $q$SELECT / colunas calculadas / DISTINCT$q$, $q$Um espectro feito de fichas antigas. Ele só devolve a memória do reino a quem pede exatamente o que precisa.$q$, $q$O Arquivista guardou cada registro do reino enquanto todos dormiam. Ele não tolera SELECT * nem colunas sem nome: para ele, uma pergunta mal feita é um insulto aos arquivos.$q$, $q$O Arquivista vai reabrir os arquivos, mas exige provas de que você sabe ler cada tabela.

Ele quer:
• o nome de cada produto (por product_id);
• o preço de cada produto com 10% de desconto da feira de inverno (por product_id);
• a lista das categorias de produtos, sem repetição (uma coluna só);
• a cidade de cada loja (por store_id);
• a loja de cada vendedor (por seller_id).

Envie quantas consultas quiser. Cada informação correta causa dano.$q$, $q$wraith:sql:SEL$q$, $q$kingdom$q$, $q$easy$q$, 100, 200, 80, $q$sql$q$, null, null, null),
  ($q$valdris$q$, $q$sql-filters$q$, $q$Valdris$q$, $q$O Golem da Peneira$q$, $q$WHERE / AND / OR / IN / BETWEEN / LIKE / IS NULL$q$, $q$Um golem de pedra que deixa passar só o que é pedido. Um filtro errado e ele esmaga o relatório inteiro.$q$, $q$Valdris foi construído para guardar o portão das listas. Ele aceita listas perfeitas e devolve, com um rugido, as que têm uma linha a mais ou a menos.$q$, $q$Valdris exige cinco listas exatas. Cada lista deve ter UMA coluna só, com o id pedido.

1. sale_id das vendas da loja 3 com total acima de 500.
2. customer_id dos clientes sem cidade registrada.
3. product_id dos produtos da categoria 'Artefatos' ou com preço unitário abaixo de 30.
4. sale_id das vendas feitas em março de 2026.
5. customer_id dos clientes cujo nome começa com a letra 'M' ou 'O'.

A ordem das linhas não importa, mas nenhuma pode faltar ou sobrar.$q$, $q$golem:sql:WHR$q$, $q$kingdom$q$, $q$easy$q$, 100, 200, 80, $q$sql$q$, null, null, null),
  ($q$the-order-knight$q$, $q$sql-order-by$q$, $q$Sir Ordem$q$, $q$O Cavaleiro das Fileiras$q$, $q$ORDER BY / LIMIT / top N$q$, $q$Um cavaleiro que só respeita quem sabe quem vem primeiro. Ele testa rankings, não listas.$q$, $q$Sir Ordem organiza os torneios do reino. Para ele, um ranking sem critério de desempate é uma traição.$q$, $q$Sir Ordem quer cinco rankings. Cada resposta é uma lista de UMA coluna com os ids; a ordem das linhas não importa, mas o conjunto precisa ser exatamente o top pedido.

1. product_id dos 3 produtos mais caros.
2. sale_id das 4 vendas de maior total.
3. seller_id dos 2 vendedores contratados mais recentemente.
4. customer_id dos 3 clientes mais antigos (data de cadastro).
5. sale_id das 5 vendas de menor total feitas em junho de 2026.$q$, $q$knight:sql:TOP$q$, $q$kingdom$q$, $q$easy$q$, 100, 210, 85, $q$sql$q$, null, null, null),
  ($q$the-merchant$q$, $q$sql-group-by$q$, $q$The Merchant$q$, $q$Senhor das Caravanas$q$, $q$GROUP BY / agregações$q$, $q$Um mercador ancestral que pesa cada moeda do reino. Ele só respeita quem consegue transformar milhares de transações em decisões.$q$, $q$Dizem que The Merchant nunca leu uma venda individual. Ele enxerga o reino em totais, médias e tendências, e devora aventureiros que se perdem nos detalhes.$q$, $q$O Mestre Comerciante precisa decidir quais lojas recebem a próxima caravana de mercadorias.

Para cada loja (identificada por store_id), ele quer entender:
• quanto a loja faturou no total;
• quanto vale, em média, uma compra típica nessa loja;
• quantos clientes diferentes ela atendeu;
• quanto ela faturou a partir de 1º de abril de 2026, quando a nova rota comercial foi aberta.

Ele também quer um segundo relatório, por produto (product_id), dizendo quantas unidades de cada produto saíram das prateleiras.

Você pode enviar mais de uma consulta. Cada informação correta causa dano ao boss. Valores monetários podem ter qualquer número de casas decimais: o reino arredonda para 2.$q$, $q$merchant$q$, $q$kingdom$q$, $q$medium$q$, 100, 250, 100, $q$sql$q$, null, null, null),
  ($q$the-gatekeeper$q$, $q$sql-join$q$, $q$The Gatekeeper$q$, $q$Guardião dos Arquivos Partidos$q$, $q$JOIN$q$, $q$Uma sentinela de pedra que guarda a ponte entre os arquivos do Norte e do Sul. Ela só abre o portão para quem reconstrói as relações perdidas.$q$, $q$Quando a Grande Corrupção partiu os registros do reino, o Norte guardou os ids dos clientes e o Sul guardou apenas códigos antigos. The Gatekeeper nasceu dessa ruptura e se alimenta de relações quebradas.$q$, $q$Duas regiões do reino perderam a ligação entre clientes e pedidos.

• O arquivo do Norte (north_orders) ainda sabe o customer_id de cada pedido.
• O arquivo do Sul (south_orders) só guardou um código antigo do cliente (client_code).
• O cadastro (customers) liga cada cliente à sua cidade, e cada cidade pertence a uma região.

O conselho do reino precisa de uma visão única por cliente (customer_id):
• a região onde o cliente mora (nome da região);
• quanto ele gastou nos pedidos do Norte;
• quanto ele gastou nos pedidos do Sul;
• quanto ele gastou no total, somando as duas regiões.
Todo cliente do cadastro deve aparecer, mesmo quem não comprou em alguma região (use 0 ou vazio).

Além disso, o tesoureiro desconfia que existem pedidos do Sul cujo código de cliente não existe mais no cadastro. Liste order_id e client_code desses pedidos.$q$, $q$gatekeeper$q$, $q$gatekeeper$q$, $q$hard$q$, 100, 250, 100, $q$sql$q$, null, null, null),
  ($q$the-alchemist$q$, $q$sql-case$q$, $q$A Alquimista$q$, $q$Senhora das Lacunas$q$, $q$CASE WHEN / COALESCE / NULLIF / contagem condicional$q$, $q$Ela transforma dados crus em categorias e faz o vazio explodir nas mãos de quem não o respeita.$q$, $q$A Alquimista coleciona NULLs como outros colecionam gemas. Cada lacuna esconde uma armadilha: uma média que mente, uma contagem que some, um rótulo que não aparece.$q$, $q$A Alquimista propõe cinco transmutações. Todas devem trazer a chave pedida ao lado do valor.

• Por loja (store_id): quantas vendas foram "grandes" (total de 500 ou mais). Lojas sem venda grande teriam 0.
• Por cliente (customer_id): a cidade do cliente, com 'Não informada' quando estiver vazia.
• Por devolução (return_id): o motivo, com 'Sem motivo' quando estiver vazio.
• Por categoria (category): quantos produtos são "caros" (preço unitário acima de 150).
• Por nível (tier): o percentual de clientes sem cidade registrada (0 a 100).$q$, $q$witch:sql:NUL$q$, $q$kingdom$q$, $q$medium$q$, 100, 240, 95, $q$sql$q$, null, null, null),
  ($q$the-chronos$q$, $q$sql-dates$q$, $q$Chronos$q$, $q$O Dragão do Calendário$q$, $q$Datas: DATE_TRUNC / EXTRACT / intervalos / períodos$q$, $q$Um dragão que devora quem confunde dia, mês e trimestre. Cada escama é um carimbo de data.$q$, $q$Chronos dorme sobre o calendário do reino. Quem soma meses errados ou esquece um fim de semana vira cinza antes do próximo trimestre.$q$, $q$Chronos quer a linha do tempo do reino.

• Por mês (mes, no formato 'YYYY-MM'): o faturamento total.
• Por vendedor (seller_id): a data da primeira venda.
• Por vendedor (seller_id): quantos dias se passaram entre a primeira e a última venda.
• Por loja (store_id): quantas vendas aconteceram em fins de semana (sábado ou domingo).
• Por loja (store_id): o faturamento do 2º trimestre de 2026 (abril a junho).$q$, $q$dragon:sql:T+$q$, $q$kingdom$q$, $q$medium$q$, 100, 250, 100, $q$sql$q$, null, null, null),
  ($q$the-hydra$q$, $q$sql-subqueries$q$, $q$A Hidra Aninhada$q$, $q$Cada cabeça esconde outra consulta$q$, $q$Subqueries / IN / EXISTS / correlacionadas$q$, $q$Corte uma cabeça e outra pergunta nasce dentro dela. Só vence quem pensa em camadas.$q$, $q$A Hidra vive no fundo do poço das consultas. Suas cabeças respondem umas às outras: a média de um grupo, a existência de um registro, a ausência de outro.$q$, $q$A Hidra tem cinco cabeças.

1. Lista (uma coluna, product_id): produtos com preço unitário acima da média de preço de todos os produtos.
2. Lista (uma coluna, customer_id): clientes que nunca compraram nada.
3. Lista (uma coluna, seller_id): vendedores que venderam pelo menos um produto da categoria 'Artefatos'.
4. Por loja (store_id): quantas vendas da loja ficaram acima do ticket médio da PRÓPRIA loja.
5. Por cliente (customer_id): o gasto total, mas só para os clientes cujo gasto total supera a média de gasto entre os clientes que compraram.$q$, $q$serpent:sql:IN$q$, $q$kingdom$q$, $q$medium$q$, 100, 260, 100, $q$sql$q$, null, null, null),
  ($q$the-cartographer$q$, $q$sql-cte$q$, $q$O Cartógrafo$q$, $q$Autômato dos Mapas em Camadas$q$, $q$CTE / WITH / consultas em etapas$q$, $q$Uma máquina que desenha o reino em camadas. Ela exige que cada etapa do raciocínio tenha nome.$q$, $q$O Cartógrafo não aceita consultas em um bloco só. Cada mapa dele é feito de camadas nomeadas: primeiro o terreno, depois as estradas, por fim as cidades.$q$, $q$O Cartógrafo quer cinco mapas. Construa cada um em etapas (CTEs ajudam muito).

• Por loja (store_id): a participação da loja no faturamento total do reino, em % (0 a 100).
• Por vendedor (seller_id): a diferença entre o faturamento do vendedor e a média de faturamento dos vendedores da MESMA loja.
• Por categoria (category): o product_id do produto de maior faturamento da categoria.
• Por mês (mes, 'YYYY-MM'): quantos clientes fizeram a PRIMEIRA compra naquele mês.
• Por região (region): o faturamento médio por loja da região.$q$, $q$automaton:sql:WITH$q$, $q$kingdom$q$, $q$medium$q$, 100, 270, 105, $q$sql$q$, null, null, null),
  ($q$the-oracle$q$, $q$sql-window-functions$q$, $q$The Oracle$q$, $q$Vidente das Linhas do Tempo$q$, $q$WINDOW FUNCTIONS$q$, $q$Uma figura encapuzada que observa todas as linhas do tempo ao mesmo tempo. Ela vê cada venda e, ao mesmo tempo, o todo ao qual ela pertence.$q$, $q$The Oracle nunca agrupa. Ela enxerga cada registro sem perder de vista a janela que o cerca: o que veio antes, o que vem depois e o peso de cada momento no destino de quem o viveu.$q$, $q$O gerente do reino quer analisar o desempenho dos vendedores sem perder o detalhe de cada venda.

Para cada venda (sale_id), ele quer ver:
• o valor da venda (total);
• o total vendido pelo vendedor dessa venda, considerando todas as vendas dele;
• a posição da venda entre as vendas do mesmo vendedor (1 = venda de maior valor);
• o valor da venda anterior do mesmo vendedor, em ordem cronológica;
• a diferença entre a venda atual e a anterior;
• o percentual que a venda representa no total do vendedor (de 0 a 100).

Na primeira venda de cada vendedor não existe venda anterior: deixe vazio (NULL) ou 0 na venda anterior e na diferença.
O resultado deve ter uma linha por venda.$q$, $q$oracle$q$, $q$kingdom$q$, $q$hard$q$, 100, 300, 120, $q$sql$q$, null, null, null),
  ($q$the-counselor$q$, $q$sql-business$q$, $q$O Conselheiro$q$, $q$A Máscara do Conselho$q$, $q$SQL de negócio: KPIs, taxas, crescimento$q$, $q$Atrás da máscara, um estrategista que não aceita números sem significado. Ele pergunta o que importa para o negócio.$q$, $q$O Conselheiro sobreviveu a três reis porque nunca levou ao trono um número que não soubesse explicar. Ele não quer consultas: quer indicadores.$q$, $q$O Conselho quer o painel de indicadores do semestre.

• Por loja (store_id): a taxa de devolução, em % (vendas da loja que tiveram devolução / vendas da loja x 100).
• Por loja (store_id): o faturamento líquido (soma dos totais menos a soma dos reembolsos das devoluções da loja).
• Por nível (tier): o faturamento por cliente comprador (faturamento do nível / clientes do nível que compraram).
• Por categoria (category): o crescimento do 2º trimestre sobre o 1º, em % ((Q2 - Q1) / Q1 x 100).
• Por loja (store_id): o crescimento de junho sobre maio, em %.

Cuidado com JOINs que multiplicam linhas: o Conselheiro confere os totais.$q$, $q$mask:sql:KPI$q$, $q$kingdom$q$, $q$hard$q$, 100, 290, 110, $q$sql$q$, null, null, null),
  ($q$the-sovereign$q$, $q$sql-final-boss$q$, $q$O Soberano dos Registros$q$, $q$Rei Final do SQL Kingdom$q$, $q$Tudo: agregações, JOINs, CTEs, window functions e negócio$q$, $q$O guardião do trono. Ele reúne o poder de todos os bosses do reino em uma única batalha.$q$, $q$O Soberano foi o primeiro analista do reino e o último a ver os registros antes do grande apagão. Ele só entrega a coroa a quem consegue responder, sozinho, às perguntas que derrubaram todos os outros.$q$, $q$O Soberano exige o relatório definitivo do reino. Nenhuma dica de técnica: só perguntas de negócio.

• Por loja (store_id): o seller_id do vendedor campeão (maior faturamento na loja).
• Por mês (mes, 'YYYY-MM'): o faturamento acumulado do semestre até aquele mês (inclusive).
• Por cliente (customer_id), entre os que compraram: em quantos meses diferentes o cliente comprou.
• Por produto (product_id): a classe da curva ABC (Pareto) por faturamento. Ordene os produtos do maior para o menor faturamento e calcule o percentual acumulado ANTES de cada produto: classe 'A' se esse acumulado anterior for menor que 80%, 'B' se for menor que 95%, e 'C' nos outros casos.
• Por loja (store_id): o percentual de clientes da loja que compraram nela 2 vezes ou mais (0 a 100).$q$, $q$dragon:final:SQL$q$, $q$kingdom$q$, $q$hard$q$, 100, 500, 200, $q$sql$q$, null, null, null),
  ($q$the-sovereign-nightmare$q$, $q$sql-final-boss$q$, $q$O Soberano Desperto$q$, $q$Pesadelo do SQL Kingdom$q$, $q$Receita líquida, janelas móveis, rankings e aquisição de clientes$q$, $q$O Soberano voltou do apagão sem coroa e sem paciência. Ele cobra o relatório de diretoria, sem nenhuma pista.$q$, $q$Derrotado uma vez, o Soberano mergulhou nos registros esquecidos: devoluções, clientes que só passaram uma vez e vendedores que ninguém comparou. Agora ele só cai diante de quem domina o reino inteiro.$q$, $q$O conselho quer o relatório de diretoria. Não há dicas no Modo Pesadelo.

• Por loja (store_id): a participação da loja na receita LÍQUIDA total do reino, em % (0 a 100). Receita líquida = total da venda menos o reembolso da devolução, quando houver.
• Por mês (mes, 'YYYY-MM'): a média móvel de 3 meses do faturamento (o mês atual e até 2 meses anteriores disponíveis).
• Por cliente (customer_id), entre os que compraram: quantos dias se passaram entre a primeira e a última compra.
• Por vendedor (seller_id): a posição dele no ranking de faturamento DENTRO da própria loja (1 = maior faturamento; use RANK).
• Por categoria de produto (category): o percentual do faturamento que veio de clientes do tier 'ouro' (0 a 100).
• Por loja (store_id), todas as 6 lojas: quantos clientes fizeram a PRIMEIRA compra do reino naquela loja (se dois registros empatarem na data, vale o de menor sale_id). Lojas sem nenhum cliente conquistado aparecem com 0.$q$, $q$dragon:nightmare:SQL$q$, $q$kingdom$q$, $q$hard$q$, 150, 800, 300, $q$sql$q$, null, $q$the-sovereign$q$, null),
  ($q$serpent-of-indentation$q$, $q$py-basics$q$, $q$A Serpente da Indentação$q$, $q$Guardiã das Primeiras Raízes$q$, $q$Fundamentos de Python: funções, laços, dicionários$q$, $q$Uma serpente que se enrola em blocos de código. Um espaço fora do lugar e ela dá o bote.$q$, $q$A Serpente nasceu do primeiro script esquecido na floresta. Ela respeita quem escreve funções claras e despreza quem copia e cola a mesma conta dez vezes.$q$, $q$A Serpente quer ver se você domina o básico de Python sobre os dados da floresta (harvests, species, collectors).

• Por espécie (species_id): o preço por kg com a taxa de 10% da guilda (price_kg x 1,1).
• Por colheita (harvest_id): o porte, 'grande' quando kg for 8 ou mais e 'pequena' nos outros casos.
• Por coletor (collector_id): o nome em letras MAIÚSCULAS.
• Por espécie (species_id): quantos caracteres tem o nome.
• Uma lista (uma coluna) com as zonas que aparecem em harvests, sem repetição.

Deixe cada resposta em `resultado`. Envie quantas tentativas quiser.$q$, $q$serpent:python:def$q$, $q$forest$q$, $q$easy$q$, 100, 200, 80, $q$python$q$, null, null, null),
  ($q$column-golem$q$, $q$py-dataframes$q$, $q$O Golem das Colunas$q$, $q$Feito de Séries Empilhadas$q$, $q$DataFrames: seleção, colunas calculadas, inspeção$q$, $q$Cada bloco do golem é uma coluna. Selecione a errada e ele desaba sobre você.$q$, $q$O Golem foi montado com as primeiras planilhas da guilda. Ele só obedece a quem sabe exatamente qual coluna pegar e como criar uma nova.$q$, $q$O Golem testa sua leitura dos DataFrames da floresta.

• Por colheita (harvest_id): o valor efetivo por kg (value / kg).
• Por colheita (harvest_id): a taxa de 5% que a guilda cobra sobre value.
• Por coletor (collector_id): a guilda (guild).
• Por espécie (species_id): a categoria (category).
• Quantas linhas tem a tabela harvests (um número).$q$, $q$golem:python:df$q$, $q$forest$q$, $q$easy$q$, 100, 210, 85, $q$python$q$, null, null, null),
  ($q$sieve-witch$q$, $q$py-filters$q$, $q$A Bruxa da Peneira$q$, $q$Senhora das Máscaras Booleanas$q$, $q$Filtros: máscaras booleanas, isin, between, str.contains, isna$q$, $q$Ela peneira a floresta linha por linha. Quem esquece um parêntese vê a lista inteira virar pó.$q$, $q$A Bruxa costurou sua peneira com condições: & para "e", | para "ou", ~ para "não". Cada furo errado deixa passar uma linha que não devia.$q$, $q$A Bruxa quer cinco listas exatas, cada uma com UMA coluna (o id pedido). A ordem não importa.

1. harvest_id das colheitas do 'Vale Sombrio' com kg acima de 8.
2. species_id das espécies das categorias 'Fungo' ou 'Resina'.
3. harvest_id das colheitas feitas em março de 2026.
4. order_id dos pedidos ainda não entregues (delivered_on vazio).
5. collector_id dos coletores cujo nome contém "ar" (sem diferenciar maiúsculas).$q$, $q$witch:python:[?]$q$, $q$forest$q$, $q$easy$q$, 100, 220, 85, $q$python$q$, null, null, null),
  ($q$knight-of-order$q$, $q$py-sorting$q$, $q$O Cavaleiro da Ordem Natural$q$, $q$Juiz dos Rankings da Floresta$q$, $q$Ordenação: sort_values, nlargest, nsmallest, rank$q$, $q$Um cavaleiro de casca de árvore que só cede passagem a quem sabe quem vem primeiro.$q$, $q$Nos torneios da floresta, o Cavaleiro decide quem sobe ao pódio. Ele odeia rankings sem critério e listas cortadas no lugar errado.$q$, $q$O Cavaleiro exige cinco rankings.

1. Lista (uma coluna, species_id): as 3 espécies de maior preço por kg.
2. Lista (uma coluna, harvest_id): as 5 colheitas de maior valor (value).
3. Lista (uma coluna, collector_id): os 3 coletores mais antigos na guilda (joined_on).
4. Por espécie (species_id): a posição no ranking de preço por kg (1 = mais cara).
5. Lista (uma coluna, harvest_id): as 4 colheitas com menos kg na 'Clareira Dourada'.$q$, $q$knight:python:↓$q$, $q$forest$q$, $q$easy$q$, 100, 230, 90, $q$python$q$, null, null, null),
  ($q$aggregator-automaton$q$, $q$py-groupby$q$, $q$O Autômato Agregador$q$, $q$Máquina de Resumir a Floresta$q$, $q$groupby, agg, size, nunique$q$, $q$Uma engrenagem viva que transforma milhares de folhas em poucos números. Ela só respeita quem escolhe o nível certo de resumo.$q$, $q$O Autômato foi construído pela guilda para fechar o caixa de cada estação. Ele devora quem confunde contar linhas com contar valores diferentes.$q$, $q$O Autômato pede os resumos da temporada (tabela harvests).

• Por zona (zone): o total de kg colhido.
• Por coletor (collector_id): o número de colheitas.
• Por espécie (species_id): a média de kg por colheita.
• Por zona (zone): o valor médio por colheita (value).
• Por zona (zone): quantas espécies diferentes foram colhidas.$q$, $q$automaton:python:Σ$q$, $q$forest$q$, $q$medium$q$, 100, 250, 95, $q$python$q$, null, null, null),
  ($q$swamp-wraith$q$, $q$py-cleaning$q$, $q$O Espectro do Pântano$q$, $q$Feito de Registros Encharcados$q$, $q$Limpeza: duplicatas, nulos, strings, tipos$q$, $q$O caderno de campo caiu no pântano e virou este espectro. Cada dado sujo é uma parte do corpo dele.$q$, $q$Nomes em caixa alta, quilos escritos com vírgula, linhas copiadas duas vezes, notas que nunca foram dadas. O Espectro só se desfaz quando o caderno volta a ser confiável.$q$, $q$O caderno de campo (field_log) está um caos. Em todos os itens, primeiro remova as linhas duplicadas exatas. Padronize coletores com strip + title (ex.: "Ayla Musgo"), zonas com strip, espaços repetidos trocados por um só, title e "B. Norte" virando "Bosque Norte", e kg com strip, vírgula trocada por ponto e pd.to_numeric(errors="coerce").

• Quantas linhas duplicadas exatas existem no caderno (um número).
• Por coletor padronizado (collector): o total de kg válido.
• Por zona padronizada (zone): a média de kg válido.
• Por coletor padronizado (collector): quantos registros têm kg inválido (que virou nulo). Coletores sem nenhum inválido aparecem com 0.
• Por nota (quality, com nulos preenchidos como "sem nota"): o total de kg válido.$q$, $q$wraith:python:NaN$q$, $q$forest$q$, $q$medium$q$, 100, 260, 100, $q$python$q$, null, null, null),
  ($q$two-faced-mask$q$, $q$py-merge$q$, $q$A Máscara de Duas Faces$q$, $q$Guardiã das Junções$q$, $q$merge, how=, indicator, concat$q$, $q$Uma face olha para a esquerda, a outra para a direita. Quem junta as tabelas do jeito errado perde linhas sem perceber.$q$, $q$A Máscara une os registros da guilda: coletores, espécies e colheitas de dois anos. Ela sabe exatamente quem ficou de fora de cada junção.$q$, $q$A Máscara testa suas junções (harvests, species, collectors, harvests_2025).

• Por categoria (category): o valor total colhido (harvests com species).
• Por guilda (guild): o total de kg colhido (harvests com collectors).
• Lista (uma coluna, collector_id): coletores que não têm nenhuma colheita em harvests.
• Lista (uma coluna, species_id): espécies que aparecem em harvests mas não existem no catálogo species.
• Por zona (zone): o total de kg somando harvests e harvests_2025 (empilhe as duas tabelas).$q$, $q$mask:python:⋈$q$, $q$forest$q$, $q$medium$q$, 100, 270, 100, $q$python$q$, null, null, null),
  ($q$sap-serpent$q$, $q$py-dates$q$, $q$A Serpente de Seiva$q$, $q$A Que Marca as Estações$q$, $q$Datas: dt accessor, períodos, diferenças$q$, $q$Uma serpente cujos anéis são meses. Ela escorre devagar, mas nunca perde a conta dos dias.$q$, $q$A Serpente de Seiva mede o tempo pela resina que escorre das árvores. Quem confunde dias com meses fica preso nela para sempre.$q$, $q$A Serpente quer a linha do tempo da floresta (harvests e orders).

• Por mês (mes, no formato 'YYYY-MM'): o valor total colhido.
• Por pedido entregue (order_id): quantos dias se passaram entre ordered_on e delivered_on. Só pedidos com delivered_on preenchido.
• Por coletor (collector_id): a data da primeira colheita.
• Por status do pedido (status): a média de dias entre ordered_on e shipped_on, considerando só os pedidos já enviados.
• Por zona (zone): quantas colheitas aconteceram em sábado ou domingo.$q$, $q$serpent:python:dt$q$, $q$forest$q$, $q$medium$q$, 100, 280, 105, $q$python$q$, null, null, null),
  ($q$loom-golem$q$, $q$py-reshape$q$, $q$O Golem do Tear$q$, $q$Tecelão de Linhas e Colunas$q$, $q$pivot_table, crosstab, melt$q$, $q$Ele tece tabelas largas em compridas e compridas em largas. Quem perde o fio vira parte do tecido.$q$, $q$O Golem do Tear monta os quadros que o Conselho da floresta pendura na parede: zonas nas linhas, categorias nas colunas, nenhum buraco sem um zero.$q$, $q$O Golem quer uma tabela dinâmica: zonas nas linhas e categorias de espécie nas colunas, com a soma de kg (junte harvests com species; colheitas de espécies fora do catálogo ficam de fora; use 0 onde não houver colheita).

• Por zona (zone): kg de Fungo.
• Por zona (zone): kg de Erva.
• Por zona (zone): kg de Resina.
• Por zona (zone): kg de Fruto.

E uma tabela cruzada: por categoria (category), o número de colheitas no 'Bosque Norte'.$q$, $q$golem:python:⊞$q$, $q$forest$q$, $q$medium$q$, 100, 290, 110, $q$python$q$, null, null, null),
  ($q$python-final-boss$q$, $q$py-final$q$, $q$A Árvore-Mãe Corrompida$q$, $q$Guardiã Final da Python Forest$q$, $q$Tudo: limpeza, merge, groupby, datas e reshape em análise de negócio$q$, $q$A raiz de toda a floresta foi corrompida por dados sem dono. Só uma análise completa devolve a vida a ela.$q$, $q$A Árvore-Mãe guarda a memória de cada colheita, cada pedido e cada coletor. Para curá-la, você precisa responder ao Conselho sem nenhuma pista de qual função usar.$q$, $q$O Conselho da floresta quer o relatório final da temporada (jan-jun/2026).

• Por coletor (collector_id), entre os que colheram: a participação no valor total colhido, em % (0 a 100).
• Por zona (zone): o mês de maior valor colhido, no formato 'YYYY-MM'.
• Por espécie do catálogo (species_id de 1 a 12): o crescimento de kg do 2º trimestre (abr-jun) sobre o 1º (jan-mar), em %.
• Por cliente (client): quantos pedidos levaram mais de 7 dias entre ordered_on e delivered_on. Inclua todos os clientes, com 0 quando não houver.
• Por guilda (guild): o valor médio por colheita.$q$, $q$dragon:final:py$q$, $q$forest$q$, $q$hard$q$, 100, 500, 200, $q$python$q$, null, null, null),
  ($q$python-final-nightmare$q$, $q$py-final$q$, $q$A Raiz do Pesadelo$q$, $q$Pesadelo da Python Forest$q$, $q$Dados órfãos, concat de períodos, mediana, razões e crescimento$q$, $q$Sob a Árvore-Mãe curada havia uma raiz mais antiga. Ela se alimenta de espécies sem cadastro e de entregas que nunca chegaram.$q$, $q$A Raiz do Pesadelo guarda o arquivo de 2025 e todos os registros que ninguém quis limpar. Ela só se rende a quem junta períodos, trata o que falta e compara grupos sem se perder.$q$, $q$O Conselho quer a auditoria completa da floresta. Não há dicas no Modo Pesadelo.

• Por zona (zone): o percentual do valor colhido (value) que veio de espécies que NÃO estão no catálogo species (0 a 100).
• Por coletor (collector_id), todos os coletores do cadastro: quantas espécies diferentes ele colheu. Quem nunca colheu aparece com 0.
• Por mês (mes, 'YYYY-MM'), juntando o arquivo harvests_2025 com harvests: o total de kg colhido.
• Por cliente (client), só pedidos entregues: a mediana de dias entre ordered_on e delivered_on.
• Por guilda (guild): o valor por kg da guilda (soma de value dividida pela soma de kg).
• Por categoria do catálogo (category): o crescimento do valor de junho sobre janeiro de 2026, em %.$q$, $q$dragon:nightmare:py$q$, $q$forest$q$, $q$hard$q$, 150, 800, 300, $q$python$q$, null, $q$python-final-boss$q$, null),
  ($q$pbi-the-architect$q$, $q$pbi-model$q$, $q$The Architect$q$, $q$Construtor de Estrelas Tortas$q$, $q$Modelagem / star schema$q$, $q$Um golem de concreto e cabos que ergueu metade dos prédios de Power BI City. Todos parecem firmes, até alguém tentar filtrar alguma coisa.$q$, $q$The Architect liga qualquer tabela a qualquer tabela, em qualquer direção. Seus modelos funcionam na demonstração e desabam na primeira reunião de diretoria. Ele só cai diante de quem enxerga a estrela escondida no caos.$q$, $q$A rede Neon Mart importou para o Power BI a tabela de vendas e a tabela de lojas abaixo. O relatório "Vendas por Região" mostra uma linha estranha chamada "(Em branco)" e o diretor quer explicações.

Modelo atual:
• fVendas (tabela abaixo): uma linha por pedido.
• dLoja (no bloco de código): uma linha por loja, com a região.
• dProduto e dCalendario também existem e se ligam a fVendas.

Responda às perguntas do caso. Cada resposta certa causa 20 de dano.$q$, $q$golem:powerbi:PK$q$, null, $q$easy$q$, 100, 200, 80, $q$quiz$q$, $q${"table":{"caption":"fVendas","columns":["ID_Pedido","ID_Loja","ID_Produto","Valor"],"rows":[[1001,1,10,120],[1002,2,12,80],[1003,5,10,45],[1004,3,15,200],[1005,1,12,60],[1006,7,18,30],[1007,4,10,150],[1008,5,15,25]]},"code":{"language":"text","source":"dLoja\nID_Loja | Loja        | Regiao\n1       | Neon Centro | Sul\n2       | Neon Porto  | Sudeste\n3       | Neon Vale   | Sul\n4       | Neon Duna   | Nordeste"}}$q$::jsonb, null, null),
  ($q$pbi-the-alchemist$q$, $q$pbi-power-query$q$, $q$The Alchemist$q$, $q$Destiladora de Planilhas$q$, $q$Power Query / M$q$, $q$Uma bruxa que vive no subsolo da cidade, transformando planilhas tortas em tabelas limpas. Ou em veneno, quando alguém erra uma etapa.$q$, $q$Ninguém entrega dados limpos à The Alchemist. Ela recebe planilhas com meses nas colunas, células vazias e preços em outro arquivo, e exige que cada etapa aplicada seja feita com intenção.$q$, $q$O time comercial manda todo mês a planilha abaixo: uma linha por produto e uma coluna por mês com a quantidade vendida (célula vazia = null). Os preços vêm de outra consulta, Precos (no bloco de código), que só tem P01, P02 e P03.

Você escreveu esta consulta:
1. Fonte = planilha abaixo
2. Unpivot: selecionar Produto e "Transformar Outras Colunas em Linhas" (colunas Atributo e Valor, renomeadas para Mes e Qtd)
3. Mesclar com Precos por Produto, Junção Externa Esquerda, e expandir Preco
4. Coluna personalizada Receita = [Qtd] * [Preco]

Responda às perguntas do caso.$q$, $q$witch:powerbi:M$q$, null, $q$easy$q$, 100, 210, 85, $q$quiz$q$, $q${"table":{"caption":"Planilha Vendas_Trimestre (quantidades)","columns":["Produto","Jan","Fev","Mar"],"rows":[["P01",10,12,null],["P02",5,null,8],["P03",7,9,11],["P04",null,null,4]]},"code":{"language":"text","source":"Precos\nProduto | Preco\nP01     | 20\nP02     | 50\nP03     | 10\n\n// Etapas 2 a 4 em M\nUnpivot = Table.UnpivotOtherColumns(Fonte, {\"Produto\"}, \"Mes\", \"Qtd\"),\nMesclado = Table.NestedJoin(Unpivot, {\"Produto\"}, Precos, {\"Produto\"}, \"P\", JoinKind.LeftOuter),\nExpandido = Table.ExpandTableColumn(Mesclado, \"P\", {\"Preco\"}),\nReceita = Table.AddColumn(Expandido, \"Receita\", each [Qtd] * [Preco], type number)"}}$q$::jsonb, null, null),
  ($q$pbi-the-abacus$q$, $q$pbi-dax-basics$q$, $q$The Abacus$q$, $q$Autômato das Contas Tortas$q$, $q$DAX básico / medidas$q$, $q$Um autômato de bronze com mil contas girando no peito. Ele calcula rápido e erra com convicção sempre que alguém confunde coluna com medida.$q$, $q$The Abacus foi construído para somar o faturamento da cidade, mas alguém o programou com SUM onde deveria haver SUMX. Desde então ele multiplica médias, divide por zero e apresenta tudo em cartões bonitos.$q$, $q$A livraria-loja Prisma quer um painel com as medidas abaixo. A tabela fPedidos (abaixo) tem uma linha por pedido: quantidade, preço unitário e desconto (0,1 = 10%).

Medidas e colunas do modelo (bloco de código):
• Receita: SUMX linha a linha, considerando o desconto.
• Clientes: contagem distinta de clientes.
• Faixa: coluna calculada que marca pedidos de preço alto.

Responda às perguntas do caso. Valores podem ter até 2 casas decimais.$q$, $q$automaton:powerbi:Σ$q$, null, $q$medium$q$, 100, 230, 90, $q$quiz$q$, $q${"table":{"caption":"fPedidos","columns":["Pedido","Cliente","Categoria","Qtd","Preco","Desconto"],"rows":[["P1","Lia","Eletrônicos",1,1500,0],["P2","Rui","Livros",3,40,0],["P3","Lia","Livros",2,40,0.1],["P4","Mia","Eletrônicos",2,900,0.05],["P5","Rui","Eletrônicos",1,1500,0],["P6","Téo","Casa",4,75,0],["P7","Mia","Casa",1,75,0],["P8","Lia","Casa",2,75,0.2]]},"code":{"language":"dax","source":"Receita =\nSUMX ( fPedidos, fPedidos[Qtd] * fPedidos[Preco] * ( 1 - fPedidos[Desconto] ) )\n\nClientes = DISTINCTCOUNT ( fPedidos[Cliente] )\n\nReceita por Cliente = DIVIDE ( [Receita], [Clientes] )\n\n-- coluna calculada em fPedidos\nFaixa = IF ( fPedidos[Preco] >= 500, \"Premium\", \"Padrão\" )"}}$q$::jsonb, null, null),
  ($q$pbi-the-warden$q$, $q$pbi-calculate$q$, $q$The Warden$q$, $q$Carcereiro dos Contextos$q$, $q$CALCULATE / contexto de filtro$q$, $q$Um cavaleiro de armadura espelhada que decide quais filtros entram e quais saem de cada célula. Quem não entende o contexto fica preso para sempre numa matriz.$q$, $q$The Warden guarda a prisão de CALCULATE. Ele substitui filtros sem avisar, apaga segmentadores com ALL e ri dos analistas que esperavam ver outro número no total.$q$, $q$A marca de moda Vértice tem a matriz abaixo: linhas = dCanal[Canal], colunas = dProduto[Categoria]. Para simplificar, a fato fVendas tem exatamente estas 6 linhas (uma por canal e categoria), ligadas a dCanal e dProduto por relacionamentos 1:* com filtro único.

As medidas estão no bloco de código. Responda às perguntas; percentuais com 2 casas (ex.: 12.34).$q$, $q$knight:powerbi:CALC$q$, null, $q$medium$q$, 100, 240, 95, $q$quiz$q$, $q${"table":{"caption":"fVendas (6 linhas)","columns":["Canal","Categoria","Valor"],"rows":[["Loja Física","Roupas",400],["Loja Física","Calçados",300],["Loja Física","Acessórios",100],["E-commerce","Roupas",600],["E-commerce","Calçados",200],["E-commerce","Acessórios",400]]},"code":{"language":"dax","source":"Vendas = SUM ( fVendas[Valor] )\n\nVendas Roupas =\nCALCULATE ( [Vendas], dProduto[Categoria] = \"Roupas\" )\n\n% no Canal =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto[Categoria] ) ) )\n\n% Total =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], REMOVEFILTERS () ) )\n\nVendas Grandes =\nCALCULATE ( [Vendas], FILTER ( fVendas, fVendas[Valor] >= 300 ) )"}}$q$::jsonb, null, null),
  ($q$pbi-the-chronomancer$q$, $q$pbi-time$q$, $q$The Chronomancer$q$, $q$Espectro do Ano Anterior$q$, $q$Inteligência de tempo$q$, $q$Um espectro que vive entre dois anos ao mesmo tempo. Ele compara tudo com o passado e embaralha os calendários de quem não marcou a tabela de datas.$q$, $q$The Chronomancer acumula meses como quem acumula almas. Quem confunde acumulado com mensal, ou ano civil com ano fiscal, vira mais um ponto no gráfico dele.$q$, $q$A cafeteria Ampulheta tem uma dCalendario contínua (2024 e 2025 completos), marcada como tabela de datas e ligada a fVendas[Data]. A tabela abaixo mostra [Vendas] por mês.

As medidas de tempo estão no bloco de código. Responda às perguntas; percentuais em % com 2 casas (ex.: -3.25).$q$, $q$wraith:powerbi:YTD$q$, null, $q$medium$q$, 100, 260, 100, $q$quiz$q$, $q${"table":{"caption":"[Vendas] por mês (em milhares)","columns":["Mês","2024","2025"],"rows":[["Jan",200,230],["Fev",180,190],["Mar",220,260],["Abr",240,228],["Mai",210,252],["Jun",250,300]]},"code":{"language":"dax","source":"Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )\n\nVendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\n\nVendas YTD LY =\nCALCULATE ( [Vendas YTD], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\n\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )\n\nMedia Movel 3M =\nCALCULATE (\n    AVERAGEX ( VALUES ( dCalendario[AnoMes] ), [Vendas] ),\n    DATESINPERIOD ( dCalendario[Data], MAX ( dCalendario[Data] ), -3, MONTH )\n)"}}$q$::jsonb, null, null),
  ($q$pbi-the-mirage$q$, $q$pbi-visuals$q$, $q$The Mirage$q$, $q$Máscara dos Gráficos Mentirosos$q$, $q$Visuais e interações$q$, $q$Uma máscara flutuante que projeta gráficos lindos e enganosos nos telões da cidade. Pizza com 14 fatias, cores que somem para daltônicos, totais que escondem problemas.$q$, $q$The Mirage não mente com números: mente com escolhas. O visual errado, o nível de detalhe errado, a interação esquecida. Só quem escolhe com intenção enxerga através da máscara.$q$, $q$A varejista Lumen tem a tabela abaixo (Vendas e Meta por subcategoria em 2025) e um relatório com: gráfico de barras com hierarquia Categoria > Subcategoria (drill), formatação condicional em vermelho quando Atingimento < 100% (Atingimento = Vendas / Meta), um segmentador de Categoria e um cartão "Vendas da empresa".

Responda às perguntas do caso.$q$, $q$mask:powerbi:VIS$q$, null, $q$medium$q$, 100, 270, 105, $q$quiz$q$, $q${"table":{"caption":"Vendas x Meta 2025","columns":["Categoria","Subcategoria","Vendas","Meta"],"rows":[["Eletro","TV",500,450],["Eletro","Áudio",200,260],["Casa","Móveis",350,300],["Casa","Decoração",150,200],["Moda","Calçados",300,280]]}}$q$::jsonb, null, null),
  ($q$pbi-the-herald$q$, $q$pbi-storytelling$q$, $q$The Herald$q$, $q$Dragão do Conselho$q$, $q$Storytelling, performance e RLS$q$, $q$Um dragão que guarda a sala do conselho no topo da cidade. Ele só deixa passar dashboards que contam uma história clara, carregam rápido e mostram a cada um só o que lhe cabe.$q$, $q$The Herald já queimou relatórios com 40 colunas, títulos genéricos e gerentes vendo dados de outras regiões. Ele exige três coisas: mensagem, velocidade e sigilo.$q$, $q$A rede Farol vai publicar o painel de vendas no serviço do Power BI. Cada gerente regional deve ver apenas a sua região, via RLS dinâmica.

• A tabela abaixo resume as vendas por loja (dLoja ligada a fVendas, 1:*, filtro único).
• dAcesso (bloco de código) diz quais regiões cada e-mail pode ver. Ela não se relaciona com o modelo: é usada só pela regra de RLS.
• A regra da função "Gerentes" está aplicada em dLoja.

Responda às perguntas; percentuais em % com 2 casas.$q$, $q$dragon:powerbi:RLS$q$, null, $q$hard$q$, 100, 290, 115, $q$quiz$q$, $q${"table":{"caption":"Vendas por loja","columns":["Loja","Regiao","Vendas"],"rows":[["L1","Sul",400],["L2","Sul",250],["L3","Norte",300],["L4","Norte",150],["L5","Leste",500]]},"code":{"language":"dax","source":"-- dAcesso\n-- Email             | Regiao\n-- ana@farol.com     | Sul\n-- bia@farol.com     | Norte\n-- caio@farol.com    | Leste\n-- dani@farol.com    | Sul\n-- dani@farol.com    | Norte\n\n-- Regra da função \"Gerentes\" na tabela dLoja\ndLoja[Regiao]\n    IN CALCULATETABLE (\n        VALUES ( dAcesso[Regiao] ),\n        dAcesso[Email] = USERPRINCIPALNAME ()\n    )\n\n-- Medidas\nVendas = SUM ( fVendas[Valor] )\n% da Rede = DIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja ) ) )"}}$q$::jsonb, null, null),
  ($q$powerbi-final-boss$q$, $q$pbi-final$q$, $q$The Mayor$q$, $q$Prefeito Eterno de Power BI City$q$, $q$Caso integrado: modelo, DAX, tempo e RLS$q$, $q$Uma serpente de luz que se enrola em todos os prédios da cidade. Ela governa o modelo, as medidas, o calendário e as permissões, e cobra de quem chega ao topo tudo o que foi aprendido no caminho.$q$, $q$The Mayor nunca perdeu uma reunião de resultados. Ele sabe onde cada número nasce e para onde cada filtro corre. Para tomar a cidade, você terá de explicar o painel inteiro dele: do relacionamento quebrado ao último percentual.$q$, $q$A rede de cafeterias Aurora pediu a revisão completa do painel antes da reunião anual.

Modelo:
• fVendas (resumo abaixo, uma linha por loja e mês) ligada a dLoja por ID_Loja (1:*, filtro único) e a dCalendario por Data (dCalendario contínua, marcada como tabela de datas, cobre 2024 e 2025).
• dLoja tem apenas L1 (Sul), L2 (Norte) e L3 (Norte). A loja L4 abriu em fevereiro de 2025 e ainda não foi cadastrada.
• Existe a função de RLS "Norte" com a regra dLoja[Regiao] = "Norte".

As medidas estão no bloco de código. Responda às perguntas; percentuais em % com 2 casas.$q$, $q$serpent:final:DAX$q$, null, $q$hard$q$, 100, 500, 200, $q$quiz$q$, $q${"table":{"caption":"fVendas (resumo por loja e mês)","columns":["Ano","Mes","ID_Loja","Vendas"],"rows":[[2024,"Jan","L1",100],[2024,"Jan","L2",80],[2024,"Fev","L1",120],[2024,"Fev","L2",90],[2024,"Fev","L3",50],[2025,"Jan","L1",130],[2025,"Jan","L2",70],[2025,"Jan","L3",40],[2025,"Fev","L1",150],[2025,"Fev","L2",100],[2025,"Fev","L3",60],[2025,"Fev","L4",30]]},"code":{"language":"dax","source":"Vendas = SUM ( fVendas[Vendas] )\n\nVendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )\n\nVendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\n\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )\n\n% da Regiao =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dLoja[Regiao] ) ) )"}}$q$::jsonb, null, null),
  ($q$powerbi-final-nightmare$q$, $q$pbi-final$q$, $q$O Prefeito Sem Rosto$q$, $q$Pesadelo de Power BI City$q$, $q$Modelo com metas, contexto de filtro, inteligência de tempo e RLS$q$, $q$Depois da derrota, o Prefeito apagou o próprio rosto de todos os painéis. Agora cada número da cidade pode estar mentindo.$q$, $q$O Prefeito Sem Rosto conhece cada armadilha de DAX: o filtro que sobrescreve, o ALL que esquece o ano e a role que soma em vez de cortar. Ele só respeita quem sabe explicar o porquê de cada número.$q$, $q$A diretoria da Rede Aurora quer confiar de novo no painel comercial. Leia o modelo e os números, e responda ao Prefeito. Não há dicas no Modo Pesadelo.$q$, $q$serpent:nightmare:DAX$q$, null, $q$hard$q$, 150, 800, 300, $q$quiz$q$, $q${"text":"**Modelo atual**\n• fVendas (data, id_cliente, id_produto, id_loja, receita), uma linha por item vendido.\n• dCalendario, dCliente, dProduto e dLoja (com a coluna Regiao), relacionadas a fVendas em 1:N.\n• fMetas (mes, regiao, meta), uma linha por mês e região. Ainda sem relacionamento.\n\n**Receita da rede**\n• Março/2025: R$ 75000. Março/2026: R$ 90000.\n\n**Receita por região em 2026**\n• Norte R$ 400000, Sul R$ 250000, Leste R$ 150000, Oeste R$ 200000."}$q$::jsonb, $q$powerbi-final-boss$q$, null),
  ($q$proj-scope-wraith$q$, $q$proj-planning$q$, $q$The Scope Wraith$q$, $q$Devorador de Pedidos Vagos$q$, $q$Pergunta de negócio, métricas e escopo$q$, $q$Um espectro que se alimenta de pedidos vagos como "quero um dashboard com tudo". Cada projeto sem pergunta clara engorda sua névoa.$q$, $q$Dizem que The Scope Wraith já foi um analista brilhante que aceitou todos os pedidos de todos os stakeholders ao mesmo tempo. Nunca entregou nada. Hoje ele sussurra "só mais um gráfico" no ouvido de quem começa um projeto sem plano.$q$, $q$A diretora comercial da Casa Lumen, um e-commerce de artigos para casa, mandou a seguinte mensagem:

"Preciso de um dashboard com tudo sobre vendas. A receita até subiu, mas sinto que os clientes não estão voltando. Quero algo para a reunião de planejamento do T3, daqui a 4 semanas."

Você conversou com ela e descobriu que a decisão em jogo é onde investir o orçamento de CRM do próximo trimestre (programa de fidelidade, cupons de recompra ou campanha de aquisição). O time de dados entregou o resumo trimestral da tabela abaixo.

Responda às perguntas do caso. Cada resposta correta causa 20 de dano.$q$, $q$wraith:project:?$q$, null, $q$medium$q$, 100, 200, 80, $q$quiz$q$, $q${"table":{"caption":"Resumo trimestral (Casa Lumen)","columns":["Trimestre","Clientes ativos","Clientes com 2+ pedidos","Pedidos","Receita (R$)"],"rows":[["T1 2026",2400,744,3360,412800],["T2 2026",2600,702,3510,429000]]}}$q$::jsonb, null, null),
  ($q$proj-corrupted-ledger$q$, $q$proj-data$q$, $q$The Corrupted Ledger$q$, $q$Golem dos Registros Quebrados$q$, $q$Qualidade de dados e dicionário de dados$q$, $q$Um golem feito de planilhas mal exportadas. Cada linha duplicada é uma pedra a mais em seu corpo; cada nulo, uma rachadura por onde ele enxerga.$q$, $q$The Corrupted Ledger nasceu quando um analista apressado juntou três exportações de sistemas diferentes sem olhar o que havia dentro. Desde então, ele protege a mentira de que "os dados já vêm prontos".$q$, $q$Você recebeu uma amostra do extrato de pedidos de março de uma rede de lojas, exportado do ERP para CSV. Antes de qualquer análise, precisa avaliar a qualidade dos dados e registrar o que encontrou.

A chave de negócio esperada é pedido_id (um pedido por linha). valor_total deveria ser qtd x preço unitário, já com descontos.

Responda às perguntas. Cada resposta correta causa 20 de dano.$q$, $q$golem:project:NULL$q$, null, $q$medium$q$, 100, 220, 90, $q$quiz$q$, $q${"table":{"caption":"pedidos_marco.csv (amostra)","columns":["pedido_id","data","cliente_id","cidade","qtd","valor_total"],"rows":[[1001,"2026-03-02","C17","São Paulo",2,180],[1002,"2026-03-02","C08","sao paulo",1,95],[1003,"2026-03-03",null,"Campinas",3,210],[1003,"2026-03-03",null,"Campinas",3,210],[1004,"2026-03-04","C21","SP",-1,-95],[1005,"2026-13-04","C17","São Paulo",1,120],[1006,"2026-03-05","C30","Santos",4,360],[1007,"2026-03-05","C08","São Paulo",2,0]]}}$q$::jsonb, null, null),
  ($q$proj-insight-automaton$q$, $q$proj-analysis$q$, $q$The Insight Automaton$q$, $q$Máquina que Separa Ruído de Sinal$q$, $q$Análise de negócio com SQL$q$, $q$Um autômato de engrenagens de bronze que só aceita conclusões sustentadas por números. Achismos fazem suas engrenagens travarem e cuspirem faíscas.$q$, $q$Construído pelos contadores de Eldoria para auditar relatórios, The Insight Automaton se voltou contra os próprios criadores quando percebeu que eles apresentavam faturamento bruto como se fosse lucro.$q$, $q$O conselho de Eldoria vai decidir onde investir no segundo semestre e pediu a você a análise que sustenta a decisão. Use as tabelas sales, returns, products, customers e stores.

O conselho quer:
• por loja (store_id): o faturamento líquido, isto é, a soma de total das vendas menos a soma dos reembolsos (refund) das devoluções dessas vendas;
• por loja (store_id): a taxa de reembolso, em percentual de 0 a 100 = 100 x reembolsos / faturamento bruto;
• por categoria de produto (coluna category): o faturamento bruto;
• por mês (coluna mes, no formato 'YYYY-MM', ex.: '2026-01'): o faturamento bruto;
• por nível de fidelidade do cliente (coluna tier): o faturamento bruto.

Uma devolução se liga à venda por sale_id; cada venda tem no máximo uma devolução. Lojas sem reembolso têm taxa 0. Você pode enviar várias consultas; cada informação correta causa dano.$q$, $q$automaton:project:SUM$q$, $q$kingdom$q$, $q$medium$q$, 100, 250, 100, $q$sql$q$, null, null, null),
  ($q$proj-vanity-mask$q$, $q$proj-dashboard$q$, $q$The Vanity Mask$q$, $q$Senhora das Métricas de Vaidade$q$, $q$KPIs, visualização e layout de dashboard$q$, $q$Uma máscara dourada coberta de gráficos de pizza 3D. Ela encanta diretores com cores e animações, enquanto as decisões apodrecem por trás do brilho.$q$, $q$The Vanity Mask colecionou mil dashboards que ninguém abria depois da primeira semana. Ela sabe que um painel bonito sem pergunta é só um quadro na parede.$q$, $q$A diretoria de uma distribuidora pediu um dashboard mensal de vendas por região. O primeiro rascunho tem 14 visuais em uma página: 3 gráficos de pizza 3D, um velocímetro por região, uma tabela com 40 colunas e nenhum comparativo com a meta. O diretor comercial reclamou: "abro e não sei se estamos bem ou mal".

Você vai refazer o painel. Os dados de junho estão abaixo. Atingimento da meta = receita / meta x 100.

Responda às perguntas. Cada resposta correta causa 20 de dano.$q$, $q$mask:project:KPI$q$, null, $q$medium$q$, 100, 270, 105, $q$quiz$q$, $q${"table":{"caption":"Junho 2026 por região","columns":["Região","Receita (R$)","Meta (R$)","Pedidos"],"rows":[["Norte",520000,500000,4000],["Sul",380000,450000,3100],["Leste",610000,600000,5300],["Oeste",290000,300000,2600]]}}$q$::jsonb, null, null),
  ($q$portfolio-boss$q$, $q$proj-portfolio$q$, $q$The Forgotten Repository$q$, $q$Serpente dos Commits Perdidos$q$, $q$README, Git/GitHub e publicação$q$, $q$Uma serpente que se enrola em repositórios abandonados: notebooks chamados Untitled, chaves de API expostas e READMEs vazios. Recrutadores passam por ela e nunca voltam.$q$, $q$The Forgotten Repository guarda milhares de projetos bons que ninguém viu. Ela se alimenta do medo de publicar e da pressa de publicar sem revisar.$q$, $q$Uma colega vai mandar o link do projeto "analise-vendas" para uma vaga de analista júnior amanhã e pediu sua revisão. Este é o estado atual do repositório e do README:

O repositório já está público há 2 dias. Responda às perguntas da revisão. Cada resposta correta causa 20 de dano.$q$, $q$serpent:project:git$q$, null, $q$hard$q$, 100, 300, 120, $q$quiz$q$, $q${"code":{"language":"text","source":"analise-vendas/\n├── .env                      # DB_PASSWORD=Sup3rS3cret\n├── Untitled3.ipynb\n├── analise_final_v2_AGORA_VAI.ipynb\n├── clientes_completo.csv     # nome, CPF, telefone, e-mail (120 mil linhas)\n├── dashboard.pbix\n└── README.md\n\n--- README.md ---\n# analise-vendas\nProjeto de análise de dados.\nRodar o notebook.\n\n--- git log --oneline ---\na91f3c2 update\n7be0d14 update\n19c44e8 asdf\n0f2ab77 first commit"}}$q$::jsonb, null, null),
  ($q$portfolio-boss-nightmare$q$, $q$proj-portfolio$q$, $q$The Leaking Repository$q$, $q$Serpente dos Segredos Expostos$q$, $q$Segurança, histórico do Git e um portfólio que se sustenta$q$, $q$A serpente voltou pelo histórico de commits. Ela procura chaves esquecidas, arquivos gigantes e READMEs que não dizem nada.$q$, $q$Cada segredo publicado alimenta a serpente, e apagar o arquivo no último commit não a mata: ela vive no histórico. Só quem cuida do repositório de ponta a ponta a derrota.$q$, $q$A Júlia está preparando o portfólio para candidaturas de Analista de Dados. O repositório tem alguns problemas sérios. Ajude a Júlia a resolver cada um. Não há dicas no Modo Pesadelo.$q$, $q$serpent:nightmare:git$q$, null, $q$hard$q$, 150, 800, 300, $q$quiz$q$, $q${"text":"**Situação do repositório**\n• Ontem a Júlia fez push de um arquivo .env com a chave da API do banco de dados em um repositório público.\n• Ela fez 3 commits na main que deveriam estar em uma branch de feature. Eles ainda não foram enviados.\n• Um CSV de 250 MB com os dados brutos está na pasta data/.\n• A análise usa dados reais de clientes da empresa onde ela fez estágio."}$q$::jsonb, $q$portfolio-boss$q$, null),
  ($q$project-final-boss$q$, $q$proj-final$q$, $q$The Realm Devourer$q$, $q$Dragão do Projeto Sem Fim$q$, $q$Projeto de dados ponta a ponta$q$, $q$O dragão que devora projetos pela metade: análises sem pergunta, dashboards sem decisão e repositórios sem README. Só um projeto completo, do problema à publicação, consegue feri-lo.$q$, $q$Diz a lenda que cada projeto abandonado no meio vira uma escama de The Realm Devourer. Ele é imenso. Para vencê-lo, o aventureiro precisa provar que sabe ir do pedido vago à recomendação publicada.$q$, $q$O Clube Grão, um clube de assinatura de café, contratou você para um projeto completo. A CEO disse: "estamos perdendo assinantes e não sei onde agir primeiro". A decisão é qual plano deve receber o orçamento de retenção do próximo trimestre.

Você extraiu os dados de setembro (tabela). Churn mensal = cancelamentos / assinantes no início do mês. Receita mensal recorrente (MRR) perdida = cancelamentos x mensalidade.

Responda às perguntas, cobrindo o projeto inteiro. Cada resposta correta causa 20 de dano.$q$, $q$dragon:final:END$q$, null, $q$hard$q$, 100, 500, 200, $q$quiz$q$, $q${"table":{"caption":"Clube Grão — setembro 2026","columns":["Plano","Assinantes no início","Cancelamentos","Mensalidade (R$)"],"rows":[["Básico",4000,360,49.9],["Plus",2500,125,79.9],["Premium",1000,30,129.9]]}}$q$::jsonb, null, null),
  ($q$project-final-nightmare$q$, $q$proj-final$q$, $q$The Endless Devourer$q$, $q$Pesadelo do Project Realm$q$, $q$Métricas de assinatura, vazamento de dados e teste A/B$q$, $q$O Devorador renasceu maior. Agora ele come projetos que parecem completos, mas têm métricas erradas e conclusões apressadas.$q$, $q$Ele aprendeu com a derrota: não ataca mais projetos sem README, e sim projetos com um número errado no slide principal. Só quem confere cada conta e cada hipótese passa por ele.$q$, $q$A Lumen, uma plataforma de cursos por assinatura, contratou você para um projeto de churn. Leia os números e responda ao Devorador. Não há dicas no Modo Pesadelo.$q$, $q$dragon:nightmare:END$q$, null, $q$hard$q$, 150, 800, 300, $q$quiz$q$, $q${"text":"**Janeiro/2026**\n• Assinantes ativos em 1º de janeiro: 20000\n• Cancelamentos em janeiro: 1000\n• Novos assinantes em janeiro: 1500\n• Preço da assinatura: R$ 50 por mês\n\n**Teste A/B do e-mail de retenção (fevereiro)**\n• Controle: 2000 assinantes, 200 cancelaram.\n• Tratamento: 2000 assinantes, 150 cancelaram."}$q$::jsonb, $q$project-final-boss$q$, null),
  ($q$en-lexicon-wraith$q$, $q$en-vocabulary$q$, $q$The Lexicon Wraith$q$, $q$Devorador de Significados$q$, $q$Vocabulário técnico de dados e falsos cognatos$q$, $q$Um espectro feito de palavras mal traduzidas. Ele sussurra "eventually" e o aventureiro entende "talvez"; diz "actually" e ouvem "atualmente".$q$, $q$Contam que o Wraith nasceu de mil reuniões em que ninguém teve coragem de perguntar o que um termo significava. Cada mal-entendido o deixou mais forte.$q$, $q$Você acaba de entrar num time de dados internacional. Sua líder, Laura, postou a mensagem abaixo no canal do time no Slack. O Wraith vai testar se você entendeu exatamente o que ela disse, sem cair nos falsos cognatos.

Leia o texto e responda cada pergunta. Cada resposta correta causa dano ao boss.$q$, $q$wraith:english:ABC$q$, null, $q$easy$q$, 100, 200, 80, $q$quiz$q$, $q${"text":"Laura (Data Lead) — #data-team\n\nHi team! Quick update on the churn project.\n\nThe pipeline broke last night because the upstream API changed its schema, so yesterday's data is missing from the daily_orders table. Eventually we'll backfill it, but for now please don't use that table in any report.\n\nAlso, I noticed a few outliers in the order_value column: some orders above $50,000, which is weird for a retail store whose average order is around $80. Can someone look into it?\n\nOur main stakeholder, the CFO, wants the KPI report by Friday. Actually, she asked for one extra metric: retention rate by cohort.\n\nThanks!"}$q$::jsonb, null, null),
  ($q$en-changelog-golem$q$, $q$en-reading$q$, $q$The Changelog Golem$q$, $q$Guardião das Notas de Versão$q$, $q$Leitura de documentação técnica$q$, $q$Um colosso de pedra gravado com notas de versão. Quem atualiza uma biblioteca sem ler o que está escrito nele vê o pipeline desmoronar.$q$, $q$O Golem não ataca: ele apenas espera. Mais cedo ou mais tarde, alguém roda "pip install --upgrade" numa sexta-feira à tarde sem ler o changelog.$q$, $q$Seu time usa a biblioteca fictícia tablekit no pipeline de vendas. O servidor roda Python 3.9 e o código tem estas linhas:

    t = read_table('vendas.csv', sep=';')
    t.to_excel('relatorio.xlsx')
    resultado = t.merge(clientes)   # tabelas com ~50 milhões de linhas

Alguém propôs atualizar para a tablekit 3.0.0. Leia as notas de versão e responda o que vai acontecer.$q$, $q$golem:english:v3.0$q$, null, $q$medium$q$, 100, 220, 85, $q$quiz$q$, $q${"code":{"language":"text","source":"## tablekit 3.0.0 (2026-09-01)\n\n### Breaking changes\n- read_table() no longer accepts the \"sep\" argument. Use \"delimiter\" instead.\n- Python 3.8 and 3.9 are no longer supported. The minimum version is now 3.10.\n\n### Deprecations\n- Table.to_excel() is deprecated and will be removed in 4.0.\n  Use Table.export(format=\"xlsx\") instead.\n\n### Fixes\n- Fixed a bug where dropna() ignored the \"subset\" argument on empty tables.\n\n### Known issues\n- merge() may be up to 2x slower on tables with more than 10 million rows.\n  A fix is planned for 3.0.1."}}$q$::jsonb, null, null),
  ($q$en-inbox-serpent$q$, $q$en-emails$q$, $q$The Inbox Serpent$q$, $q$A Caixa de Entrada Sem Fim$q$, $q$E-mails de trabalho, prazos e tom$q$, $q$Uma serpente que se enrola em threads intermináveis. Cada resposta mal escrita gera mais três e-mails, e ela cresce mais um anel.$q$, $q$A Serpente se alimenta de "reply all" desnecessários, prazos mal lidos e respostas defensivas. Só um e-mail claro, educado e no prazo a faz recuar.$q$, $q$Você é Lucas, analista de dados. Na segunda de manhã chega o e-mail abaixo do Head of Sales. Ele está irritado e com pressa.

Entenda o pedido, o prazo e quem precisa entrar na conversa, e escolha a melhor forma de responder.$q$, $q$serpent:english:@$q$, null, $q$medium$q$, 100, 240, 90, $q$quiz$q$, $q${"text":"From: Mark Turner (Head of Sales)\nTo: Lucas Silva\nSubject: Weekly report vs CRM - numbers don't match\n\nHi Lucas,\n\nThe numbers in the weekly report don't match the CRM. The report says we closed 412 deals in August, but the CRM shows 398.\n\nI'm presenting to the board next Monday at 10 a.m., so I need this sorted out by Friday noon at the latest. Can you look into it and get back to me?\n\nAlso, please loop in Priya from Finance, since she owns the revenue figures.\n\nThanks,\nMark"}$q$::jsonb, null, null),
  ($q$en-boardroom-mask$q$, $q$en-meetings$q$, $q$The Boardroom Mask$q$, $q$O Rosto Impassível do Conselho$q$, $q$Apresentar resultados e descrever tendências$q$, $q$Uma máscara sem expressão que preside o conselho. Ela não reage a slides bonitos: só a frases precisas sobre o que os números mostram.$q$, $q$Dizem que por trás da Máscara há um diretor que já ouviu "the numbers went up a lot" vezes demais. Agora ele exige percentuais, pontos percentuais e verbos certos.$q$, $q$Você vai apresentar os resultados do ano ao board de uma startup de assinaturas. A tabela abaixo está no seu slide principal.

Responda as perguntas da Máscara usando o vocabulário certo para tendências e comparações. Percentuais podem ser digitados com ou sem o símbolo %.$q$, $q$mask:english:KPI$q$, null, $q$medium$q$, 100, 260, 95, $q$quiz$q$, $q${"table":{"caption":"Annual results by quarter","columns":["Quarter","Revenue ($k)","Active users","Churn rate"],"rows":[["Q1",800,10000,"5.0%"],["Q2",920,11500,"4.0%"],["Q3",900,12400,"4.5%"],["Q4",1150,13000,"3.5%"]]}}$q$::jsonb, null, null),
  ($q$en-syntax-automaton$q$, $q$en-grammar$q$, $q$The Syntax Automaton$q$, $q$A Máquina que Corrige$q$, $q$Gramática de relatórios$q$, $q$Um autômato de engrenagens que lê cada relatório com uma lupa. Para cada erro de gramática, uma engrenagem gira e o texto inteiro perde credibilidade.$q$, $q$Foi construído por um editor que cansou de ver "since six months" em relatórios trimestrais. Ele não descansa até cada verbo estar no tempo certo.$q$, $q$Antes de enviar o relatório mensal para a matriz em Londres, você pediu a um colega para revisar o rascunho. Ele marcou cinco frases com erro.

Corrija cada uma. Nas perguntas abertas, escreva só a palavra ou forma verbal corrigida.$q$, $q$automaton:english:Aa$q$, null, $q$medium$q$, 100, 270, 100, $q$quiz$q$, $q${"text":"DRAFT - Monthly churn report\n\n(1) Last month, the churn rate has decreased from 6% to 4.8%.\n(2) The decrease was mainly drove by the new onboarding flow, which launched on March 3.\n(3) We have been tracking this metric since six months.\n(4) If the trend continues, we reach our annual target in October.\n(5) Less customers contacted support in April than in March."}$q$::jsonb, null, null),
  ($q$en-behavioral-witch$q$, $q$en-interview$q$, $q$The Behavioral Witch$q$, $q$A Feiticeira das Perguntas Comportamentais$q$, $q$Entrevista em inglês e método STAR$q$, $q$Uma feiticeira que lê histórias como quem lê cartas de tarô. Ela sabe quando uma resposta não tem resultado, quando o candidato diz "we" demais e quando ele está enrolando.$q$, $q$Seu feitiço favorito é "Tell me about a time when...". Candidatos sem uma história estruturada ficam presos no próprio silêncio.$q$, $q$Você está treinando para uma entrevista e gravou sua resposta para a pergunta comportamental "Tell me about a time you dealt with a difficult stakeholder." A transcrição está abaixo.

A Feiticeira vai analisar a estrutura da sua história e testar como você lida com as perguntas seguintes.$q$, $q$witch:english:STAR$q$, null, $q$medium$q$, 100, 280, 110, $q$quiz$q$, $q${"text":"Candidate:\n\"Last year, I was the only analyst supporting the marketing team at an e-commerce company. The marketing director wanted a new campaign dashboard in one week, but the data from our two ad platforms didn't match, and she was frustrated with the delays.\n\nFirst, I scheduled a 15-minute call to understand which decisions the dashboard would support. Then I proposed delivering a first version with only the platform we trusted, and I documented the discrepancy so everyone knew the limitation. I also set up a weekly check-in with her.\n\nWe delivered the first version in five days. After I reconciled the two sources, the second version reduced manual reporting by 6 hours per week, and the director started using the dashboard in her Monday meetings.\""}$q$::jsonb, null, null),
  ($q$interview-boss$q$, $q$en-final$q$, $q$The Hiring Dragon$q$, $q$Senhor da Última Entrevista$q$, $q$Entrevista completa em inglês para Data Analyst$q$, $q$O dragão que guarda a última porta do English World. Ele conduz a entrevista inteira em inglês: apresentação, requisitos, raciocínio com números, histórias e perguntas finais.$q$, $q$Do alto da torre, o Dragão já entrevistou milhares de analistas. Ele não procura inglês perfeito: procura clareza, honestidade e números certos. Quem passa por ele recebe a oferta.$q$, $q$Esta é a entrevista final para a vaga abaixo, com uma empresa americana. A entrevistadora é Rachel, Analytics Manager. Leia a descrição da vaga e responda cada momento da entrevista.

Você tem 2 anos de experiência com SQL e Power BI, usa Python em análises e nunca trabalhou com dbt.$q$, $q$dragon:final:HIRE$q$, null, $q$hard$q$, 100, 500, 200, $q$quiz$q$, $q${"text":"JOB POSTING - Data Analyst (Mid-level) - Remote (LATAM)\n\nAbout the role: You will partner with Product and Marketing to turn data into decisions.\n\nRequirements:\n- 2+ years of experience with SQL\n- Experience with Python or R\n- Power BI or Tableau\n- Advanced English for daily communication with US stakeholders\n\nNice to have:\n- dbt\n- A/B testing\n\nINTERVIEW (excerpts)\n\nRachel: \"Let's start. Tell me about yourself.\"\nRachel: \"I see dbt in our posting. Have you used it?\"\nRachel: \"Quick one: our weekly active users went from 40,000 to 34,000 last month. What's the percentage decrease?\"\nRachel: \"Tell me about a time your analysis was wrong.\"\nRachel: \"We'd like someone to start soon. How much notice do you need to give your current employer?\""}$q$::jsonb, null, null),
  ($q$interview-boss-nightmare$q$, $q$en-final$q$, $q$The Silent Panel$q$, $q$Pesadelo do English World$q$, $q$Entrevista técnica e comportamental em inglês, com números$q$, $q$Uma banca inteira em silêncio, que só fala para fazer a próxima pergunta. Sem sorrisos e sem segunda chance.$q$, $q$The Silent Panel entrevista em inglês e anota cada número errado e cada tempo verbal fora do lugar. Ela não exige sotaque perfeito: exige clareza, precisão e boas perguntas.$q$, $q$You are in the final round for a Data Analyst role at a global company. The panel asks everything in English. There are no hints in Nightmare Mode.$q$, $q$dragon:nightmare:HIRE$q$, null, $q$hard$q$, 150, 800, 300, $q$quiz$q$, null, $q$interview-boss$q$, null),
  ($q$the-empty-profile$q$, $q$car-github$q$, $q$O Perfil Vazio$q$, $q$Golem dos Repositórios Sem Nome$q$, $q$GitHub como vitrine profissional$q$, $q$Um golem feito de repositórios "teste1", forks esquecidos e quadradinhos verdes sem significado.$q$, $q$Recrutadores abrem o perfil, veem o Perfil Vazio e fecham a aba em 10 segundos. Derrote-o e seu GitHub passa a falar por você.$q$, $q$Uma recrutadora técnica vai olhar o GitHub do Rafael, candidato a analista de dados júnior, por 60 segundos. Este é o perfil hoje. Responda à revisão.$q$, $q$golem:career:GIT$q$, null, $q$medium$q$, 100, 220, 85, $q$quiz$q$, $q${"code":{"language":"text","source":"github.com/rafa-2003\nBio: (vazia)    Foto: avatar padrão    README de perfil: não existe\n\nPinned (fixados): nenhum\nRepositórios públicos (10):\n  teste1, teste2, aula-python-3, Untitled, curso-sql-modulo-4,\n  fork-de-awesome-python (fork sem alterações),\n  analise-vendas-ecommerce   (README completo, SQL + Power BI, 34 commits)\n  churn-telecom              (notebook + README com conclusões, 21 commits)\n  dashboard-rh-powerbi       (README com prints, 12 commits)\n  meu-site                   (HTML de 2019)\n\nÚltimo commit: há 3 dias (analise-vendas-ecommerce)"}}$q$::jsonb, null, null),
  ($q$the-ats-sentinel$q$, $q$car-resume$q$, $q$A Sentinela ATS$q$, $q$Autômato que Lê Currículos$q$, $q$Currículo, ATS e bullets de impacto$q$, $q$Uma máquina que filtra currículos antes de qualquer humano. Ela não entende colunas criativas nem frases vagas.$q$, $q$A Sentinela guarda a porta de milhares de vagas. Ela não é cruel: só procura as palavras certas, em um formato que consiga ler.$q$, $q$A Camila vai se candidatar à vaga abaixo. Leia a vaga e o trecho do currículo e responda à Sentinela.$q$, $q$automaton:career:ATS$q$, null, $q$medium$q$, 100, 240, 90, $q$quiz$q$, $q${"text":"**Vaga: Analista de Dados Júnior (Varejo)**\nRequisitos: SQL, Python, Power BI, Excel, Git e noções de estatística. Diferencial: experiência com indicadores de vendas.\n\n**Currículo da Camila (trecho)**\nFormato: PDF em duas colunas, com ícones e barras de nível (\"SQL ●●●●○\").\nHabilidades: SQL, Excel avançado, Power BI.\nExperiência: Assistente Comercial, Loja Aurora (2023-2025)\n• Responsável por relatórios.\n• Criei um dashboard de vendas no Power BI que reduziu o fechamento mensal de 6 horas para 1h30."}$q$::jsonb, null, null),
  ($q$the-silent-network$q$, $q$car-linkedin$q$, $q$A Rede Silenciosa$q$, $q$Máscara das Conexões Sem Resposta$q$, $q$LinkedIn, networking e mensagens$q$, $q$Uma máscara que sorri para todos e não responde a ninguém. Ela vive de convites genéricos e perfis sem história.$q$, $q$A Rede Silenciosa guarda as portas dos bastidores do mercado: indicações, conversas e vagas que nunca chegam aos sites. Só quem constrói relações de verdade passa por ela.$q$, $q$O Lucas quer usar o LinkedIn para conseguir a primeira vaga em dados. Veja o plano e o perfil dele e responda.$q$, $q$mask:career:in$q$, null, $q$medium$q$, 100, 250, 95, $q$quiz$q$, $q${"text":"**Perfil atual**\nTítulo (headline): \"Desempregado\"\nSobre: vazio. Projetos: nenhum. Foto: de uma festa, cortada.\n\n**Plano de networking**\nEnviar 5 convites personalizados por dia útil (5 dias por semana) durante 4 semanas para analistas e líderes de dados da região. A taxa de aceite estimada para convites personalizados é de 40%.\n\n**Mensagem que ele pretende mandar**\n\"Oi, tudo bem? Me arruma uma vaga aí?\""}$q$::jsonb, null, null),
  ($q$the-whiteboard-wraith$q$, $q$car-technical$q$, $q$O Espectro do Quadro Branco$q$, $q$Guardião da Entrevista Técnica$q$, $q$SQL, estatística e case de entrevista$q$, $q$Ele aparece no quadro branco quando o entrevistador diz "pode pensar em voz alta". Quem trava em silêncio é engolido.$q$, $q$O Espectro coleciona respostas certas dadas sem explicação e respostas erradas dadas com confiança. Ele só respeita quem mostra o raciocínio.$q$, $q$Esta é a etapa técnica de uma vaga de Analista de Dados Júnior em um e-commerce. O entrevistador mostra os dados abaixo e faz cinco perguntas.$q$, $q$wraith:career:SQL$q$, null, $q$hard$q$, 100, 280, 110, $q$quiz$q$, $q${"text":"**clientes**: 1 Ana, 2 Bia, 3 Caio, 4 Davi\n**pedidos** (pedido_id, cliente_id, valor): (10, 1, 120), (11, 1, 80), (12, 2, 200), (13, 2, 80), (14, 3, 520)\n\n**Teste A/B do checkout**\nVersão A: 1.000 visitantes, 50 compras. Versão B: 1.000 visitantes, 62 compras.","code":{"language":"sql","source":"SELECT c.nome, COUNT(p.pedido_id) AS pedidos\nFROM clientes c\nLEFT JOIN pedidos p ON p.cliente_id = c.cliente_id\nGROUP BY c.nome;"}}$q$::jsonb, null, null),
  ($q$the-mirror-witch$q$, $q$car-behavioral$q$, $q$A Bruxa do Espelho$q$, $q$Guardiã da Entrevista Comportamental$q$, $q$STAR, perguntas difíceis, salário e perguntas ao entrevistador$q$, $q$O espelho dela mostra como você soa para quem está do outro lado da mesa. Respostas vagas viram fumaça.$q$, $q$A Bruxa do Espelho fez milhares de entrevistas. Ela sabe que a pergunta "fale de um erro" não é sobre o erro, e sim sobre o que você fez depois.$q$, $q$A Júlia está na entrevista comportamental com a gestora de dados. Leia a resposta dela para "Conte sobre uma vez em que você errou" e responda à Bruxa.$q$, $q$witch:career:STAR$q$, null, $q$hard$q$, 100, 290, 110, $q$quiz$q$, $q${"text":"**Resposta da Júlia**\n\"(1) No estágio, eu era responsável pelo relatório semanal de vendas da diretoria.\n(2) Numa segunda-feira, percebi que o relatório da semana anterior tinha somado as devoluções como venda.\n(3) Avisei minha gestora na hora, corrigi a consulta, reenviei o relatório com uma nota explicando a diferença e criei uma checagem que compara o total com o sistema financeiro antes de cada envio.\n(4) Desde então, não tivemos nenhuma divergência em 8 meses, e a checagem virou padrão para outros dois relatórios.\""}$q$::jsonb, null, null),
  ($q$career-final-boss$q$, $q$car-final$q$, $q$O Comitê de Contratação$q$, $q$Guardião Final do Career Realm$q$, $q$O processo seletivo completo, da candidatura à oferta$q$, $q$Três cavaleiros em uma armadura só: o recrutador, a gestora e o diretor. Eles decidem juntos quem atravessa o portão.$q$, $q$O Comitê de Contratação já viu candidatos brilhantes caírem por um e-mail sem resposta e candidatos medianos vencerem pela clareza. Ele avalia o processo inteiro, não um momento.$q$, $q$O Pedro está na reta final de dois processos seletivos para Analista de Dados Júnior. Leia a linha do tempo e as duas ofertas, e responda ao Comitê.$q$, $q$knight:final:JOB$q$, null, $q$hard$q$, 100, 500, 200, $q$quiz$q$, $q${"text":"**Linha do tempo**\n• Segunda: candidatura na empresa Orion (vaga pede SQL, Power BI e comunicação com áreas de negócio).\n• Quarta: teste técnico da Orion com prazo de 3 dias. O Pedro não sabe resolver uma das 5 questões.\n• Sexta: entrevista final na empresa Vega.\n• Segunda seguinte: duas ofertas na mesa.\n\n**Oferta A (Orion)**: CLT, R$ 4.500 por mês, com 13º salário, férias remuneradas com 1/3 e plano de saúde.\n**Oferta B (Vega)**: PJ, R$ 5.200 por mês, 12 meses por ano, sem benefícios."}$q$::jsonb, null, null),
  ($q$career-final-nightmare$q$, $q$car-final$q$, $q$O Conselho das Sombras$q$, $q$Pesadelo do Career Realm$q$, $q$Negociação, remuneração completa e sinais de alerta$q$, $q$Atrás do Comitê havia um conselho escondido. Ele testa se você sabe quanto vale, o que aceitar e o que recusar.$q$, $q$O Conselho das Sombras já viu boas carreiras começarem com uma oferta mal calculada e um teste técnico abusivo aceito por medo. Ele só abre o portão a quem decide com números e com respeito por si.$q$, $q$A Bia recebeu uma proposta para Analista de Dados Pleno e está no meio de outro processo. Leia o caso e responda ao Conselho. Não há dicas no Modo Pesadelo.$q$, $q$knight:nightmare:JOB$q$, null, $q$hard$q$, 150, 800, 300, $q$quiz$q$, $q${"text":"**Proposta da empresa Atlas**\n• CLT, salário de R$ 6000 por mês, com 13º salário e férias remuneradas com 1/3.\n• A empresa deposita 8% de FGTS sobre os 12 salários, o 13º e as férias com 1/3.\n\n**Outro processo, empresa Borealis**\n• Pediu um \"teste técnico\" de 2 semanas que consiste em construir o dashboard real que a empresa vai usar, sem remuneração."}$q$::jsonb, $q$career-final-boss$q$, null)
on conflict (id) do update set stage_id = excluded.stage_id, name = excluded.name, epithet = excluded.epithet, theme = excluded.theme, description = excluded.description, lore = excluded.lore, problem = excluded.problem, art_key = excluded.art_key, dataset_id = excluded.dataset_id, difficulty = excluded.difficulty, max_hp = excluded.max_hp, xp_reward = excluded.xp_reward, coin_reward = excluded.coin_reward, kind = excluded.kind, context = excluded.context, requires_boss_id = excluded.requires_boss_id, archived_at = excluded.archived_at;
commit;
