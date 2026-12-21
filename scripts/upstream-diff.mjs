// 本家 mattpocock/skills の2リビジョン間から、実質変更だけを抜き出す。
//
// 行単位の diff では測れない。本家は em-dash(`—`)を `:` / `,` に置き換える文体スイープを
// 繰り返しており、変更行の過半がそれだった。日本語のこのフォークには1行も当たらないので、
// 句読点だけの差を落とさないと実質変更が埋もれる。各リビジョンのファイルを段落単位で
// 正規化してから比較する。行単位でペアリングすると、段落の折り返しだけで「追加」と数えられる。
//
//   node scripts/upstream-diff.mjs <本家のクローン先> <base> <head>
//
// base は .agents/upstream-sync.md の「最後に突き合わせた地点」。既定値は持たせない —
// 焼き付けた既定値は、次に同期した日から黙って嘘になる。
import { spawnSync } from "node:child_process";

const [repo, base, head] = process.argv.slice(2);
if (!head) {
  console.error("usage: node scripts/upstream-diff.mjs <本家のクローン先> <base> <head>");
  process.exit(2);
}

const git = (...args) =>
  spawnSync("git", ["-C", repo, ...args], { encoding: "utf8", maxBuffer: 1 << 28 });
const normalize = (s) =>
  s
    .toLowerCase()
    .replace(/[—–:;,.()"'`*_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const tracked = (rev) =>
  new Set(
    git("ls-tree", "-r", "--name-only", rev)
      .stdout.split("\n")
      .filter((f) => f.startsWith("skills/") && /\.(md|sh|yaml|cjs)$/.test(f)),
  );
const show = (rev, path) => {
  const r = git("show", `${rev}:${path}`);
  return r.status === 0 ? r.stdout : null;
};
const paragraphs = (text) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

// 最長共通部分列で、正規化後に一致しない段落だけを取り出す。
function diff(a, b) {
  const na = a.map(normalize);
  const nb = b.map(normalize);
  const dp = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = na[i] === nb[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const removed = [];
  const added = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && na[i] === nb[j]) (i++, j++);
    else if (j >= b.length || (i < a.length && dp[i + 1][j] >= dp[i][j + 1])) removed.push(a[i++]);
    else added.push(b[j++]);
  }
  return { removed, added };
}

const inBase = tracked(base);
const inHead = tracked(head);
let changed = 0;
for (const path of [...inBase].filter((f) => inHead.has(f)).sort()) {
  const before = show(base, path);
  const after = show(head, path);
  if (before === null || after === null || before === after) continue;
  const { removed, added } = diff(paragraphs(before), paragraphs(after));
  if (removed.length === 0 && added.length === 0) continue;
  changed++;
  console.log(`\n########## ${path}  (-${removed.length} / +${added.length})`);
  for (const l of removed) console.log(`  - ${l}`);
  for (const l of added) console.log(`  + ${l}`);
}

const onlyHead = [...inHead].filter((f) => !inBase.has(f)).sort();
const onlyBase = [...inBase].filter((f) => !inHead.has(f)).sort();
console.log(`\n---- 実質変更のあった既存ファイル: ${changed}`);
console.log(`---- ${head} にだけあるファイル: ${onlyHead.length}`);
for (const f of onlyHead) console.log(`  + ${f}`);
console.log(`---- ${base} にだけあったファイル: ${onlyBase.length}`);
for (const f of onlyBase) console.log(`  - ${f}`);
