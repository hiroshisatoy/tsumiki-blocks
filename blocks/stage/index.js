/**
 * ブロック: 積み木ステージ (tsumiki-blocks/stage)
 *
 * 見えない2Dグリッド（cols x rows, 1マス = BASE_UNIT_PX）に沿って
 * 積み木ピースを自由に配置・積み重ねできるステージブロックです。
 * - 下にブロックが1マスでもあれば上に重ねられる
 * - 自動詰めや間隔調整は行わず、置いたマスにそのまま配置される
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var useState = wp.element.useState;
	var useEffect = wp.element.useEffect;
	var useRef = wp.element.useRef;
	var registerBlockType = wp.blocks.registerBlockType;
	var createBlock = wp.blocks.createBlock;
	var createBlocksFromInnerBlocksTemplate = wp.blocks.createBlocksFromInnerBlocksTemplate;
	var blockEditor = wp.blockEditor;
	var useBlockProps = blockEditor.useBlockProps;
	var useInnerBlocksProps = blockEditor.useInnerBlocksProps;
	var InspectorControls = blockEditor.InspectorControls;
	var components = wp.components;
	var PanelBody = components.PanelBody;
	var Button = components.Button;
	var SelectControl = components.SelectControl;
	var RangeControl = components.RangeControl;
	var ToggleControl = components.ToggleControl;
	var TextControl = components.TextControl;
	var useSelect = wp.data.useSelect;
	var useDispatch = wp.data.useDispatch;

	var lib = window.TsumikiBlocksLib;
	var UNIT = lib.BASE_UNIT_PX;
	var ALLOWED_BLOCKS = [ 'tsumiki-blocks/piece' ];

	function toGridItems( blocks ) {
		return ( blocks || [] )
			.filter( function ( b ) {
				return b && b.name === 'tsumiki-blocks/piece';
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

	registerBlockType( 'tsumiki-blocks/stage', {
		icon: lib.renderBlockIcon( el, 'stage' ),

		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;
			var clientId = props.clientId;
			var isSelected = props.isSelected;

			var theme = attributes.theme || 'wood-table';
			var gridCols = Number( attributes.gridCols ) || lib.DEFAULT_GRID_COLS;
			var gridRows = Number( attributes.gridRows ) || lib.DEFAULT_GRID_ROWS;
			var showCollapseButton = attributes.showCollapseButton !== false;
			var stageTitle = attributes.stageTitle || '';

			var canvasRef = useRef( null );
			var ghostState = useState( null );
			var ghost = ghostState[ 0 ];
			var setGhost = ghostState[ 1 ];

			var blockEditorDispatch = useDispatch( 'core/block-editor' );

			var editorState = useSelect(
				function ( select ) {
					var store = select( 'core/block-editor' );
					var block = store.getBlock( clientId );
					var selectedId = store.getSelectedBlockClientId();
					var children = block ? block.innerBlocks : [];
					var selectedPiece = null;
					for ( var i = 0; i < children.length; i++ ) {
						if ( children[ i ].clientId === selectedId ) {
							selectedPiece = children[ i ];
							break;
						}
					}
					return {
						innerBlocks: children,
						selectedPiece: selectedPiece,
					};
				},
				[ clientId ]
			);

			var innerBlocks = editorState.innerBlocks;
			var selectedPiece = editorState.selectedPiece;

			// 下のブロックが削除・移動されて浮いたブロックがあれば支えのある高さへ自動着地
			useEffect(
				function () {
					if ( ! innerBlocks || ! innerBlocks.length ) {
						return;
					}
					var items = toGridItems( innerBlocks );
					var updates = lib.settleAllPieces( items, gridCols, gridRows );
					var ids = Object.keys( updates );
					if ( ids.length > 0 && blockEditorDispatch && blockEditorDispatch.updateBlockAttributes ) {
						ids.forEach( function ( id ) {
							blockEditorDispatch.updateBlockAttributes( id, updates[ id ] );
						} );
					}
				},
				[ innerBlocks, gridCols, gridRows ]
			);

			function getGridCoordsFromEvent( e, pieceW, pieceH ) {
				var node = canvasRef.current;
				if ( ! node ) {
					return null;
				}
				var rect = node.getBoundingClientRect();
				var relX = e.clientX - rect.left;
				var relYFromBottom = rect.bottom - e.clientY;
				var rawX = Math.floor( ( relX - ( pieceW * UNIT ) / 2 ) / UNIT + 0.5 );
				var rawY = Math.floor( relYFromBottom / UNIT );
				return {
					x: Math.max( 0, Math.min( gridCols - pieceW, rawX ) ),
					y: Math.max( 0, Math.min( gridRows - pieceH, rawY ) ),
				};
			}

			function handleCanvasMouseMove( e ) {
				if ( ! selectedPiece ) {
					if ( ghost ) {
						setGhost( null );
					}
					return;
				}
				var meta = lib.getShapeMeta( selectedPiece.attributes.shape );
				var coords = getGridCoordsFromEvent( e, meta.unitsW, meta.unitsH );
				if ( ! coords ) {
					return;
				}
				var others = toGridItems( innerBlocks ).filter( function ( item ) {
					return item.id !== selectedPiece.clientId;
				} );
				var resolved = lib.resolvePlacement(
					others,
					coords.x,
					coords.y,
					meta.unitsW,
					meta.unitsH,
					gridCols,
					gridRows
				);
				if ( resolved ) {
					if (
						! ghost ||
						ghost.x !== resolved.x ||
						ghost.y !== resolved.y ||
						ghost.w !== meta.unitsW ||
						ghost.h !== meta.unitsH
					) {
						setGhost( { x: resolved.x, y: resolved.y, w: meta.unitsW, h: meta.unitsH } );
					}
				} else if ( ghost ) {
					setGhost( null );
				}
			}

			function handleCanvasMouseLeave() {
				if ( ghost ) {
					setGhost( null );
				}
			}

			function handleCanvasClick( e ) {
				// 積み木ピース自体をクリックした場合はピース選択を優先
				if ( e.target && e.target.closest && e.target.closest( '.tsumiki-piece' ) ) {
					return;
				}
				if ( ! selectedPiece ) {
					return;
				}
				var meta = lib.getShapeMeta( selectedPiece.attributes.shape );
				var coords = getGridCoordsFromEvent( e, meta.unitsW, meta.unitsH );
				if ( ! coords ) {
					return;
				}
				var others = toGridItems( innerBlocks ).filter( function ( item ) {
					return item.id !== selectedPiece.clientId;
				} );
				var resolved = lib.resolvePlacement(
					others,
					coords.x,
					coords.y,
					meta.unitsW,
					meta.unitsH,
					gridCols,
					gridRows
				);
				if ( resolved && blockEditorDispatch && blockEditorDispatch.updateBlockAttributes ) {
					blockEditorDispatch.updateBlockAttributes( selectedPiece.clientId, {
						gridX: resolved.x,
						gridY: resolved.y,
					} );
					setGhost( null );
				}
			}

			function addNewPiece( shapeId ) {
				var shape = shapeId || 'square';
				var meta = lib.getShapeMeta( shape );
				var items = toGridItems( innerBlocks );
				var spot = lib.findNextOpenSpot( items, meta.unitsW, meta.unitsH, gridCols, gridRows );
				var palette = lib.PALETTE;
				var color = palette[ items.length % palette.length ].color;
				var newBlock = createBlock( 'tsumiki-blocks/piece', {
					shape: shape,
					color: color,
					gridX: spot.x,
					gridY: spot.y,
				} );
				blockEditorDispatch.insertBlock( newBlock, innerBlocks.length, clientId, true );
			}

			function applyPreset( presetKey ) {
				var preset = lib.PRESETS[ presetKey ];
				if ( ! preset || ! blockEditorDispatch || ! blockEditorDispatch.replaceInnerBlocks ) {
					return;
				}
				var newBlocks = createBlocksFromInnerBlocksTemplate( preset.template );
				blockEditorDispatch.replaceInnerBlocks( clientId, newBlocks, false );
			}

			var blockProps = useBlockProps( {
				className: 'tsumiki-stage tsumiki-stage--theme-' + theme,
			} );

			var canvasStyle = {
				width: gridCols * UNIT + 'px',
				height: gridRows * UNIT + 'px',
			};

			var innerBlocksProps = useInnerBlocksProps(
				{
					ref: canvasRef,
					className: 'tsumiki-stage__canvas' + ( selectedPiece ? ' is-placing' : '' ),
					style: canvasStyle,
					onMouseMove: handleCanvasMouseMove,
					onMouseLeave: handleCanvasMouseLeave,
					onClick: handleCanvasClick,
				},
				{
					allowedBlocks: ALLOWED_BLOCKS,
					template: lib.PRESETS.house.template,
					renderAppender: false,
				}
			);

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					// 1. お手本プリセット
					el(
						PanelBody,
						{ title: 'お手本プリセット（ワンクリック配置）', initialOpen: true },
						el(
							'p',
							{ className: 'tsumiki-editor-help' },
							'ボタンを押すと、ステージ内の積み木をお手本どおりに組み替えます。そこからドラッグやクリックで自由に動かして遊べます！'
						),
						el(
							'div',
							{ className: 'tsumiki-editor-preset-list' },
							Object.keys( lib.PRESETS ).map( function ( key ) {
								var preset = lib.PRESETS[ key ];
								return el(
									Button,
									{
										key: key,
										variant: 'secondary',
										className: 'tsumiki-editor-preset-btn',
										onClick: function () {
											applyPreset( key );
										},
									},
									el( 'strong', null, preset.label ),
									el( 'span', { className: 'tsumiki-editor-preset-btn__desc' }, preset.description )
								);
							} )
						)
					),

					// 2. ステージの見た目と広さ
					el(
						PanelBody,
						{ title: 'ステージの見た目と広さ', initialOpen: true },
						el( TextControl, {
							label: '作品のタイトル（任意）',
							value: stageTitle,
							placeholder: '例: はじめてのおうち',
							onChange: function ( val ) {
								setAttributes( { stageTitle: val } );
							},
						} ),
						el( SelectControl, {
							label: '背景テーマ',
							value: theme,
							options: lib.STAGE_THEMES.map( function ( t ) {
								return { label: t.label, value: t.id };
							} ),
							onChange: function ( val ) {
								setAttributes( { theme: val } );
							},
						} ),
						el( RangeControl, {
							label: 'ステージの横幅（マス数）',
							value: gridCols,
							min: 6,
							max: 16,
							step: 1,
							onChange: function ( val ) {
								setAttributes( { gridCols: val } );
							},
						} ),
						el( RangeControl, {
							label: 'ステージの高さ（マス数）',
							value: gridRows,
							min: 4,
							max: 10,
							step: 1,
							onChange: function ( val ) {
								setAttributes( { gridRows: val } );
							},
						} )
					),

					// 3. フロントエンドのお楽しみギミック
					el(
						PanelBody,
						{ title: 'お楽しみギミック', initialOpen: true },
						el( ToggleControl, {
							label: '「💥 積み木を崩す」ボタンを表示',
							checked: showCollapseButton,
							help: '公開ページで訪問者がボタンを押すと、積み木がガラガラッと崩れて「もう一度積む」で元に戻せます。',
							onChange: function ( val ) {
								setAttributes( { showCollapseButton: val } );
							},
						} )
					)
				),

				// ステージ本体の描画
				el(
					'div',
					blockProps,
					stageTitle
						? el( 'div', { className: 'tsumiki-stage__header' }, el( 'span', { className: 'tsumiki-stage__title' }, stageTitle ) )
						: null,
					el(
						'div',
						{ className: 'tsumiki-stage__viewport' },
						el(
							'div',
							{ className: 'tsumiki-stage__canvas-wrap', style: canvasStyle },
							el( 'div', innerBlocksProps ),
							ghost
								? el( 'div', {
									className: 'tsumiki-stage__ghost',
									style: {
										left: ghost.x * UNIT + 'px',
										bottom: ghost.y * UNIT + 'px',
										width: ghost.w * UNIT + 'px',
										height: ghost.h * UNIT + 'px',
									},
									'aria-hidden': 'true',
								} )
								: null
						)
					),
					el( 'div', { className: 'tsumiki-stage__floor', 'aria-hidden': 'true' } ),
					el(
						'div',
						{ className: 'tsumiki-stage__controls tsumiki-stage__controls--editor' },
						el(
							Button,
							{
								variant: 'primary',
								size: 'small',
								onClick: function () {
									addNewPiece( 'square' );
								},
							},
							'＋ 積み木を追加'
						),
						el(
							'span',
							{ className: 'tsumiki-stage__preview-badge' },
							selectedPiece
								? '💡 ドラッグまたはステージ上の好きな場所をクリックして移動（下にブロックがあれば上に重なります）'
								: isSelected
									? '💡 積み木をクリックして選択すると、ドラッグやクリックで自由に配置できます'
									: showCollapseButton
										? '💥 公開ページでは「積み木を崩す」ボタンで遊べます'
										: ''
						)
					)
				)
			);
		},

		save: function ( props ) {
			var attributes = props.attributes;
			var theme = attributes.theme || 'wood-table';
			var gridCols = Number( attributes.gridCols ) || lib.DEFAULT_GRID_COLS;
			var gridRows = Number( attributes.gridRows ) || lib.DEFAULT_GRID_ROWS;
			var showCollapseButton = attributes.showCollapseButton !== false;
			var stageTitle = attributes.stageTitle || '';

			var blockProps = useBlockProps.save( {
				className: 'tsumiki-stage tsumiki-stage--theme-' + theme,
				'data-tsumiki-stage': 'true',
			} );

			var canvasStyle = {
				width: gridCols * UNIT + 'px',
				height: gridRows * UNIT + 'px',
			};

			var innerBlocksProps = useInnerBlocksProps.save( {
				className: 'tsumiki-stage__canvas',
				style: canvasStyle,
			} );

			return el(
				'div',
				blockProps,
				stageTitle
					? el( 'div', { className: 'tsumiki-stage__header' }, el( 'span', { className: 'tsumiki-stage__title' }, stageTitle ) )
					: null,
				el(
					'div',
					{ className: 'tsumiki-stage__viewport' },
					el( 'div', innerBlocksProps )
				),
				el( 'div', { className: 'tsumiki-stage__floor', 'aria-hidden': 'true' } ),
				showCollapseButton
					? el(
						'div',
						{ className: 'tsumiki-stage__controls' },
						el(
							'button',
							{
								type: 'button',
								className: 'tsumiki-stage__collapse-btn',
								'data-tsumiki-action': 'toggle-collapse',
							},
							'💥 積み木を崩す'
						)
					)
					: null
			);
		},
	} );
} )( window.wp );
