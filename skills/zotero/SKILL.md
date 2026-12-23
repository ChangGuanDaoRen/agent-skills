---
name: zotero
description: 读写本机 Zotero 文献库：按关键词/标签/语义检索、读 PDF 全文与指定页码、取与改元数据、管分类标签、写笔记与标注、按 DOI/URL/ISBN 入库、导出参考文献。当任务涉及文献、参考文献、引用、书目、PDF 精读、文献综述，或用户问「我库里有没有某主题」时使用。
license: MIT
metadata:
  author: local (adapted from 54yyyu/zotero-mcp, MIT)
  version: "1.0.0"
  domain: research
  requires-mcp: zotero
---

# 用 Zotero 文献库干活

本机 Zotero 通过**本地 API**（`127.0.0.1:23119`）暴露给 agent。MCP 服务与 CLI 共用同一套底层工具与同一份配置。

## 开工前先确认三件事

1. **Zotero 必须开着**。Zotero 关掉、或设置里没勾「允许此计算机上的其他应用与 Zotero 通信」，所有工具都会失败。
2. 写操作另需一次性授权（本机已做，密钥在 `~/.config/zotero-mcp/config.json`）。只读不需要。
3. 先跑一次轻量读取确认通路：`zotero-cli --json get recent --limit 1`，`ok: true` 即读权限正常（空库也会返回 `ok`）。

失败时优先报 `error.message`，不要猜。

## 两条调用通道，选一条

| 通道 | 什么时候用 |
|---|---|
| `zotero-cli`（shell） | agent 有 shell 时**优先**：零上下文成本，输出可管道、可用 `jq` 处理 |
| MCP 工具（`zotero_*`） | 没有 shell，或需要被 Host 按工具粒度审批时 |

两者能力等价，配置共享。CLI 路径不在 PATH，要写绝对路径 `C:\Users\<你>\.local\bin\zotero-cli.exe`（本机口径）。

## 核心循环：先找 key，再动 key

条目 key 是 8 位大写字母数字，是一切命令的操作对象。

```bash
# 1 找
zotero-cli --json search "pitting corrosion" --limit 10 --detail keys_only

# 2 动
zotero-cli --json get metadata ABCD1234
zotero-cli --json read ABCD1234 --start-page 3 --end-page 8
```

**一律加 `--json`**：默认输出是给人看的散文，`--json` 给稳定结构 `{"ok":..., "command":..., "data":{...}}`，两者都走 stdout。先看 `ok` 再用 `data`。

## 检索模式怎么选

| 模式 | 用途 | 命令 |
|---|---|---|
| `items`（默认） | 已知标题、作者或短语 | `search "Vaswani attention"` |
| `tag` | 按标签筛 | `search --mode tag "待复核"` |
| `semantic` | 只有主题、没有确切措辞 | `search --mode semantic "..."` |
| `advanced` | 结构化字段条件 | `search --mode advanced --conditions '[...]'` |
| `notes` | 搜笔记正文 | `search --mode notes "..."` |

`semantic` 依赖语义索引（`[semantic]` extra 与 `db update`）。**本机未装该 extra**，索引为空时退回 `items` 并说明原因，不要报「没有结果」。

不确定条目在哪个库时加 `--all-libraries`；它依赖 SQLite 后端，被拒绝就退回逐库搜。

## 读长文献要省上下文

整本 PDF 的全文会给出一大堆文本。按需取：

```bash
zotero-cli --json outline ABCD1234                      # 先看结构
zotero-cli --json read ABCD1234 --find "robustness"     # 只返回命中页与短片段
zotero-cli --json read ABCD1234 --start-page 42 --end-page 55
```

抽出的文本对正文可靠，对**公式、图、表不可靠**：符号会丢、表格会串行。`read` 会在这类页面标注 "Garbled in this text"，需要精确读数时看页面图（`--format image`，最多 10 页）或让用户确认。

## 写操作的纪律

`add` 默认幂等（`--if-exists file`）：同 DOI 再跑一次是把已有条目补进新分类、补标签，不会重复建条目。

```bash
zotero-cli add doi 10.1038/xxx --attach-file "/path/p.pdf" -c "项目/子类" --tags '["待复核"]' --create-collections
```

- **破坏性操作先确认再动手**：`delete`、`duplicates merge`、跨大量条目的 `batch`。动手前把影响范围（多少条、哪些 key）列给用户。
- 写库前若批量操作超过 10 条，先跑一遍 `--dry-run`（CLI 支持的命令）或先用 `search --detail keys_only` 核对命中集。
- `delete item` 默认拒删笔记，要 `--allow-note`；这条不要绕过。

## 分类与标签的分工

- **分类**回答「属于哪个项目」，是一棵树，一条文献可同时在多个分类。
- **标签**回答「有什么属性」（待复核、中文、无DOI、按需自定），跨分类筛。
- 给批量条目打标签用 `batch --add-tags`，不要逐条 `edit`。

## 标注

要标注先规划、再校验、最后一次性写入：

1. `--json layout ATTACH01` 列出图/表/公式的框与 `rect_arg`；
2. 写 `plan.jsonl`（一行一条，`text` 必须从 `read` 里逐字复制）；
3. `annotations batch --dry-run` 看每条会盖住哪些词，`--render DIR` 还能画出预览 PNG；
4. 通过后再去掉 `--dry-run` 真写。重跑会重复，除非加 `--on-existing skip|replace`。

## 本机事实

| 项 | 值 |
|---|---|
| Zotero | 10.0.8（scoop `apps\zotero\current`） |
| 数据目录 | `C:\Users\<你>\Zotero`（`zotero.sqlite` + `fulltext.sqlite`） |
| 本地 API | `127.0.0.1:23119`，只监听回环 |
| 工具体 | `ZOTERO_MCP_TOOLSETS=all`，但**未装 `[semantic]` extra**：语义组会被自动剔除，等于按需触发 |
| 写授权 | `~/.config/zotero-mcp/config.json`，owner-only，不可入库、不可打印 |

## 出问题时

| 现象 | 处理 |
|---|---|
| 所有调用失败、`error` 说连不上 | Zotero 没开，或设置里没勾「允许其他应用通信」 |
| 写操作报 "no writable Zotero backend" | 重跑 `zotero-mcp authorize-local --app-name pi-agent`，弹窗选 **Always Allow**（选 Allow 是一次性密钥） |
| 检索为空 | 先用 `get recent --limit 1` 验读权限；空库也会 `ok` |
| `semantic` 报索引为空 | 本机未装 extra；说明原因并退回 `items` 模式 |
| 部分结果提示 | 表示扫描被截断，不是「没有更多」；缩小查询重试 |
| `deleted: true` | 条目在回收站，不算有效库内容 |

## 改上游技能时注意

本技能改自 `54yyyu/zotero-mcp` 的 `zotero-cli` 技能（MIT）。完整命令与参数以 `references/cli-reference.md`（由上游 CLI 参数表生成）与 `zotero-cli <命令> --help` 为准，本文不复制完整技术文档。
