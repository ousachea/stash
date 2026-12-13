# English Subtitles (Stash plugin)

Finds English subtitles on [SubtitleCat](https://www.subtitlecat.com/) by a
release's code (from the scene's Studio Code, or the file name), saves them
next to the video as `<video name>.en.srt` and rescans so the player's CC menu
shows them. The **CC** button on the release page runs it.

Install: copy this folder to `~/.stash/plugins/english-subtitles`, then
**Settings → Plugins → Reload plugins**. Needs `python3` (standard library only).

Test the page parsing offline: `python3 test_english_subtitles.py`
