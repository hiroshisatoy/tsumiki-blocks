/**
 * ブロック: 積み木ピース (tsumiki-blocks/piece) — JSX/TypeScript版
 */
import { registerBlockType } from '@wordpress/blocks';
import {
	useBlockProps,
	InspectorControls,
	BlockControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	Button,
	SelectControl,
	TextControl,
	ColorPalette,
	ToolbarGroup,
	ToolbarButton,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import {
	BASE_UNIT_PX,
	DEFAULT_GRID_COLS,
	DEFAULT_GRID_ROWS,
	SHAPES,
	PALETTE,
	TEXTURES,
	getShapeMeta,
	TsumikiSvg,
	BlockIcon,
	resolvePlacement,
	type GridItem,
} from '../shapes';

function getSiblingItems( select: any, clientId: string ): GridItem[] {
	const store = select( 'core/block-editor' );
	const rootId = store.getBlockRootClientId( clientId );
	if ( ! rootId ) {
		return [];
	}
	const parent = store.getBlock( rootId );
	if ( ! parent || ! parent.innerBlocks ) {
		return [];
	}
	return parent.innerBlocks
		.filter( ( b: any ) => b && b.name === 'tsumiki-blocks/piece' && b.clientId !== clientId )
		.map( ( b: any ) => {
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

export function registerPieceBlock() {
	registerBlockType( 'tsumiki-blocks/piece', {
		icon: <BlockIcon variant="piece" />,

		edit( props: any ) {
			const { attributes, setAttributes, clientId, context = {} } = props;
			const shape = attributes.shape || 'square';
			const color = attributes.color || '#E8B87D';
			const texture = attributes.texture || 'wood';
			const label = attributes.label || '';
			const gridX = Number( attributes.gridX ) || 0;
			const gridY = Number( attributes.gridY ) || 0;

			const gridCols = Number( context[ 'tsumiki-blocks/gridCols' ] ) || DEFAULT_GRID_COLS;
			const gridRows = Number( context[ 'tsumiki-blocks/gridRows' ] ) || DEFAULT_GRID_ROWS;
			const meta = getShapeMeta( shape );

			const siblings: GridItem[] = useSelect(
				( select: any ) => getSiblingItems( select, clientId ),
				[ clientId ]
			);

			function moveTo( targetX: number, targetY: number, overrideShape?: string ) {
				const nextMeta = overrideShape ? getShapeMeta( overrideShape ) : meta;
				const resolved = resolvePlacement(
					siblings,
					targetX,
					targetY,
					nextMeta.unitsW,
					nextMeta.unitsH,
					gridCols,
					gridRows
				);
				if ( resolved ) {
					const patch: Record< string, any > = { gridX: resolved.x, gridY: resolved.y };
					if ( overrideShape ) {
						patch.shape = overrideShape;
					}
					setAttributes( patch );
				} else if ( overrideShape ) {
					setAttributes( { shape: overrideShape } );
				}
			}

			function handleMouseDown( e: React.MouseEvent< HTMLDivElement > ) {
				if ( e.button !== 0 ) {
					return;
				}
				const pieceEl = e.currentTarget;
				const canvasEl = pieceEl?.closest?.( '.tsumiki-stage__canvas' );
				if ( ! canvasEl ) {
					return;
				}
				const startX = e.clientX;
				const startY = e.clientY;
				let dragging = false;
				let lastX = gridX;
				let lastY = gridY;

				function onMouseMove( moveEvent: MouseEvent ) {
					if ( ! dragging ) {
						if ( Math.abs( moveEvent.clientX - startX ) < 5 && Math.abs( moveEvent.clientY - startY ) < 5 ) {
							return;
						}
						dragging = true;
						pieceEl.classList.add( 'is-dragging' );
					}
					moveEvent.preventDefault();
					const rect = canvasEl.getBoundingClientRect();
					const relX = moveEvent.clientX - rect.left;
					const relYFromBottom = rect.bottom - moveEvent.clientY;
					const tx = Math.floor( ( relX - ( meta.unitsW * BASE_UNIT_PX ) / 2 ) / BASE_UNIT_PX + 0.5 );
					const ty = Math.floor( relYFromBottom / BASE_UNIT_PX );
					const resolved = resolvePlacement( siblings, tx, ty, meta.unitsW, meta.unitsH, gridCols, gridRows );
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

			const blockProps = useBlockProps( {
				className: `tsumiki-piece tsumiki-piece--texture-${ texture }`,
				'data-shape': shape,
				style: {
					left: `${ gridX * BASE_UNIT_PX }px`,
					bottom: `${ gridY * BASE_UNIT_PX }px`,
				},
				onMouseDown: handleMouseDown,
			} );

			return (
				<>
					<BlockControls>
						<ToolbarGroup>
							<ToolbarButton
								icon="arrow-left-alt2"
								label="左へ1マス移動"
								onClick={ () => moveTo( gridX - 1, gridY ) }
							/>
							<ToolbarButton
								icon="arrow-right-alt2"
								label="右へ1マス移動"
								onClick={ () => moveTo( gridX + 1, gridY ) }
							/>
							<ToolbarButton
								icon="arrow-up-alt2"
								label="上へ重ねる（下にブロックがある場合）"
								onClick={ () => moveTo( gridX, gridY + 1 ) }
							/>
							<ToolbarButton
								icon="arrow-down-alt2"
								label="下へおろす"
								onClick={ () => moveTo( gridX, gridY - 1 ) }
							/>
						</ToolbarGroup>
					</BlockControls>

					<InspectorControls>
						<PanelBody title="積み木の形" initialOpen={ true }>
							<div className="tsumiki-editor-shape-grid">
								{ SHAPES.map( ( item ) => (
									<Button
										key={ item.id }
										variant={ shape === item.id ? 'primary' : 'secondary' }
										className="tsumiki-editor-shape-btn"
										onClick={ () => moveTo( gridX, gridY, item.id ) }
									>
										<span className="tsumiki-editor-shape-btn__icon">{ item.short }</span>
										<span className="tsumiki-editor-shape-btn__label">{ item.label }</span>
									</Button>
								) ) }
							</div>
						</PanelBody>

						<PanelBody title="色と質感" initialOpen={ true }>
							<ColorPalette
								colors={ PALETTE }
								value={ color }
								onChange={ ( nextColor?: string ) => setAttributes( { color: nextColor || '#E8B87D' } ) }
							/>
							<SelectControl
								label="質感（テクスチャ）"
								value={ texture }
								options={ TEXTURES.map( ( t ) => ( { label: t.label, value: t.id } ) ) }
								onChange={ ( nextTexture: string ) => setAttributes( { texture: nextTexture } ) }
							/>
						</PanelBody>

						<PanelBody title="焼き印・文字（おまけ）" initialOpen={ false }>
							<TextControl
								label="積み木に刻む文字や絵文字"
								value={ label }
								placeholder="例: A, あ, ★, WP"
								help="1〜3文字くらいが知育積み木っぽくて可愛いです。"
								onChange={ ( val: string ) => setAttributes( { label: val.slice( 0, 6 ) } ) }
							/>
						</PanelBody>
					</InspectorControls>

					<div { ...blockProps }>
						<TsumikiSvg attrs={ attributes } />
					</div>
				</>
			);
		},

		save( props: any ) {
			const { attributes } = props;
			const gridX = Number( attributes.gridX ) || 0;
			const gridY = Number( attributes.gridY ) || 0;

			const blockProps = useBlockProps.save( {
				className: `tsumiki-piece tsumiki-piece--texture-${ attributes.texture || 'wood' }`,
				'data-shape': attributes.shape || 'square',
				style: {
					left: `${ gridX * BASE_UNIT_PX }px`,
					bottom: `${ gridY * BASE_UNIT_PX }px`,
				},
			} );

			return (
				<div { ...blockProps }>
					<TsumikiSvg attrs={ attributes } />
				</div>
			);
		},
	} );
}
