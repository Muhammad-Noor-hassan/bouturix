/**
 * Bouturix Body Shape Calculator.
 */
( function () {
	'use strict';

	/**
	 * Classify a body shape. Units do not matter: only ratios are used.
	 * Exposed as window.bxBodyShape for testing.
	 */
	function classify( bust, waist, hips ) {
		var big = Math.max( bust, hips );
		var diff = ( hips - bust ) / big; // + hips wider, - bust wider.
		var avg = ( bust + hips ) / 2;
		var waistRatio = waist / avg;
		var defined = waistRatio <= 0.78;
		var shape;
		if ( waist >= 0.9 * big ) {
			shape = 'apple';
		} else if ( diff > 0.05 ) {
			shape = 'pear';
		} else if ( diff < -0.05 ) {
			shape = 'inverted-triangle';
		} else {
			shape = defined ? 'hourglass' : 'rectangle';
		}
		return {
			shape: shape,
			diff: diff,
			waistRatio: waistRatio,
			defined: defined
		};
	}
	window.bxBodyShape = classify;

	var app = document.getElementById( 'bx-shapeapp' );
	var dataEl = document.getElementById( 'bx-shape-data' );
	if ( ! app || ! dataEl ) {
		return;
	}
	var shapes = JSON.parse( dataEl.textContent );
	var form = app.querySelector( 'form' );
	var result = app.querySelector( '.bx-shaperesult' );
	var full = result.querySelector( '.bx-shaperesult__full' );
	var empty = result.querySelector( '.bx-shaperesult__empty' );
	var errorEl = form.querySelector( '[data-role="error"]' );
	var unit = 'in';
	var limits = { 'in': [ 20, 80 ], cm: [ 50, 200 ] };

	function r( role ) {
		return result.querySelector( '[data-role="' + role + '"]' );
	}

	function f( n ) {
		return ( Math.round( n * 10 ) / 10 ).toFixed( 1 );
	}

	/* Same drawing as bx_dressform_svg() in the template. */
	function dressForm( b, w, h ) {
		var m = ( b + w + h ) / 3;
		b = m + ( b - m ) * 1.6;
		w = m + ( w - m ) * 1.6;
		h = m + ( h - m ) * 1.6;
		var scale = 62 / Math.max( b * 1.04, h );
		var s = b * 1.04 * scale;
		b *= scale;
		w *= scale;
		h *= scale;
		function x( dir, half ) {
			return f( 100 + dir * half );
		}
		var d = 'M' + x( -1, 13 ) + ',18 L' + x( -1, 13 ) + ',32' +
			' C' + x( -1, 13 ) + ',40 ' + x( -1, s ) + ',38 ' + x( -1, s ) + ',54' +
			' C' + x( -1, s ) + ',72 ' + x( -1, b ) + ',78 ' + x( -1, b ) + ',96' +
			' C' + x( -1, b ) + ',120 ' + x( -1, w ) + ',130 ' + x( -1, w ) + ',150' +
			' C' + x( -1, w ) + ',174 ' + x( -1, h ) + ',184 ' + x( -1, h ) + ',204' +
			' C' + x( -1, h ) + ',220 ' + x( -1, h * 0.95 ) + ',232 ' + x( -1, h * 0.9 ) + ',240' +
			' L' + x( 1, h * 0.9 ) + ',240' +
			' C' + x( 1, h * 0.95 ) + ',232 ' + x( 1, h ) + ',220 ' + x( 1, h ) + ',204' +
			' C' + x( 1, h ) + ',184 ' + x( 1, w ) + ',174 ' + x( 1, w ) + ',150' +
			' C' + x( 1, w ) + ',130 ' + x( 1, b ) + ',120 ' + x( 1, b ) + ',96' +
			' C' + x( 1, b ) + ',78 ' + x( 1, s ) + ',72 ' + x( 1, s ) + ',54' +
			' C' + x( 1, s ) + ',38 ' + x( 1, 13 ) + ',40 ' + x( 1, 13 ) + ',32' +
			' L' + x( 1, 13 ) + ',18 Z';
		var lines = '';
		[ [ 96, b, 'bust' ], [ 150, w, 'waist' ], [ 204, h, 'hips' ] ].forEach( function ( m ) {
			lines += '<line class="bx-dressform__m bx-dressform__m--' + m[ 2 ] + '" x1="' + f( 100 - m[ 1 ] - 6 ) + '" y1="' + m[ 0 ] + '" x2="' + f( 100 + m[ 1 ] + 6 ) + '" y2="' + m[ 0 ] + '"/>';
		} );
		return '<svg class="bx-dressform is-live" viewBox="0 0 200 300" aria-hidden="true" focusable="false">' +
			'<defs><linearGradient id="bx-df-live" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#613847"/><stop offset="0.55" stop-color="#A66F7C"/><stop offset="1" stop-color="#D5B8A7"/></linearGradient></defs>' +
			'<rect x="97" y="240" width="6" height="40" rx="2" fill="#291923" opacity="0.75"/>' +
			'<ellipse cx="100" cy="284" rx="34" ry="6" fill="#291923" opacity="0.18"/>' +
			'<path d="' + d + '" fill="url(#bx-df-live)"/>' + lines +
			'<rect x="93" y="8" width="14" height="12" rx="3" fill="#291923"/></svg>';
	}

	function list( el, items ) {
		el.textContent = '';
		items.forEach( function ( t ) {
			var li = document.createElement( 'li' );
			li.textContent = t;
			el.appendChild( li );
		} );
	}

	function setUnit( u ) {
		unit = u;
		app.querySelectorAll( '[data-unit]' ).forEach( function ( b ) {
			var on = b.getAttribute( 'data-unit' ) === u;
			b.classList.toggle( 'is-active', on );
			b.setAttribute( 'aria-checked', on ? 'true' : 'false' );
		} );
		app.querySelectorAll( '[data-role="unit"]' ).forEach( function ( s ) {
			s.textContent = u;
		} );
		var ph = u === 'cm' ? [ '91', '71', '97' ] : [ '36', '28', '38' ];
		[ 'bust', 'waist', 'hips' ].forEach( function ( k, i ) {
			form.elements[ k ].placeholder = ph[ i ];
			form.elements[ k ].min = limits[ u ][ 0 ];
			form.elements[ k ].max = limits[ u ][ 1 ];
		} );
	}

	function read() {
		var vals = {};
		var bad = '';
		[ 'bust', 'waist', 'hips' ].forEach( function ( k ) {
			var input = form.elements[ k ];
			var v = parseFloat( String( input.value ).replace( ',', '.' ) );
			var ok = ! isNaN( v ) && v >= limits[ unit ][ 0 ] && v <= limits[ unit ][ 1 ];
			input.setAttribute( 'aria-invalid', ok ? 'false' : 'true' );
			if ( ! ok && ! bad ) {
				bad = k;
			}
			vals[ k ] = v;
		} );
		if ( bad ) {
			errorEl.textContent = 'Please enter your ' + bad + ' between ' + limits[ unit ][ 0 ] + ' and ' + limits[ unit ][ 1 ] + ' ' + unit + '.';
			errorEl.hidden = false;
			form.elements[ bad ].focus();
			return null;
		}
		if ( vals.waist > Math.max( vals.bust, vals.hips ) * 1.4 || vals.waist < Math.min( vals.bust, vals.hips ) * 0.45 ) {
			errorEl.textContent = 'Those numbers look unusual – please check each measurement and that they all use ' + unit + '.';
			errorEl.hidden = false;
			return null;
		}
		errorEl.hidden = true;
		return vals;
	}

	function show( vals, scroll ) {
		var res = classify( vals.bust, vals.waist, vals.hips );
		var shape = shapes[ res.shape ];
		r( 'form' ).innerHTML = dressForm( vals.bust, vals.waist, vals.hips );
		r( 'name' ).textContent = shape.name;
		r( 'also' ).textContent = shape.also;
		r( 'summary' ).textContent = shape.summary;
		r( 'goal' ).textContent = shape.goal;
		list( r( 'wear' ), shape.wear );
		list( r( 'less' ), shape.less );

		var pct = Math.round( Math.abs( res.diff ) * 100 );
		r( 'bh' ).textContent = pct <= 1 ? 'Balanced' : ( res.diff > 0 ? 'Hips ' + pct + '% wider' : 'Bust ' + pct + '% wider' );
		var wd = Math.round( ( 1 - res.waistRatio ) * 100 );
		r( 'wd' ).textContent = wd > 0 ? 'Waist ' + wd + '% smaller' : 'Waist not smaller';

		var extra = r( 'extra' );
		extra.hidden = true;
		if ( ( res.shape === 'pear' || res.shape === 'inverted-triangle' ) && res.defined ) {
			extra.textContent = 'You also have a clearly defined waist, so the hourglass tips – wrap dresses, belts and high waists – will work for you too.';
			extra.hidden = false;
		} else if ( res.shape === 'rectangle' && res.waistRatio <= 0.82 ) {
			extra.textContent = 'You are close to an hourglass, so belted and wrap styles will suit you well.';
			extra.hidden = false;
		}

		result.setAttribute( 'data-state', 'full' );
		result.setAttribute( 'data-shape', res.shape );
		empty.hidden = true;
		full.hidden = false;
		full.classList.remove( 'is-in' );
		void full.offsetWidth;
		full.classList.add( 'is-in' );

		document.querySelectorAll( '.bx-shapecard' ).forEach( function ( c ) {
			c.classList.toggle( 'is-match', c.getAttribute( 'data-shape' ) === res.shape );
		} );

		if ( window.history && history.replaceState ) {
			history.replaceState( null, '', '#b=' + vals.bust + '&w=' + vals.waist + '&h=' + vals.hips + '&u=' + unit );
		}
		if ( scroll && window.matchMedia( '(max-width: 899px)' ).matches ) {
			result.scrollIntoView( { behavior: 'smooth', block: 'start' } );
		}
	}

	app.addEventListener( 'click', function ( e ) {
		var b = e.target.closest( 'button' );
		if ( ! b ) {
			return;
		}
		if ( b.hasAttribute( 'data-unit' ) ) {
			var to = b.getAttribute( 'data-unit' );
			if ( to !== unit ) {
				// Convert anything already typed.
				[ 'bust', 'waist', 'hips' ].forEach( function ( k ) {
					var v = parseFloat( form.elements[ k ].value );
					if ( ! isNaN( v ) ) {
						var n = to === 'cm' ? v * 2.54 : v / 2.54;
						form.elements[ k ].value = Math.round( n * 2 ) / 2;
					}
				} );
				setUnit( to );
			}
		} else if ( b.getAttribute( 'data-role' ) === 'again' ) {
			form.reset();
			result.setAttribute( 'data-state', 'empty' );
			full.hidden = true;
			empty.hidden = false;
			document.querySelectorAll( '.bx-shapecard' ).forEach( function ( c ) {
				c.classList.remove( 'is-match' );
			} );
			if ( window.history && history.replaceState ) {
				history.replaceState( null, '', window.location.pathname );
			}
			form.elements.bust.focus();
		} else if ( b.getAttribute( 'data-role' ) === 'copy' ) {
			var url = window.location.href;
			var done = function () {
				b.textContent = 'Link copied';
				setTimeout( function () {
					b.textContent = 'Copy link to my result';
				}, 2000 );
			};
			if ( navigator.clipboard && navigator.clipboard.writeText ) {
				navigator.clipboard.writeText( url ).then( done, function () {} );
			} else {
				window.prompt( 'Copy this link:', url );
			}
		}
	} );

	form.addEventListener( 'submit', function ( e ) {
		e.preventDefault();
		var vals = read();
		if ( vals ) {
			show( vals, true );
		}
	} );

	// WebMCP: agents can run the same calculation.
	if ( navigator.modelContext && typeof navigator.modelContext.registerTool === 'function' ) {
		try {
			navigator.modelContext.registerTool( {
				name: 'find_body_shape',
				description: 'Find a body shape (hourglass, pear, inverted triangle, rectangle or apple) from bust, waist and hip measurements, with styles that flatter it. Any unit works if all three use the same one.',
				inputSchema: {
					type: 'object',
					properties: {
						bust: { type: 'number', exclusiveMinimum: 0 },
						waist: { type: 'number', exclusiveMinimum: 0 },
						hips: { type: 'number', exclusiveMinimum: 0 }
					},
					required: [ 'bust', 'waist', 'hips' ]
				},
				annotations: { readOnlyHint: true },
				execute: function ( input ) {
					var b = Number( input && input.bust );
					var w = Number( input && input.waist );
					var h = Number( input && input.hips );
					if ( ! ( b > 0 && w > 0 && h > 0 ) ) {
						return { content: [ { type: 'text', text: 'Give bust, waist and hips as positive numbers in the same unit.' } ] };
					}
					var res = classify( b, w, h );
					var s = shapes[ res.shape ];
					return { content: [ { type: 'text', text: JSON.stringify( { shape: s.name, summary: s.summary, goal: s.goal, wear: s.wear, wear_less: s.less, defined_waist: res.defined } ) } ] };
				}
			} );
		} catch ( err ) {}
	}

	app.hidden = false;
	setUnit( 'in' );

	// Restore a shared result: #b=36&w=28&h=38&u=in
	var m = window.location.hash.match( /^#b=([\d.]+)&w=([\d.]+)&h=([\d.]+)&u=(in|cm)$/ );
	if ( m ) {
		setUnit( m[ 4 ] );
		form.elements.bust.value = m[ 1 ];
		form.elements.waist.value = m[ 2 ];
		form.elements.hips.value = m[ 3 ];
		var vals = read();
		if ( vals ) {
			show( vals, false );
		}
	}
}() );
