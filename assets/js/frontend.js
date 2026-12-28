/**
 * Tsumiki Blocks - フロントエンドのお楽しみインタラクション
 *
 * 1. 積み木をクリックすると「コトッ！」と可愛く跳ねて揺れる
 * 2. 「💥 積み木を崩す」ボタンで全ピースが重力で床へガラガラ崩れ落ち、
 *    「🧱 もう一度積む」で元の作品に戻る
 */
( function () {
	'use strict';

	function initPieceClick( piece ) {
		if ( piece.dataset.tsumikiBound ) {
			return;
		}
		piece.dataset.tsumikiBound = 'true';

		piece.addEventListener( 'click', function () {
			var stage = piece.closest( '.tsumiki-stage' );
			if ( stage && stage.classList.contains( 'is-collapsed' ) ) {
				return;
			}
			piece.classList.remove( 'is-wobbling' );
			// リフローを発生させてアニメーションを頭から再生
			void piece.offsetWidth;
			piece.classList.add( 'is-wobbling' );
		} );

		piece.addEventListener( 'animationend', function () {
			piece.classList.remove( 'is-wobbling' );
		} );
	}

	function collapseStage( stage, button ) {
		var floor = stage.querySelector( '.tsumiki-stage__floor' );
		var pieces = stage.querySelectorAll( '.tsumiki-piece' );
		var floorTop = floor ? floor.getBoundingClientRect().top : stage.getBoundingClientRect().bottom;

		pieces.forEach( function ( piece, index ) {
			var rect = piece.getBoundingClientRect();
			var dropY = Math.max( 0, floorTop - rect.bottom );
			// 少しだけランダムに散らばり＆回転させる
			var spreadX = Math.round( ( Math.random() - 0.5 ) * 110 );
			var rot = Math.round( ( Math.random() - 0.5 ) * 130 );
			var delay = ( index % 6 ) * 0.035;

			piece.style.setProperty( '--tsumiki-tx', spreadX + 'px' );
			piece.style.setProperty( '--tsumiki-ty', Math.round( dropY ) + 'px' );
			piece.style.setProperty( '--tsumiki-rot', rot + 'deg' );
			piece.style.transitionDelay = delay.toFixed( 3 ) + 's';
		} );

		stage.classList.add( 'is-collapsed' );
		if ( button ) {
			button.textContent = '🧱 もう一度積む';
		}
	}

	function rebuildStage( stage, button ) {
		var pieces = stage.querySelectorAll( '.tsumiki-piece' );
		pieces.forEach( function ( piece ) {
			piece.style.transitionDelay = '0s';
		} );
		stage.classList.remove( 'is-collapsed' );
		if ( button ) {
			button.textContent = '💥 積み木を崩す';
		}
	}

	function initStage( stage ) {
		var button = stage.querySelector( '[data-tsumiki-action="toggle-collapse"]' );
		if ( button && ! button.dataset.tsumikiBound ) {
			button.dataset.tsumikiBound = 'true';
			button.addEventListener( 'click', function () {
				if ( stage.classList.contains( 'is-collapsed' ) ) {
					rebuildStage( stage, button );
				} else {
					collapseStage( stage, button );
				}
			} );
		}

		stage.querySelectorAll( '.tsumiki-piece' ).forEach( initPieceClick );
	}

	function initAll() {
		document.querySelectorAll( '[data-tsumiki-stage="true"]' ).forEach( initStage );
		// ステージ外に単独で置かれた積み木ピースにも対応
		document.querySelectorAll( '.tsumiki-piece' ).forEach( initPieceClick );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', initAll );
	} else {
		initAll();
	}
} )();
