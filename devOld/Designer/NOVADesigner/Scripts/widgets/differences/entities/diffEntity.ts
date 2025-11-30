namespace Widget.DiffEntity
{
/**
	Abstract base class for developing Version Difference widgets associated
	with an entity.

	It is associated with data in the EntityDifferenceResult class.
	EntityDifferenceResult respresents all entity types by defining the type name
	in its EntityName property. As a result, the WidgetFactory cannot map
	the DifferenceResult type to entity specific subclasses of DiffEntity.
	The WidgetFactory uses a CustomWidgetFactoryResolver, EntityDiffResultFactoryResolver,
	to support EntityDifferenceResult.
	EntityDiffResultFactoryResolver requires that each entity type is registered
	with its mapping to the DiffEntity widget it uses.
*/

	declare type ModelDiffResult = VersionDifferences.EntityDifferenceResult;

	export interface Options extends Widget.BaseDiffResult.Options
	{
/**
		The entity name found on the EntityDifferenceResult supplied in SetValue.
*/
		EntityName?: string;
/**
		Handles the display of content. It is much like a view in MVC
		while the widget is much like the controller.
		It should be assigned in the widget's constructor so that it is ready for
		the widget.create function to use.
		Usually the entity registers an OptionResolver function to assign this 
		in a dependency injection style.
*/
		View?: Views.IView<VersionDifferences.EntityDifferenceResult, Widget.DiffEntity.Widget>
	}

	export interface Widget extends Widget.BaseDiffResult.Widget
	{
		options: Options;
		_defaultView: () => Views.IView<VersionDifferences.EntityDifferenceResult, Widget.DiffEntity.Widget>;
		currentValue: () => ModelDiffResult;
		appendChildren: (diffResults: ModelDiffResult) => void;
	}

	$.widget
	(	'eliza.diffEntity',
		$.eliza.baseDiffResult,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					EntityName: null,
					View: null
				}, widget.options);

				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element.addClass('Entity');
				if (!options.View)
					options.View = widget._defaultView();
				options.View.init(this, element);
				options.View.create();
			},
			//#endregion

			_defaultView: function(): Views.IView<VersionDifferences.EntityDifferenceResult, Widget.DiffEntity.Widget>
			{
				throw new Error('Must override');
			},

			//#region setValue
			setValue: function(diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				let options	= widget.options;
				options.ContainingEntity = !_.isNil(diffResult) && diffResult.constructor ? diffResult.constructor : null;
				options.ContainingProperty = null;
				options.EntityName = !_.isNil(diffResult) ? diffResult.EntityName : null;
				widget._super(diffResult);
				//if (options.TableHostElement)
				//	widget.appendChildren(options.TableHostElement, diffResult);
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
			_displayValue: function(diffResult: VersionDifferences.EntityDifferenceResult): void
			{
				let widget = <Widget>this;
				let view = widget.options.View;
				if (diffResult.PropertyDifferenceResults)
					for (let i = 0; i < diffResult.PropertyDifferenceResults.length; i++)
					{
						let childDiffResult = diffResult.PropertyDifferenceResults[i];
						if (childDiffResult instanceof VersionDifferences.PropertyDifferenceResult)
						{
							let propertyDiffResult = <VersionDifferences.PropertyDifferenceResult>childDiffResult;
							view.setPropertyValue(propertyDiffResult.Property, propertyDiffResult);
						}
					}
				view.displayValue(diffResult);
			},
			//#endregion

			//#region _displayNull
			_displayNull: function(): void
			{
				let widget = <Widget>this;
				widget.options.View.displayNullEntity();
			},
			//#endregion

			/**
			Container should call this after it sets the value, to append all children
			*/
			appendChildren: function(diffResults: ModelDiffResult): void
			{
				let widget = <Widget>this;
				let children = diffResults.getChildrenDifferenceResults();
				if (children)
					for (let i = 0; i < children.length; i++)
					{
						let child = children[i];
						let tr = $('<tr>');
						widget.options.TableHostElement.append(tr);
						widget.createChildAndSetValue(UI.WidgetFactory.createMatcher(null, child.constructor),
							tr,
							{
							},
							child);
					}
			},

		}
	);

	/**
	 * The name of a key in WidgetSelectionCriteria and WidgetMatcher
	   whose data is the Entity name from the EntityDiffResult class.
	 */
	export const EntityNameWidgetFilter = "entityname";

	/**
	 * Supports the EntityDifferenceResult class, using its EntityName field to select
	   the DiffEntity widget class.
	   Each entity class should register itself with the define function.
	 */
	export class EntityDiffResultFactoryResolver extends UI.BaseWidgetFactoryResolver<UI.WidgetFactoryRegistration>
	{
		/**
		Singleton to an instance of EntityDiffResultFactoryResolver.
		*/
		public static get Default(): EntityDiffResultFactoryResolver
		{
			if (!this._default)
			{
				this._default = new EntityDiffResultFactoryResolver();
			}
			return this._default;
		}
		private static _default = null;

		/**
		 * Utility to prepare a WidgetMatcher with style and entity name.
		 * @param style
		 * @param model
		 * @param property
		 */
		public static createMatcher(style: string, entityName: string)
		{
			let matcher: UI.WidgetMatcher = {};
			if (style)
				matcher[UI.StyleWidgetFilter] = style;
			if (entityName)
				matcher[EntityNameWidgetFilter] = entityName;
			return matcher;
		}


		/**
		 * Static implementation of register that adds to EntityDiffResultFactoryResolver.Default.
		 * @param entityName
		 * @param theme
		 * @param widgetConstructorFunction
		 * @param filters
		 */
		public registerWithEntityName(widgetConstructorFunction: Function, 
			theme: string, entityName: string, selectionCriteria?: UI.WidgetSelectionCriteria,
			optionsResolver?: UI.OptionsResolverHandler)
		{
			selectionCriteria = _.defaultTo(selectionCriteria, new UI.WidgetSelectionCriteria({}));
			selectionCriteria.Criteria[EntityNameWidgetFilter] = entityName;
			this.register(widgetConstructorFunction, theme, selectionCriteria, optionsResolver);
		}

		/**
		 * Static implementation of register that adds to EntityDiffResultFactoryResolver.Default.
		 * @param entityName
		 * @param theme
		 * @param widgetConstructorFunction
		 * @param filters
		 */
		public static define(widgetConstructorFunction: Function, 
			theme: string, entityName: string, selectionCriteria?: UI.WidgetSelectionCriteria,
			optionsResolver?: UI.OptionsResolverHandler)
		{
			EntityDiffResultFactoryResolver.Default.registerWithEntityName(
				widgetConstructorFunction, theme, entityName, selectionCriteria, optionsResolver);
		}

		/**
			* Finds the registration associated with the criteria.
			* @param theme - the Theme to match. 
		    * @param matcher - Supplies details about the containg widget, including entity and property,
		      that help find the correct registration amongst several that match to the data and theme criteria.
			*/
		public find(sourceFactory: UI.WidgetFactory, theme: string, matcher: UI.WidgetMatcher): UI.WidgetFactoryRegistration
		{
			UI.WidgetFactory.assertMatcher(matcher);

			theme = UI.WidgetFactory.fixTheme(theme);
			return this.findBest(theme, matcher, null);

		}

	}

}

interface JQueryElizaNamespace
{
	diffEntity: JQueryUI.Widget;
}

interface JQuery
{
	diffEntity(...args: any[]):		any;
}


