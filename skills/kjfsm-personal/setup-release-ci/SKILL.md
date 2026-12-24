---
name: setup-release-ci
description: kjfsm の Workers リポジトリに、changesets の Version PR と release ブランチで本番に出すリリースの CI を敷く、または揃える。「release ブランチ方式にして」「App の鍵を使わないリリースにして」「検証が通ったときだけ本番に出して」「main へのマージで本番に出ないようにして」と頼まれたとき、Workers Builds の本番ブランチを変えるとき、npm(souko を含む)への publish を release.yml に載せるとき、Version PR が作られない・マージしても release が進まないときに使う。
---

# リリースの CI を敷く

形は2本のブランチで決まる。

- **main**: 変更は changeset を添えてマージする。main への push のたびに release.yml が `GITHUB_TOKEN` で **Version Packages PR** を作り直す。main を追う staging の Worker を置いてもよい。
- **release**: Version PR をマージすると、release.yml が CI(検証ゲート)を呼ぶ。**通ったときだけ**版のタグを付けて release を進める。Workers Builds は release を本番ブランチにしているので、そこで本番にデプロイされる。npm への publish も release.yml がこの時点で行う。

**検証は Version PR のマージのあとに置く。** `GITHUB_TOKEN` で作った PR や push ではほかのワークフローが起動しないので、Version PR の上では CI が回らない。マージ後の release.yml の中で回せば、GitHub App の長命な鍵を各リポジトリに持たずに済み、出すコミットそのものを検証でき、落ちれば人の判断を待たずに本番が止まる。

private リポジトリでは、CI はこの1回だけ動く。普段の PR と main への push では走らせず、その間のゲートは手元の pre-push が担う。public リポジトリは Actions が無料なので、普段の PR の CI を残す。

手本は kjfsm/ronbun の `.github/workflows/release.yml` と `ci.yml` である。npm の publish は、souko に出すなら kjfsm/souko(ADR 0006・0025・0028)、npmjs.com に出すなら kjfsm/musescore-plugin-sdk の `release.yml` が手本になる。`gh api repos/<owner>/<repo>/contents/<path>` で読んでから写す。ここに置くのは、写すときに外すと壊れる点の一覧である。

**本番に効く操作は、中身を示してユーザーの許可を取ってから行う。** 対象は、release ブランチの作成、Workers Builds の設定変更、Version PR のマージ、本番に出る PR のマージ。

## 1. 前提を確かめる

- リポジトリの Actions の設定で「Allow GitHub Actions to create and approve pull requests」がオンであること。オフだと Version PR を作れない。`gh api repos/<repo>/actions/permissions/workflow` の `can_approve_pull_request_reviews` で見る。オンにするのは設定の変更なので、許可を取ってから `gh api -X PUT repos/<repo>/actions/permissions/workflow -f default_workflow_permissions=<今の値> -F can_approve_pull_request_reviews=true` で変える。
- Actions が起動すること。「The job was not started because recent account payments have failed…」で落ちるのは、所有者(組織)の支払い設定か利用上限で、ワークフローの誤りではない。
- private リポジトリで Free プランなので、ruleset もブランチ保護も使えない。CI はマージを止められない。止めるのは release.yml のジョブの `needs` で、手元の pre-push が普段のゲートになる。

## 2. changesets

- `.changeset/config.json` で `privatePackages` の `version` と `tag` を true にする。npm に出さないアプリにも版とタグを付けるためである。
- ルートの script に `"release:tag": "changeset git-tag && git push origin --tags"` を置く。changesets/action はシェルを通さずに引数を割るので、`&&` は script の側に置く。
- **タグの形は `pnpm-workspace.yaml` で決まる。** `packages` が無ければ `v<版>`、あれば(ルートだけでも)`<name>@<版>` になる。release.yml のタグ判定をこれに合わせる。初めて現れたパッケージには `@0.0.0` のタグが付くので、判定から外す。
- 敷いたら、patch の changeset を1つ足す PR を出す。それをマージすると最初の Version PR ができる。

## 3. release.yml(main への push で起動)

- ジョブは3つに分ける。
  1. **version**: checkout → setup → changesets/action(`github-token` も `publish-script` も渡さない)→ 出す版があるかの判定。
  2. **verify**: `uses: ./.github/workflows/ci.yml`。出す版があるときだけ回す。CI が secret を使うなら `secrets: inherit` を付ける。
  3. **publish**: `needs: verify`。`pnpm release:tag` → release を進める → npm の publish。
- **出す版があるかは、タグの有無で判定する。** `has-changesets` が `'false'` のとき `pnpm changeset git-tag` を手元だけで実行し、HEAD を指すタグが手元か remote にあれば出す。`git-tag` は remote に無い版のタグだけを作る。この形なら、検証に落ちたあと changeset を付けずに直して main へ入れると、同じ版がもう一度検証されて出る。`published` の出力や、マージのコミットの文言では判定しない。
- アクションはすべてコミットの SHA で固定し、末尾に `# vX.Y.Z` を書く。上げるのは `.github/dependabot.yml`(github-actions を週1で1束。手本は kjfsm/circle-scheduler)に任せる。CI は出すときにしか回らないので、Dependabot の PR は Actions の時間を使わない。changesets/action は特に外せない: `v2` という major タグは無く、`@v2` は同名のブランチに当たって中身が動く。
- **changesets/action v2 の出力名はハイフン区切り**(`has-changesets`・`pr-number`)。v1 の `hasChangesets` で条件を書くと、黙って skipped になる。
- **release は `gh api -X PATCH repos/$GITHUB_REPOSITORY/git/refs/heads/release -f sha="$GITHUB_SHA" -F force=false` で進める。** checkout は浅い clone なので、`git push` は fast-forward かを確かめられずに弾く。`force=false` にしておけば、release が HEAD の祖先でないとき GitHub が断る。`GITHUB_TOKEN` での ref の更新はワークフローを起動しないが、Workers Builds の GitHub App には届く。
- concurrency は `queue: max` にする。待っている実行を新しい push で取り消すと、その版で release が進まない。
- permissions はトップを `{}` にし、ジョブごとに書く。version は `contents: write` と `pull-requests: write`、verify は `contents: read`、publish は `contents: write`。npm を OIDC で publish するときは、publish に `id-token: write` も足す。
- setup: `pnpm/setup@v3` は pnpm 11 以上しか入れられない。`packageManager` が pnpm 10 なら、`pnpm/action-setup@v6` と `actions/setup-node@v7`(`node-version-file`・`cache: pnpm`)を使う。

## 4. CI(検証ゲート)— release.yml から呼ぶ

- 起動は `workflow_call` と `workflow_dispatch` にする。public リポジトリでは、普段の PR と main への push の起動も残し、`workflow_call` を足す。
- **private の形では `concurrency` を書かない。** 呼ばれたときの `github.workflow` は呼び出し元の名前(Release)になり、release.yml と同じ組に入る。public で残すなら、組の名前に `ci-` のような固定の文字を付けて分ける。
- キャッシュは main の上で作られるので、次のリリースがそのまま引ける。キャッシュのためだけに main への push で回す仕掛けは要らない。
- 途中で回したいときは `gh workflow run <ci>.yml --ref <branch>` で回す。
- `docs/agents/verification.md` などに「CI は Version PR のドラフトを外したときに走る」「main への push で走る」と書いた箇所を直す。

## 5. Workers Builds

- 本番の Worker ごとに、production branch を release にする。**変える場所は2つある。** Cloudflare API(account `7566357725ada96d61729e5cdb699de1`)で、次の2つを読んでから変える。
  - `PATCH /accounts/{acc}/builds/workers/{script_tag}` の `git_repository.branch`
  - `PATCH /accounts/{acc}/builds/triggers/{trigger_uuid}` の `branch_includes`

- **移す順序**: main の先頭から release を作る → 2か所を切り替える → 移行 PR をマージする。移行 PR を先にマージすると、main への push で本番に出る。
- コマンドは次の形に揃える。script の中身は `align-cf-init` スキルの scripts の行が持つ。

  |                | 本番(release)                                            | Previews(release 以外)      |
  | -------------- | -------------------------------------------------------- | --------------------------- |
  | Root directory | Worker の package(単一は `/`、モノレポは `/apps/<名前>`) | 本番と同じ                  |
  | Build command  | `pnpm run build`                                         | 空                          |
  | Deploy command | `pnpm run deploy`                                        | `pnpm run deploy:preview`   |
  | watch paths    | Worker ごとに決める                                      | 本番と同じ include・exclude |

  `pnpm deploy` と書かない(pnpm 自身のコマンドに当たる)。Previews の Build が空なのは、cf(1.1.0 時点)にプレビュー用の出力を作る `cf build` が無く、`cf previews deploy --prebuilt` が本番用の出力を受け付けないからである。モノレポも `pnpm --filter` で書き分けず、Root directory で Worker を選ぶ — どのリポジトリでもコマンドが同じになる。

  private registry(souko)の認証は、ビルド変数(secret)`pnpm_config__auth` に `{"https://pkg.souko.kjfsm.net/npm-private/":{"@":{"authToken":"<token>"}}}` を入れ、本番と Previews の両方に置く。Build command で `~/.npmrc` を書いて install し直す形にしない。リポジトリの `.npmrc` に `${TOKEN}` と書く形は、pnpm 12 以降が環境変数を展開せずに捨てる。

- **Previews は有効にし、プレビュー用の D1・R2 に向ける**(`cloudflare.config.ts` の `isPreview` の分岐)。本番のデータには向けない。名前は D1 が `<worker>-preview-db`、R2 が `<本番のバケット>-preview`。`release` のプレビューは本番ビルドと二重になるので、`PATCH .../builds/workers/{tag}/previews/{preview_id}` で `auto_build: false` にする(Previews の対象からブランチを外す設定は無い)。プレビューの Service Binding はデプロイ済みの Worker しか呼べず、別の Worker のプレビューは呼べない。呼び先が要る画面は、プレビューでは無効として扱う(souko-web の `noRegistry` が手本)。
- プレビューのソーシャルログインは better-auth の `oAuthProxy` で本番のコールバックを経由させる。手本は kjfsm/circle-scheduler の `app/auth/auth.ts` と `app/api/auth.ts`(本番ホストで受け取り口を閉じる。閉じないと login CSRF になる)。`oAuthProxy` が中継するのは `/sign-in/social` と `/callback/:id` だけで、genericOAuth は通らない。鍵 `OAUTH_PROXY_SECRET` は本番の env に宣言せず、値があるときだけ plugin を載せる — 宣言すると、未投入のまま release に出たとき `cf deploy` が落ちる。プレビューの secret は本番から継承されないので、base config に別に入れる(cf に入れるコマンドが無いので `wrangler preview base-config secret put <NAME> --worker-name <worker>`)。`OAUTH_PROXY_SECRET` だけは本番と同じ値にする。
- **コマンドを変える時機**: 本番のビルドは release への push でしか走らない。変更の PR を main にマージしてから Version PR をマージするまでの間に、本番の Build・Deploy command を変える。Previews は、マージの直後に変え、落ちたビルドを retry する。base config は `--patch-existing-previews true` で既にあるプレビューへ写すが、Previews を無効にしていた間に作られたプレビューには写らないことがある。変えたあと `cf builds previews get` で1つずつ確かめ、残っていれば `cf builds previews edit` で直す。
- プレビューのビルドを試しに起こすときは、ブランチを push する。`cf builds create --branch <branch>` は、ブランチに関係なく本番の設定でビルドし、本番へデプロイする。
- デプロイの成否は、**release のビルド** で見る。同じコミットで main の Preview のビルドが落ちていても、それは本番ではない。
- モノレポの watch paths の決め方は `align-cf-init` スキルが持つ。

## 6. npm への publish

- release.yml の publish ジョブで、release を進めたあとに置く。**冪等にする**: その版が registry にすでにあれば飛ばす。そうすれば、main への push のたびに走らせても、再実行しても壊れない。
- OIDC(trusted publishing)で publish する。必要な npm は 11.5.1 以上で、ランナーの npm は 10 系である。`actions/setup-node` で Node を入れてから `npm install -g npm@11` する。トークンを長く持たせない。
- souko(`https://pkg.souko.kjfsm.net/npm-private/`)に出すときは、souko の release.yml の `publish:souko` を写す。secret の `SOUKO_CLI_PUBLISH_TOKEN` は、「すでに publish 済みか」を見るための `package:read` 権限のトークンで、publish のステップにだけ渡す。publish そのものは、OIDC の交換で得たトークンで行う。
- npmjs.com に出すときは、publish ジョブでもう一度 changesets/action を使い、`publish-script` を `changeset publish` を呼ぶ script にする。タグは changesets が付けるので、`release:tag` は使わない。trusted publisher にはワークフローのファイル名が登録されているので、publish は `release.yml` から動かさない。

## 7. 通して確かめる

ここまでの各段階は、次を1つずつ観測できたときに済んだとする。

1. マージ後、release.yml が success で終わり、`github-actions[bot]` の Version PR が作られる、または作り直される。verify と publish は skipped になる。
2. (ユーザーの許可を取って)Version PR をマージすると、verify が pass し、タグが付き、release が HEAD まで進む(`gh api repos/<repo>/commits/release`)。Version PR 自体には CI のチェックが付かない。これは正常である。
3. Workers Builds の release のビルドが success になり、本番の URL が応答する。同じコミットに main と release のプレビューのビルドも並ぶので、リンクに `/previews/` が無いほうを見る。npm に出すなら、その版が registry にある。

App の鍵を使う古い形から移すときは、最初のリリースが通ってから、変数 `RELEASE_APP_CLIENT_ID` と secret `RELEASE_APP_PRIVATE_KEY` を消してよいとユーザーに伝える。

ADR・README のデプロイの節・`AGENTS.md` の「main へのマージで本番に出る」といった記述を、新しい形に合わせる。
