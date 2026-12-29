/**
 * ブロック: 積み木ステージ (tsumiki-blocks/stage) — JSX/TypeScript版
 */
import { useState, useEffect, useRef } from '@wordpress/element';
import {
	registerBlockType,
	createBlock,
	createBlocksFromInnerBlocksTemplate,
} from '@wordpress/blocks';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	Button,
	SelectControl,
	RangeControl,
	ToggleControl,
	TextControl,
} from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import {
	BASE_UNIT_PX,
	DEFAULT_GRID_COLS,
	DEFAULT_GRID_ROWS,
	PALETTE,
	STAGE_THEMES,
	PRESETS,
	getShapeMeta,
	BlockIcon,
	resolvePlacement,
	findNextOpenSpot,
	settleAllPieces,
	type GridItem,
} from '../shapes';

const ALLOWED_BLOCKS = [ 'tsumiki-blocks/piece' ];

function toGridItems( blocks: any[] ): GridItem[] {
	return ( blocks || [] )
		.filter( ( b ) => b && b.name === 'tsumiki-blocks/piece' )
		.map( ( b ) => {
			const meta = getShapeMeta( b.attributes.shape );
			return {
				id: b.clientId,
				x: Number( b.attributes.gridX ) || 0,
				y: Number( b.attributes.gridY ) || 0,
				w: meta.unitsW,
				h: meta.unitsH,
			};
		} );
}

export function registerStageBlock() {
	registerBlockType( 'tsumiki-blocks/stage', {
		icon: <BlockIcon variant="stage" />,

		edit( props: any ) {
			const { attributes, setAttributes, clientId, isSelected } = props;
			const theme = attributes.theme || 'wood-table';
			const gridCols = Number( attributes.gridCols ) || DEFAULT_GRID_COLS;
			const gridRows = Number( attributes.gridRows ) || DEFAULT_GRID_ROWS;
			const showCollapseButton = attributes.showCollapseButton !== false;
			const stageTitle = attributes.stageTitle || '';

			const canvasRef = useRef< HTMLDivElement | null >( null );
			const [ ghost, setGhost ] = useState< { x: number; y: number; w: number; h: number } | null >( null );

			const blockEditorDispatch: any = useDispatch( 'core/block-editor' );

			const { innerBlocks, selectedPiece } = useSelect(
				( select: any ) => {
					const store = select( 'core/block-editor' );
					const block = store.getBlock( clientId );
					const selectedId = store.getSelectedBlockClientId();
					const children = block ? block.innerBlocks : [];
					const found = children.find( ( c: any ) => c.clientId === selectedId ) || null;
					return { innerBlocks: children, selectedPiece: found };
				},
				[ clientId ]
			);

			useEffect( () => {
				if ( ! innerBlocks || ! innerBlocks.length ) {
					return;
				}
				const updates = settleAllPieces( toGridItems( innerBlocks ), gridCols, gridRows );
				const ids = Object.keys( updates );
				if ( ids.length > 0 && blockEditorDispatch?.updateBlockAttributes ) {
					ids.forEach( ( id ) => {
						blockEditorDispatch.updateBlockAttributes( id, updates[ id ] );
					} );
				}
			}, [ innerBlocks, gridCols, gridRows ] );

			function getGridCoordsFromEvent( e: React.MouseEvent, pieceW: number, pieceH: number ) {
				const node = canvasRef.current;
				if ( ! node ) {
					return null;
				}
				const rect = node.getBoundingClientRect();
				const relX = e.clientX - rect.left;
				const relYFromBottom = rect.bottom - e.clientY;
				const rawX = Math.floor( ( relX - ( pieceW * BASE_UNIT_PX ) / 2 ) / BASE_UNIT_PX + 0.5 );
				const rawY = Math.floor( relYFromBottom / BASE_UNIT_PX );
				return {
					x: Math.max( 0, Math.min( gridCols - pieceW, rawX ) ),
					y: Math.max( 0, Math.min( gridRows - pieceH, rawY ) ),
				};
			}

			function handleCanvasMouseMove( e: React.MouseEvent ) {
				if ( ! selectedPiece ) {
					if ( ghost ) {
						setGhost( null );
					}
					return;
				}
				const meta = getShapeMeta( selectedPiece.attributes.shape );
				const coords = getGridCoordsFromEvent( e, meta.unitsW, meta.unitsH );
				if ( ! coords ) {
					return;
				}
				const others = toGridItems( innerBlocks ).filter( ( item ) => item.id !== selectedPiece.clientId );
				const resolved = resolvePlacement( others, coords.x, coords.y, meta.unitsW, meta.unitsH, gridCols, gridRows );
				if ( resolved ) {
					if ( ! ghost || ghost.x !== resolved.x || ghost.y !== resolved.y || ghost.w !== meta.unitsW || ghost.h !== meta.unitsH ) {
						setGhost( { x: resolved.x, y: resolved.y, w: meta.unitsW, h: meta.unitsH } );
					}
				} else if ( ghost ) {
					setGhost( null );
				}
			}

			function handleCanvasClick( e: React.MouseEvent ) {
				const target = e.target as HTMLElement | null;
				if ( target?.closest?.( '.tsumiki-piece' ) ) {
					return;
				}
				if ( ! selectedPiece ) {
					return;
				}
				const meta = getShapeMeta( selectedPiece.attributes.shape );
				const coords = getGridCoordsFromEvent( e, meta.unitsW, meta.unitsH );
				if ( ! coords ) {
					return;
				}
				const others = toGridItems( innerBlocks ).filter( ( item ) => item.id !== selectedPiece.clientId );
				const resolved = resolvePlacement( others, coords.x, coords.y, meta.unitsW, meta.unitsH, gridCols, gridRows );
				if ( resolved && blockEditorDispatch?.updateBlockAttributes ) {
					blockEditorDispatch.updateBlockAttributes( selectedPiece.clientId, {
						gridX: resolved.x,
						gridY: resolved.y,
					} );
					setGhost( null );
				}
			}

			function addNewPiece( shapeId = 'square' ) {
				const meta = getShapeMeta( shapeId );
				const items = toGridItems( innerBlocks );
				const spot = findNextOpenSpot( items, meta.unitsW, meta.unitsH, gridCols, gridRows );
				const color = PALETTE[ items.length % PALETTE.length ].color;
				const newBlock = createBlock( 'tsumiki-blocks/piece', {
					shape: shapeId,
					color,
					gridX: spot.x,
					gridY: spot.y,
				} );
				blockEditorDispatch.insertBlock( newBlock, innerBlocks.length, clientId, true );
			}

			function applyPreset( presetKey: string ) {
				const preset = PRESETS[ presetKey ];
				if ( ! preset || ! blockEditorDispatch?.replaceInnerBlocks ) {
					return;
				}
				const newBlocks = createBlocksFromInnerBlocksTemplate( preset.template as any );
				blockEditorDispatch.replaceInnerBlocks( clientId, newBlocks, false );
			}

			const blockProps = useBlockProps( {
				className: `tsumiki-stage tsumiki-stage--theme-${ theme }`,
			} );

			const canvasStyle = {
				width: `${ gridCols * BASE_UNIT_PX }px`,
				height: `${ gridRows * BASE_UNIT_PX }px`,
			};

			const innerBlocksProps = useInnerBlocksProps(
				{
					ref: canvasRef,
					className: `tsumiki-stage__canvas${ selectedPiece ? ' is-placing' : '' }`,
					style: canvasStyle,
					onMouseMove: handleCanvasMouseMove,
					onMouseLeave: () => ghost && setGhost( null ),
					onClick: handleCanvasClick,
				} as any,
				{
					allowedBlocks: ALLOWED_BLOCKS,
					template: PRESETS.house.template as any,
					renderAppender: false,
				} as any
			);

			return (
				<>
					<InspectorControls>
						<PanelBody title="お手本プリセット（ワンクリック配置）" initialOpen={ true }>
							<p className="tsumiki-editor-help">
								ボタンを押すと、ステージ内の積み木をお手本どおりに組み替えます。そこからドラッグやクリックで自由に動かして遊べます！
							</p>
							<div className="tsumiki-editor-preset-list">
								{ Object.keys( PRESETS ).map( ( key ) => {
									const preset = PRESETS[ key ];
									return (
										<Button
											key={ key }
											variant="secondary"
											className="tsumiki-editor-preset-btn"
											onClick={ () => applyPreset( key ) }
										>
											<strong>{ preset.label }</strong>
											<span className="tsumiki-editor-preset-btn__desc">{ preset.description }</span>
										</Button>
									);
								} ) }
							</div>
						</PanelBody>

						<PanelBody title="ステージの見た目と広さ" initialOpen={ true }>
							<TextControl
								label="作品のタイトル（任意）"
								value={ stageTitle }
								placeholder="例: はじめてのおうち"
								onChange={ ( val: string ) => setAttributes( { stageTitle: val } ) }
							/>
							<SelectControl
								label="背景テーマ"
								value={ theme }
								options={ STAGE_THEMES.map( ( t ) => ( { label: t.label, value: t.id } ) ) }
								onChange={ ( val: string ) => setAttributes( { theme: val } ) }
							/>
							<RangeControl
								label="ステージの横幅（マス数）"
								value={ gridCols }
								min={ 6 }
								max={ 16 }
								step={ 1 }
								onChange={ ( val?: number ) => setAttributes( { gridCols: val || DEFAULT_GRID_COLS } ) }
							/>
							<RangeControl
								label="ステージの高さ（マス数）"
								value={ gridRows }
								min={ 4 }
								max={ 10 }
								step={ 1 }
								onChange={ ( val?: number ) => setAttributes( { gridRows: val || DEFAULT_GRID_ROWS } ) }
							/>
						</PanelBody>

						<PanelBody title="お楽しみギミック" initialOpen={ true }>
							<ToggleControl
								label="「💥 積み木を崩す」ボタンを表示"
								checked={ showCollapseButton }
								help="公開ページで訪問者がボタンを押すと、積み木がガラガラッと崩れて「もう一度積む」で元に戻せます。"
								onChange={ ( val: boolean ) => setAttributes( { showCollapseButton: val } ) }
							/>
						</PanelBody>
					</InspectorControls>

					<div { ...blockProps }>
						{ stageTitle ? (
							<div className="tsumiki-stage__header">
								<span className="tsumiki-stage__title">{ stageTitle }</span>
							</div>
						) : null }
						<div className="tsumiki-stage__viewport">
							<div className="tsumiki-stage__canvas-wrap" style={ canvasStyle }>
								<div { ...innerBlocksProps } />
								{ ghost ? (
									<div
										className="tsumiki-stage__ghost"
										style={ {
											left: `${ ghost.x * BASE_UNIT_PX }px`,
											bottom: `${ ghost.y * BASE_UNIT_PX }px`,
											width: `${ ghost.w * BASE_UNIT_PX }px`,
											height: `${ ghost.h * BASE_UNIT_PX }px`,
										} }
										aria-hidden="true"
									/>
								) : null }
							</div>
						</div>
						<div className="tsumiki-stage__floor" aria-hidden="true" />
						<div className="tsumiki-stage__controls tsumiki-stage__controls--editor">
							<Button variant="primary" size="small" onClick={ () => addNewPiece( 'square' ) }>
								＋ 積み木を追加
							</Button>
							<span className="tsumiki-stage__preview-badge">
								{ selectedPiece
									? '💡 ドラッグまたはステージ上の好きな場所をクリックして移動（下にブロックがあれば上に重なります）'
									: isSelected
										? '💡 積み木をクリックして選択すると、ドラッグやクリックで自由に配置できます'
										: showCollapseButton
											? '💥 公開ページでは「積み木を崩す」ボタンで遊べます'
											: '' }
							</span>
						</div>
					</div>
				</>
			);
		},

		save( props: any ) {
			const { attributes } = props;
			const theme = attributes.theme || 'wood-table';
			const gridCols = Number( attributes.gridCols ) || DEFAULT_GRID_COLS;
			const gridRows = Number( attributes.gridRows ) || DEFAULT_GRID_ROWS;
			const showCollapseButton = attributes.showCollapseButton !== false;
			const stageTitle = attributes.stageTitle || '';

			const blockProps = useBlockProps.save( {
				className: `tsumiki-stage tsumiki-stage--theme-${ theme }`,
				'data-tsumiki-stage': 'true',
			} );

			const canvasStyle = {
				width: `${ gridCols * BASE_UNIT_PX }px`,
				height: `${ gridRows * BASE_UNIT_PX }px`,
			};

			const innerBlocksProps = useInnerBlocksProps.save( {
				className: 'tsumiki-stage__canvas',
				style: canvasStyle,
			} );

			return (
				<div { ...blockProps }>
					{ stageTitle ? (
						<div className="tsumiki-stage__header">
							<span className="tsumiki-stage__title">{ stageTitle }</span>
						</div>
					) : null }
					<div className="tsumiki-stage__viewport">
						<div { ...innerBlocksProps } />
					</div>
					<div className="tsumiki-stage__floor" aria-hidden="true" />
					{ showCollapseButton ? (
						<div className="tsumiki-stage__controls">
							<button
								type="button"
								className="tsumiki-stage__collapse-btn"
								data-tsumiki-action="toggle-collapse"
							>
								💥 積み木を崩す
							</button>
						</div>
					) : null }
				</div>
			);
		},
	} );
}
