<?php
/**
 * Plugin Name:       Tsumiki Blocks（積み木ブロック）
 * Plugin URI:        https://github.com/hiroshisatoy/tsumiki-blocks
 * Description:       WordPressのブロックエディタで「積み木遊び」ができる、遊び心あふれるネタ＆学習用プラグインです。いろいろな形・色・大きさの積み木を並べて積み重ねて、おうちやお城を作れます。
 * Version:           1.0.0
 * Requires at least: 6.2
 * Requires PHP:      7.4
 * Author:            Tsumiki Makers
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       tsumiki-blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'TSUMIKI_BLOCKS_VERSION', '1.0.0' );
define( 'TSUMIKI_BLOCKS_DIR', plugin_dir_path( __FILE__ ) );
define( 'TSUMIKI_BLOCKS_URL', plugin_dir_url( __FILE__ ) );

/**
 * ブロックインサーターに専用の「積み木ブロック」カテゴリを追加します。
 *
 * WordPressのフィルターフック `block_categories_all` を使うことで、
 * 自分だけのオリジナルカテゴリを一番上に表示できます。
 *
 * @param array[] $categories 既存のブロックカテゴリ一覧。
 * @return array[] 更新後のカテゴリ一覧。
 */
function tsumiki_blocks_register_category( $categories ) {
	$tsumiki_category = array(
		'slug'  => 'tsumiki-blocks',
		'title' => __( '積み木ブロック (Tsumiki)', 'tsumiki-blocks' ),
		'icon'  => null,
	);

	// 遊びやすくするため、カテゴリ一覧の先頭に追加します。
	array_unshift( $categories, $tsumiki_category );

	return $categories;
}
add_filter( 'block_categories_all', 'tsumiki_blocks_register_category', 10, 1 );

/**
 * スクリプト・スタイルを登録し、3つのカスタムブロック（ステージ / 段 / ピース）を登録します。
 *
 * ビルドツール（Webpack / wp-scripts）を使わない構成にしているため、
 * PHP・JS・CSSを書き換えてブラウザをリロードするだけで即座に動きを試せます。
 */
function tsumiki_blocks_register_blocks() {
	// 1. 共通スタイル（フロントエンドとエディタの両方で読み込み）
	wp_register_style(
		'tsumiki-blocks-style',
		TSUMIKI_BLOCKS_URL . 'assets/css/style.css',
		array(),
		TSUMIKI_BLOCKS_VERSION
	);

	// 2. エディタ専用スタイル（選択枠やパレットの見た目調整）
	wp_register_style(
		'tsumiki-blocks-editor-style',
		TSUMIKI_BLOCKS_URL . 'assets/css/editor.css',
		array( 'wp-edit-blocks', 'tsumiki-blocks-style' ),
		TSUMIKI_BLOCKS_VERSION
	);

	// 3. 積み木の形・色・SVG生成ロジック（共通モジュール）
	wp_register_script(
		'tsumiki-blocks-shapes',
		TSUMIKI_BLOCKS_URL . 'assets/js/tsumiki-shapes.js',
		array( 'wp-element' ),
		TSUMIKI_BLOCKS_VERSION,
		true
	);

	// 4. 各ブロックのエディタ用スクリプト
	wp_register_script(
		'tsumiki-blocks-piece-editor',
		TSUMIKI_BLOCKS_URL . 'blocks/piece/index.js',
		array(
			'wp-blocks',
			'wp-element',
			'wp-block-editor',
			'wp-components',
			'wp-i18n',
			'tsumiki-blocks-shapes',
		),
		TSUMIKI_BLOCKS_VERSION,
		true
	);

	wp_register_script(
		'tsumiki-blocks-row-editor',
		TSUMIKI_BLOCKS_URL . 'blocks/row/index.js',
		array(
			'wp-blocks',
			'wp-element',
			'wp-block-editor',
			'wp-components',
			'wp-i18n',
			'tsumiki-blocks-shapes',
		),
		TSUMIKI_BLOCKS_VERSION,
		true
	);

	wp_register_script(
		'tsumiki-blocks-stage-editor',
		TSUMIKI_BLOCKS_URL . 'blocks/stage/index.js',
		array(
			'wp-blocks',
			'wp-element',
			'wp-block-editor',
			'wp-components',
			'wp-data',
			'wp-i18n',
			'tsumiki-blocks-shapes',
		),
		TSUMIKI_BLOCKS_VERSION,
		true
	);

	// 5. フロントエンド用インタラクション（クリックで揺れる・崩すギミック）
	wp_register_script(
		'tsumiki-blocks-frontend',
		TSUMIKI_BLOCKS_URL . 'assets/js/frontend.js',
		array(),
		TSUMIKI_BLOCKS_VERSION,
		true
	);

	// 6. block.json を読み込んで各ブロックを登録
	$block_dirs = array(
		TSUMIKI_BLOCKS_DIR . 'blocks/stage',
		TSUMIKI_BLOCKS_DIR . 'blocks/row',
		TSUMIKI_BLOCKS_DIR . 'blocks/piece',
	);

	foreach ( $block_dirs as $block_dir ) {
		register_block_type( $block_dir );
	}
}
add_action( 'init', 'tsumiki_blocks_register_blocks' );
