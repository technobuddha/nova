/// <reference path="../../Declarations.ts" />
/// <reference path="../../IType.ts" />
/// <reference path="../../Member Metadata.ts" />
/// <reference path="../../IIdentity.ts" />
/// <reference path="../../Nodes/INode.ts" />
/// <reference path="../../Nodes/INodeContext.ts" />
/// <reference path="IOptions.ts" />
/// <reference path="IElementState.ts" />

namespace viewSOC
{
	/**
	 * The type name associated with the IView interface.
	 */
	export const InterfaceID_IView = "IView";

	/**
	The most basic representation of a View.
	It knows how to create the element and clean itself up.
	*/
	export interface IView extends INode
	{
		/**
		The ID to use on the element. 
		Child elements created by this view may be based on this, such as this.ElementID + "_Field1".
		This value will be prefixed with Context.IDPrefix.
		*/
		ElementID: String;

		/**
		Reference to the element created
		*/
		Element: JQuery;

		/**
		Reference to the ViewContext.
		*/
		Context: IViewContext<IView>;

		/**
		Creates the jquery element.
		If this class implements IModelView, CreateElement does not deal with data. 
		It sets up placeholders or widgets to which the setValue() function will update.
		*/
		create(): JQuery;

		/**
		Clean up when the element is deleted from DOM.
		*/
		destroy(): void;
	}
	InterfaceInfo.define(null, InterfaceID_IView, null);

	/**
	 * The View is attached to an element using this as the key.
	 */
	export const DataKey_HostView = 'HostView';

	/**
	 * A class to host static methods associated with View management.
	 */
	export class ViewUtilities
	{
		/**
		 * Gets the View that hosts this element.
		 * @param element
		 * @param searchUp - When true, if the element does not contain a view, search up the
		 * HTML tree until the containing view is found. Defaults to false.
		 * @return the view or null if not found.
		 */
		public static getView(element: JQuery, searchUp?: boolean): IView
		{
			if (element.data(DataKey_HostView) !== undefined)
				return <IView> element.data(DataKey_HostView);
			else if (searchUp && element.parent())
				return ViewUtilities.getView(element.parent(), true);	//!!RECURSION
			else
				return null;
		}

		/**
		 * Used by IView implementations to attach the view object to the data on the element.
		 * Use getView to retrieve the same view from the element.
		 * @param element
		 * @param view
		 */
		public static attachView(element: JQuery, view: IView)
		{
			let current = element.data(DataKey_HostView);
			if (current === undefined)
			{
				element.data(DataKey_HostView, view);
			}
			else if (current !== view)
				throw new ArgumentError('Element already has a View.');
		}

		public static hasView(element: JQuery, view: IView) : boolean
		{
			let current = element.data(DataKey_HostView);
			if (current === undefined)
			{
				return false;
			}
			else if (current === view)
				return true;
			throw new ArgumentError('Element already has a View.');
		}
	}

	/**
	 * Implementation of a View.
	 * Base class that includes ElementState and Options features.
	 */
	export abstract class View extends Node implements IView, IElementState, IOptionsContainer
	{
		/**
		 * Constructor 
		 * @param id
		 * @param parent
		 * @param context - Only use if the parent is null and you want to override the default context.
		 * It will be used verbatim, not cloned.
		 */
		constructor(id?: string, parent?: IView, context?: IViewContext<IView>)
		{
			super(id, parent);

			this._element = null;
			this._context = null;	// context ? context : this.prepareContext(parent);
			this._preliminaryContext = _.defaultTo(context, parent ? parent.Context : null);
			this._elementID = null;
		}

		/**
		The ID to use on the element. 
		Child elements created by this view may be based on this, such as this.ElementID + "_Field1".
		This value will be prefixed with Context.IDPrefix.
		The value defaults to the id supplied in the constructor, but "fixed" to deal with illegal characters.
		*/
		public get ElementID(): string
		{
			if (!this._elementID)
				this._elementID = this.Context.getElementID(this, this.ID, true);
			return this._elementID;
		}
		public set ElementID(value: string)
		{
			this._elementID = value;
		}
		private _elementID: string;

		/**
		Reference to the element created
		*/
		public get Element(): JQuery
		{
			return this._element;
		}
		private _element: JQuery;

		/**
		Reference to the ViewContext.
		*/
		public get Context(): IViewContext<IView>
		{
			this.resolveContext();
			return this._context;
		}
		protected _context: IViewContext<IView>

		/**
		Creates the jquery element.
		If this class implements IModelView, CreateElement does not deal with data. 
		It sets up placeholders or widgets to which the setValue() function will update.
		*/
		public create(): JQuery
		{
			this.resolveContext();
			this._element = this.createElement(this.ElementID);
			ViewUtilities.attachView(this._element, this);
			this.attachToElement(this._element);
			return this._element;
		}

		/**
		 * Constructs the jquery representing the HTML, events, and scripts for this element.
		 * @param elementID -Expected to assign the ID of at least one element to the elementID.
		 * With multiple child elements, they may have their IDs based on the elementID.
		 */
		protected abstract createElement(elementID: string): JQuery;

		/**
		 * Performs additional work on the Element that is relevant to the View class,
		 * such as managing traditional DOM events.
		 * @param element
		 */
		protected attachToElement(element: JQuery)
		{
		}

//#region Context Creation
		/**
		 * The Context is late bound by a call here.
			The Context is used to populate many fields. It needs to be resolved
			after the constructor finishes, because subclasses depend on setting up their fields first.
		 */
		protected resolveContext()
		{
			if (!this._context)
			{
				this._context = this.prepareContext();
			}
		}

		/**
		When this is assigned, _context is not yet prepared. 
		*/
		private _preliminaryContext: IViewContext<IView>;


		/**
		 * Returns the value that will be used in the Context property.
		 * It normally is a clone of the parents, allowing for modification without impacting the ancestor.
		 * If there is none supplied, it creates one.
		 * @param parent
		 */
		protected prepareContext()
		{
			return this._preliminaryContext ? this.createContextFromParent(this._preliminaryContext): this.createContext(null);
		}

		/**
		 * Creates a clone of the initialContext and cleans it up as needed.
		 * @param initialContext
		 */
		protected createContextFromParent(parentContext: IViewContext<IView>): IViewContext<IView>
		{
			let newContext = this.createContext(parentContext);
			newContext.IDPrefix = this.resolveIDPrefix(parentContext.IDPrefix);
			this.fillBusinessLogicRules(parentContext, newContext.BusinessLogicRules);
			this.fillPresentationRules(parentContext, newContext.PresentationRules);
			return newContext;
		}

		/**
		 * Returns the ID prefix to use on this ViewContext.
		 * @param parentIDPrefix - The  IDPrefix from the parent.
		 */
		protected resolveIDPrefix(parentIDPrefix: string): string
		{
			return parentIDPrefix;
		}

		/**
		 * Populates the list of Business Logic Rules on this class.
		 * Because of ViewContext inheritence, it does not need to copy the existing list.
		 * It is used when a subset of the parent is needed. For example,
		 * a PropertyView will find the specific PropertyBusinessLogicRules from the parent's list
		 * and assign that. This way, child views will start by searching the PropertyBusinessLogicRules,
		 * not the top level list of rules.
		 * @param businessRules
		 */
		protected fillBusinessLogicRules(parentContext: IViewContext<IView>, businessLogicRules: List<IBusinessLogicRule>)
		{
		}

		/**
		 * Populates the list of Presentation Rules on this class.
		 * Because of ViewContext inheritence, it does not need to copy the existing list.
		 * It is used when a subset of the parent is needed. For example,
		 * a PropertyView will find the specific PropertyPresentationRules from the parent's list
		 * and assign that. This way, child views will start by searching the PropertyPresentationRules,
		 * not the top level list of rules.
		 * @param presentationRules
		 */
		protected fillPresentationRules(parentContext: IViewContext<IView>, presentationRules: List<IBusinessLogicRule>)
		{
		}

		/**
		 * Creates a new ViewContext.
		 */
		protected createContext(parent: IViewContext<IView>): IViewContext<IView>
		{
			return new ViewContext(parent);
		}
//#endregion

		/**
		Clean up when the element is deleted from DOM.
		*/
		public destroy(): void
		{
			this._element = null;
			this._context = null;
		}

//#region IElementState

		/**
		 * Classes should return suitable subclasses for ElementStateResolvers.
		 */
		protected createElementStateResolvers(): ElementStateResolvers
		{
			//!!PENDING: Factory support.
			return new ElementStateResolvers();
		}

		/**
		 * Returns the current ElementStateResolver, creating it if needed.
		 */
		protected getElementStateResolvers(): ElementStateResolvers
		{
			if (!this._elementStateResolvers)
				this._elementStateResolvers = this.createElementStateResolvers();
			return this._elementStateResolvers;
		}
		private _elementStateResolvers: ElementStateResolvers;

		/**
		Returns a bitset of the element state. 
		*/
		public getElementStates(): ElementState
		{
			let states = 0;
			let resolvers = this.getElementStateResolvers();
			if (resolvers.getStateValue(ElementState.Disabled, this))
				states = states | ElementState.Disabled;
			if (resolvers.getStateValue(ElementState.Editable, this))
				states = states | ElementState.Editable;
			if (resolvers.getStateValue(ElementState.Focus, this))
				states = states | ElementState.Focus;
			if (resolvers.getStateValue(ElementState.Hidden, this))
				states = states | ElementState.Hidden;
			if (resolvers.getStateValue(ElementState.Inactive, this))
				states = states | ElementState.Inactive;
			return states;
		}

		/**
		  Checks if all members of the bitwise set ‘state’ are set.
			When there are multiple states requested, all must be set to return true.
		@param states
		@return When true, all states requested were set.
		*/
		public hasElementState(states: ElementState): boolean
		{
			let resolvers = this.getElementStateResolvers();
			if ((states && ElementState.Disabled) && !resolvers.getStateValue(ElementState.Disabled, this))
				return false;
			if ((states && ElementState.Editable) && !resolvers.getStateValue(ElementState.Editable, this))
				return false;
			if ((states && ElementState.Focus) && !resolvers.getStateValue(ElementState.Focus, this))
				return false;
			if ((states && ElementState.Hidden) && !resolvers.getStateValue(ElementState.Hidden, this))
				return false;
			if ((states && ElementState.Inactive) && !resolvers.getStateValue(ElementState.Inactive, this))
				return false;
			return true;
		}


//#endregion

//#region IOptionsContainer
		/**
		Access to the Options implementation.
		*/
		public get Options():IOptionsInContainer
		{
			if (!this._options)
			{
				this._options = this.createOptions();
				let match = this.createMatchForOptions();
				if (match)
				{
					let ruleFound = <IOptionsPresentationRule<IOptions>>this.Context.findPresentationRule(match);
					if (ruleFound)
						ruleFound.Options.transfer(this._options);
				}
			}
			return this._options;
		}
		private _options: IOptionsInContainer;

		/**
		 * Creates the IOptions-based class to use as the options.
		 */
		protected createOptions(): IOptionsInContainer
		{
			return new (<any>this.OptionsConstructorFunction)(this);	// or a subclass of OptionsManagerInContainer.
		}

		/**
		The constructor function associated with the Options class to use.
		*/
		protected get OptionsConstructorFunction(): Function
		{
			return OptionsManager;
		}

		/**
		 * Creates a PresentationRuleMatch used to find a OptionsPresentationRule
		 * that is used to override default Options.
		 */
		protected createMatchForOptions(): IdentityMatch
		{
			return new IdentityMatch(OptionsPresentationRule, new ViewTypeInfoMatcher(this));
		}

		/**
		When an option is about to be set, it uses this to determine if it is allowed to be set.
		@return true when the option can be set.
		*/
		public canSetOption(key: string, value: any): boolean
		{
			return true;
		}

		/**
		After an option's value has changed (not just set), this is called to notify
		the container of the change.
		*/
		public optionChanged(key: string, oldValue: any, newValue: any)
		{
		}

//#endregion

	}

	/**
	 * While the base View class has a 3rd parameter, context,
	 * it is not intended for subclasses. It targets the Presentor.
	 */
	export class ViewCreator extends NodeCreator
	{
	}


	ClassInfo.define('viewSOC', View, null, [InterfaceID_IView, InterfaceID_IElementState, InterfaceID_IOptionsContainer], null);
}

interface JQuery
{
	/**
	Gets the view associated with this element (or the first element of a list of elements).
	Use searchUp=true to search up the tree to find the first view containing this element.
	*/
	getView(searchUp?: boolean): viewSOC.IView;
}

namespace JQueryExtensions
{
	//#region instance methods
	$.fn.extend
	(	$,
		{
	/**
	Gets the view associated with this element (or the first element of a list of elements).
	Use searchUp=true to search up the tree to find the first view containing this element.
	*/
			getView: function(searchUp?: boolean)		
			{ 
				let self = <JQuery>this;
				if (self.length)
					return viewSOC.ViewUtilities.getView($(self[0]), searchUp);
				return null;
			}
		}
	);
}