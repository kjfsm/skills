# 検証ゲート

**次の2つを中断なく1回で通す。** CI(`.github/workflows/ci.yml`)も同じものを回す。

```bash
pnpm check && pnpm format:check
```

- `pnpm check` は SKILL.md の frontmatter、Markdown のリンク切れ、生成した写し(`plugin.json` の `skills` とコメント基準)の一致を見る。落ちた項目を直す。写しのずれは `pnpm render` で直る。
- `pnpm format:check` は `oxfmt --check .`。直すときは `pnpm format`。
- CI はこのほか `plugin validate`(マーケットプレイスとプラグインのマニフェスト)を回す。手元では `pnpm dlx @anthropic-ai/claude-code plugin validate .` と `plugins/*/` ごとに同じものを打てる。
- スキルの挙動を確かめる評価は `pnpm eval` と `evals/`(ゲートには載らない)。
