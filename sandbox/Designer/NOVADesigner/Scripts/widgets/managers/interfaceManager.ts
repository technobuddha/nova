interface JQueryElizaNamespace
{
	interfaceManager: JQueryUI.Widget;
}

interface JQuery
{
	interfaceManager(...args: any[]):		any;
}

namespace Widgets
{
	const _arrangeDelayTime	= 100;

	$.widget
	(	'eliza.interfaceManager',
		$.eliza.manager,
		{
			//#region _create
			_create:					function()
			{
				let widget		= this;
				let element		= widget.element;

				widget._super();
				widget.timer	= null;

				element
				.addClass('interfaceManager')
				//#region on resize
				.on
				(	'resize',
					function(event)
					{
						event.stopPropagation();
						if(element.is(event.target))
						{
							widget.arrange();
						}
					}
				)
				//#endregion
				//#region on display:restore display:close
				.on
				(	'display:restore display:close',	//TODO these events should he handled by the displayManager
					function(event)
					{
						widget.arrange();
						$('.titleBar').titleBar('refreshWindowButton', $(event.target));
					}
				)
				//#endregion
				//#region on sheet:restore sheet:close
				.on
				(	'sheet:restore sheet:close',		//TODO these events should be handled by the sheetManager
					function(event)
					{
						$('.titleBar').titleBar('refreshWindowButton', $(event.target));
					}
				);
				//#endregion
			},
			//#endregion
			//#region _arrange
			_arrange:	function()
			{
				let widget		= this;
				let element		= widget.element;
				let sizer		= new Sizer(element);

				widget.timer	= null;
				sizer.top(element.children('.titleBar')).trigger('sized').trigger('moved');
				sizer.bottom(element.children('.statusBar')).trigger('sized').trigger('moved');
				sizer.left(element.children('.sheetManager')).trigger('sized').trigger('moved');
				sizer.bottom(element.children('.displayManager')).trigger('sized').trigger('moved');
				sizer.full(element.children('.pageManager')).trigger('sized').trigger('moved');
				element.find('.customSizable').trigger('sized').trigger('moved');	// anything else can respond with the customSizable class
			},
			//#endregion
			//#region arrange
			arrange:					function()
			{
				let widget	= this;

				if(widget.timer) Delay.cancel(widget.timer);
				widget.timer = Delay( function() { widget._arrange(); }, _arrangeDelayTime);
			},
			//#endregion
		}
	);

	$(window)
	.on
	(	'resize',
		function()
		{
			$('.interfaceManager').trigger('resize');
		}
	);
}

