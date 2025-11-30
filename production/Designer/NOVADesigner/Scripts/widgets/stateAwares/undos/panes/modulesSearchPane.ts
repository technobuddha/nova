namespace Widget.ModulesSearchPane
{
	export interface Options	extends Widget.Pane.Options
	{
		definitions?:							StringDictionary<Definitions.Definition>;
	}

	export interface Widget		extends Widget.Pane.Widget
	{
		options:								Options;

		activeSearches:							NumberDictionary<Search>;
		searchTimer:							number;
		totalPages:								number;
		currentPage:							number;

		_clear():								void;
		_search():								void;
	}


	let _searchID	= 0;

	interface	Search
	{
		begin:									number;
		cancelled:								boolean;
	}

	$.widget
	(	'eliza.modulesSearchPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Search',
			},
			_setOption:			function(key, value)
			{
				let widget	= this;
				let element	= widget.element;

				if(key === 'dirty')
				{
					if(value)
					{
						element.find('.search-results').empty();
					}
				}
				else
					widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:				function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let definitions	= options.definitions;

				widget._super();
				widget.activeSearches	= {};
				widget.searchTimer		= null;
				widget.totalPages		= 0;
				widget.currentPage		= 0;

				element
				.addClass('modulesSearch')
				.append($('<div class="section-header ui-state-default">').text('Criteria'))
				.append
				(	$('<div class="search-criteria">')
					.append
					(
						$('<table name="criteria">')
						.condition
						(	{
								pageState:				widget.pageState.proxy,
								definitions:			definitions,
								definitionPlaceholder:	'Criteria'
							}
						).val(new Conditions.ConditionGroup())
					)
					.on
					(	'update',
						function()
						{
							_.each(widget.activeSearches, function(search) { search.cancelled = true; });
							element.find('.search-results').empty();
							element.find('.section-header.results').hide();
						}
					)
				)
				.append( $('<div class="section-header results ui-state-default">').text('Results').hide() )
				.append( $('<div class="search-results">') );
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function(): Array<Tools.Item>
			{
				let widget	= this;
				let element	= widget.element;

		return	[
					new Tools.Button
					(
						{
							className:	'search',
							icon:		'eliza-icon-search',
							label:		'Search',
							enabled:	() => { return element.find('[errorID]').length === 0; },
							onClick:	() => { widget._search(); }
						}
					),
					new Tools.Button
					(
						{
							className:	'clear',
							icon:		'ui-icon-trash',
							label:		'Clear',
							enabled:	true,
							onClick:	() => { widget._clear(); }
						}
					),
				];
			},
			//#endregion
			//#region _clear
			_clear:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				_.each(widget.activeSearches, function(search) { search.cancelled = true; });
				element.find('[name=criteria]').condition('setValue', new Conditions.ConditionGroup());
				element.find('.search-results').empty();
				element.find('.section-header.results').hide();
			},
			//#endregion _clear
			//#region _search
			_search:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let criteria	= <Conditions.Condition>element.find('[name=criteria]').val();
				let searchID	= _searchID++;

				widget.activeSearches[searchID] = { begin: Date.now(), cancelled: false };
				element.find('.section-header.results').text('Searching...').show();

				element.find('.search-results').empty()
				.append
				(	$('<div class="waitingwheel">')
					.append( $('<img src="Images/waiting-wheel-300x300.gif" />') )
				);

				Modules.Service.search(criteria)
				.done
				(	function(results)
					{
						if(!widget.activeSearches[searchID].cancelled)
						{
							element.find('.section-header.results')
							.text('Results (' + new Interval(Date.now() - widget.activeSearches[searchID].begin) + ')').show();

							let tbody;

							if(results.length === 0)
							{
								element.find('.search-results').empty()
								.append( $('<div>').text('The search returned no results') );
							}
							else
							{
								element.find('.search-results').empty()
								.append
								(	$('<table>')
									.append
									(	$('<thead>')
										.append
										(	$('<tr class="ui-widget-header">')
											.append( $('<th>').text('Directory') )
											.append( $('<th>').text('Customer') )
											.append( $('<th>').text('Program') )
											.append( $('<th>').text('Application') )
											.append( $('<th>').text('Module') )
										)
									)
									.append( tbody = $('<tbody>') )
								);

								_.each
								(	results,
									function(result)
									{
										tbody
										.append
										(	$('<tr>')
											.append
											(	$('<td>')
												.append( $('<span>').attr('title', result.Directory).text(result.Directory) )
											)
											.append
											(	$('<td>')
												.append( $('<span>').attr('title', result.CustomerName).text(result.CustomerName) )
											)
											.append
											(	$('<td>')
												.append( $('<span>').attr('title', result.ProgramName).text(result.ProgramName) )
											)
											.append
											(	$('<td>')
												.append
												(	$('<span class="ui-icon ui-icon-copy">').attr('title', 'Copy Application "' + result.ApplicationName + '" to the internal clipboard').clickable()
													.on
													(	'click',
														function()
														{
															Applications.Editor.copy(result.ApplicationID);
														}
													)
												)
												.append
												(	$('<span class="ui-icon ui-icon-pencil">').attr('title', 'Edit Application "' + result.ApplicationName + '"').clickable()
													.on
													(	'click',
														function()
														{
															Applications.Editor.open(result.ApplicationID, null);
														}
													)
												)
												.append( $('<span>').attr('title', result.ApplicationName).text(result.ApplicationName) )
											)
											.append
											(	$('<td>')
												.append
												(	$('<span>').attr('title', 'Copy Module "' + result.ModuleName + '" to the internal clipboard').clickable()
													.on
													(	'click',
														function()
														{
															let	clip	= new InternalClipboard.Clipboard();

															$.when<any>
															(	Modules.Service.load(result.ModuleID)
																.done
																(	function(module)
																	{
																		clip.items	= [ module ];
																	}
																),
																Applications.Service.load(result.ApplicationID)
																.done
																(	function(application)
																	{
																		clip.application	= application;
																	}
																)
															)
															.done
															(	function()
																{
																	InternalClipboard.copy('modules', clip);
																}
															);
														}
													)
												)
												.append
												(	$('<span class="ui-icon ui-icon-pencil">').attr('title', 'Edit Module "' + result.ModuleName + '"').clickable()
													.on
													(	'click',
														function()
														{
															Applications.Editor.open(result.ApplicationID, null, false, result.ModuleID);
														}
													)
												)
												.append( $('<span class="nameNextToIcons">').attr('title', result.ModuleName).text(result.ModuleName) )
											)
										);
									}
								);
							}
						}

						delete widget.activeSearches[searchID];
					}
				)
				.fail
				(	function()
					{
						if(!widget.activeSearches[searchID].cancelled)
						{
							element.find('.search-results').empty()
							.append( $('<div>').text('The server encountered an error during the search') );
						}

						delete widget.activeSearches[searchID];
					}
				);
			},
			//#endregion _search
			//#region override friendlyName
			friendlyName:	function()
			{
				return 'Search modules';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	modulesSearchPane: JQueryUI.Widget;
}

interface JQuery
{
	modulesSearchPane(...args: any[]):		any;
}
