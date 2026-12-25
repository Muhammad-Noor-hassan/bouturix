/**
 * Bouturix Editorial: navigation, search, drawer, sharing, table of contents.
 * No dependencies. Everything works without JavaScript except the drawer
 * and search toggles, whose links remain reachable through section pages.
 */
( function () {
	'use strict';

	var doc = document;
	var root = doc.documentElement;

	/* Sticky header offset: keep only the nav bar visible while scrolling. */
	var mast = doc.querySelector( '.bx-masthead' );
	function setMast() {
		if ( mast ) {
			root.style.setProperty( '--mast-h', mast.offsetHeight + 'px' );
		}
	}
	setMast();
	window.addEventListener( 'resize', setMast, { passive: true } );

	/* Once the masthead has scrolled away, show the small logo in the nav bar. */
	var navbar = doc.querySelector( '.bx-navbar' );
	var navLogo = doc.querySelector( '.bx-navbar__logo' );
	if ( navbar && navLogo ) {
		var stuck = null;
		var stickTick = false;
		var checkStuck = function () {
			stickTick = false;
			var top = parseFloat( window.getComputedStyle( doc.querySelector( '.bx-header' ) ).top ) || 0;
			var limit = top + ( mast ? mast.offsetHeight : 0 );
			var now = navbar.offsetParent !== null && navbar.getBoundingClientRect().top <= limit + 1 && window.scrollY > 0;
			if ( now !== stuck ) {
				stuck = now;
				root.classList.toggle( 'bx-is-stuck', now );
				navLogo.setAttribute( 'tabindex', now ? '0' : '-1' );
				navLogo.setAttribute( 'aria-hidden', now ? 'false' : 'true' );
				if ( now ) {
					navLogo.setAttribute( 'aria-label', ( navLogo.querySelector( 'img' ) || {} ).alt || 'Home' );
				}
			}
		};
		var onStickScroll = function () {
			if ( ! stickTick ) {
				stickTick = true;
				requestAnimationFrame( checkStuck );
			}
		};
		window.addEventListener( 'scroll', onStickScroll, { passive: true } );
		window.addEventListener( 'resize', onStickScroll, { passive: true } );
		checkStuck();
	}

	/* Focus trap helper for dialogs. */
	function focusables( el ) {
		return Array.prototype.filter.call(
			el.querySelectorAll( 'a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])' ),
			function ( n ) { return n.offsetParent !== null; }
		);
	}

	/* Mobile drawer. */
	var drawer = doc.getElementById( 'bx-drawer' );
	var opener = doc.querySelector( '.bx-menu-open' );
	var lastFocus = null;

	function openDrawer() {
		if ( ! drawer ) { return; }
		lastFocus = doc.activeElement;
		drawer.hidden = false;
		doc.body.classList.add( 'bx-locked' );
		opener.setAttribute( 'aria-expanded', 'true' );
		var f = focusables( drawer );
		if ( f.length ) { f[ 0 ].focus(); }
	}
	function closeDrawer() {
		if ( ! drawer || drawer.hidden ) { return; }
		drawer.hidden = true;
		doc.body.classList.remove( 'bx-locked' );
		opener.setAttribute( 'aria-expanded', 'false' );
		if ( lastFocus ) { lastFocus.focus(); }
	}
	if ( opener && drawer ) {
		opener.addEventListener( 'click', openDrawer );
		drawer.addEventListener( 'click', function ( e ) {
			if ( e.target.closest( '[data-close]' ) ) { closeDrawer(); }
		} );
		drawer.addEventListener( 'keydown', function ( e ) {
			if ( e.key === 'Escape' ) { closeDrawer(); return; }
			if ( e.key !== 'Tab' ) { return; }
			var f = focusables( drawer );
			if ( ! f.length ) { return; }
			if ( e.shiftKey && doc.activeElement === f[ 0 ] ) { e.preventDefault(); f[ f.length - 1 ].focus(); }
			else if ( ! e.shiftKey && doc.activeElement === f[ f.length - 1 ] ) { e.preventDefault(); f[ 0 ].focus(); }
		} );
		window.addEventListener( 'resize', function () {
			if ( window.innerWidth >= 960 ) { closeDrawer(); }
		}, { passive: true } );
	}

	/* Submenu toggles (desktop dropdowns and drawer accordions). */
	doc.addEventListener( 'click', function ( e ) {
		var btn = e.target.closest( '.bx-nav__toggle' );
		if ( btn ) {
			var open = btn.getAttribute( 'aria-expanded' ) === 'true';
			// Close sibling dropdowns in the same menu.
			var list = btn.closest( '.bx-nav__list' );
			if ( list ) {
				list.querySelectorAll( '.bx-nav__toggle[aria-expanded="true"]' ).forEach( function ( b ) {
					if ( b !== btn ) { b.setAttribute( 'aria-expanded', 'false' ); }
				} );
			}
			btn.setAttribute( 'aria-expanded', open ? 'false' : 'true' );
			return;
		}
		// Click outside closes desktop dropdowns.
		if ( ! e.target.closest( '.bx-nav--desktop' ) ) {
			doc.querySelectorAll( '.bx-nav--desktop .bx-nav__toggle[aria-expanded="true"]' ).forEach( function ( b ) {
				b.setAttribute( 'aria-expanded', 'false' );
			} );
		}
	} );
	doc.addEventListener( 'keydown', function ( e ) {
		if ( e.key !== 'Escape' ) { return; }
		var openBtn = doc.querySelector( '.bx-nav--desktop .bx-nav__toggle[aria-expanded="true"]' );
		if ( openBtn ) { openBtn.setAttribute( 'aria-expanded', 'false' ); openBtn.focus(); }
	} );
	// Leaving a desktop menu item with the keyboard closes its dropdown.
	doc.querySelectorAll( '.bx-nav--desktop .bx-nav__item.has-children' ).forEach( function ( item ) {
		item.addEventListener( 'focusout', function ( e ) {
			if ( ! item.contains( e.relatedTarget ) ) {
				var b = item.querySelector( '.bx-nav__toggle' );
				if ( b ) { b.setAttribute( 'aria-expanded', 'false' ); }
			}
		} );
	} );

	/* Search panel. */
	var search = doc.getElementById( 'bx-search' );
	var sOpen = doc.querySelector( '.bx-search-open' );
	var sClose = doc.querySelector( '.bx-search-close' );
	function toggleSearch( show ) {
		if ( ! search ) { return; }
		search.hidden = ! show;
		sOpen.setAttribute( 'aria-expanded', show ? 'true' : 'false' );
		if ( show ) {
			var input = search.querySelector( 'input[type="search"]' );
			if ( input ) { input.focus(); }
		} else {
			sOpen.focus();
		}
	}
	if ( sOpen && search ) {
		sOpen.addEventListener( 'click', function () { toggleSearch( search.hidden ); } );
		if ( sClose ) { sClose.addEventListener( 'click', function () { toggleSearch( false ); } ); }
		search.addEventListener( 'keydown', function ( e ) { if ( e.key === 'Escape' ) { toggleSearch( false ); } } );
	}

	/* Copy link. */
	doc.addEventListener( 'click', function ( e ) {
		var btn = e.target.closest( '.bx-share__copy' );
		if ( ! btn ) { return; }
		var url = btn.getAttribute( 'data-url' );
		var status = btn.closest( '.bx-share' ).querySelector( '.bx-share__status' );
		function done() { if ( status ) { status.textContent = btn.getAttribute( 'data-done' ); setTimeout( function () { status.textContent = ''; }, 2500 ); } }
		if ( navigator.clipboard && window.isSecureContext ) {
			navigator.clipboard.writeText( url ).then( done, function () { window.prompt( '', url ); } );
		} else {
			window.prompt( '', url );
		}
	} );

	/* Table of contents: highlight the section being read. */
	var tocLinks = doc.querySelectorAll( '.bx-article__aside .bx-toc a' );
	if ( tocLinks.length && 'IntersectionObserver' in window ) {
		var map = {};
		tocLinks.forEach( function ( a ) { map[ decodeURIComponent( a.hash.slice( 1 ) ) ] = a; } );
		var current = null;
		var io = new IntersectionObserver( function ( entries ) {
			entries.forEach( function ( en ) {
				if ( en.isIntersecting && map[ en.target.id ] ) {
					if ( current ) { current.classList.remove( 'is-active' ); }
					current = map[ en.target.id ];
					current.classList.add( 'is-active' );
				}
			} );
		}, { rootMargin: '-10% 0px -75% 0px' } );
		Object.keys( map ).forEach( function ( id ) {
			var h = doc.getElementById( id );
			if ( h ) { io.observe( h ); }
		} );
	}

	/* Move focus to a form notice after redirect, so screen readers hear it. */
	var notice = doc.querySelector( '.bx-notice' );
	if ( notice && window.location.search.indexOf( 'bx_status=' ) !== -1 ) {
		notice.focus( { preventScroll: false } );
	}

	/* "Subscribe" header link focuses the newsletter field. */
	doc.addEventListener( 'click', function ( e ) {
		var a = e.target.closest( 'a[href="#bx-newsletter"]' );
		if ( ! a ) { return; }
		var field = doc.querySelector( '#bx-newsletter input[type="email"]' );
		if ( field ) { setTimeout( function () { field.focus( { preventScroll: true } ); }, 400 ); }
	} );
}() );

/**
 * Depth effects: 3D tilt with glare and parallax on story cards, a floating
 * issue cover, scroll-reveal in 3D, and a reading-progress line on articles.
 * Only on devices with a fine pointer, and never with reduced motion.
 */
( function () {
	'use strict';
	var doc = document;
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var fine = window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches;

	/* Reading progress (articles). */
	var bar = doc.querySelector( '.bx-progress' );
	if ( bar && ! reduce ) {
		var art = doc.querySelector( '.bx-prose' ) || doc.body;
		var tick = false;
		var setP = function () {
			var r = art.getBoundingClientRect();
			var total = r.height - window.innerHeight * 0.6;
			var p = total > 0 ? Math.min( 1, Math.max( 0, -r.top / total ) ) : 0;
			bar.style.setProperty( '--p', p.toFixed( 4 ) );
			tick = false;
		};
		window.addEventListener( 'scroll', function () { if ( ! tick ) { tick = true; requestAnimationFrame( setP ); } }, { passive: true } );
		setP();
	}

	if ( reduce ) { return; }
	doc.documentElement.classList.add( 'bx-3d' );

	/* Scroll reveal with stagger inside each grid. */
	var targets = doc.querySelectorAll( '.bx-card, .bx-band__head, .bx-archive-head__title, .bx-archive-head__intro, .bx-explore li, .bx-trending__list li, .bx-newsletter__copy, .bx-authorbox, .bx-formpage__form' );
	if ( 'IntersectionObserver' in window ) {
		var io = new IntersectionObserver( function ( entries ) {
			entries.forEach( function ( en ) {
				if ( en.isIntersecting ) {
					var t = en.target;
					t.classList.add( 'is-in' );
					io.unobserve( t );
					// Hand the transform back to the tilt effect once the entrance ends.
					setTimeout( function () { t.classList.remove( 'bx-reveal', 'is-in' ); t.style.removeProperty( '--d' ); }, 1600 );
				}
			} );
		}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 } );
		targets.forEach( function ( el ) {
			var r = el.getBoundingClientRect();
			if ( r.top < window.innerHeight * 0.92 && r.bottom > 0 ) { return; } // Already on screen: never hide it.
			var sibs = el.parentElement ? Array.prototype.indexOf.call( el.parentElement.children, el ) : 0;
			el.style.setProperty( '--d', ( Math.min( sibs, 5 ) * 0.08 ) + 's' );
			el.classList.add( 'bx-reveal' );
			io.observe( el );
		} );
	}

	if ( ! fine ) { return; }

	/* 3D tilt on story cards. */
	var cards = doc.querySelectorAll( '.bx-card--lead, .bx-card--standard, .bx-card--feature, .bx-card--overlay' );
	cards.forEach( function ( card ) {
		var max = card.classList.contains( 'bx-card--lead' ) ? 7 : ( card.classList.contains( 'bx-card--overlay' ) ? 9 : 10 );
		var frame = null;
		card.classList.add( 'bx-tilt' );
		card.addEventListener( 'pointermove', function ( e ) {
			if ( frame ) { return; }
			frame = requestAnimationFrame( function () {
				frame = null;
				var r = card.getBoundingClientRect();
				var x = ( e.clientX - r.left ) / r.width - 0.5;
				var y = ( e.clientY - r.top ) / r.height - 0.5;
				var s = card.style;
				s.setProperty( '--ry', ( x * max ).toFixed( 2 ) + 'deg' );
				s.setProperty( '--rx', ( -y * max ).toFixed( 2 ) + 'deg' );
				s.setProperty( '--px', ( -x * 14 ).toFixed( 1 ) + 'px' );
				s.setProperty( '--py', ( -y * 14 ).toFixed( 1 ) + 'px' );
				s.setProperty( '--sx', ( x * 30 ).toFixed( 1 ) );
				s.setProperty( '--sy', ( y * 30 ).toFixed( 1 ) );
				s.setProperty( '--gx', ( ( x + 0.5 ) * 100 ).toFixed( 1 ) + '%' );
				s.setProperty( '--gy', ( ( y + 0.5 ) * 100 ).toFixed( 1 ) + '%' );
				card.classList.add( 'is-tilting' );
			} );
		} );
		card.addEventListener( 'pointerleave', function () {
			if ( frame ) { cancelAnimationFrame( frame ); frame = null; }
			[ '--rx', '--ry', '--px', '--py', '--sx', '--sy' ].forEach( function ( k ) { card.style.removeProperty( k ); } );
			card.classList.remove( 'is-tilting' );
		} );
	} );

	/* Floating issue cover follows the pointer across the newsletter band. */
	var band = doc.querySelector( '.bx-newsletter' );
	var cover = doc.querySelector( '[data-follow]' );
	if ( band && cover ) {
		var f2 = null;
		band.addEventListener( 'pointermove', function ( e ) {
			if ( f2 ) { return; }
			f2 = requestAnimationFrame( function () {
				f2 = null;
				var r = band.getBoundingClientRect();
				var x = ( e.clientX - r.left ) / r.width - 0.5;
				var y = ( e.clientY - r.top ) / r.height - 0.5;
				cover.style.setProperty( '--ry', ( -18 + x * 40 ).toFixed( 1 ) + 'deg' );
				cover.style.setProperty( '--rx', ( 6 - y * 24 ).toFixed( 1 ) + 'deg' );
			} );
		} );
		band.addEventListener( 'pointerleave', function () {
			cover.style.removeProperty( '--ry' );
			cover.style.removeProperty( '--rx' );
		} );
	}
}() );

/* Back to top: jump straight to the very top of the page. */
( function () {
	document.addEventListener( 'click', function ( e ) {
		var link = e.target.closest ? e.target.closest( '.bx-totop' ) : null;
		if ( ! link ) {
			return;
		}
		e.preventDefault();
		document.documentElement.style.scrollBehavior = 'auto';
		window.scrollTo( { top: 0, left: 0, behavior: 'instant' } );
		document.documentElement.style.scrollBehavior = '';
		var skip = document.querySelector( '.bx-skip, a[href="#main"]' );
		if ( skip ) {
			skip.focus( { preventScroll: true } );
		}
	} );
}() );

/* WebMCP: let in-browser AI agents search the journal and find the tools. */
( function () {
	var mc = navigator.modelContext;
	if ( ! mc || typeof mc.registerTool !== 'function' ) {
		return;
	}
	var link = document.querySelector( 'link[rel="https://api.w.org/"]' );
	var api = ( link && link.href ? link.href : window.location.origin + '/wp-json/' ).replace( /\/?$/, '/' );
	var origin = window.location.origin;
	function reply( value ) {
		return { content: [ { type: 'text', text: typeof value === 'string' ? value : JSON.stringify( value ) } ] };
	}
	try {
		mc.registerTool( {
			name: 'search_articles',
			description: 'Search Bouturix fashion articles, trend reports and style guides by keyword. Returns article titles and links.',
			inputSchema: {
				type: 'object',
				properties: {
					query: { type: 'string', description: 'Keywords, e.g. "burgundy coat" or "capsule wardrobe".' },
					limit: { type: 'integer', minimum: 1, maximum: 20, description: 'How many results (default 5).' }
				},
				required: [ 'query' ]
			},
			annotations: { readOnlyHint: true },
			execute: function ( input ) {
				var n = Math.min( 20, Math.max( 1, parseInt( input && input.limit, 10 ) || 5 ) );
				var url = api + 'wp/v2/search?subtype=post&per_page=' + n + '&search=' + encodeURIComponent( String( ( input && input.query ) || '' ) );
				return fetch( url, { credentials: 'omit' } )
					.then( function ( r ) {
						return r.json();
					} )
					.then( function ( rows ) {
						return reply( ( Array.isArray( rows ) ? rows : [] ).map( function ( row ) {
							return { title: row.title, url: row.url };
						} ) );
					} );
			}
		} );
		mc.registerTool( {
			name: 'list_style_tools',
			description: 'List the free Bouturix style tools (international size converter, body shape calculator, colour season quiz) with their links.',
			inputSchema: { type: 'object', properties: {} },
			annotations: { readOnlyHint: true },
			execute: function () {
				return reply( [
					{ name: 'International Size Converter', url: origin + '/calculators/size-converter/', does: 'Converts clothing, shoe and ring sizes between US, UK, EU, French, Italian and Japanese sizing.' },
					{ name: 'Body Shape Calculator', url: origin + '/calculators/body-shape-calculator/', does: 'Finds a body shape from bust, waist and hip measurements, with styling tips.' },
					{ name: 'Colour Season Quiz', url: origin + '/calculators/colour-season-quiz/', does: 'Finds a colour season from skin, eye and hair colouring, with a palette.' }
				] );
			}
		} );
	} catch ( err ) {
		// An agent API that refuses the tools must not break the page.
	}
}() );
