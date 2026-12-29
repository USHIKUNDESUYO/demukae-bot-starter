# 出迎えBot 公開版ひな形（demukae-bot-starter）

Discordのコミュニティで **「自己紹介チャンネルに投稿したら、自動でメンバーロールを付与して出迎える」** ための最小構成のBotです。  
データベース不要・環境変数のみで設定でき、他団体のサーバーでも5分程度で導入できる形にしています。

## できること
1. 指定した自己紹介チャンネル（`INTRO_CHANNEL_ID`）への投稿を検知
2. URL・空白・絵文字を除いた文字数が `MIN_LENGTH` 以上なら、指定ロール（`MEMBER_ROLE_ID`）を自動付与（既に付与済みなら何もしない）
3. リアクション（`WELCOME_EMOJI`）と出迎え返信（`WELCOME_TEMPLATE`、次の案内チャンネル付き）を投稿

## 導入手順（5ステップ）

### 1. Discord Developer Portal で Bot を作る
1. [Discord Developer Portal](https://discord.com/developers/applications) で **New Application** を作成
2. 左メニュー **Bot** を開き、以下2つの **Privileged Gateway Intents** を ON にする
   - `SERVER MEMBERS INTENT`
   - `MESSAGE CONTENT INTENT`
3. **Reset Token** で Bot トークンを取得（外部に公開しないこと）

### 2. サーバーに招待し、ロールの順番を確認する
1. 左メニュー **OAuth2 → URL Generator** で `bot` にチェック
2. 権限は最小限の4つにチェック：
   - `View Channels`（チャンネルを見る）
   - `Send Messages`（メッセージを送信）
   - `Add Reactions`（リアクションの追加）
   - `Manage Roles`（ロールの管理）
3. 生成されたURLからサーバーへ招待
4. **【よくあるつまずき】** サーバー設定 → ロール で、**このBot自身のロールを「付与したいメンバーロール（`MEMBER_ROLE_ID`）」より上** にドラッグして配置する（下にあると権限エラーで付与できません）

### 3. IDを調べる
Discordのユーザー設定 → 詳細設定 → **開発者モード** をONにし、対象を右クリックしてIDをコピーします。
- 自己紹介チャンネルID → `INTRO_CHANNEL_ID`
- 付与するメンバーロールID → `MEMBER_ROLE_ID`
- （任意）次に見てほしいチャンネルID → `NEXT_CHANNEL_ID`

### 4. 設定ファイルを作って起動する
Node.js 20以上が必要です。

```bash
npm install
cp .env.example .env
# .env を開いて DISCORD_TOKEN / INTRO_CHANNEL_ID / MEMBER_ROLE_ID を記入
npm start
```

### 5. ロジックの自動テスト（トークン不要）
```bash
npm test
```

## 関連書籍
本Botは、共著『Discordで人が動く技術　100人入って1人しか動かない場を、自走する場に変える』（星野宇潮・由宇霧 著／スペースデータ出版）の実装例（出迎えと初期ロール付与の仕組み）を最小構成のひな形としてまとめたものです。

- 書籍特設サイト（試し読み・無料AI設計パック・12の原因診断）：https://invaders.co.jp/books/discord/
- 紙版（Amazon）：https://www.amazon.co.jp/dp/4911919035/
- Kindle版（Amazon）：https://www.amazon.co.jp/dp/B0HVJ8VNK8/

## ライセンス
MIT License
