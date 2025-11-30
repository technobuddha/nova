namespace Widget.Display
{
	import Menu = Widget.PopupMenu.Menu;

	export interface Options	extends Widget.Satellite.Options
	{
		title?:									string;
		icon?:									string;
	}

	export interface Widget		extends Widget.Satellite.Widget
	{
		options:											Options;

		restore():											void;
		maximize():											void;
	}

	$.widget
	(	'eliza.display',
		$.eliza.satellite,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:	'',
				icon:	'null'
			},
			_setOption:		function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(key, value);

				if(key === 'title')
					element.children('.header').children('.title').text(value);
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();
				widget.widgetEventPrefix	= 'display:';

				element
				.uniqueId()
				.addClass('display')
				.addClass('normal')
				//#region header
				.append
				(	$('<div class="header ui-widget-header">')
					.append
					(	$('<div class="icon">')
						.append
						(	$('<span class="ui-icon eliza-icon-menu">')
							.on('click',	function(event, ui) { widget._onMenuClick(event, ui, $(this)); } )
						)
					)
					.append( $('<div class="title">').text(options.title) )
					.append
					(	$('<div class="controls">')
						.append
						(	$('<span class="ui-icon eliza-icon-close">')
							.on('click',	(event, ui) => widget._onCloseClick(event, ui) )
						)
					)
				)
				//#endregion
				//#region on resize
				.on
				(	'resize',
					function(event)
					{
						event.stopPropagation();
						if(element.is(event.target))
						{
							element.trigger('sized');
							element.closest('.manager').manager('arrange');
						}
					}
				);
				//#endregion
			},
			//#endregion
			//#region override(satellite) _systemMenu:
			_systemMenu:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					{
						icon:		'eliza-icon-close',
						text:		'Close',
						enabled:	true,
						onClick:	() => widget.close()
					} as Menu,
				]
			},
			//endregion
			//#region override(satellite) close
			close:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.removeClass('normal').addClass('closed').hide();
				widget._trigger('close', null, { widget: widget } );
			},
			//#endregion
			//#region restore
			restore:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.removeClass('closed').addClass('normal').show();
				widget._trigger('restore', null, { widget: widget } );
			},
			//#endregion
			//#region maximize
			maximize:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.removeClass('closed').addClass('normal').show();
				widget._trigger('maximize', null, { widget: widget } );
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	display: JQueryUI.Widget;
}

interface JQuery
{
	display(...args: any[]):		any;
}
