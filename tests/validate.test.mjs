import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { validateSkillsRoot } from '../scripts/validate.mjs';

const REPO = path.resolve(import.meta.dirname, '..');

test('本仓库 Skills 全部通过校验', () => {
  const result = validateSkillsRoot(REPO);
  assert.equal(result.ok, true, JSON.stringify(result.errors));
  assert.ok(result.skills.some((skill) => skill.name === 'browser'));
  assert.ok(result.skills.some((skill) => skill.name === 'agent-toolkit'));
});

test('校验能抓出目录/name 不一致、缺字段、缺入口与非法子目录', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-skills-test-'));
  try {
    fs.mkdirSync(path.join(root, 'skills', 'good-name'), { recursive: true });
    fs.writeFileSync(path.join(root, 'skills', 'good-name', 'SKILL.md'), '---\nname: good-name\ndescription: 用途\n---\n\n正文\n', 'utf8');
    fs.mkdirSync(path.join(root, 'skills', 'mismatch'), { recursive: true });
    fs.writeFileSync(path.join(root, 'skills', 'mismatch', 'SKILL.md'), '---\nname: other\ndescription: 用途\n---\n\n正文\n', 'utf8');
    fs.mkdirSync(path.join(root, 'skills', 'no-entry'), { recursive: true });
    fs.mkdirSync(path.join(root, 'skills', 'bad-desc'), { recursive: true });
    fs.writeFileSync(path.join(root, 'skills', 'bad-desc', 'SKILL.md'), '---\nname: bad-desc\ndescription: \n---\n\n正文\n', 'utf8');
    fs.mkdirSync(path.join(root, 'skills', 'bad-ref'), { recursive: true });
    fs.writeFileSync(path.join(root, 'skills', 'bad-ref', 'SKILL.md'), '---\nname: bad-ref\ndescription: 用途\n---\n\n正文\n', 'utf8');
    fs.writeFileSync(path.join(root, 'skills', 'bad-ref', 'references'), '不是目录', 'utf8');
    const result = validateSkillsRoot(root);
    assert.equal(result.ok, false);
    const codes = result.errors.map((item) => item.code);
    assert.ok(codes.includes('SKILL_NAME_MISMATCH'));
    assert.ok(codes.includes('SKILL_MISSING_ENTRY'));
    assert.ok(codes.includes('SKILL_BAD_DESCRIPTION'));
    assert.ok(codes.includes('SKILL_BAD_SUBDIR'));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
