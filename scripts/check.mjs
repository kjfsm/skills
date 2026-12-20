// 検査は2つだけ: SKILL.md の frontmatter が YAML として読めて name が置き場と一致すること、
// Markdown の相対リンクが切れていないこと。
// 一覧や写しの一致は render.mjs --check が見る。
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parseDocument } from "yaml";

const root = fileURLToPath(new URL("..", import.meta.url));
const tracked = execFileSync("git", ["ls-files", "-z", "--", "*.md"], {
  cwd: root,
  encoding: "utf8",
})
  .split("\0")
  .filter(Boolean)
  // 別プラグインのシンボリックリンク越しの写しは、実体を数えれば足りる。
  .filter((f) => !f.startsWith("plugins/") && !f.startsWith("evals/results/"));

const failures = [];
const names = new Map();

for (const rel of tracked) {
  const text = readFileSync(join(root, rel), "utf8");

  if (basename(rel) === "SKILL.md") {
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!match) {
      failures.push(`${rel}: frontmatter が無い`);
    } else {
      const doc = parseDocument(match[1], { strict: true, uniqueKeys: true });
      const data = doc.errors.length === 0 ? doc.toJS() : null;
      if (!data) {
        failures.push(`${rel}: ${doc.errors[0].message.split("\n")[0]}`);
      } else {
        const dirName = basename(dirname(rel));
        if (data.name !== dirName)
          failures.push(`${rel}: name '${data.name}' がディレクトリ名 '${dirName}' と違う`);
        if (typeof data.description !== "string" || data.description.trim() === "") {
          failures.push(`${rel}: description が無い`);
        }
        // プラグインと .claude/skills/ は名前で平らになるので、バケットをまたいで重複できない。
        if (names.has(data.name))
          failures.push(`${rel}: name '${data.name}' が ${names.get(data.name)} と重複`);
        names.set(data.name, rel);
      }
    }
  }

  // コードブロックの中のリンクは、配布先に写すテンプレートの例なので数えない。
  const prose = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  for (const m of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = m[1].split("#")[0];
    if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target)) continue;
    if (!existsSync(resolve(root, dirname(rel), decodeURIComponent(target)))) {
      failures.push(`${rel}: リンク切れ ${m[1]}`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  console.error(`\n${failures.length} 件の失敗`);
  process.exit(1);
}
console.log(`OK: ${tracked.length} 個の Markdown、${names.size} 本のスキル`);
