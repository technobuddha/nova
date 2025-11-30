namespace Widget.LanguageDiffField
{
/**
	A widget that expects string data to be language shorthands that it will convert to the user friendly name.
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
	(	'eliza.languageDiffField',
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
				element.addClass('language');
			},
			//#endregion
			//#region _formatAndDisplayValue
			_formatAndDisplayValue: function(element: JQuery, value: string)
			{
				let widget	= <Widget>this;
				let lang = Languages.get(value);
				let name = (lang && lang.Name) ? lang.Name : value;
					
				widget._super(element, name);
			}
			//#endregion


		}
	);

}

interface JQueryElizaNamespace
{
	languageDiffField: JQueryUI.Widget;
}

interface JQuery
{
	languageDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.languageDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Language, VersionDifferences.EnumeratedStringDifferenceResult ));

