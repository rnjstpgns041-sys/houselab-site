"""매일 사이트 주소를 네이버(IndexNow)와 Bing 등에 색인 요청한다.

네이버에는 sitemap.xml의 주소 중 최대 50개를 보낸다.
- 1순위: 지난 30시간 안에 새로 생긴 페이지 전부 (안내 글·시공 사례, git 기록으로 찾음). 새 글이 빠지지 않게
- 2순위: 홈, 서비스 6개, 정기 출장 지역 7개
- 남은 칸: 나머지 페이지를 날마다 돌아가며 채운다
"""
import datetime, glob, json, os, re, subprocess, sys, urllib.request, urllib.error

HOST = "psb-7.com"
LIMIT = 50
FIXED = 14       # PRIORITY 앞부분 (홈·서비스·정기 출장 지역)은 매일
NEW_WORK = 10    # 최신 시공 사례는 매일
NEW_GUIDE = 10   # 최신 집수리 안내 글도 매일
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 많이 검색될 만한 순서 (앞일수록 먼저 보냄)
PRIORITY = [
    "/", "/service/bathroom.html", "/service/kitchen.html", "/service/repair.html",
    "/service/appliance.html", "/service/removal.html", "/service/etc.html",
    # 정기 출장 지역
    "/area/songpa.html", "/area/gangdong.html", "/area/hanam.html", "/area/seongnam.html",
    "/area/yongin.html", "/area/suwon.html", "/area/gwangju.html",
    # 집수리 안내 글 (guides.py) 은 sitemap에서 읽어 아래 FIXED_GUIDE로 매일 보냄
    # 인구·검색량 많은 지역
    "/area/gangnam.html", "/area/seocho.html", "/area/incheon.html", "/area/goyang.html",
    "/area/hwaseong.html", "/area/bucheon.html", "/area/namyangju.html", "/area/ansan.html",
    "/area/anyang.html", "/area/pyeongtaek.html", "/area/siheung.html", "/area/gimpo.html",
    "/area/mapo.html", "/area/nowon.html", "/area/gangseo.html", "/area/yeongdeungpo.html",
    "/area/gwangjin.html", "/area/seongdong.html", "/area/uijeongbu.html",
    "/area/gwangmyeong.html", "/area/guri.html", "/area/gunpo.html", "/area/osan.html",
    "/area/icheon.html", "/area/uiwang.html", "/area/gwacheon.html", "/area/yeoju.html",
    "/area/yangpyeong.html",
]


def key():
    for f in glob.glob(os.path.join(ROOT, "*.txt")):
        name = os.path.basename(f)[:-4]
        if re.fullmatch(r"[0-9a-f]{32}", name):
            return name
    sys.exit("IndexNow 키 파일이 없습니다")


def urls():
    xml = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read()
    found = re.findall(r"<url>\s*<loc>\s*([^<\s]+)\s*</loc>(?:\s*<lastmod>([^<]*)</lastmod>)?", xml)
    date = {u: d for u, d in found if HOST in u}
    paths = {u.split(HOST, 1)[1] or "/": u for u in date}
    ordered = [paths.pop(p) for p in PRIORITY if p in paths]
    works = sorted((u for p, u in paths.items() if p.startswith("/work/")), key=lambda u: date[u], reverse=True)
    rest = [u for p, u in paths.items() if not p.startswith("/work/")]  # 새로 생긴 다른 페이지
    guides = [u for u in rest if "/guide/" in u]
    rest = [u for u in rest if u not in guides]
    guides.sort(key=lambda u: date[u], reverse=True)
    new = [u for u in added() if u in date]
    fixed = new + [u for u in ordered[:FIXED] if u not in new]
    if not new:  # git 기록을 못 읽을 때는 예전 방식 (최신 안내·사례 10개씩)
        fixed += guides[:NEW_GUIDE] + works[:NEW_WORK]
    fixed = fixed[:LIMIT]
    pool = [u for u in guides + rest + ordered[FIXED:] + works if u not in fixed]
    room = max(0, LIMIT - len(fixed))
    if len(pool) > room:
        start = (datetime.date.today().toordinal() * room) % len(pool)
        pool = (pool[start:] + pool[:start])[:room]
    return fixed + pool


def added(hours=30):
    """지난 hours시간 안에 새로 추가된 페이지 주소, 최신 순 (매일 한 번 돌고 실행 시각이 몇 시간 밀려도 겹치게 30시간)"""
    try:
        out = subprocess.run(["git", "log", f"--since={hours} hours ago", "--diff-filter=A", "--name-only",
                              "--pretty=format:", "--", "guide/*.html", "work/*.html"],
                             cwd=ROOT, capture_output=True, text=True, check=True).stdout
    except Exception as e:
        print("git 기록을 못 읽음:", e)
        return []
    seen = []
    for f in out.split("\n"):
        f = f.strip()
        if f and not f.endswith("/index.html") and f not in seen:
            seen.append(f)
    return [f"https://{HOST}/{f}" for f in seen]


def recent(days=7, cap=300):
    """최근 days일 안에 바뀐 주소 (IndexNow는 바뀐 주소를 알리는 용도라 새 안내 글을 빠짐없이 보낸다)"""
    xml = open(os.path.join(ROOT, "sitemap.xml"), encoding="utf-8").read()
    found = re.findall(r"<url>\s*<loc>\s*([^<\s]+)\s*</loc>(?:\s*<lastmod>([^<]*)</lastmod>)?", xml)
    since = (datetime.date.today() - datetime.timedelta(days=days)).isoformat()
    return sorted((u for u, d in found if HOST in u and d and d >= since), key=lambda u: dict(found)[u], reverse=True)[:cap]


def send(endpoint, body):
    req = urllib.request.Request(endpoint, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.read().decode(errors="replace")[:200]
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode(errors="replace")[:200]
    except Exception as e:
        return None, str(e)


def main():
    k = key()
    lst = urls()
    body = {"host": HOST, "key": k, "keyLocation": f"https://{HOST}/{k}.txt", "urlList": lst}
    print(f"보낼 주소 {len(lst)}개 (새 페이지 {len([u for u in added() if u in lst])}개 포함)")
    for u in lst:
        print(" ", u)
    ok = False
    # 빙(챗GPT·코파일럿 검색이 씀)에는 매일 목록 + 최근 7일 안에 새로 쓰거나 고친 주소를 모두 보낸다
    wide = dict(body, urlList=lst + [u for u in recent() if u not in lst])
    print(f"IndexNow(Bing 등)에는 {len(wide['urlList'])}개")
    for name, ep, b in [("네이버", "https://searchadvisor.naver.com/indexnow", body),
                        ("IndexNow(Bing 등)", "https://api.indexnow.org/indexnow", wide)]:
        code, text = send(ep, b)
        print(f"{name}: {code} {text}")
        ok = ok or code in (200, 202)
    if not ok:
        sys.exit("색인 요청이 모두 실패했습니다")


if __name__ == "__main__":
    main()
