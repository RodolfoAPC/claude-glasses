# Diário do gauntlet — Fala, Claude

App para usar o Claude pelos óculos Meta Adventurer (armação Classic Black, lente Transitions Grey, modelo G4QM, fabricados em 11/2026). Data: 25/12/2026.

## O que foi decidido

- Os Adventurer não têm tela. Para um app web, eles são um fone e um microfone Bluetooth; a câmera só é acessível por app nativo, com o SDK da Meta (Device Access Toolkit, em prévia para desenvolvedores).
- Por isso o trabalho foi dividido em duas fases. **Fase 1**: PWA de voz em HTML único para iPhone, passado pelo gauntlet. **Fase 2**: esqueleto de app nativo em Swift com a câmera dos óculos, entregue sem compilar.
- Quatro modos: Conversa, Ditado (vira nota ou tarefa), Jurídico (resposta curta com aviso de conferir a fonte) e Ver foto (foto do celular ou foto dos óculos importada pelo app Meta AI).
- Acesso ao Claude por chave da API guardada só no aparelho, ou por servidor próprio (VPS ou n8n) que guarda a chave.

## Método

Seis rodadas pedidas. Em cada uma: teste automatizado em Chrome com perfil de celular e toque (390×844, 320×568, 430×932, paisagem 844×390 e 667×375, modo claro e escuro), capturas de tela conferidas, três revisores (QA técnico, UX de quem usa de óculos sem olhar a tela, produto) e correção de tudo antes da rodada seguinte. Reconhecimento de voz, voz sintetizada e a API da Anthropic foram **simulados** no teste.

| Rodada | Verificações | Falhas | QA | UX | Produto |
|---|---|---|---|---|---|
| 1 | 106 | 11 | 5 | 6 | 6 |
| 2 | 111 | 0 | 7 | 7,5 | 7,5 |
| 3 | 118 | 0 | 8 | 8 | 8 |
| 4 | 124 | 2 (do próprio teste) | 8,5 | 9 | 8,5 |
| 5 | 129 | 0 | 9 | 9 | 8,5 |
| 6 | 130 | 0 | 9 | 9 | 9 |

## Rodada 1 — v1 recém-construída

**QA — 5**
1. Depois de um comando de voz ("modo jurídico") o app ficava preso em "Ouvindo" sem microfone aberto; "parar" deixava de funcionar e o mãos livres morria.
2. Mensagens de erro do microfone sumiam em meio segundo, apagadas pela troca de estado.
3. Erro 404 no console a cada abertura (registro de `sw.js` que não existe no arquivo único).
4. Com campo de texto aberto, a tela estourava para a direita (coluna da grade sem largura mínima zero). O teste não pegava porque comparava com a largura já esticada.
5. Em paisagem, a prévia da foto empurrava o botão Descrever para fora da tela.

**UX — 6**
1. O aviso flutuante aparecia em cima do microfone.
2. Ícone "+" no topo não dizia que limpava a conversa.
3. A mesma instrução da foto aparecia duas vezes.
4. Botão Começar dos primeiros passos ficava escondido abaixo da dobra.
5. Etiqueta "CONVERSA" em toda resposta, sem informar nada.

**Produto — 6**
1. Não havia como ouvir de novo a última resposta, nem copiar ou guardar.
2. Silêncio total enquanto o Claude pensa: de óculos, sem tela, parece travado.
3. Ditado sem como desfazer por voz.
4. A tela não explicava como trazer a foto feita com os óculos.

**Corrigido:** estado volta a "pronto" ao fim de toda escuta; recado fixo na linha de estado; registro do service worker retirado; grade com `minmax(0,1fr)` e teste passou a medir contra a largura nominal; prévia enxuta; avisos no alto da tela; botão "Limpar" com texto, só quando há conversa; Começar fixo no pé; etiqueta só em Jurídico, Anotado e foto; botões Repetir, Copiar e Guardar na última resposta; comandos de voz "repetir" e "apagar a última nota"; bipe discreto a cada 2,5 s enquanto pensa; texto da foto explicando a importação pelo Meta AI.

## Rodada 2

**QA — 7**
1. Erro da API aparecia duplicado (na bolha e na linha de estado).
2. Faltava teste de cancelar enquanto pensa, toque duplo e API lenta.
3. Riscos conhecidos do iPhone sem defesa: fala engolida quando se cancela e fala em seguida; escuta que não avisa o fim depois de `stop()`.

**UX — 7,5**
1. Três botões da resposta quebravam em duas linhas.
2. Ao trocar de modo com conversa na tela, nada dizia o que o modo faz.

**Produto — 7,5**
1. Nota recém-ditada sem botão de desfazer no cartão.

**Corrigido:** erro só na bolha e na voz; folga de 140 ms entre cancelar e falar; vigia que encerra a escuta se o iPhone não avisar em 1,5 s; "Repetir" curto e botões compactos; dica do modo na linha de estado; botão Desfazer no cartão do ditado; três testes novos.

## Rodada 3

**QA — 8**
1. Aviso flutuante não fechava ao toque e cobria as abas por 4 s.
2. Sem teste com armazenamento bloqueado (navegação privada do Safari).
3. Marca em âmbar sobre fundo claro com contraste de 1,9:1.

**UX — 8**
1. Ouvindo, a tela não dizia que um toque envia.
2. Comandos de voz não estavam escritos em lugar nenhum.
3. "Confira na fonte" três vezes na mesma tela no modo Jurídico.

**Produto — 8**
1. Notas sem resumo do que está em aberto.

**Corrigido:** aviso fecha ao toque; cor da marca própria para o modo claro; "Fale agora. Toque para enviar."; seção Comandos de voz em Ajustes; dica do Jurídico só antes da primeira pergunta; resumo "2 notas guardadas · 2 itens em aberto"; testes de armazenamento bloqueado e de contraste (4,5:1 nos dois temas).

## Rodada 4

**QA — 8,5** (as 2 falhas eram do próprio teste, que gravava configuração com o armazenamento bloqueado)
1. Se o iPhone recusar reabrir o microfone sozinho no mãos livres, o app ficava mudo, sem aviso.
2. Voltar do segundo plano deixava o mãos livres ligado e parado.
3. Chave colada errada só era descoberta na primeira pergunta.

**UX — 9** · **Produto — 8,5**
1. Mãos livres não avisava que a tela precisa ficar acesa.

**Corrigido:** vigia de 3 s na abertura do microfone, com bipe de erro e recado; pausa declarada ao sair do app; alerta quando a chave não começa com `sk-ant-`; aviso da tela acesa.

## Rodada 5

**QA — 9**
1. Aviso antigo continuava por cima da folha de Notas.
2. Nome do modelo cortado na lista.

**UX — 9** · **Produto — 8,5**
1. Botão de apagar tudo em duas linhas.

**Corrigido:** aviso some ao abrir folha; nomes curtos de modelo com explicação abaixo; rótulo curto no botão de apagar.

## Rodada 6

130 de 130 verificações. QA 9, UX 9, Produto 9. Encerrado.

## O que NÃO foi testado

Nada disto rodou num iPhone nem com os óculos. Ficam por conferir no aparelho:

1. Se o Safari do iPhone entrega o reconhecimento de voz dentro do app instalado na Tela de Início (em algumas versões do iOS só funciona na aba do Safari).
2. Se o microfone escolhido pelo iPhone é o dos óculos e se a voz sai neles.
3. Se o mãos livres consegue reabrir o microfone sem toque (o app avisa quando não consegue).
4. O "Toque na haste para falar", que é experimental e nasce desligado.
5. Uma chamada real à API: os nomes dos modelos (claude-haiku-5-5, claude-sonnet-5-6, claude-opus-5-6) não foram exercitados contra o serviço.
6. O esqueleto iOS da fase 2 não foi compilado.

## Melhorias para a v2

1. Publicar como PWA no GitHub Pages (manifest, `sw.js` com VERSAO, ícones) e testar no iPhone com os óculos.
2. Passar a chave para um proxy na VPS ou no n8n, com senha e limite de gasto, e tirar a chave do celular.
3. Fase 2 de verdade: compilar o app nativo, confirmar os Adventurer no SDK da Meta e trocar a foto da galeria pela câmera dos óculos.
4. Atalho da Siri ou Botão de Ação do iPhone para abrir já ouvindo.
5. Voz melhor que a do sistema (serviço de voz neural) e interrupção por voz enquanto o Claude fala.
6. Mandar tarefas ditadas para o quadro do Costa Linhares - Sistema e compromissos para a agenda "Rodolfo - Pessoais".
7. Modo Jurídico com busca na web e citação da fonte lida, em vez de memória do modelo.
8. Tamanho de letra seguindo o ajuste de acessibilidade do iPhone.
9. Exportar a conversa inteira e sincronizar notas entre aparelhos.
10. Tradução de conversa ao vivo (ouvir em um idioma, falar no outro).
