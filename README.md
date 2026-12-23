# agent-skills

独立维护的 Agent Skills 资产库，采用开放的 Agent Skills 目录与 `SKILL.md` 格式。Skill 只保存「任务知识、判断流程与操作方法」，不是工具实现，也不包含任何 MCP Server 代码。

## 定位与边界

- Skill 通过名称与描述被 Host 发现，按任务相关性按需加载；不会默认把全文塞进系统提示词。
- Skill 可以引用 MCP 服务名与工具名，但不依赖 MCP 的源码、安装路径或运行时；MCP 也不依赖 Skill。
- 工具参数、Schema、返回字段与错误码以对应 MCP 服务实时提供的 `tools/list` 与说明为准；Skill 不复制完整技术文档。
- 本库是独立 Git 资产库（GitHub 公开仓库），许可证为 MIT（见 `LICENSE`）；不默认发布到 npm 或其他包注册表。

## 标准结构

```text
agent-skills/
├── README.md
├── CONTRIBUTING.md
├── skills/
│   └── <skill-name>/
│       ├── SKILL.md      # 必需：YAML frontmatter + Markdown 操作知识
│       ├── references/   # 可选：按需读取的补充资料（长文、表、排障）
│       ├── scripts/      # 可选：可执行辅助资源（由 Skill 说明何时用）
│       └── assets/       # 可选：模板、图片等静态资源
├── templates/
│   └── SKILL.md          # 新 Skill 模板
├── scripts/
│   └── validate.mjs      # 目录与 frontmatter 校验
└── tests/
    └── validate.test.mjs
```

`SKILL.md` 的 frontmatter 至少包含：

```yaml
---
name: skill-name
description: 说明何时使用、能帮模型完成什么；一行可读。
---
```

规则：

- `name` 必须等于目录名，使用小写字母、数字与连字符，1–64 字。
- `description` 必须非空且不超过 1024 字，写清触发场景，不要只写泛泛介绍。
- 正文是操作知识与判断流程，保持短小；长资料放 `references/`，由 SKILL.md 指引按需读取。
- 可选字段与扩展信息放在 frontmatter 的 `license`、`compatibility`、`metadata` 等标准字段中；不写本机绝对路径、个人机器配置、账号或密钥。
- 教程、MCP README 全文、工具 Schema 清单不复制进 Skill。

## 当前 Skills

| 目录 | 用途 |
|---|---|
| `skills/browser/` | 受控 Chrome 浏览、登录态页面读取、标签页与下载操作 |
| `skills/agent-toolkit/` | 使用 agent-toolkit（旧称 my-workshop）的多步能力与 Workflow |
| `skills/office/` | 统一处理 Word / Excel / PowerPoint / PDF：创建、读取、编辑、校验、转换、表单与 OCR（入口 `SKILL.md` 路由到 `references/docx.md`、`xlsx.md`、`pptx.md`、`pdf.md`） |
| `skills/blender/` | 在正在运行的 Blender 里建模、材质与 UV、烘焙、绑骨、动画、物理、灯光渲染、导出交接（配 MifBlender MCP，工具名 `mifblender`） |
| `skills/zotero/` | 读写本机 Zotero 文献库：检索、读 PDF、元数据与分类标签、笔记标注、按 DOI 入库、导出参考文献（配 zotero-mcp，CLI 为 `zotero-cli`） |
| `skills/machine-facts/` | 本机事实库的读法：`machine` MCP 的查询顺序、每条事实带复核日期的纪律、不写凭证、事实就地改数值；服务不可用时从 `references/core.md` 起手 |
| `skills/personal-memory/` | 长期记忆库的读写纪律：唯一入口是记忆引擎（`memory_context` / `memory_search` / `memory_get`），禁止直读索引与条目文件，写入只走 `memory_add` / `memory_supersede` |
| `skills/proxy/` | 本机代理管理器的只读排查：端口与角色、只读检查四步、内核启停属高危先问、端口被占不杀进程、节点凭据不读出不外传 |
| `skills/javascript-animation/` | 用 JS 逐帧画完整短片：canvas 纯函数 `draw(frame)`、分镜数据、`withCamera` 镜头、导 MP4 与自检（起始骨架在 `assets/starter.html`） |
| `skills/explainer-video/` | 解说短片流水线：文案 → 分镜 → 场景 → 配音与字幕对齐 → 剪辑 → 打磨，含节拍配比与时长预算 |
| `skills/animation-principles/` | 动效原理：时长档位、缓动曲线选型、stagger、预备与跟随、十二原则、曲线编辑 |

### 关于 zotero 技能

`skills/zotero/` 改写自 [`54yyyu/zotero-mcp`](https://github.com/54yyyu/zotero-mcp) 的
`zotero-cli` 技能（MIT），保留其「先找 key 再动 key」「`--json` 稳定结构」「破坏性操作先确认」
「标注先 dry-run」四条纪律，补入本机事实（本地 API 端口、写授权位置、未装 semantic extra 的口径）。
完整命令参数不复制进正文，放 `references/cli-reference.md`（由上游 CLI 参数表生成）。

### 关于 blender 技能

`skills/blender/` 是自写的一份路由技能，**没有**收录上游 `mifsopo1/MifBlender` 自带的 8 份技能文本。
原因：那些文本随 PyPI 包 `mifblender-mcp` 分发，属于 MifBlender MCP Server License（免费使用，
但只允许原样分享，不允许发布修改版），与本仓库的 MIT 许可不兼容；把它们抄进来等于转授许可。
上游文本由服务端在运行时通过 `mif_help('<方向>')` 现场提供，本技能只负责指路与纪律。

### 关于本机指针型技能（machine-facts / personal-memory / proxy）

这三个技能只在本机有意义，正文写的是「怎么用本机服务」，不是通用知识：

- `skills/machine-facts/`：指向 `C:\tools\machine-facts` 的七节本机事实与 `machine` MCP 的查询顺序；服务不可用时的退路是从 `references/core.md` 起手。
- `skills/personal-memory/`：指向 `C:\my\memory` 的读写纪律；唯一入口是记忆引擎（`memory_context` / `memory_search` / `memory_get`），禁止直读 `index.md` / `entries/`，写入只走 `memory_add` / `memory_supersede`。
- `skills/proxy/`：指向 `C:\tools\proxy` 的只读排查顺序；内核启停属高危动作、端口被占只报错不杀进程、节点凭据不读出不外传。

它们与本文件「不写本机绝对路径、个人机器配置」的通用规则不同：正文含本机绝对路径、端口与服务名，换一台机器、或换一个没挂对应 MCP 的 Host，照搬无效。这是有意的例外——技能的价值就在「这台机器上该走哪条路、什么不许做」，脱掉本机语境只剩空话。三个技能都不含凭据、Token、Cookie、账号或节点配置。

### 第三方技能

`skills/javascript-animation/`、`skills/explainer-video/`、`skills/animation-principles/` 收自 [`iart-ai/motion-skills`](https://github.com/iart-ai/motion-skills)（commit `eaa73411fc299ef205c89ada88f0d74f018378d1`，MIT，许可证原文在各自的 `references/licenses/MIT-iart.txt`）。入库时按本库结构重整，正文语义未改：`templates/starter.html` 移到 `assets/starter.html` 并同步改写 `SKILL.md` 与 `references/techniques.md` 里的引用路径；上游技能根目录的 `LICENSE` 移入 `references/licenses/`；丢弃上游两个 0 字节 `README.md`。上游 `javascript-animation` 正文两处提到仓库里并不存在的 `soundtrack` 技能，属上游文档错误，原样保留未改。

`skills/office/` 的格式指南与脚本合并自 [`anthropics/skills`](https://github.com/anthropics/skills) 的 `docx` / `xlsx` / `pptx` / `pdf` 四个技能（提交 `c82f95bc9d46711013adb11f692bcd915f559ce0`），Apache-2.0 许可；许可证与来源说明在 `skills/office/references/licenses/Apache-2.0.txt` 与 `NOTICE.md`。合并时按统一入口重整：`SKILL.md` 做格式路由，四份格式指南移入 `references/*.md`（PDF 的 FORMS/REFERENCE 改为 `pdf_forms.md`/`pdf_reference.md`），`scripts/office/` 共享包去重，格式脚本分别在 `scripts/docx/`、`scripts/xlsx/`、`scripts/pptx/`、`scripts/pdf/`；脚本路径与相对导入同步调整，Windows 下 `soffice.py` 跳过 AF_UNIX shim、按 `SOFFICE_PATH` / PATH 解析 LibreOffice 可执行文件，`recalc.py` / `accept_changes.py` 同步适配。


## 跨 Agent 使用

- **my-agent**：默认根目录 `../agent-skills`，自动识别本仓库的 `skills/` 子目录（也可用 `MY_AGENT_SKILLS_DIR` 指向本仓库根或 `skills/`）。只读取 frontmatter 索引，命中任务时才 `skill_load` / `skill_read_reference`。
- **Pi**：Pi 发现 `~/.pi/agent/skills/<name>/SKILL.md`。技能一律先进本库，再由 `agent-config` 按 Profile 同步到 Pi 技能目录（`agent-config sync --host pi`），或从本库整目录物理复制到该目录；Host 目录只是副本，不直接编辑、新增或删除，副本与本库不一致时报给用户并按本库重建；Pi 与 my-agent 共用同一份标准格式，不需要依赖任何 Host 的实现。
- **Trae**：全局技能目录 `~/.trae-cn/skills/<name>/SKILL.md`，按需加载 `SKILL.md` 与 `references/`、`scripts/`、`assets/`。当前物化副本为 `browser`、`computer-use`、`office`（`agent-toolkit` 声明 `requires-mcp: agent-toolkit`，Trae 未挂该 MCP，不复制）；必须整目录物理复制，不用 junction/symlink。修改本库后重新复制，例如 Git Bash：`for n in browser computer-use office; do rm -rf ~/.trae-cn/skills/$n; cp -r skills/$n ~/.trae-cn/skills/$n; done`。
- **Qoder**：全局技能目录 `~/.qoder-cn/skills/<name>/SKILL.md`（Qoder 技能扫描明确拒绝符号链接，必须物理复制）。当前物化副本为 `browser`、`computer-use`、`agent-toolkit`、`office`；Qoder 已有 `browser` 与 `agent-toolkit` MCP，技能有对应服务。修改本库后重新复制，例如 Git Bash：`for n in browser computer-use agent-toolkit office; do rm -rf ~/.qoder-cn/skills/$n; cp -r skills/$n ~/.qoder-cn/skills/$n; done`。
- **其他 Host**：只要遵循开放的 Agent Skills 目录格式（`<name>/SKILL.md` + 可选 `references/scripts/assets`），即可直接使用 `skills/` 下的独立技能目录。

## 安装、升级、禁用与删除

- **安装**：把完整 Skill 目录放入本库 `skills/`，本库是唯一源；落到 Host 时由 `agent-config sync` 或整目录物理复制产生副本，不在 Host 侧单独新增技能（my-agent 默认直接读取本库，可用 `MY_AGENT_SKILLS_DIR` 指定）。
- **升级**：整体替换同名目录，保留 frontmatter 中 `name` 与目录一致；Host 每轮现场读取，改完下一轮生效。
- **启用/禁用**：由 Host 管理（my-agent 通过委员 `skills` 选择或全局禁用配置）；禁用某个 Skill 不需要删除文件。
- **删除**：先确认不再需要并从 Host 选择中移除，再归档或删除目录；不静默丢用户数据。

## 验证

本库只含文本资产。修改后运行：

```bash
node scripts/validate.mjs
node --test tests/validate.test.mjs
```

再用 Host 的 Skill 加载器跑一次发现/加载/引用读取测试（my-agent 的 `npm test` 包含对应回归，并会自动识别本仓库的 `skills/` 目录）。
