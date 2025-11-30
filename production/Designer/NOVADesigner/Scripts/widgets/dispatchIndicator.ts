interface JQueryElizaNamespace
{
	dispatchIndicator: JQueryUI.Widget;
}

interface JQuery
{
	dispatchIndicator:
	{
		():							JQuery;
	}
}

namespace Widget.DispatchIndicator
{
	export interface Options
	{
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
	}

	$.widget
	(	'eliza.dispatchIndicator',
		<Widget>
		{
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('dispatchIndicator')
				.append( $('<img src="/Images/loading.gif">') );
			},
			//#endregion
		}
	);
}
