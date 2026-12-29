/**
 * Tsumiki Blocks - 積み木の形・色・質感・2Dグリッド配置ロジック・SVG描画（JSX/TS）
 */
import type { ReactNode } from 'react';

export interface ShapeMeta {
	id: string;
	label: string;
	short: string;
	unitsW: number;
	unitsH: number;
}

export interface GridItem {
	id: string;
	x: number;
	y: number;
	w: number;
	h: number;
}

export interface PieceAttrs {
	shape?: string;
	color?: string;
	texture?: string;
	label?: string;
	gridX?: number;
	gridY?: number;
}

export const BASE_UNIT_PX = 56;
export const DEFAULT_GRID_COLS = 10;
export const DEFAULT_GRID_ROWS = 6;

export const SHAPES: ShapeMeta[] = [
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

export const PALETTE = [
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

export const TEXTURES = [
	{ id: 'wood', label: '木目（ナチュラル）' },
	{ id: 'matte', label: 'マット塗装' },
	{ id: 'pastel', label: 'パステル調' },
	{ id: 'acrylic', label: 'クリア（アクリル積み木）' },
];

export const STAGE_THEMES = [
	{ id: 'wood-table', label: '木製テーブル' },
	{ id: 'sky-meadow', label: '青空と芝生' },
	{ id: 'playroom', label: 'プレイルーム' },
	{ id: 'grid-mat', label: '設計図マット（方眼）' },
	{ id: 'minimal', label: 'シンプル（白）' },
];

export interface PresetDef {
	label: string;
	description: string;
	template: Array< [ string, PieceAttrs ] >;
}

export const PRESETS: Record< string, PresetDef > = {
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

export function getShapeMeta( shapeId?: string ): ShapeMeta {
	return SHAPES.find( ( s ) => s.id === shapeId ) || SHAPES[ 0 ];
}

function adjustHexColor( hex: string, amount: number ): string {
	if ( ! hex || typeof hex !== 'string' ) {
		return '#E8B87D';
	}
	let clean = hex.replace( '#', '' );
	if ( clean.length === 3 ) {
		clean = clean[ 0 ] + clean[ 0 ] + clean[ 1 ] + clean[ 1 ] + clean[ 2 ] + clean[ 2 ];
	}
	if ( clean.length !== 6 ) {
		return hex;
	}
	const num = parseInt( clean, 16 );
	if ( isNaN( num ) ) {
		return hex;
	}
	const r = Math.min( 255, Math.max( 0, ( ( num >> 16 ) & 255 ) + amount ) );
	const g = Math.min( 255, Math.max( 0, ( ( num >> 8 ) & 255 ) + amount ) );
	const b = Math.min( 255, Math.max( 0, ( num & 255 ) + amount ) );
	return (
		'#' +
		( '0' + r.toString( 16 ) ).slice( -2 ) +
		( '0' + g.toString( 16 ) ).slice( -2 ) +
		( '0' + b.toString( 16 ) ).slice( -2 )
	);
}

function buildShapeElements(
	shapeId: string,
	w: number,
	h: number,
	color: string,
	texture: string
): ReactNode[] {
	const isAcrylic = texture === 'acrylic';
	const isPastel = texture === 'pastel';
	const isWood = texture === 'wood';

	const baseFill = isPastel ? adjustHexColor( color, 34 ) : color;
	const strokeColor = adjustHexColor( baseFill, -38 );
	const highlightColor = `rgba(255,255,255,${ isAcrylic ? '0.52' : '0.32' })`;
	const shadowColor = `rgba(0,0,0,${ isAcrylic ? '0.12' : '0.16' })`;
	const grainColor = adjustHexColor( baseFill, -24 );
	const fillOpacity = isAcrylic ? 0.68 : 1;

	const r = Math.min( 3, Math.min( w, h ) * 0.06 );
	const pad = 0.75;
	const iw = w - pad * 2;
	const ih = h - pad * 2;
	const nodes: ReactNode[] = [];

	if (
		shapeId === 'square' ||
		shapeId === 'rect-h' ||
		shapeId === 'rect-v' ||
		shapeId === 'long-bar' ||
		shapeId === 'long-pillar'
	) {
		nodes.push(
			<rect
				key="body"
				x={ pad }
				y={ pad }
				width={ iw }
				height={ ih }
				rx={ r }
				ry={ r }
				fill={ baseFill }
				fillOpacity={ fillOpacity }
				stroke={ strokeColor }
				strokeWidth={ 1.5 }
			/>,
			<path
				key="hi"
				d={ `M ${ pad + r } ${ pad + 2 } L ${ w - pad - r } ${ pad + 2 } M ${ pad + 2 } ${ pad + r } L ${ pad + 2 } ${ h - pad - r }` }
				stroke={ highlightColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>,
			<path
				key="sh"
				d={ `M ${ pad + r } ${ h - pad - 2 } L ${ w - pad - r } ${ h - pad - 2 } M ${ w - pad - 2 } ${ pad + r } L ${ w - pad - 2 } ${ h - pad - r }` }
				stroke={ shadowColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>
		);
		if ( isWood ) {
			const lines = Math.max( 2, Math.floor( h / 18 ) );
			for ( let i = 1; i <= lines; i++ ) {
				const ly = pad + ( ih / ( lines + 1 ) ) * i;
				nodes.push(
					<path
						key={ `grain-${ i }` }
						d={ `M ${ pad + 5 } ${ ly.toFixed( 1 ) } Q ${ ( w * 0.35 ).toFixed( 1 ) } ${ ( ly - 2.5 ).toFixed( 1 ) } ${ ( w * 0.65 ).toFixed( 1 ) } ${ ( ly + 2 ).toFixed( 1 ) } T ${ w - pad - 5 } ${ ly.toFixed( 1 ) }` }
						stroke={ grainColor }
						strokeOpacity={ 0.35 }
						strokeWidth={ 1.2 }
						fill="none"
					/>
				);
			}
		}
	} else if ( shapeId === 'triangle' ) {
		const triPath = `M ${ ( w / 2 ).toFixed( 1 ) } ${ pad + 1 } L ${ w - pad - 1 } ${ h - pad } L ${ pad + 1 } ${ h - pad } Z`;
		nodes.push(
			<path
				key="body"
				d={ triPath }
				fill={ baseFill }
				fillOpacity={ fillOpacity }
				stroke={ strokeColor }
				strokeWidth={ 1.5 }
				strokeLinejoin="round"
			/>,
			<path
				key="hi"
				d={ `M ${ ( w / 2 ).toFixed( 1 ) } ${ pad + 5 } L ${ pad + 6 } ${ h - pad - 3 }` }
				stroke={ highlightColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>,
			<path
				key="sh"
				d={ `M ${ pad + 6 } ${ h - pad - 2.5 } L ${ w - pad - 6 } ${ h - pad - 2.5 }` }
				stroke={ shadowColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>
		);
		if ( isWood ) {
			nodes.push(
				<path
					key="grain-1"
					d={ `M ${ ( w * 0.28 ).toFixed( 1 ) } ${ ( h * 0.62 ).toFixed( 1 ) } Q ${ ( w * 0.5 ).toFixed( 1 ) } ${ ( h * 0.58 ).toFixed( 1 ) } ${ ( w * 0.72 ).toFixed( 1 ) } ${ ( h * 0.62 ).toFixed( 1 ) }` }
					stroke={ grainColor }
					strokeOpacity={ 0.35 }
					strokeWidth={ 1.2 }
					fill="none"
				/>,
				<path
					key="grain-2"
					d={ `M ${ ( w * 0.16 ).toFixed( 1 ) } ${ ( h * 0.8 ).toFixed( 1 ) } Q ${ ( w * 0.5 ).toFixed( 1 ) } ${ ( h * 0.84 ).toFixed( 1 ) } ${ ( w * 0.84 ).toFixed( 1 ) } ${ ( h * 0.8 ).toFixed( 1 ) }` }
					stroke={ grainColor }
					strokeOpacity={ 0.35 }
					strokeWidth={ 1.2 }
					fill="none"
				/>
			);
		}
	} else if ( shapeId === 'right-triangle-left' ) {
		const rtlPath = `M ${ w - pad } ${ pad } L ${ w - pad } ${ h - pad } L ${ pad } ${ h - pad } Z`;
		nodes.push(
			<path
				key="body"
				d={ rtlPath }
				fill={ baseFill }
				fillOpacity={ fillOpacity }
				stroke={ strokeColor }
				strokeWidth={ 1.5 }
				strokeLinejoin="round"
			/>,
			<path
				key="hi"
				d={ `M ${ w - pad - 4 } ${ pad + 5 } L ${ pad + 5 } ${ h - pad - 4 }` }
				stroke={ highlightColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>,
			<path
				key="sh"
				d={ `M ${ pad + 6 } ${ h - pad - 2.5 } L ${ w - pad - 4 } ${ h - pad - 2.5 }` }
				stroke={ shadowColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>
		);
		if ( isWood ) {
			nodes.push(
				<path
					key="grain-1"
					d={ `M ${ ( w * 0.36 ).toFixed( 1 ) } ${ ( h * 0.72 ).toFixed( 1 ) } Q ${ ( w * 0.65 ).toFixed( 1 ) } ${ ( h * 0.69 ).toFixed( 1 ) } ${ w - pad - 5 } ${ ( h * 0.72 ).toFixed( 1 ) }` }
					stroke={ grainColor }
					strokeOpacity={ 0.35 }
					strokeWidth={ 1.2 }
					fill="none"
				/>
			);
		}
	} else if ( shapeId === 'right-triangle-right' || shapeId === 'right-triangle' ) {
		const rtPath = `M ${ pad } ${ pad } L ${ w - pad } ${ h - pad } L ${ pad } ${ h - pad } Z`;
		nodes.push(
			<path
				key="body"
				d={ rtPath }
				fill={ baseFill }
				fillOpacity={ fillOpacity }
				stroke={ strokeColor }
				strokeWidth={ 1.5 }
				strokeLinejoin="round"
			/>,
			<path
				key="hi"
				d={ `M ${ pad + 2.5 } ${ pad + 6 } L ${ pad + 2.5 } ${ h - pad - 4 }` }
				stroke={ highlightColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>,
			<path
				key="sh"
				d={ `M ${ pad + 4 } ${ h - pad - 2.5 } L ${ w - pad - 6 } ${ h - pad - 2.5 }` }
				stroke={ shadowColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>
		);
		if ( isWood ) {
			nodes.push(
				<path
					key="grain-1"
					d={ `M ${ pad + 5 } ${ ( h * 0.72 ).toFixed( 1 ) } Q ${ ( w * 0.35 ).toFixed( 1 ) } ${ ( h * 0.69 ).toFixed( 1 ) } ${ ( w * 0.64 ).toFixed( 1 ) } ${ ( h * 0.72 ).toFixed( 1 ) }` }
					stroke={ grainColor }
					strokeOpacity={ 0.35 }
					strokeWidth={ 1.2 }
					fill="none"
				/>
			);
		}
	} else if ( shapeId === 'circle' ) {
		const cx = w / 2;
		const cy = h / 2;
		const rx = Math.max( 4, iw / 2 );
		const ry = Math.max( 4, ih / 2 );
		nodes.push(
			<ellipse
				key="body"
				cx={ cx }
				cy={ cy }
				rx={ rx }
				ry={ ry }
				fill={ baseFill }
				fillOpacity={ fillOpacity }
				stroke={ strokeColor }
				strokeWidth={ 1.5 }
			/>,
			<path
				key="hi"
				d={ `M ${ ( cx - rx * 0.55 ).toFixed( 1 ) } ${ ( cy - ry * 0.45 ).toFixed( 1 ) } A ${ ( rx * 0.7 ).toFixed( 1 ) } ${ ( ry * 0.7 ).toFixed( 1 ) } 0 0 1 ${ ( cx + rx * 0.35 ).toFixed( 1 ) } ${ ( cy - ry * 0.62 ).toFixed( 1 ) }` }
				stroke={ highlightColor }
				strokeWidth={ 3.5 }
				strokeLinecap="round"
				fill="none"
			/>
		);
		if ( isWood ) {
			nodes.push(
				<ellipse
					key="ring-1"
					cx={ cx }
					cy={ cy }
					rx={ Number( ( rx * 0.62 ).toFixed( 1 ) ) }
					ry={ Number( ( ry * 0.62 ).toFixed( 1 ) ) }
					stroke={ grainColor }
					strokeOpacity={ 0.3 }
					strokeWidth={ 1.1 }
					fill="none"
				/>,
				<ellipse
					key="ring-2"
					cx={ cx }
					cy={ cy }
					rx={ Number( ( rx * 0.3 ).toFixed( 1 ) ) }
					ry={ Number( ( ry * 0.3 ).toFixed( 1 ) ) }
					stroke={ grainColor }
					strokeOpacity={ 0.25 }
					strokeWidth={ 1.1 }
					fill="none"
				/>
			);
		}
	} else if ( shapeId === 'semicircle' ) {
		const srx = iw / 2;
		const sry = ih;
		const semiPath = `M ${ pad } ${ h - pad } A ${ srx.toFixed( 1 ) } ${ sry.toFixed( 1 ) } 0 0 1 ${ w - pad } ${ h - pad } Z`;
		nodes.push(
			<path
				key="body"
				d={ semiPath }
				fill={ baseFill }
				fillOpacity={ fillOpacity }
				stroke={ strokeColor }
				strokeWidth={ 1.5 }
				strokeLinejoin="round"
			/>,
			<path
				key="hi"
				d={ `M ${ ( pad + srx * 0.25 ).toFixed( 1 ) } ${ ( h - pad - sry * 0.55 ).toFixed( 1 ) } A ${ ( srx * 0.8 ).toFixed( 1 ) } ${ ( sry * 0.8 ).toFixed( 1 ) } 0 0 1 ${ ( w / 2 + srx * 0.25 ).toFixed( 1 ) } ${ ( pad + sry * 0.14 ).toFixed( 1 ) }` }
				stroke={ highlightColor }
				strokeWidth={ 3.2 }
				strokeLinecap="round"
				fill="none"
			/>,
			<path
				key="sh"
				d={ `M ${ pad + 5 } ${ h - pad - 2.5 } L ${ w - pad - 5 } ${ h - pad - 2.5 }` }
				stroke={ shadowColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>
		);
		if ( isWood ) {
			nodes.push(
				<path
					key="grain-1"
					d={ `M ${ ( pad + iw * 0.14 ).toFixed( 1 ) } ${ ( h - pad - ih * 0.32 ).toFixed( 1 ) } Q ${ ( w / 2 ).toFixed( 1 ) } ${ ( h - pad - ih * 0.42 ).toFixed( 1 ) } ${ ( w - pad - iw * 0.14 ).toFixed( 1 ) } ${ ( h - pad - ih * 0.32 ).toFixed( 1 ) }` }
					stroke={ grainColor }
					strokeOpacity={ 0.35 }
					strokeWidth={ 1.2 }
					fill="none"
				/>
			);
		}
	} else if ( shapeId === 'arch' ) {
		const pillarW = iw * 0.24;
		const holeR = ( iw - pillarW * 2 ) / 2;
		const holeH = Math.min( ih * 0.62, holeR );
		const archPath =
			`M ${ pad + r } ${ pad }` +
			` L ${ w - pad - r } ${ pad }` +
			` Q ${ w - pad } ${ pad } ${ w - pad } ${ pad + r }` +
			` L ${ w - pad } ${ h - pad }` +
			` L ${ ( w - pad - pillarW ).toFixed( 1 ) } ${ h - pad }` +
			` A ${ holeR.toFixed( 1 ) } ${ holeH.toFixed( 1 ) } 0 0 0 ${ ( pad + pillarW ).toFixed( 1 ) } ${ h - pad }` +
			` L ${ pad } ${ h - pad }` +
			` L ${ pad } ${ pad + r }` +
			` Q ${ pad } ${ pad } ${ pad + r } ${ pad } Z`;
		nodes.push(
			<path
				key="body"
				d={ archPath }
				fill={ baseFill }
				fillOpacity={ fillOpacity }
				stroke={ strokeColor }
				strokeWidth={ 1.5 }
				strokeLinejoin="round"
			/>,
			<path
				key="hi"
				d={ `M ${ pad + r } ${ pad + 2.5 } L ${ w - pad - r } ${ pad + 2.5 }` }
				stroke={ highlightColor }
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>
		);
		if ( isWood ) {
			nodes.push(
				<path
					key="grain-1"
					d={ `M ${ pad + 6 } ${ ( pad + ih * 0.22 ).toFixed( 1 ) } Q ${ ( w / 2 ).toFixed( 1 ) } ${ ( pad + ih * 0.16 ).toFixed( 1 ) } ${ w - pad - 6 } ${ ( pad + ih * 0.22 ).toFixed( 1 ) }` }
					stroke={ grainColor }
					strokeOpacity={ 0.35 }
					strokeWidth={ 1.2 }
					fill="none"
				/>
			);
		}
	}

	if ( isAcrylic ) {
		nodes.push(
			<path
				key="gloss"
				d={ `M ${ ( w * 0.22 ).toFixed( 1 ) } ${ ( h * 0.16 ).toFixed( 1 ) } L ${ ( w * 0.38 ).toFixed( 1 ) } ${ ( h * 0.32 ).toFixed( 1 ) }` }
				stroke="rgba(255,255,255,0.65)"
				strokeWidth={ 3 }
				strokeLinecap="round"
				fill="none"
			/>
		);
	}

	return nodes;
}

export function TsumikiSvg( { attrs }: { attrs: PieceAttrs } ) {
	const shapeId = attrs.shape || 'square';
	const color = attrs.color || '#E8B87D';
	const texture = attrs.texture || 'wood';
	const label = attrs.label || '';

	const meta = getShapeMeta( shapeId );
	const outW = Math.round( meta.unitsW * BASE_UNIT_PX );
	const outH = Math.round( meta.unitsH * BASE_UNIT_PX );

	let labelX = outW / 2;
	let labelY = outH / 2;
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
	const fontSize = Math.max( 11, Math.min( 26, Math.round( Math.min( outW, outH ) * 0.34 ) ) );

	return (
		<svg
			className="tsumiki-piece__svg"
			width={ outW }
			height={ outH }
			viewBox={ `0 0 ${ outW } ${ outH }` }
			preserveAspectRatio="xMidYMid meet"
			style={ {
				width: `${ outW }px`,
				height: `${ outH }px`,
				aspectRatio: `${ outW } / ${ outH }`,
			} }
			role="img"
			aria-label={ meta.label + ( label ? `（${ label }）` : '' ) }
			xmlns="http://www.w3.org/2000/svg"
		>
			<g>{ buildShapeElements( shapeId, outW, outH, color, texture ) }</g>
			{ label ? (
				<text
					x={ labelX.toFixed( 1 ) }
					y={ labelY.toFixed( 1 ) }
					textAnchor="middle"
					dominantBaseline="central"
					fontSize={ fontSize }
					fontWeight="700"
					fill="rgba(55, 35, 20, 0.72)"
					style={ { pointerEvents: 'none', userSelect: 'none' } }
				>
					{ label }
				</text>
			) : null }
		</svg>
	);
}

export function BlockIcon( { variant }: { variant: 'stage' | 'piece' } ) {
	if ( variant === 'stage' ) {
		return (
			<svg width={ 24 } height={ 24 } viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
				<polygon points="12,3 20,10 4,10" fill="#E2554B" />
				<rect x={ 5 } y={ 11 } width={ 6 } height={ 7 } rx={ 1 } fill="#E8B87D" />
				<rect x={ 13 } y={ 11 } width={ 6 } height={ 7 } rx={ 1 } fill="#3D84C6" />
				<rect x={ 2 } y={ 19 } width={ 20 } height={ 3 } rx={ 1 } fill="#9C6B49" />
			</svg>
		);
	}
	return (
		<svg width={ 24 } height={ 24 } viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
			<rect x={ 4 } y={ 4 } width={ 16 } height={ 16 } rx={ 2.5 } fill="#E8B87D" stroke="#9C6B49" strokeWidth={ 1.5 } />
			<line x1={ 7 } y1={ 10 } x2={ 17 } y2={ 10 } stroke="#9C6B49" strokeOpacity={ 0.4 } strokeWidth={ 1.5 } />
			<line x1={ 7 } y1={ 14 } x2={ 17 } y2={ 14 } stroke="#9C6B49" strokeOpacity={ 0.4 } strokeWidth={ 1.5 } />
		</svg>
	);
}

// ============================================================================
// 2D 見えないグリッド配置・支え判定ロジック
// ============================================================================
function rectsOverlap(
	ax: number,
	ay: number,
	aw: number,
	ah: number,
	bx: number,
	by: number,
	bw: number,
	bh: number
): boolean {
	return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function hasCollision( others: GridItem[], x: number, y: number, w: number, h: number ): boolean {
	return others.some( ( o ) => rectsOverlap( x, y, w, h, o.x, o.y, o.w, o.h ) );
}

export function hasSupport( others: GridItem[], x: number, y: number, w: number ): boolean {
	if ( y <= 0 ) {
		return true;
	}
	return others.some( ( o ) => o.y + o.h === y && x < o.x + o.w && x + w > o.x );
}

export function canPlaceAt(
	others: GridItem[],
	x: number,
	y: number,
	w: number,
	h: number,
	cols: number,
	rows: number
): boolean {
	if ( x < 0 || y < 0 || x + w > cols || y + h > rows ) {
		return false;
	}
	if ( hasCollision( others, x, y, w, h ) ) {
		return false;
	}
	return hasSupport( others, x, y, w );
}

export function resolvePlacement(
	others: GridItem[],
	targetX: number,
	targetY: number,
	w: number,
	h: number,
	cols: number,
	rows: number
): { x: number; y: number } | null {
	const x = Math.max( 0, Math.min( cols - w, Math.round( targetX ) ) );
	const ty = Math.max( 0, Math.min( rows - h, Math.round( targetY ) ) );

	if ( ! hasCollision( others, x, ty, w, h ) ) {
		for ( let yDown = ty; yDown >= 0; yDown-- ) {
			if ( hasCollision( others, x, yDown, w, h ) ) {
				break;
			}
			if ( hasSupport( others, x, yDown, w ) ) {
				return { x, y: yDown };
			}
		}
	}

	for ( let yUp = ty; yUp <= rows - h; yUp++ ) {
		if ( canPlaceAt( others, x, yUp, w, h, cols, rows ) ) {
			return { x, y: yUp };
		}
	}

	for ( let yAlt = ty - 1; yAlt >= 0; yAlt-- ) {
		if ( canPlaceAt( others, x, yAlt, w, h, cols, rows ) ) {
			return { x, y: yAlt };
		}
	}

	return null;
}

export function findNextOpenSpot(
	others: GridItem[],
	w: number,
	h: number,
	cols: number,
	rows: number
): { x: number; y: number } {
	const center = Math.floor( ( cols - w ) / 2 );
	const xOrder = [ center ];
	for ( let d = 1; d < cols; d++ ) {
		if ( center + d <= cols - w ) {
			xOrder.push( center + d );
		}
		if ( center - d >= 0 ) {
			xOrder.push( center - d );
		}
	}
	for ( const x of xOrder ) {
		if ( canPlaceAt( others, x, 0, w, h, cols, rows ) ) {
			return { x, y: 0 };
		}
	}
	for ( const x of xOrder ) {
		const res = resolvePlacement( others, x, 0, w, h, cols, rows );
		if ( res ) {
			return res;
		}
	}
	return { x: 0, y: 0 };
}

export function settleAllPieces(
	items: GridItem[],
	cols: number,
	rows: number
): Record< string, { gridX: number; gridY: number } > {
	const sorted = [ ...items ].sort( ( a, b ) => a.y - b.y || a.x - b.x );
	const placed: GridItem[] = [];
	const updates: Record< string, { gridX: number; gridY: number } > = {};

	for ( const item of sorted ) {
		let nextX = Math.max( 0, Math.min( cols - item.w, item.x ) );
		let nextY = Math.max( 0, Math.min( rows - item.h, item.y ) );

		if ( ! canPlaceAt( placed, nextX, nextY, item.w, item.h, cols, rows ) ) {
			const resolved = resolvePlacement( placed, nextX, nextY, item.w, item.h, cols, rows );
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
