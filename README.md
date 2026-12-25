<p align="center">
  <img src="docs/readme/banner.svg" width="100%" alt="tifo: a football crowd holds up cards that spell the name, beside the code they follow.">
</p>

<p align="center">
  <b>A football crowd that paints with code.</b><br>
  <sub>Thousands of fans hold up coloured cards to build a picture, one instruction at a time, while the code they follow types itself out beside them.</sub>
</p>

<p align="center">
  <a href="https://kelyonn.github.io/tifo/"><b>Open the site</b></a>
</p>

<p align="center">
  <sub>
    <a href="#overview">OVERVIEW</a> &nbsp;·&nbsp;
    <a href="#how-it-works">HOW IT WORKS</a> &nbsp;·&nbsp;
    <a href="#your-own-picture">YOUR OWN PICTURE</a> &nbsp;·&nbsp;
    <a href="#run-it">RUN IT</a> &nbsp;·&nbsp;
    <a href="#credits">CREDITS</a>
  </sub>
</p>

<br>

<table>
  <tr>
    <td><sub>THE STAND</sub><br><b>WebGL 2, by hand</b></td>
    <td><sub>PICTURES</sub><br><b>A new one each day</b></td>
    <td><sub>SERVER</sub><br><b>None. One HTML file.</b></td>
    <td><sub>DEPENDENCIES</sub><br><b>0</b></td>
    <td><sub>YOUR FILES</sub><br><b>Never leave the tab</b></td>
  </tr>
</table>

## Overview

A tifo is the giant picture fans make in a stadium by all holding up a card at once. This one is run by a program you can read.

The date draws the picture: the scene, the light, the colours and the layout all come from the day number, so no two days match. Every tenth day, until June 2027, is one of eighteen made by hand. Once a picture is up it starts to move. Click the crowd to start a wave.

> [!TIP]
> The code on screen is the code that does the work. Press **Copy code** and you get a small page that paints the same picture without the stadium.

## How it works

```mermaid
flowchart LR
    pic["a picture"] --> pal["up to 32 colours,<br/>one letter each"]
    pal --> shapes["up to 64 boxes and ovals,<br/>biggest first"]
    shapes --> rows["row by row fixes"]
    rows --> code["the program<br/>in the terminal"]
    code -->|"read as it is typed"| crowd["the crowd"]
```

`plan.js` turns any picture into a short program. Four instructions are enough:

```js
everyone('a');                  // the whole stand holds card a
box(11, 18, 84, 20, 'b');       // x, y, width, height, card
oval(73, 59, 4, 19, 'j');       // centre, radii, card
row(12, '.34 d3 l6 .16 s');     // skip 34 seats, then 3 of d, 6 of l...
```

The page reads that text while it types, and the fans it names flip their cards.

## Your own picture

Upload a picture, drop one on the page, paste one, or give it a link. Add a song and it plays while the cover inside the file gets built.

It all happens in the browser tab. Nothing is sent or saved, and after a minute the crowd goes back to today's picture. Links only work when the other site lets its pictures be read, so uploading is the sure way.

## Run it

```bash
node build.mjs     # writes index.html
```

Then open `index.html`. There is nothing to install.

<details>
<summary><b>Layout</b></summary>
<br>

```
src/plan.js      picture to program
src/stand.js     the stadium
src/app.js       the terminal, uploads and controls
src/daily.js     a new picture for every date
src/art.js       drawing tools, and seven handmade pictures that move
src/scenes.js    the handmade still ones
src/music.js     the tunes, and finding a song's cover
src/page.html    layout and type
build.mjs        puts it all in one file
```

</details>

## Credits

Every daily picture is drawn by code in this repo. Two are redrawn from paintings in the public domain: *The Starry Night* by Vincent van Gogh and *The Great Wave* by Katsushika Hokusai.

The built-in tunes are by Grieg, Beethoven and Satie, all out of copyright, and played by a small synth in the page.

Type: Protest Strike, Familjen Grotesk and Commit Mono, under the SIL Open Font License. The licences are in `fonts/`.
