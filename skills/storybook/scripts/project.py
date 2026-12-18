"""Local, editable production notes. Python 3.9+, no network or dependencies."""
import argparse
from datetime import datetime
import os
from pathlib import Path
import tempfile

STEPS = "创作意图 故事采集 章节策划 人物定妆 美术定调 分镜设计 素材收集 首章制作 全书制作 验收发布".split()
MODES = {"guided": "引导创作", "direct": "自主创作", "quick": "快速生成"}
INDEX = "创作进度.md"
BEGIN, END = "<!-- storybook:start -->", "<!-- storybook:end -->"
DOCS = {
    "故事与时间线": """送给谁、为什么做、想留给对方的感受、最想说的一句话（可留空）

| 日期或先后 | 发生了什么 | 原话或细节 | 来源 | 已确认 / 待核实 / 创作设想 |
|---|---|---|---|---|

## 不想写进书里的内容与隐私边界""",
    "人物设定": """| 角色和关系 | 年龄感、身高差、辨认特征 | 参照及用途 | 定妆版本与确认状态 | 各章变化 |
|---|---|---|---|---|

## 动作卡、接触点与否决项""",
    "美术规范": """## 封面、桌面与书名

## 纸张、厚度、轮廓、灯光与投影

## 人物比例、远近景、交互反馈与通过的样张""",
    "章节分镜": """## 全书

| 章节 | 真事与创作设想 | 情绪变化 | 读者动作 | 首尾呼应 | 状态 |
|---|---|---|---|---|---|

## 逐章分镜

| 章与拍 | 景别、时长、机位 | 场内入口与触发 | 人物动作及回应 | 留白与声音 | 返回、重播与换页 |
|---|---|---|---|---|---|""",
    "素材清单": """只记录本地相对路径或代号。区分仅作参考、可入书和可公开。仅作参考的原件不放入交付目录。

| 章与镜头 | 需要什么、数量 | 必需 / 推荐 / 可选 | 用途 | 缺失时替代 | 状态与路径 | 允许范围 |
|---|---|---|---|---|---|---|""",
    "音乐与音效": """| 章与拍 | 配乐 / 环境 / 动作 / 翻页 | 来源与使用范围 | 进出点、留白 | 音量、循环 | 退出与重播听测 |
|---|---|---|---|---|---|""",
    "修改与验收记录": """## 用户决定、修改与影响范围

| 版本 | 日期与原话 | 通过 / 否决 / 待定 | 替代了什么 | 受影响的章节与复验 |
|---|---|---|---|---|

## 验收与交付

| 设备与环境 | 阅读路径 | 预期、实测与证据 | 通过 / 失败 / 未测 | 修复与复验 |
|---|---|---|---|---|

## 可交付文件、授权范围与发布结果""",
}
FOLDERS = ("素材", "作品源码", "最终交付")
FIELDS = ("模式", "本次范围", "当前章节", "现在需要", "下一步", "上次预览")
STATES = ("未开始", "进行中", "待确认", "已完成", "跳过")


def line(value):
    cleaned = " ".join(value.split()) or "无"
    if BEGIN in cleaned or END in cleaned:
        raise ValueError("请不要在记录里插入进度区边界。")
    return cleaned


def format_block(info, states):
    lines = [BEGIN] + [f"- {k}：{info[k]}" for k in FIELDS] + [""]
    lines += [f"- {i:02d} {name} · {state}" for i, (name, state)
              in enumerate(zip(STEPS, states), 1)]
    return "\n".join(lines + [END])


def read_index(root):
    path = root / INDEX
    if root.is_symlink() or path.is_symlink() or not path.is_file():
        raise ValueError("请选择含创作进度.md 的实际项目目录，勿重新初始化已有作品。")
    raw = path.read_text(encoding="utf-8")
    if raw.count(BEGIN) == raw.count(END) == 1:
        before, _, rest = raw.partition(BEGIN)
        block, _, after = rest.partition(END)
        rows = block.strip().splitlines()
        info = {key: row.partition("：")[2] for key, row in zip(FIELDS, rows)}
        states = [row.rsplit(" · ", 1)[-1] for row in rows[len(FIELDS)+1:]]
        if (len(info) == len(FIELDS) and len(states) == len(STEPS)
                and all(s in STATES for s in states)
                and format_block(info, states) == BEGIN + block + END):
            return before, info, states, after
    raise ValueError("进度区格式有变化，请直接阅读并核对原文件。未覆盖原记录。")


def init(root, args):
    if root.is_symlink() or root.exists():
        raise ValueError("目录已存在。已有项目用 status 继续，另起作品请选新目录。")
    skill = Path(__file__).resolve().parents[1]
    if skill in root.resolve().parents:
        raise ValueError("请把个人创作放在技能目录之外。")
    title, scope = line(args.title or root.name), line(args.scope)
    root.mkdir(parents=True)
    for name in FOLDERS:
        (root / name).mkdir()
    for name, body in DOCS.items():
        (root / (name + ".md")).write_text(f"# {name}\n\n{body}\n", encoding="utf-8")
    info = dict(zip(FIELDS, (MODES[args.mode], scope, "全书",
                             "按已有信息确定创作意图", "整理已知细节与故事线索", "暂无")))
    block = format_block(info, ["进行中"] + ["未开始"] * 9)
    links = " · ".join(f"[{n}]({n}.md)" for n in DOCS)
    content = (f"# {title}\n\n{block}\n\n{links}\n\n"
               "## 交接记录\n\n手写备注请放在这里，进度区由项目工具维护。\n")
    (root / INDEX).write_text(content, encoding="utf-8")
    print(root.resolve() / INDEX)


def stage_set(value):
    try:
        numbers = {int(n) for n in value.split(",")}
    except ValueError:
        numbers = set()
    if not numbers or not numbers <= set(range(1, 11)):
        raise argparse.ArgumentTypeError("请使用 1 到 10 的编号，多个编号用英文逗号隔开")
    return numbers


def update(root, args):
    before, info, states, after = read_index(root)
    changes = [(args.done, "已完成"), (args.skip, "跳过"), (args.reopen, "未开始")]
    if args.stage:
        changes.append(({args.stage}, "待确认" if args.wait else "进行中"))
    elif args.wait:
        raise ValueError("--wait 需同时指定 --stage")
    if args.stage:
        # A later preview can be requested while an earlier proposal awaits feedback.
        states = ["未开始" if s == "进行中" else s for s in states]
    seen = set()
    for numbers, value in changes:
        if seen & numbers:
            raise ValueError("同一个阶段不能同时有两种状态。")
        seen.update(numbers)
        for n in numbers:
            states[n-1] = value
    for key, value in zip(FIELDS, (MODES.get(args.mode), args.scope, args.chapter,
                                   args.need, args.next, args.preview)):
        if value is not None:
            info[key] = line(value)
    if args.note:
        after += f"\n- {datetime.now():%Y-%m-%d %H:%M}　{line(args.note)}\n"
    content = before + format_block(info, states) + after
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=root, delete=False) as f:
        tmp = Path(f.name)
        f.write(content)
    try:
        os.replace(tmp, root / INDEX)
    finally:
        tmp.unlink(missing_ok=True)


def main():
    p = argparse.ArgumentParser(description="维护本地纸书项目。只在运行时写入，保留交接记录。")
    commands = p.add_subparsers(dest="command", required=True)
    for cmd in ("init", "status", "update", "find"):
        sub = commands.add_parser(cmd)
        sub.add_argument("directory", type=Path, help="项目目录，find 只查此目录及下一层")
        if cmd in ("init", "update"):
            sub.add_argument("--mode", choices=MODES, default="guided" if cmd == "init" else None)
            sub.add_argument("--scope", default="待定" if cmd == "init" else None)
        if cmd == "init":
            sub.add_argument("--title")
        if cmd == "update":
            sub.add_argument("--stage", type=int, choices=range(1, 11))
            sub.add_argument("--wait", action="store_true", help="等待用户确认当前阶段")
            for name in ("done", "skip", "reopen"):
                sub.add_argument("--" + name, type=stage_set, default=set(), help="如 1,2,3")
            for name in ("chapter", "need", "next", "preview", "note"):
                sub.add_argument("--" + name)
    args = p.parse_args()
    root = args.directory.expanduser()
    try:
        if args.command == "find":
            for d in [root] + sorted(root.iterdir()):
                if not d.is_symlink() and not (d / INDEX).is_symlink() and (d / INDEX).is_file():
                    print(d.resolve())
            return
        if args.command == "init":
            init(root, args)
        elif args.command == "update":
            update(root, args)
        before, info, states, after = read_index(root)
        print(before.strip(), format_block(info, states)[len(BEGIN):-len(END)].strip(),
              after.strip(), sep="\n\n")
        missing = [n for n in DOCS if not (root / (n + ".md")).is_file()]
        if missing:
            print("缺少档案，请核对：", "、".join(missing))
    except (OSError, ValueError) as e:
        p.error(str(e))


if __name__ == "__main__":
    main()
