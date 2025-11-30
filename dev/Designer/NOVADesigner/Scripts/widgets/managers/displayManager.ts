interface JQueryElizaNamespace
{
	displayManager: JQueryUI.Widget;
}

interface JQuery
{
	displayManager(...args: any[]):		any;
}

namespace Widgets
{
	const	_initialHeight		= 200;
	const	_maxHeight			= 450;
	const	_minHeight			= 175;
	const	_hideWhenEmpty		= true;

	$.widget
	(	'eliza.displayManager',
		$.eliza.manager,
		{
			//#region options
			options:
			{
				initialHeight:	_initialHeight,
				maxHeight:		_maxHeight,
				minHeight:		_minHeight,
				hideWhenEmpty:	_hideWhenEmpty,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();

				element
				.addClass('displayManager')
				.css('height', options.initialHeight)
				//#region on sized
				.on
				(	'sized',
					function(event)
					{
						event.stopPropagation();

						if(element.is(event.target))
						{
							Delay( function() { widget.arrange(); } );
						}
					}
				)
				//#endregion
				//#region on resize
				.on
				(	'resize',
					function(event)
					{
						if(element.is(event.target))
						{
							element.parent().closest('.manager').manager('arrange');
						}
					}
				)
				//#endregion
				//#region on display:close display:restore
				.on
				(	'display:close',
					function(event)
					{
						let	target	= $(event.target);

						if(target.data('restore'))
						{
							_.each
							(	target.data('restore'),
								function(display)
								{
									display.display('restore');
								}
							);
						}

						widget.arrange();
					}
				)
				//#endregion
				//#region on display:restore
				.on
				(	'display:restore',
					function()
					{
						widget.arrange();
					}
				)
				//#endregion
				//#region on display:maximize
				.on
				(	'display:maximize',
					function(event)
					{
						let	restore	= [];

						element.children('.display.normal, .display.maximized').each
						(	function()
							{
								if(!$(this).is(event.target))
								{
									if($(this).attr('auto-restore') === 'true')
										restore.push($(this));

									$(this).display('close');
								}
							}
						);

						$(event.target).data('restore', restore);
					}
				)
				//#endregion
				//#region resizable
				.resizable
				(
					{
						handles:	'n',
						maxHeight:	options.maxHeight,
						minHeight:	options.minHeight
					}
				);
				//#endregion
			},
			//#endregion
			//#region arrange
			arrange:					function()
			{
				let widget		= this;
				let element		= widget.element;
				let options		= widget.options;
				let displays	= element.children('.display.normal');

				let existing = displays.length;
				for (let i = 0; i < displays.length; i++)
					if ($(displays[i]).css('display') === 'none')
						existing--;

				if(existing)
				{
					if(element.css('display') === 'none')
						element.css('display', 'flex').parent().closest('.manager').manager('arrange');
					else
						displays.each(function() { $(this).trigger('sized'); });
				}
				else
				if(options.hideWhenEmpty && (element.css('display') !== 'none'))
					element.css('display', 'none').parent().closest('.manager').manager('arrange');
			},
			//#endregion
			//#region addDisplay
			addDisplay:					function(display)
			{
				let widget	= this;
				let element	= widget.element;

				element.append(display);
				widget.arrange();
			}
			//#endregion
		}
	);
}
