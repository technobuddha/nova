namespace Tests.Mocks
{

	export interface TestValueHoldingDiffEntityWidget extends JQueryUI.WidgetInstance
	{
	}

	$.widget
	(	'eliza.testValueHoldingDiffField',
		$.eliza.valueHoldingDiffField,
		{
			//#region _create
			_create: function()
			{
				let widget	= <TestDiffEntityWidget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('Test');
			},
			//#endregion
			//#region _formatAndDisplayValue
			_formatAndDisplayValue: function(element: JQuery, value: string)
			{
				element.text('CONTENT HERE');
			}
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	testValueHoldingDiffField: JQueryUI.Widget;
}

interface JQuery
{
	testValueHoldingDiffField(...args: any[]): any;
}

	