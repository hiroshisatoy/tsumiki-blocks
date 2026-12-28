/**
 * ブロック: 積み木の段（横並び） (tsumiki-blocks/row)
 *
 * InnerBlocks の orientation: 'horizontal' を使って、
 * 複数の「積み木ピース」を横一列に並べられるコンテナブロックです。
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var registerBlockType = wp.blocks.registerBlockType;
	var blockEditor = wp.blockEditor;
	var useBlockProps = blockEditor.useBlockProps;
	var useInnerBlocksProps = blockEditor.useInnerBlocksProps;
	var InspectorControls = blockEditor.InspectorControls;
	var BlockControls = blockEditor.BlockControls;
	var components = wp.components;
	var PanelBody = components.PanelBody;
	var RangeControl = components.RangeControl;
	var SelectControl = components.SelectControl;
	var ToolbarGroup = components.ToolbarGroup;
	var ToolbarButton = components.ToolbarButton;

	var lib = window.TsumikiBlocksLib;

	var ALLOWED_BLOCKS = [ 'tsumiki-blocks/piece' ];
	var DEFAULT_TEMPLATE = [
		[ 'tsumiki-blocks/piece', { shape: 'square', color: '#E8B87D', unitPx: 56 } ],
		[ 'tsumiki-blocks/piece', { shape: 'square', color: '#E2554B', unitPx: 56 } ],
	];

	function buildRowStyle( attributes ) {
		var style = {
			justifyContent: attributes.justify || 'center',
			alignItems: attributes.verticalAlign || 'flex-end',
			gap: ( Number( attributes.gap ) || 0 ) + 'px',
		};
		if ( attributes.offsetX ) {
			style.transform = 'translateX(' + Number( attributes.offsetX ) + 'px)';
		}
		return style;
	}

	registerBlockType( 'tsumiki-blocks/row', {
		icon: lib ? lib.renderBlockIcon( el, 'row' ) : 'columns',

		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;

			var blockProps = useBlockProps( {
				className: 'tsumiki-row',
				style: buildRowStyle( attributes ),
			} );

			var innerBlocksProps = useInnerBlocksProps( blockProps, {
				allowedBlocks: ALLOWED_BLOCKS,
				template: DEFAULT_TEMPLATE,
				orientation: 'horizontal',
			} );

			return el(
				Fragment,
				null,
				el(
					BlockControls,
					null,
					el(
						ToolbarGroup,
						null,
						el( ToolbarButton, {
							icon: 'editor-alignleft',
							label: '左揃え',
							isPressed: attributes.justify === 'flex-start',
							onClick: function () {
								setAttributes( { justify: 'flex-start' } );
							},
						} ),
						el( ToolbarButton, {
							icon: 'editor-aligncenter',
							label: '中央揃え',
							isPressed: attributes.justify === 'center',
							onClick: function () {
								setAttributes( { justify: 'center' } );
							},
						} ),
						el( ToolbarButton, {
							icon: 'editor-alignright',
							label: '右揃え',
							isPressed: attributes.justify === 'flex-end',
							onClick: function () {
								setAttributes( { justify: 'flex-end' } );
							},
						} )
					)
				),

				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: '段のレイアウト設定', initialOpen: true },
						el( SelectControl, {
							label: '横方向の揃え',
							value: attributes.justify,
							options: [
								{ label: '中央揃え', value: 'center' },
								{ label: '左揃え', value: 'flex-start' },
								{ label: '右揃え', value: 'flex-end' },
								{ label: '均等配置（間を空ける）', value: 'space-between' },
							],
							onChange: function ( val ) {
								setAttributes( { justify: val } );
							},
						} ),
						el( SelectControl, {
							label: '上下の揃え（接地位置）',
							value: attributes.verticalAlign,
							options: [
								{ label: '下揃え（床・下の段にピタッと乗せる）', value: 'flex-end' },
								{ label: '中央揃え', value: 'center' },
								{ label: '上揃え（天井に揃える）', value: 'flex-start' },
							],
							onChange: function ( val ) {
								setAttributes( { verticalAlign: val } );
							},
						} ),
						el( RangeControl, {
							label: '積み木同士のすき間（px）',
							value: attributes.gap,
							min: 0,
							max: 120,
							step: 2,
							help: '0にすると隣の積み木とぴったり密着します。',
							onChange: function ( val ) {
								setAttributes( { gap: val } );
							},
						} ),
						el( RangeControl, {
							label: '左右のずらし（オフセット px）',
							value: attributes.offsetX,
							min: -160,
							max: 160,
							step: 4,
							help: 'レンガ積みのように少しずらして積みたいときに便利です。',
							onChange: function ( val ) {
								setAttributes( { offsetX: val } );
							},
						} )
					)
				),

				el( 'div', innerBlocksProps )
			);
		},

		save: function ( props ) {
			var attributes = props.attributes;
			var blockProps = useBlockProps.save( {
				className: 'tsumiki-row',
				style: buildRowStyle( attributes ),
			} );
			var innerBlocksProps = useInnerBlocksProps.save( blockProps );

			return el( 'div', innerBlocksProps );
		},
	} );
} )( window.wp );
