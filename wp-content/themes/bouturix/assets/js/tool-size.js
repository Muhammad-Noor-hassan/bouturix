/**
 * Bouturix International Size Converter.
 * Reads the charts printed on the page (#bx-size-data) and converts between them.
 */
( function () {
	'use strict';

	var app = document.getElementById( 'bx-sizeapp' );
	var dataEl = document.getElementById( 'bx-size-data' );
	if ( ! app || ! dataEl ) {
		return;
	}
	var charts;
	try {
		charts = JSON.parse( dataEl.textContent );
	} catch ( err ) {
		return;
	}

	var $ = function ( sel, root ) {
		return ( root || app ).querySelector( sel );
	};
	var groupBtns = app.querySelectorAll( '[data-group]' );
	var catsEl = $( '[data-role="cats"]' );
	var sysEl = $( '[data-role="systems"]' );
	var select = $( '#bx-size-select' );
	var measure = $( '[data-role="measure"]' );
	var mmInput = $( '#bx-ring-mm' );
	var headline = $( '[data-role="headline"]' );
	var results = $( '[data-role="results"]' );
	var tip = $( '[data-role="tip"]' );
	var copyBtn = $( '[data-role="copy"]' );

	var groupNames = { women: 'women’s', men: 'men’s', rings: '' };
	var state = { group: 'women', cat: 'women-clothing', sys: 0, value: '', note: '' };

	function catsIn( group ) {
		return Object.keys( charts ).filter( function ( key ) {
			return charts[ key ].group === group;
		} );
	}

	function uniqueValues( cat, sys ) {
		var seen = {};
		var out = [];
		charts[ cat ].rows.forEach( function ( row ) {
			if ( ! seen[ row[ sys ] ] ) {
				seen[ row[ sys ] ] = true;
				out.push( row[ sys ] );
			}
		} );
		return out;
	}

	function matchingRows( cat, sys, value ) {
		var rows = [];
		charts[ cat ].rows.forEach( function ( row, i ) {
			if ( row[ sys ] === value ) {
				rows.push( i );
			}
		} );
		return rows;
	}

	function joinValues( cat, rows, col ) {
		var vals = [];
		rows.forEach( function ( i ) {
			var v = charts[ cat ].rows[ i ][ col ];
			if ( vals.indexOf( v ) === -1 ) {
				vals.push( v );
			}
		} );
		return vals.length > 2 ? vals[ 0 ] + '–' + vals[ vals.length - 1 ] : vals.join( ' or ' );
	}

	function pill( label, active, attrs ) {
		var b = document.createElement( 'button' );
		b.type = 'button';
		b.className = 'bx-pill' + ( active ? ' is-active' : '' );
		b.setAttribute( 'role', 'radio' );
		b.setAttribute( 'aria-checked', active ? 'true' : 'false' );
		b.textContent = label;
		Object.keys( attrs ).forEach( function ( k ) {
			b.setAttribute( k, attrs[ k ] );
		} );
		return b;
	}

	function renderControls() {
		groupBtns.forEach( function ( b ) {
			var on = b.getAttribute( 'data-group' ) === state.group;
			b.setAttribute( 'aria-selected', on ? 'true' : 'false' );
			b.classList.toggle( 'is-active', on );
		} );

		catsEl.textContent = '';
		var cats = catsIn( state.group );
		catsEl.closest( '.bx-field' ).hidden = cats.length < 2;
		cats.forEach( function ( key ) {
			catsEl.appendChild( pill( charts[ key ].label, key === state.cat, { 'data-cat': key } ) );
		} );

		sysEl.textContent = '';
		charts[ state.cat ].systems.forEach( function ( name, i ) {
			sysEl.appendChild( pill( name, i === state.sys, { 'data-sys': String( i ) } ) );
		} );

		select.textContent = '';
		uniqueValues( state.cat, state.sys ).forEach( function ( v ) {
			var o = document.createElement( 'option' );
			o.value = v;
			o.textContent = v;
			select.appendChild( o );
		} );
		select.value = state.value;
		measure.hidden = ! charts[ state.cat ].measure;
	}

	function renderResult() {
		var chart = charts[ state.cat ];
		var rows = matchingRows( state.cat, state.sys, state.value );
		if ( ! rows.length ) {
			return;
		}
		var who = groupNames[ chart.group ];
		var what = chart.group === 'rings' ? 'Ring size' : ( who.charAt( 0 ).toUpperCase() + who.slice( 1 ) + ' ' + chart.label.toLowerCase() );
		headline.textContent = state.note || ( what + ' · ' + chart.systems[ state.sys ] + ' ' + state.value );

		results.textContent = '';
		chart.systems.forEach( function ( name, col ) {
			var li = document.createElement( 'li' );
			li.className = 'bx-sizeresult' + ( col === state.sys ? ' is-source' : '' );
			li.style.setProperty( '--i', col );
			var label = document.createElement( 'span' );
			label.className = 'bx-sizeresult__sys';
			label.textContent = name;
			var val = document.createElement( 'span' );
			val.className = 'bx-sizeresult__val';
			val.textContent = joinValues( state.cat, rows, col );
			li.appendChild( label );
			li.appendChild( val );
			results.appendChild( li );
		} );
		tip.textContent = chart.tip;

		// Highlight the chart rows.
		document.querySelectorAll( '.bx-sizechart' ).forEach( function ( sec ) {
			var on = sec.getAttribute( 'data-chart' ) === state.cat;
			sec.classList.toggle( 'is-active', on );
			sec.querySelectorAll( 'tbody tr' ).forEach( function ( tr ) {
				var hit = on && rows.indexOf( parseInt( tr.getAttribute( 'data-row' ), 10 ) ) !== -1;
				tr.classList.toggle( 'is-match', hit );
				tr.setAttribute( 'aria-selected', hit ? 'true' : 'false' );
			} );
			sec.querySelectorAll( 'thead th' ).forEach( function ( th, i ) {
				th.classList.toggle( 'is-source', on && i === state.sys );
			} );
		} );

		results.classList.remove( 'is-in' );
		void results.offsetWidth; // Restart the entrance animation.
		results.classList.add( 'is-in' );

		var hash = '#' + state.cat + '/' + state.sys + '/' + encodeURIComponent( state.value );
		if ( window.history && history.replaceState ) {
			history.replaceState( null, '', hash );
		}
	}

	function render() {
		renderControls();
		renderResult();
	}

	function setCat( cat, sys, value ) {
		var chart = charts[ cat ];
		state.cat = cat;
		state.group = chart.group;
		state.sys = typeof sys === 'number' && chart.systems[ sys ] ? sys : chart['default'][ 0 ];
		var values = uniqueValues( cat, state.sys );
		state.value = value && values.indexOf( value ) !== -1 ? value : ( values.indexOf( chart['default'][ 1 ] ) !== -1 && state.sys === chart['default'][ 0 ] ? chart['default'][ 1 ] : values[ Math.floor( values.length / 2 ) ] );
		state.note = '';
		render();
	}

	function setSystem( sys ) {
		// Keep the same size when switching the system you read it in.
		var rows = matchingRows( state.cat, state.sys, state.value );
		state.sys = sys;
		state.value = rows.length ? charts[ state.cat ].rows[ rows[ 0 ] ][ sys ] : uniqueValues( state.cat, sys )[ 0 ];
		state.note = '';
		render();
	}

	app.addEventListener( 'click', function ( e ) {
		var t = e.target.closest( 'button' );
		if ( ! t ) {
			return;
		}
		if ( t.hasAttribute( 'data-group' ) ) {
			setCat( catsIn( t.getAttribute( 'data-group' ) )[ 0 ] );
		} else if ( t.hasAttribute( 'data-cat' ) ) {
			setCat( t.getAttribute( 'data-cat' ) );
		} else if ( t.hasAttribute( 'data-sys' ) ) {
			setSystem( parseInt( t.getAttribute( 'data-sys' ), 10 ) );
		} else if ( t.hasAttribute( 'data-step' ) ) {
			var values = uniqueValues( state.cat, state.sys );
			var i = values.indexOf( state.value ) + parseInt( t.getAttribute( 'data-step' ), 10 );
			if ( i >= 0 && i < values.length ) {
				state.value = values[ i ];
				state.note = '';
				select.value = state.value;
				renderResult();
			}
		}
	} );

	// Arrow keys move between pills in a group.
	app.addEventListener( 'keydown', function ( e ) {
		if ( [ 'ArrowLeft', 'ArrowRight' ].indexOf( e.key ) === -1 || ! e.target.classList.contains( 'bx-pill' ) ) {
			return;
		}
		var sib = e.key === 'ArrowRight' ? e.target.nextElementSibling : e.target.previousElementSibling;
		if ( sib ) {
			e.preventDefault();
			sib.click();
			var wrap = e.target.parentNode;
			var again = wrap.querySelector( '.is-active' );
			if ( again ) {
				again.focus();
			}
		}
	} );

	select.addEventListener( 'change', function () {
		state.value = select.value;
		state.note = '';
		renderResult();
	} );

	mmInput.addEventListener( 'input', function () {
		var mm = parseFloat( String( mmInput.value ).replace( ',', '.' ) );
		var chart = charts[ state.cat ];
		if ( ! chart.measure || isNaN( mm ) || mm < 40 || mm > 75 ) {
			return;
		}
		var circCol = chart.systems.length - 1;
		var best = 0;
		var bestDiff = Infinity;
		chart.rows.forEach( function ( row, i ) {
			var d = Math.abs( parseFloat( row[ circCol ] ) - mm );
			if ( d < bestDiff ) {
				bestDiff = d;
				best = i;
			}
		} );
		state.sys = 0;
		state.value = chart.rows[ best ][ 0 ];
		renderControls();
		state.note = 'Closest ring size for ' + mm + ' mm';
		renderResult();
	} );

	// Tap a chart row to choose it.
	document.querySelectorAll( '.bx-sizechart' ).forEach( function ( sec ) {
		sec.addEventListener( 'click', function ( e ) {
			var tr = e.target.closest( 'tbody tr' );
			if ( ! tr ) {
				return;
			}
			var cat = sec.getAttribute( 'data-chart' );
			var row = charts[ cat ].rows[ parseInt( tr.getAttribute( 'data-row' ), 10 ) ];
			var sys = cat === state.cat ? state.sys : charts[ cat ]['default'][ 0 ];
			setCat( cat, sys, row[ sys ] );
			app.scrollIntoView( { behavior: 'smooth', block: 'start' } );
		} );
	} );

	copyBtn.addEventListener( 'click', function () {
		var url = window.location.href;
		var done = function () {
			copyBtn.textContent = 'Link copied';
			setTimeout( function () {
				copyBtn.textContent = 'Copy link to this size';
			}, 2000 );
		};
		if ( navigator.clipboard && navigator.clipboard.writeText ) {
			navigator.clipboard.writeText( url ).then( done, function () {} );
		} else {
			window.prompt( 'Copy this link:', url );
		}
	} );

	// Show only the chart in use, with a button for the rest.
	var chartsWrap = document.querySelector( '.bx-sizecharts' );
	if ( chartsWrap ) {
		chartsWrap.classList.add( 'is-filtered' );
		var allBtn = document.createElement( 'button' );
		allBtn.type = 'button';
		allBtn.className = 'bx-btn-ghost bx-chartsall';
		allBtn.setAttribute( 'aria-expanded', 'false' );
		allBtn.textContent = 'Show all ' + Object.keys( charts ).length + ' size charts';
		allBtn.addEventListener( 'click', function () {
			var open = chartsWrap.classList.toggle( 'is-filtered' );
			allBtn.setAttribute( 'aria-expanded', open ? 'false' : 'true' );
			allBtn.textContent = open ? 'Show all ' + Object.keys( charts ).length + ' size charts' : 'Show only this chart';
		} );
		chartsWrap.querySelector( '.bx-wrap' ).appendChild( allBtn );
	}

	// WebMCP: agents can convert sizes with the same charts.
	if ( navigator.modelContext && typeof navigator.modelContext.registerTool === 'function' ) {
		try {
			navigator.modelContext.registerTool( {
				name: 'convert_size',
				description: 'Convert a clothing, shoe or ring size between international systems using the Bouturix size charts. Categories: ' + Object.keys( charts ).join( ', ' ) + '.',
				inputSchema: {
					type: 'object',
					properties: {
						category: { type: 'string', enum: Object.keys( charts ), description: 'What is being sized.' },
						from_system: { type: 'string', description: 'The system the size is in, e.g. "US", "UK", "EU", "Italy", "Japan".' },
						size: { type: 'string', description: 'The size, e.g. "8", "38", "M", "W32" or "N½".' }
					},
					required: [ 'category', 'from_system', 'size' ]
				},
				annotations: { readOnlyHint: true },
				execute: function ( input ) {
					var chart = charts[ input && input.category ];
					if ( ! chart ) {
						return { content: [ { type: 'text', text: 'Unknown category. Use one of: ' + Object.keys( charts ).join( ', ' ) } ] };
					}
					var want = String( input.from_system || '' ).toLowerCase();
					var sys = -1;
					chart.systems.forEach( function ( name, i ) {
						var n = name.toLowerCase();
						if ( sys === -1 && ( n === want || n.indexOf( want ) === 0 || n.split( ' / ' ).indexOf( want ) !== -1 ) ) {
							sys = i;
						}
					} );
					if ( sys === -1 ) {
						return { content: [ { type: 'text', text: 'Unknown system. Use one of: ' + chart.systems.join( ', ' ) } ] };
					}
					var rows = matchingRows( input.category, sys, String( input.size ).trim() );
					if ( ! rows.length ) {
						return { content: [ { type: 'text', text: 'Size not in the chart. Valid ' + chart.systems[ sys ] + ' sizes: ' + uniqueValues( input.category, sys ).join( ', ' ) } ] };
					}
					var out = {};
					chart.systems.forEach( function ( name, col ) {
						out[ name ] = joinValues( input.category, rows, col );
					} );
					return { content: [ { type: 'text', text: JSON.stringify( { chart: chart.title, sizes: out, tip: chart.tip } ) } ] };
				}
			} );
		} catch ( err ) {}
	}

	// Start from the link (#cat/sys/value) or the defaults.
	app.hidden = false;
	document.documentElement.classList.add( 'bx-sizes-ready' );
	var parts = window.location.hash.replace( /^#/, '' ).split( '/' );
	if ( parts[ 0 ] && charts[ parts[ 0 ] ] ) {
		setCat( parts[ 0 ], parseInt( parts[ 1 ], 10 ), parts[ 2 ] ? decodeURIComponent( parts[ 2 ] ) : '' );
	} else {
		setCat( 'women-clothing' );
	}
}() );
