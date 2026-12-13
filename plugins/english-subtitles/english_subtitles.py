"""Stash plugin: download English subtitles from SubtitleCat for one scene.

Run with args {"scene_id": "..."} (runPluginOperation). Looks the scene's
release code up on SubtitleCat, downloads the English .srt and saves it next
to each of the scene's video files as <video name>.en.srt, then rescans that
folder so Stash links the captions. Stdlib only.
"""
import json
import os
import re
import socket
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

SITE = "https://www.subtitlecat.com"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36"
CODE_RE = re.compile(r"(FC2-?PPV-?\d{5,8}|[A-Z]{2,6}-?\d{2,5})", re.I)


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def fetch(url, timeout=25):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Referer": SITE + "/"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


class Stash:
    def __init__(self, conn):
        host = conn.get("Host") or "localhost"
        if host in ("0.0.0.0", ""):
            host = "localhost"
        self.url = f"{conn.get('Scheme', 'http')}://{host}:{conn.get('Port', 9999)}/graphql"
        cookie = conn.get("SessionCookie") or {}
        self.headers = {"Content-Type": "application/json"}
        if cookie.get("Name"):
            self.headers["Cookie"] = f"{cookie['Name']}={cookie['Value']}"

    def gql(self, query, variables=None):
        body = json.dumps({"query": query, "variables": variables or {}}).encode()
        req = urllib.request.Request(self.url, data=body, headers=self.headers)
        with urllib.request.urlopen(req, timeout=30) as r:
            d = json.load(r)
        if d.get("errors"):
            raise RuntimeError(d["errors"][0].get("message"))
        return d["data"]


def release_code(scene):
    if scene.get("code"):
        return scene["code"]
    for f in scene["files"]:
        m = CODE_RE.search(os.path.basename(f["path"]))
        if m:
            return m.group(1).upper()
    return None


def find_english_srt(code):
    """Returns (srt bytes, detail page url) or raises with a readable reason."""
    page = fetch(f"{SITE}/index.php?search={urllib.parse.quote(code)}").decode("utf-8", "replace")
    want = norm(code)
    details = []
    for href in re.findall(r'href="([^"]*subs/\d+/[^"]+\.html)"', page):
        url = urllib.parse.urljoin(SITE + "/", href)
        if want in norm(urllib.parse.unquote(href)) and url not in details:
            details.append(url)
    if not details:
        raise LookupError(f"SubtitleCat has no subtitles for {code}")
    for url in details[:5]:
        detail = fetch(url).decode("utf-8", "replace")
        m = re.search(r'href="([^"]+-en\.srt)"', detail)
        if m:
            srt = fetch(urllib.parse.urljoin(url, m.group(1)))
            if b"-->" in srt:  # a real subtitle file, not an error page
                return srt, url
    raise LookupError(f"SubtitleCat has {code}, but no English version yet")


def wait_for_jobs(stash, seconds=60):
    end = time.time() + seconds
    while time.time() < end:
        if not stash.gql("{jobQueue{id}}")["jobQueue"]:
            return
        time.sleep(1)


def run(inp):
    args = inp.get("args") or {}
    scene_id = args.get("scene_id")
    if not scene_id:
        raise ValueError("scene_id is required")
    stash = Stash(inp.get("server_connection") or {})
    scene = stash.gql(
        "query($id:ID!){findScene(id:$id){code files{path}}}",
        {"id": str(scene_id)},
    )["findScene"]
    if not scene or not scene["files"]:
        raise ValueError("this scene has no video file")

    code = release_code(scene)
    if not code:
        raise ValueError("no release code on this scene or in its file name")

    srt, source = find_english_srt(code)
    saved, folders = [], set()
    for f in scene["files"]:
        target = os.path.splitext(f["path"])[0] + ".en.srt"
        if os.path.exists(target):
            continue  # never overwrite a subtitle the user already has
        with open(target, "wb") as out:
            out.write(srt)
        saved.append(os.path.basename(target))
        folders.add(os.path.dirname(f["path"]))
    if not saved:
        return f"{code} already has English subtitles"

    stash.gql("mutation($p:[String!]){metadataScan(input:{paths:$p})}", {"p": sorted(folders)})
    wait_for_jobs(stash)
    return f"Saved English subtitles for {code} ({', '.join(saved)}) from {source}"


def main():
    inp = json.loads(sys.stdin.read() or "{}")
    try:
        print(json.dumps({"output": run(inp)}))
    except (LookupError, ValueError) as e:
        print(json.dumps({"error": str(e)}))
    except (socket.timeout, TimeoutError, urllib.error.URLError) as e:
        print(json.dumps({"error": f"Couldn't reach SubtitleCat ({getattr(e, 'reason', e)}). Check your connection or try again later."}))
    except Exception as e:  # report every other failure to the UI as a message
        print(json.dumps({"error": f"{type(e).__name__}: {e}"}))


if __name__ == "__main__":
    main()
