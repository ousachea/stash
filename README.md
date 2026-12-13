# Stash: JAV Idol Edition

A personal fork of [Stash](https://github.com/stashapp/stash), the self-hosted
web app for organizing a video collection, redesigned around JAV idols and
releases.

Everything Stash does still works. This fork changes how it looks and adds a
few JAV-specific features on top.

## What's different

- **Idol directory as the home page.** Cards show the Japanese name with the
  romaji name under it, plus age, height and cup size. An A–Z bar and
  Favorite / Cup quick filters sit above the grid.
- **Idol profile page.** Stat tiles (age, height, cup, measurements, release
  count) and the idol's top studios and series.
- **Releases as tall covers.** Release cards show the front of the DVD jacket
  with the product code (e.g. `MIDA-912`) in bold.
- **Release page.** Code badge, maker and series links, a grid of frames from
  across the video that jumps the player there, a "More from" row for the lead
  idol, and a **CC** button that fetches English subtitles.
- **Filter bar.** On desktop, list filters are a row of dropdowns above the
  results instead of a side panel.
- **Layout.** A dark graphite theme, a floating side menu on desktop and bottom
  tabs on phones.
- **Labels.** "Performers" are called Idols and "Groups" are called Series
  (English only).

## Installing

Download the file for your system from the
[latest release](https://github.com/ousachea/stash/releases/latest):

| System | Download | How to run |
| --- | --- | --- |
| macOS 13 or newer | [Stash.app.zip](https://github.com/ousachea/stash/releases/latest/download/Stash.app.zip) | Unzip and move Stash to Applications. The app isn't signed: the first time, Control-click it and choose **Open**, or allow it in **System Settings → Privacy & Security → Open Anyway**. |
| Windows 10 or newer | [stash-win.exe](https://github.com/ousachea/stash/releases/latest/download/stash-win.exe) | Run it. If SmartScreen warns, choose **More info → Run anyway**. |
| Linux (x86-64) | [stash-linux](https://github.com/ousachea/stash/releases/latest/download/stash-linux) | `chmod +x stash-linux && ./stash-linux` |

ARM Linux and FreeBSD builds are on the same release page. Then open
<http://localhost:9999>. On the first run Stash asks where to keep its
database and which folders hold your videos, then scans them. Stash also needs
[FFmpeg](https://ffmpeg.org/); if it isn't installed, setup offers to download
it.

The official Stash downloads and Docker image install the original app, not
this design, so use the links above, or build from source as below.

### Building from source

#### Requirements

- [Go](https://go.dev/dl/) 1.27 or newer
- [Node.js](https://nodejs.org/) 20 or newer, with [pnpm](https://pnpm.io/installation)
- `git`, `make`, a C compiler, and [FFmpeg](https://ffmpeg.org/)

On macOS with [Homebrew](https://brew.sh):

```sh
brew install go node ffmpeg git
npm install -g pnpm
```

For Windows and Linux, see the per-platform notes in
[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md#environment); the build steps below
are the same.

#### Build and run

```sh
git clone https://github.com/ousachea/stash.git
cd stash
make pre-ui     # install the web UI's packages
make generate   # generate GraphQL code
make ui         # build the web UI
make build      # build the stash program (includes the UI)
./stash
```

Then open <http://localhost:9999>.

To update later:

```sh
git pull
make pre-ui generate ui build
```

### Docker

`make docker-build` builds an image named `stash/build` from this repository.
To use it, set `image: stash/build` in
[docker/production/docker-compose.yml](docker/production/docker-compose.yml)
in place of `stashapp/stash`. This route hasn't been tested on this fork yet.

## Filling in JAV details

A scan only reads the files. Idols, makers, titles and covers come from
online scrapers, looked up by the code in each file name.

1. In **Settings → Metadata Providers → Available Scrapers → Community
   (stable)**, install **R18.dev (JAV)**, **fc2db** and **JAVDatabase**.
2. In **Settings → Tasks → Identify**, add those three as sources (R18.dev
   first) and run it. Turn on creating missing idols and studios.
3. For an idol's birthdate, height and measurements, open the idol, choose
   **Edit**, and scrape with **JAVDatabase**.

R18.dev limits how fast it can be queried. If a large Identify run leaves
some releases blank, run it again on those later.

## English subtitles

The **CC** button on a release page runs the
[English Subtitles plugin](plugins/english-subtitles/README.md). It finds the
release's English subtitles on SubtitleCat, saves them next to the video as
`<video name>.en.srt` and rescans, so the player's CC menu shows them.

To install it, copy `plugins/english-subtitles` to
`~/.stash/plugins/english-subtitles`, then use **Settings → Plugins → Reload
plugins**. It needs `python3`.

Subtitle files you get elsewhere also work: name them like the video plus
`.en.srt` (e.g. `MIDA-912.en.srt`), put them in the same folder and rescan.

## Upstream Stash

This fork follows [stashapp/stash](https://github.com/stashapp/stash). For
anything not covered here, the upstream resources apply:

- [Documentation](https://docs.stashapp.cc) and the in-app manual
  (<kbd>Shift</kbd> + <kbd>?</kbd>)
- [Scraping guide](https://docs.stashapp.cc/beginner-guides/guide-to-scraping/)
- [Architecture](docs/ARCHITECTURE.md) and
  [development setup](docs/DEVELOPMENT.md)

Stash is licensed under the [AGPL-3.0](LICENSE), and so is this fork.
