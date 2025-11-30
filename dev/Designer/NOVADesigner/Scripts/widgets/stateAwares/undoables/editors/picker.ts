namespace Widget.Picker
{
	export interface Options extends Widget.Editor.Options
	{
		scoreSentence?:					number;		// this scales up the score calculation when matching choices to the beginning of user text
		menuItemClass?:					string;		// style sheet class name to assign to items generated
		menuItemTag?:					string;		// html tag to generate menu items
		menuItemTextTag?:				string;		// html tag  for menu item text
		highlightClass?:				string;		// style sheet class name to assign to items generated that are highlighte
		hoverClass?:					string;		// style sheet class name to assign to items that are hovered over
		disabledClass?:					string;		// style cheet class name to assign to disabled items
		partialMatchClass?:				string;		// style sheet class name to assign to regions of the item that partially match
		exactMatchClass?:				string;		// style sheet class name to assign to regions of the item that exactly match
		bestMatchClass?:				string;		// style sheet class name to assign to the item that scores the best match.
		matchedClass?:					string;		// style sheet class name to assign to items that matched in some way
		unmatchedClass?:				string;		// style sheet class name to assign to items that did not match at all
		pickMenuClass?:					string;		// style sheet class name to assign to the pickMenu

		choices?:						StringDictionary<string> | Array<string> | (() => (StringDictionary<string> | Array<string>));
		nullChoice?:					string;
		choicesAreHtml?:				boolean;	// when true, choices text is considered html; when false, it is text that needs htmlencoding. Defaults to false.
		searchMode?:					boolean;	// when true, keyboard search and limit items shown; when false, all items are shown and typing is limited to arrows
		limitToChoices?:				boolean;
		validateChoices?:				boolean;
		showMatchesOnly?:				boolean;
		sortBy?:						'none' | 'score' | 'text';
		highlightMatch?:				'exact' | 'best' | 'first' | 'none';
		highlightWhenEmpty?:			boolean;
		onEnterHighlightMenu?:			boolean;
		my?:							string;
		at?:							string;
		collision?:						string;
		tabAfterClickToClose?:			boolean;
		resetValue?:					boolean;
	}

	export interface Widget extends Widget.Editor.Widget
	{
		options:																								Options;

		_onCancel(event?: JQueryEventObject, ui?: any):														void;
		_onCancel():																						void;
		_onMenuHover():																						void;
		_onMenuSelect():																					void;
		_createMenu():																						JQuery;
		_attachMenu():																						void;
		_getChoices():																						StringDictionary<string>;
		_displayMenu(text?: string):																			void;
		_populateMenuWithAll(menu: JQuery, choices: StringDictionary<string>, text: string):				void;
		_populateMenuWithSearch(menu: JQuery, choices: StringDictionary<string>, text: string):				void;
		_assignValue():																						void;
		_menuClick(text?: string):																			void;
		_highlightMenu():																					void;
		_getHighlightedMenu():																				JQuery;
		_getItemValue(menuItem: JQuery):																	string;
		_setItemValue(menuItem: JQuery, value: string):														JQuery;	// returns menuItem for chaining
		_renderMenuExtras():																				void;

		getMenu():																							JQuery;
		openMenu():																							JQuery;
		closeMenu():																						void;
	}

	$.widget
	(	'eliza.picker',
		$.eliza.editor,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				scoreSentence:				7,
				menuItemClass:				'ui-state-default',
				menuItemTag:				'<li>',
				menuItemTextTag:			'<span>',
				highlightClass:				'ui-state-highlight',
				hoverClass:					'ui-state-hover',
				disabledClass:				'ui-state-disabled',
				partialMatchClass:			'text-match',
				exactMatchClass:			'match',
				bestMatchClass:				'ui-state-highlight best',
				matchedClass:				'ui-priority-primary',
				unmatchedClass:				'ui-priority-secondary',
				pickMenuClass:				'pickMenu',

				choices:					null,
				choicesAreHtml:				false,
				searchMode:					true,
				limitToChoices:				false,
				validateChoices:			true,
				sortChoices:				false,
				showMatchesOnly:			false,
				sortBy:						'score',
				highlightMatch:				'best',
				onEnterHighlightMenu:		true,
				tabReplaceEmpty:			false,
				tabAfterClickToClose:		true,
				resetValue:					true,

				my:							'left top',
				at:							'left bottom',
				collision:					'flip',
			},
			_setOption:									function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(key === 'nullChoice')
				{
					if(widget._getText() === options.nullChoice)
						widget._setText(value);
				}

				widget._super(key, value);

				if(key === 'choices')
				{
					let choices	= widget._getChoices();
					let text	= widget._getText();

					if(options.limitToChoices)
					{
						if(options.resetValue && !_.values(choices).includes(text))
							widget._setText(_.first(_.values(choices)));
						widget.validate();
					}
				}
			},
			//#endregion
			//#region _create
			_create:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();

				element
				.uniqueId()
				.addClass('picker')
				.on('cancel',	(event, ui) => widget._onCancel(event, ui))
				;
			},
			//#endregion
			//#region _destroy
			_destroy:									function()
			{
				let widget	= <Widget>this;

				widget.closeMenu();
			},
			//#endregion
			//#region override(editor) _onFocus
			_onFocus:	function(event, ui)
			{
				let widget	= <Widget>this;
				let element = widget.element;

				widget._super(event, ui);

				if(widget.isEditable)
				{
					Errors.clear(element);
					widget._displayMenu();
				}
			},
			//#endregion
			//#region override(editor) _onBlur
			_onBlur:	function(event, ui)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				if(options.limitToChoices && !_.values(widget._getChoices()).includes(widget._getText()))
					widget._setText(_.first(_.values(widget._getChoices()))).trigger('update');

				widget.closeMenu();

				widget._super(event, ui);
			},
			//#endregion
			//#region override(editor) _onClick
			_onClick:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.stopImmediatePropagation();
				event.preventDefault();

				// if it has focus and the menu is not open, behave like onFocus.
				if(element.is(document.activeElement))
				{
					if(!element.hasClass('menu-open'))
						widget._onFocus(event, ui);
				}

				widget._super(event, ui);
			},
			//#endregion
			//#region override(editor) _onEdit
			_onEdit:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(event, ui);

				if(element.is(event.target))
				{
					if(widget.isEditable)
						widget._displayMenu();
				}
			},
			//#endregion
			//#region override(editor) _tabForward
			_tabForward:								function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				event.preventDefault();

				widget._assignValue();
				element.focusNext();
			},
			//#endregion
			//#region override(editor) _tabBackward
			_tabBackward:								function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.preventDefault();

				element.focusPrev();
			},
			//#endregion
			//#region override(editor) _escape
			_escape:									function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.preventDefault();
				let choices		= widget._getChoices();
				let resolved	= _.isNil(choices) ? widget.previousValue : choices[widget.previousValue];
				if(widget._getText() !== resolved)
				{
					widget.do
					{
						widget.closeMenu();
						widget._setText(resolved);
						element.trigger('edit');
						element.trigger('update');
					}
				}
			},
			//#endregion
			//#region override(editor) _enter
			_enter:										function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				event.preventDefault();

				widget.do
				(	function()
					{
						if(options.onEnterHighlightMenu)
							widget._highlightMenu();
						widget._assignValue();
						element.trigger('edit');
						element.focusNext();
					}
				);
			},
			//#endregion
			//#region override(editor) _arrowDown
			_arrowDown:									function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let menu	= widget.getMenu();
				let lis		= menu.children('ul').find(`li:not(.${options.disabledClass})`);
				let length	= lis.length;

				event.preventDefault();

				if(length)
				{
					let selectedLI	= lis.filter(`.${options.highlightClass}`).first();
					let index		= (selectedLI.length ? lis.index(selectedLI) : -1) + 1;

					lis.removeClass(options.highlightClass);
					if(index >= length && options.limitToChoices)
						index = 0;

					if(index < length)
						lis.eq(index).addClass(options.highlightClass).scrollintoview();

					widget._onMenuSelect();
				}
			},
			//#endregion
			//#region override(editor) _arrowUp
			_arrowUp:									function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let menu	= widget.getMenu()
				let lis		= menu.children('ul').find(`li:not(.${options.disabledClass})`);
				let length	= lis.length;

				event.preventDefault();

				if(length)
				{
					let selectedLI	= lis.filter('.ui-state-highlight').first();
					let index		= (selectedLI.length ? lis.index(selectedLI) : length) - 1;

					lis.removeClass(options.highlightClass);

					if(index < 0 && options.limitToChoices)
						index = length -1;

					if(index >= 0)
						lis.eq(index).addClass(options.highlightClass).scrollintoview();

					widget._onMenuSelect();
				}
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:				function(readonly)
			{
				let widget	= <Widget>this;

				widget._super(readonly);

				if(readonly)
					widget.closeMenu();
			},
			//#endregion
			//#region _onCancel
			_onCancel:									function(event, ui)
			{
				let widget	= <Widget>this;

				widget.closeMenu();
			},
			//#endregion
			//#region _onMenuHover
			_onMenuHover:								$.noop,
			//#endregion
			//#region _onMenuSelect
			_onMenuSelect:								$.noop,
			//#endregion
			//#region _createMenu
			/**
			 *	Creates the menu and attaches it by its id to the element['menu'] attribute.
			 */
			_createMenu:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let id		= $.uniqueId();
				let menu	= $('<div>')
				.addClass('popup')
				.addClass(options.pickMenuClass)
				.prop('id',		id)
				.attr('for',	element.prop('id'))
				;

				nukeMenus();
				$(document.body).append(menu);

				element.attr('menu', `#${id}`);
				return menu;
			},
			//#endregion
			//#region _attachMenu
			_attachMenu:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget.getMenu().position( { of: element, my: options.my, at: options.at, collision: options.collision });
				element.addClass('menu-open');
			},
			//#endregion
			//#region _getChoices
			_getChoices:								function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let choices	= options.choices;

				if(_.isNil(choices))
					return null;
				else
				{
					let values	= _.isFunction(choices) ? choices() : choices;
					let choose	= _.isArray(values) ? _.keyBy(values) : values;

					if(_.isNil(options.nullChoice))
						return choose;
					else
						return _.extend({ null: options.nullChoice }, choose);

				}
			},
			//#endregion
			//#region _assignValue
			/**
			 *	@param replaceEmpty - when true or null, replace the text value always
			 *	when false, replace the text value unless it is the empty string.
			 */
			_assignValue:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				let li		= widget._getHighlightedMenu();

				if(li.length)
				{
					let text =	widget._getText();

					if(text !== widget._getItemValue(li))
					{
						widget.do
						(	function()
							{
								widget._setText(widget._getItemValue(li));
								element.trigger('edit');
								widget.previousValue = widget._getItemValue(li);
								element.trigger('update');
							}
						);
					}
					else
					{
						widget._setText(text);
						if (widget.previousValue !== text)
						{
							widget.previousValue = widget._getItemValue(li);
							element.trigger('update');
						}
					}
				}
			},
			//#endregion
			//#region _menuClick
			_menuClick:									function(text?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._assignValue();
				element.trigger('edit');
				if (widget.options.tabAfterClickToClose)
					element.focusNext();
				else
					widget.closeMenu();
			},
			//#endregion
			//#region _highlightMenu
			_highlightMenu:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let menu	= widget.getMenu();
				let li		= menu.children('ul').children(`.${options.highlightClass}`).first();

				if(li.length === 0)
				{
					li = menu.find(`.${options.bestMatchClass}`).first();
					if(li.length === 0)
						li = menu.find('li').first();

					li.addClass(options.highlightClass);

					widget._onMenuSelect();
				}
			},
			//#endregion
			//#region _getHighlightedMenu
			_getHighlightedMenu:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return widget.getMenu().children('ul').children(`.${options.highlightClass}`).first();
			},
			//#endregion
			//#region _displayMenu
			_displayMenu:	function(text)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let choices		= widget._getChoices();
				text			= _.defaultTo(text, widget._getText());

				if (choices)
				{
					let list		= widget.openMenu().children('ul');

					if(options.searchMode)
						widget._populateMenuWithSearch(list, choices, text);
					else
						widget._populateMenuWithAll(list, choices, text);
					widget._renderMenuExtras();
					widget._attachMenu();
					widget._onMenuSelect();
				}
			},
			//#endregion
			//#region _renderMenuExtras
			_renderMenuExtras:	$.noop,
			//#endregion
			//#region _populateMenuWithAll
			_populateMenuWithAll: function(list, choices, text)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				_.each
				(	choices,
					function(choice)
					{
						let choiceText	= choice;
						let exact		= false;
						let matched		= false;
						let score		= 0;
						let menuItem	= $(options.menuItemTag).addClass(options.menuItemClass);

						widget._setItemValue(menuItem, choice);
						if(choice.toLowerCase() === text.toLowerCase())
							menuItem.addClass(options.highlightClass);

						list.append(menuItem);
					}
				);
			},
			//#endregion
			//#region _populateMenuWithSearch
			_populateMenuWithSearch: function(list, choices, text)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				interface MenuItemInfo
				{
					score:			number;
					matched:		boolean;
					exact:			boolean;
					element:		JQuery;
					text:			string;
				}

				let count		= 0;
				let matches		= 0;
				let	hasExact	= false;
				let maxScore	= 0;
				let matcher		= new RegExp($.ui.autocomplete.escapeRegex(text), 'i');
				let buckets		= {} as NumberDictionary<Array<MenuItemInfo>>;
				let allItems	= [] as Array<MenuItemInfo>;;
				let menuItemMax: MenuItemInfo	= null;

				_.each
				(	choices,
					function(choice)
					{
						let choiceText	= choice;
						let exact		= false;
						let matched		= false;
						let score		= 0;
						let menuItem	= $(options.menuItemTag).addClass(options.menuItemClass);

						if(text === String.empty)
							widget._setItemValue(menuItem, choice); // menuItem.append( $(options.menuItemTextTag).text(choice) );
						else
						if(choice.toLowerCase() === text.toLowerCase())
						{
							//#region exact match
							exact	= hasExact	= true;
							matched	= true;
							matches = matches + 1;
							score	= Infinity;

							widget._setItemValue(menuItem, choice);	//menuItem.append( $(options.menuItemTextTag).text(choice) );
							//#endregion
						}
						else
						{
							//#region partial match
							let	points	= options.scoreSentence;

							for(;;)
							{
								let pos	= choice.search(matcher);
								if(pos === -1)	break;

								score	+= pos === 0 ? points : 1;
								matched	 = true;
								matches	 = matches + 1;
								points	 = 1;

								menuItem.append
								( 	$(options.menuItemTextTag).text(UI.normalizeText(choice.slice(0, pos))),
									$(options.menuItemTextTag).addClass(options.partialMatchClass).text(UI.normalizeText(choice.substr(pos, text.length)))
								);

								choice	 = choice.slice(pos + text.length);
							}
							widget._setItemValue(menuItem, UI.normalizeText(choice));	// menuItem.append( $(options.menuItemTextTag).text(UI.normalizeText(choice)) );
							//#endregion
						}

						let menuItemInfo: MenuItemInfo	= { matched: matched, exact: exact, score: score, element: menuItem, text: choiceText };
						++count;
						allItems.push(menuItemInfo);
						//#region build buckets
						if(score in buckets)
							buckets[score].push(menuItemInfo);
						else
							buckets[score] = [ menuItemInfo ];

						if(matched && score > maxScore)
						{
							maxScore	= score;
							menuItemMax	= menuItemInfo;
						}
						//#endregion
					}
				);

				let addItem					= function(item: MenuItemInfo)
				{
					if(item.matched || !options.showMatchesOnly || matches === 0)
					{
						if(item.exact)
							item.element.addClass(options.exactMatchClass);
						else
						if(item.matched)
							item.element.addClass(options.matchedClass);
						else
							item.element.addClass(options.unmatchedClass);

						list.append(item.element);
					}
				};

				if(options.sortBy === 'score')
					_.each(_.sortBy(_.keys(buckets), (a, b) => +b - +a), (score) => _.each(buckets[score], (item) => addItem(item)));
				else
				if(options.sortBy === 'text')
					_.each(_.sortBy(allItems, (i) => i.text.toLowerCase()), (item) => addItem(item));
				else
					_.each(allItems, (item) => addItem(item));

				if(maxScore > 0)
					menuItemMax.element.addClass(options.bestMatchClass);;

				if(maxScore > 0 && (options.highlightMatch === 'first' || options.highlightMatch === 'best' || (options.highlightMatch === 'exact' && hasExact)))
					menuItemMax.element.addClass(options.highlightClass);
				else
				if(options.highlightMatch === 'first' && (text !== String.empty || options.highlightWhenEmpty) && allItems.length > 0)
					allItems[0].element.addClass(options.highlightClass);

				if(!options.showMatchesOnly)
				{
					list.find(`.${options.highlightClass}`).first().scrollintoview();
				}

			},
			//#endregion
			//#region _getItemValue
			/**
			Gets the text value of a single menu item
			@menuItem - Must be the overall container whose tag is MenuItemTag
			*/
			_getItemValue:	function(menuItem: JQuery): string
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let f = menuItem.first();
				return options.choicesAreHtml ? f.html() : f.text();
//				return  menuItem.first().text();
			},
			//#endregion
			//#region _setItemValue
			/**
			Defines the content of an item in the menu based on its text value.
			@menuItem - Must be the overall container whose tag is MenuItemTag
			*/
			_setItemValue:	function(menuItem: JQuery, value: string) : JQuery
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				menuItem.append(options.choicesAreHtml ?
					$(options.menuItemTextTag).html(value):
					$(options.menuItemTextTag).text(value));
				return menuItem;
			},
			//#endregion
			//#region override(editor) validate
			validate:									function(errorMessage?)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let text		= widget._getText();
				let label		= element.attr('label') || element.attr('title') || element.attr('placeholder') || 'Unknown';

				if(options.validateChoices)
				{
					let choices		= widget._getChoices();

					if(!errorMessage && choices)
					{
						if(text !== String.empty)
						{
							if(!_.values(choices).includes(text))
								errorMessage = label + ': "' + text + '" is not a valid choice.';
						}
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(editor) setValue
			setValue:									function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let choices	= widget._getChoices();

				widget._setDirty(false);

				return $.Deferred<void>(function(defer)
				{
					let	text	= _.isNil(value) && _.isNil(options.nullChoice) ? String.empty : value;

					if (_.isNil(choices))
						widget._setText(text);
					else
						widget._setText( choices[text] || (options.limitToChoices ? String.empty : text));

					widget.validate();
					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(editor) getValue
			getValue:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let choices	= widget._getChoices();

				let text	= widget._getText();

				if(_.isNil(choices))
					return text;
				else
				{
					if(!_.isNil(options.nullChoice) && text === options.nullChoice)
						return null;
					else
						return _.findKey(choices, (value) => value === text) || (options.limitToChoices ? null : text);
				}
			},
			//#endregion
			//#region openMenu
			/**
			 *	Gets a reference to the element hosting the menu.
			 *	Creates it if needed.
			 *	Menu is retained by its id in the element['menu'] attribute.
			*/
			openMenu:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let menuID	= element.attr('menu');
				let	menu	= widget.getMenu()
				.empty()
				.append
				(	$('<ul>')
					.on
					(	'mousedown',
						'li',
						function(event)
						{
							let li	= $(event.target).closest('li');

							event.preventDefault();
							event.stopPropagation();

							menu.children('ul').children('li').removeClass(options.highlightClass);
							li.addClass(options.highlightClass);
							widget._menuClick(widget._getItemValue(li));
						}
					)
					.on
					(	'mouseenter',
						'li',
						function(event)
						{
							let li	= $(event.target).closest('li');
							li.addClass(options.hoverClass);
							widget._onMenuHover();

							event.preventDefault();
							event.stopPropagation();
						}
					)
					.on
					(	'mouseleave',
						'li',
						function(event)
						{
							let li	= $(event.target).closest('li');
							li.removeClass(options.hoverClass);
							widget._onMenuHover();

							event.preventDefault();
							event.stopPropagation();
						}
					)
				)
				.on('click', (event) => event.stopPropagation())
				.show();

				return menu;
			},
			//#endregion
			//#region getMenu
			/**
			 *	Return the jQuery object for the menu
			 */
			getMenu:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let menuID	= element.attr('menu');

				return (menuID && $(menuID).length ? $(menuID) : widget._createMenu())
			},
			//#endregion
			//#region closeMenu
			closeMenu:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				$(element.attr('menu')).remove();
				element.removeAttr('menu').removeClass('menu-open');
			},
			//#endregion
		}
	);

	$(window)
	.on
	(	'click',
		function(event)
		{
			event.stopPropagation();
			nukeMenus();
		}
	);

	export function nukeMenus(): void
	{
		$('.popup').each(function() { $(`#${$(this).attr('for')}`).removeAttr('menu'); $(this).remove(); });
	}

}

interface JQueryElizaNamespace
{
	picker(options?: Widget.Picker.Options, element?: JQuery): Widget.Picker.Widget;
}


interface JQuery
{
	picker(command: 'openMenu'):												JQuery;
	picker(command: 'getMenu'):													JQuery;
	picker(command: 'closeMenu'):												JQuery;
	picker(...args: any[]):														any;
}

