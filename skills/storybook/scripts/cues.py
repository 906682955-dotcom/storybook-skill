#!/usr/bin/env python3
"""Review one local scene. No rendering engine or network access needed."""
import argparse
import base64
import html
import json
import math
import sys
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pairs):
    result = {}
    for key, value in pairs:
        require(key not in result, f"重复的 JSON 键 {key!r}")
        result[key] = value
    return result


def fields(obj, required, optional, where):
    require(type(obj) is dict, f"{where} 应为对象")
    missing = set(required) - obj.keys()
    extras = obj.keys() - set(required) - set(optional)
    require(not missing, f"{where} 缺少 {sorted(missing)}")
    require(not extras, f"{where} 未知字段 {sorted(extras)}")


def text(value, where):
    require(isinstance(value, str) and value.strip() and value == value.strip(),
            f"{where} 需要非空文字，首尾勿留空白")


def numeric(v):
    return type(v) is int or (type(v) is float and math.isfinite(v))


def limited(path, limit):
    require(path.is_file(), f"找不到文件 {path.name}")
    with path.open("rb") as f:
        data = f.read(limit + 1)
    require(len(data) <= limit, f"文件 {path.name} 超过预览大小限制")
    return data


def card_asset(root, name):
    text(name, "file")
    require(not any(c in name for c in ("\\", ":", "\x00")) and
            not set(name.split("/")) & {"", "..", "."},
            f"请使用 JSON 同目录或子目录的相对路径 {name!r}")
    path = (root / name).resolve()
    require(root in path.parents, f"素材越出项目目录 {name!r}")
    data = limited(path, 8 * 1024**2)
    ext = path.suffix.lower()
    if ext == ".png" and data.startswith(b"\x89PNG\r\n\x1a\n"):
        mime = "png"
    elif ext in (".jpg", ".jpeg") and data.startswith(b"\xff\xd8\xff"):
        mime = "jpeg"
    elif ext == ".webp" and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        mime = "webp"
    else:
        raise ValueError(f"请检查图片类型与文件头 {name!r}，支持 PNG、JPEG、WebP")
    return "data:image/" + mime + ";base64," + base64.b64encode(data).decode("ascii")


def check(path):
    scene = json.loads(limited(path, 1024**2).decode("utf-8-sig"), object_pairs_hook=unique)
    fields(scene, ("title", "duration", "cards", "beats"), (), "场景")
    text(scene["title"], "title")
    duration, cards, beats = scene["duration"], scene["cards"], scene["beats"]
    require(numeric(duration) and 0 < duration <= 86400, "duration 应为一天内的正秒数")
    require(type(cards) is dict, "cards 应为动作卡字典")
    require(type(beats) is list and 0 < len(beats) <= 500, "每幕应有 1 至 500 拍")
    images, resources, notes, used, triggers = {}, {}, [], set(), set()
    for name, card in cards.items():
        text(name, "卡名")
        fields(card, ("actor",), ("file",), name)
        text(card["actor"], name + ".actor")
        if "file" in card:
            filename = card["file"]
            text(filename, name + ".file")
            if filename not in resources:
                resources[filename] = card_asset(path.parent, filename)
                require(sum(map(len, resources.values())) <= 32 * 1024**2,
                        "预览原图合计超过 24 MiB，请拆成多个场景复查")
            images[name] = resources[filename]
    prev, positions = None, {}
    for n, beat in enumerate(beats, 1):
        where = f"第 {n} 拍"
        optional = ("prop", "sound", "transition", "trigger", "hint")
        fields(beat, ("at", "action", "cast"), optional, where)
        t = beat["at"]
        require(numeric(t) and 0 <= t < duration, f"{where} at 超出时长或非法")
        require(t == 0 if prev is None else t > prev["at"],
                f"{where} at 应从 0 开始并严格递增，同时发生的动作写在同一拍")
        for key in ("action",) + optional:
            if key in beat:
                text(beat[key], where + "." + key)
        require(("hint" in beat) == ("trigger" in beat), f"{where} 交互须配对写 trigger 和 hint")
        if "trigger" in beat:
            if beat["trigger"] in triggers:
                notes.append(f"{where} 交互再次出现，核对是否需要区分前后状态")
            triggers.add(beat["trigger"])
        if prev and beat.get("transition") and beat["transition"] == prev.get("transition"):
            notes.append(f"{where} 和前一拍转场重复，检查是否刻意呼应")
        if prev and beat["action"] == prev["action"] and beat["cast"] == prev["cast"]:
            notes.append(f"{where} 动作与站位不变，检查停顿依据")
        current = {}
        require(type(beat["cast"]) is dict, f"{where} cast 应为卡名到脚点的映射")
        for key, xy in beat["cast"].items():
            require(key in cards, f"{where} 卡片未声明 {key!r}")
            used.add(key)
            actor = cards[key]["actor"]
            require(actor not in current, f"{where} {actor} 同时出现两张动作卡")
            require(type(xy) is list and len(xy) == 2 and
                    all(numeric(v) and 0 <= v <= 1 for v in xy),
                    f"{where} {key} 应有 [x, y] 两个 0 到 1 的脚点坐标")
            if (actor in positions and not prev.get("transition") and
                    t - prev["at"] <= .5 and math.dist(xy, positions[actor]) > .20):
                notes.append(f"{where} {actor} 快速移位，核对支点、运镜或切镜")
            current[actor] = xy
        positions, prev = current, beat
    unused = cards.keys() - used
    if unused:
        notes.append("未出场的卡片 " + "、".join(sorted(unused)))
    if not any("sound" in beat for beat in beats):
        notes.append("全场未标注声音，确认是否计划静音")
    return scene, images, notes


STYLE = """
*{box-sizing:border-box}body{margin:0 auto;padding:32px 5vw;background:#faf6eb;color:#193e33;
max-width:1100px;font:16px/1.65 system-ui,sans-serif;overflow-wrap:anywhere}
h1,h2{font-family:Songti SC,serif;line-height:1.4;margin:.35em 0}
h1{font-size:clamp(25px,5vw,43px)}h2{font-size:21px}
a,time,b{color:#90422b}small,time,header{font:14px/1.6 monospace}
nav{display:flex;gap:2px;margin:20px 0;flex-wrap:wrap}
nav a{background:#245343;color:#fff8ea;text-align:center;min-width:36px;padding:8px;text-decoration:none}
nav a:nth-child(even){background:#48675d}nav a:hover,nav a:focus{background:#934631}
article{border-top:1px solid #b9c4b2;display:grid;gap:24px;grid-template-columns:39% 1fr;
padding:24px 0}article:target{border-top:3px solid #b24d2f;background:#f6efde}
.stage{aspect-ratio:16/9;position:relative;background-color:#e6ebd9;
background-image:linear-gradient(#abbfa359 1px,transparent 1px),linear-gradient(90deg,#abbfa359 1px,transparent 1px);background-size:10% 10%;
margin:12px 14px 20px;border:1px solid #b5c3a9}
i{position:absolute;transform:translate(-50%,-50%);width:22px;line-height:22px;border-radius:50%;
color:#fff;background:#a24a30;text-align:center;font:14px/22px monospace}
figure{display:flex;align-items:center;gap:12px;margin:10px 0}figure div{height:78px;
background-size:contain;background-repeat:no-repeat;background-position:center;flex:0 0 80px}
figcaption{font-size:15px}dl{display:grid;grid-template-columns:3em 1fr;margin:12px 0}
dt,dd{margin:0;padding:6px 0;border-bottom:1px dashed #d5d9c6}dt{color:#68765d}
aside{padding:14px;background:#f3e6cc}article a{font-size:14px}small{color:#456354}
@media(max-width:680px){article{display:block}.stage{max-width:390px}article>div+div{margin-top:15px}}
@media print{article{break-inside:avoid}nav,article a{display:none}}
"""


def preview(scene, images, notes):
    esc, duration, beats = html.escape, scene["duration"], scene["beats"]
    title = esc(scene["title"])
    indexes = {data: i for i, data in enumerate(dict.fromkeys(images.values()))}
    rules = "".join(f".pic{i}{{background-image:url({data})}}" for data, i in indexes.items())
    out = [f"""<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} · 分镜复查</title><style>{STYLE}{rules}</style>
<body id="top"><header>STORYBOARD　/　{len(beats)} 拍　·　{duration:g} 秒</header>
<h1>{title}</h1>点编号跳到相应分镜。网格中的点标记脚底或道具支点。秒数不计入等待操作的时间。标记交互的拍子演完再等，操作成功才接下一拍。
<br><small>仅供分镜检查。实际光影、动作衔接和声音需在作品中另测。</small><nav>"""]
    ends = [beat["at"] for beat in beats[1:]] + [duration]
    for n, (beat, end) in enumerate(zip(beats, ends), 1):
        out.append(f'<a href="#b{n}" style="flex:{(end-beat["at"])/duration:.6f}">{n:02}</a>')
    out.append("</nav>")
    if notes:
        out.append("<aside><b>建议人工确认</b><br>" + "<br>".join(map(esc, notes)) + "</aside>")
    for n, (beat, end) in enumerate(zip(beats, ends), 1):
        t = beat["at"]
        out.append(f'<article id="b{n}"><div><div class="stage">')
        labels = []
        for j, (name, (x, y)) in enumerate(beat["cast"].items(), 1):
            out.append(f'<i style="left:{x*100:.2f}%;top:{y*100:.2f}%">{j}</i>')
            thumb = f'<div class="pic{indexes[images[name]]}"></div>' if name in images else ""
            mark = "" if thumb else "　文字分镜"
            actor = esc(scene["cards"][name]["actor"])
            labels.append(f'<figure>{thumb}<figcaption>{j}. {actor} · {esc(name)}<br>'
                          f'<small>({x:g}, {y:g}){mark}</small></figcaption></figure>')
        out.append("</div>")
        out.extend(labels or ["空镜"])
        out.append(f'</div><div><time>{n:02}　/　{t:g} – {end:g} s　·　{end-t:.3f} s</time>'
                   f'<h2>{esc(beat["action"])}</h2><dl>')
        for label, key in (("道具", "prop"), ("声音", "sound"), ("拍尾等待读者", "trigger"),
                           ("提示", "hint"), ("转场", "transition")):
            if key in beat:
                out.append(f'<dt>{label}</dt><dd>{esc(beat[key])}</dd>')
        out.append('</dl><a href="#top">返回时间线 ↑</a></div></article>')
    return "".join(out) + "</body></html>"


def main():
    parser = argparse.ArgumentParser(description="检查单幕分镜、动作卡引用、脚点与时间，生成本地预览")
    parser.add_argument("scene", type=Path, help="分镜 JSON")
    parser.add_argument("--html", type=Path, help="输出到尚不存在的 HTML 文件")
    args = parser.parse_args()
    try:
        scene, images, notes = check(args.scene.resolve())
        print(f'结构检查通过。{len(scene["beats"])} 拍，{len(scene["cards"])} 张卡，{len(images)} 张附图。')
        for note in notes:
            print("复核", note)
        if args.html:
            require(args.html.suffix.lower() == ".html", "输出文件需要 .html 后缀")
            page = preview(scene, images, notes)
            with args.html.open("x", encoding="utf-8") as stream:
                stream.write(page)
            print("分镜预览", args.html)
    except (ValueError, OSError, RecursionError, RuntimeError) as exc:
        print("错误", exc, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
