<div align="center">

<img src="icon.jpg" alt="Uncharted Recomp" width="160">

# Uncharted Recomp

### Uncharted: Drake's Fortune — on the Nintendo Switch

*A static recompilation of the PS4 version, built from **your own** copy of The Nathan Drake Collection.*

**🇬🇧 English** · [🇧🇷 Português](#-português) · [🇪🇸 Español](#-español)

</div>

---

> [!IMPORTANT]
> **You need your own legal copy of the game** (PS4, *Uncharted: The Nathan Drake Collection*, `CUSA02344`, version 1.00). No game file is hosted here: the installer prepares the SD card **in your browser**, from your files, and nothing is uploaded anywhere.

## 🚧 Status

**First playable version (0.2.0-alpha).** Runs at 20-30 fps on a Switch (30 with the frame generator), with sound. Known: Nathan flickers, plants have a dark outline, the shadow under the hero sometimes fails. News on **[YouTube](https://www.youtube.com/@Davidwstt)**.

Only the first game of the collection, *Drake's Fortune*, is being ported.

## 🎮 Install

**What you need:** a Switch with Atmosphère and Sphaira, about 15 GB free on the SD card, and the collection as one `.pkg` file (no update).

1. Open the installer in Chrome or Edge on a PC.
2. **Choose the collection** (`.pkg`). The page takes only *Drake's Fortune* from it. (Already extracted to a folder? Use *Advanced*.)
3. **Choose the menu language.** It changes the port's own screens; the game's text and voices are in the game's Options.
4. *(Optional, not tested in this game yet)* **Smoother picture:** pick `Lossless.dll` from your own copy of [Lossless Scaling](https://store.steampowered.com/app/993090/Lossless_Scaling/) (Steam, `lsfg-vk` beta). Without it, frame generation stays off.
5. **Choose the SD card** and click **Prepare the card**. If it stops halfway, start again: what is already copied is kept.
6. In Sphaira, install a forwarder of `switch/uncharted/uncharted.nro`: **39‑bit** address space, 4 cores. Always start the game from it.

In the game, **+ and − together** open the options menu.

## 🧪 For developers

- What to copy is in `game.json`: `skip` lists what stays out of the card (the other two games). `"skip": []` copies everything.
- Open it on a PC: `python -m http.server 8080 --bind 127.0.0.1` in this folder, then `http://localhost:8080`.
- Tests: `node test/ini_node.mjs`, `node test/pfsc_node.mjs`, `node test/collection_node.mjs`, `node test/image_node.mjs <game folder>` (with the original `eboot.bin` and `.prx`, as they come in the package).

## 🤝 Credits

A project by **[Davidwstt](https://www.youtube.com/@Davidwstt)**, made with lots of AI and faith. 🤖🙏

Built on the work of many people: **shadPS4**, **SpartanPort**, **deko3d**, **lsfg‑deko3d**, **blacklight_reswitch** and **celosia‑nx** (PalindromicBreadLoaf, lemasterxar5: frame generation), and **renut_nx_ultimate_installer** (the page's look). See [NOTICES.md](NOTICES.md).

## ⚖️ License & legal

Licensed under **GPL‑3.0** — see [LICENSE](LICENSE).

*Uncharted* and related marks belong to **Sony Interactive Entertainment**. This is a non‑profit, fan‑made project, **not affiliated with or endorsed by Sony or Naughty Dog**. **If any rights holder asks, the project is taken down immediately.** See the [full notice](docs/AVISO.md).

---

<div align="center">

## 🇧🇷 Português

</div>

> [!IMPORTANT]
> **Você precisa ter a sua própria cópia legal do jogo** (PS4, *Uncharted: The Nathan Drake Collection*, `CUSA02344`, versão 1.00). Nenhum arquivo do jogo fica aqui: o instalador prepara o cartão SD **no seu navegador**, a partir dos seus arquivos, e nada é enviado para lugar nenhum.

### 🚧 Situação

**Primeira versão jogável (0.2.0-alpha).** Roda a 20-30 fps no Switch (30 com o gerador de quadros), com som. Já se sabe: o Nathan pisca, as plantas têm um contorno escuro, a sombra embaixo do personagem às vezes falha. As novidades saem no **[YouTube](https://www.youtube.com/@Davidwstt)**. Só o primeiro jogo da coleção, *Drake's Fortune*, está sendo portado.

### 🎮 Instalar

**O que precisa:** um Switch com Atmosphère e Sphaira, uns 15 GB livres no cartão SD e a coleção em um `.pkg` só (sem atualização).

1. Abra o instalador no Chrome ou no Edge, num PC.
2. **Escolha a coleção** (`.pkg`). A página usa só o *Drake's Fortune*. (Já extraiu para uma pasta? Use o *Avançado*.)
3. **Escolha o idioma dos menus.** Muda as telas do port; o texto e as vozes do jogo ficam nas Opções do jogo.
4. *(Opcional, ainda não testado neste jogo)* **Imagem mais lisa:** escolha o `Lossless.dll` da sua própria cópia do [Lossless Scaling](https://store.steampowered.com/app/993090/Lossless_Scaling/) (Steam, beta `lsfg-vk`). Sem ele, o gerador de quadros fica desligado.
5. **Escolha o cartão SD** e clique em **Preparar o cartão**. Se parar no meio, comece de novo: o que já foi copiado é aproveitado.
6. No Sphaira, instale um forwarder de `switch/uncharted/uncharted.nro`: endereço de **39‑bit** e 4 núcleos. Abra o jogo sempre por ele.

No jogo, **+ e − juntos** abrem o menu de opções. Veja também os [créditos](#-credits) e o [aviso](docs/AVISO.md).

---

<div align="center">

## 🇪🇸 Español

</div>

**Primera versión jugable (0.2.0-alpha).** Funciona a 20-30 fps en la Switch (30 con el generador de cuadros), con sonido. Se sabe: Nathan parpadea, las plantas tienen un contorno oscuro, la sombra bajo el personaje a veces falla. Necesitas tu propia copia legal de *Uncharted: The Nathan Drake Collection* (`CUSA02344`, versión 1.00) en un solo `.pkg`, y unos 15 GB libres en la tarjeta. Todo se prepara en tu navegador y no se envía nada. La página está en español y explica cada paso.
