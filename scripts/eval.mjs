// 使い方: node scripts/eval.mjs --case start-from-zero --runs 1 --ablation none
//
// リポジトリをそのまま対象にしない: eval の実行は他のプラグインを一切載せないので、
// `dependencies` の mattpocock-skills が満たせず、kjfsm-skills ごと無効になる
// (エラーは出ず、スキルが一覧に無いまま全ケースが 0 点になる)。依存を外した写しを
// 一時ディレクトリに組んで、そちらを対象にする。本家のスキルを呼ぶ手順はこの写しでは
// 何も起きないので、ケースは kjfsm のスキル単体で答えが出るものに限る。
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const build = mkdtempSync(join(tmpdir(), "kjfsm-eval-"));
try {
  mkdirSync(join(build, ".claude-plugin"));
  for (const dir of ["skills", "agents", "hooks", "output-styles"]) {
    cpSync(join(root, dir), join(build, dir), { recursive: true });
  }
  cpSync(join(root, "evals"), join(build, "evals"), {
    recursive: true,
    filter: (src) => !src.startsWith(join(root, "evals", "results")),
  });
  const manifest = JSON.parse(readFileSync(join(root, ".claude-plugin/plugin.json"), "utf8"));
  delete manifest.dependencies;
  writeFileSync(join(build, ".claude-plugin/plugin.json"), JSON.stringify(manifest, null, 2));

  // 結果は写しではなくリポジトリ側へ直に書かせる。写しは終了時に消えるので、既定の
  // 置き場のままだと eval が最後に表示するレポートのパスが開けなくなる。
  const out = join(root, "evals/results", new Date().toISOString().replace(/[:.]/g, "-"));
  mkdirSync(out, { recursive: true });
  const r = spawnSync(
    "claude",
    [
      "plugin",
      "eval",
      build,
      "--trust-plugin",
      "--output-dir",
      out,
      "--report",
      join(out, "report.html"),
      ...process.argv.slice(2),
    ],
    { stdio: "inherit", shell: process.platform === "win32" },
  );
  process.exitCode = r.status ?? 1;
} finally {
  rmSync(build, { recursive: true, force: true });
}
