namespace Widget.FreeFormStringDiffField
{
/**
	A Field displays a free form string, represented in the FreeFormStringDifferenceResult
	as an array of StringParts.
	When Options.DiffSide is Original or NotSpecified, it shows the actual text from Original or Value.
	When Options.DiffSide is Revision, it provides the formatting around the Parts.
*/
	
	declare type ModelDiffResult = VersionDifferences.FreeFormStringDifferenceResult;

	export interface Options extends Widget.ValueHoldingDiffField.Options
	{
		PartAddedClass?: string,
		PartRemovedClass?: string,
	}

	export interface Widget extends Widget.ValueHoldingDiffField.Widget
	{
		options: Options;
		_lineBreakHtml: () => string;
		_displayPart: (element: JQuery, part: VersionDifferences.StringPart)=> void;
		_cleanupParts: (element: JQuery, parts: Array<VersionDifferences.StringPart>)=>void;
	}

	$.widget
	(	'eliza.freeFormStringDiffField',
		$.eliza.valueHoldingDiffField,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					PartAddedClass: 'partAdded',
					PartRemovedClass: 'partRemoved',
				}, widget.options);
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('freeFormString').html('&nbsp;');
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
				let options = widget.options;
				if (typeof value === 'string')
				{
					let contentWrapper = $('<span>').addClass('NoParts');
					widget.attachText(contentWrapper, value);
					element.append(contentWrapper);
					return;
				}
				let parts = <Array<VersionDifferences.StringPart>>value;
				if (!parts || !parts.length)
				{
					element.append($('<span>').addClass('NoParts').html('&nbsp;'));
				}
				else
				{
					for (let i = 0; i < parts.length; i++)
					{
						widget._displayPart(element, parts[i]);

					}
					widget._cleanupParts(element, parts);
				}
			},
			//#endregion
			/**
			 Original and Not Specified DiffSides are the actual values.
			 Revision is built using the parts.
			*/
			_resolveValueToDisplay: function(diffResult: ModelDiffResult): any
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				if ((diffResult.Value === undefined) && (options.DiffSide == Declarations.VersionDifferences.DiffSide.Revision))
					return diffResult.Parts;
				return widget._super(diffResult);
			},
			_lineBreakHtml: function(): string
			{
				return '<br />';
			},

			/**
			Adds content specific to the part to the element.
			Applies PartAddedClass and PartRemovedClass styles where needed.
			*/
			_displayPart: function(element: JQuery, part: VersionDifferences.StringPart)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let text = part.Text;
				switch (part.Action)
				{
					case 'add':
						element.append($('<span>').addClass(options.PartAddedClass).text(text));
						break;
					case 'del':
						element.append($('<span>').addClass(options.PartRemovedClass).text(text));
						break;
					case 'nc':
						element.append($('<span>').text(text));
						break;
					case 'lf':
						element.append(widget._lineBreakHtml());
						break;
				}			
			},
			
			/**
			 Cleans up parts by removing the overall class for differenceType
			 and optionally adding a tooltip both to the element and an info icon that it adds.
			*/
			_cleanupParts: function(element: JQuery, parts: Array<VersionDifferences.StringPart>)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				element.removeClass(options.ChangedClass).removeClass(options.AddedClass).removeClass(options.DeletedClass);
				let title = '';
				let needed = false;
				for (let i = 0; i < parts.length; i++)
				{
					switch (parts[i].Action)
					{
						case 'nc':
							title += parts[i].Text;
							break;
						case 'add':
							title += parts[i].Text;
							needed = true;
							break;
						case 'lf':
							title += '\n';
							break;
						case 'del':
							needed = true;
							break;
					}
				}
				if (needed)
				{
					element.attr('title', title).css('display', 'inline-block');
					widget.element.append($('<span>').addClass('info').addClass('ui-icon').addClass('ui-icon-info').attr('title', title));
				}
			}

		}
	);

}

interface JQueryElizaNamespace
{
	freeFormStringDiffField: JQueryUI.Widget;
}

interface JQuery
{
	freeFormStringDiffField(...args: any[]):		any;
}

UI.WidgetFactory.defineWithModel($.eliza.freeFormStringDiffField, null, VersionDifferences.FreeFormStringDifferenceResult);

