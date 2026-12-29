# 🧱 Tsumiki Blocks（積み木ブロック）

[![WordPress Playground で今すぐ遊ぶ](https://img.shields.io/badge/WordPress_Playground-今すぐブラウザで遊ぶ-3858e9?style=for-the-badge&logo=wordpress&logoColor=white)](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/hiroshisatoy/tsumiki-blocks/main/blueprint.json)

WordPress のブロックエディタ（Gutenberg）で **「積み木遊び」** ができる、遊び心あふれるネタ＆学習用プラグインです。  
**「WordPress のプラグイン作成・カスタムブロック開発ってこんなに面白い！」** を伝えるデモ・勉強会・ハンズオン用として、WordPress の次世代ビルドツール **`@wordpress/build`（`wp-build`）** を採用した TypeScript / JSX / SCSS 構成で作っています。

> 🚀 **ブラウザだけで今すぐ試す**：上のボタン（または [WordPress Playground を起動](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/hiroshisatoy/tsumiki-blocks/main/blueprint.json)）をクリックすると、プラグインが自動で有効化された状態の WordPress が立ち上がります。エディタの `＋` ボタンから **「積み木ステージ」** を追加して遊んでみてください！

---

## ✨ できること

### 1. 2つのブロックで見えないグリッド上に自由に建築
- **積み木ステージ (`tsumiki-blocks/stage`)**：見えない2Dグリッド（1マス = 56px）を備えたテーブル／プレイマット。背景テーマ5種やワンクリックのお手本プリセット（8作品）付き。
- **積み木ピース (`tsumiki-blocks/piece`)**：ステージ上の好きなマスにドラッグ・クリック・矢印ボタンで配置できる積み木ブロック。自動詰めは行わず、**下にブロックが少しでも（1マスでも）あれば上に重ねられます**。

### 2. 一般的な積み木の形（11種類）
| 形 | 比率（幅×高さ） | 用途の例 |
| --- | --- | --- |
| 立方体 (`square`) | 1 × 1 | 壁、土台、文字積み木 |
| 直方体・横 (`rect-h`) | 2 × 1 | レンガ、土台 |
| 直方体・縦 (`rect-v`) | 1 × 2 | 塔、門柱、橋脚 |
| 長い板・横 (`long-bar`) | 3 × 1 | 橋の桁、お城の床 |
| 長い柱・縦 (`long-pillar`) | 1 × 3 | 高い柱、タワーの支柱 |
| 三角・屋根 (`triangle`) | 2 × 1 | おうちやお城の屋根 |
| 直角三角・左 (`right-triangle-left`) | 1 × 1 | 左側のスロープ・飾り屋根 |
| 直角三角・右 (`right-triangle-right`) | 1 × 1 | 右側のスロープ・飾り屋根 |
| 円柱・丸 (`circle`) | 1 × 1 | 太陽、時計、タイヤ |
| 半円・ドーム (`semicircle`) | 2 × 1 | ドーム屋根、橋飾り |
| アーチ・門 (`arch`) | 2 × 1 | 入口、トンネル、アーチ橋 |

### 3. 色・質感・焼き印
- **色**：定番12色パレット（ナチュラルウッド、白木、ウォールナット、あか、あお、きいろ等）＋自由なカラーピッカー
- **質感**：木目（ナチュラル） / マット塗装 / パステル調 / クリア（アクリル積み木）
- **焼き印**：A・あ・★・WP などの文字や絵文字を刻印可能

### 4. フロントエンドの遊び心
- 公開ページで積み木をクリックすると **「コトッ！」と跳ねて揺れます**。
- **「💥 積み木を崩す」ボタン** を押すと、すべての積み木が重力で床へガラガラッと崩れ落ち、「🧱 もう一度積む」で元の作品に戻ります。

---

## 🚀 インストールと遊び方

### 方法1: WordPress Playground で今すぐ遊ぶ（インストール不要）
[WordPress Playground を起動](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/hiroshisatoy/tsumiki-blocks/main/blueprint.json) をクリックするだけで、ブラウザ内にプラグイン有効化済みの WordPress が起動します。

### 方法2: 自分の WordPress にインストールする
1. [GitHub Releases](https://github.com/hiroshisatoy/tsumiki-blocks/releases/latest) から最新の `tsumiki-blocks.zip` をダウンロードします。
2. WordPress 管理画面の **「プラグイン」→「新規プラグインを追加」→「プラグインのアップロード」** からアップロードし、有効化します。
3. 投稿または固定ページの編集画面を開き、`＋` ボタンから **「積み木ブロック (Tsumiki)」** カテゴリを選び、**「積み木ステージ」** を挿入します。
4. 最初は「🏠 おうち」が自動で組み上がった状態で表示されます。右サイドバーから別のお手本（🏰 おしろ / 🌉 アーチ橋 / 🗼 カラフルタワー）に切り替えたり、積み木をクリックして形・色・質感を自由に変えて遊んでください！

### 自動リリース（GitHub Actions）
`v*` 形式のタグ（例：`git tag v1.0.1 && git push origin v1.0.1`）をプッシュすると、[`.github/workflows/release.yml`](.github/workflows/release.yml) が自動で構文チェック・`tsumiki-blocks.zip` のビルドを行い、GitHub Releases へ公開します。

---

## 🛠️ ファイル構成と学習・開発ガイド（`@wordpress/build` 採用）

WordPress の次世代ビルドツール **`@wordpress/build`（`wp-build` / Rolldown ベース）** を採用しています。  
`npm run build` 一発で TypeScript / JSX / SCSS のビルドと **PHP 登録ファイル（`build/build.php`）の自動生成** を行えます。

```bash
npm install
npm run dev    # ウォッチビルド（変更を即反映）
npm run build  # 本番ビルド（build/ を生成）
```

```text
tsumiki-blocks/
├── package.json                  # workspaces + wpPlugin 設定（@wordpress/build）
├── tsumiki-blocks.php            # build/build.php 読み込み＋register_block_type
├── packages/
│   ├── editor/                   # @tsumiki-blocks/editor（TypeScript / JSX / SCSS）
│   │   └── src/
│   │       ├── index.ts          # ブロック登録エントリーポイント
│   │       ├── shapes.tsx        # 形・色・SVG描画・2Dグリッド配置ロジック
│   │       ├── blocks/
│   │       │   ├── stage.tsx     # 積み木ステージ（見えない2Dグリッド）
│   │       │   └── piece.tsx     # 積み木ピース（ドラッグ＆支え判定）
│   │       ├── style.scss        # 共通スタイル（RTL自動生成）
│   │       └── editor.scss       # エディタ専用スタイル
│   └── frontend/                 # @tsumiki-blocks/frontend（TypeScript）
│       └── src/index.ts          # 公開ページの揺れ＆崩落ギミック
├── blocks/
│   ├── stage/block.json          # apiVersion 3 ブロック定義
│   └── piece/block.json          # apiVersion 3 ブロック定義
└── demo/sample-content.html      # WordPress Playground 用8作品ギャラリー
```

### 改造アイデア（勉強会・ハンズオン向け）
1. **新しい形を増やしてみよう**：`packages/editor/src/shapes.tsx` の `SHAPES` 配列と `buildShapeElements()` に「星型」や「台形」を追加してみてください。
2. **オリジナルのお手本を作ろう**：`packages/editor/src/shapes.tsx` の `PRESETS` に「くじら」や「ロケット」のテンプレートを追加してみましょう。
3. **効果音を付けてみよう**：`packages/frontend/src/index.ts` に Web Audio API を少し足すと、積み木をクリックしたときに「コンッ」と木の音を鳴らせます！
