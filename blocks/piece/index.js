/**
 * ブロック: 積み木ピース (tsumiki-blocks/piece)
 *
 * 1つ1つの積み木を表現する最小単位のブロックです。
 * InspectorControls（右サイドバー）を使い、
 * 形・色・質感・焼き印を直感的にカスタマイズできます。
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var registerBlockType = wp.blocks.registerBlockType;
	var blockEditor = wp.blockEditor;
	var useBlockProps = blockEditor.useBlockProps;
	var InspectorControls = blockEditor.InspectorControls;
	var components = wp.components;
	var PanelBody = components.PanelBody;
	var Button = components.Button;
	var SelectControl = components.SelectControl;
	var TextControl = components.TextControl;
	var ColorPalette = components.ColorPalette;

	var lib = window.TsumikiBlocksLib;

	registerBlockType( 'tsumiki-blocks/piece', {
		icon: lib.renderBlockIcon( el, 'piece' ),

		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;

			var shape = attributes.shape;
			var color = attributes.color;
			var texture = attributes.texture;
			var label = attributes.label;

			var blockProps = useBlockProps( {
				className: 'tsumiki-piece tsumiki-piece--texture-' + texture,
				'data-shape': shape,
			} );

			return el(
				Fragment,
				null,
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
