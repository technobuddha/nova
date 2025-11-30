namespace Widget.dropdownEnumeratedTypeDiffField
{
/**
	Mimics the dropdown widget in read only mode.
	A Field displays a string, represented in the EnumeratedTypeDifferenceResult.
*/

	declare type ModelDiffResult = VersionDifferences.EnumeratedTypeDifferenceResult;

	export interface Options extends Widget.EnumeratedTypeDiffField.Options
	{
	}

	export interface Widget extends Widget.EnumeratedTypeDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.dropdownEnumeratedTypeDiffField',
		$.eliza.enumeratedTypeDiffField,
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
	dropdownEnumeratedTypeDiffField: JQueryUI.Widget;
}

interface JQuery
{
	dropdownEnumeratedTypeDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.dropdownEnumeratedTypeDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedTypeDifferenceResult ));

