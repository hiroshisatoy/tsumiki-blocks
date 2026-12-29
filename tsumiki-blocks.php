<?php
/**
 * Plugin Name:       Tsumiki Blocks（積み木ブロック）
 * Plugin URI:        https://github.com/hiroshisatoy/tsumiki-blocks
 * Description:       WordPressのブロックエディタで「積み木遊び」ができる、@wordpress/build 採用のネタ＆学習用プラグインです。見えないグリッドに沿って積み木を自由に並べて積み重ねられます。
 * Version:           1.1.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            Tsumiki Makers
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       tsumiki-blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'TSUMIKI_BLOCKS_VERSION', '1.1.0' );
define( 'TSUMIKI_BLOCKS_DIR', plugin_dir_path( __FILE__ ) );
define( 'TSUMIKI_BLOCKS_URL', plugin_dir_url( __FILE__ ) );

// @wordpress/build（wp-build）が自動生成したスクリプト＆スタイル登録ファイルを読み込みます。
if ( file_exists( TSUMIKI_BLOCKS_DIR . 'build/build.php' ) ) {
	require_once TSUMIKI_BLOCKS_DIR . 'build/build.php';
}

/**
 * ブロックインサーターに専用の「積み木ブロック」カテゴリを追加します。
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

	array_unshift( $categories, $tsumiki_category );

	return $categories;
}
add_filter( 'block_categories_all', 'tsumiki_blocks_register_category', 10, 1 );

/**
 * エディタ専用スタイルと2つのカスタムブロック（ステージ / ピース）を登録します。
 *
 * メインのスクリプト（tsumiki-blocks-editor / tsumiki-blocks-frontend）と
 * 共通スタイル（tsumiki-blocks-editor）は build/build.php により自動登録されます。
 */
function tsumiki_blocks_register_blocks() {
	$suffix = ( defined( 'SCRIPT_DEBUG' ) && SCRIPT_DEBUG ) ? '' : '.min';

	wp_register_style(
		'tsumiki-blocks-editor-only',
		TSUMIKI_BLOCKS_URL . 'build/styles/editor/editor' . $suffix . '.css',
		array( 'wp-edit-blocks', 'tsumiki-blocks-editor' ),
		TSUMIKI_BLOCKS_VERSION
	);
	wp_style_add_data( 'tsumiki-blocks-editor-only', 'rtl', 'replace' );
	wp_style_add_data( 'tsumiki-blocks-editor-only', 'suffix', $suffix );

	$block_dirs = array(
		TSUMIKI_BLOCKS_DIR . 'blocks/stage',
		TSUMIKI_BLOCKS_DIR . 'blocks/piece',
	);

	foreach ( $block_dirs as $block_dir ) {
		register_block_type( $block_dir );
	}
}
add_action( 'init', 'tsumiki_blocks_register_blocks' );
