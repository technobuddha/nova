namespace Widget.PromptListDiffField
{
/**
	Mimics the promptList widget in read only mode.
	A Field displays a free form string, represented in the FreeFormStringDifferenceResult
	as an array of StringParts.
*/

	declare type ModelDiffResult = VersionDifferences.FreeFormStringDifferenceResult;

	export interface Options extends Widget.FreeFormStringDiffField.Options
	{
	}

	export interface Widget extends Widget.FreeFormStringDiffField.Widget
	{
		options: Options;
	}

	$.widget
	(	'eliza.promptListDiffField',
		$.eliza.freeFormStringDiffField,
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
				element.addClass('promptList');
			},
			//#endregion

			//#region _formatAndDisplayValue
			/**
			PromptList is a <ul> with a list of parts in a <li>. If there are linefeed parts,
			each linefeed starts a new <li>.
			*/
			_formatAndDisplayValue: function(element: JQuery, value: Array<VersionDifferences.StringPart>|string)
			{
				let widget	= <Widget>this;
				let options = widget.options;
				let ul = $('<ul>').addClass('list');
				element.append(ul);
				if (typeof value === 'string')
				{
					let contentWrapper = $('<li>').addClass('NoParts');
					widget.attachText(contentWrapper, widget._replaceNewLines(value));
					ul.append(contentWrapper);
					return;
				}
				let parts = <Array<VersionDifferences.StringPart>>value;
				if (!parts || !parts.length)
				{
					ul.append($('<li>').addClass('NoParts').html('&nbsp;'));
				}
				else
				{
					let li:JQuery = null;
					for (let i = 0; i < parts.length; i++)
					{
						if (!li || (parts[i].Action === 'lf'))
						{
							li = $('<li>').addClass('paragraph paragraphList');
							ul.append(li);
						}
						if (parts[i].Action !== 'lf')
							widget._displayPart(li, parts[i]);
					}
					widget._cleanupParts(element, parts);
				}

			},
			//#endregion

		}
	);

}

interface JQueryElizaNamespace
{
	promptListDiffField: JQueryUI.Widget;
}

interface JQuery
{
	promptListDiffField(...args: any[]):		any;
}

UI.WidgetFactory.define($.eliza.promptListDiffField,
	Declarations.ThemeName.ScriptDocument, 
	UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult ));

