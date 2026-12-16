#!/usr/bin/env node
// 校验 agent-skills 标准目录：skills/<name>/SKILL.md、frontmatter 必填字段、目录名匹配、description 长度。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(HERE, '..');
const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ALLOWED_ENTRIES = new Set(['SKILL.md', 'references', 'scripts', 'assets']);

function unquote(value) {
  const text = String(value ?? '').trim();
  if (text === '') return '';
  if (text.startsWith('"') && text.endsWith('"')) {
    try { return JSON.parse(text); } catch { return text.slice(1, -1); }
  }
  if (text.startsWith("'") && text.endsWith("'")) return text.slice(1, -1);
  return text;
}

export function parseFrontmatter(raw) {
  const text = String(raw ?? '').replace(/^\uFEFF/, '');
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!match) return { ok: false, code: 'SKILL_NO_FRONTMATTER', message: '缺少 YAML frontmatter' };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    if (/^\s/.test(line)) continue; // 一层嵌套 metadata 由 Host 解析，校验只需顶层字段
    const pair = line.match(/^([A-Za-z0-9_.-]+)\s*:\s*(.*)$/);
    if (!pair) return { ok: false, code: 'SKILL_BAD_FRONTMATTER', message: `frontmatter 行格式错误：${line.slice(0, 80)}` };
    data[pair[1]] = unquote(pair[2]);
  }
  return { ok: true, data, body: match[2].trim() };
}

export function validateSkillsRoot(root = DEFAULT_ROOT) {
  const base = path.resolve(root);
  const skillsDir = path.join(base, 'skills');
  const errors = [];
  const warnings = [];
  const skills = [];
  if (!fs.existsSync(skillsDir) || !fs.statSync(skillsDir).isDirectory()) {
    return { ok: false, root: base, skillsDir, skills, errors: [{ code: 'SKILLS_DIR_MISSING', message: '缺少 skills/ 目录' }], warnings };
  }
  const entries = fs.readdirSync(skillsDir, { withFileTypes: true }).filter((item) => !item.name.startsWith('.')).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const dir = path.join(skillsDir, entry.name);
    if (!entry.isDirectory()) {
      warnings.push({ code: 'SKILL_ENTRY_NOT_DIR', name: entry.name, message: 'skills/ 根下只应有技能目录，文件会被忽略' });
      continue;
    }
    const file = path.join(dir, 'SKILL.md');
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      errors.push({ code: 'SKILL_MISSING_ENTRY', name: entry.name, message: '缺少 SKILL.md' });
      continue;
    }
    const parsed = parseFrontmatter(fs.readFileSync(file, 'utf8'));
    if (!parsed.ok) {
      errors.push({ code: parsed.code, name: entry.name, message: parsed.message });
      continue;
    }
    const name = String(parsed.data.name ?? '').trim();
    const description = String(parsed.data.description ?? '').trim();
    if (!NAME_RE.test(name) || name.length > 64) {
      errors.push({ code: 'SKILL_BAD_NAME', name: entry.name, message: 'name 必须是小写字母/数字/连字符，1–64 字' });
    } else if (name !== entry.name) {
      errors.push({ code: 'SKILL_NAME_MISMATCH', name: entry.name, message: `SKILL.md name（${name}）必须等于目录名` });
    }
    if (description === '' || description.length > 1024) {
      errors.push({ code: 'SKILL_BAD_DESCRIPTION', name: entry.name, message: 'description 必须非空且不超过 1024 字' });
    }
    if (parsed.body.trim() === '') {
      errors.push({ code: 'SKILL_EMPTY_BODY', name: entry.name, message: 'SKILL.md 正文不能为空' });
    }
    for (const child of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!ALLOWED_ENTRIES.has(child.name)) warnings.push({ code: 'SKILL_EXTRA_ENTRY', name: entry.name, file: child.name, message: '标准目录外文件（保留但不参与加载）' });
      if ((child.name === 'references' || child.name === 'scripts' || child.name === 'assets') && !child.isDirectory()) {
        errors.push({ code: 'SKILL_BAD_SUBDIR', name: entry.name, file: child.name, message: `${child.name} 必须是目录` });
      }
    }
    skills.push({ name: entry.name, description, path: `${entry.name}/SKILL.md` });
  }
  return { ok: errors.length === 0, root: base, skillsDir, skills, errors, warnings };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const rootArg = args.find((item) => !item.startsWith('--'));
  const result = validateSkillsRoot(rootArg ? path.resolve(rootArg) : DEFAULT_ROOT);
  if (json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else {
    for (const skill of result.skills) process.stdout.write(`OK ${skill.name}: ${skill.description.slice(0, 100)}\n`);
    for (const warning of result.warnings) process.stdout.write(`WARN ${warning.code} ${warning.name}${warning.file ? `/${warning.file}` : ''}: ${warning.message}\n`);
    for (const error of result.errors) process.stderr.write(`FAIL ${error.code} ${error.name ?? ''}: ${error.message}\n`);
    process.stdout.write(`${result.ok ? 'PASS' : 'FAIL'}: ${result.skills.length} skill(s), ${result.errors.length} error(s), ${result.warnings.length} warning(s)\n`);
  }
  process.exitCode = result.ok ? 0 : 1;
}
