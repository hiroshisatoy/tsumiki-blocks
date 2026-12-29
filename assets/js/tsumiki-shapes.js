/**
 * Tsumiki Blocks - 積み木の形・色・質感・SVG描画・お手本プリセット定義
 *
 * WordPressのブロック開発では、このように共通ロジックを別ファイルに切り出して
 * `wp_register_script` の依存配列に指定すると、複数ブロックから再利用できて便利です。
 */
( function ( window ) {
	'use strict';

	/**
	 * 一般的な積み木の形一覧
	 * unitsW / unitsH は「基尺（1ユニット）」に対する標準の幅・高さの比率です。
	 */
	var SHAPES = [
		{ id: 'square', label: '立方体', short: '□', unitsW: 1, unitsH: 1 },
		{ id: 'rect-h', label: '直方体（横）', short: '▭', unitsW: 2, unitsH: 1 },
		{ id: 'rect-v', label: '直方体（縦）', short: '▯', unitsW: 1, unitsH: 2 },
		{ id: 'long-bar', label: '長い板（横）', short: '━', unitsW: 3, unitsH: 1 },
		{ id: 'long-pillar', label: '長い柱（縦）', short: '┃', unitsW: 1, unitsH: 3 },
		{ id: 'triangle', label: '三角（屋根）', short: '△', unitsW: 2, unitsH: 1 },
		{ id: 'right-triangle-left', label: '直角三角（左）', short: '◢', unitsW: 1, unitsH: 1 },
		{ id: 'right-triangle-right', label: '直角三角（右）', short: '◣', unitsW: 1, unitsH: 1 },
		{ id: 'circle', label: '円柱（丸）', short: '●', unitsW: 1, unitsH: 1 },
		{ id: 'semicircle', label: '半円（ドーム）', short: '◠', unitsW: 2, unitsH: 1 },
		{ id: 'arch', label: 'アーチ（門）', short: '∩', unitsW: 2, unitsH: 1 },
	];

	/**
	 * 定番の積み木カラーパレット
	 */
	var PALETTE = [
		{ name: 'ナチュラルウッド', color: '#E8B87D' },
		{ name: '白木（メープル）', color: '#F3DFC1' },
		{ name: 'ウォールナット', color: '#9C6B49' },
		{ name: 'あか', color: '#E2554B' },
		{ name: 'オレンジ', color: '#F28D35' },
		{ name: 'きいろ', color: '#F2C94C' },
		{ name: 'みどり', color: '#4EA865' },
		{ name: 'みずいろ', color: '#5AC2DC' },
		{ name: 'あお', color: '#3D84C6' },
		{ name: 'むらさき', color: '#8E6CC4' },
		{ name: 'ピンク', color: '#EB7EA6' },
		{ name: 'グレー', color: '#8D99AE' },
	];

	/**
	 * 積み木の基尺（1ユニットあたりの固定サイズ px）とデフォルトグリッドサイズ
	 */
	var BASE_UNIT_PX = 56;
	var DEFAULT_GRID_COLS = 10;
	var DEFAULT_GRID_ROWS = 6;

	/**
	 * 質感（テクスチャ）プリセット
	 */
	var TEXTURES = [
		{ id: 'wood', label: '木目（ナチュラル）' },
		{ id: 'matte', label: 'マット塗装' },
		{ id: 'pastel', label: 'パステル調' },
		{ id: 'acrylic', label: 'クリア（アクリル積み木）' },
	];

	/**
	 * ステージ背景テーマ
	 */
	var STAGE_THEMES = [
		{ id: 'wood-table', label: '木製テーブル' },
		{ id: 'sky-meadow', label: '青空と芝生' },
		{ id: 'playroom', label: 'プレイルーム' },
		{ id: 'grid-mat', label: '設計図マット（方眼）' },
		{ id: 'minimal', label: 'シンプル（白）' },
	];

	/**
	 * ワンクリックで配置できるお手本テンプレート集（見えない2Dグリッド座標: gridX, gridY）
	 * gridX: 左からのマス番号（0〜）
	 * gridY: 床からの高さマス番号（0が床）
	 */
	var PRESETS = {
		house: {
			label: '🏠 おうち',
			description: '三角屋根とアーチ門の定番おうち',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'arch', color: '#E8B87D', gridX: 4, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#F3DFC1', gridX: 4, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#5AC2DC', texture: 'acrylic', label: '窓', gridX: 5, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'triangle', color: '#E2554B', gridX: 4, gridY: 2 } ],
			],
		},
		castle: {
			label: '🏰 おしろ',
			description: '塔とアーチ門がある豪華なお城',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'rect-v', color: '#F3DFC1', gridX: 3, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'arch', color: '#E8B87D', gridX: 4, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-v', color: '#F3DFC1', gridX: 6, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#E8B87D', gridX: 3, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#E8B87D', gridX: 5, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#F3DFC1', gridX: 3, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'semicircle', color: '#F2C94C', gridX: 4, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#F3DFC1', gridX: 6, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'right-triangle-left', color: '#3D84C6', gridX: 3, gridY: 4 } ],
				[ 'tsumiki-blocks/piece', { shape: 'triangle', color: '#E2554B', gridX: 4, gridY: 4 } ],
				[ 'tsumiki-blocks/piece', { shape: 'right-triangle-right', color: '#3D84C6', gridX: 6, gridY: 4 } ],
			],
		},
		bridge: {
			label: '🌉 アーチ橋',
			description: 'スロープとアーチで組んだきれいな橋',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#3D84C6', gridX: 3, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'arch', color: '#F3DFC1', gridX: 4, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#3D84C6', gridX: 6, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'right-triangle-left', color: '#4EA865', gridX: 3, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#E8B87D', gridX: 4, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'right-triangle-right', color: '#4EA865', gridX: 6, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'circle', color: '#F2C94C', gridX: 4, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'circle', color: '#E2554B', gridX: 5, gridY: 2 } ],
			],
		},
		tower: {
			label: '🗼 カラフルタワー',
			description: 'いろんな形を高く積み上げたバランスタワー',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'rect-v', color: '#4EA865', gridX: 3, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'arch', color: '#E2554B', gridX: 4, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-v', color: '#4EA865', gridX: 6, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'long-bar', color: '#F28D35', gridX: 3, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#5AC2DC', label: 'W', gridX: 4, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#8E6CC4', label: 'P', gridX: 5, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'triangle', color: '#EB7EA6', gridX: 4, gridY: 4 } ],
				[ 'tsumiki-blocks/piece', { shape: 'circle', color: '#F2C94C', gridX: 4, gridY: 5 } ],
			],
		},
		robot: {
			label: '🤖 積み木ロボット',
			description: 'ドーム頭とクリアパーツが可愛いロボット',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'rect-v', color: '#8D99AE', gridX: 3, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-v', color: '#8D99AE', gridX: 6, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#3D84C6', gridX: 3, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#3D84C6', gridX: 5, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#E2554B', label: '★', gridX: 4, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#E2554B', label: '★', gridX: 5, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#5AC2DC', texture: 'acrylic', label: '◉', gridX: 4, gridY: 4 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#5AC2DC', texture: 'acrylic', label: '◉', gridX: 5, gridY: 4 } ],
				[ 'tsumiki-blocks/piece', { shape: 'semicircle', color: '#F2C94C', gridX: 4, gridY: 5 } ],
			],
		},
		train: {
			label: '🚂 きかんしゃ',
			description: '円柱の車輪で走るカラフルな機関車',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'circle', color: '#9C6B49', gridX: 3, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'circle', color: '#9C6B49', gridX: 5, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'circle', color: '#9C6B49', gridX: 6, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'right-triangle-left', color: '#F2C94C', gridX: 3, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'long-bar', color: '#E2554B', gridX: 4, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#8D99AE', gridX: 4, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#5AC2DC', texture: 'acrylic', label: '窓', gridX: 6, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'circle', color: '#F3DFC1', texture: 'pastel', gridX: 4, gridY: 3 } ],
			],
		},
		torii: {
			label: '⛩️ 鳥居',
			description: '長い柱を活かした和風の鳥居',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'long-pillar', color: '#E2554B', gridX: 3, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'long-pillar', color: '#E2554B', gridX: 6, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#E2554B', gridX: 3, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#E2554B', gridX: 5, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'long-bar', color: '#E2554B', gridX: 3, gridY: 4 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#E2554B', gridX: 6, gridY: 4 } ],
			],
		},
		tree: {
			label: '🎄 クリスマスツリー',
			description: '三角とスロープで作るツリーの積み木',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#9C6B49', gridX: 4, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#9C6B49', gridX: 5, gridY: 0 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#4EA865', label: '✦', gridX: 3, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#4EA865', label: '✦', gridX: 5, gridY: 1 } ],
				[ 'tsumiki-blocks/piece', { shape: 'right-triangle-left', color: '#4EA865', gridX: 3, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'rect-h', color: '#4EA865', label: '●', gridX: 4, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'right-triangle-right', color: '#4EA865', gridX: 6, gridY: 2 } ],
				[ 'tsumiki-blocks/piece', { shape: 'triangle', color: '#4EA865', gridX: 4, gridY: 3 } ],
				[ 'tsumiki-blocks/piece', { shape: 'circle', color: '#F2C94C', label: '★', gridX: 4, gridY: 4 } ],
			],
		},
		empty: {
			label: '🧹 まっさらから作る',
			description: '立方体1個から自由に積み始めます',
			template: [
				[ 'tsumiki-blocks/piece', { shape: 'square', color: '#E8B87D', gridX: 4, gridY: 0 } ],
			],
		},
	};

	function getShapeMeta( shapeId ) {
		for ( var i = 0; i < SHAPES.length; i++ ) {
			if ( SHAPES[ i ].id === shapeId ) {
				return SHAPES[ i ];
			}
		}
		return SHAPES[ 0 ];
	}

	/**
	 * 16進数カラーを明暗調整するヘルパー（ハイライトや影・木目色の計算用）
	 */
	function adjustHexColor( hex, amount ) {
		if ( ! hex || typeof hex !== 'string' ) {
			return '#E8B87D';
		}
		var clean = hex.replace( '#', '' );
		if ( clean.length === 3 ) {
			clean = clean[ 0 ] + clean[ 0 ] + clean[ 1 ] + clean[ 1 ] + clean[ 2 ] + clean[ 2 ];
		}
		if ( clean.length !== 6 ) {
			return hex;
		}
		var num = parseInt( clean, 16 );
		if ( isNaN( num ) ) {
			return hex;
		}
		var r = Math.min( 255, Math.max( 0, ( ( num >> 16 ) & 255 ) + amount ) );
		var g = Math.min( 255, Math.max( 0, ( ( num >> 8 ) & 255 ) + amount ) );
		var b = Math.min( 255, Math.max( 0, ( num & 255 ) + amount ) );
		return (
			'#' +
			( '0' + r.toString( 16 ) ).slice( -2 ) +
			( '0' + g.toString( 16 ) ).slice( -2 ) +
			( '0' + b.toString( 16 ) ).slice( -2 )
		);
	}

	/**
	 * 形ごとのSVGパス（未回転状態・座標 0..w, 0..h）を生成します。
	 *
	 * ポイント: WordPressのブロックバリデーション（save結果の一致チェック）で
	 * エラーにならないよう、ランダム値やDOM IDを使わない純粋なSVG要素だけで描画します。
	 */
	function buildShapeElements( el, shapeId, w, h, color, texture ) {
		var isAcrylic = texture === 'acrylic';
		var isPastel = texture === 'pastel';
		var isWood = texture === 'wood';

		var baseFill = isPastel ? adjustHexColor( color, 34 ) : color;
		var strokeColor = adjustHexColor( baseFill, -38 );
		var highlightColor = 'rgba(255,255,255,' + ( isAcrylic ? '0.52' : '0.32' ) + ')';
		var shadowColor = 'rgba(0,0,0,' + ( isAcrylic ? '0.12' : '0.16' ) + ')';
		var grainColor = adjustHexColor( baseFill, -24 );
		var fillOpacity = isAcrylic ? 0.68 : 1;

		var r = Math.min( 6, Math.min( w, h ) * 0.1 );
		var pad = 1.5;
		var iw = w - pad * 2;
		var ih = h - pad * 2;

		var nodes = [];

		// 1. 本体・ハイライト・影
		if ( shapeId === 'square' || shapeId === 'rect-h' || shapeId === 'rect-v' || shapeId === 'long-bar' || shapeId === 'long-pillar' ) {
			nodes.push(
				el( 'rect', {
					key: 'body',
					x: pad,
					y: pad,
					width: iw,
					height: ih,
					rx: r,
					ry: r,
					fill: baseFill,
					fillOpacity: fillOpacity,
					stroke: strokeColor,
					strokeWidth: 1.5,
				} )
			);
			// 上辺・左辺の面取りハイライト
			nodes.push(
				el( 'path', {
					key: 'hi',
					d: 'M ' + ( pad + r ) + ' ' + ( pad + 2 ) + ' L ' + ( w - pad - r ) + ' ' + ( pad + 2 ) +
						' M ' + ( pad + 2 ) + ' ' + ( pad + r ) + ' L ' + ( pad + 2 ) + ' ' + ( h - pad - r ),
					stroke: highlightColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			// 下辺・右辺のシャドウ
			nodes.push(
				el( 'path', {
					key: 'sh',
					d: 'M ' + ( pad + r ) + ' ' + ( h - pad - 2 ) + ' L ' + ( w - pad - r ) + ' ' + ( h - pad - 2 ) +
						' M ' + ( w - pad - 2 ) + ' ' + ( pad + r ) + ' L ' + ( w - pad - 2 ) + ' ' + ( h - pad - r ),
					stroke: shadowColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			// 木目ライン
			if ( isWood ) {
				var lines = Math.max( 2, Math.floor( h / 18 ) );
				for ( var i = 1; i <= lines; i++ ) {
					var ly = pad + ( ih / ( lines + 1 ) ) * i;
					nodes.push(
						el( 'path', {
							key: 'grain-' + i,
							d: 'M ' + ( pad + 5 ) + ' ' + ly.toFixed( 1 ) +
								' Q ' + ( w * 0.35 ).toFixed( 1 ) + ' ' + ( ly - 2.5 ).toFixed( 1 ) +
								' ' + ( w * 0.65 ).toFixed( 1 ) + ' ' + ( ly + 2 ).toFixed( 1 ) +
								' T ' + ( w - pad - 5 ) + ' ' + ly.toFixed( 1 ),
							stroke: grainColor,
							strokeOpacity: 0.35,
							strokeWidth: 1.2,
							fill: 'none',
						} )
					);
				}
			}
		} else if ( shapeId === 'triangle' ) {
			var triPath =
				'M ' + ( w / 2 ).toFixed( 1 ) + ' ' + ( pad + 1 ) +
				' L ' + ( w - pad - 1 ) + ' ' + ( h - pad ) +
				' L ' + ( pad + 1 ) + ' ' + ( h - pad ) + ' Z';
			nodes.push(
				el( 'path', {
					key: 'body',
					d: triPath,
					fill: baseFill,
					fillOpacity: fillOpacity,
					stroke: strokeColor,
					strokeWidth: 1.5,
					strokeLinejoin: 'round',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'hi',
					d: 'M ' + ( w / 2 ).toFixed( 1 ) + ' ' + ( pad + 5 ) + ' L ' + ( pad + 6 ) + ' ' + ( h - pad - 3 ),
					stroke: highlightColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'sh',
					d: 'M ' + ( pad + 6 ) + ' ' + ( h - pad - 2.5 ) + ' L ' + ( w - pad - 6 ) + ' ' + ( h - pad - 2.5 ),
					stroke: shadowColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			if ( isWood ) {
				nodes.push(
					el( 'path', {
						key: 'grain-1',
						d: 'M ' + ( w * 0.28 ).toFixed( 1 ) + ' ' + ( h * 0.62 ).toFixed( 1 ) +
							' Q ' + ( w * 0.5 ).toFixed( 1 ) + ' ' + ( h * 0.58 ).toFixed( 1 ) +
							' ' + ( w * 0.72 ).toFixed( 1 ) + ' ' + ( h * 0.62 ).toFixed( 1 ),
						stroke: grainColor,
						strokeOpacity: 0.35,
						strokeWidth: 1.2,
						fill: 'none',
					} )
				);
				nodes.push(
					el( 'path', {
						key: 'grain-2',
						d: 'M ' + ( w * 0.16 ).toFixed( 1 ) + ' ' + ( h * 0.8 ).toFixed( 1 ) +
							' Q ' + ( w * 0.5 ).toFixed( 1 ) + ' ' + ( h * 0.84 ).toFixed( 1 ) +
							' ' + ( w * 0.84 ).toFixed( 1 ) + ' ' + ( h * 0.8 ).toFixed( 1 ),
						stroke: grainColor,
						strokeOpacity: 0.35,
						strokeWidth: 1.2,
						fill: 'none',
					} )
				);
			}
		} else if ( shapeId === 'right-triangle-left' ) {
			var rtlPath =
				'M ' + ( w - pad ) + ' ' + pad +
				' L ' + ( w - pad ) + ' ' + ( h - pad ) +
				' L ' + pad + ' ' + ( h - pad ) + ' Z';
			nodes.push(
				el( 'path', {
					key: 'body',
					d: rtlPath,
					fill: baseFill,
					fillOpacity: fillOpacity,
					stroke: strokeColor,
					strokeWidth: 1.5,
					strokeLinejoin: 'round',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'hi',
					d: 'M ' + ( w - pad - 4 ) + ' ' + ( pad + 5 ) + ' L ' + ( pad + 5 ) + ' ' + ( h - pad - 4 ),
					stroke: highlightColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'sh',
					d: 'M ' + ( pad + 6 ) + ' ' + ( h - pad - 2.5 ) + ' L ' + ( w - pad - 4 ) + ' ' + ( h - pad - 2.5 ),
					stroke: shadowColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			if ( isWood ) {
				nodes.push(
					el( 'path', {
						key: 'grain-1',
						d: 'M ' + ( w * 0.36 ).toFixed( 1 ) + ' ' + ( h * 0.72 ).toFixed( 1 ) +
							' Q ' + ( w * 0.65 ).toFixed( 1 ) + ' ' + ( h * 0.69 ).toFixed( 1 ) +
							' ' + ( w - pad - 5 ) + ' ' + ( h * 0.72 ).toFixed( 1 ),
						stroke: grainColor,
						strokeOpacity: 0.35,
						strokeWidth: 1.2,
						fill: 'none',
					} )
				);
			}
		} else if ( shapeId === 'right-triangle-right' || shapeId === 'right-triangle' ) {
			var rtPath =
				'M ' + pad + ' ' + pad +
				' L ' + ( w - pad ) + ' ' + ( h - pad ) +
				' L ' + pad + ' ' + ( h - pad ) + ' Z';
			nodes.push(
				el( 'path', {
					key: 'body',
					d: rtPath,
					fill: baseFill,
					fillOpacity: fillOpacity,
					stroke: strokeColor,
					strokeWidth: 1.5,
					strokeLinejoin: 'round',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'hi',
					d: 'M ' + ( pad + 2.5 ) + ' ' + ( pad + 6 ) + ' L ' + ( pad + 2.5 ) + ' ' + ( h - pad - 4 ),
					stroke: highlightColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'sh',
					d: 'M ' + ( pad + 4 ) + ' ' + ( h - pad - 2.5 ) + ' L ' + ( w - pad - 6 ) + ' ' + ( h - pad - 2.5 ),
					stroke: shadowColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			if ( isWood ) {
				nodes.push(
					el( 'path', {
						key: 'grain-1',
						d: 'M ' + ( pad + 5 ) + ' ' + ( h * 0.72 ).toFixed( 1 ) +
							' Q ' + ( w * 0.35 ).toFixed( 1 ) + ' ' + ( h * 0.69 ).toFixed( 1 ) +
							' ' + ( w * 0.64 ).toFixed( 1 ) + ' ' + ( h * 0.72 ).toFixed( 1 ),
						stroke: grainColor,
						strokeOpacity: 0.35,
						strokeWidth: 1.2,
						fill: 'none',
					} )
				);
			}
		} else if ( shapeId === 'circle' ) {
			var cx = w / 2;
			var cy = h / 2;
			var rx = Math.max( 4, iw / 2 );
			var ry = Math.max( 4, ih / 2 );
			nodes.push(
				el( 'ellipse', {
					key: 'body',
					cx: cx,
					cy: cy,
					rx: rx,
					ry: ry,
					fill: baseFill,
					fillOpacity: fillOpacity,
					stroke: strokeColor,
					strokeWidth: 1.5,
				} )
			);
			// 左上の光沢アーク
			nodes.push(
				el( 'path', {
					key: 'hi',
					d: 'M ' + ( cx - rx * 0.55 ).toFixed( 1 ) + ' ' + ( cy - ry * 0.45 ).toFixed( 1 ) +
						' A ' + ( rx * 0.7 ).toFixed( 1 ) + ' ' + ( ry * 0.7 ).toFixed( 1 ) +
						' 0 0 1 ' + ( cx + rx * 0.35 ).toFixed( 1 ) + ' ' + ( cy - ry * 0.62 ).toFixed( 1 ),
					stroke: highlightColor,
					strokeWidth: 3.5,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			if ( isWood ) {
				// 年輪風の繊細なリング
				nodes.push(
					el( 'ellipse', {
						key: 'ring-1',
						cx: cx,
						cy: cy,
						rx: ( rx * 0.62 ).toFixed( 1 ),
						ry: ( ry * 0.62 ).toFixed( 1 ),
						stroke: grainColor,
						strokeOpacity: 0.3,
						strokeWidth: 1.1,
						fill: 'none',
					} )
				);
				nodes.push(
					el( 'ellipse', {
						key: 'ring-2',
						cx: cx,
						cy: cy,
						rx: ( rx * 0.3 ).toFixed( 1 ),
						ry: ( ry * 0.3 ).toFixed( 1 ),
						stroke: grainColor,
						strokeOpacity: 0.25,
						strokeWidth: 1.1,
						fill: 'none',
					} )
				);
			}
		} else if ( shapeId === 'semicircle' ) {
			var srx = iw / 2;
			var sry = ih;
			var semiPath =
				'M ' + pad + ' ' + ( h - pad ) +
				' A ' + srx.toFixed( 1 ) + ' ' + sry.toFixed( 1 ) + ' 0 0 1 ' + ( w - pad ) + ' ' + ( h - pad ) +
				' Z';
			nodes.push(
				el( 'path', {
					key: 'body',
					d: semiPath,
					fill: baseFill,
					fillOpacity: fillOpacity,
					stroke: strokeColor,
					strokeWidth: 1.5,
					strokeLinejoin: 'round',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'hi',
					d: 'M ' + ( pad + srx * 0.25 ).toFixed( 1 ) + ' ' + ( h - pad - sry * 0.55 ).toFixed( 1 ) +
						' A ' + ( srx * 0.8 ).toFixed( 1 ) + ' ' + ( sry * 0.8 ).toFixed( 1 ) +
						' 0 0 1 ' + ( w / 2 + srx * 0.25 ).toFixed( 1 ) + ' ' + ( pad + sry * 0.14 ).toFixed( 1 ),
					stroke: highlightColor,
					strokeWidth: 3.2,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'sh',
					d: 'M ' + ( pad + 5 ) + ' ' + ( h - pad - 2.5 ) + ' L ' + ( w - pad - 5 ) + ' ' + ( h - pad - 2.5 ),
					stroke: shadowColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			if ( isWood ) {
				nodes.push(
					el( 'path', {
						key: 'grain-1',
						d: 'M ' + ( pad + iw * 0.14 ).toFixed( 1 ) + ' ' + ( h - pad - ih * 0.32 ).toFixed( 1 ) +
							' Q ' + ( w / 2 ).toFixed( 1 ) + ' ' + ( h - pad - ih * 0.42 ).toFixed( 1 ) +
							' ' + ( w - pad - iw * 0.14 ).toFixed( 1 ) + ' ' + ( h - pad - ih * 0.32 ).toFixed( 1 ),
						stroke: grainColor,
						strokeOpacity: 0.35,
						strokeWidth: 1.2,
						fill: 'none',
					} )
				);
			}
		} else if ( shapeId === 'arch' ) {
			// 下側の中央が半円にくり抜かれたアーチ（門）
			var pillarW = iw * 0.24;
			var holeR = ( iw - pillarW * 2 ) / 2;
			var holeH = Math.min( ih * 0.62, holeR );
			var archPath =
				'M ' + ( pad + r ) + ' ' + pad +
				' L ' + ( w - pad - r ) + ' ' + pad +
				' Q ' + ( w - pad ) + ' ' + pad + ' ' + ( w - pad ) + ' ' + ( pad + r ) +
				' L ' + ( w - pad ) + ' ' + ( h - pad ) +
				' L ' + ( w - pad - pillarW ).toFixed( 1 ) + ' ' + ( h - pad ) +
				' A ' + holeR.toFixed( 1 ) + ' ' + holeH.toFixed( 1 ) + ' 0 0 0 ' + ( pad + pillarW ).toFixed( 1 ) + ' ' + ( h - pad ) +
				' L ' + pad + ' ' + ( h - pad ) +
				' L ' + pad + ' ' + ( pad + r ) +
				' Q ' + pad + ' ' + pad + ' ' + ( pad + r ) + ' ' + pad + ' Z';
			nodes.push(
				el( 'path', {
					key: 'body',
					d: archPath,
					fill: baseFill,
					fillOpacity: fillOpacity,
					stroke: strokeColor,
					strokeWidth: 1.5,
					strokeLinejoin: 'round',
				} )
			);
			nodes.push(
				el( 'path', {
					key: 'hi',
					d: 'M ' + ( pad + r ) + ' ' + ( pad + 2.5 ) + ' L ' + ( w - pad - r ) + ' ' + ( pad + 2.5 ),
					stroke: highlightColor,
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
			if ( isWood ) {
				nodes.push(
					el( 'path', {
						key: 'grain-1',
						d: 'M ' + ( pad + 6 ) + ' ' + ( pad + ih * 0.22 ).toFixed( 1 ) +
							' Q ' + ( w / 2 ).toFixed( 1 ) + ' ' + ( pad + ih * 0.16 ).toFixed( 1 ) +
							' ' + ( w - pad - 6 ) + ' ' + ( pad + ih * 0.22 ).toFixed( 1 ),
						stroke: grainColor,
						strokeOpacity: 0.35,
						strokeWidth: 1.2,
						fill: 'none',
					} )
				);
			}
		}

		// アクリル積み木の場合は斜めのツヤ反射を追加
		if ( isAcrylic ) {
			nodes.push(
				el( 'path', {
					key: 'gloss',
					d: 'M ' + ( w * 0.22 ).toFixed( 1 ) + ' ' + ( h * 0.16 ).toFixed( 1 ) +
						' L ' + ( w * 0.38 ).toFixed( 1 ) + ' ' + ( h * 0.32 ).toFixed( 1 ),
					stroke: 'rgba(255,255,255,0.65)',
					strokeWidth: 3,
					strokeLinecap: 'round',
					fill: 'none',
				} )
			);
		}

		return nodes;
	}

	/**
	 * 積み木ピースのSVG要素を生成するメイン関数（edit と save の両方で利用）
	 */
	function renderTsumikiSvg( el, attrs ) {
		var shapeId = attrs.shape || 'square';
		var color = attrs.color || '#E8B87D';
		var texture = attrs.texture || 'wood';
		var label = attrs.label || '';

		var meta = getShapeMeta( shapeId );
		var outW = Math.round( meta.unitsW * BASE_UNIT_PX );
		var outH = Math.round( meta.unitsH * BASE_UNIT_PX );

		var shapeChildren = buildShapeElements( el, shapeId, outW, outH, color, texture );
		var svgChildren = [ el( 'g', { key: 'shape' }, shapeChildren ) ];

		// 焼き印・ラベル（任意）
		if ( label ) {
			var labelX = outW / 2;
			var labelY = outH / 2;
			if ( shapeId === 'triangle' ) {
				labelY = outH * 0.68;
			} else if ( shapeId === 'right-triangle-left' ) {
				labelX = outW * 0.64;
				labelY = outH * 0.68;
			} else if ( shapeId === 'right-triangle-right' || shapeId === 'right-triangle' ) {
				labelX = outW * 0.36;
				labelY = outH * 0.68;
			} else if ( shapeId === 'semicircle' ) {
				labelY = outH * 0.65;
			} else if ( shapeId === 'arch' ) {
				labelY = outH * 0.27;
			}
			var fontSize = Math.max( 11, Math.min( 26, Math.round( Math.min( outW, outH ) * 0.34 ) ) );
			svgChildren.push(
				el(
					'text',
					{
						key: 'label',
						x: labelX.toFixed( 1 ),
						y: labelY.toFixed( 1 ),
						textAnchor: 'middle',
						dominantBaseline: 'central',
						fontSize: fontSize,
						fontWeight: '700',
						fill: 'rgba(55, 35, 20, 0.72)',
						style: { pointerEvents: 'none', userSelect: 'none' },
					},
					label
				)
			);
		}

		return el(
			'svg',
			{
				className: 'tsumiki-piece__svg',
				width: outW,
				height: outH,
				viewBox: '0 0 ' + outW + ' ' + outH,
				preserveAspectRatio: 'xMidYMid meet',
				style: {
					width: outW + 'px',
					height: outH + 'px',
					aspectRatio: outW + ' / ' + outH,
				},
				role: 'img',
				'aria-label': meta.label + ( label ? '（' + label + '）' : '' ),
				xmlns: 'http://www.w3.org/2000/svg',
			},
			svgChildren
		);
	}

	/**
	 * ブロックインサーター用の小さなカスタムアイコンSVG（積み木の絵）
	 */
	function renderBlockIcon( el, variant ) {
		if ( variant === 'stage' ) {
			return el(
				'svg',
				{ width: 24, height: 24, viewBox: '0 0 24 24', xmlns: 'http://www.w3.org/2000/svg' },
				el( 'polygon', { points: '12,3 20,10 4,10', fill: '#E2554B' } ),
				el( 'rect', { x: 5, y: 11, width: 6, height: 7, rx: 1, fill: '#E8B87D' } ),
				el( 'rect', { x: 13, y: 11, width: 6, height: 7, rx: 1, fill: '#3D84C6' } ),
				el( 'rect', { x: 2, y: 19, width: 20, height: 3, rx: 1, fill: '#9C6B49' } )
			);
		}
		if ( variant === 'row' ) {
			return el(
				'svg',
				{ width: 24, height: 24, viewBox: '0 0 24 24', xmlns: 'http://www.w3.org/2000/svg' },
				el( 'rect', { x: 2, y: 8, width: 6, height: 8, rx: 1, fill: '#E8B87D' } ),
				el( 'rect', { x: 9, y: 8, width: 6, height: 8, rx: 1, fill: '#F2C94C' } ),
				el( 'rect', { x: 16, y: 8, width: 6, height: 8, rx: 1, fill: '#4EA865' } )
			);
		}
		return el(
			'svg',
			{ width: 24, height: 24, viewBox: '0 0 24 24', xmlns: 'http://www.w3.org/2000/svg' },
			el( 'rect', { x: 4, y: 4, width: 16, height: 16, rx: 2.5, fill: '#E8B87D', stroke: '#9C6B49', strokeWidth: 1.5 } ),
			el( 'line', { x1: 7, y1: 10, x2: 17, y2: 10, stroke: '#9C6B49', strokeOpacity: 0.4, strokeWidth: 1.5 } ),
			el( 'line', { x1: 7, y1: 14, x2: 17, y2: 14, stroke: '#9C6B49', strokeOpacity: 0.4, strokeWidth: 1.5 } )
		);
	}

	/**
	 * 2Dグリッド配置ロジック
	 * - 見えないグリッド (cols x rows, 1マス = BASE_UNIT_PX) に沿って配置
	 * - 下にブロックが1マスでもあれば上に重ねられる（空中に浮く位置は支えのある高さへ自動着地）
	 */
	function rectsOverlap( ax, ay, aw, ah, bx, by, bw, bh ) {
		return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
	}

	function hasCollision( others, x, y, w, h ) {
		for ( var i = 0; i < others.length; i++ ) {
			var o = others[ i ];
			if ( rectsOverlap( x, y, w, h, o.x, o.y, o.w, o.h ) ) {
				return true;
			}
		}
		return false;
	}

	/**
	 * (x, y) の位置に幅 w の積み木を支えるものがあるか判定します。
	 * - y === 0（床）なら常に true
	 * - そうでなければ、ちょうど下面 (o.y + o.h === y) に接し、横幅が1マスでも重なる他ブロックがあれば true
	 */
	function hasSupport( others, x, y, w ) {
		if ( y <= 0 ) {
			return true;
		}
		for ( var i = 0; i < others.length; i++ ) {
			var o = others[ i ];
			if ( o.y + o.h === y && x < o.x + o.w && x + w > o.x ) {
				return true;
			}
		}
		return false;
	}

	function canPlaceAt( others, x, y, w, h, cols, rows ) {
		if ( x < 0 || y < 0 || x + w > cols || y + h > rows ) {
			return false;
		}
		if ( hasCollision( others, x, y, w, h ) ) {
			return false;
		}
		return hasSupport( others, x, y, w );
	}

	/**
	 * 希望グリッド座標 (targetX, targetY) に対し、ルールを満たす着地先 { x, y } を解決します。
	 * - 空いている空中を指定した場合: 下方向に探して最初に支えがある高さ（床または他ブロックの上）に着地
	 * - 既存ブロックと重なる位置を指定した場合: 上方向に探して最初に重ならず支えがある高さに重ねる
	 * - どうしても置けない場合は null を返す
	 */
	function resolvePlacement( others, targetX, targetY, w, h, cols, rows ) {
		var x = Math.max( 0, Math.min( cols - w, Math.round( targetX ) ) );
		var ty = Math.max( 0, Math.min( rows - h, Math.round( targetY ) ) );

		if ( ! hasCollision( others, x, ty, w, h ) ) {
			// 空きスペースなら、下に支えがある高さまで落とす
			for ( var yDown = ty; yDown >= 0; yDown-- ) {
				if ( hasCollision( others, x, yDown, w, h ) ) {
					break;
				}
				if ( hasSupport( others, x, yDown, w ) ) {
					return { x: x, y: yDown };
				}
			}
		}

		// 既存ブロックにぶつかる場合、その上方向に積める位置を探す
		for ( var yUp = ty; yUp <= rows - h; yUp++ ) {
			if ( canPlaceAt( others, x, yUp, w, h, cols, rows ) ) {
				return { x: x, y: yUp };
			}
		}

		// 念のため下方向全体も探す
		for ( var yAlt = ty - 1; yAlt >= 0; yAlt-- ) {
			if ( canPlaceAt( others, x, yAlt, w, h, cols, rows ) ) {
				return { x: x, y: yAlt };
			}
		}

		return null;
	}

	/**
	 * 新しい積み木を追加するときの空き位置をステージ中央付近から探します。
	 */
	function findNextOpenSpot( others, w, h, cols, rows ) {
		var center = Math.floor( ( cols - w ) / 2 );
		var xOrder = [ center ];
		for ( var d = 1; d < cols; d++ ) {
			if ( center + d <= cols - w ) {
				xOrder.push( center + d );
			}
			if ( center - d >= 0 ) {
				xOrder.push( center - d );
			}
		}
		// まず床（y=0）で空いている場所を優先
		for ( var i = 0; i < xOrder.length; i++ ) {
			if ( canPlaceAt( others, xOrder[ i ], 0, w, h, cols, rows ) ) {
				return { x: xOrder[ i ], y: 0 };
			}
		}
		// 床がいっぱいなら中央付近から上に積める場所を探す
		for ( var j = 0; j < xOrder.length; j++ ) {
			var res = resolvePlacement( others, xOrder[ j ], 0, w, h, cols, rows );
			if ( res ) {
				return res;
			}
		}
		return { x: 0, y: 0 };
	}

	/**
	 * ブロックが移動・削除されたあと、下に支えがなくなった浮遊ブロックを自然な高さまで落とします。
	 * @param {Array<{id:string,x:number,y:number,w:number,h:number}>} items
	 * @return {Object} clientId -> { x, y } の変更マップ（変更があったもののみ）
	 */
	function settleAllPieces( items, cols, rows ) {
		var sorted = items.slice().sort( function ( a, b ) {
			return a.y - b.y || a.x - b.x;
		} );
		var placed = [];
		var updates = {};

		for ( var i = 0; i < sorted.length; i++ ) {
			var item = sorted[ i ];
			var nextX = Math.max( 0, Math.min( cols - item.w, item.x ) );
			var nextY = Math.max( 0, Math.min( rows - item.h, item.y ) );

			if ( ! canPlaceAt( placed, nextX, nextY, item.w, item.h, cols, rows ) ) {
				var resolved = resolvePlacement( placed, nextX, nextY, item.w, item.h, cols, rows );
				if ( resolved ) {
					nextX = resolved.x;
					nextY = resolved.y;
				}
			}

			placed.push( { id: item.id, x: nextX, y: nextY, w: item.w, h: item.h } );
			if ( nextX !== item.x || nextY !== item.y ) {
				updates[ item.id ] = { gridX: nextX, gridY: nextY };
			}
		}
		return updates;
	}

	window.TsumikiBlocksLib = {
		BASE_UNIT_PX: BASE_UNIT_PX,
		DEFAULT_GRID_COLS: DEFAULT_GRID_COLS,
		DEFAULT_GRID_ROWS: DEFAULT_GRID_ROWS,
		SHAPES: SHAPES,
		PALETTE: PALETTE,
		TEXTURES: TEXTURES,
		STAGE_THEMES: STAGE_THEMES,
		PRESETS: PRESETS,
		getShapeMeta: getShapeMeta,
		renderTsumikiSvg: renderTsumikiSvg,
		renderBlockIcon: renderBlockIcon,
		hasSupport: hasSupport,
		canPlaceAt: canPlaceAt,
		resolvePlacement: resolvePlacement,
		findNextOpenSpot: findNextOpenSpot,
		settleAllPieces: settleAllPieces,
	};
} )( window );
