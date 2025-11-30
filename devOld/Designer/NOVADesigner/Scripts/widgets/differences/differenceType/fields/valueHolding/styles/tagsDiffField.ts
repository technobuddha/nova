namespace Widget.TagsDiffField
{
/**
	Mimics the tags widget in read only mode.
	A Field displays a string, represented in the FreeFormStringDifferenceResult.
*/

	declare type ModelDiffResult = VersionDifferences.FreeFormStringDifferenceResult;

	export interface Options extends Widget.FreeFormStringDiffField.Options
	{
/**
		The value for the colspan attribute on the parententity.
*/
		ColSpan?: number;
	}

	export interface Widget extends Widget.FreeFormStringDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.tagsDiffField',
		$.eliza.freeFormStringDiffField,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					ColSpan: 1,
				}, widget.options);
				let options	= widget.options;
				let element	= widget.element;

				widget._super();
				element.addClass('tags')
				.attr('rowClass', 'tags')
				.attr('colspan', options.ColSpan);
			},
			//#endregion
			//#region _formatAndDisplayValue
			/**
			Converts the value into content and attaches it to the element.
			Formatting depends on the data type.
			Supports both array of stringparts and a simple string.
			Draws the array. Lets the ancestor draw the string.
			*/
			_formatAndDisplayValue: function(element: JQuery, value: Array<VersionDifferences.StringPart>|string)
			{
				let widget	= <Widget>this;
				let container = $('<span class="tagDisplay">');
				
				element.empty().append($('<span>').addClass('ui-icon').addClass('ui-icon-tag')).append(container);
				widget._super(container, value);
			//NOTE: Currently does not impose the maximum length and ellipsis
			// as shown below because differences need to reveal the info, at least in Property Sheet mode.
			// element.find('.tagDisplay').text(tagDisplay.ellipsis(options.maxLength));

			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	tagsDiffField: JQueryUI.Widget;
}

interface JQuery
{
	tagsDiffField(...args: any[]):		any;
}


UI.WidgetFactory.define($.eliza.tagsDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Tags, VersionDifferences.FreeFormStringDifferenceResult ));

