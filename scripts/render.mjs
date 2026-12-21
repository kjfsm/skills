// 写しを1つの源から書き出す。
//  - .claude-plugin/plugin.json の `skills` 配列(昇格済みのバケットだけ)
//  - コメントの判定基準: 源は AGENTS.md、写し先は出力スタイルと setup-skills のテンプレート(ADR 0004)
//    後者はコードフェンスの中にあり、目印のコメントを置くとテンプレートごと配布先へ写るので、
//    区間は段落の書き出しで探す。
//
//   node scripts/render.mjs           書き出す
//   node scripts/render.mjs --check   書き込まず、ずれを報告して非ゼロで抜ける
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const p = (rel) => join(root, rel);
const read = (rel) => readFileSync(p(rel), "utf8");

const PROMOTED = ["kjfsm-skills/engineering", "kjfsm-skills/productivity"];
const RULE_SOURCE = "AGENTS.md";
const RULE_COPIES = [
  "output-styles/kjfsm.md",
  "skills/kjfsm-skills/engineering/setup-skills/SKILL.md",
];
const PILLAR_COPIES = ["skills/kjfsm-skills/engineering/where-to-write-what/SKILL.md"];
const RULE_SPAN = /^\*\*コードには How[\s\S]*?^JSDoc・コミットメッセージ[^\n]*$/m;
const PILLAR = /^\*\*コードには How[^\n]*$/m;

const skillsIn = (bucket) =>
  readdirSync(p(`skills/${bucket}`), { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

function renderPlugin() {
  // JSON として読み書きしない: 書き戻すと oxfmt の整形(短い配列を1行に畳む)と食い違い、
  // 再生成のたびに配列の外まで差分が出る。
  const text = read(".claude-plugin/plugin.json");
  const paths = PROMOTED.flatMap((b) => skillsIn(b).map((n) => `./skills/${b}/${n}`));
  const body = paths.map((x) => `    ${JSON.stringify(x)}`).join(",\n");
  return [text, text.replace(/"skills": \[[^\]]*\]/, () => `"skills": [\n${body}\n  ]`)];
}

function renderSpan(path, pattern, label) {
  const source = read(RULE_SOURCE).match(pattern);
  const text = read(path);
  if (!source || !pattern.test(text)) {
    throw new Error(`${path}: ${label}が無い。${RULE_SOURCE} から戻して再生成する`);
  }
  return [text, text.replace(pattern, () => source[0])];
}

const targets = [
  [".claude-plugin/plugin.json", renderPlugin()],
  ...RULE_COPIES.map((f) => [f, renderSpan(f, RULE_SPAN, "コメントの判定基準")]),
  ...PILLAR_COPIES.map((f) => [f, renderSpan(f, PILLAR, "4本の柱の行")]),
];

const check = process.argv.includes("--check");
let drift = false;
for (const [path, [old, next]] of targets) {
  if (old === next) continue;
  drift = true;
  if (check) console.error(`DRIFT: ${path}`);
  else {
    writeFileSync(p(path), next);
    console.log(`rendered ${path}`);
  }
}
if (check && drift) {
  console.error("node scripts/render.mjs で直す");
  process.exit(1);
}
