namespace Widget.ParagraphDiffField
{
/**
	Mimics the paragraph widget in read only mode.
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
	(	'eliza.paragraphDiffField',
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
				element.addClass('paragraph');
			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	paragraphDiffField: JQueryUI.Widget;
}

interface JQuery
{
	paragraphDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.paragraphDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Paragraph, VersionDifferences.EnumeratedStringDifferenceResult ));

