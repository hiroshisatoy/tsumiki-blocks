/**
 * ブロック: 積み木ピース (tsumiki-blocks/piece)
 *
 * 見えない2Dグリッド座標 (gridX, gridY) に絶対配置される積み木ブロックです。
 * - ドラッグ＆ドロップ、ステージクリック、ツールバーの矢印ボタンで自由に配置
 * - 下にブロックが1マスでもあれば上に重ねられ、なければ床へ着地します
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var registerBlockType = wp.blocks.registerBlockType;
	var blockEditor = wp.blockEditor;
	var useBlockProps = blockEditor.useBlockProps;
	var InspectorControls = blockEditor.InspectorControls;
	var BlockControls = blockEditor.BlockControls;
	var components = wp.components;
	var PanelBody = components.PanelBody;
	var Button = components.Button;
	var SelectControl = components.SelectControl;
	var TextControl = components.TextControl;
	var ColorPalette = components.ColorPalette;
	var ToolbarGroup = components.ToolbarGroup;
	var ToolbarButton = components.ToolbarButton;
	var useSelect = wp.data.useSelect;

	var lib = window.TsumikiBlocksLib;
	var UNIT = lib.BASE_UNIT_PX;

	function getSiblingItems( select, clientId ) {
		var store = select( 'core/block-editor' );
		var rootId = store.getBlockRootClientId( clientId );
		if ( ! rootId ) {
			return [];
		}
		var parent = store.getBlock( rootId );
		if ( ! parent || ! parent.innerBlocks ) {
			return [];
		}
		return parent.innerBlocks
			.filter( function ( b ) {
				return b && b.name === 'tsumiki-blocks/piece' && b.clientId !== clientId;
			} )
			.map( function ( b ) {
				var meta = lib.getShapeMeta( b.attributes.shape );
				return {
					id: b.clientId,
					x: Number( b.attributes.gridX ) || 0,
					y: Number( b.attributes.gridY ) || 0,
					w: meta.unitsW,
					h: meta.unitsH,
				};
			} );
	}

	registerBlockType( 'tsumiki-blocks/piece', {
		icon: lib.renderBlockIcon( el, 'piece' ),

		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;
			var clientId = props.clientId;
			var context = props.context || {};

			var shape = attributes.shape || 'square';
			var color = attributes.color || '#E8B87D';
			var texture = attributes.texture || 'wood';
			var label = attributes.label || '';
			var gridX = Number( attributes.gridX ) || 0;
			var gridY = Number( attributes.gridY ) || 0;

			var gridCols = Number( context[ 'tsumiki-blocks/gridCols' ] ) || lib.DEFAULT_GRID_COLS;
			var gridRows = Number( context[ 'tsumiki-blocks/gridRows' ] ) || lib.DEFAULT_GRID_ROWS;

			var meta = lib.getShapeMeta( shape );

			var siblings = useSelect(
				function ( select ) {
					return getSiblingItems( select, clientId );
				},
				[ clientId ]
			);

			function moveTo( targetX, targetY, overrideShape ) {
				var nextMeta = overrideShape ? lib.getShapeMeta( overrideShape ) : meta;
				var resolved = lib.resolvePlacement(
					siblings,
					targetX,
					targetY,
					nextMeta.unitsW,
					nextMeta.unitsH,
					gridCols,
					gridRows
				);
				if ( resolved ) {
					var patch = { gridX: resolved.x, gridY: resolved.y };
					if ( overrideShape ) {
						patch.shape = overrideShape;
					}
					setAttributes( patch );
				} else if ( overrideShape ) {
					setAttributes( { shape: overrideShape } );
				}
			}

			function nudge( dx, dy ) {
				moveTo( gridX + dx, gridY + dy );
			}

			// ドラッグで見えないグリッドに沿って自由に配置
			function handleMouseDown( e ) {
				if ( e.button !== 0 ) {
					return;
				}
				var pieceEl = e.currentTarget;
				var canvasEl = pieceEl && pieceEl.closest ? pieceEl.closest( '.tsumiki-stage__canvas' ) : null;
				if ( ! canvasEl ) {
					return;
				}
				var startX = e.clientX;
				var startY = e.clientY;
				var dragging = false;
				var lastX = gridX;
				var lastY = gridY;

				function onMouseMove( moveEvent ) {
					if ( ! dragging ) {
						if ( Math.abs( moveEvent.clientX - startX ) < 5 && Math.abs( moveEvent.clientY - startY ) < 5 ) {
							return;
						}
						dragging = true;
						pieceEl.classList.add( 'is-dragging' );
					}
					moveEvent.preventDefault();
					var rect = canvasEl.getBoundingClientRect();
					var relX = moveEvent.clientX - rect.left;
					var relYFromBottom = rect.bottom - moveEvent.clientY;
					var tx = Math.floor( ( relX - ( meta.unitsW * UNIT ) / 2 ) / UNIT + 0.5 );
					var ty = Math.floor( relYFromBottom / UNIT );
					var resolved = lib.resolvePlacement(
						siblings,
						tx,
						ty,
						meta.unitsW,
						meta.unitsH,
						gridCols,
						gridRows
					);
					if ( resolved && ( resolved.x !== lastX || resolved.y !== lastY ) ) {
						lastX = resolved.x;
						lastY = resolved.y;
						setAttributes( { gridX: resolved.x, gridY: resolved.y } );
					}
				}

				function onMouseUp() {
					window.removeEventListener( 'mousemove', onMouseMove );
					window.removeEventListener( 'mouseup', onMouseUp );
					if ( dragging ) {
						pieceEl.classList.remove( 'is-dragging' );
					}
				}

				window.addEventListener( 'mousemove', onMouseMove );
				window.addEventListener( 'mouseup', onMouseUp );
			}

			var blockProps = useBlockProps( {
				className: 'tsumiki-piece tsumiki-piece--texture-' + texture,
				'data-shape': shape,
				style: {
					left: gridX * UNIT + 'px',
					bottom: gridY * UNIT + 'px',
				},
				onMouseDown: handleMouseDown,
			} );

			return el(
				Fragment,
				null,
				// 上部ツールバー：1マスずつ移動
				el(
					BlockControls,
					null,
					el(
						ToolbarGroup,
						null,
						el( ToolbarButton, {
							icon: 'arrow-left-alt2',
							label: '左へ1マス移動',
							onClick: function () {
								nudge( -1, 0 );
							},
						} ),
						el( ToolbarButton, {
							icon: 'arrow-right-alt2',
							label: '右へ1マス移動',
							onClick: function () {
								nudge( 1, 0 );
							},
						} ),
						el( ToolbarButton, {
							icon: 'arrow-up-alt2',
							label: '上へ重ねる（下にブロックがある場合）',
							onClick: function () {
								nudge( 0, 1 );
							},
						} ),
						el( ToolbarButton, {
							icon: 'arrow-down-alt2',
							label: '下へおろす',
							onClick: function () {
								nudge( 0, -1 );
							},
						} )
					)
				),

				// 右サイドバー：形・色・質感・焼き印のカスタマイズ
				el(
					InspectorControls,
					null,
					// 1. 形の選択
					el(
						PanelBody,
						{ title: '積み木の形', initialOpen: true },
						el(
							'div',
							{ className: 'tsumiki-editor-shape-grid' },
							lib.SHAPES.map( function ( item ) {
								var isSelected = shape === item.id;
								return el(
									Button,
									{
										key: item.id,
										variant: isSelected ? 'primary' : 'secondary',
										className: 'tsumiki-editor-shape-btn',
										onClick: function () {
											moveTo( gridX, gridY, item.id );
										},
									},
									el( 'span', { className: 'tsumiki-editor-shape-btn__icon' }, item.short ),
									el( 'span', { className: 'tsumiki-editor-shape-btn__label' }, item.label )
								);
							} )
						)
					),

					// 2. 色と質感
					el(
						PanelBody,
						{ title: '色と質感', initialOpen: true },
						el( ColorPalette, {
							colors: lib.PALETTE,
							value: color,
							onChange: function ( nextColor ) {
								setAttributes( { color: nextColor || '#E8B87D' } );
							},
						} ),
						el( SelectControl, {
							label: '質感（テクスチャ）',
							value: texture,
							options: lib.TEXTURES.map( function ( t ) {
								return { label: t.label, value: t.id };
							} ),
							onChange: function ( nextTexture ) {
								setAttributes( { texture: nextTexture } );
							},
						} )
					),

					// 3. おまけ：焼き印・ラベル
					el(
						PanelBody,
						{ title: '焼き印・文字（おまけ）', initialOpen: false },
						el( TextControl, {
							label: '積み木に刻む文字や絵文字',
							value: label,
							placeholder: '例: A, あ, ★, WP',
							help: '1〜3文字くらいが知育積み木っぽくて可愛いです。',
							onChange: function ( val ) {
								setAttributes( { label: val.slice( 0, 6 ) } );
							},
						} )
					)
				),

				// ブロック本体の描画
				el(
					'div',
					blockProps,
					lib.renderTsumikiSvg( el, attributes )
				)
			);
		},

		save: function ( props ) {
			var attributes = props.attributes;
			var gridX = Number( attributes.gridX ) || 0;
			var gridY = Number( attributes.gridY ) || 0;

			var blockProps = useBlockProps.save( {
				className: 'tsumiki-piece tsumiki-piece--texture-' + ( attributes.texture || 'wood' ),
				'data-shape': attributes.shape || 'square',
				style: {
					left: gridX * UNIT + 'px',
					bottom: gridY * UNIT + 'px',
				},
			} );

			return el(
				'div',
				blockProps,
				lib.renderTsumikiSvg( el, attributes )
			);
		},
	} );
} )( window.wp );
