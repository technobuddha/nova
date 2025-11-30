namespace Widget.InputEditorDiffField
{
/**
	Mimics the inputEditor widget in read only mode.
	A Field displays a string, represented in the IntegerDifferenceResult.
	It is limited to numeric conversion (inputEditor.option.type == 'number')
	because the server supplies a string for LoopTime, which comes to us
	in an EnumeratedStringDiffResult.
*/

	declare type ModelDiffResult = VersionDifferences.IntegerDifferenceResult;

	export interface Options extends Widget.IntegerDiffField.Options
	{
	}

	export interface Widget extends Widget.IntegerDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.inputEditorDiffField',
		$.eliza.integerDiffField,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
			},
			//#endregion
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();
				element.addClass('inputEditor');
			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	inputEditorDiffField: JQueryUI.Widget;
}

interface JQuery
{
	inputEditorDiffField(...args: any[]):		any;
}

UI.WidgetFactory.define($.eliza.inputEditorDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.InputEditor, VersionDifferences.IntegerDifferenceResult ));

