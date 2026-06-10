/*!
 * Zorem UI — JS bundle
 * Vanilla JS, no jQuery. Exposes window.ZUI.
 *
 * Auto-init runs on DOMContentLoaded and wires every element that
 * carries a data-zui-* attribute. After an AJAX swap, call
 * ZUI.scan(rootEl) so the scanner picks up newly inserted markup.
 *
 * v0.1.0
 */
( function () {
	'use strict';

	if ( window.ZUI ) { return; }

	/* ----------------------------------------------------------------
	 * Public API
	 * ---------------------------------------------------------------- */

	var ZUI = {

		scan: function ( root ) {
			root = root || document;
			this._wireModalTriggers( root );
			this._wireSlideoutTriggers( root );
			this._wireActionsMenus( root );
			this._wireFilterForms( root );
			this._wireDropzones( root );
			this._wireSortableTables( root );
			this._wireSegmentedTabs( root );
		},

		snackbar: function ( message, opts ) {
			opts = opts || {};
			var type = opts.type || 'info';
			var duration = opts.duration || 3000;

			var el = document.createElement( 'div' );
			el.className = 'zui-snackbar zui-snackbar--' + type;
			el.textContent = message;
			document.body.appendChild( el );

			window.setTimeout( function () {
				el.style.opacity = '0';
				window.setTimeout( function () { el.remove(); }, 280 );
			}, duration );

			return el;
		},

		modal: {
			open:  function ( id ) { _toggleOverlay( id, true,  'zui-modal-open' ); },
			close: function ( id ) { _toggleOverlay( id, false, 'zui-modal-open' ); },
		},

		slideout: {
			open:  function ( id ) { _toggleOverlay( id, true,  'zui-slideout-open' ); },
			close: function ( id ) { _toggleOverlay( id, false, 'zui-slideout-open' ); },
		},

		/* ------------------------------------------------------------
		 * Internal — auto-init wirings
		 * ------------------------------------------------------------ */

		_wireModalTriggers: function ( root ) {
			// [data-zui-modal-toggle="id"]  → open
			// [data-zui-modal-close]        → close ancestor modal
			_delegateClick( root, '[data-zui-modal-toggle]', function ( el ) {
				ZUI.modal.open( el.getAttribute( 'data-zui-modal-toggle' ) );
			} );
			_delegateClick( root, '[data-zui-modal-close]', function ( el, ev ) {
				var modal = el.closest( '.zui-modal' );
				if ( modal && modal.id ) { ZUI.modal.close( modal.id ); }
			} );
		},

		_wireSlideoutTriggers: function ( root ) {
			_delegateClick( root, '[data-zui-slideout-toggle]', function ( el ) {
				ZUI.slideout.open( el.getAttribute( 'data-zui-slideout-toggle' ) );
			} );
			_delegateClick( root, '[data-zui-slideout-close]', function ( el ) {
				var so = el.closest( '.zui-slideout' );
				if ( so && so.id ) { ZUI.slideout.close( so.id ); }
			} );
		},

		_wireActionsMenus: function ( root ) {
			// Kebab dropdown. Markup:
			//   .zui-actions > .zui-actions-toggle + .zui-actions-menu
			_delegateClick( root, '.zui-actions-toggle', function ( el, ev ) {
				var menu = el.parentNode.querySelector( '.zui-actions-menu' );
				if ( ! menu ) { return; }
				var open = ! menu.hidden;
				_closeAllActionsMenus();
				menu.hidden = open;
				el.setAttribute( 'aria-expanded', open ? 'false' : 'true' );
				ev.stopPropagation();
			} );
		},

		_wireFilterForms: function ( root ) {
			// [data-zui-filter-form] → auto-submit on change (debounced)
			var forms = root.querySelectorAll( '[data-zui-filter-form]' );
			forms.forEach( function ( form ) {
				if ( form._zuiBound ) { return; }
				form._zuiBound = true;
				var t;
				form.addEventListener( 'change', function () {
					window.clearTimeout( t );
					t = window.setTimeout( function () { form.submit(); }, 250 );
				} );
			} );
		},

		_wireDropzones: function ( root ) {
			// [data-zui-dropzone] → drag-and-drop file pick
			var zones = root.querySelectorAll( '[data-zui-dropzone]' );
			zones.forEach( function ( zone ) {
				if ( zone._zuiBound ) { return; }
				zone._zuiBound = true;
				var input = zone.querySelector( 'input[type="file"]' );
				if ( ! input ) { return; }

				[ 'dragenter', 'dragover' ].forEach( function ( evt ) {
					zone.addEventListener( evt, function ( e ) {
						e.preventDefault();
						zone.classList.add( 'is-dragover' );
					} );
				} );
				[ 'dragleave', 'drop' ].forEach( function ( evt ) {
					zone.addEventListener( evt, function ( e ) {
						e.preventDefault();
						zone.classList.remove( 'is-dragover' );
					} );
				} );
				zone.addEventListener( 'drop', function ( e ) {
					if ( e.dataTransfer && e.dataTransfer.files.length ) {
						input.files = e.dataTransfer.files;
						input.dispatchEvent( new Event( 'change', { bubbles: true } ) );
					}
				} );
				zone.addEventListener( 'click', function () { input.click(); } );
			} );
		},

		_wireSortableTables: function ( root ) {
			_delegateClick( root, '.zui-table th.zui-sortable', function ( th ) {
				var cur = th.getAttribute( 'data-zui-sort-dir' );
				var next = cur === 'asc' ? 'desc' : 'asc';
				// Clear siblings, set this one
				th.parentNode.querySelectorAll( 'th.zui-sortable' ).forEach( function ( other ) {
					other.removeAttribute( 'data-zui-sort-dir' );
				} );
				th.setAttribute( 'data-zui-sort-dir', next );
				th.dispatchEvent( new CustomEvent( 'zui:sort', {
					bubbles: true,
					detail: { column: th.getAttribute( 'data-zui-sort' ), direction: next },
				} ) );
			} );
		},

		_wireSegmentedTabs: function ( root ) {
			// .zui-tabs--segmented buttons → mutual-exclusion is-active
			_delegateClick( root, '.zui-tabs--segmented .zui-tab', function ( el ) {
				var nav = el.closest( '.zui-tabs--segmented' );
				if ( ! nav ) { return; }
				nav.querySelectorAll( '.zui-tab' ).forEach( function ( t ) {
					t.classList.toggle( 'is-active', t === el );
				} );
				nav.dispatchEvent( new CustomEvent( 'zui:tab-change', {
					bubbles: true,
					detail: { tab: el.dataset.tab || el.textContent.trim() },
				} ) );
			} );
		},
	};

	/* ----------------------------------------------------------------
	 * Helpers
	 * ---------------------------------------------------------------- */

	function _toggleOverlay ( id, show, bodyClass ) {
		var el = document.getElementById( id );
		if ( ! el ) { return; }
		if ( show ) {
			el.hidden = false;
			document.body.classList.add( bodyClass );
			// Focus first focusable element
			var focusable = el.querySelector( 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])' );
			if ( focusable ) { focusable.focus(); }
		} else {
			el.hidden = true;
			// Only remove the body class if nothing else of that kind is open
			if ( ! document.querySelector( '.zui-modal:not([hidden]), .zui-slideout:not([hidden])' ) ) {
				document.body.classList.remove( 'zui-modal-open' );
				document.body.classList.remove( 'zui-slideout-open' );
			}
		}
	}

	function _delegateClick ( root, selector, handler ) {
		root = root || document;
		// Use root.addEventListener but mark to avoid double-binding when scan re-runs
		if ( root._zuiClickBound ) {
			// Already attached on this root; nothing to do — delegation handles new nodes.
			return;
		}
		root._zuiClickBound = true;
		root.addEventListener( 'click', function ( ev ) {
			var el = ev.target.closest( selector );
			if ( el ) { handler( el, ev ); }
		} );
	}

	function _closeAllActionsMenus () {
		document.querySelectorAll( '.zui-actions-menu' ).forEach( function ( m ) {
			m.hidden = true;
			var toggle = m.parentNode.querySelector( '.zui-actions-toggle' );
			if ( toggle ) { toggle.setAttribute( 'aria-expanded', 'false' ); }
		} );
	}

	/* ----------------------------------------------------------------
	 * Global behaviour
	 * ---------------------------------------------------------------- */

	// Click outside an actions menu / modal backdrop → close
	document.addEventListener( 'click', function ( ev ) {
		// Backdrop click closes its modal
		if ( ev.target.classList && ev.target.classList.contains( 'zui-modal-backdrop' ) ) {
			var modal = ev.target.closest( '.zui-modal' );
			if ( modal && modal.id ) { ZUI.modal.close( modal.id ); }
		}
		// Click outside an open actions menu closes it
		if ( ! ev.target.closest( '.zui-actions' ) ) {
			_closeAllActionsMenus();
		}
	} );

	// Esc closes any open modal / slideout
	document.addEventListener( 'keydown', function ( ev ) {
		if ( ev.key !== 'Escape' ) { return; }
		var openModal = document.querySelector( '.zui-modal:not([hidden])' );
		if ( openModal && openModal.id ) { ZUI.modal.close( openModal.id ); return; }
		var openSlideout = document.querySelector( '.zui-slideout:not([hidden])' );
		if ( openSlideout && openSlideout.id ) { ZUI.slideout.close( openSlideout.id ); return; }
		_closeAllActionsMenus();
	} );

	/* ----------------------------------------------------------------
	 * Boot
	 * ---------------------------------------------------------------- */

	window.ZUI = ZUI;

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', function () { ZUI.scan(); } );
	} else {
		ZUI.scan();
	}

} )();
