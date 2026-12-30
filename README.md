<div align="center">

<img src="icon.jpg" alt="Uncharted Recomp" width="160">

# Uncharted Recomp

### Uncharted: Drake's Fortune — on the Nintendo Switch

*A static recompilation of the PS4 version, built from **your own** copy of The Nathan Drake Collection.*

[![Version](https://img.shields.io/badge/version-0.2.1--alpha-1f6f8b?style=for-the-badge)](#-whats-new-in-v021)
[![Platform](https://img.shields.io/badge/Nintendo%20Switch-homebrew-e60012?style=for-the-badge&logo=nintendoswitch&logoColor=white)](#-install)
[![Status](https://img.shields.io/badge/status-alpha-f0a500?style=for-the-badge)](#%EF%B8%8F-known-issues)
[![License](https://img.shields.io/badge/license-GPL--3.0-2b6cb0?style=for-the-badge)](LICENSE)

<a href="https://davidwstt.github.io/Uncharted-recomp/"><img src="https://img.shields.io/badge/%E2%96%B6%20%20OPEN%20THE%20INSTALLER-111111?style=for-the-badge&labelColor=1f6f8b" alt="Open the installer" height="44"></a>
&nbsp;
<a href="https://www.youtube.com/@Davidwstt"><img src="https://img.shields.io/badge/YouTube-@Davidwstt-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube @Davidwstt" height="44"></a>

**🇬🇧 English** · [🇧🇷 Português](#-português) · [🇪🇸 Español](#-español)

[What's new](#-whats-new-in-v021) · [Performance](#-performance) · [Install](#-install) · [Update](#-already-have-an-older-version-just-update) · [Troubleshooting](#-troubleshooting) · [Roadmap](#%EF%B8%8F-roadmap) · [Credits](#-credits)

</div>

---

> [!IMPORTANT]
> **You need your own legal copy of the game** (PS4, *Uncharted: The Nathan Drake Collection*, `CUSA02344`, version 1.00, as one `.pkg`). No game data is hosted here: the installer prepares the SD card **in your browser**, from your files, and nothing from your game is uploaded anywhere. The program files hosted here are sealed: they only open with your copy of the game.

## 🆕 What's new in v0.2.1

| | |
|---|---|
| 🎮 **First playable version** | From the start of the game, with sound, on a real Switch |
| ⚡ **Smoother** | About 25 fps, fewer drops below 20 |
| 🌿 **Lighter** | Less grass, smaller textures (the installer shrinks them: about 7 GB on the card instead of 13) |
| 🎬 **Frame generation** *(optional)* | Fills the gaps so the screen stays close to 30 fps. Needs your own copy of Lossless Scaling (Steam) |
| 🔄 **Just update** | Already installed? Update with only the SD card, no collection needed |

## 📊 Performance

Measured on a real Nintendo Switch, handheld, 540p:

| | Real frames | On screen, with frame generation |
|:--|:--:|:--:|
| **v0.2.1** | 22–30 fps (about 25) | 30 fps |

## 🎮 Install

**What you need:** a Switch with Atmosphère and Sphaira, about 8 GB free on the SD card, and the collection as one `.pkg` file (no update).

1. Open the **[installer](https://davidwstt.github.io/Uncharted-recomp/)** in **Chrome or Edge on a PC**.
2. **Choose the collection** (`.pkg`). The page takes only *Drake's Fortune* from it.
3. **Choose the menu language.**
4. *(Optional)* **Smoother picture:** pick `Lossless.dll` from your own copy of [Lossless Scaling](https://store.steampowered.com/app/993090/Lossless_Scaling/) (Steam, `lsfg-vk` beta).
5. **Choose the SD card** and click **Prepare the card**. If it stops halfway, start again: what is already copied is kept. (No card on this PC? *Advanced* → make a `.zip`.)
6. In Sphaira, install a forwarder of `switch/uncharted/uncharted.nro`: **39‑bit** address space, 4 cores. Always start the game from it. The first time it builds the shaders: open it again.

## 🛠️ Open the menu in the game

With the game running, press **+ and − together**.

## 🔄 Already have an older version? Just update

No collection needed. On the **[installer](https://davidwstt.github.io/Uncharted-recomp/)**, use the gold box at the top, **“Already installed an older version? Just update”**: choose the SD card and wait. Your settings are kept.

## ⚠️ Known issues

- Nathan flickers.
- The flashlight beam shows, but it does not light the walls.
- Some sounds (some weapons) are missing.
- It is an alpha: expect other bugs, and please [send logs](#-help-with-logs).

## 🩺 Troubleshooting

<details>
<summary><b>“Wrong version” / the page refuses the game</b></summary>

Only `CUSA02344`, version 1.00, as one `.pkg` without the update, works for now.
</details>

<details>
<summary><b>“This copy is not complete”</b></summary>

The page lists what is missing. Use the whole `.pkg`, not files copied out of it.
</details>

<details>
<summary><b>The buttons are grey / “open this page in another browser”</b></summary>

Use Chrome or Edge on a computer. Phones and Firefox cannot write to a folder.
</details>

<details>
<summary><b>Any other error</b></summary>

On the installer page click **📋 Copy log to report** and paste it into an [Issue](../../issues/new/choose).
</details>

## 🙏 Help with logs

1. **Installer error:** click **📋 Copy log to report** on the page.
2. **In‑game bug:** copy the `switch/uncharted/logs` folder from the SD card (one `run_000`, `run_001`… folder per session).
3. Open an [Issue](../../issues/new/choose) and say what you were doing.

> [!NOTE]
> Logs are diagnostic text. Look through them before posting and remove anything personal.

## 🗺️ Roadmap

- [x] Boots and plays on the Switch, with sound
- [x] Installer in the browser, with “just update”
- [ ] Nathan without flicker
- [ ] Flashlight light
- [ ] All the sounds
- [ ] Steadier 30 fps

Updates come out on **[YouTube](https://www.youtube.com/@Davidwstt)** first — subscribe and hit 🔔. Here: leave a ⭐ and use **Watch → All Activity**.

## 🤝 Credits

A project by **[Davidwstt](https://www.youtube.com/@Davidwstt)**, made with lots of AI and faith. 🤖🙏

Built on the work of many people: **shadPS4**, **SpartanPort**, **deko3d**, **lsfg‑deko3d**, **blacklight_reswitch** and **celosia‑nx** (PalindromicBreadLoaf, lemasterxar5: frame generation), and **renut_nx_ultimate_installer** and the MGSV‑NX installer (the page). See [NOTICES.md](NOTICES.md).

## ⚖️ License & legal

Licensed under **GPL‑3.0** — see [LICENSE](LICENSE).

*Uncharted* and related marks belong to **Sony Interactive Entertainment**. This is a non‑profit, fan‑made project, **not affiliated with or endorsed by Sony or Naughty Dog**. **If any rights holder asks, the project is taken down immediately.** See the [full notice](docs/AVISO.md).

---

<div align="center">

## 🇧🇷 Português

<a href="https://davidwstt.github.io/Uncharted-recomp/"><img src="https://img.shields.io/badge/%E2%96%B6%20%20ABRIR%20O%20INSTALADOR-111111?style=for-the-badge&labelColor=1f6f8b" alt="Abrir o instalador" height="44"></a>

</div>

> [!IMPORTANT]
> **Você precisa da sua própria cópia legal do jogo** (PS4, *Uncharted: The Nathan Drake Collection*, `CUSA02344`, versão 1.00, em um `.pkg`). Nenhum dado do jogo fica aqui: o instalador prepara o cartão **no seu navegador**, com os seus arquivos, e nada é enviado. Os arquivos do programa que ficam aqui são selados: só abrem com a sua cópia do jogo.

### 🆕 Novidades da v0.2.1

| | |
|---|---|
| 🎮 **Primeira versão jogável** | Do começo do jogo, com som, num Switch de verdade |
| ⚡ **Mais fluido** | Uns 25 fps, menos quedas abaixo de 20 |
| 🌿 **Mais leve** | Menos grama, texturas menores (o instalador diminui: uns 7 GB no cartão em vez de 13) |
| 🎬 **Gerador de quadros** *(opcional)* | Completa os buracos e a tela fica perto dos 30 fps. Precisa da sua cópia do Lossless Scaling (Steam) |
| 🔄 **Só atualizar** | Já instalou? Atualize só com o cartão SD, sem a coleção |

### 📊 Desempenho

Medido num Nintendo Switch de verdade, no modo portátil, 540p: **22–30 fps (uns 25)**; **30 fps** na tela com o gerador de quadros.

### 🎮 Instalar

**Você precisa de:** um Switch com Atmosphère e Sphaira, uns 8 GB livres no cartão SD e a coleção em um arquivo `.pkg` (sem atualização).

1. Abra o **[instalador](https://davidwstt.github.io/Uncharted-recomp/)** no **Chrome ou no Edge, no computador**.
2. **Escolha a coleção** (`.pkg`). A página usa só o *Drake's Fortune*.
3. **Escolha o idioma dos menus.**
4. *(Opcional)* **Imagem mais lisa:** escolha o `Lossless.dll` da sua cópia do [Lossless Scaling](https://store.steampowered.com/app/993090/Lossless_Scaling/) (Steam, beta `lsfg-vk`).
5. **Escolha o cartão SD** e clique em **Preparar o cartão**. Se parar no meio, comece de novo: o que já foi copiado é aproveitado. (Sem o cartão neste PC? *Avançado* → gerar um `.zip`.)
6. No Sphaira, instale um forwarder de `switch/uncharted/uncharted.nro`: endereço de **39‑bit** e 4 núcleos. Abra sempre por ele. Na primeira vez ele monta os shaders: abra de novo.

### 🛠️ Menu dentro do jogo

Com o jogo aberto, aperte **+ e − juntos**.

### 🔄 Já tem uma versão antiga? Só atualize

Sem a coleção. No **[instalador](https://davidwstt.github.io/Uncharted-recomp/)**, use o quadro dourado no topo, **“Já instalou uma versão antiga? É só atualizar”**: escolha o cartão SD e espere. Suas configurações ficam.

### ⚠️ Problemas conhecidos

- O Nathan pisca.
- A lanterna mostra o facho, mas não ilumina as paredes.
- Faltam alguns sons (de algumas armas).
- É uma versão alfa: espere outros defeitos e [mande os logs](#-ajude-com-logs).

### 🙏 Ajude com logs

1. **Erro no instalador:** clique em **📋 Copiar log para relatar** na página.
2. **Defeito no jogo:** copie a pasta `switch/uncharted/logs` do cartão (uma pasta `run_000`, `run_001`… por partida).
3. Abra uma [Issue](../../issues/new/choose) e diga o que estava fazendo.

### 🤝 Créditos e aviso

Um projeto de **[Davidwstt](https://www.youtube.com/@Davidwstt)**, feito com muita IA e fé. 🤖🙏 Veja os [créditos](#-credits), o [NOTICES.md](NOTICES.md) e o [aviso](docs/AVISO.md). Projeto de fã, sem fins lucrativos, **sem ligação com a Sony nem com a Naughty Dog**.

---

<div align="center">

## 🇪🇸 Español

<a href="https://davidwstt.github.io/Uncharted-recomp/"><img src="https://img.shields.io/badge/%E2%96%B6%20%20ABRIR%20EL%20INSTALADOR-111111?style=for-the-badge&labelColor=1f6f8b" alt="Abrir el instalador" height="44"></a>

</div>

> [!IMPORTANT]
> **Necesitas tu propia copia legal del juego** (PS4, *Uncharted: The Nathan Drake Collection*, `CUSA02344`, versión 1.00, en un `.pkg`). Aquí no hay datos del juego: el instalador prepara la tarjeta **en tu navegador**, con tus archivos, y no se envía nada. Los archivos del programa que están aquí van sellados: solo se abren con tu copia del juego.

### 🆕 Novedades de la v0.2.1

| | |
|---|---|
| 🎮 **Primera versión jugable** | Desde el inicio del juego, con sonido, en una Switch real |
| ⚡ **Más fluido** | Unos 25 fps, menos caídas por debajo de 20 |
| 🌿 **Más ligero** | Menos hierba, texturas más pequeñas (el instalador las reduce: unos 7 GB en la tarjeta en vez de 13) |
| 🎬 **Generador de cuadros** *(opcional)* | Rellena los huecos y la pantalla queda cerca de 30 fps. Necesita tu copia de Lossless Scaling (Steam) |
| 🔄 **Solo actualizar** | ¿Ya lo instalaste? Actualiza solo con la tarjeta SD, sin la colección |

### 📊 Rendimiento

Medido en una Nintendo Switch real, en modo portátil, 540p: **22–30 fps (unos 25)**; **30 fps** en pantalla con el generador de cuadros.

### 🎮 Instalar

**Necesitas:** una Switch con Atmosphère y Sphaira, unos 8 GB libres en la tarjeta SD y la colección en un archivo `.pkg` (sin actualización).

1. Abre el **[instalador](https://davidwstt.github.io/Uncharted-recomp/)** en **Chrome o Edge, en el ordenador**.
2. **Elige la colección** (`.pkg`). La página usa solo *Drake's Fortune*.
3. **Elige el idioma de los menús.**
4. *(Opcional)* **Imagen más suave:** elige el `Lossless.dll` de tu copia de [Lossless Scaling](https://store.steampowered.com/app/993090/Lossless_Scaling/) (Steam, beta `lsfg-vk`).
5. **Elige la tarjeta SD** y pulsa **Preparar la tarjeta**. Si se detiene, empieza otra vez: lo ya copiado se aprovecha. (¿Sin la tarjeta en este PC? *Avanzado* → crear un `.zip`.)
6. En Sphaira, instala un forwarder de `switch/uncharted/uncharted.nro`: dirección de **39‑bit** y 4 núcleos. Ábrelo siempre desde él. La primera vez prepara los shaders: ábrelo otra vez.

### 🛠️ Menú dentro del juego

Con el juego abierto, pulsa **+ y − a la vez**.

### 🔄 ¿Ya tienes una versión antigua? Solo actualiza

Sin la colección. En el **[instalador](https://davidwstt.github.io/Uncharted-recomp/)**, usa el cuadro dorado de arriba, **“¿Ya instalaste una versión antigua? Solo actualiza”**: elige la tarjeta SD y espera. Tus ajustes se mantienen.

### ⚠️ Problemas conocidos

- Nathan parpadea.
- La linterna muestra el haz, pero no ilumina las paredes.
- Faltan algunos sonidos (de algunas armas).
- Es una versión alfa: espera otros fallos y [envía los registros](#-ayuda-con-los-registros).

### 🙏 Ayuda con los registros

1. **Error en el instalador:** pulsa **📋 Copiar registro para informar** en la página.
2. **Fallo en el juego:** copia la carpeta `switch/uncharted/logs` de la tarjeta (una carpeta `run_000`, `run_001`… por partida).
3. Abre una [Issue](../../issues/new/choose) y di qué estabas haciendo.

### 🤝 Créditos y aviso

Un proyecto de **[Davidwstt](https://www.youtube.com/@Davidwstt)**, hecho con mucha IA y fe. 🤖🙏 Mira los [créditos](#-credits), el [NOTICES.md](NOTICES.md) y el [aviso](docs/AVISO.md). Proyecto de fans, sin ánimo de lucro, **sin relación con Sony ni con Naughty Dog**.
