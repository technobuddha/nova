namespace Widget.PopupMenu
{
	interface Base
	{
		icon?:					string;
		text?:					string;
		separator?:				boolean;
		enabled?:				boolean;
		data?:					any;
	}

	export interface Menu		extends Base
	{
		onClick?:				() => void;
	}

	export interface SubMenu	extends Base
	{
		items:					Array<Menu>;
	}

	export interface Options
	{
		anchor?:				JQuery;
		my?:					string;
		at?:					string;
		collision?:				string;
		theme?:					string;
		scrollable?:			boolean;
		large?:					boolean;
	}

	export interface Widget		extends JQueryUI.WidgetInstance
	{
		options:																		Options;

		timer?:																			number;
		keySearch?:																		string;

		_onFocus(event: JQueryEventObject, ui: any):									void;
		_onBlur(event: JQueryEventObject, ui: any):										void;
		_onMouseover(event: JQueryEventObject, ui: any):								void;
		_onKeydown(event: JQueryEventObject, ui: any):									void;
		_onKeypress(event: JQueryEventObject, ui: any):									void;
		_addMenu(target: JQuery, options: Options, menu: Menu, className: string):		JQuery;
		_line(className: string, icon: string, text: string, sub: boolean):				JQuery;

		addMenu(menu: Menu):															JQuery;
		addSubMenu(subMenu: SubMenu):													JQuery;
	}

	//#region popupMenu
	$.widget
	(	'eliza.popupMenu',
		<Widget>
		{
			//#region Options
			options:
			<Options>
			{
				anchor:		null,
				my:			'left top',
				at:			'right top',
				collision:	'flip',
				theme:		null,
				scrollable:	false,
				large:		false,
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();
				widget.timer		= null;
				widget.keySearch	= String.empty;

				$(document.body)
				.append
				(	element
					.addClass('popupMenu')
					.addClass(options.scrollable ? 'scrollable' : null)
					.addClass('ui-dialog-allowInteraction')
					.addClass(options.large ? 'large' : null)
					.addClass(options.theme || UI.theme)
					.attr('tabindex', '0')
					.on('focus',		(event, ui) => widget._onFocus(event, ui))
					.on('blur',			(event, ui) => widget._onBlur(event, ui))
					.on('mouseover',	(event, ui) => widget._onMouseover(event, ui))
					.on('keydown',		(event, ui) => widget._onKeydown(event, ui))
					.on('keypress',		(event, ui) => widget._onKeypress(event, ui))
				);
			},
			//#endregion
			//#region _onFocus
			_onFocus:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				element.position( { of: options.anchor, my: options.my, at: options.at, collision: options.collision } );
				element.find('.ui-state-highlight').removeClass('ui-state-highlight');
				element.children('.main:not(.ui-state-disabled)').first().addClass('ui-state-highlight');
				element.children().removeClass('open');
				element.find('ul').hide();
			},
			//#endregion'
			//#region _onBlur
			_onBlur:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.remove();
			},
			//#endregion
			//#region _onMouseover
			_onMouseover:								function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let li		= $(event.target).closest('li');

				if(!li.hasClass('ui-state-disabled'))
				{
					if(li.hasClass('sub'))
					{
						li.closest('ul').children().removeClass('ui-state-highlight');
					}
					else
					{
						element.children().removeClass('open ui-state-highlight');
						element.find('ul').hide();

						if(li.hasClass('stub'))
						{
							let ul	= li.children('ul');

							ul.show();
							ul.position({of: li, my: 'left top', at: 'right top', collision: 'flip'});
							ul.css('top', (parseInt(ul.css('top')) - 2) + 'px');
							ul.css('left', (parseInt(ul.css('left')) - 1) + 'px');
							ul.children().removeClass('ui-state-highlight');
							ul.children(':not(.ui-state-disabled)').first().addClass('ui-state-highlight');
							li.addClass('open');
						}
					}

					li.addClass('ui-state-highlight');
				}
			},
			//#endregion
			//#region _onKeydown
			_onKeydown:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let list		= element.children();
				let selected	= list.filter('.ui-state-highlight').first();

				if(selected.hasClass('stub') && selected.hasClass('open'))
				{
					list		= selected.children('ul').children();
					selected	= list.filter('.ui-state-highlight').first();
				}

				let count		= list.length;
				let index		= list.index(selected);

				if(event.which === Keycode.arrowDown			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
				{
					let li;

					event.preventDefault();

					for(;;)
					{
						++index;
						if(index >= count) index = 0;
						li = list.eq(index);

						if(!li.hasClass('ui-state-disabled'))
						break;
					}

					list.removeClass('ui-state-highlight');
					li.addClass('ui-state-highlight');
				}
				else
				if(event.which === Keycode.arrowUp			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
				{
					let li;

					event.preventDefault();
					for(;;)
					{
						--index;
						if(index < 0) index = count - 1;
							li = list.eq(index);

						if(!li.hasClass('ui-state-disabled'))
							break;
					}
					list.removeClass('ui-state-highlight');
					li.addClass('ui-state-highlight');
				}
				else
				if(event.which === Keycode.arrowRight		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
				{
					if(selected.hasClass('stub'))
					{
						let ul	= selected.children('ul');

						element.find('ul').hide();
						element.children().removeClass('open');
						ul.show();
						ul.position({of: selected, my: 'left top', at: 'right top', collision: 'flip'});
						ul.css('top', (parseInt(ul.css('top')) - 2) + 'px');
						ul.css('left', (parseInt(ul.css('left')) - 1) + 'px');
						ul.children().removeClass('ui-state-highlight').filter(':not(.ui-state-disabled)').first().addClass('ui-state-highlight');
						selected.addClass('open');
					}
				}
				else
				if(event.which === Keycode.arrowLeft		&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
				{
					if(selected.hasClass('sub'))
					{
						let ul	= selected.closest('ul');
						let li	= ul.closest('li');

						element.find('ul').hide();
						li.removeClass('open');
					}
				}
				else
				if
				(
					event.which === Keycode.enter			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
					event.which === Keycode.space			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
				)
				{
					event.preventDefault();
					selected.trigger('click');
				}
				else
				if(event.which === Keycode.escape			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
				{
					event.preventDefault();
					element.trigger('blur');
				}
			},
			//#endregion
			//#region _onKeypress
			_onKeypress:								function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.timer)
				{
					clearTimeout(widget.timer);
					widget.timer = null;
				}

				widget.keySearch	+= String.fromCharCode(event.which).toLowerCase();
				let matches	= 0;
				let match	= null;

				element.children('li:not(.separator)').each
				(
					function()
					{
						let text	= $(this).text();

						if(text.toLowerCase().startsWith(widget.keySearch))
						{
							++matches;
							match	= $(this);
							$(this).children('span.text').html('<u>' + text.substr(0, widget.keySearch.length) + '</u>' + text.substr(widget.keySearch.length));
						}
						else
						{
							$(this).children('span.text').html(text);
						}
					}
				);

				if(matches === 1)
					match.trigger('click');

				widget.timer = Delay
				(	function()
					{
						widget.keySearch	= String.empty;
						widget.timer		= null;

						element.children('li:not(.separator)').each
						(
							function()
							{
								$(this).children('span.text').text($(this).text());
							}
						);
					},
					2000
				);
			},
			//#endregion
			//#region _addMenu
			_addMenu:									function(target, options, menu, className)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				menu		= $.extend( { icon: 'ui-icon-plus', text: 'Menu', separator: false, enabled: true, onClick: null }, menu);
				let li		= widget._line(className, menu.icon, menu.text, false);

				if($.resolveOption(menu.enabled, null, true))
				{
					li.on
					(	'click mousedown',
						function(event, ui)
						{
							event.stopPropagation();
							event.preventDefault();
							event.data = menu.data;
							if(menu.onClick)
								menu.onClick.apply(this, [event, ui]);
							widget.element.trigger('blur');
							Access.keepAlive();	// because stopPropagation prevents window.click from doing this
						}
					);
				}
				else
					li.addClass('ui-state-disabled');

				li.on('contextmenu', function() { return false; });
				if(menu.separator)
					target.append( $('<li class="separator ui-state-disabled">') );
				target.append(li);
				return li;
			},
			//#endregion
			//#region _line
			_line:										function(className, icon, text, sub)
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				if(options.large)
				{
					return $('<li>').addClass('ui-state-default').addClass(className)
					.append
					(	$('<table class="container">')
						.append
						(	$('<tr>')
							.append( $('<td class="icon">').append( $('<img>').attr('src', '/Images/' + icon + '.png') ) )
							.append( $('<td class="text">').html('<div>' + Escape.HTML(text).split('|').join('</div><div>') + '</div>' ))
							.append( $('<td class="menu">').append( sub ? $('<span class="ui-icon ui-icon-triangle-1-e">') : '' ) )
						)
					);
				}
				else
				{
					return $('<li>').addClass('ui-state-default').addClass(className)
					.append
					(	$('<table class="container">')
						.append
						(	$('<tr>')
							.append( $('<td class="icon">').append( $('<span class="ui-icon">').addClass(icon) ) )
							.append( $('<td class="text">').text(text) )
							.append( $('<td class="menu">').append( sub ? $('<span class="ui-icon ui-icon-triangle-1-e">') : '' ) )
						)
					);
				}
			},
			//#endregion
			//#region addMenu
			addMenu:									function(menu)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._addMenu(element, options, menu, 'main menu');

				return element;
			},
			//#endregion
			//#region addSubMenu
			addSubMenu:									function(subMenu)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				subMenu			= $.extend( { icon: 'ui-icon-plus', text: 'Menu', separator: false, enabled: true, items: [] }, subMenu);
				let enabled		= false;

				$.each
				(	subMenu.items,
					function(i, menu)
					{
						if($.resolveOption(menu.enabled, null, true))
							enabled = true;
					}
				);
				let subMenuEnabled = $.resolveOption(subMenu.enabled, null, true) && subMenu.items.length && enabled;
				let ul			= $('<ul>');
				let li			= widget._line('main stub', subMenu.icon, subMenu.text, true).append( ul );

				if(subMenuEnabled)
				{
					li.on
					(	'click',
						function()
						{
							let myUL = $(this).children('ul');

							element.find('ul').hide();
							element.children().removeClass('open');
							myUL.show();
							myUL.position({of: li, my: 'left top', at: 'right top', collision: 'flip'});
							// tweak the position to be flush with anchor and 2 pixels above
							myUL.css('top', (parseInt(myUL.css('top')) - 2) + 'px');
							myUL.css('left', (parseInt(myUL.css('left')) - 1) + 'px');
							myUL.children().removeClass('ui-state-highlight').filter(':not(.ui-state-disabled)').first().addClass('ui-state-highlight');
							$(this).addClass('open');
						}
					);
				}
				else
					li.addClass('ui-state-disabled');

				li.on('contextmenu', function() { return false; });
				if(subMenu.separator)
					element.append( $('<li class="separator ui-state-disabled">') );
				element.append(li);
				$.each
				(	subMenu.items,
					function(i, menu)
					{
						menu = $.extend({ icon: 'ui-icon-plus', text: 'Menu', separator: false, enabled: true, onClick: null }, menu);
						widget._addMenu(ul, { anchor: li, my: 'left top', at: 'right top', collision: 'flip' }, menu, 'sub menu');
					}
				);

				element.position
				(
					{
						of:			options.anchor,
						my:			options.my,
						at:			options.at,
						collision:	'flip'
					}
				);
				return element;
			},
			//#endregion
		}
	);
	//#endregion popupMenu

	$(window)
	.on
	(	'click',
		function(event)
		{
			event.stopPropagation();
			$('.popupMenu').trigger('blur');
		}
	);
}

interface JQueryElizaNamespace
{
	popupMenu(options?: Widget.PopupMenu.Options, element?: JQuery): Widget.PopupMenu.Widget;
}

interface JQuery
{
	popupMenu(...args: any[]):		any;
}

