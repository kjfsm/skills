# 検証ゲート

**次の2つを中断なく1回で通す。** CI(`.github/workflows/ci.yml`)も同じものを回す。

```bash
scripts/check-invariants.sh && pnpm format:check
```

- `scripts/check-invariants.sh` はこのリポジトリの機械的なルール(`AGENTS.md` の検査番号)を弾く。落ちた項目を直す。ルールの除外を足す前に `.agents/design-notes.md` を読む。
- `pnpm format:check` は `oxfmt --check .`。直すときは `pnpm format`。
- CI はこのほか `plugin validate`(マーケットプレイスとプラグインのマニフェスト)を回す。手元では `pnpm dlx @anthropic-ai/claude-code plugin validate .` と `plugins/*/` ごとに同じものを打てる。
- スキルの挙動を確かめる評価は `scripts/eval.sh` と `evals/`(ゲートには載らない)。
