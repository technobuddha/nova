namespace Widget.DiffProperty
{
/**
	Abstract base class for developing Version Difference widgets associated
	with properties of an entity.

	It is associated with data in the PropertyDifferenceResult class.
*/

	declare type ModelDiffResult = VersionDifferences.PropertyDifferenceResult;

	export interface Options extends Widget.BaseDiffResult.Options
	{
		/**
		Passed to the WidgetMatcher created when creating the child field from the factory.
		Lets the creator of the property to pass along its criteria.
		*/
		FieldStyle?: string;
		FieldOptions?: Widget.BaseDiffResult.Options;
	}

	export interface Widget extends Widget.BaseDiffResult.Widget
	{
		options: Options;
		currentValue: () => ModelDiffResult;
	}

	$.widget
	(	'eliza.diffProperty',
		$.eliza.baseDiffResult,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend({
					FieldStyle: null,
					FieldOptions: null,
				}, widget.options);
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('property');
				if (element.html().length === 0)
					element.html('&nbsp;');
			},
			//#endregion

			//#region setValue
			setValue: function(diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				widget.options.ContainingProperty = diffResult.Property;
				widget._super(diffResult);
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

			//#region _displayValue
			_displayValue: function(diffResult: ModelDiffResult): void
			{
				let widget	= <Widget>this;
				let elementToExtend = widget.element;
				for (let i = 0; i < diffResult.Differences.length; i++)
				{
					if (i > 0)
					{
						let parent = elementToExtend;
						elementToExtend = $('<span>');
						parent.html('&nbsp;-&nbsp;').append(elementToExtend);
					}
					let data = diffResult.Differences[i];
					let matcher = UI.WidgetFactory.createMatcher(widget.options.FieldStyle,
						data.constructor, diffResult.Property);
					widget.createChildAndSetValue(matcher, elementToExtend, widget.options.FieldOptions, data);
				}
			},
			//#endregion
			/**
			Assign defaults for options being passed into the child widget.
			This allows passing down options from parent to child.
			*/
			_prepareChildOptions: function(parentOptions: Options, childOptions: Options, data: VersionDifferences.BaseDifferenceResult)
			{
				let widget = <Widget>this;
				widget._super(parentOptions, childOptions, data);
				if (parentOptions.FieldOptions)
					$.extend(childOptions, parentOptions.FieldOptions);
			},

		}
	);

}

interface JQueryElizaNamespace
{
	diffProperty: JQueryUI.Widget;
}

interface JQuery
{
	diffProperty(...args: any[]):		any;
}

UI.WidgetFactory.defineWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);

