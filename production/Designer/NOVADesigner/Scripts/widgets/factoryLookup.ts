namespace Widget.FactoryLookup
{

/**
	A Widget that performs a lookup in the WidgetFactory to get its content.
*/

	export interface Options extends Widget.BaseWithFactory.Options
	{
/**
		The options object from the parent. Once the child widget is created,
		this is passed to its _prepareChildOptions so it can extract those that
		it likes.
*/				
		ParentOptions?: Options;

/**
		Options specific to the child that you want to set.
*/
		ChildOptions?: Options;

/**
		Criteria passed to the WidgetFactory to help select the right registration.
*/
		Matcher?: UI.WidgetMatcher;

/**
		When assigned, this function is called after the widget is created.
		Its function takes one parameter, the widget that was created.
*/
		OnCreated?: factoryCreatedCallback;
	}

	/**
		Function callback format for the OnCreated property on the options.
	*/
	declare type factoryCreatedCallback = (widget: Widget.BaseWithFactory.Widget)=> void;

	export interface Widget extends Widget.BaseWithFactory.Widget
	{
		options: Options;
		_resolvedWidget: Widget.BaseWithFactory.Widget;
	}

	$.widget
	(	'eliza.factoryLookup',
		$.eliza.baseWithFactory,
		<Widget>
		{
			// Holds the widget retrieved from the factory.
			_resolvedWidget: null,
			//#region options
			options:
			<Options>
			{
				WidgetFactory: UI.WidgetFactory.Default,
				Themes: null,
				ParentOptions: null,
				ChildOptions: null,
				Matcher: null,
				OnCreated: null,
			},
			//#endregion
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();
				UI.WidgetFactory.assertMatcher(options.Matcher);
				let childOptions = $.extend({}, options.ChildOptions);
				if (options.ParentOptions)
				{
					childOptions.ParentOptions = options.ParentOptions;
					widget.options.Theme = options.ParentOptions.Theme;
				}
				widget._resolvedWidget = widget._createChild(options.Matcher, element, _.defaultTo(options.ChildOptions, {}));
				if (options.OnCreated)
					options.OnCreated(widget._resolvedWidget);
			},
			//#endregion
			//#region setValue
			setValue: function(value: any): void
			{
				let widget = <Widget>this;
				if (widget._resolvedWidget)
					widget._resolvedWidget.setValue(value);
			},
			//#endregion

			/**
			Array of theme names to pass into the factory function.
			*/
			_requestedThemes: function(): Array<string>
			{
				let widget = <Widget>this;
				if (widget.options.ParentOptions.Theme !== Declarations.ThemeName.Default)
					return [widget.options.ParentOptions.Theme, Declarations.ThemeName.Default];
				return widget._super();
			},

		}
	);

}

interface JQueryElizaNamespace
{
	factoryLookup: JQueryUI.Widget;
}

interface JQuery
{
	factoryLookup(...args: any[]):		any;
}


