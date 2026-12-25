/**
 * Bouturix Colour Season Quiz.
 */
( function () {
	'use strict';

	var app = document.getElementById( 'bx-quiz' );
	var dataEl = document.getElementById( 'bx-season-data' );
	if ( ! app || ! dataEl ) {
		return;
	}
	var data = JSON.parse( dataEl.textContent );
	var questions = data.questions;
	var seasons = data.seasons;

	// Largest possible score on each side of each axis, for normalising.
	var maxPos = [ 0, 0, 0 ];
	var maxNeg = [ 0, 0, 0 ];
	questions.forEach( function ( q ) {
		[ 0, 1, 2 ].forEach( function ( ax ) {
			var hi = 0;
			var lo = 0;
			q.a.forEach( function ( a ) {
				hi = Math.max( hi, a[ 1 ][ ax ] );
				lo = Math.min( lo, a[ 1 ][ ax ] );
			} );
			maxPos[ ax ] += hi;
			maxNeg[ ax ] += -lo;
		} );
	} );

	/**
	 * Answers (index per question) to normalised scores, -1..1.
	 * t: warm + / cool -, v: light + / deep -, c: bright + / soft -.
	 */
	function score( answers ) {
		var raw = [ 0, 0, 0 ];
		answers.forEach( function ( ai, qi ) {
			if ( ai === null || ai === undefined || ! questions[ qi ] ) {
				return;
			}
			var s = questions[ qi ].a[ ai ][ 1 ];
			raw[ 0 ] += s[ 0 ];
			raw[ 1 ] += s[ 1 ];
			raw[ 2 ] += s[ 2 ];
		} );
		var n = raw.map( function ( v, ax ) {
			return v >= 0 ? v / ( maxPos[ ax ] || 1 ) : v / ( maxNeg[ ax ] || 1 );
		} );
		return { t: n[ 0 ], v: n[ 1 ], c: n[ 2 ] };
	}

	/** Season for a dominant axis, using the other scores to pick between the two. */
	function seasonFor( axis, s ) {
		if ( axis === 't' ) {
			if ( s.t >= 0 ) {
				return ( s.v + s.c ) >= 0 ? 'warm-spring' : 'warm-autumn';
			}
			return ( s.v - s.c ) >= 0 ? 'cool-summer' : 'cool-winter';
		}
		if ( axis === 'v' ) {
			var warm = s.t !== 0 ? s.t > 0 : s.c > 0;
			if ( s.v >= 0 ) {
				return warm ? 'light-spring' : 'light-summer';
			}
			return s.t !== 0 ? ( s.t > 0 ? 'deep-autumn' : 'deep-winter' ) : ( s.c > 0 ? 'deep-winter' : 'deep-autumn' );
		}
		if ( s.c >= 0 ) {
			return s.t !== 0 ? ( s.t > 0 ? 'bright-spring' : 'bright-winter' ) : ( s.v >= 0 ? 'bright-spring' : 'bright-winter' );
		}
		return s.t !== 0 ? ( s.t > 0 ? 'soft-autumn' : 'soft-summer' ) : ( s.v >= 0 ? 'soft-summer' : 'soft-autumn' );
	}

	function analyse( answers ) {
		var s = score( answers );
		// Temperature gets a small edge: it is the quality most people can
		// judge reliably, and it is what the "true" seasons are built on.
		var strength = function ( ax ) {
			return Math.min( 1, Math.abs( s[ ax ] ) * ( ax === 't' ? 1.1 : 1 ) );
		};
		var order = [ 'v', 't', 'c' ].sort( function ( a, b ) {
			return strength( b ) - strength( a );
		} );
		var main = seasonFor( order[ 0 ], s );
		var also = seasonFor( order[ 1 ], s );

		return { season: main, also: also !== main ? also : '', scores: s };
	}
	window.bxColourSeason = analyse; // For testing.

	var form = app.querySelector( '.bx-quiz__form' );
	var fieldsets = form.querySelectorAll( '.bx-quiz__q' );
	var bar = form.querySelector( '.bx-quiz__progress span' );
	var count = form.querySelector( '[data-role="count"]' );
	var resultEl = app.querySelector( '.bx-quiz__result' );
	var answers = [];
	var current = 0;
	var lastScores = null;

	function r( role ) {
		return resultEl.querySelector( '[data-role="' + role + '"]' );
	}

	function setStep( step ) {
		app.setAttribute( 'data-step', step );
	}

	function showQuestion( i ) {
		current = i;
		fieldsets.forEach( function ( fs, k ) {
			fs.hidden = k !== i;
			fs.classList.toggle( 'is-in', k === i );
		} );
		form.querySelectorAll( '[data-dot]' ).forEach( function ( d, k ) {
			d.classList.toggle( 'is-current', k === i );
		} );
		bar.style.width = ( ( i ) / questions.length * 100 ) + '%';
		count.textContent = 'Question ' + ( i + 1 ) + ' of ' + questions.length;
		form.querySelector( '[data-act="back"]' ).style.visibility = 'visible';
		var top = app.getBoundingClientRect().top;
		if ( top < 60 ) {
			window.scrollTo( { top: window.pageYOffset + top - 100, behavior: 'smooth' } );
		}
		var checked = fieldsets[ i ].querySelector( 'input:checked' );
		var first = checked || fieldsets[ i ].querySelector( 'input' );
		if ( first ) {
			first.focus( { preventScroll: true } );
		}
	}

	function chipList( el, colours ) {
		el.textContent = '';
		colours.forEach( function ( c ) {
			var li = document.createElement( 'li' );
			li.style.setProperty( '--c', c[ 1 ] );
			li.textContent = c[ 0 ];
			el.appendChild( li );
		} );
	}

	function showResult( key, alsoKey, s, scroll ) {
		var season = seasons[ key ];
		if ( ! season ) {
			return;
		}
		app.setAttribute( 'data-season', key );
		app.style.setProperty( '--season-a', season.best[ 0 ][ 1 ] );
		app.style.setProperty( '--season-b', season.best[ 3 ][ 1 ] );
		r( 'name' ).textContent = season.name;
		r( 'traits' ).textContent = season.traits;
		r( 'about' ).textContent = season.about;
		r( 'metal' ).textContent = season.metal;
		r( 'tip' ).textContent = season.tip;

		var best = r( 'best' );
		best.textContent = '';
		season.best.forEach( function ( c, i ) {
			var li = document.createElement( 'li' );
			li.style.setProperty( '--c', c[ 1 ] );
			li.style.setProperty( '--i', i );
			var name = document.createElement( 'span' );
			name.className = 'bx-season__swname';
			name.textContent = c[ 0 ];
			var hex = document.createElement( 'span' );
			hex.className = 'bx-season__swhex';
			hex.textContent = c[ 1 ];
			li.appendChild( name );
			li.appendChild( hex );
			best.appendChild( li );
		} );
		chipList( r( 'neutrals' ), season.neutrals );
		chipList( r( 'avoid' ), season.avoid );

		var meters = r( 'meters' );
		meters.hidden = ! s;
		if ( s ) {
			[ 't', 'v', 'c' ].forEach( function ( ax ) {
				var pos = 50 + Math.max( -1, Math.min( 1, s[ ax ] ) ) * 46;
				meters.querySelector( '[data-axis="' + ax + '"] i' ).style.left = pos + '%';
			} );
		}

		var burg = r( 'burgundy' );
		var burgUrl = app.getAttribute( 'data-burgundy' );
		burg.hidden = true;
		burg.textContent = '';
		if ( season.burgundy && burgUrl ) {
			burg.appendChild( document.createTextNode( 'Burgundy is one of your colours. ' ) );
			var a = document.createElement( 'a' );
			a.href = burgUrl;
			a.textContent = 'See how to wear the burgundy trend →';
			burg.appendChild( a );
			burg.hidden = false;
		}

		var also = r( 'also' );
		also.textContent = '';
		if ( alsoKey && seasons[ alsoKey ] ) {
			also.appendChild( document.createTextNode( 'Close runner-up: ' ) );
			var link = document.createElement( 'a' );
			link.href = '#season-' + alsoKey;
			link.textContent = seasons[ alsoKey ].name;
			also.appendChild( link );
			also.appendChild( document.createTextNode( ' – try a few of its colours too.' ) );
		}

		var url = window.location.href.split( '#' )[ 0 ] + '#season=' + key;
		if ( window.history && history.replaceState ) {
			history.replaceState( null, '', '#season=' + key + ( alsoKey ? '&also=' + alsoKey : '' ) );
		}
		r( 'pin' ).href = 'https://www.pinterest.com/pin/create/button/?url=' + encodeURIComponent( url ) + '&description=' + encodeURIComponent( 'I’m a ' + season.name + '! Find your colour season with the free Bouturix quiz.' );

		document.querySelectorAll( '.bx-seasoncard' ).forEach( function ( c ) {
			c.classList.toggle( 'is-match', c.getAttribute( 'data-season' ) === key );
		} );
		lastScores = s;
		setStep( 'result' );
		resultEl.classList.remove( 'is-in' );
		void resultEl.offsetWidth;
		resultEl.classList.add( 'is-in' );
		if ( scroll ) {
			app.scrollIntoView( { behavior: 'smooth', block: 'start' } );
			resultEl.focus( { preventScroll: true } );
		}
	}

	function finish() {
		bar.style.width = '100%';
		var res = analyse( answers );
		showResult( res.season, res.also, res.scores, true );
	}

	form.addEventListener( 'change', function ( e ) {
		if ( e.target.type !== 'radio' ) {
			return;
		}
		var qi = parseInt( e.target.name.slice( 1 ), 10 );
		answers[ qi ] = parseInt( e.target.value, 10 );
		var dot = form.querySelector( '[data-dot="' + qi + '"]' );
		if ( dot ) {
			dot.style.setProperty( '--c', questions[ qi ].a[ answers[ qi ] ][ 2 ] );
			dot.classList.add( 'is-set' );
		}
		setTimeout( function () {
			if ( qi < questions.length - 1 ) {
				showQuestion( qi + 1 );
			} else {
				finish();
			}
		}, 260 );
	} );

	// Clicking an already-chosen answer still moves on.
	form.addEventListener( 'click', function ( e ) {
		var opt = e.target.closest( '.bx-quiz__opt' );
		if ( ! opt ) {
			return;
		}
		var input = opt.querySelector( 'input' );
		if ( input.checked && e.target !== input && answers[ current ] === parseInt( input.value, 10 ) ) {
			e.preventDefault();
			if ( current < questions.length - 1 ) {
				showQuestion( current + 1 );
			} else {
				finish();
			}
		}
	} );

	function drawCard() {
		var key = app.getAttribute( 'data-season' );
		var season = seasons[ key ];
		if ( ! season ) {
			return;
		}
		var W = 1000;
		var H = 1500;
		var cv = document.createElement( 'canvas' );
		cv.width = W;
		cv.height = H;
		var x = cv.getContext( '2d' );
		var g = x.createLinearGradient( 0, 0, W, H );
		g.addColorStop( 0, '#291923' );
		g.addColorStop( 0.45, '#613847' );
		g.addColorStop( 0.75, '#A66F7C' );
		g.addColorStop( 1, '#D5B8A7' );
		x.fillStyle = g;
		x.fillRect( 0, 0, W, H );
		x.fillStyle = '#F8F5F0';
		x.fillRect( 50, 50, W - 100, H - 100 );

		x.textAlign = 'center';
		x.fillStyle = '#8E5361';
		x.font = '700 26px Manrope, Arial, sans-serif';
		x.fillText( 'MY COLOUR SEASON', W / 2, 150 );
		x.fillStyle = '#291923';
		x.font = 'italic 500 104px "Playfair Display", Georgia, serif';
		x.fillText( season.name, W / 2, 270 );
		x.fillStyle = '#675C64';
		x.font = '500 30px Manrope, Arial, sans-serif';
		x.fillText( season.traits.replace( /·/g, '•' ), W / 2, 330 );

		// Best colours: 4 x 2 grid.
		season.best.forEach( function ( c, i ) {
			var col = i % 4;
			var row = Math.floor( i / 4 );
			var cx = 185 + col * 210;
			var cy = 490 + row * 270;
			x.beginPath();
			x.arc( cx, cy, 82, 0, Math.PI * 2 );
			x.fillStyle = c[ 1 ];
			x.fill();
			x.lineWidth = 2;
			x.strokeStyle = 'rgba(41,25,35,0.12)';
			x.stroke();
			x.fillStyle = '#291923';
			x.font = '600 24px Manrope, Arial, sans-serif';
			x.fillText( c[ 0 ], cx, cy + 122 );
		} );

		x.fillStyle = '#8E5361';
		x.font = '700 22px Manrope, Arial, sans-serif';
		x.fillText( 'BEST NEUTRALS', W / 2, 1040 );
		season.neutrals.forEach( function ( c, i ) {
			var cx = 230 + i * 180;
			x.fillStyle = c[ 1 ];
			x.fillRect( cx - 70, 1070, 140, 90 );
			x.strokeStyle = 'rgba(41,25,35,0.12)';
			x.strokeRect( cx - 70, 1070, 140, 90 );
			x.fillStyle = '#291923';
			x.font = '500 21px Manrope, Arial, sans-serif';
			x.fillText( c[ 0 ], cx, 1192 );
		} );

		x.fillStyle = '#675C64';
		x.font = '500 24px Manrope, Arial, sans-serif';
		x.fillText( 'Metals: ' + season.metal, W / 2, 1265 );

		x.fillStyle = '#291923';
		x.font = 'italic 500 44px "Playfair Display", Georgia, serif';
		x.fillText( 'Bouturix', W / 2, 1365 );
		x.fillStyle = '#8E5361';
		x.font = '600 20px Manrope, Arial, sans-serif';
		x.fillText( 'Find yours: ' + window.location.hostname + '/calculators/colour-season-quiz', W / 2, 1405 );

		var a = document.createElement( 'a' );
		a.download = 'bouturix-' + key + '-palette.png';
		a.href = cv.toDataURL( 'image/png' );
		document.body.appendChild( a );
		a.click();
		a.remove();
	}

	app.addEventListener( 'click', function ( e ) {
		var b = e.target.closest( '[data-act]' );
		if ( ! b ) {
			return;
		}
		var act = b.getAttribute( 'data-act' );
		if ( act === 'start' ) {
			setStep( 'quiz' );
			showQuestion( 0 );
		} else if ( act === 'back' ) {
			if ( current > 0 ) {
				showQuestion( current - 1 );
			} else {
				setStep( 'intro' );
			}
		} else if ( act === 'restart' ) {
			answers = [];
			form.reset();
			form.querySelectorAll( '[data-dot]' ).forEach( function ( d ) {
				d.classList.remove( 'is-set' );
			} );
			if ( window.history && history.replaceState ) {
				history.replaceState( null, '', window.location.pathname );
			}
			document.querySelectorAll( '.bx-seasoncard' ).forEach( function ( c ) {
				c.classList.remove( 'is-match' );
			} );
			setStep( 'quiz' );
			showQuestion( 0 );
			app.scrollIntoView( { behavior: 'smooth', block: 'start' } );
		} else if ( act === 'download' ) {
			if ( document.fonts && document.fonts.ready ) {
				document.fonts.ready.then( drawCard );
			} else {
				drawCard();
			}
		} else if ( act === 'copy' ) {
			var url = window.location.href;
			var done = function () {
				b.textContent = 'Link copied';
				setTimeout( function () {
					b.textContent = 'Copy link';
				}, 2000 );
			};
			if ( navigator.clipboard && navigator.clipboard.writeText ) {
				navigator.clipboard.writeText( url ).then( done, function () {} );
			} else {
				window.prompt( 'Copy this link:', url );
			}
		}
	} );

	// WebMCP: agents can look up a season's palette.
	if ( navigator.modelContext && typeof navigator.modelContext.registerTool === 'function' ) {
		try {
			navigator.modelContext.registerTool( {
				name: 'get_colour_season_palette',
				description: 'Get the best colours, neutrals, shades to avoid and metals for one of the 12 colour seasons.',
				inputSchema: {
					type: 'object',
					properties: { season: { type: 'string', enum: Object.keys( seasons ) } },
					required: [ 'season' ]
				},
				annotations: { readOnlyHint: true },
				execute: function ( input ) {
					var s = seasons[ input && input.season ];
					if ( ! s ) {
						return { content: [ { type: 'text', text: 'Unknown season. Use one of: ' + Object.keys( seasons ).join( ', ' ) } ] };
					}
					var pick = function ( list ) {
						return list.map( function ( c ) {
							return c[ 0 ] + ' ' + c[ 1 ];
						} );
					};
					return { content: [ { type: 'text', text: JSON.stringify( { season: s.name, traits: s.traits, about: s.about, best: pick( s.best ), neutrals: pick( s.neutrals ), avoid: pick( s.avoid ), metals: s.metal, tip: s.tip } ) } ] };
				}
			} );
		} catch ( err ) {}
	}

	app.hidden = false;
	var m = window.location.hash.match( /^#season=([a-z-]+)(?:&also=([a-z-]+))?$/ );
	if ( m && seasons[ m[ 1 ] ] ) {
		showResult( m[ 1 ], m[ 2 ] && seasons[ m[ 2 ] ] ? m[ 2 ] : '', null, false );
	}
}() );
