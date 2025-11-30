namespace Widget.SearchPane
{
	type SearchPage	=	'first'
					|	'prev'
					|	'next'
					|	'last'
					;

	export interface Options		extends Widget.Pane.Options
	{
		itemsPerPage?:																								number;
		resultsTip?:																								string;
	}

	export interface Widget			extends Widget.Pane.Widget
	{
		options:							Options;

		searchTimer:																								number;
		totalPages:																									number;
		currentPage:																								number;
		itemsPerPage:																								number;

		_criteriaForm():																							JQuery;
		_resultsForm():																								JQuery;
		_clear():																									void;
		_go():																										void;
		_search(argument?: SearchPage):																				void;
		_searchPage(page: number):																					JQueryPromise<Search.SearchResult>;
		_renderMatches(matches: Search.SearchResult):																JQuery;
		_changeView(view: 'complex' | 'simple'):																	void;
	}


	$.widget
	(	'eliza.searchPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Search',
				itemsPerPage:		10,
				resultsTip:			String.empty,
			},
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;

				if(key !== 'dirty')
					widget._super();
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();
				widget.itemsPerPage	= options.itemsPerPage;
				widget.searchTimer	= null;
				widget.totalPages	= 0;
				widget.currentPage	= 0;

				let	cID		= $.uniqueId();
				let bID1	= $.uniqueId();
				let bID2	= $.uniqueId();

				element
				.addClass('searchPane')
				.append
				(	$('<div class="section-header simple ui-state-default">')
					.append
					(	$('<div class="legend">').text('Criteria'),
						$('<div class="controls">').prop('id', cID)
						.append
						(	$('<input type="radio">')
							.prop('id',			bID1)
							.attr('name',		cID)
							.attr('value',		'simple')
							.prop('checked',	true)
							.on('click',		() => widget._changeView('simple')),
							$('<label>')
							.attr('for',	bID1)
							.append( $('<span class="ui-icon eliza-icon-search-simple" title="Simple Search">')),
							$('<input type="radio">')
							.prop('id',			bID2)
							.attr('name',		cID)
							.attr('value',		'complex')
							.prop('checked',	false)
							.on('click',		() => widget._changeView('complex')),
							$('<label>')
							.attr('for',	bID2)
							.append( $('<span class="ui-icon eliza-icon-search-complex" title="Complex Search">'))
						)
						.buttonset()
					)
				)
				.append
				(	$('<div class="search-criteria simple">')
					.append( widget._criteriaForm() )
				)
				.append
				(	$('<div class="section-header simple ui-state-default">')
					.append
					(	$('<div class="legend">').text('Results'),
						$('<div class="tip">').text(options.resultsTip)
					)
				)
				.append( widget._resultsForm() )
				;

				widget._search();
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					new Tools.Button
					(
						{
							className:	'clear',
							icon:		'ui-icon-trash',
							enabled:	true,
							label:		'Clear',
							onClick:	() => { widget._clear(); }
						}
					),
					new Tools.Button
					(
						{
							className:	'search',
							icon:		'eliza-icon-search',
							enabled:	true,
							label:		'Search',
							onClick:	() => { widget._search(); }
						}
					)
				] as Array<Tools.Item>;
			},
			//#endregion
			//#region _criteriaForm
			_criteriaForm:					$.noop,
			//#endregion
			//#region _resultsForm
			_resultsForm:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	$('<div class="search-results simple">')
				.append
				(	$('<div class="matches">'),
					$('<div>').addClass('pager')
					.append
					(	$('<button>').addClass('first').text('first')
						.button( { text: false, icons: { primary: 'ui-icon-seek-first' } } )
						.on
						(	'click',
							function()
							{
								widget._search('first');
							}
						)
					)
					.append
					(
						$('<button>').addClass('prev').text('prev')
						.button( { text: false, icons: { primary: 'ui-icon-seek-prev'  } } )
						.on
						(	'click',
							function()
							{
								widget._search('prev');
							}
						)
					)
					.append($('<span>').text('Page'))
					.append($('<span class="currentPage">').text('?'))
					.append($('<span>').text('of'))
					.append($('<span class="totalPages">').text('?'))
					.append
					(	$('<button>').addClass('next').text('next')
						.button( { text: false, icons: { primary: 'ui-icon-seek-next'  } } )
						.on
						(	'click',
							function()
							{
								widget._search('next');
							}
						)
					)
					.append
					(
						$('<button>').addClass('last').text('last')
						.button( { text: false, icons: { primary: 'ui-icon-seek-end'   } } )
						.on
						(	'click',
							function()
							{
								widget._search('last');
							}
						)
					),
					$('<div>').addClass('message').text('The search found no matching records')
				);
			},
			//#endregion
			//#region _clear
			_clear:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('.search-criteria .field').each
				(	function()
					{
						if($(this).hasClass('clearable'))	Errors.clear($(this).val(String.empty));
						else
						if($(this).hasClass('zeroable'))	Errors.clear($(this).val('0'));
						else
						if($(this).hasClass('falseable'))	Errors.clear($(this).val('false').trigger('update'));
					}
				);
				widget._search();
			},
			//#endregion _clear
			//#region _go
			_go:					function()
			{
				let widget	= <Widget>this;

				if(widget.searchTimer)	clearTimeout(widget.searchTimer);
				widget.searchTimer = Delay(function() { widget._search(); }, 1000);
			},
			//#endregion
			//#region _search
			_search:						function(argument)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let page	= 0;

				switch(argument)
				{
					case 'first':	page = 0;						break;
					case 'prev':	page = widget.currentPage - 1;	break;
					case 'next':	page = widget.currentPage + 1;	break;
					case 'last':	page = widget.totalPages - 1;	break;
				}

				if(widget.searchTimer)	clearTimeout(widget.searchTimer);
				widget.searchTimer	= null;

				widget._searchPage(page)
				.done
				(	function(matches)
					{
						if(_.isNil(matches) || matches.Total === 0)
							element.find('.search-results').addClass('no-match');
						else
						{
							element.find('.search-results').removeClass('no-match').find('.scroll,.matches').scrollTop(0);

							let totalPages	= widget.totalPages		= Math.ceil(matches.Total / widget.itemsPerPage);
							let currentPage	= widget.currentPage	= Math.floor(matches.Skip / widget.itemsPerPage);
							let pager		= element.find('.search-results>.pager');

							if(currentPage === 0)
							{
								pager.find('button.first').button('disable');
								pager.find('button.prev').button('disable');
							}
							else
							{
								pager.find('button.first').button('enable');
								pager.find('button.prev').button('enable');
							}

							if(currentPage >= totalPages - 1)
							{
								pager.find('button.next').button('disable');
								pager.find('button.last').button('disable');
							}
							else
							{
								pager.find('button.next').button('enable');
								pager.find('button.last').button('enable');
							}

							pager.find('.totalPages').text(totalPages.toString());
							pager.find('.currentPage').text((currentPage + 1).toString());

							element.find('.search-results .matches').empty()
							.append(widget._renderMatches(matches))
						}
					}
				)
				;
			},
			//#endregion
			//#region _searchPage
			_searchPage:					$.noop,
			//#endregion
			//#region _renderMatches
			_renderMatches:					$.noop,
			//#endregion
			//#endregion _changeView
			_changeView:					function(view)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				switch(view)
				{
					case 'simple':
					{
						element.find('.section-header, .search-criteria, .search-results').addClass('simple');
						break;
					}

					case 'complex':
					{
						element.find('.section-headerr, .search-criteria, .search-results').removeClass('simple')
						break;
					}
				}
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	searchPane(options?: Widget.SearchPane.Options, element?: JQuery): Widget.SearchPane.Widget;
}

interface JQuery
{
	searchPane(...args: any[]):		any;
}

