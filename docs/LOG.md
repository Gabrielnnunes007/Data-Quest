# DATA QUEST · Log do projeto

> Diário de bordo: o que foi feito, quando, por quê e o que ficou pendente. A especificação atual do sistema está em [SPECS.md](SPECS.md).
>
> **Como manter:** a cada entrega, adicione uma entrada no topo da seção 3 (data, commit, o que mudou, o que precisa rodar no Supabase) e atualize a seção 1.

---

## 1. Estado atual (12/10/2026)

| Item | Valor |
|---|---|
| Último commit | `758bc96` feat: Etapa 1, conteúdo arquivado e Modo Prova sorteado |
| Última migration | `20261009000800_content_lifecycle.sql` |
| Seed | `supabase/seed-parts/parte-01-de-12.sql` a `parte-12-de-12.sql` |
| Conferência no banco | `1278 \| 56 \| 42 \| 22 \| 5` (exercícios, bosses, conquistas, missões bônus, questões por prova) |
| Testes | 22 blocos do motor + teste de atualização com progresso passando, lint com 0 erros, build ok |
| Produção | Gabriel atualizou o Supabase até a migration 0006 em 09/10. **Falta rodar a 0007 + seed** |

---

## 2. Linha do tempo

| Data | Commit | Tipo | Resumo | Supabase |
|---|---|---|---|---|
| 08/10 | `3a98251` | base | Primeira versão: 6 territórios, 49 fases, motor no Postgres, verificação de SQL/Python no navegador | migrations 0001–0003 + seed |
| 09/10 | `7973a68` | fix | Navegação entre telas sem precisar recarregar | — |
| 09/10 | `6f6a5ac` | fix | Error boundary: nunca mais tela toda em branco | — |
| 09/10 | `6696bd0` | fix | Tela preta no Chrome novo (`scrollTo` devolvendo Promise) | — |
| 09/10 | `0aee683` | feat | 740 exercícios (5 por missão) e provas de 10 perguntas com 80% | seed |
| 09/10 | `b7d717e` | fix | Seed dividido em partes para o SQL Editor | seed em partes |
| 09/10 | `04bcb77` | fix | Card do Modo Prova legível em telas estreitas | — |
| 09/10 | `63017c9` | feat | Modo Pesadelo nos 7 bosses finais | migration 0004 + seed |
| 09/10 | `aabc0d9` | feat | Grimório de Revisão, Simulado e Mapa de Fraquezas | migration 0005 + seed |
| 09/10 | `6929650` | feat | Code Review de SQL, Caso do Stakeholder e Desafio Diário | migration 0006 + seed (8 partes) |
| 09/10 | `d7ae2f5` | fix | Revisão geral: brechas de farm, corridas, seed e frontend | migration 0007 + seed (8 partes) |
| 12/10 | `f47ef50` | feat | 98 missões novas: caso aplicado e armadilhas em todas as fases | seed (11 partes) |
| 12/10 | `758bc96` | feat | Etapa 1 da Especificação Mestra: conteúdo arquivado, histórico protegido, missões bônus, prova de 5 sorteadas | migration 0008 + seed (12 partes) |
| 12/10 | `87dfd4f` | feat | Etapa 2: ofensiva recalculada, calendário, tempo medido, estudo externo retroativo e editável | migration 0009 |
| 12/10 | `86b76bf` | feat | Etapa 3: navegação no celular em 5 abas, títulos padronizados, barra Executar/Enviar fixa, "continuar de onde parou" | — |
| 13/10 | `4af120d` | feat | Etapa 4: 3 dicas progressivas, habilidades, erros comuns e solução comentada nos 755 exercícios de SQL, Python e Power BI | migration 0010 + seed (16 partes) |
| 13/10 | — | feat | Etapa 6: domínio das fases, Grimório por habilidade, Chefe da Memória, Portões da Memória, Central de Aventuras e Expedições | migration 0012 |
| 25/10 | — | feat | Plano de hoje no Início: minutos por bloco (Grimório, Desafio, Inglês, Campanha, Simulado) que enchem sozinhos | migration 0017 |
| 15/10 | — | feat | Visual de terror: fundo de masmorra em todas as telas e chefes macabros (garras, sangue, presas) | — |
| 15/10 | — | feat | Catálogo de equipamentos dobrado: 96 peças (16 por espaço), 36 na loja e 60 só como espólio | migration 0015 |
| 14/10 | — | feat | Poses do personagem desbloqueadas por nível | — |
| 14/10 | — | feat | Espólio em 3D: a peça nova aparece vestida no personagem, com Equipar agora | — |
| 14/10 | — | feat | Personagem 3D (KayKit, CC0): corpo pela classe, armaduras com peças reais, provador na Loja e no Inventário, comemoração ao equipar, aura de raridade e herói no Início | — |

---

## 3. Entregas em detalhe

### 25/10 · Plano de hoje
**Pedido:** "um cronograma: saber quanto tempo dedicar a cada coisa, tipo 30 min Grimório, 1h campanha".
- Painel **Plano de hoje** no Início: blocos Nas pausas (Grimório, Desafio Diário, Inglês) e Bloco focado (Campanha, Simulado), cada um com meta em minutos.
- Os blocos **enchem sozinhos** com o tempo que o app já mede por tela (`study_minutes.activity`): Grimório/Memória → Grimório; missões, provas, chefes e práticas → Campanha (ou Inglês, se for do English World); Desafio Diário; Simulado. Cada bloco conta até a própria meta, então sobrar tempo num não esconde a falta de outro.
- Cada bloco leva direto para a atividade (a próxima missão do SQL, a próxima de inglês, o Grimório...).
- Plano sugerido: dia útil 2h (Grimório 25, Desafio 15, Inglês 20, Campanha 60) e fim de semana 2h20 (Grimório 20, Campanha 90, Simulado 30). **Editar plano** muda os minutos de cada um; fica salvo na conta (`study_plans`, migration 0017, só o dono lê e escreve).
- Masmorras ficaram fora, a pedido. Estudo externo não entra no painel (continua em "Registrar estudo externo").

### 15/10 · Visual de terror
**Pedido:** "mais macabro, coisa de terror, tipo jogo" nos chefes, e uma imagem no fundo das telas.
- **Fundo:** parede de masmorra (textura de 9 KB gerada por `scripts/authoring/stone-wall.py`, sem arte de terceiros), duas tochas tremulando, névoa passando, brilho vermelho embaixo e vinheta. Fica atrás de tudo; os painéis continuam 92% opacos, então a leitura não muda. Respeita "reduzir movimento".
- **Chefes:** todos os 124 ganharam pilares, correntes, chão com poça de sangue, garras ossudas com pontas ensanguentadas, sangue escorrendo do topo, névoa, granulado e vinheta vermelha; olhos pulsando com lágrimas de sangue; bocas com presas (espectro, máscara, dragão, bruxa, autômato); paletas mais escuras.
- As imagens de referência enviadas não foram usadas: são arte de terceiros e o site é público. Supabase: nada a rodar.

### 15/10 · Mais equipamentos
**Pedido:** "tem poucos equipamentos... deixar maior com mais itens".
- 48 peças novas (8 por espaço), com temas de Python, Power BI, Estatística e carreira. Total: **96 peças, 16 por espaço**.
- Loja: +12 peças (uma comum de 150 e uma rara de 400 por espaço), total da loja 24.000 moedas. Espólio: +36 peças (2 raras, 2 épicas e 2 lendárias por espaço), total de 60.
- A loja cresceu pouco de propósito: o jogo inteiro paga ~19.300 moedas e o teste de economia exige que pague pelo menos 60% da loja. O grosso das novidades vem de chefes, Pesadelos, Memória e masmorras.
- Probabilidades, raridades, preços, os 6 espaços e o tratamento de repetidas **não mudaram**: o sorteio já escolhe entre todas as peças de espólio da raridade sorteada, então as novas entram sozinhas.
- No 3D: novas formas de arma (varinha, besta) e armaduras mistas (senhor da guerra, lâmina arcana, caçador) montadas com peças KayKit que já tínhamos.
- **Supabase:** rodar `supabase/migrations/20261015001500_more_equipment.sql` no SQL Editor (só insere/atualiza `inventory_items`; progresso e inventário intactos).

### 14/10 · Poses por nível
**Pedido:** item 3 das ideias depois do personagem 3D.
- Na tela Personagem, abaixo do herói, o seletor **Pose**: Descanso (nível 1), Guarda (5), Prontidão (10), Conjuração (15) e Meditação (20). As bloqueadas aparecem com cadeado e o nível.
- A pose escolhida vale em todo lugar onde o herói aparece (Personagem, Início, Provador, Espólio) e fica guardada neste aparelho (`localStorage`); é só visual, não precisa do banco.
- As animações vêm de um arquivo compartilhado (`anims-poses.glb`, 175 KB), baixado só quando uma pose diferente de Descanso está em uso. Como todos os corpos têm o mesmo esqueleto, servem para as 5 classes.
- `poses.ts` não importa Three.js, então as telas listam as poses sem carregar o 3D. Supabase: nada a rodar.

### 14/10 · Espólio em 3D
**Pedido:** item 2 das ideias depois do personagem 3D.
- Quando cai uma **peça nova** de equipamento (chefe, Pesadelo, Memória, conquista ou masmorra), abre a janela "Espólio encontrado!" com o personagem já vestindo a peça e comemorando, o nome, a raridade e de onde veio.
- **Equipar agora** usa o mesmo `equip_item` do Inventário; **Depois** só fecha. A peça já está na bolsa antes da janela abrir (quem concede é o servidor).
- Peça repetida (paga em moedas) e outros espólios continuam como aviso no topo. Só uma janela por vez.
- Nada muda em loot, probabilidades ou regras. Supabase: nada a rodar.

### 14/10 · Personagem 3D
**Pedido:** personagem 3D no estilo RPG mobile, girando 360° com zoom e vestindo o equipamento que já existe, sem modelos pagos nem gerados. Gabriel viu uma versão feita só com geometria, escolheu o visual do pacote KayKit Adventurers e depois aprovou todas as melhorias de equipamento.
- **Modelos:** KayKit Adventurers de Kay Lousberg (CC0, licença em `src/features/character3d/assets/LICENSE-KayKit.txt`). Os quatro personagens do pacote têm o mesmo esqueleto, e chapéus, elmos, capas, escudos e armas são peças rígidas presas a ossos com o mesmo nome: qualquer peça serve em qualquer corpo. `scripts/authoring/pack-glb.py` gera 5 corpos com Idle e Cheer (314 a 346 KB, contra 3,6 MB do original) e 4 bibliotecas de peças (38 a 86 KB). Cada tela baixa só o corpo da classe e as bibliotecas que o equipamento pede.
- **Classe vira corpo** (`profiles.avatar`, que já existia): Guerreiro = Cavaleiro com escudo, Arcanista = Mago com grimório, Ladino = Ladino com faca, Patrulheiro = Ladino encapuzado, Erudito = o barbudo com o grimório.
- **Os 6 espaços aparecem no corpo** (`gear.ts`, pelo `icon` e pela `rarity` de cada item): arma na mão (espada, montante, machado, machado de duas mãos no lugar do martelo, adaga para a Adaga do WHERE, cajado); armadura com peças reais (túnica: capa leve; placas: elmo e capa de cavaleiro; manto: chapéu e capa de mago; régia: elmo de urso e manto de pele; no Patrulheiro o capuz fica e o chapéu não entra); botas tingem as pernas; anel no pulso, amuleto no peito e relíquia flutuando ao lado (joias geométricas, o pacote não tem). Comum mantém as cores originais; rara, épica e lendária tingem e brilham em azul elétrico, violeta e dourado.
- **Aura:** o anel da plataforma assume a cor da melhor peça usada; épica e lendária levantam uma espiral de partículas.
- **Comemoração:** ao trocar de equipamento o personagem faz a animação Cheer e volta à Idle (nunca na primeira exibição, nem com "reduzir movimento").
- **Provador** (`TryOnButton`): "Experimentar" na Loja (inclusive itens bloqueados) e no Inventário mostra o personagem com a peça por cima do equipamento atual. Só prévia: nada é comprado nem equipado.
- **No Início:** o card do herói mostra o personagem (toque abre a tela Personagem). Ele comemora quando houve progresso desde a última visita neste aparelho (missões, chefes, ofensiva) e diz o que mudou; nada é gravado no banco, só no `localStorage`.
- **Controles:** arrastar ou um dedo gira, roda ou pinça aproxima com limites, e há botões de girar, aproximar, afastar e restaurar (acessíveis por teclado).
- **Base pronta para depois:** `viewport.ts` reúne o que toda cena 3D usa; `monster.ts` (esqueletos do KayKit Skeletons, CC0) e as poses por nível já estão no código e nos arquivos, mas ainda sem tela.
- **Leve:** Three.js e modelos só carregam onde o personagem aparece (`React.lazy`, URLs com hash e cache de um ano). A animação só roda com o personagem na tela e a aba visível. Ao sair, geometria, materiais e texturas são liberados. Sem WebGL, se um modelo não carregar ou se o contexto cair, volta o retrato 2D.
- **Sem mudanças** em loot, inventário, loja (preços e regras), raridades, espaços, duplicatas ou regras de estudo. Escudo e capacete não existem como espaço.
- **Testes:** o lint não rodou neste ambiente (registro npm bloqueado); o build real passa no deploy preview da Netlify. Validado no Chromium: tipos contra `@types/three` 0.186 e `@types/react` 19; modelo compactado idêntico ao original; as 5 classes; os 48 itens equipados um a um e no provador (cada um no espaço e na raridade certos); comemoração; 6 trocas seguidas (fica só a última); 10 trocas de classe e 15 montagens sem canvas sobrando; giro por mouse e toque; zoom por roda e pinça dentro dos limites; botões; falha de WebGL e modelo ausente caindo no retrato 2D; 360 px e desktop.
- **Supabase:** nada a rodar.

### 13/10 · Etapa 6: domínio, memória e Central de Aventuras
**Pedido:** seções 8 e 9 da Especificação Mestra. A numeração pula a 0011, que fica para as fases novas da Etapa 5.
- **Domínio da fase** (`get_mastery`): Em andamento, Dados insuficientes (menos de 5 respostas), Concluída, Em consolidação (últimos 10 abaixo de 80%, dica 3 em mais de 20% dos exercícios ou erro em revisão) e Dominada (3 acertos espaçados, sem erro de revisão em 14 dias e 80% ou mais). A tela Fraquezas mostra o estado de cada fase e a taxa de acerto por habilidade.
- **Grimório por habilidade:** cada card pode vir como outro exercício da mesma habilidade (`submit_review_as`); card em que o jogador errou muito sobe de caixa mais devagar. Cards atrasados há mais de 2 dias aparecem destacados.
- **Chefe da Memória:** opcional, 1 por dia, só aparece se há fase em consolidação ou card atrasado há mais de 3 dias. 3 exercícios que o jogador já resolveu; cada acerto tira uma parte dos 100 HP; erro não custa nada; dicas liberadas. Vale 60 XP e 20 moedas, uma vez.
- **Portão da Memória:** antes da primeira fase intermediária e da primeira avançada de cada trilha, 4 exercícios do nível anterior; vencê-lo (100 XP, 40 moedas) abre as missões. O portão só vale para fases liberadas **depois** da migration: quem já estava no meio não é bloqueado, e o card aparece como opcional.
- **Central de Aventuras e Expedições** no Início: a próxima ação recomendada com o motivo (cards atrasados, cards do dia, portão, chefe, fase em consolidação, missão, desafio diário) e 3 durações (10, 25 e 45 min) que montam a lista cabendo no tempo.
- **Tolerância:** sem a migration 0012 o site continua funcionando; a Central mostra só a próxima missão e o desafio diário.

### 13/10 · Etapa 4: dicas, habilidades e erros comuns
**Pedido:** seção 7 da Especificação Mestra (ajuda que ensina sem entregar a resposta).
- **Dicas:** cada exercício de SQL, Python e Power BI tem 3 dicas (pista, orientação, caminho), abertas em ordem pelo servidor (`get_exercise_hint`) e registradas em `hint_uses`.
- **Solução comentada:** nos exercícios de SQL e Python, abre depois de resolver ou depois de 3 tentativas erradas com a última dica aberta (`get_exercise_explanation`).
- **Erros comuns:** respostas erradas conhecidas recebem uma mensagem específica (`get_common_error`); respostas desconhecidas mantêm a orientação geral. O diagnóstico também compara o número de linhas e os nulos com o resultado esperado.
- **Habilidades:** cada exercício declara de 1 a 3 habilidades de `content/skills.ts` (base do Grimório por habilidade e do mapa de domínio da Etapa 6).
- **Build:** valida as dicas (3, distintas, sem repetir o enunciado), as habilidades, a solução comentada e se cada erro comum é mesmo errado.
- **Celular:** a barra fixa ganhou o botão Dica; "Enviar resposta" vira "Enviar" abaixo de 640 px para caber em 360 px.
- **Publicação por etapa:** a partir daqui cada etapa sobe e é testada antes da próxima. O trabalho já começado das Etapas 5 e 6 ficou guardado fora da branch.

### 13/10 · Etapa 5: expansão de SQL, Python e Power BI
**Pedido:** seções 3, 4 e 11 a 13 da Especificação Mestra (mais fases, 3/5/7 missões por nível, mais exercícios, progressão real de complexidade).
- **Fases novas (24, entre as existentes):** SQL 10 (texto e conversão, vários JOINs, agregação condicional, EXISTS, conjuntos, validação, janelas com frame, coortes, dados sujos, investigação), Python 9 (laços, funções, arquivos, exceções, apply, EDA, depuração, dados sujos, pipeline), Power BI 5 (relacionamentos, contexto, Power Query avançado, o inesperado, requisitos).
- **Fases existentes ampliadas:** todas as intermediárias e avançadas chegam a 5/7 missões obrigatórias com pelo menos 6 exercícios por missão (`content/expansion/ext-*.ts`). Ids existentes nunca mudam; o conteúdo novo entra depois do antigo.
- **Totais:** 54 fases com nível (22 SQL, 19 Python, 13 Power BI), 393 missões, 2249 exercícios, 80 chefes. Seed em 30 partes.
- **Migration 0011:** `private.open_inserted_stages()`. Fase nova no meio da trilha abre como reforço para quem já passou do ponto; quem ainda não chegou encontra a fase na ordem normal. Nada é fechado, movido para trás ou apagado.
- **Build:** agora exige os tamanhos (3/5/7 missões, 5/6 exercícios) em todas as fases com nível. Pares de enunciados parecidos que já existiam em fases antigas (5 em Power BI) viram aviso; nas fases novas continuam bloqueando.
- **Correção:** `applyExtras` aplica cada extensão em sequência (uma extensão pode ampliar uma missão criada por outra anterior).
- **Testes:** o teste de banco deixou de fixar números que dependem do conteúdo (nº de fases no mapa de fraquezas, 54 fases com nível no teste de atualização).
- **Pendências de conteúdo:** padronizar o arredondamento de py-reshape-m3-e2 e py-final-m3-e2; o chefe de py-pipeline mostra variações muito grandes (657%), válidas mas estranhas; 5 pares de enunciados parecidos antigos em Power BI.

### 13/10 · Etapa 8: Masmorras e cenários
**Pedido:** seções 22 e 23 da Especificação Mestra (dungeons com regras reais e identidade visual).
- **Masmorras (migration 0014):** 2 masmorras de 6 salas (Catacumbas do Esquema, nível 5; Labirinto dos Três Reinos, nível 20). Monstro perdoa erro; armadilha e chefe gastam uma das 3 tochas; baú abre sozinho. Os desafios saem de fases que o jogador já abriu e a correção é feita no servidor (mesmo mecanismo da Memória).
- **Sem perda:** acabar as tochas só encerra a travessia (sem perder XP, moedas ou fases) e dá para recomeçar na hora.
- **Recompensa:** a primeira vitória de cada masmorra paga XP e moedas (150/75 e 300/150); depois, uma vitória por dia rola espólio (30% e 50%), sem moedas nem XP. Não infla a economia.
- **Decisão:** as definições das 2 masmorras ficam na própria migration (upsert idempotente), não em `/content`: são quatro linhas de texto, não matéria de curso.
- **Cenários:** o `TerritoryArt` já existente (SVG, sem arquivo de imagem) passa a ser fundo da página de cada fase, e a masmorra ganhou um corredor em SVG (`DungeonArt`, ~2 KB). Sem imagem externa: nada falha ao carregar, não pesa no celular e o texto mantém contraste (degradê por cima).
- **Teste:** bloco novo no teste de banco (nível mínimo, sala fechada, tocha, baú, pagamento único, espólio por dia, recuo sem perda). `ui-check` agora abre `/masmorras`.

### 13/10 · Etapa 7: Personagem, equipamentos e espólios
**Pedido:** seção 19 da Especificação Mestra; decisão D8 (equipamento é só visual) e D5 (as trilhas Projeto, Inglês e Carreira não mudam).
- **Itens:** 48 peças únicas (6 espaços × 8): 24 vendidas (comum 150, rara 400, épica 900, lendária 2000 moedas; abrem nos níveis 1, 10, 15 e 26) e 24 só de espólio. Os 3 consumíveis continuam como eram.
- **Espólios:** chefes (35%), Pesadelos (100%), Chefe da Memória e Portão da Memória (20% e 30%) e conquistas épicas/lendárias (50% e 100%). O sorteio é `md5(jogador:origem:evento)`: recarregar ou repetir o evento nunca sorteia de novo. Peça repetida paga 25% do preço da raridade em moedas. Os espólios entram por triggers, sem mexer nas regras de chefe e memória.
- **Economia (medida no teste):** 1ª fase paga 310 moedas; o jogo todo paga ~19.300 (+ subidas de nível) contra 20.700 da loja inteira; lendárias são 5–25% do total.
- **Telas:** Personagem com 6 espaços e moldura do avatar pela melhor raridade; Inventário com abas Consumíveis, Equipamentos e Coleção (peças de espólio aparecem como "Ainda não encontrado"); Loja com filtro por espaço, bloqueio por nível e "Já possui"; aviso de espólio ao voltar de um chefe.
- **Adiado:** rubricas de projeto (a tabela `projects` não tem tela e a trilha Projeto não mudou, D5).
- **Compatível com banco antigo:** sem a migration 0013 a tela mostra só os consumíveis e o aviso de espólio fica calado.

### 12/10 · Etapa 3: celular e títulos
**Pedido:** seções 6 e 7 da Especificação Mestra (360 px sem rolagem lateral, tudo alcançável, títulos "Seção: título" centralizados).
- **Navegação:** menu lateral agrupado em Jornada, Estudar, Evolução e Personagem. No celular, 5 abas com ícone e rótulo (Início, Campanha, Estudar, Personagem, Mais); Estudar e Mais abrem uma folha com os destinos, então qualquer tela fica a 2 toques.
- **Exercícios no celular:** Executar e Enviar ficam numa barra fixa acima das abas; o botão flutuante de registrar estudo some nessas telas (ele cobria o Enviar) e o registro passa a ficar também na folha Estudar.
- **Causa da rolagem lateral** em Fase e Progresso: itens de grid com `min-width: auto` cresciam com textos de uma linha só. `.panel` agora tem `min-width: 0`.
- **Continuar de onde parou:** a última missão, prova, boss ou prática aberta neste aparelho aparece no Início enquanto não estiver concluída.
- **Teste novo:** `scripts/ui-check/run.sh` sobe banco + PostgREST + app local e abre 19 telas em 360×800 e 1366×768: 0 rolagens horizontais e 0 erros de console.

### 12/10 · `87dfd4f` · Etapa 2: ofensiva, calendário e tempo de estudo
**Pedido:** seções 17 e 18 da Especificação Mestra; decisões D6 (prova e tentativas erradas com 5+ min contam) e D7 (registro até 7 dias atrás, edição por 24 h).
- **Causa da ofensiva "presa":** só acertos e registros de hoje contavam, o número guardado nunca era recalculado e havia duas sequências na tela. Agora a ofensiva é recalculada dos dias válidos, as proteções ficam registradas por dia e o registro atrasado entra no dia certo.
- **Tempo:** pulsos por minuto (sem duplicar em duas abas), gráfico app + externo por dia/semana/mês e por área, totais conferidos contra os registros no teste.
- **Calendário** `/ofensiva` com dias válidos, protegidos (graça ou escudo), começados sem o mínimo e vazios, com ícone além da cor.
- **Testes:** ofensiva com lacunas, graça, escudo, devolução do escudo, risco, reinício; virada do dia em São Paulo × UTC; minuto duplicado; prova e tentativa errada validando o dia; limites do registro retroativo; edição e exclusão; totais do gráfico. Teste de atualização confere ofensiva e dias estudados intactos.

### 12/10 · `758bc96` · Etapa 1: proteção do progresso e regras da prova
**Pedido:** Especificação Mestra (DataQuest_Especificacao_Mestra.docx), auditoria e proposta aprovadas ("tudo aprovado!! pode seguir!!"). Decisões D1 (prova 5 de 10, passa com 4), D2 (sem espera), D3 (missões 4 e 5 das fases iniciais viram bônus) e a regra de nunca apagar progresso.
- **Nada de conteúdo é apagado:** o seed arquiva (`archived_at`) o que saiu de `/content`, e o motor, os simulados, o Grimório, o Desafio Diário e o app ignoram o que está arquivado. Antes, remover um exercício apagava as tentativas dos jogadores em cascata.
- **Histórico protegido no banco:** todas as FKs de tabelas de jogador para conteúdo viraram `on delete restrict`. Um `delete` de conteúdo já jogado agora falha.
- **Ids permanentes:** `content/id-registry.json` registra ids ativos e aposentados; reusar um id aposentado quebra o build.
- **Missões bônus:** nas 11 fases iniciais, as missões 4 e 5 continuam com os mesmos ids e o mesmo progresso, mas não bloqueiam mais a prova. Quem já tinha as 3 primeiras feitas tem a prova aberta pela própria migration (e de novo pelo seed, `private.reconcile_stage_progress()`).
- **Modo Prova:** 5 perguntas sorteadas do banco de 10, aprovação com 4, nova tentativa na hora com outro sorteio. O sorteio fica guardado até a entrega (recarregar não troca as perguntas). App antigo continua funcionando (corrige o banco inteiro, 8 de 10).
- **Frontend:** selo "Bônus" e contagem só das missões obrigatórias na fase, prova sorteada, link do mapa e voltar da fase apontam para o território certo (antes iam sempre para o SQL Kingdom).
- **Testes:** 22 blocos do motor (novos: missões bônus, prova sorteada, arquivamento, FK restrita, reconcile) e o novo `scripts/test-upgrade.sh`, que sobe o banco na versão de produção com jogadores no meio da campanha, aplica a migration 2× e as 12 partes do seed 2× e confere que XP, moedas, missões e tentativas não mudaram.
- **Supabase:** migration 0008 e depois as 12 partes do seed, todas em ordem. A conferência passa a dar `1278 | 56 | 42 | 22 | 5`.

### 12/10 · `f47ef50` · Mais missões por fase
**Pedido:** "acho que seria interessante ter mais missões em cada fase".
- Cada uma das 49 fases ganhou **2 missões novas** de 5 exercícios: 98 missões e 490 exercícios.
  - **Caso aplicado:** um pedido real de um time de dados resolvido com a habilidade da fase, junto com as das fases anteriores.
  - **Armadilhas:** os erros que entrevista e trabalho cobram (NULL, divisão inteira, JOIN que duplica, empate no top N, filtro do LEFT JOIN no WHERE, falsos amigos em inglês, eixo que não começa no zero, CLT × PJ...). Em Python, o código do colega já vem com o erro para você consertar.
- As missões novas entram depois das antigas (`content/extra/missions-*.ts`, campo `missions` do `applyExtras`), então nenhum id mudou e o progresso fica intacto. Fases já concluídas continuam concluídas.
- Todas as soluções SQL e Python foram executadas no build; os números das questões de escolha e resposta foram calculados a partir dos dados e conferidos.
- **Supabase:** sem migration. As 11 partes do seed, todas em ordem. A conferência passa a dar `1278 | 56 | 42`.

### 09/10 · `d7ae2f5` · Revisão geral do código
**Pedido:** "voce conseguiu achar algum bug? quer dar uma revisada geral no codigo inteiro?". Quatro revisões em paralelo (frontend, motor, segurança do banco, conteúdo e build); cada achado foi reproduzido antes de corrigir.
- **Segurança e farm (migration 0007):** projeto apagado e recriado pagava de novo; boss de quiz aceitava todas as alternativas num ataque só; fuso horário aceitava `+167h` e zerava os limites diários; Recovery Quest infinita dava Hint Tokens; dois envios paralelos pagavam duas vezes; prova reprovada revelava o gabarito em ~4 tentativas; sessão de estudo sem limite diário; tabelas novas com permissão de escrita padrão do Supabase. Detalhes em SPECS 5.8.
- **Motor:** streak não volta para trás, histórico com o XP real do XP Boost, simulados vencidos fechados, ataques depois de derrotar o boss não contam como erro no Mapa de Fraquezas.
- **Seed:** estacionar posições quebrava na segunda execução depois de remover conteúdo; exercícios removidos travavam a missão (agora são apagados); o cabeçalho das partes dizia que cada uma podia rodar sozinha, o que não é verdade.
- **Frontend:** conteúdo e histórico paginados (a API corta em 1000 linhas); resposta antiga do `useAsync` não sobrescreve a nova; falha ao atualizar o jogador depois de uma ação não vira "resposta errada"; `END`/`ABORT` no editor SQL não escapam mais da transação do sandbox; datas `timestamp` lidas em UTC; erro ao salvar o perfil aparece na tela.
- **Conteúdo:** respostas numéricas aceitam `52.000`, `52.000,50` e `50,000`; "on Thursday morning" aceito; explicação do Power BI não depende mais da ordem das opções. Todos os números dos 14 treinos e todas as chaves de quiz foram conferidos nos datasets: nenhum erro.
- **Supabase:** migration 0007 e depois as 8 partes do seed, todas em ordem. A conferência continua `788 | 56 | 42`.

### 09/10 · `6929650` · Prática: Code Review, Stakeholder e Desafio Diário
**Pedido:** "as que mais te ajudam a crescer são o Caso do Stakeholder e o Code review de SQL… o Desafio Diário… pode fazer essa parte tbm".
- **Drills:** nova tabela `drills`. As etapas são exercícios comuns com `drill_id` em vez de `mission_id`. RPC `submit_drill_step` com bloqueio por fase, ordem obrigatória e recompensa única.
- **8 Code Reviews:** INNER × LEFT JOIN, WHERE × HAVING, NULL no `<>`, fan-out no JOIN, divisão inteira, maio sem o dia 31, RANK sem PARTITION BY e média das médias.
- **6 Casos do Stakeholder:** queda de vendas, melhor vendedor, clientes ouro, devoluções, regiões e bônus de junho (pandas). Todos os números foram conferidos nos datasets antes de entrar no texto.
- **Desafio Diário:** sorteio por `md5(dia || id)`, recompensa única por dia e sequência por *gaps and islands*.
- 4 conquistas novas (Ritual Diário, Mente Afiada, Olho de Revisor, Tradutor de Negócio).
- As opções de múltipla escolha passaram a mostrar `código` e **negrito**.
- O site continua funcionando antes da migration rodar (a tela de Prática só fica vazia).
- **Supabase:** migration 0006 e depois as 8 partes do seed. A conferência dá `788 | 56 | 42`.

### 09/10 · `aabc0d9` · Grimório, Simulado e Mapa de Fraquezas
- **Grimório:** sistema de Leitner com 5 caixas (1, 3, 7, 14 e 30 dias). Um trigger em `mission_attempts` cria o card no primeiro acerto. Os exercícios já resolvidos entraram espalhados pelos 7 dias seguintes.
- **Simulado:** questões das missões concluídas, cronômetro, respostas em `private.mock_test_answers` até a entrega e aprovação com 70%.
- **Mapa:** nota por fase a partir de missões, revisões, prova, simulado e boss. O cálculo da nota fica em `src/lib/mastery.ts`.
- Telas de exercício extraídas para `ExerciseSolver`, compartilhado por todas as telas.
- **Supabase:** migration 0005 e depois o seed. A conferência dava `740 | 56 | 38`.

### 09/10 · `63017c9` · Modo Pesadelo
- 7 revanches opcionais (150 HP, sem dicas, +800 XP e +300 moedas) que abrem depois do boss final de cada território.
- Coluna `bosses.requires_boss_id`, com índices parciais para um boss regular e um Pesadelo por fase.
- Conquista e título **Lenda dos Dados**.
- **Supabase:** migration 0004 e depois o seed. A conferência dava `740 | 56 | 34`.

### 09/10 · `0aee683` + `b7d717e` · Mais conteúdo e seed em partes
- 444 exercícios e 245 perguntas novas (`content/extra/`). Os ids continuam os antigos, então o progresso foi mantido.
- O seed de ~1,1 MB passava do limite do SQL Editor, por isso agora também sai em partes de até ~200 KB.

### 09/10 · `7973a68`, `6f6a5ac`, `6696bd0` · Estabilidade do frontend
- Recarga automática quando um arquivo antigo some depois de um deploy, error boundaries e proteção contra tradutores que mexem no DOM.
- Causa da tela preta: o `useEffect` devolvia o retorno de `window.scrollTo`, que no Chrome novo é uma Promise, e o React tentava executá-la como limpeza.

---

## 4. Decisões registradas

| Decisão | Motivo | Alternativa descartada |
|---|---|---|
| Regras no Postgres (RPC `security definer`) | O cliente não consegue se dar XP | Calcular no frontend |
| Gabarito como hash no schema `private` | A resposta nunca trafega até o navegador | Enviar a solução e comparar no cliente |
| Conteúdo em TypeScript e build que executa as soluções | Conteúdo versionado, revisável e testado | Editar o banco na mão |
| Manter 5 exercícios por missão (não 25 por fase) | Fase mais longa não é fase mais profunda | Aumentar o número de missões |
| 12/10: 2 missões a mais por fase, com papel definido (caso aplicado e armadilhas) | Gabriel pediu mais missões; com papel definido, a fase fica mais profunda e não só mais longa | +1 missão por fase, ou mais missões só em SQL e Python |
| Pesadelo só nos 7 bosses finais e opcional | Desafio extra sem travar a progressão | Pesadelo nos 49 bosses |
| No Mapa, questão do simulado em branco conta como erro | Sem isso, quem responde só o que sabe tira nota alta | Ignorar as questões em branco |
| Desafio Diário sorteia entre todos os territórios | Ser igual para todo mundo | Sortear só do que o jogador já liberou |
| Drills reaproveitam a tabela `exercises` | O mesmo solver, as mesmas chaves e o mesmo build | Uma tabela de etapas separada |
| Frontend tolera migration ainda não aplicada | O deploy na Netlify é imediato e o SQL é manual | Quebrar até o banco ser atualizado |

---

## 5. Ideias e backlog

**Já sugeridas e ainda não feitas:**
- **Dados sujos de verdade:** missões com duplicatas, datas misturadas e chaves órfãs para limpar antes de responder.
- **Eventos sazonais:** um boss mundial temático (Black Friday, Copa) com recompensa cosmética.
- **Certificado por território:** página ou PDF com as habilidades comprovadas.
- **Portfólio automático / exportar soluções para o GitHub:** as melhores respostas viram um repositório.
- **Perfil público para o LinkedIn:** bosses derrotados, horas de estudo e conquistas.
- **Mentor socrático com IA:** quando o jogador erra, a IA faz perguntas em vez de dar a resposta (API do Claude via Edge Function do Supabase, com a chave no servidor).
- **Feedback de entregáveis por IA:** hoje as entregas são autoavaliadas pelo checklist.

**Melhorias técnicas anotadas:**
- O editor SQL roda no thread principal: uma query muito pesada (produto cartesiano grande) trava a aba. Mover o PGlite para um Web Worker com timeout.
- Bosses e missões removidos de `/content` não são apagados pelo seed. Se um boss mudar de id, apagar o antigo à mão antes do seed.
- `get_weakness_map` usa subconsultas correlacionadas por fase. Para muitos jogadores, reescrever com CTEs e um único `GROUP BY`.
- Desafio Diário: avaliar um sorteio por faixa de nível, mantendo o mesmo exercício para todos do mesmo nível.

---

## 6. Desafios de estudo deixados ao longo do caminho

- Por que o "Ranking interno" do Soberano Desperto pede `RANK()` e não `ROW_NUMBER()`? (empates)
- Como reescrever `get_weakness_map` com CTEs para 10 mil jogadores?
- Por que `day - row_number()` agrupa dias consecutivos (*gaps and islands*)?
- Por que ler `v_already` e depois inserir não basta para impedir pagamento duplo com duas requisições paralelas? (condição de corrida, *check-then-act*)
