namespace Widget.TypeMismatchDiffResult
{
/**
	Indicates that one or both entities are null.
	Associated with TypeMismatchDifferenceResult.
*/

	export interface Options extends Widget.BaseDiffResult.Options
	{
	}

	export interface Widget extends Widget.BaseDiffResult.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.typeMismatchDiffResult',
		$.eliza.baseDiffResult,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					NullHtml: 'ERROR: Two entities matched are different types. Cannot resolve differences.',
				}, widget.options);
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('TypeMismatch');
			},
			//#endregion
			//#region _displayValue
			_displayValue: function(diffResult: VersionDifferences.BaseDifferenceResult): void
			{
				let widget	= <Widget>this;
				widget._displayNull();
			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	typeMismatchDiffResult: JQueryUI.Widget;
}

interface JQuery
{
	typeMismatchDiffResult(...args: any[]):		any;
}

UI.WidgetFactory.defineWithModel($.eliza.typeMismatchDiffResult, null, VersionDifferences.TypeMismatchDifferenceResult);


