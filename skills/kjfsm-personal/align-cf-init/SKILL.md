---
name: align-cf-init
description: 既に cf(`cloudflare.config.ts`)で動いている kjfsm の Workers リポジトリを、最新の `cf init` の雛形と比べて揃える。「cf init と今の構成の差」「雛形に揃えて」「compatibilityDate を上げて」と頼まれたとき、cf を上げたあと構成を見直すとき、モノレポの Workers Builds(Root directory・watch paths)を見直すときに使う。
---

# cf init の雛形に揃える

cf の操作と移し方は `cloudflare:cf-cli` スキルと `cf docs search "<問い>"` が持つ。ここに置くのは、kjfsm のリポジトリで比べるときに**何を揃え、何を揃えないか**の一覧だけである。wrangler の設定のままなら、先に `cf migrate` で移す(移し方は `cf-cli` スキル)。

## 1. 比べる前に

- `git fetch` し、`origin/<既定ブランチ>` に追いつく。追いつかずに比べると、main で済んだ移行を「差」として報告する。
- 手元の cf を `npm i -g cf@latest` で上げ、`cf --version` がリポジトリの `cf` の版以上であることを確かめる。雛形の中身は cf の版で変わる。workerd の postinstall が npm に止められても、`workerd --version` が通れば使える。
- 雛形は scratchpad の空ディレクトリで `cf init` して作る。**既存のアプリには `cf init` をかけない** — ワークスペースの中では、Hono は自動設定できない、vite の版を検出できない、で何も作らずに止まる。

## 2. 項目ごとの扱い

| 項目                | 扱い                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `accountId`         | 雛形には無い。トップレベルに kjfsm group(`7566357725ada96d61729e5cdb699de1`)を残す                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `compatibilityDate` | 雛形の日付へ上げる。その間に既定で有効になる flag を1つずつコードと突き合わせ、当たらない理由を PR に書く。`cloudflare.config.ts` 以外に日付を直書きした開発用スクリプトが無いか `grep` する                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `engines.node`      | 雛形の範囲をルートの `package.json` に写す                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 依存の版            | リポジトリの方が新しければそのまま。雛形に合わせて下げない                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 設定の形            | 雛形は固定のオブジェクト。`mode` や `isPreview` でプレビュー用の D1・R2 を分けている関数の形は残す                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| scripts             | 単独のプロジェクトなら雛形どおり。**モノレポでは雛形のアプリごとの `check`・`format`・`typecheck` を写さない** — lint・fmt はルートの `vite.config.ts` に置くのが Vite+ の推奨で(`node_modules/vite-plus/docs/guide/monorepo.md`)、アプリに置くのは中身の違う dev・build・deploy・test・typegen だけ。型検査の前に `cf workers types` が回ることだけは揃える。Worker ごとの名前は `build`(`cf build` だけ。型検査・マイグレーションは入れない)・`deploy`(D1 があれば本番 D1 のマイグレーション + `cf deploy --prebuilt`)・`deploy:preview`(D1 があればプレビュー D1 のマイグレーション + `cf previews deploy`)・`db:migrate:{local,remote,preview}` に揃える |
| テストの走らせ方    | 雛形は `@cloudflare/vitest-plugin` の `cloudflareTest({ config: true })`。別の方式(wrangler の `createTestHarness` でビルド成果物を叩くなど)なら、揃えるかは別の判断にして `workers-tests` スキルを呼ぶ。設定の揃えと同じ PR に混ぜない                                                                                                                                                                                                                                                                                                                                                                                                                      |

揃えないと決めた項目は、理由と覆る条件を返答に書く。

## 3. モノレポの Workers Builds

ダッシュボード(API は `/accounts/{id}/builds/triggers/{uuid}`)の設定を読み、Worker ごとに次を確かめる。

- Root directory と build・deploy のコマンドが README の表と一致する。食い違いは返答に挙げる。コマンドの形(本番と Previews)は `setup-release-ci` スキルの Workers Builds の表が持つ。
- watch paths を付ける。パスはリポジトリのルートからの相対で、exclude が先に効く。
  - 他のアプリのフォルダを import している Worker(LP がアプリの部品・テーマ・規約を読むなど)は、その**フォルダごと**と、ルートの `package.json`・ロックファイル・`pnpm-workspace.yaml`・`.node-version` を include に入れる。
  - 除外に `*.md` を入れない。規約などの Markdown をバンドルしているアプリがある。
  - 3000 ファイル以上か 20 コミット以上の push では watch paths が無視される。
- watch paths はダッシュボードにしか残らないので、README の Workers Builds の表の隣に書き、「import するフォルダを足したら watch paths にも足す」と添える。

## 4. 出す

`cf deploy` は打たず、PR のマージで出す。本番に出るのは Version PR のマージで release が進んだときである(`setup-release-ci` スキル)。出たあとは release の Workers Builds のビルドが success になったことと、変えた経路を本番に実際に投げた結果を確かめる。

## 完了

- [ ] 最新の main と最新の cf で作った雛形を、表のすべての項目について比べた
- [ ] 揃えた項目は PR にまとめ、揃えなかった項目は理由と覆る条件を返答に書いた
- [ ] Workers Builds の設定と README を突き合わせ、watch paths を付けて README に書いた
