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

**エージェントが冗長すぎる。** 共有された語彙がなければ、エージェントは1語で済むところに20語を使い、物事の名付け方も一貫しなくなる。対処法は、プロジェクトの専門用語を解読するドキュメントである — `/mattpocock-skills:grill-with-docs` に組み込まれており、グリリングをしながら `CONTEXT.md` と ADR を保守する。

**コードが動かない。** 何を作るか意識をそろえていても、フィードバックを受け取れずに手探りで進むエージェントは質の悪いコードを生む。対処法は、いつものひとそろいのフィードバックループ — 静的型付け、ブラウザへのアクセス、自動テスト — であり、レッド・グリーン・リファクタリングのループが仕事の大半を担う。`/mattpocock-skills:tdd` と `/mattpocock-skills:diagnosing-bugs` を参照。作り終えた変更が本当に動くかは [`/kjfsm-skills:verification-loop`](./skills/kjfsm-skills/engineering/verification-loop/SKILL.md) が締める — 記録されたゲートを中断なく1回で通し、変更した経路を実際に駆動して観測する。

**コードベースが泥団子になった。** エージェントはコーディングを劇的に加速させるが、それはソフトウェアのエントロピーも加速させる。対処法は、あらゆる層でコードの設計を気にかけることである — `/mattpocock-skills:to-spec`(スペックを書く前にどのモジュールが影響を受けるか問いを立てる)と `/mattpocock-skills:improve-codebase-architecture`(コードベースが泥団子へと漂流しつつあるのを定期的に捉える)を参照。

## リファレンス

これらは1つの軸で分かれる — 誰がそれを呼び出せるか。**ユーザー呼び出し型** のスキルは、あなたが入力したとき(例: `/mattpocock-skills:grill-me`)だけ到達できる。その役目はオーケストレーションである。**モデル呼び出し型** のスキルは、あなたが呼び出すこともできるし、タスクに合致すればエージェントが自動的に手を伸ばすこともできる。それらは再利用可能な規律を保持する。ユーザー呼び出し型のスキルはモデル呼び出し型のスキルを呼び出せるが、別のユーザー呼び出し型のスキルは決して呼び出せない。

一覧は `skills/kjfsm-skills/engineering/` と `skills/kjfsm-skills/productivity/` を見る。`description` が正本で、ここには写さない。

本家由来のスキル(`/mattpocock-skills:grill-me`、`/mattpocock-skills:grill-with-docs`、`/mattpocock-skills:tdd`、`/mattpocock-skills:diagnosing-bugs`、`/mattpocock-skills:to-spec`、`/mattpocock-skills:to-tickets`、`/mattpocock-skills:triage`、`/mattpocock-skills:wayfinder` ほか)は依存先の本家が配るので、ここには載らない。一覧は[本家の README](https://github.com/mattpocock/skills#readme) にある。

### その他のバケット

昇格していない(`kjfsm-skills` へのエントリなし、上記の README への掲載もなし) — 中身については各バケット自身の `README.md` を参照:

- [`skills/kjfsm-emdash/`](./skills/kjfsm-emdash/README.md) — [EmDash](https://docs.emdashcms.com) CMS のサイト専用。EmDash を使わないプロジェクトでは無価値なので、別プラグイン `kjfsm-emdash` でサイトのリポジトリにだけ入れる
- [`skills/kjfsm-personal/`](./skills/kjfsm-personal/README.md) — この端末固有のセットアップに紐づく。別プラグイン `kjfsm-personal` で自分の端末にだけ入れる
- [`skills/in-progress/`](./skills/in-progress/README.md) — まだ出荷準備が整っていない下書き

退役したスキルは削除する。理由と代わりに使うものは [`.agents/retired-skills.md`](./.agents/retired-skills.md) にある。
