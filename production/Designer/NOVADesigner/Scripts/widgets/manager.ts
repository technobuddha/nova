interface JQueryElizaNamespace
{
	manager: JQueryUI.Widget;
}

interface JQuery
{
	manager(...args: any[]):		any;
}

namespace Widgets
{
	$.widget
	(	'eliza.manager',
		{
			//#region _create
			_create:					function()
			{
				let widget	= this;
				let element	= widget.element;

				widget._super();

				element
				.addClass('manager');
			}
			//#endregion
		}
	);
}
