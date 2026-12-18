# 从定妆到能接戏的纸卡

## 先留下一张人人都能认出的脸

给每张参考图一个用途。近照认人，站姿定身高差，插画定笔触，服装照只取衣服。把已经通过的定妆图作为后续身份参考，换场时别只喂上一代衍生图。每人留两三个缩小后仍能认出的特点，分清固定特征和会换的衣物。按实际播放尺寸看，遮住衣服还能分辨两个人吗？真人相似度由当事人判断。

**可给 ImageGen 的定妆提示词。** 把示例角色换成当前故事的人物，随请求附上相应参考。没有真人参考时可以先做明确标为虚构的角色稿。

> 画两个独立的全身纸偶，站直、正面平视、手臂放松，鞋底对齐，彼此之间留一只手掌宽的透明空隙。两位成年人，约两头半身，轻快的手绘纸剧场比例。左侧店主蓬松短卷发，圆脸，淡青围裙，深绿布鞋。右侧客人黑发低马尾，细长脸，赭色短外套，浅色球鞋。保留参考中的身高差、神态和不对称细节。哑光象牙色卡纸，深棕色细铅笔线，少量排线，边缘露出极细的纸芯。头顶、指尖和鞋底完整。只要真实透明背景的 PNG，无地面、投影、文字、装饰边框或背景色。

## 一段表演拆成几张画

先写动作的开始、接触、回应和结束。用通过的起止姿势夹住变化最大的地方，再补俯身、换手、重心转移等中间姿势。演员各自走位时分卡。两人的手、共同举起的物件或拥抱很难逐帧对齐时，把接触画成一张双人卡。若物件要跟手拖动，保留独立道具和空手版，控制它在演员前后哪一层。任何时刻只保留一份实物。

**可给 ImageGen 的四格提示词。** 下面示范用四张卡表现同一动作。若读者可以直接拖面包，改为拖动触发换姿，或将大半块单独出图并删掉人物手里的同一块。

> 以附图一为人物与画风基准，附图二只规定这套工装。输出一张正方形透明 PNG，恰好两行两列，中间横竖贯通的透明留白，各格四边也留白。每格是同一对完整的全身纸偶。店主始终在画面左侧朝右，客人始终在右侧朝左。沿用原图发型、脸型、年龄感、头部大小、衣服和纸边。视角与拍摄距离固定，四格在各自格内共用鞋底基线。所有道具完整，不画店铺、台面、地面、投影、格线、文字或多余符号。
>
> 左上。店主左手托盘，盘中两半面包，一大一小。客人视线落在托盘上。
>
> 右上。店主右手用白纸托起较大的一半，朝画面中央递出。小半块仍在左手的盘中。客人双手尚未抬起。
>
> 左下。重复上一格，客人双手刚好托住白纸下缘，店主指尖还捏着纸角。接触处只出现一个纸包。
>
> 右下。客人双手把纸包收向胸前，抬眼笑。店主右手松开，只剩左手托盘与小半块面包。两个人的鞋底、头顶和托盘位置保持稳定。

在工具参数中开启透明背景，附上实际参考图。另起一套服装时，先用一张通过的角色图试穿。后面的图同时引用定妆和试穿结果。若仅一格穿帮，携带相邻两格修这一格，指明哪处保留透空、哪只手接哪件东西。通过的图单独保存，替换前比较新旧轮廓。

## 从图集变成可控动作

1. 查看透明通道，在深底和浅底分别检查纸边。棋盘格被画进图、纸屑跨格、头发切到边或格子不齐时先处理。透明沟偏移就沿空行与空列切，别盲切四等份。检查每格的人数、手指和道具数量。
2. 每格记原图尺寸、裁切偏移、支点和参照头宽。接触时再记指尖或道具接点。原图支点减去裁切左上角，得到局部支点。统一单位后，把局部支点变换到同一世界位置。若图像纵轴向下而舞台向上，先翻转纵轴。低头、坐下、跪姿保留身高自然降低的变化，别把每张裁紧后都拉到等高。
3. 把地面移动、绕支点旋转、可见姿势分开控制。沿路连续移动，步态可用左步 → 并步 → 右步 → 并步，按走过的距离换卡。停下先减速、再收脚。转身准备正面、两个侧面和背面，按相机相对角选卡，避开纸片侧向只剩一条线的瞬间。饰物、文字、惯用手或站位有方向时，不要直接镜像。
4. 用片段局部时间选择最近已到达的姿势。以上例，1.2 秒看盘、2.6 秒递出、读者接住后换成共同托举、约 0.35 秒后松手。拖回取消只回到递出，重播和跳转从同一动作表还原。抓两张卡的切换前一帧、当帧和后一帧，逐帧检查脸、脚底、手和纸包。轮廓突然跳变先修支点或补中间姿势，不用长叠化或拖影掩盖。

## 动作两端都对，连起来仍别扭时

锁住镜头，只切纸卡测一次，再只开走位和镜头，最后接回光影和音效。若手中亮点落在空中，按每张卡的局部接点重绑效果。若敲击很软，试两张举起与落下的卡，落下停约 0.14 秒，让声音和道具回弹共用这个落点。若躺下时身形变长，补坐、倚、躺的视角卡，让整片绕底边放平，镜头同步升到俯视。若仍认不出人物，回到定妆环节，暂停批量换装。

## 样例中信使的真实提示词

内置 ImageGen 生成，[透明图集](../assets/stage/media/courier.png) 是单张横向动作表，三格不等宽。下面保留实际用词。先读角色特征，再按自己的故事改写动作与道具。

> A single horizontal wide transparent PNG animation exposure sheet, landscape roughly 2:1 or wider. Exactly THREE separate full-body die-cut storybook paper puppet cels side by side, equally spaced with wide truly transparent gaps at 1/3 and 2/3 across the canvas. A single original, adorable small adult postwoman of a seaside village drawn in three consecutive poses, facing three quarters toward screen RIGHT. In all 3 cells she is the identical little stylized paper doll, about 2.5 heads tall, round warm face with simple dark oval eyes, pink cheek spots, tousled short dark chestnut bob and bangs, a deep blue postal cap with tiny golden wing pin, mustard-yellow duffle coat with wooden toggles, bright tomato red muffler, navy trousers, chocolate brown lace-up ankle boots and tiny brown leather cross-body mail satchel at her viewer-left hip. She holds one clearly visible cream envelope with a red heart wax seal. Pose 1 on left: she holds the letter low in front of her with both hands, looking down at the seal, expectant. Pose 2 center: she lifts it up to chest level slightly to her right, smiling up toward the right. Pose 3 right: with a joyous open smile she raises that same letter high in one hand to the upper right, the other rests on her satchel. Keep the exact same height, same feet placement and same camera in all three cels. Printed colored pencil and gouache on textured uncoated card stock, beautiful warm mid-century illustrated picture book, subtle grain, precise dark umber hand-drawn outlines, slender continuous warm ivory die-cut paper rim following each silhouette, matte colors. NO scenery, no floor, no shadow, no labels or writing, no panels, no borders around sheet, no watermarks, no motion lines, no stray decorations. Keep cap, hands, letter and boots entirely inside each third with clear empty margins. All shoes on the same baseline. Genuine alpha transparency.
