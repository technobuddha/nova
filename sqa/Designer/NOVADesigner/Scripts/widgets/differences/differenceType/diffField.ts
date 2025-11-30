namespace Widget.DiffField
{
/**
	Abstract base class for developing Version Difference widgets associated
	with the field value of a property.
	It is associated with data in the BaseValueHoldingDiffResult class.
*/

	declare type ModelDiffResult = VersionDifferences.BaseValueHoldingDifferenceResult<any>;

	export interface Options extends Widget.BaseDiffResult.Options
	{
	}

	export interface Widget extends Widget.BaseDiffResult.Widget
	{
		options: Options;
		_replaceNewLines: (text: string, htmlSeparator?: string) => string;
		currentValue: () => ModelDiffResult;
		attachText: (element: JQuery, value: string)=> void;
		_resetEmptiesContent: ()=> boolean;
	}

	$.widget
	(	'eliza.diffField',
		$.eliza.baseDiffResult,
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

				element.addClass('field');
			},
			//#endregion
			//#region currentValue
			/**
			Returns the current value based on the last call to setValue
			or undefined if there is no current value.
			*/
			currentValue: function(): ModelDiffResult
			{
				return <ModelDiffResult>(<Widget>this)._super();
			},
			//#endregion

			/**
			Utility to replace the {NEWLINE} token with <br />
			*/
			_replaceNewLines: function(text: string, htmlSeparator?: string): string
			{
				htmlSeparator = _.defaultTo(htmlSeparator, '<br />');
				return text.replace(/\{NEWLINE\}/g, htmlSeparator);
			},
			/**
			Called by setValue to remove any settings from a previous call,
			such as emptying the content or removing style sheet classes from the element.
			*/
			_reset: function(): void
			{
				let widget = <Widget>this;
				widget._super();
				if (widget._resetEmptiesContent())
					widget.element.empty();
			},
			_resetEmptiesContent: function(): boolean
			{
				return true;
			},

			/**
			When injecting text into the inner of an element, if its an empty string,
			always inject '&nbsp;'.
			*/
			attachText: function(element: JQuery, value: string)
			{
				if (value.trim())
					element.text(value);
				else
					element.html('&nbsp;');
			}
		}
	);

}

interface JQueryElizaNamespace
{
	diffField: JQueryUI.Widget;
}

interface JQuery
{
	diffField(...args: any[]):		any;
}


