namespace Widget.NullEntitiesDiffResult
{
/**
	Indicates that one or both entities are null.
	Associated with NullEntitiesDifferenceResult.
*/

	export interface Options extends Widget.BaseDiffResult.Options
	{
	}

	export interface Widget extends Widget.BaseDiffResult.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.nullEntitiesDiffResult',
		$.eliza.baseDiffResult,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					NullHtml: 'ERROR: One of the entities does not exist.',
				}, widget.options);

				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('NullEntities');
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
	nullEntitiesDiffResult: JQueryUI.Widget;
}

interface JQuery
{
	nullEntitiesDiffResult(...args: any[]):		any;
}


UI.WidgetFactory.defineWithModel($.eliza.nullEntitiesDiffResult, null, VersionDifferences.NullEntitiesDifferenceResult);
