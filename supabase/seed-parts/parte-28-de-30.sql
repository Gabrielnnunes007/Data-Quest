-- DATA QUEST seed, parte 28 de 30. GERADO por scripts/build-content.mts.
-- Rode TODAS as partes, em ordem (01, 02, ...). Para repetir, repita a sequência inteira a partir da 01:
-- uma parte sozinha pode depender da anterior. Repetir a sequência não duplica nada.
begin;
insert into private.exam_answers (question_id, correct_index, explanation) values
  ($q$py-dirty-q2$q$, 1, $q$O pandas 2 infere um formato único a partir da primeira data. Com errors="coerce", o que não segue esse formato vira NaT em silêncio.$q$),
  ($q$py-dirty-q3$q$, 1, $q$NaN <= 0 é False, então "não existe nenhum <= 0" é verdade mesmo com NaN. As demais dão False para NaN do lado que precisa ser True.$q$),
  ($q$py-dirty-q4$q$, 3, $q$O merge interno descarta linhas sem par sem avisar. Com how="left", elas aparecem com nulos e uma checagem (assert ou isna) as revela.$q$),
  ($q$py-dirty-q5$q$, 2, $q$astype(str) transforma o ausente em um texto de verdade. Os acessores .str já ignoram nulos, então o astype é desnecessário e perigoso.$q$),
  ($q$py-dirty-q6$q$, 1, $q$keep="last" é posicional: só depois de ordenar por data a última posição corresponde à versão mais recente.$q$),
  ($q$py-dirty-q7$q$, 1, $q$Duplicata exata pode ser removida automaticamente; conflito de conteúdo exige decisão de alguém que conheça o processo. Escolher uma versão por regra arbitrária esconde o problema.$q$),
  ($q$py-dirty-q8$q$, 3, $q$O funil é cumulativo: cada etapa filtra o que sobrou da anterior, e as diferenças entre etapas mostram quanto cada regra removeu.$q$),
  ($q$py-dirty-q9$q$, 2, $q$Em regex o ponto casa com qualquer caractere e apagaria o texto inteiro. Com regex=False o ponto é literal.$q$),
  ($q$py-dirty-q10$q$, 2, $q$Um erro isolado repetido em várias pessoas aponta para uma causa comum, como um campo livre sem validação. Percentuais altos sobre bases pequenas enganam.$q$),
  ($q$py-pipeline-q1$q$, 3, $q$Entrada e saída definidas, sem efeito colateral, é o que permite encadear, testar e reordenar etapas.$q$),
  ($q$py-pipeline-q2$q$, 2, $q$pipe passa o DataFrame como primeiro argumento da função, seguido pelos argumentos extras.$q$),
  ($q$py-pipeline-q3$q$, 1, $q$Uma função sem return devolve None, e o erro costuma aparecer na etapa seguinte com uma mensagem confusa.$q$),
  ($q$py-pipeline-q4$q$, 4, $q$O valor padrão é avaliado na definição da função, e uma lista mutável acumula resíduos entre chamadas. Use None como padrão.$q$),
  ($q$py-pipeline-q5$q$, 3, $q$Entradas externas pedem exceções explícitas e acionáveis. assert serve para suposições internas e pode ser desligado.$q$),
  ($q$py-pipeline-q6$q$, 2, $q$Chaves repetidas do outro lado criam várias linhas para cada linha original. Compare len antes e depois ou use validate="m:1".$q$),
  ($q$py-pipeline-q7$q$, 1, $q$Perdas silenciosas viram decisões conscientes quando são medidas e explicadas.$q$),
  ($q$py-pipeline-q8$q$, 4, $q$Converter unidade acumula a cada execução. Limpezas de texto e remoção de duplicatas convergem.$q$),
  ($q$py-pipeline-q9$q$, 3, $q$Sem desempate, itens empatados podem aparecer em ordens diferentes, e o relatório muda sem que os dados tenham mudado.$q$),
  ($q$py-pipeline-q10$q$, 3, $q$Agregações e filtros reduzem linhas por natureza. Um merge que aumenta o número de linhas multiplicou registros.$q$),
  ($q$py-pipeline-q11$q$, 2, $q$Com o try dentro do laço, um item inválido é marcado e o processamento segue. Fora do laço, o primeiro erro encerra tudo.$q$),
  ($q$py-pipeline-q12$q$, 1, $q$Código igual e resultado diferente aponta para os dados; contagens por etapa localizam onde a diferença nasce.$q$),
  ($q$py-pipeline-q13$q$, 4, $q$Funções são valores: uma lista de etapas é uma receita editável, sem alterar o motor que a executa.$q$),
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
  ($q$pbi-relationships-q1$q$, 3, $q$RELATED sobe da linha atual até o lado "um" de uma cadeia de relacionamentos muitos-para-um, onde existe um único valor para devolver.$q$),
  ($q$pbi-relationships-q2$q$, 4, $q$O lado "um" exige valores únicos. Com duplicatas, sobra apenas a cardinalidade muitos-para-muitos.$q$),
  ($q$pbi-relationships-q3$q$, 4, $q$Entre duas tabelas só pode haver um caminho ativo. Os demais ficam disponíveis para medidas com USERELATIONSHIP.$q$),
  ($q$pbi-relationships-q4$q$, 1, $q$O relacionamento precisa existir no modelo. A função só o liga durante a avaliação da expressão.$q$),
  ($q$pbi-relationships-q5$q$, 3, $q$Uma direção Ambas no modelo afeta tudo e pode gerar caminhos ambíguos. CROSSFILTER limita o efeito a um cálculo.$q$),
  ($q$pbi-relationships-q6$q$, 4, $q$Segmentadores usam sempre o caminho ativo. Para filtros independentes por papel, cada papel precisa da sua cópia da dimensão.$q$),
  ($q$pbi-relationships-q7$q$, 4, $q$Um relacionamento liga uma coluna de cada lado. Chaves compostas viram uma coluna só, de preferência no Power Query.$q$),
  ($q$pbi-relationships-q8$q$, 1, $q$Chaves só se encontram com valores idênticos. Separe a data da hora no Power Query antes de relacionar.$q$),
  ($q$pbi-relationships-q9$q$, 3, $q$Linhas sem par ficam ligadas à linha em branco da dimensão. O valor some em silêncio, por isso vale conferir chaves órfãs.$q$),
  ($q$pbi-relationships-q10$q$, 3, $q$O filtro de Categoria chega a fVendas, mas não sobe até dCliente. Contar os IDs distintos na fato respeita o filtro.$q$),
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
  ($q$pbi-context-q1$q$, 3, $q$Para uma linha virar filtro é preciso transição de contexto (CALCULATE ou uma medida).$q$),
  ($q$pbi-context-q2$q$, 4, $q$CALCULATE ( SUM ( fVendas[Valor] ) ) transforma a linha do cliente em filtro e calcula o total de cada um.$q$),
  ($q$pbi-context-q3$q$, 4, $q$Toda referência a medida é envolvida por CALCULATE, por isso há transição de contexto em cada linha.$q$),
  ($q$pbi-context-q4$q$, 1, $q$Um sobe até um valor único; o outro desce até um conjunto de linhas, que pode ser contado ou iterado.$q$),
  ($q$pbi-context-q5$q$, 3, $q$EARLIER ainda funciona, mas a VAR é mais legível e menos sujeita a erro: é avaliada uma vez, onde é declarada.$q$),
  ($q$pbi-context-q6$q$, 4, $q$Variáveis são avaliadas onde são declaradas e depois funcionam como constantes. Por isso evitam transições de contexto indesejadas.$q$),
  ($q$pbi-context-q7$q$, 4, $q$O total recalcula a fórmula sem filtro de cliente. Iterar os clientes aplica a regra a cada um e soma os resultados.$q$),
  ($q$pbi-context-q8$q$, 1, $q$A transição de contexto filtra por todas as colunas. Linhas idênticas passam no mesmo filtro.$q$),
  ($q$pbi-context-q9$q$, 3, $q$A fato só tem quem comprou. Só a dimensão enxerga os clientes sem vendas.$q$),
  ($q$pbi-context-q10$q$, 3, $q$Em cálculos linha a linha, referencie as colunas da própria linha dentro do iterador.$q$),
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
  ($q$pbi-pq-advanced-q1$q$, 3, $q$A externa completa une os pares encontrados com as linhas sem par dos dois lados.$q$),
  ($q$pbi-pq-advanced-q2$q$, 1, $q$A anti direita devolve as linhas da segunda tabela que não encontraram par na primeira.$q$),
  ($q$pbi-pq-advanced-q3$q$, 2, $q$Uma chave repetida do lado direito multiplica as linhas da esquerda. Garanta chave única antes de mesclar.$q$),
  ($q$pbi-pq-advanced-q4$q$, 2, $q$Chaves de texto precisam ser padronizadas (maiúsculas, espaços) antes da mesclagem.$q$),
  ($q$pbi-pq-advanced-q5$q$, 3, $q$O acréscimo casa colunas pelo nome exato, e nomes em M diferenciam maiúsculas e minúsculas.$q$),
  ($q$pbi-pq-advanced-q6$q$, 1, $q$Sem agregação, cada célula do resultado só pode receber um valor.$q$),
  ($q$pbi-pq-advanced-q7$q$, 2, $q$Numa tabela de pedidos, Contar Linhas conta pedidos. Clientes distintos pedem uma contagem distinta da chave.$q$),
  ($q$pbi-pq-advanced-q8$q$, 2, $q$Um parâmetro troca o valor em todas as consultas que o usam e pode ser ajustado no serviço.$q$),
  ($q$pbi-pq-advanced-q9$q$, 3, $q$Consultas nativas costumam encerrar o folding. "Exibir Consulta Nativa" ajuda a verificar até onde ele vai.$q$),
  ($q$pbi-pq-advanced-q10$q$, 4, $q$Sem carga, a consulta segue disponível como etapa e não vira tabela no modelo.$q$),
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
  ($q$pbi-unexpected-q1$q$, 3, $q$Totais em DAX não somam as células: a medida é calculada de novo com menos filtros. Para razões, o resultado é a razão dos totais.$q$),
  ($q$pbi-unexpected-q2$q$, 1, $q$O Power BI cria um membro em branco na dimensão para as linhas da fato cuja chave não encontra par (ou é nula).$q$),
  ($q$pbi-unexpected-q3$q$, 2, $q$A expansão gera uma linha para cada correspondência. Chaves repetidas na tabela da direita duplicam as linhas da esquerda.$q$),
  ($q$pbi-unexpected-q4$q$, 4, $q$Com filtro único, o filtro vai da dimensão para a fato. Para contar clientes que compraram, conte na fato (DISTINCTCOUNT) ou ajuste a direção só na medida.$q$),
  ($q$pbi-unexpected-q5$q$, 4, $q$USERELATIONSHIP ativa o relacionamento inativo dentro do CALCULATE; filtrar a coluna de entrega não troca o relacionamento usado pelo eixo.$q$),
  ($q$pbi-unexpected-q6$q$, 4, $q$Na comparação com =, BLANK é convertido para 0 e o resultado é TRUE. O operador estrito == devolve FALSE.$q$),
  ($q$pbi-unexpected-q7$q$, 4, $q$Contagens distintas não são aditivas: quem comprou em vários meses entra em cada mês, mas uma vez no período inteiro.$q$),
  ($q$pbi-unexpected-q8$q$, 4, $q$O filtro de visual define o contexto de todas as células, incluindo o Total.$q$),
  ($q$pbi-unexpected-q9$q$, 4, $q$Comparar um período parcial com um completo exagera a queda. Use intervalos equivalentes e informe a data dos dados.$q$),
  ($q$pbi-unexpected-q10$q$, 3, $q$Filtros de coluna no CALCULATE substituem os filtros existentes na mesma coluna. KEEPFILTERS faria a interseção.$q$),
  ($q$pbi-requirements-q1$q$, 2, $q$Médias dependem do denominador e do conjunto considerado. A mesma frase pode gerar números muito diferentes.$q$),
  ($q$pbi-requirements-q2$q$, 2, $q$Fatos de grãos diferentes se comparam no grão comum mais alto. Descer abaixo dele exige uma regra de rateio.$q$),
  ($q$pbi-requirements-q3$q$, 3, $q$Churn mede a perda sobre quem podia ser perdido: a base do início do período.$q$),
  ($q$pbi-requirements-q4$q$, 4, $q$6 - 5 = 1 p.p.; 6 / 5 - 1 = 20% de variação relativa.$q$),
  ($q$pbi-requirements-q5$q$, 3, $q$Colunas calculadas são fixadas na atualização e não enxergam segmentadores; medidas são avaliadas no contexto do visual.$q$),
  ($q$pbi-requirements-q6$q$, 1, $q$A meta proporcional (pro rata) compara grandezas do mesmo período e mostra se o ritmo está adequado.$q$),
  ($q$pbi-requirements-q7$q$, 2, $q$Numerador e denominador precisam cobrir o mesmo conjunto; a regra para lojas sem meta deve estar no requisito.$q$),
  ($q$pbi-requirements-q8$q$, 2, $q$A polaridade faz parte da definição do KPI e precisa guiar a formatação condicional.$q$),
  ($q$pbi-requirements-q9$q$, 3, $q$A taxa geral é ponderada pelo volume de cada canal; mudanças de composição podem inverter a tendência (paradoxo de Simpson).$q$),
  ($q$pbi-requirements-q10$q$, 2, $q$Comparar com uma referência independente e com quem vive a operação é o que mostra se o número responde à pergunta certa.$q$),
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
  ($q$proj-dashboard-q8$q$, 1, $q$O efeito 3D faz as fatias da frente parecerem maiores. Se precisar de partes de um todo, prefira barras ou uma pizza simples com poucas fatias.$q$)
on conflict (question_id) do update set correct_index = excluded.correct_index, explanation = excluded.explanation;

insert into private.exam_answers (question_id, correct_index, explanation) values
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
  ($q$en-meetings-q10$q$, 3, $q$Spike = pico súbito e curto. Dip = queda pequena e temporária; plateau = estabilização; decline = queda gradual.$q$),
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

update public.bosses set archived_at = now() where archived_at is null and id <> all (array[$q$the-archivist$q$, $q$valdris$q$, $q$the-order-knight$q$, $q$sql-text-boss$q$, $q$the-merchant$q$, $q$the-gatekeeper$q$, $q$sql-multi-join-boss$q$, $q$the-alchemist$q$, $q$sql-conditional-agg-boss$q$, $q$the-chronos$q$, $q$the-hydra$q$, $q$sql-exists-boss$q$, $q$sql-sets-boss$q$, $q$the-cartographer$q$, $q$sql-validation-boss$q$, $q$the-oracle$q$, $q$sql-window-frames-boss$q$, $q$sql-cohorts-boss$q$, $q$sql-dirty-data-boss$q$, $q$sql-investigation-boss$q$, $q$the-counselor$q$, $q$the-sovereign$q$, $q$the-sovereign-nightmare$q$, $q$serpent-of-indentation$q$, $q$py-loops-boss$q$, $q$py-functions-boss$q$, $q$column-golem$q$, $q$sieve-witch$q$, $q$knight-of-order$q$, $q$aggregator-automaton$q$, $q$swamp-wraith$q$, $q$two-faced-mask$q$, $q$sap-serpent$q$, $q$py-io-boss$q$, $q$py-exceptions-boss$q$, $q$py-apply-boss$q$, $q$loom-golem$q$, $q$py-eda-boss$q$, $q$py-debug-boss$q$, $q$py-dirty-boss$q$, $q$py-pipeline-boss$q$, $q$python-final-boss$q$, $q$python-final-nightmare$q$, $q$pbi-the-architect$q$, $q$pbi-the-alchemist$q$, $q$pbi-the-abacus$q$, $q$pbi-relationships-boss$q$, $q$pbi-the-warden$q$, $q$pbi-context-boss$q$, $q$pbi-the-chronomancer$q$, $q$pbi-pq-advanced-boss$q$, $q$pbi-the-mirage$q$, $q$pbi-unexpected-boss$q$, $q$pbi-requirements-boss$q$, $q$pbi-the-herald$q$, $q$powerbi-final-boss$q$, $q$powerbi-final-nightmare$q$, $q$proj-scope-wraith$q$, $q$proj-corrupted-ledger$q$, $q$proj-insight-automaton$q$, $q$proj-vanity-mask$q$, $q$portfolio-boss$q$, $q$portfolio-boss-nightmare$q$, $q$project-final-boss$q$, $q$project-final-nightmare$q$, $q$en-lexicon-wraith$q$, $q$en-changelog-golem$q$, $q$en-inbox-serpent$q$, $q$en-boardroom-mask$q$, $q$en-syntax-automaton$q$, $q$en-behavioral-witch$q$, $q$interview-boss$q$, $q$interview-boss-nightmare$q$, $q$the-empty-profile$q$, $q$the-ats-sentinel$q$, $q$the-silent-network$q$, $q$the-whiteboard-wraith$q$, $q$the-mirror-witch$q$, $q$career-final-boss$q$, $q$career-final-nightmare$q$]::text[]);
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
  ($q$sql-text-boss$q$, $q$sql-text$q$, $q$O Escriba Velado$q$, $q$Guardião das Letras Gastas$q$, $q$UPPER / LOWER / SUBSTRING / LENGTH / || / CAST$q$, $q$Uma máscara de pergaminho que fala por anagramas. Ela só devolve a voz a quem escreve cada registro no formato exato.$q$, $q$O Escriba Velado copiou todos os livros do Scriptório e decidiu que nenhum texto sairia dali sem a sua aprovação. Ele não aceita letra fora da caixa, código sem hífen nem data escrita do jeito errado.$q$, $q$O Escriba Velado exige cinco transcrições. Cada uma deve trazer a chave pedida ao lado do valor.

• Por loja (store_id): a sigla da cidade, com as 3 primeiras letras em maiúsculas ('ELD' para Eldoria).
• Por cliente (customer_id): o login, com o nome em minúsculas e o espaço trocado por ponto ('alda.ventoforte').
• Por produto (product_id): a quantidade de caracteres do nome, contando os espaços.
• Por venda (sale_id): o mês da venda como texto no formato 'AAAA-MM'.
• Por produto (product_id): o código da vitrine, com as 3 primeiras letras da categoria em maiúsculas, um hífen e o product_id ('ARM-8').$q$, $q$mask:sql:Aa$q$, $q$kingdom$q$, $q$easy$q$, 100, 215, 85, $q$sql$q$, null, null, null),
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
  ($q$sql-multi-join-boss$q$, $q$sql-multi-join$q$, $q$A Tecelã de Pontes$q$, $q$Senhora do Labirinto$q$, $q$Várias tabelas / auto-join / anti-join$q$, $q$Uma serpente feita de cordas e tábuas que se enrola em cada corredor do labirinto. Ela muda as pontes de lugar e espera alguém atravessar errado.$q$, $q$A Tecelã de Pontes ergueu o labirinto para guardar os laços do reino: quem trabalha com quem, quem comprou onde e quem nunca apareceu. Ela não teme quem conhece uma ponte só; teme quem sabe quais pontes ligam e quais apagam.$q$, $q$A Tecelã exige cinco travessias pelo labirinto.

• Por vendedor (seller_id): o nome do colega que trabalha na mesma loja.
• Os seller_id dos vendedores que não fizeram nenhuma venda em junho de 2026 (uma coluna).
• Por devolução (return_id): o nível (tier) do cliente que fez a compra devolvida.
• Por loja (store_id): quantos clientes diferentes que moram na cidade da loja compraram nela.
• Os customer_id dos clientes que nunca tiveram uma devolução, incluindo os que nunca compraram (uma coluna).$q$, $q$serpent:sql:ABC$q$, $q$kingdom$q$, $q$medium$q$, 100, 255, 100, $q$sql$q$, null, null, null),
  ($q$the-alchemist$q$, $q$sql-case$q$, $q$A Alquimista$q$, $q$Senhora das Lacunas$q$, $q$CASE WHEN / COALESCE / NULLIF / contagem condicional$q$, $q$Ela transforma dados crus em categorias e faz o vazio explodir nas mãos de quem não o respeita.$q$, $q$A Alquimista coleciona NULLs como outros colecionam gemas. Cada lacuna esconde uma armadilha: uma média que mente, uma contagem que some, um rótulo que não aparece.$q$, $q$A Alquimista propõe cinco transmutações. Todas devem trazer a chave pedida ao lado do valor.

• Por loja (store_id): quantas vendas foram "grandes" (total de 500 ou mais). Lojas sem venda grande teriam 0.
• Por cliente (customer_id): a cidade do cliente, com 'Não informada' quando estiver vazia.
• Por devolução (return_id): o motivo, com 'Sem motivo' quando estiver vazio.
• Por categoria (category): quantos produtos são "caros" (preço unitário acima de 150).
• Por nível (tier): o percentual de clientes sem cidade registrada (0 a 100).$q$, $q$witch:sql:NUL$q$, $q$kingdom$q$, $q$medium$q$, 100, 240, 95, $q$sql$q$, null, null, null),
  ($q$sql-conditional-agg-boss$q$, $q$sql-conditional-agg$q$, $q$A Balança Viva$q$, $q$Juíza dos Pratos Desiguais$q$, $q$FILTER / SUM(CASE) / taxas e percentuais$q$, $q$Uma balança de bronze com cinco pratos que se movem sozinhos. Ela só se acalma diante de quem pesa cada segmento sem esquecer o todo.$q$, $q$A Balança Viva foi forjada para acabar com as disputas entre regiões: cada uma jurava ter a maior fatia. Ela mede tudo em proporções e desmascara quem compara números de tamanhos diferentes sem dividir.$q$, $q$A Balança Viva exige cinco pesagens. Cada uma deve trazer a chave pedida ao lado do valor.

• Por loja (store_id): quantas vendas foram grandes, com total de 500 ou mais.
• Por categoria (category): a taxa de devolução, em percentual de 0 a 100, com 1 casa decimal.
• Por nível de cliente (tier): o faturamento das vendas de Poções.
• Por região (region): o percentual do faturamento que veio de Artefatos, com 1 casa decimal.
• Por loja (store_id): o ticket médio das vendas de 500 ou mais, com 2 casas decimais.

Cada pesagem correta causa dano.$q$, $q$mask:sql:%$q$, $q$kingdom$q$, $q$medium$q$, 100, 270, 105, $q$sql$q$, null, null, null),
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
  ($q$sql-exists-boss$q$, $q$sql-exists$q$, $q$A Sentinela Velada$q$, $q$Guardiã do Sim e do Não$q$, $q$EXISTS / NOT EXISTS / subconsultas correlacionadas$q$, $q$Uma armadura vazia que responde apenas sim ou não. Ela não conta ninguém duas vezes e não perdoa quem confunde ausência com vazio.$q$, $q$A Sentinela Velada guardava os portões de Eldoria antes dos censos. Ela não sabe quantos passaram, só se alguém passou. Diz a lenda que caiu uma única vez, diante de um escriba que percebeu um NULL escondido na lista de nomes.$q$, $q$A Sentinela só deixa passar quem prova saber perguntar pela presença e pela ausência.

Ela quer:
• a lista de customer_id dos clientes que compraram e nunca tiveram uma venda devolvida (uma coluna);
• por loja (store_id): quantos vendedores da loja têm pelo menos uma venda devolvida (lojas sem nenhum também devem aparecer, com 0);
• a lista de product_id dos produtos vendidos em todas as regiões do reino (uma coluna);
• a lista de sale_id das vendas que foram a última compra do cliente, ou seja, sem venda do mesmo cliente em data posterior (uma coluna);
• por nível (tier): quantos clientes cadastrados nunca compraram um produto da categoria Poções.

Cada informação correta causa dano.$q$, $q$knight:sql:EX$q$, $q$kingdom$q$, $q$medium$q$, 100, 260, 100, $q$sql$q$, null, null, null),
  ($q$sql-sets-boss$q$, $q$sql-sets$q$, $q$O Escrivão Bifronte$q$, $q$Guardião dos Arquivos Partidos$q$, $q$UNION / INTERSECT / EXCEPT / DISTINCT ON$q$, $q$Uma máscara de duas faces: uma lê o arquivo do Norte, a outra o do Sul. Nenhuma das duas fala com a outra.$q$, $q$Na Grande Cisão, o Escrivão Bifronte jurou proteger os dois arquivos e acabou preso entre eles. Ele só descansa quando alguém une os registros sem perder um pedido e sem contar ninguém duas vezes.$q$, $q$O Escrivão exige provas de que você une e separa os dois arquivos com precisão. No Sul, o cliente é o customer cujo legacy_code é o client_code.

Ele quer:
• a lista de customer_id dos clientes que compraram no Sul e nunca no Norte (uma coluna);
• por região (name de regions): o faturamento somando os dois arquivos, apenas pedidos de clientes cadastrados;
• por cliente (customer_id): a data do último pedido em qualquer arquivo;
• por mês (mes, 'YYYY-MM'): o número de pedidos somando os dois arquivos, incluindo os de código órfão;
• por cliente (customer_id): em quantos meses diferentes ele fez pedido, em qualquer arquivo.

Cada informação correta causa dano.$q$, $q$mask:sql:U$q$, $q$gatekeeper$q$, $q$medium$q$, 100, 265, 100, $q$sql$q$, null, null, null),
  ($q$the-cartographer$q$, $q$sql-cte$q$, $q$O Cartógrafo$q$, $q$Autômato dos Mapas em Camadas$q$, $q$CTE / WITH / consultas em etapas$q$, $q$Uma máquina que desenha o reino em camadas. Ela exige que cada etapa do raciocínio tenha nome.$q$, $q$O Cartógrafo não aceita consultas em um bloco só. Cada mapa dele é feito de camadas nomeadas: primeiro o terreno, depois as estradas, por fim as cidades.$q$, $q$O Cartógrafo quer cinco mapas. Construa cada um em etapas (CTEs ajudam muito).

• Por loja (store_id): a participação da loja no faturamento total do reino, em % (0 a 100).
• Por vendedor (seller_id): a diferença entre o faturamento do vendedor e a média de faturamento dos vendedores da MESMA loja.
• Por categoria (category): o product_id do produto de maior faturamento da categoria.
• Por mês (mes, 'YYYY-MM'): quantos clientes fizeram a PRIMEIRA compra naquele mês.
• Por região (region): o faturamento médio por loja da região.$q$, $q$automaton:sql:WITH$q$, $q$kingdom$q$, $q$medium$q$, 100, 270, 105, $q$sql$q$, null, null, null),
  ($q$sql-validation-boss$q$, $q$sql-validation$q$, $q$O Selo Partido$q$, $q$Guardião dos Totais Perdidos$q$, $q$Validação / EXCEPT / agregar antes de juntar$q$, $q$Um selo de cera partido ao meio, cujas metades nunca coincidem. Ele só se recompõe diante de quem concilia os arquivos sem perder nem multiplicar nada.$q$, $q$O Selo Partido autenticava os registros dos dois arquivos. Quando eles se separaram, cada metade passou a afirmar um total diferente, e o selo se rachou. Diz a lenda que só um auditor que encontra cada linha divergente consegue unir as metades.$q$, $q$O Selo Partido exige cinco conciliações entre o arquivo do Norte, o do Sul e o cadastro de clientes.

• A lista de order_id dos pedidos do Sul sem cliente cadastrado (uma coluna).
• Por cliente (customer_id): o número de pedidos nos dois arquivos somados, com o Sul ligado pelo código antigo.
• Por cliente (customer_id): o valor total gasto nos dois arquivos, sem duplicar nenhum pedido.
• A lista de customer_id dos clientes que compraram em apenas um dos arquivos (uma coluna).
• Por mês (AAAA-MM): a diferença entre o total do Norte e o total do Sul.

Cada conciliação correta causa dano.$q$, $q$mask:sql:CHK$q$, $q$gatekeeper$q$, $q$medium$q$, 100, 270, 105, $q$sql$q$, null, null, null),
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
  ($q$sql-window-frames-boss$q$, $q$sql-window-frames$q$, $q$O Relojoeiro Partido$q$, $q$Autômato da Ampulheta$q$, $q$Molduras ROWS e RANGE, médias móveis, LAG e variação entre períodos$q$, $q$Um autômato feito de engrenagens e areia que mede o tempo do reino. Uma de suas molduras rachou, e agora ele mistura dias, meses e vendas.$q$, $q$O Relojoeiro construiu a Ampulheta de Eldoria e conhece cada moldura de cor. Quando uma engrenagem rachou, ele passou a ver meses que não existem e a esquecer dias inteiros. Só quem escolhe a moldura certa para cada pergunta consegue pará-lo.$q$, $q$O Relojoeiro exige cinco medições do tempo do reino. Escolha a moldura certa para cada uma.

• Por mês (mes, 'YYYY-MM'): a média móvel de 3 meses do faturamento do reino (o mês e os 2 anteriores, ou os que existirem).
• Por dia com vendas (dia, a data): a soma do faturamento do reino nos últimos 7 dias corridos (o dia e os 6 anteriores).
• Por loja e mês (store_id e mes, 'YYYY-MM'), nas 36 combinações de janeiro a junho com mês sem venda valendo 0: a variação percentual sobre o mês anterior (NULL ou 0 em janeiro e quando o anterior for 0).
• Por venda (sale_id): a média do total das outras vendas do mesmo vendedor no semestre, sem a própria venda.
• Por mês (mes, 'YYYY-MM'): quantos clientes distintos o reino já tinha conquistado até aquele mês.$q$, $q$automaton:sql:RNG$q$, $q$kingdom$q$, $q$hard$q$, 100, 310, 120, $q$sql$q$, null, null, null),
  ($q$sql-cohorts-boss$q$, $q$sql-cohorts$q$, $q$A Astrônoma das Gerações$q$, $q$Cartógrafa das Curvas de Vida$q$, $q$Coortes / retenção / recorrência$q$, $q$Uma astrônoma de cobre que lê gerações inteiras em constelações de pontos. Ela só responde a quem sabe dizer quando uma geração nasceu e quantos ainda brilham.$q$, $q$A Astrônoma passou a vida registrando quando cada cliente do reino apareceu pela primeira vez. Ela recusa qualquer relatório em que o nascimento não seja a primeira compra e em que a retenção divida por outra coisa que não o tamanho da coorte.$q$, $q$A Astrônoma exige cinco leituras da base de vendas.

• Por cliente comprador (customer_id): a data da primeira compra.
• Por coorte (mês da primeira compra, AAAA-MM): quantos clientes nasceram nele.
• Por coorte e idade (coorte, mes_indice): quantos clientes distintos compraram naquele mês de idade.
• Por mês (AAAA-MM): quantos clientes recorrentes compraram, isto é, os que já tinham comprado em meses anteriores (cada cliente uma vez por mês).
• Por cliente com pelo menos 2 compras (customer_id): quantos dias passaram entre a primeira e a segunda compra (segunda = a de número 2 em ordem de data e sale_id).

Cada leitura correta causa dano.$q$, $q$mask:sql:COH$q$, $q$kingdom$q$, $q$hard$q$, 100, 300, 115, $q$sql$q$, null, null, null),
  ($q$sql-dirty-data-boss$q$, $q$sql-dirty-data$q$, $q$A Tecelã de Ruído$q$, $q$Senhora dos Registros Remendados$q$, $q$Dados sujos: duplicatas, órfãos, textos, datas e valores fora de faixa$q$, $q$Uma tecelã que costura registros falsos entre os verdadeiros. Cada fio de ruído que ela tece parece um dado legítimo até alguém conferir os totais.$q$, $q$Quando a guilda fundiu seus livros, a Tecelã se escondeu entre as linhas: duplicou pedidos, trocou letras de códigos e plantou datas de outros séculos. Ela só desfaz o feitiço diante de quem prova, número por número, que sabe separar o registro do ruído.$q$, $q$A Tecelã exige o livro-razão limpo. Use as regras da guilda:
• pedido válido: o lançamento mais recente de cada order_ref (maior entry_id), status pago em qualquer grafia, quantity entre 1 e 100, amount preenchido e order_date em 2026;
• id canônico de um cliente: o menor client_id com o mesmo email padronizado (minúsculas, sem espaços nas pontas); sem email utilizável, o próprio client_id;
• pagamentos: paid_on vem como 'YYYY-MM-DD' ou 'DD/MM/YYYY', e amount_text como '240.00' ou 'R$ 240,00'.

Ela quer:
1. Por client_id: o id canônico.
2. Por order_ref (pedidos que receberam pagamento): o total recebido, convertido para número.
3. A lista de order_ref (uma coluna) dos pedidos cuja versão mais recente tem status pago e cujo amount é diferente do total recebido (sem pagamento conta como 0; amount ausente conta como diferente).
4. Por mês do pedido (mes, 'YYYY-MM'): o faturamento dos pedidos válidos.
5. Por cidade padronizada do registro canônico (cidade; NULL, vazio ou 'N/A' viram 'Não informada'): quantas pessoas distintas têm pedidos válidos. Pedidos sem cliente existente ficam de fora.$q$, $q$witch:sql:RAW$q$, $q$ledger$q$, $q$hard$q$, 100, 285, 110, $q$sql$q$, null, null, null),
  ($q$sql-investigation-boss$q$, $q$sql-investigation$q$, $q$O Juiz das Duas Balanças$q$, $q$Sentença dos Totais Divergentes$q$, $q$Investigação / ponte de conciliação / decomposição$q$, $q$Um juiz de ferro que carrega duas balanças que nunca marcam o mesmo peso. Ele só profere a sentença quando cada grama de diferença tem um dono.$q$, $q$O Juiz das Duas Balanças presidiu o Tribunal da Guilda por décadas. Dizem que nunca condenou ninguém por suspeita: pedia sempre a lista de linhas que explicavam a diferença, e só aceitava o caso quando o resíduo era zero.$q$, $q$O Juiz exige as peças de uma investigação do livro-razão. Considere como pedido válido o lançamento mais recente de cada order_ref, com status pago em qualquer grafia, quantity entre 1 e 100, amount preenchido e order_date em 2026. Os valores e datas de payments são texto de dois sistemas.

• A lista de order_ref com mais de uma linha de pagamento (uma coluna).
• A lista de order_ref dos pagamentos que não têm pedido em orders (uma coluna).
• Por mês do pedido (AAAA-MM): o faturamento dos pedidos válidos.
• Por order_ref de pedido válido: o valor pago, considerando um só pagamento por pedido (a primeira linha).
• Por mês do pagamento (AAAA-MM): o valor recebido dos pedidos válidos, um pagamento por pedido.

Cada peça correta causa dano.$q$, $q$mask:sql:INV$q$, $q$ledger$q$, $q$hard$q$, 100, 320, 125, $q$sql$q$, null, null, null),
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
  ($q$py-loops-boss$q$, $q$py-loops$q$, $q$O Autômato das Voltas$q$, $q$O Que Nunca Sai do Círculo$q$, $q$Laços, conjuntos e acumuladores$q$, $q$Um autômato de engrenagens de madeira que anda em círculos pela trilha, contando passos que ninguém pediu.$q$, $q$O Autômato foi construído para contar colheitas, mas perdeu o comando de parada. Ele só para de girar quando alguém mostra que sabe quando um laço deve começar, pular e terminar.$q$, $q$O Autômato desafia você com perguntas que se resolvem percorrendo os registros da floresta (harvests, harvests_2025). Use laços, conjuntos e dicionários; cada resposta vai em `resultado`.

• Percorrendo harvests na ordem, quantas colheitas são necessárias para o kg acumulado passar de 300 (contando a que passa do limite).
• A lista de species_id que aparecem tanto em harvests quanto em harvests_2025.
• Um dicionário {zona: quantidade de coletores diferentes} com os coletores que colheram em cada zona em harvests.
• A lista com os harvest_id das 3 colheitas de maior value.
• O harvest_id da primeira colheita de harvests (na ordem da tabela) da zona "Pântano Antigo" com value acima de 1000.$q$, $q$automaton:python:for$q$, $q$forest$q$, $q$easy$q$, 100, 205, 82, $q$python$q$, null, null, null),
  ($q$py-functions-boss$q$, $q$py-functions$q$, $q$A Alquimista das Receitas Gêmeas$q$, $q$Senhora do Copia e Cola$q$, $q$Funções, parâmetros, valores padrão e reutilização$q$, $q$Uma alquimista que escreve a mesma receita dez vezes, cada uma com um erro diferente. Ela se alimenta de código repetido.$q$, $q$A Alquimista das Receitas Gêmeas nunca escreveu uma função na vida: copia o mesmo caldeirão de linhas para cada pedido. Ela só se desfaz diante de quem resolve tudo com poucas receitas bem parametrizadas.$q$, $q$A Alquimista lança quatro encomendas sobre os dados da floresta (harvests, harvests_2025, collectors, species, field_log). Escreva funções e reaproveite-as; cada resposta vai em `resultado`.

• Um dicionário {guild: kg total colhido em harvests}, usando collectors para saber a guild de cada coletor.
• A comissão total da guilda sobre as colheitas de harvests, arredondada a 2 casas, com uma função comissao(valor, limite=1000, taxa_alta=0.07, taxa_baixa=0.04): 7% para value acima de limite e 4% nos outros casos.
• Um dicionário {collector_id: variação percentual do value total de harvests_2025 para harvests}, arredondada a 1 casa, para os coletores que aparecem em harvests_2025.
• Um dicionário {espécie padronizada: registros} contando as linhas de field_log, com o nome da espécie padronizado por uma função que tira os espaços das pontas e deixa tudo em minúsculas.$q$, $q$witch:python:def$q$, $q$forest$q$, $q$easy$q$, 100, 210, 84, $q$python$q$, null, null, null),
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
  ($q$py-io-boss$q$, $q$py-io$q$, $q$O Escriba Trocado$q$, $q$Aquele que Escreve em Mil Línguas$q$, $q$read_csv com sep, decimal, na_values e datas; json_normalize; to_csv com formato$q$, $q$Um escriba de mãos manchadas de tinta que mistura formatos de propósito. Ele entrega pergaminhos em ponto e vírgula, números com vírgula e um registro de coletores em chaves aninhadas.$q$, $q$O Escriba Trocado foi o primeiro a receber arquivos de todos os postos. Perdeu o juízo quando percebeu que ninguém tinha combinado o formato. Só desiste de confundir quem lê cada arquivo do jeito que ele foi escrito.$q$, $q$O Escriba entrega dois arquivos do posto Vale (em texto, abaixo). O arquivo CSV usa ";", vírgula decimal, "n/d" como nulo e datas dia/mês/ano. O JSON traz o cadastro dos coletores com o nome e a guilda dentro de "perfil". Use io.StringIO, pd.read_csv, json.loads e pd.json_normalize, e o catálogo species do banco.

• Lista (uma coluna, coletor_id): as entregas com kg nulo.
• Por categoria da espécie (category, ligando especie_id ao catálogo species): o kg total válido.
• Por data (data, texto AAAA-MM-DD): o valor total, tratando o nulo como ausente.
• O texto CSV (uma célula) das entregas com kg válido, só as colunas data e kg, em ordem de data (e, na mesma data, de kg), com ";" e vírgula decimal, sem índice. Formate as datas como AAAA-MM-DD antes de gravar.
• Por guilda (guilda, ligando coletor_id ao id do cadastro em JSON): o kg total válido.$q$, $q$serpent:python:csv$q$, $q$forest$q$, $q$medium$q$, 100, 255, 96, $q$python$q$, $q${"code":{"language":"text","source":"# CSV do posto Vale\nposto;data;coletor_id;especie_id;kg;valor\nVale;03/06/2026;3;5;12,5;348,75\nVale;04/06/2026;8;9;n/d;\nVale;05/06/2026;4;3;1,2;258,00\nVale;05/06/2026;6;1;\"4,8\";204,00\nVale;06/06/2026;7;8;2,75;330,00\n\n# JSON do cadastro\n[{\"id\": 3, \"perfil\": {\"nome\": \"Cora Samambaia\", \"guilda\": \"Musgo\"}}, {\"id\": 4, \"perfil\": {\"nome\": \"Davi Junco\", \"guilda\": \"Raiz\"}}, {\"id\": 6, \"perfil\": {\"nome\": \"Fausto Liquen\", \"guilda\": \"Musgo\"}}, {\"id\": 7, \"perfil\": {\"nome\": \"Gaia Orvalho\", \"guilda\": \"Raiz\"}}, {\"id\": 8, \"perfil\": {\"nome\": \"Heron Seiva\", \"guilda\": \"Copa\"}}]"}}$q$::jsonb, null, null),
  ($q$py-exceptions-boss$q$, $q$py-exceptions$q$, $q$O Espectro dos Imprevistos$q$, $q$Aquele que Nunca Avisa$q$, $q$try/except, exceções específicas, mensagens de erro, validação e contagem de falhas$q$, $q$Uma névoa que toma forma na clareira e testa quem confia demais no chão. Cada passo em falso vira uma nova sombra: só quem espera o erro e dá nome a ele atravessa.$q$, $q$O Espectro dos Imprevistos nasceu do primeiro programa que parou sem explicar por quê. Desde então persegue quem usa except vazios e zeros no lugar de erros. Só recua diante de quem classifica cada falha.$q$, $q$O Espectro quer a auditoria do caderno (field_log) e um conferente de preços das colheitas (harvests). Sempre use laços com try/except (não a conversão vetorizada do pandas).

Para o caderno, use as linhas sem duplicatas exatas e converta cada kg com float(v.strip().replace(",", ".")).

Para as colheitas, o mapa de preços é preco = dict(zip(species["species_id"], species["price_kg"])) e o valor de referência de uma colheita é kg x preco[species_id].

• Por registro (log_id): o kg como número, ou nulo se a conversão falhar.
• Por tipo de erro (tipo): quantos registros falharam, com o nome da exceção (type(e).__name__). Só os que falharam.
• Uma linha (uma coluna): a média de kg dos registros válidos.
• Lista (uma coluna, harvest_id): as colheitas cuja espécie não tem preço no mapa (KeyError).
• Por coletor (collector_id): a soma do valor de referência das colheitas que têm preço.$q$, $q$wraith:python:try$q$, $q$forest$q$, $q$medium$q$, 100, 255, 96, $q$python$q$, null, null, null),
  ($q$py-apply-boss$q$, $q$py-apply$q$, $q$O Autômato do Moinho$q$, $q$Aquele que Gira Linha por Linha$q$, $q$apply, map, np.where, np.select e acessor .str$q$, $q$Um autômato de madeira e engrenagens que só sabe girar uma pá de cada vez. Ele range, mas não para, e desafia quem acha que existe caminho mais rápido.$q$, $q$Construído pelo primeiro moleiro da floresta, o Autômato trata cada linha como um grão separado. Ele só cede a quem mostra que a correnteza inteira pode moer tudo de uma vez, sem perder um único grão.$q$, $q$O Autômato quer ver o moinho inteiro funcionando sobre harvests, species, collectors e field_log.

• Por colheita (harvest_id): a categoria da espécie (category de species), com "Fora do catálogo" para espécies ausentes.
• Por colheita (harvest_id): a faixa de value: "alto" de 800 em diante, "médio" de 300 até menos de 800, "baixo" abaixo de 300.
• Por registro do caderno (log_id, contando cada registro duplicado uma vez): kg como número; vírgula vira ponto, "n/d" e nulos ficam nulos.
• Por coletor (collector_id): o crachá no formato "A. MUSGO" (inicial do nome, ponto, espaço, sobrenome em maiúsculas).
• Por coletor (collector_id, só quem colheu): a comissão total, com taxas Fungo 12%, Resina 10%, Erva 6%, Fruto 6% e 8% fora do catálogo.$q$, $q$automaton:python:λ$q$, $q$forest$q$, $q$medium$q$, 100, 285, 108, $q$python$q$, null, null, null),
  ($q$loom-golem$q$, $q$py-reshape$q$, $q$O Golem do Tear$q$, $q$Tecelão de Linhas e Colunas$q$, $q$pivot_table, crosstab, melt$q$, $q$Ele tece tabelas largas em compridas e compridas em largas. Quem perde o fio vira parte do tecido.$q$, $q$O Golem do Tear monta os quadros que o Conselho da floresta pendura na parede: zonas nas linhas, categorias nas colunas, nenhum buraco sem um zero.$q$, $q$O Golem quer uma tabela dinâmica: zonas nas linhas e categorias de espécie nas colunas, com a soma de kg (junte harvests com species; colheitas de espécies fora do catálogo ficam de fora; use 0 onde não houver colheita).

• Por zona (zone): kg de Fungo.
• Por zona (zone): kg de Erva.
• Por zona (zone): kg de Resina.
• Por zona (zone): kg de Fruto.

E uma tabela cruzada: por categoria (category), o número de colheitas no 'Bosque Norte'.$q$, $q$golem:python:⊞$q$, $q$forest$q$, $q$medium$q$, 100, 290, 110, $q$python$q$, null, null, null),
  ($q$py-eda-boss$q$, $q$py-eda$q$, $q$O Astrônomo Cego$q$, $q$Aquele que Não Olha Antes de Medir$q$, $q$Exploração: cercas do IQR, outliers, nulos, correlação por grupo e concentração$q$, $q$Um gigante de lentes quebradas que mede o céu sem nunca olhá-lo. Ele aponta para qualquer ponto de luz, conta qualquer número como estrela e afirma conclusões que nenhum telescópio sustenta.$q$, $q$O Astrônomo Cego jura ter descoberto mil estrelas, mas metade era poeira na lente. Só cai diante de quem prova, com régua e conta, o que é estrela de verdade, o que é erro e o que ainda não se pode afirmar.$q$, $q$O Astrônomo exige a exploração de harvests e orders com ferramentas da fase (resultados arredondados a 2 casas quando forem decimais):

• Cerca superior do IQR (Q3 + 1,5 x IQR) do value das colheitas: uma linha, uma coluna.
• Os outliers de value segundo essa cerca (value acima dela): lista de harvest_id (uma coluna).
• Em orders, por coluna que tenha algum nulo (coluna), o percentual de nulos (0 a 100).
• Por categoria da espécie (category, com merge interno de harvests e species), a correlação entre kg e value.
• O percentual do valor total de harvests que vem dos 3 coletores de maior valor: uma linha, uma coluna.$q$, $q$golem:python:EDA$q$, $q$forest$q$, $q$hard$q$, 100, 330, 125, $q$python$q$, null, null, null),
  ($q$py-debug-boss$q$, $q$py-debug$q$, $q$O Verme da Casca$q$, $q$Aquele que Corrói em Silêncio$q$, $q$Bugs silenciosos: atribuições perdidas, índices desalinhados, fan-out, tipos e totais que não fecham$q$, $q$Um verme pálido que vive sob a casca da árvore e rói o código sem fazer barulho. Nenhum erro vermelho o denuncia: só um total que não fecha.$q$, $q$O Verme da Casca nunca derruba o programa. Ele muda um número, uma linha, uma ordem, e deixa o Conselho decidir com base na mentira. Só se rende diante de quem reproduz o defeito, isola a causa e prova a correção.$q$, $q$O Verme deixou cinco trechos defeituosos (em "Contexto"). Entregue o resultado CORRETO de cada um:

• Por colheita (harvest_id): a posição no ranking de value (1 = a mais valiosa) das 5 primeiras colheitas, com a posição atribuída à tabela ordenada.
• Uma linha (uma coluna): quantas colheitas, depois de zerar o value das colheitas da espécie 13 com .loc, têm value zero.
• Uma linha (duas colunas pedidos e valor): o número de pedidos e a soma de amount de orders depois do merge com a lista de contatos, ficando com uma linha por cliente em contatos (o primeiro responsável).
• Por mês (mes, texto AAAA-MM, "sem data" para registros sem data): o kg total do caderno (sem cópias exatas, kg convertido com strip, vírgula vira ponto e coerce).
• Uma linha (uma coluna): o percentual (0 a 100, 2 casas) de pedidos entregues sobre todos os pedidos de orders.$q$, $q$wraith:python:bug$q$, $q$forest$q$, $q$hard$q$, 100, 330, 125, $q$python$q$, $q${"code":{"language":"python","source":"# 1. ranking\nordenado = harvests.sort_values('value', ascending=False)\nharvests['posicao'] = range(1, len(ordenado) + 1)\n\n# 2. zerar espécie 13\nharvests[harvests['species_id'] == 13]['value'] = 0\n\n# 3. merge com contatos\ncontatos = pd.DataFrame({\n    'client': ['Alquimista Vesna', 'Botica do Corvo', 'Botica do Corvo', 'Casa Mirtilo', 'Laboratório Faísca', 'Ordem da Névoa', 'Torre de Ébano', 'Torre de Ébano'],\n    'responsavel': ['Vesna', 'Corvo', 'Corvo (substituto)', 'Mirtilo', 'Faísca', 'Névoa', 'Ébano', 'Ébano (substituto)'],\n})\nm = orders.merge(contatos, on='client')\n\n# 4. kg por mês\nfl = field_log.drop_duplicates().copy()\nfl['mes'] = pd.to_datetime(fl['logged_on'], errors='coerce').dt.strftime('%Y-%m')\nfl.groupby('mes')['kg'].sum()\n\n# 5. percentual de entregues\npct = (orders['status'] == 'entregue').sum() // len(orders) * 100"}}$q$::jsonb, null, null),
  ($q$py-dirty-boss$q$, $q$py-dirty$q$, $q$O Golem de Lama$q$, $q$Feito de Todas as Fontes$q$, $q$Dados sujos de ponta a ponta: tipos, textos, datas, duplicatas, chaves órfãs e faixas$q$, $q$Um gigante moldado com a lama de três fontes: o caderno de campo, o cadastro da guilda e o sistema de colheitas. Cada registro torto é uma pedra no corpo dele.$q$, $q$Dizem que o Golem nasceu quando alguém juntou fontes sem limpá-las. Ele só desmorona diante de quem prova, número por número, que os dados fecham.$q$, $q$O Golem exige o caderno de campo (field_log) passado a limpo e ligado às outras fontes. Em todos os itens, parta de field_log sem as duplicatas exatas e padronize: collector com strip + title; species com strip + capitalize; zone com strip, espaços repetidos trocados por um só, title e "B. Norte" virando "Bosque Norte"; kg com strip, vírgula trocada por ponto e pd.to_numeric(errors="coerce"); logged_on com pd.to_datetime(errors="coerce").

Um registro é "problemático" se tiver pelo menos um destes defeitos: kg inválido (nulo depois da conversão ou fora da faixa maior que 0 e até 50), logged_on sem data válida ou quality nula.

• Lista (uma coluna, log_id): os registros problemáticos.
• Por guilda (guild, ligando collector ao collectors.name): o total de kg válido.
• Por mês (mes, texto AAAA-MM de logged_on, com "sem data" para os registros sem data): a quantidade de registros.
• Por zona padronizada (zone): o percentual (0 a 100) de registros problemáticos.
• Por categoria (category) de harvests: o total de value, com as colheitas cuja espécie não está no catálogo agrupadas como "Sem catálogo".$q$, $q$golem:python:NaT$q$, $q$forest$q$, $q$hard$q$, 100, 300, 115, $q$python$q$, null, null, null),
  ($q$py-pipeline-boss$q$, $q$py-pipeline$q$, $q$O Mestre da Esteira$q$, $q$Aquele que Nunca Parou para Conferir$q$, $q$Pipelines: limpeza encadeada, portão de qualidade, reconciliação de merge e comparação entre anos$q$, $q$Um cavaleiro de engrenagens que comanda a esteira da clareira. Nenhum lote é conferido, nenhuma perda é anotada e, no fim da linha, os relatórios saem lindos e errados.$q$, $q$O Mestre da Esteira se gaba de que a linha dele nunca para. É verdade: nunca parou nem quando duplicou um lote, perdeu três colheitas num merge ou inventou zeros para pesos que faltavam. Cai diante de quem prova, etapa por etapa, o que entrou, o que saiu e por quê.$q$, $q$O Mestre exige o relatório da esteira, com as etapas encadeadas (resultados decimais com 2 casas):

• Limpeza do field_log (sem duplicatas exatas, kg convertido para número, com vírgula decimal): uma linha com registros e nulos (kg ausente).
• Depois da limpeza, e com a zona padronizada (espaços, maiúsculas e "B. Norte"), o kg_total por zone.
• O portão de qualidade: percentual de kg nulo no caderno sem duplicatas e a coluna ok com "aprovado" se o percentual for no máximo 10, ou "reprovado" se for maior.
• A reconciliação do merge de harvests com species (interno): antes, depois e valor_perdido (soma de value das colheitas que não acharam par).
• A variação percentual do valor de cada zona entre harvests_2025 e harvests: (valor de harvests / valor de harvests_2025 - 1) x 100.$q$, $q$knight:python:pipe$q$, $q$forest$q$, $q$hard$q$, 100, 340, 130, $q$python$q$, null, null, null),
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
  ($q$pbi-relationships-boss$q$, $q$pbi-relationships$q$, $q$The Switchman$q$, $q$Senhor dos Desvios$q$, $q$Relacionamentos, datas com dois papéis e chaves órfãs$q$, $q$Um cavaleiro de aço que comanda as alavancas dos viadutos. Com um puxão, ele manda o filtro de um bairro para outro, e os números do telão mudam sem que ninguém perceba.$q$, $q$The Switchman jura que todos os caminhos levam ao mesmo lugar. Quem confia nele vê vendas de fevereiro aparecerem em março e lojas fantasmas engordarem os totais. Ele só cede a quem sabe exatamente por qual viaduto cada filtro passou.$q$, $q$A distribuidora Faro Azul vende para lojas e despacha os pedidos dias depois. O diretor quer conferir o painel de vendas antes da reunião.

Modelo:
• dLoja 1 → * fVendas[ID_Loja], direção única.
• dCalendario[Data] → fVendas[DataPedido], ATIVO.
• dCalendario[Data] → fVendas[DataEnvio], INATIVO.
• Vendas = SUM ( fVendas[Valor] )
• Vendas Enviadas = CALCULATE ( [Vendas], USERELATIONSHIP ( fVendas[DataEnvio], dCalendario[Data] ) )

Todas as datas são de 2025. Cada resposta certa causa 20 de dano.$q$, $q$knight:powerbi:REL$q$, null, $q$medium$q$, 100, 235, 92, $q$quiz$q$, $q${"table":{"caption":"fVendas","columns":["Pedido","DataPedido","DataEnvio","ID_Loja","Valor"],"rows":[[1,"05/01/2025","08/01/2025","L1",100],[2,"20/01/2025","02/02/2025","L2",60],[3,"28/01/2025","03/02/2025","L3",80],[4,"10/02/2025","12/02/2025","L1",50],[5,"25/02/2025","04/03/2025","L9",40],[6,"03/03/2025","05/03/2025","L3",70]]},"code":{"language":"text","source":"dLoja\nID_Loja | Loja       | Regiao\nL1      | Faro Cais  | Sul\nL2      | Faro Morro | Sul\nL3      | Faro Rio   | Norte"}}$q$::jsonb, null, null),
  ($q$pbi-the-warden$q$, $q$pbi-calculate$q$, $q$The Warden$q$, $q$Carcereiro dos Contextos$q$, $q$CALCULATE / contexto de filtro$q$, $q$Um cavaleiro de armadura espelhada que decide quais filtros entram e quais saem de cada célula. Quem não entende o contexto fica preso para sempre numa matriz.$q$, $q$The Warden guarda a prisão de CALCULATE. Ele substitui filtros sem avisar, apaga segmentadores com ALL e ri dos analistas que esperavam ver outro número no total.$q$, $q$A marca de moda Vértice tem a matriz abaixo: linhas = dCanal[Canal], colunas = dProduto[Categoria]. Para simplificar, a fato fVendas tem exatamente estas 6 linhas (uma por canal e categoria), ligadas a dCanal e dProduto por relacionamentos 1:* com filtro único.

As medidas estão no bloco de código. Responda às perguntas; percentuais com 2 casas (ex.: 12.34).$q$, $q$knight:powerbi:CALC$q$, null, $q$medium$q$, 100, 240, 95, $q$quiz$q$, $q${"table":{"caption":"fVendas (6 linhas)","columns":["Canal","Categoria","Valor"],"rows":[["Loja Física","Roupas",400],["Loja Física","Calçados",300],["Loja Física","Acessórios",100],["E-commerce","Roupas",600],["E-commerce","Calçados",200],["E-commerce","Acessórios",400]]},"code":{"language":"dax","source":"Vendas = SUM ( fVendas[Valor] )\n\nVendas Roupas =\nCALCULATE ( [Vendas], dProduto[Categoria] = \"Roupas\" )\n\n% no Canal =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], ALL ( dProduto[Categoria] ) ) )\n\n% Total =\nDIVIDE ( [Vendas], CALCULATE ( [Vendas], REMOVEFILTERS () ) )\n\nVendas Grandes =\nCALCULATE ( [Vendas], FILTER ( fVendas, fVendas[Valor] >= 300 ) )"}}$q$::jsonb, null, null),
  ($q$pbi-context-boss$q$, $q$pbi-context$q$, $q$The Echo$q$, $q$A Que Repete a Linha$q$, $q$Contexto de linha, transição de contexto e totais$q$, $q$Uma máscara espelhada que repete cada número que ouve. Às vezes o eco devolve o total da cidade inteira; às vezes, só a própria linha. Nunca o que você pediu.$q$, $q$The Echo vive no fundo do Salão dos Espelhos e se alimenta de medidas sem VAR e colunas sem CALCULATE. Quem não sabe em qual contexto uma fórmula é avaliada ouve só o eco. Quem sabe, cala a máscara.$q$, $q$A corretora Prisma paga bônus aos vendedores e quer conferir o painel do trimestre.

Modelo:
• dVendedor 1 → * fVendas[ID_Vendedor], direção única.
• Vendas = SUM ( fVendas[Valor] )

dVendedor
ID_Vendedor | Nome | Regiao
V1          | Iris | Norte
V2          | Otto | Sul
V3          | Nina | Sul

Cada resposta certa causa 20 de dano.$q$, $q$mask:powerbi:CTX$q$, null, $q$medium$q$, 100, 250, 97, $q$quiz$q$, $q${"table":{"caption":"fVendas","columns":["Pedido","ID_Vendedor","Valor"],"rows":[[1,"V1",200],[2,"V2",50],[3,"V1",100],[4,"V2",150],[5,"V1",60]]},"code":{"language":"dax","source":"Destaques = COUNTROWS ( FILTER ( dVendedor, [Vendas] > 300 ) )\n\nMedia = AVERAGE ( fVendas[Valor] )\nAcima da Media =\nVAR M = [Media]\nRETURN COUNTROWS ( FILTER ( fVendas, fVendas[Valor] > M ) )\n\nBonus = IF ( [Vendas] > 250, [Vendas] * 0.1, 0 )\n\n-- coluna calculada em fVendas\nPctVendedor =\nVAR V = fVendas[ID_Vendedor]\nVAR TotalV = SUMX ( FILTER ( fVendas, fVendas[ID_Vendedor] = V ), fVendas[Valor] )\nRETURN DIVIDE ( fVendas[Valor], TotalV )"}}$q$::jsonb, null, null),
  ($q$pbi-the-chronomancer$q$, $q$pbi-time$q$, $q$The Chronomancer$q$, $q$Espectro do Ano Anterior$q$, $q$Inteligência de tempo$q$, $q$Um espectro que vive entre dois anos ao mesmo tempo. Ele compara tudo com o passado e embaralha os calendários de quem não marcou a tabela de datas.$q$, $q$The Chronomancer acumula meses como quem acumula almas. Quem confunde acumulado com mensal, ou ano civil com ano fiscal, vira mais um ponto no gráfico dele.$q$, $q$A cafeteria Ampulheta tem uma dCalendario contínua (2024 e 2025 completos), marcada como tabela de datas e ligada a fVendas[Data]. A tabela abaixo mostra [Vendas] por mês.

As medidas de tempo estão no bloco de código. Responda às perguntas; percentuais em % com 2 casas (ex.: -3.25).$q$, $q$wraith:powerbi:YTD$q$, null, $q$medium$q$, 100, 260, 100, $q$quiz$q$, $q${"table":{"caption":"[Vendas] por mês (em milhares)","columns":["Mês","2024","2025"],"rows":[["Jan",200,230],["Fev",180,190],["Mar",220,260],["Abr",240,228],["Mai",210,252],["Jun",250,300]]},"code":{"language":"dax","source":"Vendas YTD = TOTALYTD ( [Vendas], dCalendario[Data] )\n\nVendas LY = CALCULATE ( [Vendas], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\n\nVendas YTD LY =\nCALCULATE ( [Vendas YTD], SAMEPERIODLASTYEAR ( dCalendario[Data] ) )\n\nYoY % = DIVIDE ( [Vendas] - [Vendas LY], [Vendas LY] )\n\nMedia Movel 3M =\nCALCULATE (\n    AVERAGEX ( VALUES ( dCalendario[AnoMes] ), [Vendas] ),\n    DATESINPERIOD ( dCalendario[Data], MAX ( dCalendario[Data] ), -3, MONTH )\n)"}}$q$::jsonb, null, null),
  ($q$pbi-pq-advanced-boss$q$, $q$pbi-pq-advanced$q$, $q$The Loom$q$, $q$Tecelão de Fios Dobrados$q$, $q$Junções, chaves sujas e totais inflados no Power Query$q$, $q$Uma serpente de fios metálicos enrolada no tear do subsolo. Cada vez que ela passa por uma chave repetida, o tecido engrossa; cada vez que encontra uma letra minúscula, um fio fica para trás.$q$, $q$The Loom tece relatórios bonitos e errados. Os totais sobem um pouco a cada atualização, ninguém sabe por quê, e os pedidos de produtos sem cadastro desaparecem sem deixar rastro. Só um tecelão que conta as linhas de cada junção consegue desfazer o nó.$q$, $q$A papelaria Grafite mescla os pedidos com o cadastro de produtos para calcular a receita (Qtd × Preco). O total não bate com o caixa.

Mescla padrão: Pedidos (primeira tabela) com Produtos (segunda) por Cod, sem nenhuma etapa de limpeza antes.

Cada resposta certa causa 20 de dano.$q$, $q$serpent:powerbi:PQ$q$, null, $q$medium$q$, 100, 265, 102, $q$quiz$q$, $q${"table":{"caption":"Pedidos","columns":["Pedido","Cod","Qtd"],"rows":[[1,"A10",2],[2,"a10",1],[3,"B20",4],[4,"C30",1],[5,"B20",2]]},"code":{"language":"text","source":"Produtos\nCod | Produto  | Preco\nA10 | Lápis    | 2\nB20 | Caderno  | 10\nB20 | Caderno  | 10\nD40 | Régua    | 5"}}$q$::jsonb, null, null),
  ($q$pbi-the-mirage$q$, $q$pbi-visuals$q$, $q$The Mirage$q$, $q$Máscara dos Gráficos Mentirosos$q$, $q$Visuais e interações$q$, $q$Uma máscara flutuante que projeta gráficos lindos e enganosos nos telões da cidade. Pizza com 14 fatias, cores que somem para daltônicos, totais que escondem problemas.$q$, $q$The Mirage não mente com números: mente com escolhas. O visual errado, o nível de detalhe errado, a interação esquecida. Só quem escolhe com intenção enxerga através da máscara.$q$, $q$A varejista Lumen tem a tabela abaixo (Vendas e Meta por subcategoria em 2025) e um relatório com: gráfico de barras com hierarquia Categoria > Subcategoria (drill), formatação condicional em vermelho quando Atingimento < 100% (Atingimento = Vendas / Meta), um segmentador de Categoria e um cartão "Vendas da empresa".

Responda às perguntas do caso.$q$, $q$mask:powerbi:VIS$q$, null, $q$medium$q$, 100, 270, 105, $q$quiz$q$, $q${"table":{"caption":"Vendas x Meta 2025","columns":["Categoria","Subcategoria","Vendas","Meta"],"rows":[["Eletro","TV",500,450],["Eletro","Áudio",200,260],["Casa","Móveis",350,300],["Casa","Decoração",150,200],["Moda","Calçados",300,280]]}}$q$::jsonb, null, null),
  ($q$pbi-unexpected-boss$q$, $q$pbi-unexpected$q$, $q$A Duplicata$q$, $q$A Que Conta Duas Vezes$q$, $q$Investigação de números inesperados$q$, $q$Uma máscara espelhada que sorri em dobro. Onde ela passa, cada venda vira duas e cada ticket médio parece um recorde.$q$, $q$A Duplicata vive nas mesclagens feitas às pressas. Ela nunca inventa uma venda: só repete as verdadeiras, o suficiente para que ninguém desconfie. Ela cai diante de quem conta as linhas antes e depois de cada etapa.$q$, $q$A rede Farol Neon quer o faturamento de maio por segmento de cliente. Um analista mesclou fVendas com tSegmentoHist (histórico de segmentos do CRM) por ID_Cliente no Power Query, expandiu a coluna Segmento e carregou o resultado como fVendas.

Medidas:
• Vendas = SUM ( fVendas[Valor] )
• Pedidos = DISTINCTCOUNT ( fVendas[Pedido] )
• Ticket = DIVIDE ( [Vendas], [Pedidos] )

O diretor diz que maio foi "o melhor mês da história". Responda às perguntas do caso. Cada resposta certa causa 20 de dano.$q$, $q$mask:powerbi:2X$q$, null, $q$hard$q$, 100, 280, 110, $q$quiz$q$, $q${"table":{"caption":"fVendas antes da mesclagem (maio/2025)","columns":["Pedido","ID_Cliente","Valor"],"rows":[[101,"C1",200],[102,"C2",150],[103,"C1",100],[104,"C3",250],[105,"C9",50]]},"code":{"language":"text","source":"tSegmentoHist\nID_Cliente | Segmento | Vigencia\nC1         | Prata    | até 2024\nC1         | Ouro     | desde 2025\nC2         | Prata    | desde 2023\nC3         | Ouro     | desde 2024"}}$q$::jsonb, null, null),
  ($q$pbi-requirements-boss$q$, $q$pbi-requirements$q$, $q$A Névoa$q$, $q$A Que Pede Sem Dizer$q$, $q$Requisitos e KPIs$q$, $q$Uma bruxa feita de fumaça neon que fala apenas em frases vagas. Quem responde antes de perguntar se perde nela para sempre.$q$, $q$A Névoa chega ao Balcão dos Pedidos com uma frase pronta: "quero saber se deu certo". Analistas apressados constroem painéis inteiros a partir dela e descobrem, no dia da apresentação, que "dar certo" significava outra coisa. Ela só se dissipa diante de quem define o que medir, contra o quê e para quem.$q$, $q$A rede Vitral fez uma campanha de cupons em setembro e a diretora pediu: "quero saber se a campanha deu certo".

Depois de uma conversa, ficou acertado:
• Resultado da campanha = variação % das vendas de setembro sobre a média mensal de junho a agosto (a linha de base).
• Taxa de uso de cupons = cupons usados ÷ cupons distribuídos.
• O painel será lido pela diretoria, no celular, na reunião mensal.

Responda às perguntas do caso. Cada resposta certa causa 20 de dano.$q$, $q$witch:powerbi:KPI$q$, null, $q$hard$q$, 100, 285, 112, $q$quiz$q$, $q${"table":{"caption":"Vendas mensais e cupons da rede Vitral","columns":["Mês","Vendas (R$ mil)","Cupons distribuídos","Cupons usados"],"rows":[["Junho",100,0,0],["Julho",110,0,0],["Agosto",90,0,0],["Setembro",118,2000,260]]}}$q$::jsonb, null, null),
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
