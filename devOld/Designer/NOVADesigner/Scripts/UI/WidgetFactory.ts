namespace UI
{
/* -------------------------------------------------------------------------
	WidgetFactory creates widgets based on criteria. It allows the UI to make
	the decision on which widget should be used base on data and other runtime conditions.

	There are several parts to this system:
	* WidgetFactory - The main class. Use it to register widgets and to find and create
	  those widgets.
	* WidgetFactoryRegistration - A registration made in the WidgetFactory.
	  It knows about the widget constructor function, selection criteria,
	  and how to prepare the options passed in.
	* WidgetSelectionCriteria - Assigned to each registration to describe the rules
	  to match what the user supplies through the WidgetMatcher.
	  If a rule is declared here, the registration is only selected when
	  the widget matcher supplies data for that rule.
	* WidgetMatcher - A dictionary that the library consumer uses to search
	  for the right registration to create.
	* WidgetFactoryResolver - Underlying structure of the WidgetFactory that 
	  makes most of the decisions on how to find and create.
	  You can add custom WidgetFactoryResolvers to handle alternative lookups.
--------------------------------------------------------------------------*/


	/**
	Each WidgetFactory registration can supply a function to update the Options object
	passed into the widget's constructor.
	It uses both a theme name and optional list of strings that are passed into the 
	WidgetFactory's create method to help further clarify what is needed.
	This is a great tool for dependency injection.
	*/
	export declare type OptionsResolverHandler = (optionsToModify: Object, theme: string, matcher?: WidgetMatcher) => void;


	/**
	 * Filter names are used to specify a match between a WidgetFactoryRegistration
	 * and a request in WidgetFactory.create or find.
	*/
	/**
	 * style - A named variation of the widget. Expects a string value.
	 */
	export const StyleWidgetFilter = "style";

	/**
	 * model - The constructor function of a mode, whether class or primitive.
	 */
	export const ModelWidgetFilter = "model";

	/**
	 * property - The property name on an entity (class style model)
	 */
	export const PropertyWidgetFilter = "property";


	/**
	Passed into WidgetFactory.create and find with filter names and values
	that will be compared against the WidgetFactoryRegistration's SelectionCriteria.
	As a rule, if the SelectionCriteria property declares a name, that name must also 
	be included in the WidgetMatcher in order to select that Registration.
	*/
	export type WidgetMatcher = StringDictionary<any>;

	/**
	 * Provides criteria that must match to select the widget.
	 * Associated with the ModelFunctionWidgetFactoryRegistration.
	 * The Factory.create method takes a similar option, WidgetMatcher,
	 * which is passed into scoredMatch here, to determine if the registration
	 * is a match to the create request.
	 */
	export class WidgetSelectionCriteria
	{
		public constructor(criteria: StringDictionary<any>, or?: WidgetSelectionCriteria)
		{
			this.Criteria = _.defaultTo(criteria, {});
			this.Or = _.defaultTo(or, null);
		}

		/**
		Named rules to select the WidgetFactoryRegistration.
		The keys are the rule names, such as "filter", "model" and "property".
		So long as a rule exists here, the WidgetMatcher passed into WidgetFactory.create or find
		must also include that rule name or the registration is not selected.
		The values are matched in one of two ways:
		- If the value is an array, all elements of the array are tried until a match is found.
		  Comparison always uses the === operator.
		- Otherwise, it uses the === between the WidgetMatcher value and this value.
		*/
		public Criteria: StringDictionary<any>;

		/**
		  If assigned and the matchTo options fail to match, try this SelectionCriteria.
		*/
		public Or: WidgetSelectionCriteria;

		/**
		 * Determines matcher's data matches to this registration.
		 * So long as a rule exists here, the WidgetMatcher passed into WidgetFactory.create or find
		 * must also include that rule name or the registration is not selected.
		 * @param registration
		 * @returns 0 when there is no match. Otherwise it is a score of the match based on the number of Criteria
		   defined. The higher the number, the better the score is.
		   This is used to determine the best match amongst several.
		   The highest score is used. If several are highest, the first found is used.
		 */
		public scoredMatch(matcher: WidgetMatcher, registration: WidgetFactoryRegistration): number
		{
			let score = 0;	// no match
			let result = this.checkAgainstMatchTo(matcher, registration);
			if (result)
				score = this.Score;
			if (!result && this.Or)
				score = this.Or.scoredMatch(matcher, registration);
			return score;
		}

		/**
		 * Matches using an AND operator between all that have MatchTo setup.
		 * @param matcher
		 * @param registration
		 */
		protected checkAgainstMatchTo(matcher: WidgetMatcher, registration: WidgetFactoryRegistration): boolean
		{
			for (let key in this.Criteria)
			{
				let value = matcher[key];
				if (value === undefined)
					return false;
				if (this.Criteria[key] instanceof Array)
				{
					let array = <Array<any>>this.Criteria[key];
					let found = false;
					for (let i = 0; i < array.length; i++)
						if (array[i] === value)
						{
							found = true;
							break;
						}
					if (!found)
						return false;
				}
				else if (value !== this.Criteria[key])
					return false;
			}
			return true;
		}

		public static arrayHasElements(array: Array<any>): boolean
		{
			return !_.isNil(array) && array.length !== 0;
		}

		/**
		The score to return when it is a match.
		*/
		public get Score()
		{
			if (this._score)
				return this._score;
			return Object.getOwnPropertyNames(this.Criteria).length;
		}
		private _score: number = null;


	}

	/**
	* The data stored for each registration into the WidgetFactory.
	* There can be multiple for the same widgetConstructorFunction
	* so long as each has differences in selectionCriteria.
	*/
	export class WidgetFactoryRegistration
	{
		public constructor(theme: string, widgetConstructorFunction: Function,
			selectionCriteria: WidgetSelectionCriteria,
			optionsResolver: OptionsResolverHandler)
		{
			if (!widgetConstructorFunction)
				throw new Declarations.ArgumentError('widgetConstructorFunction');
			this.WidgetConstructorFunction = widgetConstructorFunction;
			this.Theme = _.defaultTo(theme, Declarations.ThemeName.Default);
			this.SelectionCriteria = _.defaultTo(selectionCriteria, null);
			this.OptionsResolver = _.defaultTo(optionsResolver, null);
		}

		/**
		The class registered on the jquery object as the constructor 
		for the widget, such as $.eliza.applicationPage.
		*/
		public WidgetConstructorFunction: Function;

		/**
		Theme name, allowing for multiple instances of the same widget,
		one for each theme. If the user did not specify, it is the default theme.
		*/
		public Theme: string;

		/**
		Provides selection criteria that must be met in order to select this registration.
		*/
		public SelectionCriteria: WidgetSelectionCriteria;

		/**
		An optional function to update the Options object passed into the widget's constructor.
		It uses both a theme name and optional list of strings that are passed into the 
		WidgetFactory's create method to help further clarify what is needed.
		This is a great tool for dependency injection.
		*/
		public OptionsResolver: OptionsResolverHandler;

		/**
		 * Creates a widget on element.
		 * @param element
		 * @param options
		 * @param matcher
		 * @returns The Widget instance, already attached to the element.
		 */
		public create(element: JQuery, options: {}, matcher: UI.WidgetMatcher): JQueryUI.WidgetInstance
		{
			let expandedOptions = !_.isNil(options) ? $.extend({}, options) : {};
			if (this.Theme)
				expandedOptions['Theme'] = this.Theme;
			if (this.OptionsResolver)
				this.OptionsResolver(expandedOptions, this.Theme, matcher);
			return new (<any>this.WidgetConstructorFunction)(expandedOptions, element);
		}
	}

	/**
		* Creates widgets based on Widget.BaseDiffResult.Widget.
		* Determines which widget type from the Widget.BaseDiffResult.Widget.$type field.
		*/
	export class WidgetFactory
	{
		constructor(fallback? : WidgetFactory)
		{
			this._fallback = _.defaultTo(fallback, null);
		}
		/**
		Singleton to an instance of DiffResultFactory.
		*/
		public static get Default(): WidgetFactory
		{
			if (!this._default)
			{
				this._default = new WidgetFactory();
			}
			return this._default;
		}
		private static _default = null;

		/**
		WidgetFactories can be stacked. When assigned,
		this WidgetFactory is used by find and create if they 
		fail to find a registration in the current instance.
		*/
		public get Fallback(): WidgetFactory
		{
			return this._fallback;
		}
		private _fallback: WidgetFactory;

		/**
		Storage for the registration maps, by theme. 
		Keys are the themes, including 'Default' for the default theme. 
		Objects host all of the registrations specific to a theme.
		Those Objects also have keys and values:
		Keys are the data type constructor function.
		Values are a list of WidgetFactoryRegistrations.
		*/
		private _themeResolvers: StringDictionary<ThemeWidgetFactoryResolver> = {};	

		private _getThemeResolver(theme?: string): ThemeWidgetFactoryResolver
		{
			theme = WidgetFactory.fixTheme(theme);
			let resolver = this._themeResolvers[theme];
			if (resolver === undefined)
			{
				resolver = this._themeResolvers[theme] = new ThemeWidgetFactoryResolver(theme);
				this.registerResolver(resolver);
			}
			return resolver;
		}

		/**
			* Each class should register itself in this.
			* @param widgetConstructorFunction - The class registered on the jquery object as the constructor 
				for the widget, such as $.eliza.applicationPage.
			* @param theme - Theme name, allowing for multiple instances of the same widget,
				one for each theme. If the user did not specify, it is the default theme.
		    * @param selectionCriteria - Criteria that must match to select this registration.
			* @optionsResolver - An optional function to update the Options object passed into the widget's constructor.
				It uses both a theme name and optional list of strings that are passed into the 
				WidgetFactory's create method to help further clarify what is needed.
				This is a great tool for dependency injection.
		*/
		public register(widgetConstructorFunction: Function,
			theme?: string, selectionCriteria?: WidgetSelectionCriteria,
			optionsResolver?: OptionsResolverHandler)
		{
			theme = WidgetFactory.fixTheme(theme);
			let resolver = this._getThemeResolver(theme);

			resolver.register(widgetConstructorFunction, theme, selectionCriteria, optionsResolver);
		}

		/**
			* Defines a registration that associates a model with the selection criteria.
			* @param widgetConstructorFunction - The class registered on the jquery object as the constructor 
				for the widget, such as $.eliza.applicationPage.
			* @param theme - Theme name, allowing for multiple instances of the same widget,
				one for each theme. If the user did not specify, it is the default theme.
		    * @param modelFunctionConstructor - The function constructor for the model.
		       This will become the 'model' filter on the selectionCriteria.
		    * @param selectionCriteria - Criteria that must match to select this registration.
			* @optionsResolver - An optional function to update the Options object passed into the widget's constructor.
				It uses both a theme name and optional list of strings that are passed into the 
				WidgetFactory's create method to help further clarify what is needed.
				This is a great tool for dependency injection.
			*/
		public registerWithModel(widgetConstructorFunction: Function,
			theme: string, modelFunctionConstructor :Function, 
			selectionCriteria?: WidgetSelectionCriteria, optionsResolver?: OptionsResolverHandler)
		{
			selectionCriteria = _.defaultTo(selectionCriteria, new UI.WidgetSelectionCriteria({}));
			selectionCriteria.Criteria[UI.ModelWidgetFilter] = modelFunctionConstructor;
			this.register(widgetConstructorFunction, theme, selectionCriteria, optionsResolver);
		}
				
		/**
			* Each class should register itself in this.
			* A wrapper around WidgetFactory.Default.register.
			* @param widgetConstructorFunction - The class registered on the jquery object as the constructor 
				for the widget, such as $.eliza.applicationPage.
			* @param theme - Theme name, allowing for multiple instances of the same widget,
				one for each theme. If the user did not specify, it is the default theme.
		    * @param selectionCriteria - Criteria that must match to select this registration.
			* @optionsResolver - An optional function to update the Options object passed into the widget's constructor.
				It uses both a theme name and optional list of strings that are passed into the 
				WidgetFactory's create method to help further clarify what is needed.
				This is a great tool for dependency injection.
			*/
		public static define(widgetConstructorFunction: Function,
			theme?: string, selectionCriteria?: WidgetSelectionCriteria, optionsResolver?: OptionsResolverHandler)
		{
			WidgetFactory.Default.register(widgetConstructorFunction, theme, selectionCriteria, optionsResolver);
		}
		
		/**
			* Defines a registration that associates a model with the selection criteria.
			* A wrapper around WidgetFactory.Default.register.
			* @param widgetConstructorFunction - The class registered on the jquery object as the constructor 
				for the widget, such as $.eliza.applicationPage.
			* @param theme - Theme name, allowing for multiple instances of the same widget,
				one for each theme. If the user did not specify, it is the default theme.
		    * @param modelFunctionConstructor - The function constructor for the model.
		       This will become the 'model' filter on the selectionCriteria.
		    * @param selectionCriteria - Criteria that must match to select this registration.
			* @optionsResolver - An optional function to update the Options object passed into the widget's constructor.
				It uses both a theme name and optional list of strings that are passed into the 
				WidgetFactory's create method to help further clarify what is needed.
				This is a great tool for dependency injection.
			*/
		public static defineWithModel(widgetConstructorFunction: Function,
			theme: string, modelFunctionConstructor :Function, 
			selectionCriteria?: WidgetSelectionCriteria, optionsResolver?: OptionsResolverHandler)
		{
			WidgetFactory.Default.registerWithModel(widgetConstructorFunction, theme, 
				modelFunctionConstructor, selectionCriteria, optionsResolver);
		}
		
/**
		Resolvers hold a list of registrations. They can find the best match and create the found registration.
		The default register() method populates this with ThemeWidgetFactoryResolver for each theme.
		Custom resolvers can be added too.
*/
		private _resolvers: Array<BaseWidgetFactoryResolver<WidgetFactoryRegistration>>;

		/**
			* Registers a CustomWidgetFactoryResolver.
			* @param handler - Class that handles widget creation.
			*/
		public registerResolver(resolver: BaseWidgetFactoryResolver<WidgetFactoryRegistration>)
		{
			if (!this._resolvers)
				this._resolvers = new Array<BaseWidgetFactoryResolver<WidgetFactoryRegistration>>();
			this._resolvers.push(resolver);
		}

		/**
			* Each class should register itself in this.
			* A wrapper around WidgetFactory.Default.registerResolver.
			* @param resolver - Class that handles widget creation.
			*/
		public static defineResolver(resolver: BaseWidgetFactoryResolver<WidgetFactoryRegistration>)
		{
			WidgetFactory.Default.registerResolver(resolver);
		}

		/**
		 * Utility to ensure the matcher is setup.
		 * @param matcher
		 */
		public static assertMatcher(matcher: WidgetMatcher): void
		{
			if (_.isNil(matcher) || Object.getOwnPropertyNames(matcher).length === 0)
				throw new Declarations.ArgumentError('matcher required with at least 1 filter');
		}

		/**
		 * Utility to replace a null theme name with the default.
		 * @param theme
		 */
		public static fixTheme(theme: string): string
		{
			return _.defaultTo(theme, Declarations.ThemeName.Default);
		}

		/**
		 * Utility to prepare a WidgetMatcher with style, model, and or property.
		 * @param style
		 * @param model
		 * @param property
		 */
		public static createMatcher(style: string, model?: Function, property?: string)
		{
			let matcher: WidgetMatcher = {};
			if (style)
				matcher[StyleWidgetFilter] = style;
			if (model)
				matcher[ModelWidgetFilter] = model;
			if (property)
				matcher[PropertyWidgetFilter] = property;
			return matcher;
		}

		/**
		 * Utility to prepare a WidgetSelectionCriteria with style, model, and or property.
		 * @param style
		 * @param model
		 * @param property
		 */
		public static createSelectionCriteria(style: string|string[], model?: Function|Function[], property?: string|string[])
		{
			let matcher = new WidgetSelectionCriteria(null);
			if (style)
				matcher.Criteria[StyleWidgetFilter] = style;
			if (model)
				matcher.Criteria[ModelWidgetFilter] = model;
			if (property)
				matcher.Criteria[PropertyWidgetFilter] = property;
			return matcher;
		}

		/**
			* Finds the WidgetFactoryRegistration based on the themes and matcher criteria.
			* @param requestedThemes - the possible Themes to match. It finds the first theme that matches. If null,
			it uses the default theme.
		    * @param matcher - Supplies details about the containg widget, including entity and property,
		      that help find the correct registration amongst several that match to the data and theme criteria.
			* @returns The widget instance
			*/
		public find(requestedThemes: Array<string>, matcher: WidgetMatcher): WidgetFactoryRegistration
		{
			WidgetFactory.assertMatcher(matcher);

			requestedThemes = _.defaultTo(requestedThemes, [Declarations.ThemeName.Default]);

			for (let i = 0; i < requestedThemes.length; i++)
			{
				if (this._resolvers)
					for (let j = 0; j < this._resolvers.length; j++)
					{
						let registration = this._resolvers[j].find(this, requestedThemes[i], matcher);
						if (registration)
							return registration;
					}

			}
			if (this._fallback)
				return this._fallback.find(requestedThemes, matcher);
			return null;
		}

		/**
			* Creates the widget attached to the element based on the registration found
		      using the requestedThemes and matcher as criteria.
			* @param element - The jquery element that will get this widget.
			* @param options - any options to pass into the widget initially.
			* @param requestedThemes - the possible Themes to match. It finds the first theme that matches. If null,
			it uses the default theme.
		    * @param matcher - Supplies details about the containg widget, including entity and property,
		      that help find the correct registration amongst several that match to the data and theme criteria.
			* @returns The widget instance
			*/
		public create(element: JQuery, options: {}, requestedThemes: Array<string>, 
			matcher: WidgetMatcher): JQueryUI.WidgetInstance
		{
		// NOTE: While create and find are very similar, the last step - creating the registration -
		// is the essential difference. The resolver.create function allows the resolver to perform
		// additional work on the instance created by registration.create.
		// Point is: don't try to refactor this to use find unless you handle that issue.

			WidgetFactory.assertMatcher(matcher);

			requestedThemes = _.defaultTo(requestedThemes, [Declarations.ThemeName.Default]);

			for (let i = 0; i < requestedThemes.length; i++)
			{
				if (this._resolvers)
					for (let j = 0; j < this._resolvers.length; j++)
					{
						let widget = this._resolvers[j].create(this, element, options, requestedThemes[i], matcher);
						if (widget)
							return widget;
					}

			}
			if (this._fallback)
				return this._fallback.create(element, options, requestedThemes, matcher);
			throw new Declarations.ConfigurationError(`Could not find a matching WidgetFactoryRegistration in the WidgetFactory within these themes: ${requestedThemes.join('; ')}.`);
		}

	}

	/**
		* Register these handlers when the class maps to multiple type names,
		and those type names are not predictable. For example, DiffEntity
		supports numerous entity types.
		These are called if the registered type map fails to find a match.
		*/
	export abstract class BaseWidgetFactoryResolver<T extends WidgetFactoryRegistration>
	{

		/**
		List of registrations.
		*/
		private _registrations = new Array<T>();

		protected addRegistration(registration: T)
		{
			this._registrations.push(registration);
		}

		/**
		 * Registers a widget with this Resolver. There can be multiple
		registrations for the same widget so long as selectionCriteria varies. 
		 * @param widgetConstructorFunction
		 * @param theme
		 * @param selectionCriteria
		 * @param optionsResolver
		 */
		public register(widgetConstructorFunction: Function, 
			theme: string, selectionCriteria: UI.WidgetSelectionCriteria, optionsResolver?: UI.OptionsResolverHandler)
		{
			this.addRegistration(<T>new WidgetFactoryRegistration(
				theme, widgetConstructorFunction, selectionCriteria, optionsResolver));
		}


		/**
			* Finds the factory registration that matches the criteria.
			* If not, it returns null
			* @param theme - the theme that must match.
		    * @param matcher - Supplies details about the containg widget, including entity and property,
		      that help find the correct registration amongst several that match to the data and theme criteria.
		    * @returns the widget instance creator or null if this resolver could not handle the inputs.
			*/
		public abstract find(sourceFactory: WidgetFactory, theme: string, matcher: WidgetMatcher): T;

		/**
		 * Finds and returns the best matching registration.
		 * @param theme
		 * @param matcher
		 * @param registrationFilter - option function that is used to filter registration records
		   before trying the matcher. If it returns false, that registration is excluded.
		 * @returns The Widget instance, already attached to the element. If no match, it returns null.
		 */
		public findBest(theme: string, matcher: UI.WidgetMatcher, 
			 registrationFilter?: (registration: T)=> boolean): T
		{
			let bestRegistration: T = null;
			let bestScore = 0;
			for (let i = 0; i < this._registrations.length; i++)
			{
				let registration = this._registrations[i];
				if (registration.Theme !== theme)
					continue;
				if (registrationFilter && !registrationFilter(registration))
					continue;
				if (registration.SelectionCriteria && registration.SelectionCriteria.Score > 0)
				{
					let score = registration.SelectionCriteria.scoredMatch(matcher, registration);
					if (score > bestScore)
					{
						bestRegistration = registration;
						bestScore = score;
					}
				}
				else if (!bestRegistration)
				{
					bestRegistration = registration;
					bestScore = 1;
				}
			}
			return bestRegistration;
		}

		/**
			* Determines if the theme and matcher match to a registration.
		    * If so, it creates the widget on the element for that registration.
			* If not, it returns null.
			* @param element - The element to receive the widget.
			* @param options - any options to pass into the widget initially.
			* @param theme - requested theme.
		    * @param matcher - Supplies details about the containg widget, including entity and property,
		      that help find the correct registration amongst several that match to the data and theme criteria.
		    * @returns the widget instance creator or null if this resolver could not handle the inputs.
			*/
		public create(sourceFactory: WidgetFactory, 
			element: JQuery, options: {}, theme: string, matcher: WidgetMatcher): JQueryUI.WidgetInstance
		{
			let registration = this.find(sourceFactory, theme, matcher);
			if (registration)
				return registration.create(element, options, matcher);
			return null;
		}

	}

	/**
	 * WidgetFactoryResolver used with EntityFunctionWidgetFactoryResolvers.
	 */
	export class ThemeWidgetFactoryResolver extends BaseWidgetFactoryResolver<WidgetFactoryRegistration>
	{
		public constructor(theme: string)
		{
			super();
			this.Theme = theme;
		}
		public Theme: string;

	/**
		* Finds the factory registration that matches the criteria.
		* If not, it returns null
		* @param requestedThemes - the possible Themes to match. It finds the first theme that matches. If no match,
		it uses the default theme.
		* @param matcher - Supplies details about the containg widget, including entity and property,
		    that help find the correct registration amongst several that match to the data and theme criteria.
		* @returns the widget instance creator or null if this resolver could not handle the inputs.
		*/
		public find(sourceFactory: WidgetFactory, theme: string, matcher: WidgetMatcher): WidgetFactoryRegistration
		{
			if (theme === this.Theme)
			{
				return this.findBest(theme, matcher);
			}
			return null;
		}

	}

}