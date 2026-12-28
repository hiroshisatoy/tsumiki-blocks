# 🧱 Tsumiki Blocks（積み木ブロック）

[![WordPress Playground で今すぐ遊ぶ](https://img.shields.io/badge/WordPress_Playground-今すぐブラウザで遊ぶ-3858e9?style=for-the-badge&logo=wordpress&logoColor=white)](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/hiroshisatoy/tsumiki-blocks/main/blueprint.json)

WordPress のブロックエディタ（Gutenberg）で **「積み木遊び」** ができる、遊び心あふれるネタ＆学習用プラグインです。  
**「WordPress のプラグイン作成・カスタムブロック開発ってこんなに面白い！」** を伝えるデモ・勉強会・ハンズオン用にもそのまま使えるように、**ビルドツール（npm / webpack）不要・コードを書き換えてリロードするだけで動く構成** で作っています。

> 🚀 **ブラウザだけで今すぐ試す**：上のボタン（または [WordPress Playground を起動](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/hiroshisatoy/tsumiki-blocks/main/blueprint.json)）をクリックすると、プラグインが自動で有効化された状態の WordPress が立ち上がります。エディタの `＋` ボタンから **「積み木ステージ」** を追加して遊んでみてください！

---

## ✨ できること

### 1. 3つのブロックを組み合わせて自由に建築
- **積み木ステージ (`tsumiki-blocks/stage`)**：積み木を置くテーブル／プレイマット。背景テーマ（木製テーブル・青空と芝生・プレイルーム・方眼設計図マット・シンプル）やワンクリックのお手本プリセット付き。
- **積み木の段 (`tsumiki-blocks/row`)**：積み木を横に並べるための1段コンテナ。下揃え（接地）・すき間調整・左右オフセット（レンガ積み）に対応。
- **積み木ピース (`tsumiki-blocks/piece`)**：1つ1つの積み木ブロック。

### 2. 一般的な積み木の形（9種類）
| 形 | 比率（幅×高さ） | 用途の例 |
| --- | --- | --- |
| 立方体 (`square`) | 1 × 1 | 壁、土台、文字積み木 |
| 直方体・横 (`rect-h`) | 2 × 1 | レンガ、土台 |
| 柱・縦 (`rect-v`) | 1 × 2 | 塔、門柱、橋脚 |
| 長い板 (`long-bar`) | 3 × 1 | 橋の桁、お城の床 |
| 三角・屋根 (`triangle`) | 2 × 1 | おうちやお城の屋根 |
| 直角三角 (`right-triangle`) | 1 × 1 | スロープ、飾り屋根 |
| 円柱・丸 (`circle`) | 1 × 1 | 太陽、時計、タイヤ |
| 半円・ドーム (`semicircle`) | 2 × 1 | ドーム屋根、橋飾り |
| アーチ・門 (`arch`) | 2 × 1 | 入口、トンネル、アーチ橋 |

### 3. 色・質感・大きさ・回転・焼き印
- **色**：定番12色パレット（ナチュラルウッド、白木、ウォールナット、あか、あお、きいろ等）＋自由なカラーピッカー
- **質感**：木目（ナチュラル） / マット塗装 / パステル調 / クリア（アクリル積み木）
- **大きさ**：S / M / L / XL プリセット ＋ 24px〜120px の細かいサイズ調整 ＋ 横幅倍率（0.5x〜3x）
- **回転**：ツールバーからワンクリックで 0° / 90° / 180° / 270° 回転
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
4. 最初は「🏠 おうち」が自動で組み上がった状態で表示されます。右サイドバーから別のお手本（🏰 おしろ / 🌉 アーチ橋 / 🗼 カラフルタワー）に切り替えたり、積み木をクリックして形・色・大きさ・回転を自由に変えて遊んでください！

### 自動リリース（GitHub Actions）
`v*` 形式のタグ（例：`git tag v1.0.1 && git push origin v1.0.1`）をプッシュすると、[`.github/workflows/release.yml`](.github/workflows/release.yml) が自動で構文チェック・`tsumiki-blocks.zip` のビルドを行い、GitHub Releases へ公開します。

---

## 🛠️ ファイル構成と学習・改造ポイント

WordPress のモダンなブロック開発の基本がすべて詰まっています：

```text
tsumiki-blocks/
├── tsumiki-blocks.php       # プラグイン本体（カスタムカテゴリ登録・register_block_type）
├── assets/
│   ├── js/
│   │   ├── tsumiki-shapes.js # 形・色・SVG描画・お手本プリセット定義
│   │   └── frontend.js       # 公開ページのクリック演出・崩落ギミック
│   └── css/
│       ├── style.css         # 共通スタイル（テーマ・崩落アニメ）
│       └── editor.css        # エディタ専用スタイル
└── blocks/
    ├── stage/               # 親ブロック（InnerBlocks + replaceInnerBlocks）
    ├── row/                 # 横並びコンテナ（orientation: 'horizontal'）
    └── piece/               # 子ブロック（BlockControls + InspectorControls）
```

### 改造アイデア（勉強会・ハンズオン向け）
1. **新しい形を増やしてみよう**：`assets/js/tsumiki-shapes.js` の `SHAPES` 配列と `buildShapeElements()` に「星型」や「台形」を追加してみてください。
2. **オリジナルのお手本を作ろう**：`assets/js/tsumiki-shapes.js` の `PRESETS` に「ロボット」や「電車」のテンプレートを追加してみましょう。
3. **効果音を付けてみよう**：`assets/js/frontend.js` に Web Audio API を少し足すと、積み木をクリックしたときに「コンッ」と木の音を鳴らせます！
