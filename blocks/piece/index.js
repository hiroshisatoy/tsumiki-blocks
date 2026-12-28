/**
 * ブロック: 積み木ピース (tsumiki-blocks/piece)
 *
 * 1つ1つの積み木を表現する最小単位のブロックです。
 * BlockControls（上部ツールバー）と InspectorControls（右サイドバー）の両方を使い、
 * 形・色・質感・大きさ・回転・焼き印を直感的にカスタマイズできます。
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
	var ButtonGroup = components.ButtonGroup;
	var RangeControl = components.RangeControl;
	var SelectControl = components.SelectControl;
	var TextControl = components.TextControl;
	var ColorPalette = components.ColorPalette;
	var ToolbarGroup = components.ToolbarGroup;
	var ToolbarButton = components.ToolbarButton;

	var lib = window.TsumikiBlocksLib;

	registerBlockType( 'tsumiki-blocks/piece', {
		icon: lib.renderBlockIcon( el, 'piece' ),

		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;

			var shape = attributes.shape;
			var color = attributes.color;
			var texture = attributes.texture;
			var size = attributes.size;
			var unitPx = attributes.unitPx;
			var widthMultiplier = attributes.widthMultiplier;
			var rotation = attributes.rotation;
			var label = attributes.label;

			var blockProps = useBlockProps( {
				className: 'tsumiki-piece tsumiki-piece--texture-' + texture,
				'data-shape': shape,
			} );

			function rotateClockwise() {
				setAttributes( { rotation: ( ( Number( rotation ) || 0 ) + 90 ) % 360 } );
			}

			function selectSizePreset( sizeObj ) {
				setAttributes( {
					size: sizeObj.id,
					unitPx: sizeObj.px,
				} );
			}

			return el(
				Fragment,
				null,
				// 上部ツールバー：素早く回転・サイズ切替
				el(
					BlockControls,
					null,
					el(
						ToolbarGroup,
						null,
						el( ToolbarButton, {
							icon: 'image-rotate-right',
							label: '90°回転（現在 ' + rotation + '°）',
							onClick: rotateClockwise,
						} )
					),
					el(
						ToolbarGroup,
						null,
						lib.SIZES.map( function ( s ) {
							return el( ToolbarButton, {
								key: s.id,
								label: 'サイズ: ' + s.label,
								isPressed: size === s.id && unitPx === s.px,
								onClick: function () {
									selectSizePreset( s );
								},
								text: s.id.toUpperCase(),
							} );
						} )
					)
				),

				// 右サイドバー：詳しいカスタマイズパネル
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
											setAttributes( { shape: item.id } );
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

					// 3. 大きさと回転
					el(
						PanelBody,
						{ title: '大きさと向き', initialOpen: true },
						el( 'p', { className: 'tsumiki-editor-field-label' }, 'サイズプリセット' ),
						el(
							ButtonGroup,
							{ className: 'tsumiki-editor-size-group' },
							lib.SIZES.map( function ( s ) {
								return el(
									Button,
									{
										key: s.id,
										variant: size === s.id && unitPx === s.px ? 'primary' : 'secondary',
										onClick: function () {
											selectSizePreset( s );
										},
									},
									s.label
								);
							} )
						),
						el( RangeControl, {
							label: '基本サイズ（1ユニットのpx）',
							value: unitPx,
							min: 24,
							max: 120,
							step: 4,
							onChange: function ( val ) {
								setAttributes( { size: 'custom', unitPx: val } );
							},
						} ),
						el( RangeControl, {
							label: '横幅の倍率',
							value: widthMultiplier,
							min: 0.5,
							max: 3,
							step: 0.25,
							help: '他の積み木と幅をぴったり合わせたいときに微調整できます。',
							onChange: function ( val ) {
								setAttributes( { widthMultiplier: val } );
							},
						} ),
						el( 'p', { className: 'tsumiki-editor-field-label' }, '回転角度' ),
						el(
							ButtonGroup,
							{ className: 'tsumiki-editor-size-group' },
							[ 0, 90, 180, 270 ].map( function ( deg ) {
								return el(
									Button,
									{
										key: deg,
										variant: rotation === deg ? 'primary' : 'secondary',
										onClick: function () {
											setAttributes( { rotation: deg } );
										},
									},
									deg + '°'
								);
							} )
						)
					),

					// 4. おまけ：焼き印・ラベル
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
			var blockProps = useBlockProps.save( {
				className: 'tsumiki-piece tsumiki-piece--texture-' + ( attributes.texture || 'wood' ),
				'data-shape': attributes.shape || 'square',
			} );

			return el(
				'div',
				blockProps,
				lib.renderTsumikiSvg( el, attributes )
			);
		},
	} );
} )( window.wp );
