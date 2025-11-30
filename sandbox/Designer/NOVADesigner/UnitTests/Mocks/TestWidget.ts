namespace Tests.Mocks
{
	export interface TestWidget extends JQueryUI.WidgetInstance
	{
	}

	$.widget
	(	'eliza.testWidget',
		{
			//#region _create
			_create: function()
			{
				let widget	= <TestWidget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('Test');
			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	testWidget: JQueryUI.Widget;
}

interface JQuery
{
	testWidget(...args: any[]):		any;
}
