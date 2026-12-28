/**
 * ブロック: 積み木ステージ (tsumiki-blocks/stage)
 *
 * 積み木作品を飾るための親コンテナブロックです。
 * - InnerBlocks による親子構造（ステージ ＞ 段 ＞ ピース）
 * - wp.blocks.createBlocksFromInnerBlocksTemplate + replaceInnerBlocks による
 *   ワンクリック「お手本プリセット」差し替え機能
 * - フロントエンドで遊べる「崩すボタン」ON/OFF
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var registerBlockType = wp.blocks.registerBlockType;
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
	var useDispatch = wp.data.useDispatch;

	var lib = window.TsumikiBlocksLib;

	var ALLOWED_BLOCKS = [ 'tsumiki-blocks/row', 'tsumiki-blocks/piece' ];

	registerBlockType( 'tsumiki-blocks/stage', {
		icon: lib.renderBlockIcon( el, 'stage' ),

		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;
			var clientId = props.clientId;

			var blockEditorDispatch = useDispatch( 'core/block-editor' );

			var theme = attributes.theme || 'wood-table';
			var alignment = attributes.alignment || 'center';
			var rowGap = Number( attributes.rowGap ) || 0;
			var showCollapseButton = attributes.showCollapseButton !== false;
			var stageTitle = attributes.stageTitle || '';

			var blockProps = useBlockProps( {
				className: 'tsumiki-stage tsumiki-stage--theme-' + theme + ' tsumiki-stage--align-' + alignment,
			} );

			var innerBlocksProps = useInnerBlocksProps(
				{
					className: 'tsumiki-stage__canvas',
					style: { gap: rowGap + 'px' },
				},
				{
					allowedBlocks: ALLOWED_BLOCKS,
					template: lib.PRESETS.house.template,
				}
			);

			function applyPreset( presetKey ) {
				var preset = lib.PRESETS[ presetKey ];
				if ( ! preset || ! blockEditorDispatch || ! blockEditorDispatch.replaceInnerBlocks ) {
					return;
				}
				var newBlocks = createBlocksFromInnerBlocksTemplate( preset.template );
				blockEditorDispatch.replaceInnerBlocks( clientId, newBlocks, false );
			}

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
							'ボタンを押すと、ステージ内の積み木をお手本どおりに組み替えます。そこから自由に改造して遊べます！'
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

					// 2. ステージの見た目
					el(
						PanelBody,
						{ title: 'ステージの見た目', initialOpen: true },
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
						el( SelectControl, {
							label: 'ステージ全体の揃え',
							value: alignment,
							options: [
								{ label: '中央', value: 'center' },
								{ label: '左寄せ', value: 'left' },
								{ label: '右寄せ', value: 'right' },
							],
							onChange: function ( val ) {
								setAttributes( { alignment: val } );
							},
						} ),
						el( RangeControl, {
							label: '段と段のすき間（px）',
							value: rowGap,
							min: 0,
							max: 40,
							step: 2,
							help: '通常は 0（ぴったり積み重ね）がおすすめです。',
							onChange: function ( val ) {
								setAttributes( { rowGap: val } );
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
					el( 'div', innerBlocksProps ),
					el( 'div', { className: 'tsumiki-stage__floor', 'aria-hidden': 'true' } ),
					showCollapseButton
						? el(
							'div',
							{ className: 'tsumiki-stage__controls' },
							el(
								'span',
								{ className: 'tsumiki-stage__preview-badge' },
								'💥 公開ページでは「積み木を崩す」ボタンで遊べます'
							)
						)
						: null
				)
			);
		},

		save: function ( props ) {
			var attributes = props.attributes;
			var theme = attributes.theme || 'wood-table';
			var alignment = attributes.alignment || 'center';
			var rowGap = Number( attributes.rowGap ) || 0;
			var showCollapseButton = attributes.showCollapseButton !== false;
			var stageTitle = attributes.stageTitle || '';

			var blockProps = useBlockProps.save( {
				className: 'tsumiki-stage tsumiki-stage--theme-' + theme + ' tsumiki-stage--align-' + alignment,
				'data-tsumiki-stage': 'true',
			} );

			var innerBlocksProps = useInnerBlocksProps.save( {
				className: 'tsumiki-stage__canvas',
				style: { gap: rowGap + 'px' },
			} );

			return el(
				'div',
				blockProps,
				stageTitle
					? el( 'div', { className: 'tsumiki-stage__header' }, el( 'span', { className: 'tsumiki-stage__title' }, stageTitle ) )
					: null,
				el( 'div', innerBlocksProps ),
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
