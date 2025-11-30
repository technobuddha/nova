namespace Widget.SearchDisplay
{
	//#region Constants
	const	_wordBoundry		= '[ `~!@#$%^&*()+={}[\\]|\\\\:;<,>.?/-]';
	const	_wordRE				= new RegExp(_wordBoundry);
	const	_searchEverywhere	= '.promptList>[type=staticPrompt],'
								+ '.promptList>[type=dynamicPrompt],'
								+ '.promptList [type=definitionFragment],'
								+ '.promptList [type=textFragment],'
								+ '[name=noteString]>li,'
								+ '.definition,'
								+ '.combobox,'
								+ '.questionLabel,'
								+ '.transferLabel,'
								+ '.statementLabel,'
								+ '.semantics';
	const	_searchDefinitions	= '.promptList>[type=dynamicPrompt],'
								+ '.promptList [type=definitionFragment],'
								+ '.definition';
	//#endregion
	//#region highlight
	function callout(left: number, top: number, width: number, height: number)
	{
		$(document.body).append( $('<div class="searchCallout">').css( { left: left-20, top: top-20, width: width+40, height: height+40} )
		.animate({ left: left, top: top, width: width, height: height }, 200, function() { $(this).remove() }));
	}

	function textNodes(node: JQuery): Node[]
	{
		let	nodes	= new Array<Node>();

		node.contents().each
		(	function()
			{
				switch(this.nodeType)
				{
					case Node.TEXT_NODE:
					{
						nodes.push(this);
						break;
					}

					case Node.ELEMENT_NODE:
					{
						nodes = nodes.concat(textNodes($(this)));
						break;
					}
				}
			}
		)

		return nodes;
	}

	function highlight(node: JQuery, pos: number, len: number)
	{
		Delay
		(	function()
			{
				let left	= null;
				let top		= null;
				let width	= null;
				let height	= null;
				let texts	= textNodes(node);

				for(let i = pos; i < pos + len; ++i)
				{
					let	textNode:	Node	= null;
					let position:	number	= i;
					let length:		number	= 0;

					for(let j = 0; j < texts.length; ++j)
					{
						textNode	= texts[j];
						let	text	= textNode.nodeValue;

						if(text.length <= position)
							position -= text.length;
						else
							break;
					}

					let range	= document.createRange();
					range.setStart(textNode, position);
					range.setEnd(textNode, position+1);
					let	rect	= range.getBoundingClientRect();

					if(rect.width > 50)	// bug in getBoundingClientRect when a word is at the beginning of a second (or after) line.
					{
						range.setStart(textNode, position+1);
						range.setEnd(textNode, position+1);
						let r2	= range.getBoundingClientRect();

						left		= rect.left;
						top			= r2.top;
						width		= r2.left - rect.left;
						height		= r2.height;
					}
					else
					if(top === rect.top)
					{
						width	 += rect.width;
					}
					else
					{
						if(left !== null)
						{
							$(document.body).append( $('<div class="searchHighlight">').css( { left: left, top: top, width: width, height: height }) );
							callout(left, top, width, height);
						}

						left	= rect.left;
						top		= rect.top;
						width	= rect.width;
						height	= rect.height;
					}
				}

				if(left !== null)
				{
					$(document.body).append( $('<div class="searchHighlight">').css( { left: left, top: top, width: width, height: height }) );
					callout(left, top, width, height);
				}
			},
			500
		);
	}
	//#endregion
	//#region Match
	interface Match
	{
		path:																		string;
		position?:																	number;
		count?:																		number;
		readonly?:																	boolean;
	}
	//#endregion
	//#region Options
	export interface Options	extends Widget.Display.Options
	{
		mode?:																		'text' | 'prompt';
		wholeWord?:																	boolean;
		matchCase?:																	boolean;
		disabled?:																	boolean;
		search?:																	string;
		replaceWith?:																string;
		searchIn?:																	'current' | 'open' | 'all';
	}
	//#endregion
	//#region Widget
	export interface Widget		extends Widget.Display.Widget
	{
		options:																	Options;

		matches:																	Array<Match>;
		currentMatch:																Match;
		pageState:																	PageStateProxy;

		_search(startElement?: JQuery, startCount?: number):						void;
		_searchText(panes: JQuery, startElement?: JQuery, startCount?: number):		void;
		_searchPrompt(panes: JQuery, startElement?: JQuery, startCount?: number):	void;
		_findNext(suppressHighlight?: boolean):										void;
		_findNextPrompt(suppressHighLight?: boolean):								void;
		_replace(suppressHighlight?: boolean):										void;
		_replaceAll():																void;

		reset():																	void;
		_adjustFeatures(pageState: PageStateProxy):									void;
	}
	//#endregion

	$.widget
	(	'eliza.searchDisplay',
		$.eliza.display,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				mode:				'text',
				title:				'Search',
				icon:				'eliza-icon-search',
				disabled:			true,
				supportsPageTheme:	true
			},
			_setOption:										function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				//#region disabled
				if(key === 'disabled')
				{
					element.find('[name=find], [name=replace], [name=replaceAll]').button('option', 'disabled', value || element.find('[name=search]').val() === String.empty);
				}
				//#endregion
				//#region mode
				else
				if(key === 'mode')
				{
					element.attr('mode', value);
				}
				//#endregion
				//#region search
				else
				if(key === 'search')
				{
					element.find('[name=search]').val(value).trigger('input');
				}
				//#endregion
				//#region replaceWith
				else
				if(key === 'replaceWith')
				{
					element.find('[name=replaceWith]').val(value).trigger('input');
				}
				//#endregion
				//#region searchIn
				else
				if(key === 'searchIn')
				{
					element.find('[name=searchIn][value=current]').prop('checked', !value || value === 'current');
					element.find('[name=searchIn][value=open]').prop('checked', value === 'open');
					element.find('[name=searchIn][value=all]').prop('checked', value === 'all');

					element.find('[name=searchIn-buttonset]').buttonset('refresh');
				}
				//#endregion
				//#region matchCase
				else
				if(key === 'matchCase')
				{
					element.find('[name=matchCase]').val(value);
				}
				//#endregion
				//#region wholeWord
				else
				if(key === 'wholeWord')
				{
					element.find('[name=wholeWord]').val(value);
				}
				//#endregion

				widget.reset();

				widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:									function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let ids				= [ $.uniqueId(), $.uniqueId(), $.uniqueId() ];
				widget.matches		= [];
				widget.currentMatch	= null;

				widget._super();

				element
				.attr('mode',	'text')
				.addClass('searchDisplay')
				.addClass('readonly')
				.append
				(	//#region search type
					$('<div class="searchType">')
					.append
					(	$('<div class="typeSelection ui-state-default" type="text">').text('Text')
						.on('click', () => widget._setOption('mode', 'text')),
						$('<div class="typeSelection ui-state-default" type="prompt">').text('Prompt')
						.on('click', () => widget._setOption('mode', 'prompt'))
					),
					//#endregion
					//#region searchForm
					$('<div class="searchForm">')
					.append
					(
						//#region search for (text)
						$('<div class="search-for-text">')
						.append
						(	$('<span>').text('Search for:'),
							$('<span>')
							//#region search
							.append
							(	$('<input type="text" name="search" class="ui-state-default" tabindex="0">').val(options.search)
								.on
								(	'input',
									function()
									{
										widget.currentMatch = null;
										element.find('[name=find], [name=replace], [name=replaceAll]').button('option', 'disabled', options.disabled || $(this).val() === String.empty || $(this).val() === '[]');
									}
								)
							)
							//#endregion
							//#region unknown definitions
							.append
							(	$('<button title="Unknown Definitions">')
								.button( { text: false, icons: { primary: 'eliza-icon-undefined' } } )
								.on
								(	'click',
									function(event)
									{
										let application	= widget.pageState.application;
										let page		= widget.pageState.page;
										let undef		= [];

										event.stopPropagation();

										page.find('.definition[errorID], .promptList>[type=dynamicPrompt][errorID]').each
										(	function()
											{
												let text	= $(this).text();

												if(!undef.includes(text) && !(text.toLowerCase() in application.Definitions))
													undef.push(text);
											}
										);

										if(undef.length)
										{
											let popup = $('<ul>').popupMenu( { anchor: element.find('[name=search]'), my: 'left top', at: 'left bottom', theme: widget.theme, scrollable: true} );

											_.each
											(	undef.sort( function(a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); }),
												function(v)
												{
													popup.popupMenu
													(	'addMenu',
														{	icon:		'eliza-icon-undefined',
															text:		v.ellipsis(64),
															enabled:	true,
															onClick:	function()
															{
																element.find('[name=search]').val('[' + v + ']').trigger('input');
															}
														}
													);
												}
											);

											popup.focus();
										}
										else
										{
											Bubble.show
											(
												{
													my:	'left top',
													at:	'left bottom',
													of: element.find('[name=search]'),
													contents:	$('<p>').text('There are no invalid definitions being used in this application')
												}
											);
										}
									}
								)
							)
							//#endregion
						),
						//#endregion
						//#region search for (prompt)
						$('<div class="search-for-prompt">')
						.append
						(	$('<span>').text('Search for:'),
							$('<span>')
							.append( $('<span class="text">').text('Unmarked') )
							.append( $('<div name="unmarkedPrompt">').onoffSwitch().val(true).on('change', function() { widget.reset(); }) )
							.append( $('<span class="text">').text('Unbound') )
							.append( $('<div name="unboundPrompt">').onoffSwitch().val(true).on('change', function() { widget.reset(); }) )
							.append( $('<span class="text">').text('Partially Bound') )
							.append( $('<div name="partialPrompt">').onoffSwitch().val(true).on('change', function() { widget.reset(); }) )
						),
						//#endregion
						//#region replace with (text)
						$('<div class="replace-with-text">')
						.append( $('<span>').text('Replace with:') )
						.append
						(	$('<span>')
							.append( $('<input type="text" name="replaceWith" class="ui-state-default" tabindex="0">').val(options.replaceWith) )
							//#region definitions
							.append
							(	$('<button title="Definitions">')
								.button( { text: false, icons: { primary: 'eliza-icon-definitions' } } )
								.on
								(	'click',
									function(event)
									{
										event.stopPropagation();

										let application	= widget.pageState.application;
										let popup		= $('<ul>').popupMenu( { anchor: element.find('[name=replaceWith]'), my: 'left top', at: 'left bottom', scrollable: true, theme: widget.theme } );

										_.each
										(	_.keys(application.Definitions).sort( function(a, b) { return a.localeCompare(b); }),
											function(v)
											{
												popup.popupMenu
												(	'addMenu',
													{	icon:		'eliza-icon-definitions',
														text:		application.Definitions[v].Name,
														enabled:	true,
														onClick:	function()
														{
															element.find('[name=replaceWith]').val('[' + application.Definitions[v].Name + ']').trigger('input');
														}
													}
												);
											}
										);

										popup.focus();
									}
								)
							)
							//#endregion
						),
						//#endregion
						//#region search in
						$('<div class="search-in">')
						.append( $('<span>').text('Search in:') )
						.append
						(	$('<span>')
							.append
							(	$('<span name="searchIn-buttonset">')
								.append
								(	$('<input type="radio" name="searchIn" value="current">')
									.prop('checked', options.searchIn === 'current' || !options.searchIn)
									.prop('id', ids[0])
									.on('change', function() { options.searchIn = 'current'; widget.reset(); })
								)
								.append( $('<label>').attr('for', ids[0]).text('Current Module') )
								.append
								(	$('<input type="radio" name="searchIn" value="open">')
									.prop('checked', options.searchIn === 'open')
									.prop('id', ids[1])
									.on('change', function() { options.searchIn = 'open';    widget.reset(); })
								)
								.append( $('<label>').attr('for', ids[1]).text('Open Modules') )
								.append
								(	$('<input type="radio" name="searchIn" value="all">')
									.prop('checked', options.searchIn === 'all')
									.prop('id', ids[2])
									.on('change', function() { options.searchIn = 'all';     widget.reset(); })
								)
								.append( $('<label>').attr('for', ids[2]).text('All Modules') )
								.buttonset().buttonset('refresh')
							)
						),
						//#endregion
						//#region options
						$('<div class="options-text">')
						.append( $('<span>').text('Options:') )
						.append
						(	$('<span>')
							.append( $('<span class="text">').text('Match case') )
							.append( $('<div name="matchCase">').onoffSwitch().val(options.matchCase).on('change', function() { widget.reset(); }) )
							.append( $('<span class="text">').text('Whole word') )
							.append( $('<div name="wholeWord">').onoffSwitch().val(options.wholeWord).on('change', function() { widget.reset(); }) )
						),
						//#endregion
						//#region command buttons
						$('<div class="command">')
						.append
						(	$('<button name="find">').text('Find').button( { disabled: !options.search, text: true, icons: { primary: 'eliza-icon-find' } } )
							.on
							(	'click',
								function()
								{
									widget._findNext();
								}
							)
						)
						.append
						(	$('<button name="replace">').text('Replace').button({ disabled: !options.search, text: true, icons: { primary: 'eliza-icon-replace' } })
							.on
							(	'click',
								function()
								{
									widget._replace();
								}
							)
						)
						.append
						(	$('<button name="replaceAll">').text('Replace All').button({ disabled: !options.search, text: true, icons: { primary: 'eliza-icon-replace-all' } })
							.on
							(	'click',
								function()
								{
									widget._replaceAll();
								}
							)
						)
						.append
						(	$('<button name="findPrompt">').text('Find').button( { text: true, icons: { primary: 'eliza-icon-find' } } )
							.on
							(	'click',
								function()
								{
									widget._findNextPrompt();
								}
							)
						)
						//#endregion
					)
					//#endregion
				).append($('<div>').addClass('emailNotSupported').text('Use the buttons in the Email editor toolbar.'))
				//#region on mousedown keydown
				.on
				(	'mousedown keydown',
					function(event)
					{
						event.stopPropagation();
						Access.keepAlive();
					}
				);
				//#endregion
			},
			//#endregion
			//#region _search
			_search:									function(startElement?, startCount?)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let page		= widget.pageState.page;
				let searchIn	= element.find('[name=searchIn]:checked').val();
				let helper		= (options.mode == 'text' ? widget._searchText : widget._searchPrompt).bind(widget);

				widget.matches		= [ ];
				widget.currentMatch	= null;

				switch(searchIn)
				{
					case 'current':
						helper(page.find('.pane.active'), startElement, startCount);
						break;

					case 'open':
						helper(page.find('.pane.open'), startElement, startCount);
						break;

					default:
						helper(page.find('.pane'), startElement, startCount);
						break;
				}
			},
			//#endregion
			//#region _searchText
			_searchText:								function(panes, startElement, startCount)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let wholeWord	= element.find('[name=wholeWord]').val();
				let matchCase	= element.find('[name=matchCase]').val();
				let search		= element.find('[name=search]').val();
				let target		= _searchEverywhere;
				let re;

				if(search.startsWith('[') && search.endsWith(']'))
				{
					search		= search.substr(1, search.length - 2);
					re			= new RegExp('^(' + search.toRegExp() + ')$', matchCase ? String.empty : 'i');
					target		= _searchDefinitions;
				}
				else
				{
					let look	= search.toRegExp();
					re			= new RegExp(wholeWord ? `(?:^|${_wordBoundry})(${look})(?=${_wordBoundry}|$)` : look, matchCase ? String.empty : 'i');
				}

				let count		= 1;

				if(_.isNil(startCount))
					startCount	= 0;

				panes.find(target).each
				(
					function()
					{
						let	p	= $(this).closest('.promptList');
						if(startElement)
						{
							if(p.is(startElement))
								startElement = null;
							else
								return;
						}

						let text	= $(this).text();
						let start	= 0;

						for(;;)
						{
							let pos			= text.substr(start).search(re);

							if(pos < 0)
								break;
							else
							{
								if(wholeWord && _wordRE.test(text.substr(start + pos, 1)))
									pos++;

								if(count >= startCount)
								{
									widget.matches.push( { path: $(this).getPath(), position: pos + start, count: count, readonly: $(this).closest('.moduleComponent').hasClass('locked') } );
									startCount	= 0;
								}
								count++;
								start += pos + search.length;
							}
						}
					}
				);
			},
			//#endregion
			//#region _searchPrompt
			_searchPrompt:					function(panes, startElement, startCount)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let lastPrompt	= $();
				let count		= 1;
				let selector	= [];

				if(element.find('[name=unmarkedPrompt]').val())	selector.push('.promptList.unmarked:not(.unused, .unmarkable)');
				if(element.find('[name=unboundPrompt]').val())	selector.push('.promptList:not(.unused, .unmarkable) .markedPromptBindable.unbound');
				if(element.find('[name=partialPrompt]').val())	selector.push('.promptList:not(.unused, .unmarkable) .markedPromptBindable.partially');

				if(selector.length)
				{
					let target	= selector.join(',');

					if(_.isNil(startCount))
						startCount	= 0;

					panes.find(target).each
					(
						function()
						{
							if(startElement)
							{
								if($(this).is(startElement))
									startElement = null;
								else
									return;
							}

							let prompt	= $(this).closest('.promptList');
							if(prompt.text() !== String.empty)
							{	if(!prompt.is(lastPrompt))
								{
									widget.matches.push( { path: prompt.getPath(), position: 0, count: prompt.text().length } );
									lastPrompt = prompt;
								}
							}
						}
					);
				}
			},
			//#endregion
			//#region _findNext
			_findNext:									function(suppressHighlight)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				$('.searchHighlight').remove();

				if(!widget.currentMatch)
				{
					widget._search();
					if(widget.matches.length === 0)
					{
						Bubble.show
						(
							{
								my:			'left bottom',
								at:			'left top',
								of:			element,
								contents:	$('<p>').text('The search found no results.')
							}
						);
						return;
					}
				}

				while(widget.currentMatch = widget.matches.shift())
				{
					if($(widget.currentMatch.path).length)
						break;
				}

				if(!widget.currentMatch)
				{
					if(!suppressHighlight)
					{
						Bubble.show
						(
							{
								my:			'left bottom',
								at:			'left top',
								of:			element,
								contents:	$('<p>').text('End of search results.')
							}
						);
					}
					return;
				}

				let	match		= widget.currentMatch;
				let search		= element.find('[name=search]').val();
				let node		= $(match.path);
				let page		= widget.pageState.page;
				let pane		= node.closest('.pane');

				if(search.startsWith('[') && search.endsWith(']'))
					search	= search.substr(1, search.length - 2);

				page.page('showPane', pane);

				if(!suppressHighlight)
				{
					pane.pane('showElement', node);
					node.scrollintoview();

					highlight(node, match.position, search.length);
				}
			},
			//#endregion
			//#region _findNextPrompt
			_findNextPrompt:									function(suppressHighlight)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				$('.searchHighlight').remove();

				if(!widget.currentMatch)
				{
					widget._search();
					if(widget.matches.length === 0)
					{
						Bubble.show
						(
							{
								my:			'left bottom',
								at:			'left top',
								of:			element,
								contents:	$('<p>').text('The search found no results.')
							}
						);
						return;
					}
				}

				while(widget.currentMatch = widget.matches.shift())
				{
					if($(widget.currentMatch.path).length)
						break;
				}

				if(!widget.currentMatch)
				{
					if(!suppressHighlight)
					{
						Bubble.show
						(
							{
								my:			'left bottom',
								at:			'left top',
								of:			element,
								contents:	$('<p>').text('End of search results.')
							}
						);
					}
					return;
				}

				let	match		= widget.currentMatch;
				let pos			= match.position;
				let node		= $(match.path);
				let textNode	= node.get(0).firstChild;
				let page		= widget.pageState.page;
				let pane		= node.closest('.pane') as JQuery;

				page.page('showPane', pane);
				pane.pane('showElement', node);
				node.scrollintoview();

				if(!suppressHighlight)
				{
					highlight(node, 0, node.text().length);
				}
			},
			//#endregion
			//#region _replace
			_replace:									function(suppressHighlight)
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				if(widget.currentMatch && !widget.currentMatch.readonly)
				{
					let search				= element.find('[name=search]').val();
					let replace				= element.find('[name=replaceWith]').val();
					let match				= widget.currentMatch;
					let pos					= match.position;
					let node				= $(match.path);
					let prompt				= node.closest('.promptList');
					let replaceAsDefinition	= false;

					if(search.startsWith('[') && search.endsWith(']'))
						search	= search.substr(1, search.length - 2);

					if(replace.startsWith('[') && replace.endsWith(']'))
					{
						replace	= replace.substr(1, replace.length - 2);
						replaceAsDefinition	= true;
					}

					if(prompt.length)
					{
						if(prompt.hasClass('marked'))
						{
							// Unmark the current prompt
							prompt.promptList('setValue', prompt.promptList('getValue').unmark());

							widget._search(prompt, match.count);
							widget.currentMatch	= widget.matches.shift();
							widget._replace(suppressHighlight);
							return;
						}

						prompt.promptList
						(	'do',
							function()
							{
								if(replaceAsDefinition)
								{
									let type		= node.attr('type');
									let poptions	= prompt.promptList('option');
									let	text		= node.text();
									let before		= text.substr(0, pos);
									let after		= text.substr(pos + search.length);

									if(type === 'dynamicPrompt')
										node.text( before + replace + after );
									else
									{
										if(before !== String.empty)
										{
											node.before
											(	new Prompts.Separator().widget(),
												new Prompts.StaticPrompt({ Text: before }).widget(poptions)
											);
										}

										if(after !== String.empty)
										{
											node.after
											(	new Prompts.Separator().widget(),
												new Prompts.StaticPrompt({ Text: after }).widget(poptions)
											);

											for(let i = 0; i < widget.matches.length; ++i)
											{
												//Adjust the future matches within this same prompt

												let	m	= widget.matches[i];
												if(m.count > 1)
												{
													let rx	= m.path.match(/nth-child\(([0-9]+)\)$/);
													if(rx)
													{
														if(match.path === m.path)
															m.position	-= (before.length + search.length);
														m.path	= m.path.substr(0, rx.index) + 'nth-child(' + (+rx[1] + (before === String.empty ? 0 : 2) + 2) + ')';
													}
												}
												else
													break;
											}
										}

										let	dp			= new Prompts.DynamicPrompt();
										dp.Definition	= replace;
										node.replaceWith( dp.widget(poptions) );
									}
								}
								else
									node.text( node.text().substr(0, pos) + replace + node.text().substr(pos + search.length) );
							}
						)

						node.trigger('validate');
						prompt.trigger('update');
					}
					else
					{
						node.undoable('do', () => node.text( node.text().substr(0, pos) + replace + node.text().substr(pos + search.length) ));

						node.trigger('validate');
						node.trigger('update');
					}

					//Adjust future matches within the same node
					for(let i = 0; i < widget.matches.length; ++i)
					{
						if(widget.matches[i].path === match.path)
							widget.matches[i].position -= (search.length - replace.length);
						else
							break;
					}
				}

				widget._findNext(suppressHighlight);
			},
			//#endregion
			//#region _replaceAll
			_replaceAll:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let count		= widget.currentMatch ? 0 : -1;

				do
				{
					widget._replace(true);
					count++;
				}
				while(widget.currentMatch);

				if(count)
				{
					Bubble.show
					(
						{
							my:			'left bottom',
							at:			'left top',
							of:			element,
							contents:	$('<p>').text('Replaced ' + count + ' ' + 'occurance'.quantity(count) + '.')
						}
					);
				}
				else
				{
					Bubble.show
					(
						{
							my:			'left bottom',
							at:			'left top',
							of:			element,
							contents:	$('<p>').text('Search found no results, no replacements made.')
						}
					);
				}
			},
			//#endregion
			//#region override close
			close:											function()
			{
				let widget	= <Widget>this;

				widget._super();
				$('.searchHighlight').remove();
			},
			//#endregion
			//#region override restore
			restore:										function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				widget._setOption('disabled', widget.pageState && widget.pageState.isLoading);
				element.toggleClass('readonly', !(widget.pageState && widget.pageState.isEditable));

				element.find('[name=find]').focus();
			},
			//#endregion
			//#region pageCreated
			pageCreated:									function(pageState)
			{
				let widget	= <Widget>this;

				widget._super(pageState);

				if(pageState.widgetName === 'applicationPage')
				{
					let element	= widget.element;

					pageState
					//#region on PAGE:activated
					.on
					(	'PAGE:activated',
						function()
						{
							widget._setOption('search',			String.empty);
							widget._setOption('replaceWith',	String.empty);
							widget._setOption('searchIn',		'current');
							widget._setOption('matchCase',		false);
							widget._setOption('wholeWord',		false);

							element.toggleClass('readonly', !pageState.isEditable);
							widget._setOption('title', pageState.isEditable ? 'Search and Replace' : 'Search');
							widget.pageState	= pageState;
							widget._adjustFeatures(pageState);
						}
					)
					//#endregion
					//#region on PAGE:deactivated
					.on
					(	'PAGE:deactivated',
						function()
						{
							widget.pageState	= null;
							widget._setOption('title', 'Search');
							widget.close();
						}
					)
					//#endregion
					//#region on PAGE:editable
					.on
					(	'PAGE:editable',
						function()
						{
							if(widget.pageState === pageState)
							{
								element.removeClass('readonly');
								widget._setOption('title', pageState.isEditable ? 'Search and Replace' : 'Search');
							}
						}
					)
					//#endregion
					//#region on PAGE:readonly
					.on
					(	'PAGE:readonly',
						function()
						{
							if(widget.pageState === pageState)
							{
								element.addClass('readonly');
								widget._setOption('title', pageState.isEditable ? 'Search and Replace' : 'Search');
							}
						}
					)
					//#endregion
					//#region on PAGE:loading
					.on
					(	'PAGE:loading',
						function()
						{
							widget._setOption('disabled', true);
						}
					)
					//#endregion
					//#region on PAGE:loaded
					.on
					(	'PAGE:loaded',
						function()
						{
							widget._setOption('disabled', false);
						}
					)
					//#endregion
					//#region on PAGE:closed
					.on
					(	'PAGE:closed',
						function()
						{
							pageState.destroy();
						}
					)
					//#endregion
					.on
					(
						'MODULE:activated',
						function(pane)
						{
							widget._adjustFeatures(pageState);
						}
					);
				}
			},
			//#endregion
			//#region reset
			reset:											function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget.currentMatch	= null;
				widget.matches		= [];

				element.find('[name=findPrompt]').button
				(	'option',
					'disabled',
					!(element.find('[name=unmarkedPrompt]').val() || element.find('[name=unboundPrompt]').val() || element.find('[name=partialPrompt]').val())
				);

				element.find('[name=searchIn]').each
				(	function()
					{
						$(this)
						.prop('checked', $(this).val() === options.searchIn)
						.toggleClass('ui-state-active',  $(this).val() === options.searchIn)
						;
					}
				);
			},
			//#endregion
			//#region _adjustFeatures
			_adjustFeatures:	function(pageState: PageStateProxy)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let emailActive = false;
				let emailFlowActive = false;
				let emailModuleActive = false;
				if (pageState.application instanceof Applications.EmailApplication)
				{
					emailActive = true;
					emailFlowActive = pageState.page.find('.modulePane.active[type=flowModule]').length > 0;
					emailModuleActive = pageState.page.find('.modulePane.active[type=emailModule]').length > 0;
				}
				element.find('.searchForm').toggle(!emailModuleActive);
				element.find('.emailNotSupported').toggle(emailModuleActive);

				element.find('.searchType').toggle(!emailActive);	// impacts the tabs
				if (emailActive)
					element.find('.searchType [type=text]').trigger('click');
//				element.find('.search-for-text button').toggle(!emailActive);	// search's Definitions button
//				element.find('.replace-with-text button').toggle(!emailActive);	// replace's Definitions button

				element.find('.search-in').toggle(!emailFlowActive);
				if (emailFlowActive)	// limit search to current module
					element.find('[name=searchIn]').each
					(	function()
						{
							$(this)
							.prop('checked', $(this).val() === 'current')
							.toggleClass('ui-state-active',  $(this).val() === 'current')
							;
						}
					);

			},
			//#endregion
		}
	);

	$(document.body)
	.on
	(	'mousedown keydown',
		function()
		{
			$('.searchHighlight').remove();
			$('.searchDisplay').searchDisplay('reset');
		}
	);
}

interface JQueryElizaNamespace
{
	searchDisplay(options?: Widget.SearchDisplay.Options, element?: JQuery): Widget.SearchDisplay.Widget;
}

interface JQuery
{
	searchDisplay(...args: any[]): any;
}


