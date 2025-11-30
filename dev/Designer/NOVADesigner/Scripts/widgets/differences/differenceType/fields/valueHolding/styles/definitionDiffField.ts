namespace Widget.DefinitionDiffField
{
/**
	Mimics the definition widget in read only mode.
	A Field displays a string, represented in the DefinitionNameDifferenceResult.
*/

	declare type ModelDiffResult = VersionDifferences.DefinitionNameDifferenceResult;

	export interface Options extends Widget.StringDiffField.Options
	{
	}

	export interface Widget extends Widget.StringDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.definitionDiffField',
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
				element.addClass('definitionDiffField');
			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	definitionDiffField: JQueryUI.Widget;
}

interface JQuery
{
	definitionDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.definitionDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Definition, VersionDifferences.DefinitionNameDifferenceResult ));

