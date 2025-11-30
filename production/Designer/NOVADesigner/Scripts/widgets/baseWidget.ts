namespace Widget.BaseWithFactory
{

/**
	Abstract base class for developing widgets that can create child widgets 
	using the WidgetFactory.
*/


	export interface Options
	{
/**
		The widgetFactory to use when creating children.
		If unspecified, it uses WidgetFactory.Default.
*/
		WidgetFactory?: UI.WidgetFactory;
/**
		The theme name that further defines the presentation that this widget generates.
*/
		Theme?: string;
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
		options: Options;
		setValue: (value: any) => void;
		createChildAndSetValue: (matcher: UI.WidgetMatcher, extendElement: JQuery,
			childOptions: Options, data: VersionDifferences.BaseDifferenceResult)=> Widget.BaseWithFactory.Widget;
		_createChild: (matcher: UI.WidgetMatcher, extendElement: JQuery,
			childOptions?: Options)=> Widget.BaseWithFactory.Widget;
		_prepareChildOptions: (parentOptions: Options, childOptions: Options)=> void;
		_requestedThemes: ()=> Array<string>;
	}

	$.widget
	(	'eliza.baseWithFactory',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				WidgetFactory: UI.WidgetFactory.Default,
				Theme: Declarations.ThemeName.Default,
			},
			//#endregion

			setValue: function(value: any): void
			{
				throw new Error('Not implemented');
			},


			//#region _createChild
			/**
			Creates a widget on extendElement that supports the $type on data.
			Uses the WidgetFactory.
			@param matcher - Required.
			*/
			_createChild: function(matcher: UI.WidgetMatcher, 
				extendElement: JQuery, childOptions?: Options): Widget.BaseWithFactory.Widget
			{
				UI.WidgetFactory.assertMatcher(matcher);

				let widget = <Widget>this;
				let options = widget.options;

				childOptions = _.defaultTo(childOptions, {});
				let parentOptions = _.defaultTo(options['ParentOptions'], widget.options);
				widget._prepareChildOptions(parentOptions, childOptions);	// right now this happens twice. It needs to be before
				let requestedThemes = this._requestedThemes();
				let result = options.WidgetFactory.create(extendElement, childOptions, requestedThemes, matcher);
				if (result instanceof $.eliza.baseWithFactory)
				{
					let parentOptions = _.defaultTo(options['ParentOptions'], widget.options);
					(<Widget.BaseWithFactory.Widget>result)._prepareChildOptions(parentOptions, result.options);
//					(<JQueryUI.WidgetInstance>result)._setOption('Theme', childOptions.Theme);
					return <any>result;
				}
				throw new Declarations.ConfigurationError('Invalid widget class returned');
			},

			/**
			Assign defaults for options being passed into the child widget.
			This allows passing down options from parent to child.
			*/
			_prepareChildOptions: function(parentOptions: Options, childOptions: Options)
			{
				let widget = <Widget>this;
				childOptions.WidgetFactory = parentOptions.WidgetFactory;
				childOptions.Theme = parentOptions.Theme;
			},

			/**
			Array of theme names to pass into the factory function.
			*/
			_requestedThemes: function(): Array<string>
			{
				let widget = <Widget>this;
				return [Declarations.ThemeName.Default];
			},

			/**
			Combines the _createChild and setValue operations
			*/
			createChildAndSetValue: function(matcher: UI.WidgetMatcher, extendElement: JQuery,
				childOptions: Options, data: VersionDifferences.BaseDifferenceResult): Widget.BaseWithFactory.Widget
			{
				let widget = <Widget>this;
				let childWidget = widget._createChild(matcher, extendElement, childOptions);
				if (childWidget)
					childWidget.setValue(data);
				return childWidget;
			}

		}
	);

}

interface JQueryElizaNamespace
{
	baseWithFactory: JQueryUI.Widget;
}

interface JQuery
{
	baseWithFactory(...args: any[]):		any;
}


