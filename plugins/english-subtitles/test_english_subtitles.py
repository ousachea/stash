"""Offline check of the SubtitleCat page parsing: python3 test_english_subtitles.py"""
import importlib.util, os, sys
spec = importlib.util.spec_from_file_location("es", os.path.join(os.path.dirname(os.path.abspath(__file__)), "english_subtitles.py"))
es = importlib.util.module_from_spec(spec); spec.loader.exec_module(es)

pages = {
  "https://www.subtitlecat.com/index.php?search=MIDA-912": b'<a href="subs/11/ABC-123.html">x</a><a href="subs/42/MIDA-912%20Uncensored.html">MIDA-912</a>',
  "https://www.subtitlecat.com/subs/42/MIDA-912%20Uncensored.html": b'<a id="download_ja" href="/subs/42/MIDA-912-ja.srt">ja</a><a id="download_en" href="/subs/42/MIDA-912-en.srt">en</a>',
  "https://www.subtitlecat.com/subs/42/MIDA-912-en.srt": b"1\n00:00:01,000 --> 00:00:02,000\nHello\n",
  "https://www.subtitlecat.com/index.php?search=CAWB-073": b'<a href="subs/7/CAWB-073.html">c</a>',
  "https://www.subtitlecat.com/subs/7/CAWB-073.html": b'<button onclick="translate(\'en\')">Translate</button>',
  "https://www.subtitlecat.com/index.php?search=XYZ-001": b"<p>nothing</p>",
}
es.fetch = lambda url, timeout=25: pages[url]

srt, src = es.find_english_srt("MIDA-912")
assert b"Hello" in srt and src.endswith("MIDA-912%20Uncensored.html"), src
for code, msg in [("CAWB-073", "no English version"), ("XYZ-001", "no subtitles")]:
    try: es.find_english_srt(code); raise AssertionError("should fail")
    except LookupError as e: assert msg in str(e), e
assert es.release_code({"code": "", "files": [{"path": "/d/4k688.com@IDPC-010.mp4"}]}) == "IDPC-010"
assert es.release_code({"code": "", "files": [{"path": "/d/4k688.com@FC2-PPV-5012745_1.mp4"}]}) == "FC2-PPV-5012745"
print("subs-check ok")
