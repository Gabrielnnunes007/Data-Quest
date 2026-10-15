# Arte dos chefes: como trocar o desenho por uma imagem

Os 124 chefes são desenhados em código a partir de 8 criaturas. Qualquer um pode ganhar uma
imagem pintada: basta colocar o arquivo em `src/components/art/boss-images/` com o nome certo.
Sem arquivo, o chefe continua com o desenho. Nada no banco muda.

## Nomes dos arquivos

A chave de arte de um chefe é `criatura:território:símbolo` (ex.: `wraith:sql:SQL`). O app procura
do nome mais específico para o mais geral:

| Arquivo | Vale para |
|---|---|
| `wraith-sql-sql.webp` | só aquele chefe |
| `wraith-sql.webp` | todo espectro do Reino do SQL |
| `wraith.webp` | todo espectro, em qualquer território |

Com **8 imagens** (uma por criatura) todos os chefes já ficam pintados. Para variar por território,
acrescente `criatura-território.webp` aos poucos.

Criaturas: `wraith` (espectro encapuzado), `golem` (golem de pedra), `serpent` (serpente),
`automaton` (autômato), `mask` (máscara coroada), `dragon` (dragão), `knight` (cavaleiro),
`witch` (bruxa).
Territórios: `sql`, `python`, `powerbi`, `english`, `project`, `career`, `final`, `nightmare`.
Retratos especiais: `oracle`, `merchant`, `gatekeeper`.

## Formato

- Quadrada, 1024×1024 (ou maior). O app corta no centro, então deixe a criatura centralizada,
  com o rosto no terço de cima.
- `.webp`, `.png` ou `.jpg`. Pode mandar no formato que sair; eu converto e reduzo (cada uma
  deve ficar com uns 100 a 200 KB).
- Sem texto escrito na imagem.

## Direitos de uso

- Use um gerador cujos termos permitam usar a imagem no seu site.
- Não peça "no estilo de" artistas vivos, nem personagens de jogos/filmes existentes. Descreva a
  cena com suas palavras (como nos textos abaixo).
- Não use imagens tiradas da internet: elas têm dono.

## Texto base (cole antes de cada criatura)

> Dark fantasy horror game boss portrait, square composition, creature centered and facing the
> viewer, face in the upper third, inside a gloomy stone dungeon with hanging chains, dim torch light,
> red rim light, fog on the floor, dried blood stains, glowing blood-red eyes, cinematic lighting,
> painterly digital art, highly detailed, desaturated colors with deep blacks, ominous atmosphere,
> no text, no watermark.

## Criaturas

- **wraith**: a tall hooded wraith in tattered robes, an empty black void instead of a face with two
  glowing red eyes and a jagged grin of sharp teeth, bony hands holding a cracked glowing orb.
- **golem**: a massive stone golem made of cracked dungeon bricks, glowing runes in the cracks,
  a hollow chest with a pulsing core, chains wrapped around its arms.
- **serpent**: a gigantic serpent coiled around stone pillars, scales like wet obsidian, venom
  dripping from long fangs, slit pupils glowing.
- **automaton**: a rusted mechanical automaton with a cage-like ribcage, exposed gears stained with
  blood, a jaw of metal teeth, red lamp eyes, cables hanging like veins.
- **mask**: a floating porcelain mask with a cracked crown, black hollow eyes weeping blood, a wide
  grin full of needle teeth, ragged shadow cloth below it.
- **dragon**: a skeletal dragon emerging from the darkness, torn leathery wings, horns, smoke
  coming from a fanged maw, embers around it.
- **knight**: a cursed undead knight in dented black armor, red light through the visor slit, a
  tattered cape, holding a rusted greatsword, chains on the floor.
- **witch**: a gaunt witch in a tall crooked hat, face hidden in shadow except for glowing eyes and
  a sharp-toothed smile, stirring a bubbling cauldron with eerie green light.

Para um território, acrescente a cor no fim: `sql` → "cold indigo and violet glow";
`python` → "toxic green glow"; `powerbi` → "sickly amber glow"; `english` → "crimson and magenta
glow"; `project` → "deep purple glow"; `career` → "burning orange glow"; `final` e `nightmare` →
"blood red and black, extremely menacing".

## Como mandar

Mande as imagens no chat dizendo para qual criatura (ou chefe) é cada uma. Eu otimizo, coloco na
pasta com o nome certo, confiro no celular e publico.
