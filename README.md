# kjfsm's Skills

## インストール

Claude Code のプラグインとしてだけ配っている。

### いちばん手っ取り早い方法: Claude に貼る

Claude Code に次の1行を貼れば、あとはエージェントが[セットアップ手順](./setup.md)を読んでインストールまで済ませる:

```
Fetch https://raw.githubusercontent.com/kjfsm/skills/main/setup.md
```

### 自分で入れる

```
/plugin marketplace add kjfsm/skills
/plugin install kjfsm-skills@kjfsm
```

またはシェルから:

```bash
claude plugin marketplace add kjfsm/skills
claude plugin install kjfsm-skills@kjfsm
```

既定の導入先はユーザー全体である。**そのリポジトリに入れて、clone した全員へ届けたい**なら `--scope project` を付ける:

```bash
claude plugin marketplace add kjfsm/skills --scope project
claude plugin install kjfsm-skills@kjfsm --scope project
```

## Quickstart

スキルは **スラッシュコマンド** として呼ぶ。名前を全部覚える必要はない — 迷ったら `/kjfsm-skills:ask-kjfsm` が、いまの状況に合うフローを教える。

以下は[インストール](#インストール)を済ませた後の話。

### 初回だけ: リポジトリを整える

| 状況                     | コマンド                                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| リポジトリがまだ無い     | `/kjfsm-skills:scaffold-cf-app` → `/kjfsm-skills:setup-repo`(`kjfsm-personal` を入れていれば `/kjfsm-personal:setup-cf-app` から) |
| 既存のリポジトリに入れる | `/kjfsm-skills:setup-repo`                                                                                                        |

`/kjfsm-skills:setup-repo` は setup 系の **唯一の入口** で、順序と依存はこれが持つ。**何度でも再実行してよい** — 済んだ工程は飛ばし、ずれだけを直す。

敷かれるのは届き方の違う4層(検証ゲートの定義、パス別ルール、CI、フック)で、以降のスキルはこれを前提にする。特に `/kjfsm-skills:verification-loop` は「記録されたゲート」を読むので、ここを飛ばすと空回りする。

### 毎回の開発

| やりたいこと           | コマンド                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| 新機能をつくる         | `/mattpocock-skills:grill-with-docs` で設計を詰める → `/kjfsm-skills:implement-and-review` で作る |
| 何かが壊れている       | `/mattpocock-skills:diagnosing-bugs`                                                              |
| イシューが積み上がった | `/mattpocock-skills:triage`                                                                       |
| 大きすぎて見通せない   | `/mattpocock-skills:wayfinder`                                                                    |
| どれを使うか分からない | **`/kjfsm-skills:ask-kjfsm`**                                                                     |

締めまで持つのは `/kjfsm-skills:implement-and-review` である: `/mattpocock-skills:tdd` でビルドし、`/kjfsm-skills:verification-loop` でクリーンランを取り、`/kjfsm-skills:prune-comments` でコメントを削り、`/kjfsm-skills:two-axis-review` でレビューしてからコミットし、PR を出す。`/kjfsm-skills:implement-and-review` は「このチケットを実装して」と頼めばモデルからも呼ばれ、別のセッションへのメッセージで頼んでも動く。

複数セッションにまたがる規模なら、`/mattpocock-skills:grill-with-docs` と `/kjfsm-skills:implement-and-review` の間に `/mattpocock-skills:to-spec` → `/mattpocock-skills:to-tickets` を挟んでチケットへ割る。規模の判定とフロー全体は `/kjfsm-skills:ask-kjfsm` が持つ。

他のエンジニアリング系スキルを使う前にリポジトリごとに一度 **`/kjfsm-skills:setup-repo`** を実行すること。setup 系4工程の入口であり、届き方の違う4つの層を順に敷く:

| 層                     | 効くとき                 | 工程                                                                                                                                       |
| ---------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 規約・ドキュメント配置 | 毎セッション             | `/kjfsm-skills:setup-skills` — イシュートラッカー、トリアージラベル、ドメインドキュメントの配置、検証ゲート、応答と記述の規約              |
| パス別ルール           | その glob を編集するとき | `/kjfsm-skills:setup-rules` — `paths:` を持つ rule を `.claude/rules/` へ、絶対ルールを `AGENTS.md` へ                                     |
| CI                     | push / PR のとき         | `/kjfsm-skills:setup-ci` — 記録された検証ゲートを GitHub Actions で回す                                                                    |
| 弾く機構               | 該当する操作のたび       | `/kjfsm-skills:setup-hooks` — 散文では守られないものを、効く範囲の広い層から順に(`permissions.deny` / 検査スクリプト / フック)決定的に弾く |

**再実行してよい。** 2回目は済んだ工程を飛ばし、設定と実態のずれ — verification.md に無いコマンドを CI が走らせている、`paths:` がもう存在しないディレクトリを指している — だけを直す。

`AGENTS.md` しか無いリポジトリでは、`.claude/` を読まないハーネスが対象なので `/kjfsm-skills:setup-rules` と `/kjfsm-skills:setup-hooks` は飛ばされる。

Claude Code のプラグインとして配るエージェントスキル(スラッシュコマンドと振る舞い) — 雰囲気で書くコーディングではなく、実務のエンジニアリングのために使う。

[mattpocock/skills](https://github.com/mattpocock/skills) を日本語訳し、kjfsm 向けに調整した独立フォークから出発した。**本家由来のスキル(`/mattpocock-skills:tdd`、`/mattpocock-skills:grill-with-docs`、`/mattpocock-skills:to-spec` など)は、依存先の本家 `mattpocock-skills` がそのまま配る。** このリポジトリの `kjfsm-skills` が持つのは自作のスキルと、本家から離れて自作の流れの中心になったもの(`/kjfsm-skills:implement-and-review`、`/kjfsm-skills:ask-kjfsm`、`/kjfsm-skills:setup-skills`、`/kjfsm-skills:writing-great-skills`)である。

これらのスキルは小さく、手を加えやすく、組み合わせやすいように設計されている。どのモデルでも動作する。

### 出力スタイル

プラグインには `kjfsm` という[出力スタイル](https://code.claude.com/docs/en/output-styles)が同梱されている — ユーザーへの応答を日本語にし、コメントの判定基準(何をコメントに書き、何をコード自体やコミットメッセージへ回すか)をセッションに常駐させる。残る宛先 — JSDoc・PR 本文・ADR・docs — は [`where-to-write-what`](./skills/kjfsm-skills/engineering/where-to-write-what/SKILL.md) が決める。

**自動では有効にならない。** 使うなら1回選ぶ — `/config` の **Output style** から `kjfsm` を選ぶか、設定ファイルに直接書く:

```json
{
  "outputStyle": "kjfsm"
}
```

出力スタイルが効くのは**メインの会話だけ**で、サブエージェントには届かない。レビューや調査を子コンテキストに投げたときにも同じ規約を効かせたいなら、`/kjfsm-skills:setup-repo` を実行して `AGENTS.md` 側にも書かせること — そちらはサブエージェントにも読まれる(`~/.claude/CLAUDE.md` に同じ本文があれば、それも届くので書き込みは省かれる)。

### サブエージェント

プラグインには7体の[サブエージェント](https://code.claude.com/docs/en/sub-agents)が同梱されている。どれもスキルから起動される — 名前を覚えて呼ぶものではない。

| エージェント         | 呼ぶスキル                                | 何を押し出すか                                    |
| -------------------- | ----------------------------------------- | ------------------------------------------------- |
| `verifier`           | `/kjfsm-skills:verification-loop`         | 型チェック・lint・テスト・ビルドの生ログ          |
| `standards-reviewer` | `/kjfsm-skills:two-axis-review`           | Standards 軸(標準、スメル、Why not、食い違う記述) |
| `spec-reviewer`      | `/kjfsm-skills:two-axis-review`           | Spec 軸(元のイシュー/PRD との突き合わせ)          |
| `comment-pruner`     | `/kjfsm-skills:prune-comments`            | 触れたファイルのコメントを6段のルールで削る1パス  |
| `test-auditor`       | `/kjfsm-skills:prune-tests`               | テストの棚卸しと削除・統合・層・欠けの判定        |
| `codebase-reviewer`  | `/kjfsm-skills:review-codebase`           | 担当領域のプロダクションコードの通読と指摘の表    |
| `fix-implementer`    | `/kjfsm-skills:fix-on-integration-branch` | 割り当てられた項目の実装と統合ブランチ向けの PR   |

理由は並列化ではなく **押し出し** である — 中間のツール結果は子のコンテキストに留まり、親に戻るのは要約だけになる。`verifier` が `Edit` も `Write` も持たないのは意図で、ゲートを回す側がゲートを動かせてはならない。`comment-pruner` を分けてあるのは、**直前に自分で書いたコメントは目的が思い出せてしまう分だけ残る**からである。`test-auditor` を分けてあるのは、数百のテストファイルを1つのコンテキストで読むと後半ほど判定が雑になるからで、`Write` は棚卸し表と欠けの表を書き出すためにだけ持つ。`codebase-reviewer` も同じ理由で領域ごとに分けてあり、`Write` は指摘の表のためにだけ持つ。`fix-implementer` を分けてあるのは、PR ごとの実装の文脈を子に留め、まとめ役の手元に差分を読んで統合ブランチへ入れる関門だけを残すためである。二軸のレビュアーを2体に分けてあるのも同じく意図で、**互いのコンテキストを汚染しないこと自体が成果物である。**

## これらのスキルが存在する理由

コーディングエージェントで繰り返し起きる4つの失敗モードと、各スキルが当てる対処法:

**エージェントが望んだ通りに動かなかった。** ミスアライメントはソフトウェア開発で最もよくある失敗モードである — エージェントが理解してくれたと思っていたのに、できあがったものを見て実はそうでなかったと気づく。対処法は **グリリングセッション**: 作り始める前に、作ろうとしているものについて詳細な質問をエージェントにさせることである。`/mattpocock-skills:grill-me`(コードベースなし)と `/mattpocock-skills:grill-with-docs`(コードベースあり)を参照。

**エージェントが冗長すぎる。** 共有された語彙がなければ、エージェントは1語で済むところに20語を使い、物事の名付け方も一貫しなくなる。対処法は、プロジェクトの専門用語を解読するドキュメントである — `/mattpocock-skills:grill-with-docs` に組み込まれており、グリリングをしながら `GLOSSARY.md` と ADR を保守する。

**コードが動かない。** 何を作るか意識をそろえていても、フィードバックを受け取れずに手探りで進むエージェントは質の悪いコードを生む。対処法は、いつものひとそろいのフィードバックループ — 静的型付け、ブラウザへのアクセス、自動テスト — であり、レッド・グリーン・リファクタリングのループが仕事の大半を担う。`/mattpocock-skills:tdd` と `/mattpocock-skills:diagnosing-bugs` を参照。作り終えた変更が本当に動くかは [`/kjfsm-skills:verification-loop`](./skills/kjfsm-skills/engineering/verification-loop/SKILL.md) が締める — 記録されたゲートを中断なく1回で通し、変更した経路を実際に駆動して観測する。

**コードベースが泥団子になった。** エージェントはコーディングを劇的に加速させるが、それはソフトウェアのエントロピーも加速させる。対処法は、あらゆる層でコードの設計を気にかけることである — `/mattpocock-skills:to-spec`(スペックを書く前にどのモジュールが影響を受けるか問いを立てる)と `/mattpocock-skills:improve-codebase-architecture`(コードベースが泥団子へと漂流しつつあるのを定期的に捉える)を参照。

## リファレンス

これらは1つの軸で分かれる — 誰がそれを呼び出せるか。**ユーザー呼び出し型** のスキルは、あなたが入力したとき(例: `/mattpocock-skills:grill-me`)だけ到達できる。その役目はオーケストレーションである。**モデル呼び出し型** のスキルは、あなたが呼び出すこともできるし、タスクに合致すればエージェントが自動的に手を伸ばすこともできる。それらは再利用可能な規律を保持する。ユーザー呼び出し型のスキルはモデル呼び出し型のスキルを呼び出せるが、別のユーザー呼び出し型のスキルは決して呼び出せない。

### Engineering

日々のコード作業のためのスキル。

<!-- catalog:begin kjfsm-skills/engineering -->

**ユーザー呼び出し型**

- **[ask-kjfsm](./skills/kjfsm-skills/engineering/ask-kjfsm/SKILL.md)** — どのスキルやフローが自分の状況に合うかを尋ねる。このリポジトリのスキルを案内するルーター。
- **[propose-features](./skills/kjfsm-skills/engineering/propose-features/SKILL.md)** — 既存のアプリに足すと便利な機能を、アプリの目的・コードから読める欠け・利用ログを根拠に洗い出し、レポートにして、選んだ1件を grill で詰める。
- **[setup-repo](./skills/kjfsm-skills/engineering/setup-repo/SKILL.md)** — このリポジトリのエージェント向け設定を一括で敷く — 規約とドキュメント配置、パス別ルール、CI、弾く機構。再実行すると現況を読み、足りない工程とずれた箇所だけを当てる。
- **[squash-d1-migrations](./skills/kjfsm-skills/engineering/squash-d1-migrations/SKILL.md)** — 積み上がった D1 のマイグレーションを1本に畳み、適用済みの各環境と突き合わせる。
- **[tend-memory-files](./skills/kjfsm-skills/engineering/tend-memory-files/SKILL.md)** — AGENTS.md・CLAUDE.md と .claude/rules/ を新規に書く、または既存のものを監査してトリムする — 行数の目安に収め、具体的で矛盾のない指示だけを残す。

**モデル呼び出し型**

- **[d1-bound-parameters](./skills/kjfsm-skills/engineering/d1-bound-parameters/SKILL.md)** — Cloudflare D1 へ多数の値を渡すクエリの規律 — bound parameter は1文あたり100個まで。`D1_ERROR: too many SQL variables` が出たとき、D1 へ大量の行を INSERT するとき、`inArray` / `IN (...)` に長い ID の列を渡すとき、`db.batch()` で分割するときに使う。
- **[dev-bypass-sign-in](./skills/kjfsm-skills/engineering/dev-bypass-sign-in/SKILL.md)** — 叩くだけでサインイン済みになる開発・E2E 用の入口(dev bypass)を作るか、成果物に戸を置かずに済ませる。成果物から開発用の戸を無くしたいとき、ログインの要る画面を E2E やエージェントから駆動したいとき、dev サーバーでソーシャルログインやパスワード登録を踏まずに座りたいとき、better-auth の `testUtils` の使いどころを決めるとき、既存の bypass の戸が本番の成果物に残っていないか確かめたいとき、他のスキルが認証済みのセッションを必要とするときに使う。
- **[drizzle-generate-non-interactive](./skills/kjfsm-skills/engineering/drizzle-generate-non-interactive/SKILL.md)** — TTY の無いところで `drizzle-kit generate` を完走させる。エージェント・フック・CI から generate を回すとき、`Interactive prompts require a TTY terminal` で落ちたとき、`missing_hints` で exit 2 したとき、rename を含むスキーマ変更のマイグレーションを生成するときに使う。
- **[fix-on-integration-branch](./skills/kjfsm-skills/engineering/fix-on-integration-branch/SKILL.md)** — レビューの一覧にある多数の項目を、統合ブランチへ向けた PR に割って実装役に並列で直させ、1本ずつ差分を読んで検証してから統合ブランチへ入れ、最後に既定ブランチ向けの PR を1本出して止まる。指摘の一覧をまとめて直してと頼まれたとき、ユーザーが見ていない間(夜間など)に多数の修正を進めておくとき、他のスキルが一覧の項目をまとめて直す進行を必要とするときに使う。
- **[implement-and-review](./skills/kjfsm-skills/engineering/implement-and-review/SKILL.md)** — スペックやチケットが記述する作業を、既定ブランチへの追従からビルド・検証・コメント削り・二軸レビュー・PR まで1本で進める。チケットやスペック(issue 番号・PRD)を渡されて「実装して」「作って PR まで出して」と頼まれたとき、別のセッションの最初の入力やセッション間のメッセージでチケットの実装を頼まれたとき、他のスキルがチケットを PR まで仕上げる進行を必要とするときに使う。
- **[launch-implementation-session](./skills/kjfsm-skills/engineering/launch-implementation-session/SKILL.md)** — 設計を詰め終えたあとの実装を、別のセッションで `/kjfsm-skills:implement-and-review` に走らせ、終わったら立てた側へ知らせるよう最初の入力で伝える。grill や to-spec・to-tickets を終えて作業を始めるとき、「別セッションで実装して」と言われたとき、gh stack の層を別セッションで積むとき、他のスキルがチケットの実装セッションを立てる必要があるときに使う。
- **[make-installable-pwa](./skills/kjfsm-skills/engineering/make-installable-pwa/SKILL.md)** — Web アプリ(主に Cloudflare Workers の Vite React SPA)を、ホーム画面へインストールできる PWA にする — manifest・アイコン・iOS 向けの meta を足し、Service Worker は既定で入れない。「PWA にして」「ホーム画面に追加できるように」「アプリとしてインストールできるように」と頼まれたとき、manifest やアプリのアイコンを作るとき、Service Worker を入れるか決めるとき、インストールできない・`Page.getInstallabilityErrors` が空にならないときに使う。standalone での見た目(safe area・100vh・ステータスバー)は `mobile-native` が持つ。
- **[mechanical-rename](./skills/kjfsm-skills/engineering/mechanical-rename/SKILL.md)** — 多数のファイルにまたがる、ロジックを変えない改名・移動をシェルの一括置換で済ませる規律。「この概念の名前を〜に変えて」「コードの中の呼び名をそろえて」「ディレクトリ(ファイル)を〜へ移して」「import パスを付け替えて」と頼まれたとき、他のスキルの実装がパスやシンボル名の機械的な置換に閉じるときに使う。1つのファイルの中で済む改名には使わない。
- **[migrate-d1](./skills/kjfsm-skills/engineering/migrate-d1/SKILL.md)** — Cloudflare D1 のスキーマを変えるときの規律。drizzle-kit などが `PRAGMA foreign_keys=OFF` と `DROP TABLE` を含むマイグレーションを生成したとき、列を NOT NULL にしたいとき、CHECK 制約や複合ユニークを足したいとき、本番に `--remote` でマイグレーションを当てる前に使う。**D1 では `PRAGMA foreign_keys=OFF` が効かないので、生成物をそのまま流すと参照している側のテーブルが空になる。**
- **[partyserver-on-durable-objects](./skills/kjfsm-skills/engineering/partyserver-on-durable-objects/SKILL.md)** — partyserver(`Server`)を Durable Object の上に載せるときの、公式ドキュメントに載っていない挙動。stub の取り方でリクエスト数が2倍になるとき、`onStart` に初期化や移行を置くとき、WebSocket のハイバネーションと keepalive を組むとき、RPC メソッドを足すか `onRequest` のままにするか決めるときに使う。素の Durable Objects の API は公式の `durable-objects` スキルが持つ。
- **[prune-comments](./skills/kjfsm-skills/engineering/prune-comments/SKILL.md)** — 書かれてしまったコメントを1パスで削る。コミットや PR を出す直前、コメントが冗長・AI が書いたように見える・整理したいとき、他のスキルがコメントの掃除を必要とするときに使う。順序の決まった6段のルールと非対称の残す基準を当て、実行ごとのばらつきを潰す。
- **[prune-tests](./skills/kjfsm-skills/engineering/prune-tests/SKILL.md)** — 既存のテストを全層まとめて読み、削除・統合・層の移動の候補と欠け(テストの無い分岐)を「どんな現実的な不具合を見逃すか」で洗い出して報告する。テストが多すぎる・遅い・振る舞いを変えない変更のたびに大量に落ちるとき、テストスイートを過不足なく整理したいとき、テストの層を整理したいとき、他のスキルが削れるテストの判定を必要とするときに使う。
- **[review-codebase](./skills/kjfsm-skills/engineering/review-codebase/SKILL.md)** — コードベース全体(または指定した範囲)のプロダクションコードを領域に切って1ファイルも飛ばさずに読み、バグ・改善案・イマイチな実装・簡素化できる箇所を裏取りして、ID 付きの一覧にして止まる。差分ではなく既にあるコード全体をレビューしたいとき、「バグや改善点を洗い出して」「リファクタリングの候補を列挙して」と頼まれたとき、他のスキルがコードベース全体の指摘の一覧を必要とするときに使う。
- **[scaffold-cf-app](./skills/kjfsm-skills/engineering/scaffold-cf-app/SKILL.md)** — 新規の Cloudflare Workers フルスタックアプリを、公式の `vite-react-template` からアクセスの速い標準構成(Vite の React SPA + Hono の API Worker)へ層ごとに積んで組む。「環境構築」「新規プロジェクト」「新しいアプリを作る」「スキャフォールド」、`/kjfsm-personal:setup-cf-app` が写す元のテンプレートを見つけられなかったとき、テンプレート自体を公式の更新に合わせて作り直すときに使う。`/kjfsm-personal:setup-cf-app` が入っていれば、新規作成はそちらが先である。
- **[setup-cf-access](./skills/kjfsm-skills/engineering/setup-cf-access/SKILL.md)** — Cloudflare Access を Worker・ホスト名・パスに、いつもの3層ルール(人間=指定メール / 機械=サービストークン / アプリ側に認証があるパス=bypass)で掛ける。「Access を掛ける」「認証を必要にする」「workers.dev が素通り」「Zero Trust のアプリを作る」で参照する。
- **[setup-ci](./skills/kjfsm-skills/engineering/setup-ci/SKILL.md)** — 記録された検証ゲートを CI に敷き、ローカルの規律を機構に変える。ゲートを強制する仕組みがまだ無いとき（CI が無い、あるいは誰も走らせていない）、CI が `docs/agents/verification.md` とずれてきたとき、`/kjfsm-skills:setup-repo` の工程 C として使う。
- **[setup-hooks](./skills/kjfsm-skills/engineering/setup-hooks/SKILL.md)** — 散文のルールでは守られないものを機構へ落とし、決定的に弾く — `permissions.deny`、git hook と CI が同じ述語を呼ぶ検査スクリプト、Claude Code のフックの3層。書いてある規約が実際には破られ続けているとき（生成物の手編集、シークレットのコミット）、フックにだけ存在する検査が CI やクローンをすり抜けているとき、セッション開始時に環境を用意させたいとき、`/kjfsm-skills:setup-repo` の工程 D として使う。
- **[setup-playwright](./skills/kjfsm-skills/engineering/setup-playwright/SKILL.md)** — Playwright の E2E を入れ、ブラウザをどの層で用意するか決める。E2E をこれから入れるとき、`Executable doesn't exist` や `Missing system dependencies` が出たとき、コンテナやクラウドのサンドボックスに置いてあるブラウザと Playwright が要求するビルド番号がずれたとき、CI でだけブラウザの取得に失敗するとき、`playwright install` をセットアップスクリプト・SessionStart フック・CI のどこに置くか決めるときに使う。
- **[setup-rules](./skills/kjfsm-skills/engineering/setup-rules/SKILL.md)** — このリポジトリのルールを `.claude/rules/` と `AGENTS.md` の2層に敷く — パスに応じて自動注入されるパス別ルールと、全セッションに効く絶対ルール。Claude Code を使うリポジトリを初めて設定するとき、`.claude/rules/` がまだ無いとき、同じ指摘を2回以上受けてルールに落としたいとき、`/kjfsm-skills:setup-repo` の工程 B として使う。
- **[setup-skills](./skills/kjfsm-skills/engineering/setup-skills/SKILL.md)** — このリポジトリをエンジニアリング系スキル向けに設定する — イシュートラッカー、トリアージラベルの語彙、ドメインドキュメントの配置、検証ゲート、応答と記述の規約。`docs/agents/` がまだ無いとき、他のエンジニアリング系スキルを初めて使う前、`/kjfsm-skills:setup-repo` の工程 A として使う。
- **[two-axis-review](./skills/kjfsm-skills/engineering/two-axis-review/SKILL.md)** — まだコミットしていない編集と新規ファイルまで含めて、差分を kjfsm のレビュアー2体で並列にレビューする — Standards(明文化された標準、Fowler のスメル、書かれなかった Why not、実装と食い違う記述)と Spec(元のイシュー/PRD)。範囲は固定した基点(コミット、ブランチ、タグ)とのマージベースから作業ツリーまで。コミット前の作業をレビューしたいとき、ブランチ・PR・進行中の変更をレビューしたいとき、「X 以降をレビューして」と求めたとき、他のスキルが差分のレビューを必要とするときに使う。
- **[verification-loop](./skills/kjfsm-skills/engineering/verification-loop/SKILL.md)** — 変更が本当に動くことを、記録された検証ゲートのクリーンラン — 型チェック、lint、テスト、ビルド、そして実際に動かしての観測 — で確かめる。ユーザーが動作確認や検証を求めたとき、変更を完了と宣言する前(コミットや PR を出す直前)、他のスキルが作業の検証を必要とするときに使う。
- **[where-to-write-what](./skills/kjfsm-skills/engineering/where-to-write-what/SKILL.md)** — コード・テスト・コメント・JSDoc・コミットメッセージ・PR 本文・ADR・docs のどこに何を書くかを決めるルーティング規律 — コードには How、テストには What、コミットログには Why、コメントには Why not。コメントを書くか消すか判断するとき、JSDoc に何を載せるか決めるとき、コミットメッセージや PR 本文を書くとき、README を足すか迷ったとき、実装の背景や設計判断をどこに残すか迷ったときに使う。
- **[workers-tests](./skills/kjfsm-skills/engineering/workers-tests/SKILL.md)** — Cloudflare Workers のプロジェクトでテストスイートを作る・立て直すときの規律。テストが1本も無いところから始めるとき、vitest.config が複雑すぎる・テストが遅い・OOM する・vi.mock だらけで信用できないとき、@cloudflare/vitest-plugin(旧 @cloudflare/vitest-pool-workers)を上げたら壊れたとき、React Router などの SSR を `main` に載せていて1ファイルに十数秒かかる・`applyD1Migrations` が遅い・`createTestHarness` で HTTP の層を作るとき、Workers / D1 / Durable Objects / Queues にテストを入れたいときに使う。

<!-- catalog:end -->

### Productivity

コードに限らない、一般的なワークフローツール。

<!-- catalog:begin kjfsm-skills/productivity -->

**モデル呼び出し型**

- **[sharpen-request](./skills/kjfsm-skills/productivity/sharpen-request/SKILL.md)** — 曖昧な改善・整理の依頼を、1項目ずつ判定できる問いと止まる地点を持った指示に研ぐ。「〜を整理したい」「〜を改善したい」のように、既にあるものを良くしたい依頼が何をもって良いかを言わずに来たとき、同じ指示を複数のリポジトリやセッションに配りたいときに使う。
- **[writing-great-skills](./skills/kjfsm-skills/productivity/writing-great-skills/SKILL.md)** — スキルを書く・直すための判断基準と、公式が定める仕様。SKILL.md を新規に書くとき、既存のスキルを編集・分割・刈り込むとき、description のトリガーを調整するとき、name や description の文字数上限・frontmatter の書き方を確かめるとき、スキルが発火しない・実行ごとに動きがばらつく原因を診断するときに使う。

<!-- catalog:end -->

本家由来のスキル(`/mattpocock-skills:grill-me`、`/mattpocock-skills:grill-with-docs`、`/mattpocock-skills:tdd`、`/mattpocock-skills:diagnosing-bugs`、`/mattpocock-skills:to-spec`、`/mattpocock-skills:to-tickets`、`/mattpocock-skills:triage`、`/mattpocock-skills:wayfinder` ほか)は依存先の本家が配るので、ここには載らない。一覧は[本家の README](https://github.com/mattpocock/skills#readme) にある。

### その他のバケット

昇格していない(`kjfsm-skills` へのエントリなし、上記の README への掲載もなし) — 中身については各バケット自身の `README.md` を参照:

- [`skills/kjfsm-emdash/`](./skills/kjfsm-emdash/README.md) — [EmDash](https://docs.emdashcms.com) CMS のサイト専用。EmDash を使わないプロジェクトでは無価値なので、別プラグイン `kjfsm-emdash` でサイトのリポジトリにだけ入れる
- [`skills/kjfsm-personal/`](./skills/kjfsm-personal/README.md) — この端末固有のセットアップに紐づく。別プラグイン `kjfsm-personal` で自分の端末にだけ入れる
- [`skills/in-progress/`](./skills/in-progress/README.md) — まだ出荷準備が整っていない下書き

退役したスキルは削除する。理由と代わりに使うものは [`.agents/retired-skills.md`](./.agents/retired-skills.md) にある。
