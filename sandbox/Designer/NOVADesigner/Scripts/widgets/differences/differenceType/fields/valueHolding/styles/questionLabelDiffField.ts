namespace Widget.QuestionLabelDiffField
{
/**
	Mimics the questionLabel widget in read only mode.
	A Field displays a string, represented in the EnumeratedStringDifferenceResult.
*/

	declare type ModelDiffResult = VersionDifferences.EnumeratedStringDifferenceResult;

	export interface Options extends Widget.StringDiffField.Options
	{
	}

	export interface Widget extends Widget.StringDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.questionLabelDiffField',
		$.eliza.stringDiffField,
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
				element.addClass('questionLabel');
			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	questionLabelDiffField: JQueryUI.Widget;
}

interface JQuery
{
	questionLabelDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.questionLabelDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.QuestionLabel, VersionDifferences.EnumeratedStringDifferenceResult ));

