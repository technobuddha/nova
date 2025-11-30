namespace Views
{
	/**
	A view works together with a widget to handle displaying data.
	An EntityWidget can have several views to control how it displays the same data.
	The Widget doesn't know the details of how the property values are set or retrieved.
	When used, the widget is kind of like an MVC controller, while the view is an MVC view.

	Generally View implementations create properties that match those on the Entity.
	The Widget gets and sets through those properties.
	*/

	export interface IView<TModel, TWidget extends JQueryUI.WidgetInstance>
	{
		/**
		The widget will notify it to initialize.
		If the parentElement is not supplied, it should use widget.element.
		*/
		init(widget: TWidget, parentElement: JQuery);

		/**
		Creates the HTML, except for showing the data itself,
		attached to the parent element.
		Usually called from the Widget's create method.
		*/
		create(): void;

		/**
		Allows destruction if needed.
		Usually called from the Widget's destroy method.
		*/
		destroy(): void;

		/**
		Tells the view to start fresh. Remove the current content
		and call create again.
		*/
		recreate(): void;

		/**
		Provides the entire entity or model from which to update the HTML.
		Usually setPropertyValue updates individual property values while
		this lets visuals that depend on other data to happen.
		*/
		displayValue(model: any): void;

		/**
		Updates the HTML to reflect the data for a given property.
		Generally you will create properties that wrap around this function.
		*/
		setPropertyValue(propertyName: string, propertyValue: any);

		/**
		Creates the HTML to represent no entity was supplied.
		*/
		displayNullEntity();

//--------------------------------------------------------------------------
// This section is a suggestion on how to proceed with editable views

//		/**
//		Generally you will create properties that wrap around this function.
//		Gets the data from the HTML for the given property.
//		*/
//		getValue(propertyName: string): any;
//
//		/**
//		Asks the view to validate either the specified property or
//		if null, all properties.
//		This validation formatting specific. The Widget handles business logic validation
//		and calls validationError to report a property specific error.
//		@returns true if all properties have no formatting errors.
//		*/
//		validate(propertyName?: string): boolean;
//
//		/**
//		Call when the widget has run its own validation and reports a validation error
//		on the specified property or to the entire entity if propertyName is null.
//		@param errorMessage - Can contain HTML.
//		*/
//		validationError(propertyName: string, errorMessage: string);
//
//		/**
//		The widget uses this to remove all validation errors from the specified property
//		or the entire entity if propertyName is null.
//		*/
//		clearError(propertyName: string);
	}
}