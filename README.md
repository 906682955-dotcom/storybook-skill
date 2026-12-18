# Storybook · 一本能走进去的纸书

用中文和 Codex 聊一段回忆，把它做成一本能在浏览器里翻开、走近、触碰和重看的 3D 立体书。

**[新手教程 · 从一句话到第一本书](./GETTING_STARTED.md)**　｜　[下载技能包](./storybook.zip?raw=true)　｜　[安装到 Codex](#安装到-codex)　｜　[下载离线样书《回信》](./preview/reply.html?raw=true)

第一次创作，先说一句就够了。剧本和照片都可以稍后再准备。

```text
用 $storybook 带我做一本送给外婆的立体书。我只记得下雨那天，她给我留了一盏灯。
```

默认进入**引导创作模式**，每次只问 1–3 个问题。已有剧本就说「切到自主创作模式，按我的剧本做」。想先试手感就说「切到快速生成模式，先做一页」，缺的部分会用标明用途的原创占位内容代替。三种模式随时能换。

## 先翻翻《回信》

下载 [reply.html](./preview/reply.html?raw=true)，用支持 WebGL 2 的桌面浏览器打开。看样书无需安装 Codex，也能断网阅读。

![回信的第一页，海角灯塔沿书脊立起](./preview/lighthouse.jpg)

点「翻开书页」，再点发光的星标，试着点亮灯塔。回到书页，向左拖动，走近小屋。等信使把回信举到最高处，窗里的一盏灯才亮起来。

![信使举起回信后，窗户亮起来](./preview/courier.jpg)

也可以用底部按钮完成动作。近景下拉或按 Esc 返回，左右拖动或按左右方向键翻页。

## 安装到 Codex

复制这句到 Codex 对话里，让它帮你安装。

```text
请用 $skill-installer 从 https://github.com/906682955-dotcom/storybook-skill 的 skills/storybook 目录安装 storybook。若已有旧版，请先告诉我安装位置。
```

也可以[下载技能包](./storybook.zip?raw=true)，解压后把直接包含 `SKILL.md` 的整个 `storybook` 文件夹放进 `~/.agents/skills/`。只在一个项目启用时，放进该项目的 `.agents/skills/`。选一种方式即可。

安装后重启 Codex，在放作品的文件夹里开新对话，输入 `$storybook`，接着说你想为谁做一本书。[新手教程](./GETTING_STARTED.md)会带你讲故事、选人物、试读第一章、修改和交付。

**从旧版升级**时，先把旧技能备份到技能目录之外，再用新版替换原安装位置的 `storybook` 文件夹。作品单独保留，别覆盖，也别重复安装。详见 [Codex 技能说明](https://developers.openai.com/codex/skills/)。

## 技术索引

只想做书，可以一直用中文对话。想自己动手，可从[技能说明](./skills/storybook/SKILL.md)和[创作引导手册](./skills/storybook/references/guide.md)开始。

<details>
<summary>用 Python 新建创作档案、查看进度或运行示例</summary>

在仓库根目录运行。需要 Python 3.9 或更高版本，只用标准库。新建时请选尚未使用的输出路径。

```sh
python3 skills/storybook/scripts/project.py init my-story --mode guided
python3 skills/storybook/scripts/project.py status my-story
```

下面两个示例可以独立运行。

```sh
python3 skills/storybook/scripts/start.py my-book
python3 skills/storybook/scripts/cues.py skills/storybook/assets/porch.json --html storyboard.html
```

浏览器打开 `my-book/index.html` 可翻阅《回信》。修改 `my-book/world.js` 后运行 `python3 my-book/pack.py` 重建样书。`storyboard.html` 可以逐拍查看《外婆，灯给你留着》的分镜，分镜不会自动变成 3D 动画。

</details>

| 创作阶段 | 可以借用的做法 |
| --- | --- |
| [导演](./skills/storybook/references/directing.md)与[分镜工具](./skills/storybook/references/cues.md) | 从一个生活细节写到首尾呼应，逐拍检查动作与转场 |
| [角色与动作卡](./skills/storybook/references/cast.md) | 保留人物辨识度，画清递出、接住和松手 |
| [纸艺搭建](./skills/storybook/references/stage.md) | 折页、镜头、纸层、光影、画面热点与按页预取 |
| [声音](./skills/storybook/references/sound.md) | 保留环境声，安排配乐第一次响起的时机 |
| [验收](./skills/storybook/references/review.md)与[交付](./skills/storybook/references/shipping.md) | 检查动作接点、移动端显示和声画同步，修完再走一遍 |

## 依赖与素材

样书内置 papercraft 0.7.0 的纸艺运行库和 Three.js r187，署名及许可见 [LICENSES.txt](./skills/storybook/assets/stage/LICENSES.txt)。信使是用 ImageGen 创作的示例角色。制作新插画需要可用的图像生成工具或自备素材。自动化浏览器测试另需 Node.js、Playwright 和对应浏览器。

默认只在项目里交付作品，经你明确授权才发布。离线 HTML 可能包含完整素材，转发前请检查插画、照片、音乐和文字的使用范围。
