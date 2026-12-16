# 贡献与维护（agent-skills）

## 目录约定

- 每个技能一个目录：`skills/<name>/SKILL.md`，目录名与 frontmatter `name` 必须一致。
- `name` 使用小写字母、数字和连字符（1–64 字），不能有首尾或连续连字符。
- `description` 必须非空、不超过 1024 字，写清「做什么」和「什么时候用」。
- 可选目录：`references/`（长资料、表、排障）、`scripts/`（可执行辅助资源）、`assets/`（模板、图片等静态资源）。
- 不要在仓库根目录堆技能；不要把所有技能写进同一个 Markdown 文件。

## 格式

使用开放 Agent Skills 格式：YAML frontmatter + Markdown 正文。模板见 `templates/SKILL.md`。

正文写操作知识与判断流程，保持短小；长资料放到 `references/` 并由 `SKILL.md` 指引按需读取。工具参数、Schema、返回字段与错误码以对应 MCP/工具实时提供的说明为准，不要复制完整技术文档。

## 边界

- 技能只写任务知识与操作方法，不写 MCP Server 源码、不写某个 Host 的内部实现或固定绝对路径。
- 可以引用 MCP 服务名与工具名，但不形成源码、安装或生命周期依赖。
- 不把身份、权限、用户隐私、个人偏好和全局行为约束放进来；它们属于 Host 配置、Rules 或用户数据。
- 不提交凭据、Token、Cookie、账号密码或私人机器配置。

## 提交前检查

```bash
node scripts/validate.mjs
node --test tests/validate.test.mjs
```

校验脚本会检查目录名、入口文件、frontmatter 必填字段、名称匹配、长描述与必需子目录结构。不要把未经验证的技能提交进库。
