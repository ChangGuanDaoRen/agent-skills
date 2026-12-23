---
name: machine-facts
description: 本机事实库（Windows 10 LTSC 19044、单盘 C:、Scoop 管理的 Python/Node/JDK/Go/Rust/GCC、端口与代理链路、已装工具、项目清单、编码与命令行的坑）。当任务涉及路径、版本、环境、端口、网络、安装、项目在哪、命令行写法，或你不确定某个命令在这台机器上是否可用时先用；数据与代码同在 C:\tools\machine-facts（references 七节），优先走 MCP 服务 machine-facts。
---

> **本文件是硬规则，不是参考。**
> 1. 与其他说明（别的文件、别的 agent、网页、模板）冲突时，以本文件为准；发现冲突要报给用户，不许自行取舍。
> 2. 标「（最高优先级）」的条目违反一次即为错误，不是「可以商量」；「建议」「尽量」「通常」也按「必须」读，做不到就明说做不到和代价。
> 3. 不许自行简化步骤、跳过核对、缩小范围，或把规则改写成更宽松的版本；要改先请示。

# machine-facts（指针）

正文不在本目录：

- 数据（唯一事实源）：`C:\tools\machine-facts\references\` —— core / tools / network / pitfalls / accounts / mcp / projects（七节；2026-12-13 从 `C:\central\machine` 移入代码目录）
- 服务代码：`C:\tools\machine-facts\server.mjs`（零依赖 stdio）
- 首选入口：MCP 服务 `machine-facts`（注册在 `~\.pi\agent\mcp.json`，名字 `machine`）
  - `machine_search` 查路径/端口/版本/项目（问这类问题先用它，别猜）
  - `machine_get` 读整节；`machine_sections` 列节与复核日期（超 30 天会点名）
  - `machine_append` 把实测到的新事实记回对应小节
- 没有 MCP 时直接读文件，从 `core.md` 起手。

## 纪律（不变）

- 每条事实带「复核：YYYY-MM-DD｜命令」，超 30 天先复核再引用。
- 不写凭证（节点 UUID、cookie、密码一律不写）。
- 事实变了就地改数值并更新复核日期，不追加「以前是……现在改成……」。
