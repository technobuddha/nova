interface JQueryElizaNamespace
{
	sheetManager: JQueryUI.Widget;
}

interface JQuery
{
	sheetManager(...args: any[]):		any;
}

namespace Widgets
{
	const	_initialWidth		= 300;
	const	_maxWidth			= 450;
	const	_minWidth			= 175;
	const	_arrangeDelayTime	= 100;

	$.widget
	(	'eliza.sheetManager',
		$.eliza.manager,
		{
			//#region _create
			_create:		function()
			{
				let widget		= this;
				let element		= widget.element;

				widget.timer	= null;
				widget._super();
				element
				.addClass('sheetManager')
				//#region bar
				.append
				(	$('<aside class="bar">' )
					.append
					(	$('<div class="overflow ui-widget-header">')
						.append
						(	$('<span class="ui-icon eliza-icon-overflow">')
							.on
							(	'click',
								function(event)
								{
									event.stopPropagation();
									let menu = $('<ul>').popupMenu( { anchor: element.find('.overflow') } );

									element.find('.minimized:visible').each
									(	function()
										{
											let self = this;

											menu.popupMenu
											(	'addMenu',
												{	icon:		'eliza-icon-window',
													text:		$(this).find('.title').text(),
													separator:	false,
													enabled:	true,
													onClick:	function()
													{
														$(self).sheet('restore');
													}
												}
											);
										}
									);
									menu.focus();
								}
							)
						)
					)
				)
				//#endregion
				//#region sized
				.on
				(	'sized',
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
						event.stopPropagation();
						if(element.is(event.target))
						{
							if(element.width() !== widget.lastWidth || element.height() !== widget.lastHeight)
								widget.arrange();
						}
					}
				)
				//#endregion
				//#region resize
				.on
				(	'resize',
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
						if(element.is(event.target))
						{
							widget.width	= element.width();
							element.trigger('sized');
						}
					}
				)
				//#endregion
				//#region  sheet:minimize sheet:restore sheet:close
				.on
				(	'sheet:restore sheet:minimize sheet:close',
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
						widget.arrange();
					}
				)
				//#endregion
				//#region nodeInserted
				.on
				(	'nodeInserted',
					function()
					{
						widget.width		= _initialWidth;
						widget.lastWidth	= element.width();
						widget.lastHeight	= element.height();
					}
				);
				//#endregion
			},
			//#endregion
			//#region arrange
			arrange:	function()
			{
				let widget		= this;

				if(widget.timer) Delay.cancel(widget.timer);
				widget.timer = Delay( function() { widget._arrange(); }, _arrangeDelayTime);
			},
			//#endregion
			//#region _arrange
			_arrange:	function()
			{
				let widget		= this;
				let element		= widget.element;
				let bar			= element.children('.bar');
				let normal		= element.children('.normal:visible, .maximized:visible');
				let minimized	= element.children('.minimized:visible');

				if(normal.length)
				{
					element.css('width', widget.width);
					if(minimized.length) bar.show(); else bar.hide();
					if(!element.hasClass('ui-resizeable'))
					{
						element.resizable
						(
							{
								handles:	'e',
								maxWidth:	_maxWidth,
								minWidth:	_minWidth
							}
						);
					}
				}
				else
				if(minimized.length)
				{
					bar.show();
					element.css('width', bar.outerWidth(true));
					if(element.hasClass('ui-resizable'))
						element.resizable('destroy');
				}
				else
				{
					bar.hide();
					element.css('width', 0);
					if(element.hasClass('ui-resizable'))
						element.resizable('destroy');
				}
				let sizer		= new Sizer(element);

				if(minimized.length)
				{
					sizer.left(bar);
					let barSizer	= new Sizer(bar);
					let overflow	= bar.children('.overflow');
					let overflowed	= false;

					barSizer.bottom(overflow);
					for(let i = 0; i < minimized.length; ++i)
					{
						if(barSizer.windowHeight < 100)
						{
							overflowed	= true;
							minimized.eq(i).css( { top: -1000000, left: -1000000 } );
						}
						else
							barSizer.top(minimized.eq(i), 100);
					}
					overflow.toggleClass('ui-state-error', overflowed);
				}
				if(normal.length)
				{
					let height		= Math.floor(sizer.windowHeight / normal.length);

					normal.each
					(
						function()
						{
							sizer.full($(this), 0, height).trigger('sized');
						}
					);
				}

				if(normal.length <= 1)
					element.find('.sheet.normal').removeClass('normal').addClass('maximized');
				else
					element.find('.sheet.maximized').removeClass('maximized').addClass('normal');

				if(element.width() !== widget.lastWidth || element.height() !== widget.lastHeight)
				{
					widget.lastWidth	= element.width();
					widget.lastHeight	= element.height();
					$('.interfaceManager').manager('arrange');
				}
			}
			//#endregion
		}
	);
}
