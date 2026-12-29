/**
 * Tsumiki Blocks - フロントエンドのお楽しみインタラクション（TypeScript版）
 *
 * 1. 積み木をクリックすると「コトッ！」と可愛く跳ねて揺れる
 * 2. 「💥 積み木を崩す」ボタンで全ピースが重力で床へガラガラ崩れ落ち、
 *    「🧱 もう一度積む」で元の作品に戻る
 */
function initPieceClick( piece: HTMLElement ): void {
	if ( piece.dataset.tsumikiBound ) {
		return;
	}
	piece.dataset.tsumikiBound = 'true';

	piece.addEventListener( 'click', () => {
		const stage = piece.closest( '.tsumiki-stage' );
		if ( stage && stage.classList.contains( 'is-collapsed' ) ) {
			return;
		}
		piece.classList.remove( 'is-wobbling' );
		void piece.offsetWidth;
		piece.classList.add( 'is-wobbling' );
	} );

	piece.addEventListener( 'animationend', () => {
		piece.classList.remove( 'is-wobbling' );
	} );
}

function collapseStage( stage: HTMLElement, button: HTMLElement | null ): void {
	const floor = stage.querySelector< HTMLElement >( '.tsumiki-stage__floor' );
	const pieces = stage.querySelectorAll< HTMLElement >( '.tsumiki-piece' );
	const floorTop = floor ? floor.getBoundingClientRect().top : stage.getBoundingClientRect().bottom;

	pieces.forEach( ( piece, index ) => {
		const rect = piece.getBoundingClientRect();
		const dropY = Math.max( 0, floorTop - rect.bottom );
		const spreadX = Math.round( ( Math.random() - 0.5 ) * 110 );
		const rot = Math.round( ( Math.random() - 0.5 ) * 130 );
		const delay = ( index % 6 ) * 0.035;

		piece.style.setProperty( '--tsumiki-tx', `${ spreadX }px` );
		piece.style.setProperty( '--tsumiki-ty', `${ Math.round( dropY ) }px` );
		piece.style.setProperty( '--tsumiki-rot', `${ rot }deg` );
		piece.style.transitionDelay = `${ delay.toFixed( 3 ) }s`;
	} );

	stage.classList.add( 'is-collapsed' );
	if ( button ) {
		button.textContent = '🧱 もう一度積む';
	}
}

function rebuildStage( stage: HTMLElement, button: HTMLElement | null ): void {
	const pieces = stage.querySelectorAll< HTMLElement >( '.tsumiki-piece' );
	pieces.forEach( ( piece ) => {
		piece.style.transitionDelay = '0s';
	} );
	stage.classList.remove( 'is-collapsed' );
	if ( button ) {
		button.textContent = '💥 積み木を崩す';
	}
}

function initStage( stage: HTMLElement ): void {
	const button = stage.querySelector< HTMLElement >( '[data-tsumiki-action="toggle-collapse"]' );
	if ( button && ! button.dataset.tsumikiBound ) {
		button.dataset.tsumikiBound = 'true';
		button.addEventListener( 'click', () => {
			if ( stage.classList.contains( 'is-collapsed' ) ) {
				rebuildStage( stage, button );
			} else {
				collapseStage( stage, button );
			}
		} );
	}

	stage.querySelectorAll< HTMLElement >( '.tsumiki-piece' ).forEach( initPieceClick );
}

function initAll(): void {
	document.querySelectorAll< HTMLElement >( '[data-tsumiki-stage="true"]' ).forEach( initStage );
	document.querySelectorAll< HTMLElement >( '.tsumiki-piece' ).forEach( initPieceClick );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initAll );
} else {
	initAll();
}
