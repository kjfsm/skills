# Personal

自分自身のセットアップに紐づいたスキルで、`kjfsm-skills` には昇格させず、別プラグイン `kjfsm-personal` で配る。自分の端末にだけ入れる:

```bash
claude plugin marketplace add kjfsm/skills
claude plugin install kjfsm-personal@kjfsm
```

<!-- catalog:begin -->

- **[align-cf-init](./align-cf-init/SKILL.md)** — 既に cf(`cloudflare.config.ts`)で動いている kjfsm の Workers リポジトリを、最新の `cf init` の雛形と比べて揃える。「cf init と今の構成の差」「雛形に揃えて」「compatibilityDate を上げて」と頼まれたとき、cf を上げたあと構成を見直すとき、モノレポの Workers Builds(Root directory・watch paths)を見直すときに使う。
- **[build-browser-game](./build-browser-game/SKILL.md)** — スマホでも遊べるブラウザゲームを、kjfsm の構成(Workers・Durable Objects。要るならログインと D1)で新しく作って本番に出すまでの手順。「ゲームを作って」と頼まれたとき、リアルタイム対戦を Durable Objects で組むとき、放置や売り買いのように画面を閉じても進むゲームを DO に組むとき、ゲームの数(強さ・勝負の長さ)を調整するとき、対戦で幽霊の人・遅れて鳴る演出・誤った引き分けが出たときに使う。
- **[connect-kjfsm-auth](./connect-kjfsm-auth/SKILL.md)** — kjfsm のアプリに、共通の IdP kjfsm-auth(`auth.kjfsm.net`)の RP としてログインを付ける。kjfsm の新しいサービスに認証が要るとき(better-auth に email/password や Google を直接組む前)、`genericOAuth` で kjfsm-auth に繋ぐとき、RP のクライアントを `auth-kjfsm-cli` で作る・作り直すとき、RP のログインが `invalid_client`・404・`unable_to_get_user_info` で落ちるときに使う。
- **[kjfsm-shared-db](./kjfsm-shared-db/SKILL.md)** — 共有 D1(`kjfsm-shared-db`)にすでに相乗りしているリポジトリで、スキーマを変える・共有 D1 から抜けるときの規律。`wrangler.jsonc` が `kjfsm-shared-db` を bind しているリポジトリでマイグレーションを生成・適用するとき、そこで `drizzle-kit push` を叩きそうになったとき、共有 D1 のサービスを専用の D1 へ移す・畳むときに使う。新しいサービスは共有 D1 に入れない(専用の D1 を作る)。
- **[review-app-as-user](./review-app-as-user/SKILL.md)** — 本番のアプリ(見つからない・入れないときは既定ブランチの開発サーバー)を利用者として Chrome で操作し、観察した事実を根拠に、優先度付きで最大5件の改善の issue 案を出す。週1回の定期タスクから無人で呼べる。
- **[setup-cf-app](./setup-cf-app/SKILL.md)** — 新規の Cloudflare Workers フルスタックアプリを、GitHub のテンプレート `kjfsm/cf-workers-free-template`(アクセスの速い Vite の React SPA + Hono の API Worker)を写して立ち上げる。テンプレートが見えなければ公式テンプレートから組む。「環境構築」「新規プロジェクト」「新しいアプリを作る」「セットアップ」「スキャフォールド」などで参照する。
- **[setup-release-ci](./setup-release-ci/SKILL.md)** — kjfsm の Workers リポジトリに、changesets の Version PR と release ブランチで本番に出すリリースの CI を敷く、または揃える。「release ブランチ方式にして」「CI を Version PR でだけ回して」「main へのマージで本番に出ないようにして」と頼まれたとき、Workers Builds の本番ブランチを変えるとき、npm(souko を含む)への publish を release.yml に載せるとき、Version PR で CI が起動しない・release が進まないときに使う。

<!-- catalog:end -->
