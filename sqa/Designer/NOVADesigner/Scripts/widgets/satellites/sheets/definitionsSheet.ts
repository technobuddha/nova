namespace Widget.DefinitionsSheet
{
	export interface Filter
	{
		alternation?:						boolean;
		constant?:							boolean;
		definitionList?:					boolean;
		parameter?:							boolean;
		promptBuilder?:						boolean;
		schedule?:							boolean;
		synthesized?:						boolean;
		variable?:							boolean;
		user?:								boolean;
		system?:							boolean;
		question?:							boolean;
		internal?:							boolean;

		filteringActive?:					boolean;
	}

	export interface Options	extends Widget.Sheet.Options
	{
	}

	export interface Widget		extends Widget.Sheet.Widget
	{
		options:																		Options;

		filter:																			Filter;
		sortBy:																			'category' | 'name';
		sortOrder:																		'asc' | 'desc';

		_definitionItem(key: string, pageState: PageStateProxy):						JQuery;
		_invalidateDefinitions(panel: JQuery, pageState: PageStateProxy):				void;
		_filterDefinitions(pageState: PageStateProxy, panel: JQuery):					void;
		_definitionName(definition: Definitions.Definition):							string;
		_definitionCategory(definition: Definitions.Definition):						string;
		_buttonBar(pageState: PageStateProxy, panel: JQuery, isEditable: boolean):		JQuery;
		_menu(pageState: PageStateProxy, definitions: Definitions.Definition):			JQuery;
		_display(pageState: PageStateProxy, panel: JQuery):								JQuery;
	}

	$.widget
	(	'eliza.definitionsSheet',
		$.eliza.sheet,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Definitions',
				icon:				'eliza-icon-definitions',
				supportsPageTheme:	true
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget.filter	=
				{
					alternation:						true,
					constant:							true,
					definitionList:						true,
					parameter:							true,
					schedule:							true,
					synthesized:						true,
					variable:							true,
					user:								true,
					system:								true,
					question:							true,
					internal:							true,
					filteringActive:					false,
				};
				widget.sortBy		= 'name';
				widget.sortOrder	= 'asc';

				element
				.addClass('definitionsSheet')
				.append( $('<div class="ui-widget-content contents">') );

				InternalClipboard.watch
				(	function(type)
					{
						element.find('[name=definitionsPaste]').each
						(	function()
							{
								$(this).button('option', 'disabled', type !== 'definitions');
							}
						);
					}
				);
			},
			//#endregion
			//#region override(satellite) pageCreated
			pageCreated:			function(pageState)
			{
				let widget	= <Widget>this;

				widget._super(pageState);

				if(pageState.widgetName === 'applicationPage')
				{
					let element			= widget.element;
					let page			= pageState.page;
					let contents		= element.find('.contents');
					let panel			= $('<div class="panel ui-widget-content">').attr('for', pageState.id).hide();
					let filter			=
					{
						alternation:						true,
						constant:							true,
						definitionList:						true,
						parameter:							true,
						promptBuilder:						true,
						schedule:							true,
						synthesized:						true,
						variable:							true,
						user:								true,
						system:								true,
						question:							true,
						internal:							true,
						filteringActive:					false,
					} as Filter;
					let sortBy			= 'name'		as 'name' | 'category';
					let sortOrder		= 'asc'			as 'asc'  | 'desc';

					contents.append(panel);

					pageState
					//#region on PAGE:activated
					.on
					(	'PAGE:activated',
						function()
						{
							widget.filter		= filter;
							widget.sortBy		= sortBy;
							widget.sortOrder	= sortOrder;

							contents.children().each( function() { $(this).toggle( $(this).attr('for') === pageState.id ); } );
							element.find('[name=definitionsNew]').toggle(pageState.isEditable);
							element.find('[name=definitionsPaste]').toggle(pageState.isEditable);
							element.find('[name=filter]').toggleClass('ui-state-active', widget.filter.filteringActive);
							widget._filterDefinitions(pageState, panel);
						}
					)
					//#endregion
					//#region on PAGE:deactivated
					.on
					(	'PAGE:deactivated',
						function()
						{
							filter		= widget.filter;
							sortBy		= widget.sortBy;
							sortOrder	= widget.sortOrder;

							contents.children().hide();
						}
					)
					//#endregion
					//#region on PAGE:setApplication PAGE:editable PAGE:readonly PAGE:saved PAGE:refresh
					.on
					(	'PAGE:setApplication PAGE:editable PAGE:readonly PAGE:saved PAGE:refresh',
						function()
						{
							let	application	= pageState.application;

							if(application)
							{
								let isEditable	= pageState.isEditable;

								element.find('[name=definitionsNew]').toggle(isEditable);
								element.find('[name=definitionsPaste]').toggle(isEditable);

								panel.empty()
								.append
								(	widget._buttonBar(pageState, panel, isEditable),
									$('<div class="header ui-state-default">'),
									$('<div class="definitionList">')
								)
								;

								widget._display(pageState, panel);
								widget._invalidateDefinitions(panel, pageState);
							}
							else
								panel.empty();
						}
					)
					//#endregion
					//#region on DEFINITION:updated
					.on
					(	'DEFINITION:updated',
						function(key)
						{
							let	row		= panel.find('.definitionItem[key="' + key + '"]');

							if(row.length)
								row.replaceWith( widget._definitionItem(key, pageState));
							else
							{
								let name	= widget._definitionName(pageState.application.Definitions[key]).toLowerCase();
								let	names	= [];
								panel.find('.definitionItem').each( function() { names.push( $(this).attr('name').toLowerCase() ); } );
								let index	= _.sortedIndex(names, name);
								if(index < names.length)
									panel.find('.definitionItem').eq(index).before( widget._definitionItem(key, pageState));
								else
									panel.find('.definitionList').append( widget._definitionItem(key, pageState) );
							}

							widget._invalidateDefinitions(panel, pageState);
							element.find('.ui-state-highlight').removeClass('ui-state-highlight');
							panel.find('.definitionItem[key="' + key + '"]').addClass('ui-state-highlight').scrollIntoView();
						}
					)
					//#endregion
					//#region on DEFINITION:removed
					.on
					(	'DEFINITION:removed',
						function(key)
						{
							panel.find('.definitionItem[key="' + key + '"]').remove();
						}
					)
					//#endregion
					//#region on PAGE:closed
					.on
					(	'PAGE:closed',
						function()
						{
							panel.remove();
							pageState.destroy();
						}
					);
					//#endregion
				}
			},
			//#endregion
			//#region _buttonBar
			_buttonBar:									function(pageState, panel, isEditable)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= pageState.application;
				let page		= pageState.page;

		return	$('<div class="ui-widget-content button-bar">')
				//#region filter
				.append
				(	$('<button name="filter" >')
					.button
					(	{
							icons:		{ primary: 'eliza-icon-filter' },
							label:		'Filter',
						}
					)
					.toggleClass('ui-state-active', widget.filter.filteringActive)
					.on
					(	'click',
						function()
						{
							let	button	= $(this);

							Dialogs.filterDefinitions(widget.filter)
							.done
							(	function(filter)
								{
									button.toggleClass('ui-state-active', filter.filteringActive);
									widget.filter	= filter;

									widget._filterDefinitions(pageState, panel);
								}
							);
						}
					)
				)
				//#endregion
				//#region new
				.append
				(	$('<button name="definitionsNew" >')
					.button
					(	{
							icons:		{ primary: 'ui-icon-plusthick' },
							label:		'New',
						}
					)
					.toggle(isEditable)
					.on
					(	'click',
						function()
						{
							Dialogs.editDefinition(new Definitions.Variable(), pageState.proxy())
							.done
							(	function(definition)
								{
									page.applicationPage('updateDefinition', definition);
								}
							);
						}
					)
				)
				//#endregion
				//#region paste
				.append
				(	$('<button name="definitionsPaste">')
					.button
					(	{
							icons:		{ primary: 'ui-icon-clipboard' },
							label:		'Paste',
							disabled:	InternalClipboard.type !== 'definitions',
						}
					)
					.toggle(pageState.isEditable)
					.on
					(	'click',
						function()
						{
							if(InternalClipboard.type === 'definitions')
							{
								let clip		= InternalClipboard.paste();

								if(clip.items.length)
								{
									let definitions:	Array<Definitions.Definition>	= _.map(clip.items, (d) => Definitions.deserialize(d));
									let copy:			Array<Definitions.Definition>	= [];
									let duplicate:		Array<Definitions.Definition>	= [];
									let override:		Array<Definitions.Definition>	= [];


									//#region group into three buckets, definitions to copy, definition that are duplicates, definitions that would override existing ones.
									_.each
									(	definitions,
										function(definition)
										{
											let key	= definition.Name.toLowerCase();

											if(key in application.Definitions)
											{
												if(_.isEqual(definition, application.Definitions[key]))
													duplicate.push(definition);
												else
													override.push(definition);
											}
											else
												copy.push(definition);
										}
									);
									//#endregion
									//#region build the confirmation dialog
									let ul	= $('<ul>');

									if(copy.length)
									{
										ul.append
										(	$('<li>')
											.text
											(	copy.length
											+	' '
											+	'definition'.quantity(copy.length)
											+	' will be added to this application'
											)
										);
									}

									if(duplicate.length)
									{	ul.append
										(	$('<li>')
											.text
											(	duplicate.length
											+	' '
											+	'definition'.quantity(duplicate.length)
											+	' '
											+	'is'.quantity(duplicate.length)
											+	' already in this application')
										);
									}

									if(override.length)
									{
										let	table;

										ul.append
										(	$('<li>')
											.text
											(	override.length
											+	' '
											+	'definition'.quantity(override.length)
											+	' would override existing '
											+	'definition'.quantity(override.length)
											+	':'
											)
										)
										.append
										(	$('<table>')
											.append
											(	$('<tr>')
												.append
												(	$('<th class="ui-widget-header">')
													.append
													(	$('<input type="checkbox" name="master">')
														.on
														(	'change',
															function()
															{
																table.find('input').prop('checked', $(this).prop('checked'));
															}
														)
													)
												)
												.append($('<th class="ui-widget-header">').text('Name'))
												.append($('<th class="ui-widget-header">').text('Existing'))
												.append($('<th class="ui-widget-header">').text('Clipboard'))
											)
											.append
											(	_.map
												(	override,
													function(definition, i)
													{
												return	$('<tr>')
														.append
														(	$('<td>')
															.append($('<input type="checkbox" name="override">').val(i))
														)
														.append
														(	$('<td>')
															.text(definition.Name)
														)
														.append
														(	$('<td>')
															.text(application.Definitions[definition.Name.toLowerCase()].summary())
														)
														.append
														(	$('<td>')
															.text(definition.summary())
														);
													}
												)
											)
										);
									}

									if (duplicate.length && !override.length)
										Dialogs.message('Nothing to paste', ul);
									else
										Dialogs.confirm
										(
											{
												className:	'definitionsSheet-dialog-paste',
												width:		640,
												title:		'Paste Definitions',
												message:	ul,
											}
										)
										.done
										(	function()
											{
												if(override.length)
												{
													$(this).find('[name=override]').each
													(	function()
														{
															if($(this).prop('checked'))
																copy.push(override[$(this).val()]);
														}
													);
												}

												_.each
												(	copy,
													function(definition)
													{
														definition.ID = Guid.newGuid();
														page.applicationPage('updateDefinition', definition);
													}
												);
											}
										);
										//#endregion
								}
								else
								{
									Dialogs.message('Clipboard', 'The Internal Clipboard contains the wrong kind of object');
								}
							}
						}
					)
				)
				//#endregion
				//#region copy all
				.append
				(	$('<button>')
					.button( { icons: { primary: 'ui-icon-copy' }, label: 'Copy All' } )
					.on
					(	'click',
						function()
						{
							let clip		= new InternalClipboard.Clipboard();

							_.each
							(	application.Definitions,
								function(definition)
								{
									if(definition.canCopy())
										clip.items.push(definition);
								}
							);

							InternalClipboard.copy('definitions', clip);
						}
					)
				)
				//#endregion
			},
			//#endregion
			//#region _definitionItem
			_definitionItem:							function(key, pageState)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= pageState.application;
				let isEditable	= pageState.isEditable;
				let page		= pageState.page;
				let definition	= application.Definitions[key];
				let name		= ((definition instanceof Definitions.RetrievableDefinition) && definition.RetrieveFrom === 'Question' && definition.Name.startsWith(Definitions.questionPrefix))
								? definition.Name.substr(Definitions.questionPrefix.length)
								: definition.Name;
				let category	= widget._definitionCategory(definition);

		return $('<div class="definitionItem">')
				.attr('key',		key)
				.attr('name',		name)
				.attr('type',		definition.$type.toSmallCase())
				.attr('category',	category)
				.toggleClass
				(	'filtered',
					!widget.filter[definition.$type.toSmallCase()]
					&&
					(	(	!(definition instanceof Definitions.RetrievableDefinition)
						||	(definition.RetrieveFrom === 'User'		&& !widget.filter.user)
						||	(definition.RetrieveFrom === 'System'	&& !widget.filter.system)
						||	(definition.RetrieveFrom === 'Question'	&& !widget.filter.question)
						||	(definition.RetrieveFrom === 'Internal'	&& !widget.filter.internal)
						)
					)
				)
				.append( widget._menu(pageState, definition) )
				//#region category
				.append
				(	$('<span>')
					.append
					( $('<span class="ui-icon">').addClass(`eliza-icon-${category}`) )
				)
				//#endregion
				//#region on click
				.append( $('<span class="definition-color">').attr('definitionType', definition.$type.toSmallCase()).text(name) )
				.on
				(	'click',
					function()
					{
						if(isEditable && definition.canEdit())
						{
							let oldDefinition		= Definitions.deserialize(application.Definitions[key].serialize());

							Dialogs.editDefinition(oldDefinition, pageState)
							//#region done
							.done
							(	function(newDefinition: Definitions.Definition, autoRename: boolean)
								{
									if(!_.isEqual(oldDefinition, newDefinition))
									{
										if(oldDefinition.Name === newDefinition.Name)	// if there was a case change to the name, it still requires a full update/renaming
											page.applicationPage('updateDefinition', newDefinition);
										else
										{
											page.applicationPage('removeDefinition', oldDefinition);
											page.applicationPage('updateDefinition', newDefinition);

											if (autoRename)
											{
												page.applicationPage('renameDefinition', oldDefinition.Name, newDefinition.Name);
											}
											else if (!(application instanceof Applications.EmailApplication))
											{
												page.applicationPage('invalidateDefinition', oldDefinition, newDefinition.Name);

												//#region show bubble to change all references
												let bubbleContents	= $('<p>')
												.append
												(	$('<div>')
													.text(`Do you want to change all references of "${oldDefinition.Name}" to "${newDefinition.Name}" in this application?`)
												)
												.append
												(	$('<div>').css({ 'text-align': 'right', 'margin-top': '8px'})
													.append
													(	$('<button class="ui-state-default">')
														.text('Yes')
														.css({ margin: '4px', width: '36px' })
														.on
														(	'click',
															function()
															{
																$(this).closest('.bubble').remove();

																page.applicationPage
																(	'search',
																	{
																		mode:			'text',
																		search:			`[${oldDefinition.Name}]`,
																		replaceWith:	`[${newDefinition.Name}]`,
																		searchIn:		'all',
																		matchCase:		true,
																		wholeWord:		true
																	}
																);
															}
														)
													)
													.append
													(	$('<button class="ui-state-default">')
														.text('No')
														.css({ margin: '4px', width: '36px' })
														.on
														(	'click',
															function()
															{
																$(this).closest('.bubble').remove();
															}
														)
													)
												);

												Bubble.show
												(
													{
														className:	'question',
														my:			'left bottom',
														at:			'left top',
														of:			element,
														contents:	bubbleContents,
														duration:	8000,
														noClose:	true
													}
												);
												//#endregion
											}

										}
									}
								}
							);
							//#endregion
						}
						else
							Dialogs.viewDefinition(application.Definitions[key], application);
					}
				)
				//#endregion
				//#region on mouseover
				.on
				(	'mouseover',
					function()
					{
						$(this).addClass('ui-state-hover');
					}
				)
				//#endregion
				//#region on mouseout
				.on
				(	'mouseout',
					function()
					{
						$(this).removeClass('ui-state-hover');
					}
				);
				//#endregion
			},
			//#endregion
			//#region _invalidateDefinitions
			_invalidateDefinitions:	function(panel, pageState)
			{
				let application	= pageState.application;

				_.each
				(	application.Definitions,
					function(definition, key)
					{
						let	errorMessage	= definition.validate(application);
						let node			= panel.find('.definitionItem[key="' + key + '"]');

						if(errorMessage)
							Errors.set(node.addClass('ui-state-error'), errorMessage);
						else
							Errors.clear(node.removeClass('ui-state-error'));
					}
				);
			},
			//#endregion
			//#region _filterDefinitions
			_filterDefinitions:								function(pageState, panel)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				_.each
				(	pageState.application.Definitions,
					function(definition, key)
					{
						panel.find(`.definitionItem[key="${key}"]`)
						.attr('type',	definition.$type.toSmallCase())
						.toggleClass
						(	'filtered',
							!(	widget.filter[definition.$type.toSmallCase()]
								&&
								(	(	!(definition instanceof Definitions.RetrievableDefinition)
									||	(definition.RetrieveFrom === 'User'		&& widget.filter.user)
									||	(definition.RetrieveFrom === 'System'	&& widget.filter.system)
									||	(definition.RetrieveFrom === 'Question'	&& widget.filter.question)
									||	(definition.RetrieveFrom === 'Internal'	&& widget.filter.internal)
									)
								)
							)
						);
					}
				);
			},
			//#endregion
			//#region _definitionName
			_definitionName:								function(definition)
			{
				return	((definition instanceof Definitions.RetrievableDefinition) && definition.RetrieveFrom === 'Question' && definition.Name.startsWith(Definitions.questionPrefix))
						? definition.Name.substr(Definitions.questionPrefix.length)
						: definition.Name;
			},
			//#endregion
			//#region _definitionCategory
			_definitionCategory:						function(definition)
			{
				return	(definition instanceof Definitions.Alternation)																? 'alternation'
					:	(definition instanceof Definitions.Constant)																? 'constant'
					:	(definition instanceof Definitions.Synthesized)																? 'synthesized'
					:	(definition instanceof Definitions.RetrievableDefinition && definition.RetrieveFrom === 'Internal')			? 'internal'
					:	(definition instanceof Definitions.RetrievableDefinition && definition.RetrieveFrom === 'System')			? 'system'
					:	(definition instanceof Definitions.RetrievableDefinition && definition.RetrieveFrom === 'User')				? 'user'
					:	(definition instanceof Definitions.RetrievableDefinition && definition.RetrieveFrom === 'Question')			? 'question'
					:	(definition instanceof Definitions.PromptBuilder)															? 'builder'
					:	(definition instanceof Definitions.Schedule)																? 'schedule'
					:	(definition instanceof Definitions.DefinitionList)															? 'list'
					:																												  'definitions'
					;
			},
			//#endregion
			//#region _menu
			_menu:										function(pageState, definition)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= pageState.application;
				let isEditable	= pageState.isEditable;
				let page		= pageState.page;
				let key			= definition.Name.toLowerCase();

		return	$('<span>')
				.append
				(	$('<span class="ui-icon eliza-icon-menu">')
					.addClass((isEditable && definition.canDelete()) || definition.canCopy() ? null : 'ui-state-disabled')
					.on
					(	'click',
						function(event)
						{
							event.stopPropagation();

							if(!$(this).hasClass('ui-state-disabled'))
							{
								let menu = $('<ul>')
								.popupMenu( { my: 'left top', at: 'left top', anchor: $(event.target), theme: widget.theme } );

								if(isEditable)
								{
									//#region Rename
									menu.popupMenu
									(	'addMenu',
										{
											icon:		'eliza-icon-rename',
											text:		'Rename',
											separator:	false,
											enabled:	application.Definitions[key].canEdit(),
											//#region onClick
											onClick:	function()
											{
												let def	= application.Definitions[key];

												Dialogs.renameDefinition(def, application, pageState);
											}
											//#endregion
										}
									);
									//#endregion
									//#region Delete
									menu.popupMenu
									(	'addMenu',
										{
											icon:		'ui-icon-trash',
											text:		'Delete',
											separator:	false,
											enabled:	application.Definitions[key].canDelete(),
											//#region onClick
											onClick:	function()
											{
												Dialogs.confirm
												(
													{
														title:		'Delete Definition',
														message:	`Are you sure you wish to delete the definition "${application.Definitions[key].Name}"?`,
													}
												)
												.done
												(	function()
													{
														page.applicationPage('invalidateDefinition', definition, null);
														page.applicationPage('removeDefinition', key);
													}
												);
											}
											//#endregion
										}
									);
									//#endregion
								}

								//#region Copy
								menu.popupMenu
								(	'addMenu',
									{	icon:		'ui-icon-copy',
										text:		'Copy',
										separator:	isEditable,
										enabled:	application.Definitions[key].canEdit(),
										//#region onClick
										onClick:	function()
										{
											InternalClipboard.copy('definitions', new InternalClipboard.Clipboard([ application.Definitions[key] ]));
										}
										//#endregion
									}
								);
								//#endregion

								menu.focus();
							}
						}
					)
				)
			},
			//#endregion
			//#region _display
			_display:									function(pageState, panel)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				panel.find('.header').empty()
				.append
				(	$('<span>'),
					$('<span>').text(widget.sortBy === 'category' ? (widget.sortOrder === 'asc' ? '⇓' : '⇑') : null)
					.on
					(	'click',
						function()
						{
							if(widget.sortBy === 'category')
								widget.sortOrder	= widget.sortOrder === 'asc' ? 'desc' : 'asc';
							else
							{
								widget.sortBy		= 'category';
								widget.sortOrder	= 'asc';
							}
							widget._display(pageState, panel);
							widget._invalidateDefinitions(panel, pageState);
						}
					),
					$('<span>').text('Name' + (widget.sortBy === 'name' ? (widget.sortOrder === 'asc' ?  ' ⇓' : ' ⇑') : String.empty))
					.on
					(	'click',
						function()
						{
							if(widget.sortBy === 'name')
								widget.sortOrder	= widget.sortOrder === 'asc' ? 'desc' : 'asc';
							else
							{
								widget.sortBy		= 'name';
								widget.sortOrder	= 'asc';
							}
							widget._display(pageState, panel);
							widget._invalidateDefinitions(panel, pageState);
						}
					),
					$('<span>')
				);

				let items	= _.map
				(	_.sortBy
					(	_.values(pageState.application.Definitions),
						(definition) => (widget.sortBy === 'category' ? widget._definitionCategory(definition) + '♦' : '') + widget._definitionName(definition).toLowerCase()
					),
					(definition) => widget._definitionItem(definition.Name.toLowerCase(), pageState)
				);

				if(widget.sortOrder === 'desc')
					_.reverse(items);

				panel.find('.definitionList').empty().append(items);
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	definitionsSheet: JQueryUI.Widget;
}

interface JQuery
{
	definitionsSheet(...args: any[]):		any;
}
