namespace Views.DiffResults.BaseEntity
{
/**
	Abstract base class for developing Views for diffEntities.

	It is associated with data in the EntityDifferenceResult class.

	Subclasses should be specific to the entity type specified
	in the EntityDifferenceResult.EntityName field.
	For example, it will create the presentation for a specific module component.
*/
	export abstract class View<TWidget extends Widget.DiffEntity.Widget>
		implements IView<VersionDifferences.EntityDifferenceResult, TWidget>
	{
		public get ParentEntity(): JQuery
		{
			return this._parentEntity;
		}
		private _parentEntity: JQuery;

		protected get Widget(): TWidget
		{
			return this._widget;
		}
		private _widget: TWidget;

		protected get DiffSide(): Declarations.VersionDifferences.DiffSide
		{
			return this.Widget.options.DiffSide;
		}

		/**
		  As each child widget is created, it will be added here.
		 Child widgets have an associated key which must be the property name
		 if the child widget is a DiffProperty.
		  Hookup using attachChildWidget();
		*/
		protected ChildWidgets: StringDictionary<Widget.BaseWithFactory.Widget> = null;

		/**
		The widget will notify it to initialize.
		*/
		public init(widget: TWidget, parentElement: JQuery)
		{
			if (!widget)
				throw new Declarations.ArgumentError('widget');
			this._widget = widget;
			this._parentEntity = _.defaultTo(parentElement, widget.element);
			this._parentEntity.addClass('view');
		}

		/**
		Creates the HTML, except for showing the data itself,
		attached to the parent element.
		Usually called from the Widget's create method.
		*/
		public create(): void
		{
			let contentWrapper = this.createContentWrapper();
			this.createContent(contentWrapper);
		}


		/**
		 * Creates the content immediately below the parent
		   all the way down to the "content" tag which is returned.
		 * @param element
		 */
		protected createContentWrapper() : JQuery
		{
			return this.ParentEntity;
		}

		/**
		 * Adds the component specific content under the parent entity.
		 * @param parentEntity
		 */
		protected abstract createContent(parentEntity: JQuery);

		/**
		Allows destruction if needed.
		Usually called from the Widget's destroy method.
		*/
		public destroy(): void
		{
			this._widget = null;
			this._parentEntity = null;
			this.ChildWidgets = null;
		}

		/**
		 * Lets the view capture child widgets as they are created.
		 * @param childWidget
		 * @param key - When the child is a DiffProperty, pass the property name as the key.
		 */
		public attachChildWidget(childWidget: Widget.BaseWithFactory.Widget, key?: string)
		{
			if (key)
			{
				key = key.toLowerCase();
				if (!this.ChildWidgets)
					this.ChildWidgets = {};
				this.ChildWidgets[key] = <Widget.BaseWithFactory.Widget>childWidget;
			}
		}
		
		/**
		 * Gets the element associated with the child widget that was previously registered.
		 * @param key
		 */
		public getChildWidget(key: string): Widget.BaseWithFactory.Widget
		{
			key = key.toLowerCase();
			if (this.ChildWidgets && this.ChildWidgets[key])
				return this.ChildWidgets[key];
			return null;
		}

		/**
		 * Gets the element associated with the child widget that was previously registered.
		 * @param key
		 */
		public getChildElement(key: string): JQuery
		{
			key = key.toLowerCase();
			if (this.ChildWidgets && this.ChildWidgets[key])
				return this.ChildWidgets[key].element;
			return null;
		}

		/**
		Tells the view to start fresh. Remove the current content
		and call create again.
		*/
		public recreate(): void
		{
			this.ParentEntity.empty();
			this.create();
		}

		/**
		Provides the entire entity or model from which to update the HTML.
		Usually setPropertyValue updates individual property values while
		this lets visuals that depend on other data to happen.
		*/
		public displayValue(model: any): void
		{
		}

		/**
		Updates the HTML to reflect the data for a given property.
		Generally you will create properties that wrap around this function.
		*/
		public setPropertyValue(propertyName: string, propertyValue: any)
		{
			let key = propertyName.toLowerCase();
			if (this.ChildWidgets && this.ChildWidgets[key])
				this.ChildWidgets[key.toLowerCase()].setValue(propertyValue);
		}

		public getValue(propertyName: string, propertyDiffResult: VersionDifferences.PropertyDifferenceResult): any
		{
			return propertyDiffResult.getValue(this.DiffSide);
		}

		/**
		Combines the _createChild and setValue operations
		*/
		public createChildPropertyWidget(propertyValue: VersionDifferences.BaseDifferenceResult, 
			extendElement: JQuery, childOptions?: Widget.DiffProperty.Options,
				matcher?: UI.WidgetMatcher): Widget.BaseDiffResult.Widget
		{				
			if (!matcher)
				matcher = {};
			let parentOptions = this.Widget.options;
			if (!matcher[UI.ModelWidgetFilter])
				matcher[UI.ModelWidgetFilter] = propertyValue.constructor;
			return <Widget.BaseDiffResult.Widget>this.Widget.createChildAndSetValue(matcher, extendElement, childOptions, propertyValue);
		}


		/**
		Creates the HTML to represent no entity was supplied.
		*/
		public displayNullEntity()
		{
			this.ParentEntity.empty();
			this.ParentEntity.append($('<div>').addClass('emptyView').html(this.getNullEntityHtml()));
		}

		/**
		 * HTML to use in the empty view's content.
		 */
		protected getNullEntityHtml(): string
		{
			return '&nbsp;'
		}

	}
}


