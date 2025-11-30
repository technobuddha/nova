/**
 * A picker widget that holds a list of style sheet class names.
 * It shows each using the class name itself.
 * If you supply an array of strings, it must be style sheet class names.
 */
namespace Widget.CssPicker
{
	export interface Options extends Widget.Picker.Options
	{
	}

	export interface Widget extends Widget.Picker.Widget
	{
		options:					Options;

	}

	$.widget
	(	'eliza.cssPicker',
		$.eliza.picker,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				choices:				null,
				searchMode:				false,
				menuItemClass:			'cssPickerItem',
				pickMenuClass:			'pickMenu cssPickerMenu',
				limitToChoices:			true,
				showMatchesOnly:		true,
				sortBy:					'none',
				highlightMatch:			'first',
				bestMatchClass:			null,
			},
			//#endreigon
			//#region _create
			_create:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('cssPicker')
				.attr('spellcheck',			'false')
				.attr('contenteditable',	'false')
				.html('&nbsp;');

				widget._setText(_.isNil(options.nullChoice) ? _.first(_.values(widget._getChoices())) : options.nullChoice);
			},
			//#endregion
			//#region override(editor) _onClick
			_onClick:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(event, ui);
				if(widget.isEditable)
				{
					Errors.clear(element);
					widget._displayMenu();
				}

			},
			//#endregion
			//#region override(editor) _onFocus
			_onFocus:	function(event, ui)
			{
				// menu is controlled by click, not focus
			},
			//#endregion
			//#region override(editor) _onBlur
			_onBlur:	function(event, ui)
			{
				(<Widget>this)._super(event, ui);
			},
			//#endregion
			//#region _keypress
			_keypress:							function(event)
			{
				event.preventDefault();
				// keyboard entry limited to arrow keys, which are handled elsewhere
			},
			//#endregion
			//#region _onKeyDown
			_onKeydown:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(event.which !== Keycode.shift && event.which !== Keycode.ctrl && event.which !== Keycode.alt)
				{
					element.scrollintoview();
					widget._getSelection();

					if(widget.isEditable)
					{
						if(event.which === Keycode.tab				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._tabForward(event);
						}
						else
						if(event.which === Keycode.tab				&& event.shiftKey && !(event.altKey || event.ctrlKey || event.metaKey))
						{
							event.preventDefault();
							widget._tabBackward(event);
						}
						else
						if(event.which === Keycode.enter			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							widget._enter(event);
						}
						else 
						{	// all keystrokes open the menu
							if (!element.hasClass('menu-open'))
							{
								if(widget.isEditable)
								{
									Errors.clear(element);
									widget._displayMenu();
								}
							}
							else 
							{	// arrow moving around open menu
								if(event.which === Keycode.arrowUp			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
									widget._arrowUp(event);
								else
								if(event.which === Keycode.arrowDown		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
									widget._arrowDown(event);
								else
								if(event.which === Keycode.escape			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
									widget._escape(event);
								else
								if(event.which === Keycode.arrowLeft		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
								{
									event.preventDefault();
									widget._arrowUp(event);
								}
								else 
								if(event.which === Keycode.arrowRight		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
								{
									widget._arrowDown(event);
								}
							}
						}
					}
					event.preventDefault();

				}
			},
			//#endregion
			//#region _getText
			_getText:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.prop('classData');
			},
			//#endregion
			//#region _setText
			_setText:							function(text)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return element.removeClass(element.prop('classData')).addClass(text).prop('classData', text);
			},
			//#endregion
			//#region _getItemValue
			/**
			Gets the text value of a single menu item
			@menuItem - Must be the overall container whose tag is MenuItemTag
			*/
			_getItemValue:	function(menuItem: JQuery): string
			{
				return _.defaultTo(menuItem.prop('classData'), String.empty);
			},
			//#endregion
			//#region _setItemValue
			/**
			Defines the content of an item in the menu based on its text value.
			@menuItem - Must be the overall container whose tag is MenuItemTag
			*/
			_setItemValue:	function(menuItem: JQuery, value: string) : JQuery
			{	
				menuItem.html('&nbsp;');	// initial setup
				menuItem.removeClass(menuItem.prop('classData')).addClass(value).prop('classData', value);
				return menuItem;
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:							function(event, ui)
			{
				let widget	= <Widget>this;
				let element = widget.element;

				widget._super(event, ui);
				widget.closeMenu();
			},
			//#endregion
			//#region _menuClick
			_menuClick:									function(text?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._assignValue();
				widget.closeMenu();
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	cssPicker(options?: Widget.CssPicker.Options, element?: JQuery): Widget.CssPicker.Widget;
}

interface JQuery
{
	cssPicker(...args: any[]):		any;
}
