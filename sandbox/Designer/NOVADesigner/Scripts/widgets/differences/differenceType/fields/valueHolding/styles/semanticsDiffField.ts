namespace Widget.SemanticsDiffField
{
/**
	Mimics the semantics widget in read only mode.
	A Field displays a list of strings, represented in the ListOfStringsDifferenceResult.
*/

	declare type ModelDiffResult = VersionDifferences.ListOfStringsDifferenceResult;

	export interface Options extends Widget.ListOfStringsDiffField.Options
	{
	}

	export interface Widget extends Widget.ListOfStringsDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.semanticsDiffField',
		$.eliza.listOfStringsDiffField,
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

				options.Style = ListOfStringsDiffField.ListOfStringsStyle.Paragraph;
				options.Separator = ' ';
				options.LastSeparator = ' ';

				widget._super();
				element.addClass('semantics');
			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	semanticsDiffField: JQueryUI.Widget;
}

interface JQuery
{
	semanticsDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.semanticsDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Semantics, VersionDifferences.ListOfStringsDifferenceResult ));

