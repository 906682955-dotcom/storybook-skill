# Storybook · 一本能走进去的纸书

一个给 Codex 的中文创作技能。把一段回忆做成可以翻开、走近、触碰和重看的 3D 立体书。

[下载技能包](./storybook.zip?raw=true) · [下载离线样书《回信》](./preview/reply.html?raw=true) · [阅读技能说明](./skills/storybook/SKILL.md)

![回信的第一页，海角灯塔沿书脊立起](./preview/lighthouse.jpg)

**试着点亮那座灯塔。** 退回书页，向左翻。下一页，信使在山坡下举起手中的信。等她把信举到最高处，小屋里的一盏灯才亮起来。

![信使举起回信后，窗户亮起来](./preview/courier.jpg)

## 先看样书

下载上面的 `reply.html`，用支持 WebGL 2 的桌面浏览器打开。无需安装软件包或联网。点亮点进入近景，点画面中的对象或使用底部按钮完成动作。近景下拉退回，左右拖动换页。键盘方向键翻页，Esc 返回。

## 安装到 Codex

1. 下载并解压 `storybook.zip`。找到直接包含 `SKILL.md` 的 `storybook` 文件夹。
2. 将整个文件夹放在 `~/.agents/skills/` 下。只对一个项目启用时，改放到该项目的 `.agents/skills/` 下。二选一即可。
3. 在新对话中输入 `$storybook`。如果未出现，重启 Codex。也可以请 `$skill-installer` 从本仓库的 `skills/storybook` 目录安装。参见 [Codex 技能说明](https://developers.openai.com/codex/skills/)。

## 试一个自己的故事

> 用 $storybook 做一页送给外婆的立体书。小时候下雨，她总在巷口给我留一盏灯，今年轮到我等她回家。先写无旁白分镜，设计一个读者能亲手完成的动作，给我看逐拍节奏表。

确认分镜后，再让它开始搭景。

> 先做一页能在浏览器里翻开的样书。把纸屋、窗框和灯绳分层搭起来，人物先做定妆和关键姿势。试过进入、退回和重播后，把画面与声音的问题一起修好。

## 自己搭一页

在仓库根目录运行以下命令。需要 Python 3.9 或更高版本。示例生成只用标准库，目标路径需尚未存在。

```sh
python3 skills/storybook/scripts/start.py my-book
python3 skills/storybook/scripts/cues.py skills/storybook/assets/porch.json --html storyboard.html
```

浏览器打开 `my-book/index.html` 和 `storyboard.html`。前者是可编辑的双页样书，后者是逐拍复查工具。修改 `my-book/world.js` 后运行 `python3 my-book/pack.py` 重建样书。

| 创作阶段 | 可以借用的做法 |
| --- | --- |
| [分镜与导演](./skills/storybook/references/directing.md) | 从一个生活细节写到首尾呼应，挑选合适的转场 |
| [角色与动作卡](./skills/storybook/references/cast.md) | 保留人物辨识度，画清递出、接住和松手 |
| [纸艺搭建](./skills/storybook/references/stage.md) | 折页、镜头、纸层、光影、画面热点与按页预取 |
| [声音](./skills/storybook/references/sound.md) | 保留环境声，安排配乐第一次响起的时机 |
| [验收](./skills/storybook/references/review.md) | 检查动作接点、移动端显示和声画同步，修完再走一遍 |

## 依赖与素材

样书内置 papercraft 0.7.0 的纸艺运行库和 Three.js r187，署名及许可见 [LICENSES.txt](./skills/storybook/assets/stage/LICENSES.txt)。信使是用 ImageGen 创作的示例角色。制作新插画需要可用的图像生成工具或自备素材。自动化浏览器测试另需 Node.js、Playwright 和对应浏览器。

分享自己制作的书前，请检查插画、照片、音乐和文字的公开范围。离线 HTML 可能包含完整素材。
