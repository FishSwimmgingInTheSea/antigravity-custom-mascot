# Antigravity Custom Mascot

> 独立于任何第三方主题插件之外的 **Google Antigravity IDE 专属桌宠引擎**（零 npm 依赖，纯 Node.js >= 20 + Canvas 2D）。
>
> Standalone animated pixel/anime desktop pet engine for Google Antigravity IDE — zero external dependencies, unlimited custom pets, seamless 60fps physics, solo ultimates, and full-stage cross-pet combos.

---

## 核心特性 / Features

- **完全独立、轻量无侵入**：不依赖 Obsidian Prism 或任何主题插件，不改字体/侧边栏/主题配色，仅在聊天输入框顶部挂载透明桌宠舞台，支持随时一键启停。
- **无限自定义角色**：目录放 `pets/<id>/sprite.png` + `pet.json`，通过 `config.local.json`（自动忽略 git 冲突）配置启用列表，保存即毫秒级热重载。
- **开箱即用**：内置两只 100% 原创 MIT 开源像素示例宠：**Nova（星焰小狐）** 与 **Volt（雷影小猫）**，克隆启动立即可看完整动画与双人联动。
- **60fps 柔性无撕裂动画与拖拽物理**：
  - 连续多段柔体曲线形变（走路/拖拽衣摆与腿部不断裂）+ 忍者前倾跑姿 + 奔跑轻烟微尘 + 贴地接触投影。
  - 领口枢轴单摆拖拽 + 落地挤压回弹。
- **丰富技能与全舞台双人联动**：
  - **左键单击**：单人招牌技能 + 弹跳。
  - **左键双击**：6 秒 60fps 个人终极觉醒大招（内置 `kurama`、`susanoo`、`flame`、`lightning`、`sakura`、`starlight`、`minimal` 多种特效预设）。
  - **右键点击 / 左键三连击**：立刻轮播 **4 套全舞台双人联动动画**：
    1. `clash` — 双人对波大碰撞（能量球角力 + 闪电冲击波 + 后空翻收招）
    2. `resonance` — 双人合体觉醒共鸣（金紫双螺旋查克拉连线 + 头顶旋转光环）
    3. `combo_beam` — 合体连携大招发射（蓄力融合 + 跨舞台能量束 + 终点星爆）
    4. `fistbump` — 宿敌碰拳（走近轻跳碰拳 + 金紫冲击波星火）
  - **拖到彼此身边松手**：落地后自动触发对波或碰拳。
  - **AI 回复状态联动**：自动检测 Antigravity 正在流式生成时双宠同步觉醒并连起查克拉光弧。

---

## 快速开始 / Quick Start

### 1. 克隆仓库
```bash
git clone https://github.com/FishSwimmgingInTheSea/antigravity-custom-mascot.git
cd antigravity-custom-mascot
```

### 2. 为 Antigravity 开启调试端口（首次需要）
- **Windows**：一键为桌面/开始菜单的 Antigravity 快捷方式添加 `--remote-debugging-port=0`：
  ```bash
  node src/cli.mjs patch-shortcut
  ```
  完成后重启一次 Antigravity。
- **macOS / Linux**：启动 Antigravity 时附带 `--remote-debugging-port=0`。

### 3. 启动桌宠守护进程
```bash
node src/cli.mjs start
```
看到输入框上方出现 **Nova & Volt** 就成功了！右键点击任意一只即可体验全舞台联动动画。

---

## 常用命令 / CLI Reference

```bash
node src/cli.mjs start                 # 后台启动守护进程（自动监听所有窗口并热更新）
node src/cli.mjs status                # 查看守护进程、CDP 端口、已挂载窗口与角色
node src/cli.mjs combo [type]          # 立即手动触发联动 (clash | resonance | combo_beam | fistbump)
node src/cli.mjs list-pets             # 查看已安装与当前启用的角色
node src/cli.mjs stop                  # 停止守护进程并彻底清理页面上的桌宠舞台

# Windows 开机静默自启（可选）
node src/cli.mjs install-autostart     # 添加开机静默启动项
node src/cli.mjs uninstall-autostart   # 移除开机自启
```

---

## 添加你自己的角色 / Add Custom Characters

### 方式一：Windows 一键抠图添加（支持绿幕 `#00FF00` / 品红幕 `#FF00FF` / 纯色底）
```bash
node src/cli.mjs add-pet `
  --id myhero `
  --name "我的角色" `
  --img "C:\path\to\character.jpg" `
  --mode green `
  --fx flame
```
该命令会自动调用内置的零依赖 Windows 脚本 [scripts/extract-sprite.ps1](./scripts/extract-sprite.ps1) 去底、去角落 AI 水印、生成透明图并自动写入 `pets/myhero/pet.json` 与 `config.local.json`，随后热重载生效。

### 方式二：手动添加透明 PNG
1. 新建目录 `pets/<id>/`，放入透明背景图片 `sprite.png`（建议高度 192px 左右）和配置文件 `pet.json`：
   ```json
   {
     "id": "myhero",
     "name": "我的角色",
     "sprite": "sprite.png",
     "height": 72,
     "faces": "left",
     "headEnd": 0.40,
     "legsStart": 0.74,
     "eyeL": [0.32, 0.30],
     "eyeR": [0.56, 0.30],
     "hand": [0.75, 0.65],
     "fxPreset": "lightning"
   }
   ```
   支持的 `fxPreset`：`kurama` | `susanoo` | `lightning` | `flame` | `sakura` | `starlight` | `minimal`。
2. 在项目根目录新建或编辑 `config.local.json`（该文件已被 `.gitignore` 忽略，拉取更新不会覆盖你的个人配置）：
   ```json
   {
     "activePets": ["myhero", "volt"]
   }
   ```

---

## 相关项目 / Related
- 如果你正在使用 **Obsidian Prism** 主题插件，并希望通过 Antigravity Skill 替换其内置桌宠，可查看姊妹仓库：[FishSwimmgingInTheSea/obsidian-prism-custom-mascot](https://github.com/FishSwimmgingInTheSea/obsidian-prism-custom-mascot)。
- 如果你同时安装了 Obsidian Prism 与本独立引擎，建议在 `~/.gemini/config/plugins/obsidian-prism/config.json` 中把 `"mascot"` 设为 `"off"`，避免两套桌宠重叠显示。

## 版权与许可 / License
本项目代码及内置示例像素图（Nova / Volt）采用 [MIT License](./LICENSE) 开源。请勿向公开仓库提交受版权保护的第三方动漫/游戏角色素材图片。
