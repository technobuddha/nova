namespace Widget.DropdownDiffField
{
/**
	Mimics the dropdown widget in read only mode.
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
	(	'eliza.dropdownDiffField',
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
				element.addClass('dropdown');
			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	dropdownDiffField: JQueryUI.Widget;
}

interface JQuery
{
	dropdownDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.dropdownDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedStringDifferenceResult ));

