---
name: office
description: "统一处理 Word / Excel / PowerPoint / PDF 文档：创建、读取、编辑、批注与修订、表格公式重算、幻灯片与模板制作、渲染校验、PDF 文本/表格提取、合并拆分、表单填写、水印、OCR 与格式转换。凡任务涉及 .docx/.dotx/.doc、.xlsx/.xlsm/.csv/.tsv、.pptx/.potx/.ppt、.pdf，或提到 Word、Excel、PPT、幻灯片、演示文稿、报表、表格、合同、文档排版、PDF 表单、扫描件 OCR 时使用。先读本文件路由到 references/<格式>.md，再按需读取对应参考资料并使用 scripts/ 下的脚本。"
license: Apache-2.0 (see references/licenses/Apache-2.0.txt)
---

# Office 文档技能（统一入口）

本技能统一管理 Word、Excel、PowerPoint、PDF 四类文档任务。**先按主交付格式读取对应的格式参考，再动手**；跨格式任务（如"生成报告 Word 并导出 PDF"）同时读取涉及的格式参考。格式参考保留了每种文档的完整做法、坑与验收清单，是各格式的操作依据。

## 按任务路由

| 主任务 / 格式 | 必读参考 | 常用入口 |
|---|---|---|
| Word：`.docx` / `.dotx` 创建、读取、编辑、批注、修订 | `references/docx.md` | `scripts/docx/`（`comment.py`、`merge_runs.py`、`accept_changes.py`） |
| Excel：`.xlsx` / `.xlsm` / `.csv` / `.tsv` 创建、读写、公式、图表 | `references/xlsx.md` | `scripts/xlsx/recalc.py` |
| PowerPoint：`.pptx` / `.potx` 创建、读取、编辑、模板、渲染 | `references/pptx.md` | `scripts/pptx/`（`slide_text.py`、`thumbnail.py`、`add_slide.py`、`clean.py`、`apply_theme.js`） |
| PDF：提取、合并拆分、旋转、表单、生成、水印、OCR | `references/pdf.md` | `scripts/pdf/`；表单细节见 `references/pdf_forms.md`，高级用法见 `references/pdf_reference.md` |

共享脚本（所有格式可用，路径相对本技能目录）：

- `scripts/office/soffice.py`：LibreOffice 无头包装；用于格式转换、重算、渲染。查找规则：`SOFFICE_PATH` 环境变量 → PATH 上的 `soffice`/`soffice.com`/`soffice.exe`。
- `scripts/office/validate.py`：OOXML（docx/pptx/xlsx）XSD 与结构校验，支持 `--original` 模板基线与 `--auto-repair`。

## 共享约定

1. **路径基准**：所有 `scripts/...` 路径都相对本技能目录（`office/`）。调用格式参考里的命令时使用本技能目录下的实际脚本路径。
2. **先读参考**：`references/<格式>.md` 包含该格式的陷阱、必做步骤与依赖说明；不要凭通用经验跳过。PDF 的任务细则以 `references/pdf.md` 为入口。
3. **工作文件**：在临时/工作目录生成中间产物，不要无故覆盖原始输入；交付前确认最终文件可打开、页数/内容正确。
4. **验收**：
   - Word / PowerPoint：改完运行 `python scripts/office/validate.py <文件>`；需要看版面时用 `soffice.py --headless --convert-to pdf` 转 PDF，再用 `pdftoppm` 渲染成图逐页检查。
   - Excel：含公式的文件必须运行 `python scripts/xlsx/recalc.py <文件>` 并确认 `total_errors: 0`，再读回缓存值确认。
   - PDF：生成/编辑后用 `qpdf --check` 或 `pdfinfo` 检查；含扫描页需要 OCR 时用 `pytesseract`/`tesseract`。
5. **依赖**：Node 包（`docx`、`pptxgenjs`，pptx 图标可选 `react-icons`/`react`/`react-dom`/`sharp`）；Python 库（`openpyxl`、`pandas`、`python-docx`、`python-pptx`、`Pillow`、`lxml`、`defusedxml`、`pypdf`、`pdfplumber`、`reportlab`、`markitdown`、`pytesseract`、`pdf2image`）；命令行工具（LibreOffice `soffice`、Poppler、`qpdf`、`tesseract`、`pandoc`、`zip`）。缺失时先确认是否真的需要再安装（遵循当前环境的包管理约定）。
6. **共享检测**：`references/<格式>.md` 里提到的"preinstalled"已改为"直接 import/require，失败时再安装"；若某依赖已存在直接使用即可。

## 来源与许可

本技能的格式指南与脚本合并自 [`anthropics/skills`](https://github.com/anthropics/skills) 的 `docx`、`xlsx`、`pptx`、`pdf` 四个技能（Apache-2.0）。许可证全文见 `references/licenses/Apache-2.0.txt`，来源与本地适配说明见 `references/licenses/NOTICE.md`。共享 `scripts/office/` 已去重，Windows 兼容补丁保留在 `soffice.py` 及其调用方。
