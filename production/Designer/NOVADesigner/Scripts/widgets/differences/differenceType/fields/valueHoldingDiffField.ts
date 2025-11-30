namespace Widget.ValueHoldingDiffField
{
/**
	A Field displays a single primitive data type, such as string, number, date or boolean.

	Abstract base class for displaying a single value from the
	BaseValueHoldingDifferenceResult. It uses the Option.DiffSide to select the value
	from either Original or Revision. If DiffSide = Original and the Value property is assigned,
	it will be used instead.

	The containing style of the value depends on the DifferenceType.
	nochange - style is not changed
	added - Revision is addition style
	removed - Original is deletion style
	changed - Original is deletion; Revision is added.
	null - Use the NullValue and NullClass settings.
*/
	
	declare type ModelDiffResult = VersionDifferences.BaseValueHoldingDifferenceResult<any>;

	export interface Options extends Widget.DiffField.Options
	{
/**
		For style sheet classes based on DifferenceType.
		Note: DiffType=Null is handled by the NullClass in the ancestor.
*/
		UnchangedClass?: string,
		AddedClass?: string,
		DeletedClass?: string,
		ChangedClass?: string,
	}

	export interface Widget extends Widget.DiffField.Widget
	{
		options: Options;
		_formatAndDisplayValue: (element: JQuery, value: any)=>void;
		_resolveValueToDisplay: (diffResult: ModelDiffResult)=> any;
		_displayDifferenceType: (diffResult: ModelDiffResult, value: any)=>void;
		_addDifferenceTypeClass: (element: JQuery, diffType: VersionDifferences.DifferenceType)=> void;

	}

	$.widget
	(	'eliza.valueHoldingDiffField',
		$.eliza.diffField,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					UnchangedClass: 'unchanged',
					AddedClass: 'added',
					DeletedClass: 'deleted',
					ChangedClass: 'changed',
				}, widget.options);
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('ValueHolding');
			},
			//#endregion
			//#region _displayValue
			_displayValue: function(diffResult: ModelDiffResult): void
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;
				let value = widget._resolveValueToDisplay(diffResult);
				if (widget._valueIsNull(value))
					widget._displayNull();
				else
				{
					widget._displayDifferenceType(diffResult, value);
				}
			},
			//#endregion

			/**
			Creates the presentation for the DifferenceType and the associated value.
			*/
			_displayDifferenceType: function(diffResult: ModelDiffResult, value: any)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;
				let container = $('<span>');
				element.append(container);
				widget._addDifferenceTypeClass(container, diffResult.DifferenceType);
				widget._formatAndDisplayValue(container, value);
			},

			/**
			Applies the appropriate css name to the element based on the DifferenceType
			but only if showing the revision.
			*/
			_addDifferenceTypeClass: function(element: JQuery, diffType: VersionDifferences.DifferenceType)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				if (options.DiffSide === Declarations.VersionDifferences.DiffSide.Revision)
					switch (diffType)
					{
						case VersionDifferences.DifferenceType.Unchanged:
							element.addClass(options.UnchangedClass);
							break;
						case VersionDifferences.DifferenceType.Changed:
							element.addClass(options.ChangedClass);
							break;
						case VersionDifferences.DifferenceType.Added:
							element.addClass(options.AddedClass);
							break;
						case VersionDifferences.DifferenceType.Removed:
							element.addClass(options.DeletedClass);
							break;
					}
			},

			_reset: function(): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				widget._super();
				widget.element.removeClass(`${options.UnchangedClass} ${options.ChangedClass} ${options.AddedClass} ${options.DeletedClass}`);
			},

			//#region _formatAndDisplayValue
			/**
			Converts the value into content and attaches it to the element.
			Formatting depends on the data type.
			*/
			_formatAndDisplayValue: function(element: JQuery, value: any)
			{
				throw new Error('Must override');
			},
			//#endregion

			/**
			Extracts the value to display from diffResult.
			This class uses Options.DiffSide to select from Original, Revision, and Value.
			*/
			_resolveValueToDisplay: function(diffResult: ModelDiffResult): any
			{
				let widget	= <Widget>this;
				
				return diffResult.getValue(widget.options.DiffSide);
			}
		}
	);

}

interface JQueryElizaNamespace
{
	valueHoldingDiffField: JQueryUI.Widget;
}

interface JQuery
{
	valueHoldingDiffField(...args: any[]):		any;
}


