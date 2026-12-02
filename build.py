#!/usr/bin/env python3
"""
build.py — สร้าง addons.json อัตโนมัติจากโฟลเดอร์ files/ images/ info/
วิธีใช้ (ในโฟลเดอร์เว็บ):   python3 build.py
ไม่ต้องติดตั้งอะไรเพิ่ม (ใช้ Python 3.8+ อย่างเดียว) ทำสิ่งต่อไปนี้ให้:
  1) อ่านไฟล์แพ็กใน files/ (.mcaddon .mcpack .mcworld .mctemplate .zip) คำนวณ SHA-256 ขนาด วันที่
  2) อ่าน manifest.json ในแพ็ก ดึงชื่อ/เวอร์ชัน/เวอร์ชันเกมขั้นต่ำให้อัตโนมัติ
  3) จับคู่รูปใน images/ ที่ชื่อขึ้นต้นเหมือนไฟล์ (รูปแรก = ปก  รูปที่เหลือ = แกลเลอรี)
  4) อ่านรายละเอียดจาก info/<ชื่อไฟล์>.json (ถ้ายังไม่มี จะสร้างแม่แบบให้ไปกรอก)
  5) เปลี่ยนชื่อไฟล์ที่มีภาษาไทย/ช่องว่างให้เป็นชื่อที่เว็บรองรับ (ชื่อเดิมยังใช้เป็นชื่อไฟล์ตอนดาวน์โหลด)
  6) สร้าง addons.json, a/<ชื่อ>.html (หน้าสำหรับ Google/แชร์), sitemap.xml, robots.txt
  7) ใส่ลิงก์ canonical / og:url / og:image ใน index.html และ <base> ใน 404.html ตาม siteUrl ใน config.json
"""
import hashlib, html, json, os, re, sys, time, zipfile, io

ROOT = os.path.dirname(os.path.abspath(__file__))
os.chdir(ROOT)
PACK = (".mcaddon", ".mcpack", ".mcworld", ".mctemplate", ".zip")
IMG = (".png", ".jpg", ".jpeg", ".webp")
SAFE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")
TYPES = ("addon", "skin", "map", "texture", "template")
warn = []


def log(*a):
    print(*a)


def read_json(p, default):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def slugify(name):
    stem, ext = os.path.splitext(name)
    s = re.sub(r"[^A-Za-z0-9._-]+", "-", stem).strip("-._")
    return (s or "addon") + ext.lower()


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for ch in iter(lambda: f.read(1 << 20), b""):
            h.update(ch)
    return h.hexdigest()


def parse_json_bytes(b):
    s = b.decode("utf-8-sig", "replace")
    try:
        return json.loads(s)
    except Exception:
        try:
            return json.loads(re.sub(r"^\s*//.*$", "", s, flags=re.M))
        except Exception:
            return None


def inspect(zf, depth=0):
    out = {"manifests": [], "level": False, "skins": False}
    for n in zf.namelist():
        low = n.lower()
        if re.search(r"(^|/)manifest\.json$", low):
            try:
                j = parse_json_bytes(zf.read(n))
                if j:
                    out["manifests"].append(j)
            except Exception:
                pass
        elif re.search(r"(^|/)(level\.dat|levelname\.txt)$", low):
            out["level"] = True
        elif re.search(r"(^|/)skins\.json$", low):
            out["skins"] = True
        elif depth < 1 and low.endswith((".mcpack", ".zip", ".mcaddon")):
            try:
                with zipfile.ZipFile(io.BytesIO(zf.read(n))) as z2:
                    r = inspect(z2, depth + 1)
                    out["manifests"] += r["manifests"]
                    out["level"] |= r["level"]
                    out["skins"] |= r["skins"]
            except Exception:
                pass
    return out


def guess(path):
    r = {}
    ext = os.path.splitext(path)[1].lower()
    try:
        with zipfile.ZipFile(path) as z:
            info = inspect(z)
    except Exception:
        warn.append(f"{os.path.basename(path)}: เปิดเป็น zip ไม่ได้ (ไฟล์อาจเสีย)")
        return r
    ms = info["manifests"]
    if not ms and not info["level"]:
        warn.append(f"{os.path.basename(path)}: ไม่พบ manifest.json หรือ level.dat ในแพ็ก")
    m = next((x for x in ms if isinstance(x, dict) and x.get("header", {}).get("name") and not str(x["header"]["name"]).startswith("pack.")), ms[0] if ms else None)
    if m and isinstance(m, dict):
        h = m.get("header", {})
        if h.get("name") and not str(h["name"]).startswith("pack."):
            r["name"] = re.sub(r"§.", "", str(h["name"]))[:80]
        if isinstance(h.get("version"), list):
            r["version"] = ".".join(str(x) for x in h["version"])
        if isinstance(h.get("min_engine_version"), list):
            r["minver"] = ".".join(str(x) for x in h["min_engine_version"])
    types = {y.get("type") for x in ms if isinstance(x, dict) for y in x.get("modules", []) if isinstance(y, dict)}
    if ext == ".mcworld" or info["level"]:
        r["type"] = "map"
    elif ext == ".mctemplate":
        r["type"] = "template"
    elif info["skins"] or "skin_pack" in types:
        r["type"] = "skin"
    elif types and types <= {"resources"}:
        r["type"] = "texture"
    elif ms:
        r["type"] = "addon"
    return r


def main():
    cfg = read_json("config.json", {})
    site = (cfg.get("siteUrl") or "").rstrip("/")
    for d in ("files", "images", "info", "a"):
        os.makedirs(d, exist_ok=True)

    # 1) เปลี่ยนชื่อไฟล์ให้ปลอดภัย
    renames = {}
    for d, exts in (("files", PACK + (".mp4", ".webm")), ("images", IMG)):
        for fn in sorted(os.listdir(d)):
            p = os.path.join(d, fn)
            if not os.path.isfile(p) or fn.startswith("."):
                continue
            if not fn.lower().endswith(exts):
                warn.append(f"{d}/{fn}: นามสกุลไม่รองรับ ข้ามไป")
                continue
            if not SAFE.match(fn) or fn != fn.lower() and False:
                new = slugify(fn)
                if new == fn.lower() or not SAFE.match(new) or os.path.exists(os.path.join(d, new)):
                    new = "item-" + hashlib.sha1(fn.encode()).hexdigest()[:8] + os.path.splitext(fn)[1].lower()
                os.rename(p, os.path.join(d, new))
                renames[(d, fn)] = new
                log(f"เปลี่ยนชื่อ {d}/{fn} -> {d}/{new}")

    # ชื่อเดิม (ใช้เป็นชื่อไฟล์ตอนดาวน์โหลด) เก็บไว้ที่ info/_names.json
    names = read_json("info/_names.json", {})
    for (d, old), new in renames.items():
        if d == "files":
            names[new] = old
    json.dump(names, open("info/_names.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    imgs = sorted(f for f in os.listdir("images") if f.lower().endswith(IMG) and not f.startswith("."))
    items = []
    for fn in sorted(os.listdir("files")):
        p = os.path.join("files", fn)
        if not os.path.isfile(p) or not fn.lower().endswith(PACK):
            continue
        stem = os.path.splitext(fn)[0]
        size = os.path.getsize(p)
        if size > 95 * 1024 * 1024:
            warn.append(f"{fn}: ใหญ่ {size/1e6:.0f} MB — GitHub จำกัดไฟล์ละ 100 MB ควรใช้ Releases/R2 แทน")
        auto = guess(p)
        ip = os.path.join("info", stem + ".json")
        if not os.path.exists(ip):
            tpl = {"name": auto.get("name") or stem.replace("-", " ").replace("_", " ").title(), "desc": "", "category": "", "type": auto.get("type", "addon"),
                   "version": auto.get("version", ""), "minver": auto.get("minver", ""), "owner": cfg.get("owner", "greensea6767"), "video": "", "pinned": False,
                   "deprecated": False, "req": "", "changelog": ""}
            json.dump(tpl, open(ip, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
            log(f"สร้างแม่แบบ {ip} — เปิดไปกรอก desc / category แล้วรัน build.py อีกครั้ง")
        info = read_json(ip, {})
        mine = [i for i in imgs if re.match(re.escape(stem) + r"([-_]\d+)?\.[A-Za-z]+$", i, re.I)]
        mine.sort(key=lambda s: (0 if not re.search(r"[-_]\d+\.", s) else int(re.search(r"[-_](\d+)\.", s).group(1)), s))
        for i in mine:
            if os.path.getsize(os.path.join("images", i)) > 600 * 1024:
                warn.append(f"images/{i}: ใหญ่เกิน 600 KB — ย่อก่อนจะโหลดเร็วกว่า")
        vf = next((f for f in os.listdir("files") if f.startswith(stem + ".") and f.lower().endswith((".mp4", ".webm"))), None)
        ts = int(os.path.getmtime(p) * 1000)
        if info.get("date"):
            try:
                ts = int(time.mktime(time.strptime(info["date"], "%Y-%m-%d")) * 1000)
            except Exception:
                warn.append(f"{ip}: date ต้องเป็นรูปแบบ YYYY-MM-DD")
        t = info.get("type") or auto.get("type") or "addon"
        if t not in TYPES:
            warn.append(f"{ip}: type ต้องเป็น {', '.join(TYPES)}")
            t = "addon"
        it = {
            "file": "files/" + fn, "filename": names.get(fn, fn), "name": info.get("name") or auto.get("name") or stem,
            "type": t, "category": info.get("category", ""), "version": info.get("version") or auto.get("version", ""),
            "minver": info.get("minver") or auto.get("minver", ""), "desc": info.get("desc", ""), "owner": info.get("owner") or cfg.get("owner", "greensea6767"),
            "size": f"{size/1e6:.1f} MB", "date": time.strftime("%Y-%m-%d", time.localtime(ts / 1000)), "ts": ts, "sha256": sha256(p),
        }
        if mine:
            it["image"] = "images/" + mine[0]
            if len(mine) > 1:
                it["gallery"] = ["images/" + i for i in mine[1:]]
        if info.get("video"):
            it["video"] = info["video"]
        if vf:
            it["videoFile"] = "files/" + vf
        for k in ("pinned", "deprecated"):
            if info.get(k):
                it[k] = True
        for k in ("req", "changelog"):
            if info.get(k):
                it[k] = info[k]
        if not it["desc"]:
            warn.append(f"{ip}: ยังไม่ได้เขียน desc")
        if not mine:
            warn.append(f"{fn}: ยังไม่มีรูป — ใส่ images/{stem}.png (รูปปก) และ images/{stem}-1.png, -2.png... (แกลเลอรี)")
        items.append(it)
    items.sort(key=lambda x: x["ts"], reverse=True)
    with open("addons.json", "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=1)
    log(f"สร้าง addons.json แล้ว: {len(items)} รายการ")

    # 2) หน้าแยกต่อผลงาน (SEO)
    for old in os.listdir("a"):
        if old.endswith(".html"):
            os.remove(os.path.join("a", old))
    for it in items:
        slug = os.path.splitext(os.path.basename(it["file"]))[0]
        e = html.escape
        img = f'<img src="../{e(it["image"])}" alt="{e(it["name"])}" style="width:100%;border-radius:12px">' if it.get("image") else ""
        og = f'<meta property="og:image" content="{e(site)}/{e(it["image"])}">' if site and it.get("image") else ""
        page = f"""<!doctype html><html lang="th"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(it['name'])} | คลังแอดออน greensea6767</title>
<meta name="description" content="{e((it['desc'] or it['name'])[:150])}"><meta property="og:title" content="{e(it['name'])}"><meta property="og:description" content="{e((it['desc'] or '')[:150])}">{og}
<meta property="og:type" content="website">{f'<link rel="canonical" href="{e(site)}/a/{e(slug)}.html">' if site else ''}
<link href="https://fonts.googleapis.com/css2?family=Chonburi&family=Sarabun:wght@400;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="../style.css"><script src="../theme.js"></script></head>
<body><div class="page"><p><a class="b" href="../">← คลังแอดออน</a></p><article class="box"><h1>{e(it['name'])}</h1>{img}
<p class="muted">{e(it['owner'])} • v{e(it['version'])} • {e(it['size'])}</p><p class="dtext">{e(it['desc'])}</p>
<p><a class="b main" href="../#a/{e(slug)}.{e(os.path.splitext(it['file'])[1][1:])}">ดูรายละเอียดและดาวน์โหลด</a></p></article></div></body></html>"""
        open(os.path.join("a", slug + ".html"), "w", encoding="utf-8").write(page)

    # 3) sitemap + robots
    if site:
        urls = [site + "/", site + "/privacy.html", site + "/terms.html"] + [f"{site}/a/{os.path.splitext(os.path.basename(i['file']))[0]}.html" for i in items]
        with open("sitemap.xml", "w", encoding="utf-8") as f:
            f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{html.escape(u)}</loc></url>\n" for u in urls) + "</urlset>\n")
        with open("robots.txt", "w", encoding="utf-8") as f:
            f.write(f"User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /account.html\nSitemap: {site}/sitemap.xml\n")
        # index.html + 404.html
        s = open("index.html", encoding="utf-8").read()
        s = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{site}/">', s)
        s = re.sub(r'<meta property="og:url" content="[^"]*">', f'<meta property="og:url" content="{site}/">', s)
        s = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{site}/og.png">', s)
        open("index.html", "w", encoding="utf-8").write(s)
        s = open("404.html", encoding="utf-8").read()
        s = re.sub(r"<!--BASE-->.*?<!--/BASE-->", f'<!--BASE--><base href="{site}/"><!--/BASE-->', s, flags=re.S)
        open("404.html", "w", encoding="utf-8").write(s)
        log("อัปเดต sitemap.xml robots.txt index.html 404.html ตาม siteUrl แล้ว")
    else:
        warn.append('config.json: ยังไม่ได้ใส่ "siteUrl" (เช่น https://ชื่อ.github.io/addons) จึงไม่สร้าง sitemap/canonical')

    if warn:
        log("\nข้อควรทำ / คำเตือน:")
        for w in warn:
            log(" -", w)
    log("\nเสร็จ! อัปโหลดทั้งโฟลเดอร์ขึ้น GitHub ได้เลย")


if __name__ == "__main__":
    main()
