namespace Widget.Sheet
{
	import Menu = Widget.PopupMenu.Menu;;

	export interface Options	extends Widget.Satellite.Options
	{
		title:									string;
		icon:									string;
	}

	export interface Widget		extends Widget.Satellite.Widget
	{
		options:								Options;

		minimize():								void;
		maximize():								void;
		restore():								void;
		close():								void;
	}

	$.widget
	(	'eliza.sheet',
		$.eliza.satellite,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				null,
				icon:				null,
				supportsPageTheme:	false
			},
			_setOption:					function(key, value)
			{
				let widget	= this;
				let element	= widget.element;

				widget._super(key, value);
				if(key === 'title')
				{
					element.find('.header').attr('title', value).find('.title').text(value);
				}
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				widget.widgetEventPrefix	= 'sheet:';
				widget._setOption('title', options.title || element.attr('title'));

				element
				.addClass('sheet')
				.addClass('normal')
				//#region header
				.append
				(	$('<div class="header decoration ui-widget-header">')
					.attr('title', options.title)
					//#region icon
					.append
					(	$('<span class="icon ui-icon eliza-icon-menu">')
						.on('click',	function(event, ui) { widget._onMenuClick(event, ui, $(this)); } )
					)
					//#endregion
					//#region title
					.append
					(	$('<div class="title">').text(options.title)
						.on
						(	'click',
							function()
							{
								if(element.hasClass('minimized'))
								{
									widget.restore();
								}
							}
						)
					)
					//#endregion
					//#region controls
					.append
					(	$('<div class="controls">')
						//#region minimize
						.append
						(	$('<button class="minimize">')
							.append( $('<span class="ui-icon eliza-icon-minimize">') )
							.on
							(	'click',
								function()
								{
									widget.minimize();
								}
							)
						)
						//#endregion
						//#region maximize
						.append
						(	$('<button class="maximize">')
							.append( $('<span class="ui-icon eliza-icon-maximize">') )
							.on
							(	'click',
								function()
								{
									widget.maximize();
								}
							)
						)
						//#endregion
						//#region close
						.append
						(	$('<button class="close">')
							.append( $('<span class="ui-icon eliza-icon-close">') )
							.on
							(	'click',
								function()
								{
									widget.close();
								}
							)
						)
						//#endregion
					)
					//#endregion
				)
				//#endregion
				.on('minimize', function() { widget.minimize(); })
				.on('maximize', function() { widget.maximize(); })
				.on('restore',  function() { widget.restore(); } );
			},
			//#endregion
			//#region override(satellite) _systemMenu:
			_systemMenu:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					{
						icon:		'eliza-icon-minimize',
						text:		'Minimize',
						enabled:	true,
						onClick:	() => widget.minimize()

					} as Menu,
					{
						icon:		'eliza-icon-maximize',
						text:		'Maximize',
						enabled:	!element.hasClass('maximized'),
						onClick:	() => widget.maximize()
					} as Menu,
					{
						icon:		'eliza-icon-close',
						text:		'Close',
						enabled:	true,
						onClick:	() => widget.close()
					} as Menu,
				]
			},
			//endregion
			//#region minimize
			minimize:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children().not('.header').hide();				//TODO PHH should be handled in CSS
				element.children('.header').children('.icon').hide();	//
				element.removeClass('normal').removeClass('maximized').addClass('minimized').removeAttr('style');

				widget._trigger('minimize', null, { widget: widget } );
			},
			//#endregion
			//#region maximize
			maximize:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.closest('.manager').children('.sheet.normal:visible, .sheet.maximized:visible').sheet('minimize');
				element.removeClass('normal').removeClass('minimized').addClass('maximized');
				widget.restore();

				widget._trigger('maximize', null, { widget: widget } );
			},
			//#endregion
			//#region restore
			restore:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children().not('.header').show();				//TODO PHH should be handled in CSS
				element.children('.header').children('.icon').show();	//
				element.removeClass('minimized').removeClass('maximized').addClass('normal').removeClass('closed').show();

				widget._trigger('restore', null, { widget: widget } );
			},
			//#endregion
			//#region close
			close:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element
				.removeClass('normal')
				.removeClass('minimized')
				.addClass('closed')
				.hide()
				;

				widget._trigger('close', null, { widget: widget } );
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	sheet: JQueryUI.Widget;
}

interface JQuery
{
	sheet(...args: any[]):		any;
}

