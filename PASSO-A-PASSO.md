# Passo a passo para colocar o DATA QUEST no ar

Siga na ordem. Tempo total: uns 30 minutos. Tudo é gratuito e nenhum passo pede cartão.
Explicações técnicas de cada parte estão no [README](README.md).

---

## Parte 1: Supabase (banco, regras do jogo e login)

**1. Criar o projeto**
- Entre em https://supabase.com e faça login (pode ser com o GitHub).
- Clique em **New project**. Dê um nome (ex.: `data-quest`), crie uma senha do banco e guarde-a num gerenciador de senhas. Escolha a região **South America (São Paulo)**.
- Espere o projeto terminar de criar (1 a 2 minutos).

**2. Criar as tabelas e o motor do jogo**
- No menu lateral, abra **SQL Editor → New query**.
- Rode os 6 itens abaixo, **um de cada vez e nesta ordem**. Para cada um: abra o arquivo, copie tudo, cole no editor (apague o que estava antes) e clique em **Run**.
  1. `supabase/migrations/20261008000100_schema.sql` (tabelas e permissões)
  2. `supabase/migrations/20261008000200_game_engine.sql` (regras do jogo)
  3. `supabase/migrations/20261008000300_all_territories.sql` (Python, quiz e entregas)
  4. `supabase/migrations/20261009000400_nightmare.sql` (Modo Pesadelo)
  5. `supabase/migrations/20261009000500_study_tools.sql` (Grimório, Simulado e Mapa de Fraquezas)
  6. `supabase/migrations/20261009000600_practice.sql` (Code Review, Caso do Stakeholder e Desafio Diário)
  7. `supabase/migrations/20261009000700_hardening.sql` (correções de segurança da revisão geral)
  7. O conteúdo do jogo (fases, missões, bosses, conquistas e itens). Ele é grande demais para o SQL Editor de uma vez só, então está dividido em `supabase/seed-parts/`: rode `parte-01-de-11.sql`, depois `parte-02-de-11.sql`, e assim por diante até a última, **em ordem**.
- Em cada um, o resultado esperado é "Success. No rows returned".
- Para conferir, rode esta consulta. Tem que aparecer `1278 | 56 | 42`:
  ```sql
  select (select count(*) from exercises) as exercicios,
         (select count(*) from bosses) as bosses,
         (select count(*) from achievements) as conquistas;
  ```

**3. Liberar o cadastro sem confirmação de e-mail (temporário)**
- Abra **Authentication → Sign In / Providers → Email**.
- Deixe **Email** ativado e **desative "Confirm email"**. Assim você entra logo depois de criar a conta, sem precisar configurar envio de e-mail.

**4. Copiar a URL e a chave pública**
- **Project Settings → Data API**: copie a **Project URL** (`https://xxxx.supabase.co`).
- **Project Settings → API Keys**: copie a **Publishable key** (`sb_publishable_...`). Se o painel mostrar a aba **Legacy API Keys**, a chave **anon public** também funciona.
- ⚠️ **Não copie a secret key nem a service_role.** O app não usa essas chaves e elas nunca podem ir para o site.

---

## Parte 2: GitHub (onde o código fica guardado)

**5. Criar o repositório**
- Em https://github.com/new, crie um repositório **Private** chamado `data-quest`. Não marque "Add a README".

**6. Enviar os arquivos**
- Descompacte o `data-quest.zip`.
- Na página do repositório, clique em **uploading an existing file** e arraste **o conteúdo** da pasta `data-quest`: as pastas `content`, `public`, `scripts`, `src`, `supabase` e os arquivos soltos (`package.json`, `netlify.toml` etc.). Não arraste a pasta `data-quest` inteira e não arraste a pasta `.git`, se ela aparecer.
- No Mac, os arquivos que começam com ponto (`.gitignore`, `.env.example`) ficam ocultos. Aperte **Cmd + Shift + .** no Finder para mostrá-los e arraste junto.
- Clique em **Commit changes**.
- Confira se `netlify.toml` e `package.json` ficaram na **raiz** do repositório. Se ficarem dentro de uma subpasta, o Netlify não encontra.

> Alternativa: se você me disser o nome do repositório e ele estiver conectado aqui, eu mesmo envio o código com o histórico de commits.

---

## Parte 3: Netlify (deixa o app na internet)

**7. Importar o projeto**
- Entre em https://app.netlify.com com o GitHub.
- Clique em **Add new project → Import an existing project → GitHub** e escolha `data-quest`.
- Não mude nada nas configurações de build, porque elas vêm do `netlify.toml` (comando `npm run build`, pasta `dist`, Node 22).

**8. Cadastrar as variáveis (antes de clicar em Deploy)**
Na mesma tela, em **Add environment variables** (ou depois em **Project configuration → Environment variables**):

| Nome | Valor |
|---|---|
| `VITE_SUPABASE_URL` | a URL do passo 4 |
| `VITE_SUPABASE_ANON_KEY` | a chave `sb_publishable_...` (ou a anon public) do passo 4 |

Os nomes precisam ser **exatamente** esses, com o prefixo `VITE_`. Sem o prefixo, o app não enxerga a variável.

**9. Publicar**
- Clique em **Deploy**. Se você cadastrou as variáveis depois, vá em **Deploys → Trigger deploy → Deploy project** (as variáveis entram no site na hora do build).
- Espere o build ficar verde (**Published**). Leva de 1 a 3 minutos.

**10. Conferir**
- Abra `https://SEU-PROJETO.netlify.app`. Tem que aparecer a tela de login com **"Continue sua jornada"**.
- Se aparecer **"O portal ainda não está conectado"**, as variáveis do passo 8 estão faltando ou com o nome errado.
- No Supabase, em **Authentication → URL Configuration → Site URL**, coloque esse endereço.

---

## Parte 4: Criar seu personagem e fechar o cadastro

**11. Criar a sua conta**
- No site, clique em **Criar conta**, preencha seu nome, e-mail e senha e clique em **Começar agora**.
- Você cai direto no painel com **"Olá, Gabriel!"**, nível 1, 1 Streak Shield e 1 Hint Token no inventário.

**12. Fechar o cadastro público**
- No Supabase, abra **Authentication → Sign In / Providers**.
- **Desative "Allow new users to sign up"**. Assim ninguém mais cria conta no seu app.
- Se quiser, reative **"Confirm email"** (o passo 3 era só para facilitar o primeiro cadastro).

**13. Testar o fluxo principal**
- **Campanha → SQL Kingdom → SELECT → Missão 1**. Escreva uma consulta, clique em **Executar** para ver o resultado e depois em **Enviar resposta**.
- Ao acertar, aparece **"Resposta correta!"**, o XP sobe e surge o aviso de conquista.
- No celular, abra o mesmo endereço. A navegação fica na barra inferior (Início, Campanha, Missões, Progresso, Perfil).

A primeira missão demora alguns segundos para abrir, porque o navegador baixa o banco SQL local (uns 3 MB). Depois fica em cache.

---

## Se algo der errado

| Sintoma | O que fazer |
|---|---|
| Tela "O portal ainda não está conectado" | Confira o nome das variáveis no Netlify (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) e faça **Trigger deploy** |
| Build vermelho no Netlify | Abra o log do deploy. Se citar `package.json` não encontrado, ele não está na raiz do repositório (passo 6) |
| Página branca ou 404 ao recarregar `/campanha` | `netlify.toml` não está na raiz do repositório (passo 6) |
| Erro ao rodar o 2º, 3º ou 4º arquivo SQL | Algum arquivo foi pulado ou rodado fora de ordem. Rode de novo a partir do 1º; os quatro podem ser reaplicados |
| Exercício de Python fica em "Preparando o Python" | Na primeira vez o navegador baixa o Python (uns 15 MB). Espere alguns segundos; se a rede bloquear a CDN jsdelivr, recarregue em outra rede |
| Login pede para confirmar o e-mail | "Confirm email" está ativado (passo 3). Desative, ou confirme o usuário em **Authentication → Users** |
| "E-mail ou senha não conferem" | Confira o e-mail em **Authentication → Users**; dá para redefinir a senha por lá |
| Painel carrega mas sem fases | O conteúdo não rodou. Repita o item 4 do passo 2 (todas as partes, em ordem) e a consulta de conferência |
| "Query is too large" ou o SQL Editor trava | Use as partes de `supabase/seed-parts/` em vez do `seed.sql` inteiro. Se preferir o terminal, rode o arquivo inteiro: `psql "<connection string>" -f supabase/seed.sql` (a connection string fica em **Connect** no topo do painel) |
| Editor SQL fica em "carregando" | Conexão lenta baixando o banco local. Espere ou recarregue a página |

Se continuar com problema, me mande um print da tela e, se tiver, a mensagem de erro do log do Netlify.

---

## Se você já tinha instalado a versão anterior
Não precisa apagar nada nem refazer o projeto:
1. No **SQL Editor**, rode `supabase/migrations/20261008000300_all_territories.sql` depois `supabase/migrations/20261009000400_nightmare.sql`, `supabase/migrations/20261009000500_study_tools.sql`, `supabase/migrations/20261009000600_practice.sql` e `supabase/migrations/20261009000700_hardening.sql`.
2. Depois rode as partes de `supabase/seed-parts/`, em ordem.
3. Suba os arquivos novos para o GitHub. O Netlify publica sozinho.
4. Entre no app de novo: seu progresso continua e os territórios novos aparecem abertos.

**Atualização com 5 exercícios por missão e provas de 10 perguntas:** se você já rodou o `20261008000300_all_territories.sql` antes, basta rodar as partes de `supabase/seed-parts/`, em ordem. As missões que você já concluiu continuam concluídas e ganham exercícios extras para revisar. As provas passam a exigir 80% (8 de 10).

**Atualização do Modo Pesadelo:** rode `supabase/migrations/20261009000400_nightmare.sql` no **SQL Editor** e depois as partes de `supabase/seed-parts/`, em ordem (a migration tem que vir antes, senão o seed reclama da coluna `requires_boss_id`). A consulta de conferência passa a mostrar `740 | 56 | 34`. Seu progresso não muda.

**Atualização do Grimório, Simulado e Mapa de Fraquezas:** rode `supabase/migrations/20261009000500_study_tools.sql` no **SQL Editor** e depois as partes de `supabase/seed-parts/`, em ordem. Os exercícios que você já resolveu entram no Grimório espalhados pelos próximos 7 dias, para não chegar tudo de uma vez. A consulta de conferência passa a mostrar `740 | 56 | 38`.

**Atualização da Prática (Code Review, Caso do Stakeholder e Desafio Diário):** rode `supabase/migrations/20261009000600_practice.sql` no **SQL Editor** e depois as partes de `supabase/seed-parts/` (agora são 8), em ordem. A migration tem que vir antes, senão o seed reclama da tabela `drills`. A consulta de conferência passa a mostrar `788 | 56 | 42` (os 48 exercícios a mais são as etapas dos treinos). Enquanto a migration não roda, o site continua funcionando: só a tela de Prática fica vazia.

**Atualização de segurança (revisão geral):** rode `supabase/migrations/20261009000700_hardening.sql` no **SQL Editor** e depois as partes de `supabase/seed-parts/`, **todas e em ordem**. A migration pode ser rodada mais de uma vez sem problema.

**Mais missões (2 novas por fase):** não tem migration. Rode as 11 partes de `supabase/seed-parts/`, **todas e em ordem** (01 a 11). A conferência passa a dar `1278 | 56 | 42`. Fases que você já concluiu continuam concluídas, e as missões novas ficam abertas para jogar; nas fases em andamento, elas entram antes do Modo Prova.

---

## Para mudar algo depois
- **Código ou visual:** edite os arquivos no GitHub (ícone de lápis) e salve. O Netlify publica sozinho em 1 a 3 minutos.
- **Missões, bosses, XP, conquistas:** edite os arquivos em `content/`, rode `npm run content:build` no seu computador e rode as partes novas de `supabase/seed-parts/` no **SQL Editor**, em ordem. O seed pode ser reaplicado quantas vezes quiser sem duplicar nada e sem apagar seu progresso.
- **Recompensas da loja:** edite direto no app, na tela **Loja**.
