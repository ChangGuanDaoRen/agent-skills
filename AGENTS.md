# AGENTS.md — agent-skills

维护 Agent Skills 文本资产，不改写成某个 Host 的实现文档。

## 硬约束

- 每个 Skill 一个目录，目录名 = `SKILL.md` frontmatter 的 `name`；格式遵循开放 Agent Skills 标准（`name`、`description`、正文、可选 `references/`、`scripts/`、`assets/`）。
- Skill 是任务知识，不是 MCP 实现；不得包含 MCP Server 源码、安装依赖或 Host 专属工具前缀。
- 不写本机绝对路径、个人目录、账号、Cookie、Token 或任何凭据；示例用通用名称与占位地址。
- 不复制完整 MCP README / 工具 Schema；只保留「何时用、如何判断、步骤、错误处理、安全边界、完成标准」。
- 长内容拆到 `references/`，由 `SKILL.md` 指向；不要把所有资料塞进主文件。
- 新增或迁移 Skill 必须检查其确实解决真实任务；不为凑目录制造空 Skill。
- 许可证为 MIT（见 `LICENSE`）；仓库为 GitHub 公开仓库，不发布到包注册表。

## 布局

| 路径 | 职责 |
|---|---|
| `<name>/SKILL.md` | 元数据与主操作知识 |
| `<name>/references/` | 按需读取的补充资料 |
| `<name>/scripts/`、`assets/` | 可选静态资源 |
| `README.md` | 标准、边界、安装/升级/禁用/删除说明 |
