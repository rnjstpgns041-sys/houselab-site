"""빙(구글은 자동검색 차단됨)에서 psb-7.com 노출 여부를 키워드별로 확인 (사이트에는 영향 없음)."""
import json, re, time, html, urllib.parse, urllib.request, os, sys
sys.path.insert(0, os.path.dirname(__file__))
src = open(os.path.join(os.path.dirname(__file__), "naver_check.py"), encoding="utf-8").read()
ns = {}
exec(src.split("def fetch")[0], ns)
KW = ns["KW"]
TARGET = "psb-7.com"
UAS = {"google": "Lynx/2.9.0 libwww-FM/2.14 SSL-MM/1.4.1 OpenSSL/3.0",
       "bing": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"}

def fetch(url, ua):
    req = urllib.request.Request(url, headers={"User-Agent": ua, "Accept-Language": "ko-KR,ko;q=0.9",
                                               "Cookie": "CONSENT=YES+; SOCS=CAESEwgDEgk0ODE3Nzk3MjQaAmtvIAEaBgiA_LyaBg"})
    with urllib.request.urlopen(req, timeout=20) as r:
        return r.read().decode("utf-8", "replace")

def links(page):
    out = []
    for h in re.findall(r'href="([^"]+)"', page):
        h = html.unescape(h)
        if "bing.com/ck/a" in h:
            u = urllib.parse.parse_qs(urllib.parse.urlparse(h).query).get("u", [""])[0]
            if u.startswith("a1"):
                import base64
                try:
                    h = base64.urlsafe_b64decode(u[2:] + "=" * (-len(u[2:]) % 4)).decode("utf-8", "replace")
                except Exception:
                    pass
        if h.startswith("/url?"):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(h).query)
            h = (q.get("q") or q.get("url") or [""])[0]
        if not h.startswith("http"):
            continue
        host = urllib.parse.urlparse(h).netloc
        if any(x in host for x in ("google.", "gstatic", "bing.com", "microsoft", "msn.com", "youtube.com/results")):
            continue
        if h not in out:
            out.append(h)
    return out

res = []
for k in KW:
    row = {"kw": k}
    q = urllib.parse.quote(k)
    for eng, url in (("bing", f"https://www.bing.com/search?q={q}&setlang=ko&cc=KR&count=30"),):
        try:
            p = fetch(url, UAS[eng]); L = links(p)
            hit = [i for i, h in enumerate(L) if TARGET in h]
            if not hit and TARGET in p:
                hit = [len(L)]; L.append("(페이지 안에 psb-7.com 표시)")
            row[eng] = {"rank": hit[0] + 1 if hit else None, "urls": [L[i] for i in hit][:3], "n": len(L),
                        "blocked": ("unusual traffic" in p or "/sorry/" in p or "captcha" in p.lower()), "len": len(p)}
        except Exception as e:
            row[eng] = {"error": str(e)[:120]}
        time.sleep(4)
    res.append(row)
    print(k, "|", row["bing"].get("rank"), row["bing"].get("n"), flush=True)

os.makedirs("google", exist_ok=True)
json.dump(res, open("google/result.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
