// .claude/skills/ を、どのプラグインも配らないスキル(in-progress/)へのシンボリックリンクで埋める。
// Claude Code がプロジェクトスキルとして拾うのは .claude/skills/<名前>/SKILL.md だけで、
// skills/<バケット>/<名前>/ は見に行かない。
//
// 配るバケットまで張ると、入れた人のセッションで同じスキルが2度並び、名前と description の
// ぶんだけコンテキストを二重に払う。
//
//   node scripts/sync-project-skills.mjs           張り直す(不要なものは消す)
//   node scripts/sync-project-skills.mjs --check   書き込まず、ずれを報告して非ゼロで抜ける
import { lstatSync, mkdirSync, readdirSync, readlinkSync, rmSync, symlinkSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const SHIPPED = new Set(["kjfsm-skills", "kjfsm-emdash", "kjfsm-personal"]);
const DEST = join(root, ".claude/skills");
const check = process.argv.includes("--check");

const wanted = new Map();
for (const bucket of readdirSync(join(root, "skills"), { withFileTypes: true })) {
  if (!bucket.isDirectory() || SHIPPED.has(bucket.name)) continue;
  for (const skill of readdirSync(join(root, "skills", bucket.name), { withFileTypes: true })) {
    if (skill.isDirectory()) wanted.set(skill.name, `../../skills/${bucket.name}/${skill.name}`);
  }
}

const entry = (path) => {
  try {
    return lstatSync(path);
  } catch {
    return null;
  }
};

let drift = false;
const note = (msg, fix) => {
  drift = true;
  console.log(check ? `DRIFT: ${msg}` : msg);
  if (!check) fix();
};

if (wanted.size > 0 && !check) mkdirSync(DEST, { recursive: true });

for (const [name, target] of wanted) {
  const link = join(DEST, name);
  const st = entry(link);
  if (st?.isSymbolicLink() && readlinkSync(link) === target) continue;
  note(`${link} -> ${target}`, () => {
    rmSync(link, { recursive: true, force: true });
    symlinkSync(target, link, "dir");
  });
}

// 改名・退役・昇格でリンクだけ残ると、実体の無いスキルが名前だけ生き続ける。
for (const name of entry(DEST) ? readdirSync(DEST) : []) {
  if (!wanted.has(name))
    note(`${join(DEST, name)} は不要`, () =>
      rmSync(join(DEST, name), { recursive: true, force: true }),
    );
}

if (check && drift) {
  console.error("node scripts/sync-project-skills.mjs で直す");
  process.exit(1);
}
if (!check) console.log(`synced ${wanted.size} skills into .claude/skills`);
