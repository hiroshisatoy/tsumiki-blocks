/**
 * ブロック: 積み木ステージ (tsumiki-blocks/stage) — JSX/TypeScript版
 *
 * 直感的な「積み木トレイ」＆「配置決定モード」：
 * - ステージ下のトレイから形・色を選ぶと「配置モード」になり、
 *   ステージ上で実物プレビューがグリッドにスナップ、クリックで配置決定！
 * - 既存の積み木を選択して「✋ 場所を動かす」を押すと「移動モード」になり、
 *   他の積み木の上も含めて好きな位置をクリックして配置決定できます。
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
	SHAPES,
	PALETTE,
	STAGE_THEMES,
	PRESETS,
	getShapeMeta,
	TsumikiSvg,
	BlockIcon,
	resolvePlacement,
	settleAllPieces,
	type GridItem,
} from '../shapes';

const ALLOWED_BLOCKS = [ 'tsumiki-blocks/piece' ];

type PlacementMode =
	| { type: 'idle' }
	| { type: 'add'; shape: string; color: string }
	| { type: 'move'; pieceId: string; shape: string; color: string; texture: string; label: string };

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
			const { attributes, setAttributes, clientId } = props;
			const theme = attributes.theme || 'wood-table';
			const gridCols = Number( attributes.gridCols ) || DEFAULT_GRID_COLS;
			const gridRows = Number( attributes.gridRows ) || DEFAULT_GRID_ROWS;
			const showCollapseButton = attributes.showCollapseButton !== false;
			const stageTitle = attributes.stageTitle || '';

			const canvasRef = useRef< HTMLDivElement | null >( null );
			const [ trayColor, setTrayColor ] = useState< string >( '#E8B87D' );
			const [ mode, setMode ] = useState< PlacementMode >( { type: 'idle' } );
			const [ preview, setPreview ] = useState< { x: number; y: number } | null >( null );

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

			// Escキーで配置・移動モードを終了
			useEffect( () => {
				if ( mode.type === 'idle' ) {
					return;
				}
				function onKeyDown( e: KeyboardEvent ) {
					if ( e.key === 'Escape' ) {
						setMode( { type: 'idle' } );
						setPreview( null );
					}
				}
				window.addEventListener( 'keydown', onKeyDown );
				return () => window.removeEventListener( 'keydown', onKeyDown );
			}, [ mode.type ] );

			// 下のブロックが削除・移動されて浮いたブロックがあれば支えのある高さへ自動着地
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

			function computeSnapFromEvent( e: React.MouseEvent, activeMode: PlacementMode ) {
				if ( activeMode.type === 'idle' ) {
					return null;
				}
				const node = canvasRef.current;
				if ( ! node ) {
					return null;
				}
				const meta = getShapeMeta( activeMode.shape );
				const rect = node.getBoundingClientRect();
				const relX = e.clientX - rect.left;
				const relYFromBottom = rect.bottom - e.clientY;
				const rawX = Math.floor( ( relX - ( meta.unitsW * BASE_UNIT_PX ) / 2 ) / BASE_UNIT_PX + 0.5 );
				const rawY = Math.floor( relYFromBottom / BASE_UNIT_PX );

				const allItems = toGridItems( innerBlocks );
				const others =
					activeMode.type === 'move'
						? allItems.filter( ( item ) => item.id !== activeMode.pieceId )
						: allItems;

				return resolvePlacement( others, rawX, rawY, meta.unitsW, meta.unitsH, gridCols, gridRows );
			}

			function handleOverlayMouseMove( e: React.MouseEvent ) {
				const resolved = computeSnapFromEvent( e, mode );
				if ( resolved ) {
					if ( ! preview || preview.x !== resolved.x || preview.y !== resolved.y ) {
						setPreview( resolved );
					}
				} else if ( preview ) {
					setPreview( null );
				}
			}

			function handleOverlayClick( e: React.MouseEvent ) {
				e.preventDefault();
				e.stopPropagation();
				const resolved = computeSnapFromEvent( e, mode );
				if ( ! resolved ) {
					return;
				}

				if ( mode.type === 'add' ) {
					const newBlock = createBlock( 'tsumiki-blocks/piece', {
						shape: mode.shape,
						color: mode.color,
						gridX: resolved.x,
						gridY: resolved.y,
					} );
					// 配置後もそのまま続けて置けるように selectBlock=false で挿入
					blockEditorDispatch.insertBlock( newBlock, innerBlocks.length, clientId, false );
					setPreview( null );
				} else if ( mode.type === 'move' ) {
					blockEditorDispatch.updateBlockAttributes( mode.pieceId, {
						gridX: resolved.x,
						gridY: resolved.y,
					} );
					setMode( { type: 'idle' } );
					setPreview( null );
				}
			}

			function selectTrayShape( shapeId: string ) {
				if ( mode.type === 'add' && mode.shape === shapeId ) {
					setMode( { type: 'idle' } );
					setPreview( null );
					return;
				}
				setMode( { type: 'add', shape: shapeId, color: trayColor } );
				setPreview( null );
			}

			function selectTrayColor( color: string ) {
				setTrayColor( color );
				if ( mode.type === 'add' ) {
					setMode( { ...mode, color } );
				} else if ( selectedPiece && blockEditorDispatch?.updateBlockAttributes ) {
					blockEditorDispatch.updateBlockAttributes( selectedPiece.clientId, { color } );
				}
			}

			function startMoveSelectedPiece() {
				if ( ! selectedPiece ) {
					return;
				}
				setMode( {
					type: 'move',
					pieceId: selectedPiece.clientId,
					shape: selectedPiece.attributes.shape || 'square',
					color: selectedPiece.attributes.color || '#E8B87D',
					texture: selectedPiece.attributes.texture || 'wood',
					label: selectedPiece.attributes.label || '',
				} );
				setPreview( null );
			}

			function exitMode() {
				setMode( { type: 'idle' } );
				setPreview( null );
			}

			function applyPreset( presetKey: string ) {
				const preset = PRESETS[ presetKey ];
				if ( ! preset || ! blockEditorDispatch?.replaceInnerBlocks ) {
					return;
				}
				exitMode();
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
					className: 'tsumiki-stage__canvas',
					style: canvasStyle,
				} as any,
				{
					allowedBlocks: ALLOWED_BLOCKS,
					template: PRESETS.house.template as any,
					renderAppender: false,
				} as any
			);

			const isPlacing = mode.type !== 'idle';
			const activeColor = mode.type === 'add' ? mode.color : selectedPiece?.attributes?.color || trayColor;

			return (
				<>
					<InspectorControls>
						<PanelBody title="お手本プリセット（ワンクリック配置）" initialOpen={ true }>
							<p className="tsumiki-editor-help">
								ボタンを押すと、ステージ内の積み木をお手本どおりに組み替えます。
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

						{ isPlacing ? (
							<div className="tsumiki-stage__mode-banner">
								<span>
									{ mode.type === 'add'
										? `🧱 配置モード（${ getShapeMeta( mode.shape ).label }）：ステージ上でクリックすると配置決定します（連続配置OK）`
										: '✋ 移動モード：動かしたい場所をステージ上でクリックすると配置決定します' }
								</span>
								<Button variant="primary" size="small" onClick={ exitMode }>
									✓ 配置を終了
								</Button>
							</div>
						) : null }

						<div className="tsumiki-stage__viewport">
							<div className="tsumiki-stage__canvas-wrap" style={ canvasStyle }>
								<div { ...innerBlocksProps } />

								{ isPlacing ? (
									<div
										className="tsumiki-stage__overlay"
										onMouseMove={ handleOverlayMouseMove }
										onMouseLeave={ () => setPreview( null ) }
										onClick={ handleOverlayClick }
									>
										{ preview ? (
											<div
												className="tsumiki-stage__ghost-piece"
												style={ {
													left: `${ preview.x * BASE_UNIT_PX }px`,
													bottom: `${ preview.y * BASE_UNIT_PX }px`,
												} }
											>
												<TsumikiSvg
													attrs={ {
														shape: mode.shape,
														color: mode.color,
														texture: mode.type === 'move' ? mode.texture : 'wood',
														label: mode.type === 'move' ? mode.label : '',
													} }
												/>
												<span className="tsumiki-stage__ghost-tag">クリックで配置</span>
											</div>
										) : null }
									</div>
								) : null }
							</div>
						</div>

						<div className="tsumiki-stage__floor" aria-hidden="true" />

						{/* エディタ専用：積み木トレイ（形を選んでクリックで配置決定！） */}
						<div className="tsumiki-stage__tray">
							<div className="tsumiki-stage__tray-top">
								<span className="tsumiki-stage__tray-label">
									{ isPlacing ? '別の形に切り替え：' : '① 形を選んでステージ上でクリック配置：' }
								</span>
								{ selectedPiece && ! isPlacing ? (
									<Button variant="primary" size="small" onClick={ startMoveSelectedPiece }>
										✋ 選択中の積み木を別の場所へ動かす
									</Button>
								) : null }
							</div>

							<div className="tsumiki-stage__tray-shapes">
								{ SHAPES.map( ( item ) => {
									const isActive = mode.type === 'add' && mode.shape === item.id;
									return (
										<button
											key={ item.id }
											type="button"
											className={ `tsumiki-tray-shape${ isActive ? ' is-active' : '' }` }
											onClick={ () => selectTrayShape( item.id ) }
											title={ `${ item.label } を配置` }
										>
											<span className="tsumiki-tray-shape__icon">{ item.short }</span>
											<span className="tsumiki-tray-shape__name">{ item.label }</span>
										</button>
									);
								} ) }
							</div>

							<div className="tsumiki-stage__tray-colors">
								<span className="tsumiki-stage__tray-label">色：</span>
								{ PALETTE.map( ( p ) => (
									<button
										key={ p.color }
										type="button"
										className={ `tsumiki-tray-color${ activeColor === p.color ? ' is-active' : '' }` }
										style={ { backgroundColor: p.color } }
										title={ p.name }
										aria-label={ p.name }
										onClick={ () => selectTrayColor( p.color ) }
									/>
								) ) }
							</div>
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
