/// <reference path="../../Declarations.ts" />
/// <reference path="../../IType.ts" />
/// <reference path="../../IIdentity.ts" />
/// <reference path="../../TypeManager.ts" />
/// <reference path="../../IIdentityMapper.ts" />
/// <reference path="../../Nodes/INode.ts" />
/// <reference path="../../Nodes/INodeContext.ts" />
/// <reference path="../../Nodes/Rules/IRule.ts" />
/// <reference path="../../Nodes/Rules/IRuleWithChildren.ts" />
/// <reference path="../../Nodes/Rules/Business/IBusinessLogicRule.ts" />
/// <reference path="../../Nodes/Rules/Presentation/IPresentationRule.ts" />

namespace viewSOC
{
	/**
	 * The type name associated with the IViewContext interface.
	 */
	export const InterfaceID_IViewContext = "IViewContext";

	/**
	 * The service that generates unique IDs for elements.
	 * This service's value is a function that takes IView and string with the ID Prefix
	 * and returns a string with the new ID.
	 */
	export const Service_ElementIDGenerator = "ElementIDGenerator";

	/**
	 * The service that is used to resolve tokens in TemplateViews.
	 * If not supplied, it uses the default TemplateResolver.resolve.
	 * This is a function that must match the TemplateResolverFunction declaration.
	 */
	export const Service_TemplateResolver = "TemplateResolver";

	/**
	Nodes - especially Views - need access to a variety of information
	which is supplied through IViewContext objects.
	*/
	export interface IViewContext<T extends IView> extends INodeContext<T>
	{
		Parent: IViewContext<T>;

		/**
		Container of rules supplied by business logic for the view to consider using. Can be null.
		*/
		BusinessLogicRules: List<IBusinessLogicRule>;

		/**
		Container of rules supplied by the presenter for the view to consider using. Can be null.
		*/
		PresentationRules: List<IPresentationRule>;

		/**
		Searches self and ancestors for a matching Business Logic rule.
		@returns the INode found or null.
		*/
		findBusinessLogicRule(ruleMatch: IdentityMatch): IBusinessLogicRule;

		/**
		Searches self and ancestors for a matching Presentation rule.
		@returns the INode found or null.
		*/
		findPresentationRule(ruleMatch: IdentityMatch): IPresentationRule;

		/**
		When supplied, it is used to create a prefix on the ID assigned to the Element’s ID attribute. 
		We may choose to use guids for IDs, and keep the guid ID in the IView on its own property. 
		However, so long as we have the Element property, that probably isn’t needed.
		*/
		IDPrefix: string;

		/**
		 * Creates a valid ID to apply to an HTML element.
		 * Combines values from several sources to form one of two patterns:
		 * [IDPrefix]_[localID] when applyPrefix is true
		 * [localID] when applyPrefix is false.
		 * localID is assumed to have invalid characters and is cleaned up to remove whitespace
		 * and replace punctuation with underscores.
		 * If LocalID is null or empty, the "ElementIDGenerator" service is used to create the result.
		 * That service must be a function that takes two parameters, the view and IDPrefix.
		 * It may generate an ID with or without the IDPrefix. It returns a string with the generated ID.
		 * @param localID
		 * @param applyPrefix - If null, it defaults to true.
		 */
		getElementID(view: IView, localID: string, applyPrefix?: boolean): string;

	}
	InterfaceInfo.define(null, InterfaceID_IViewContext, [InterfaceID_INodeContext]);

	/**
	 * An implementation of IViewContext
	 */
	export class ViewContext<T extends IView> extends NodeContext<T> implements IViewContext<T>
	{
		constructor(parent: IViewContext<T>, idPrefix?: string)
		{
			super();
			this._parent = parent;
			this._businessLogicRules = new List<IBusinessLogicRule>();
			this._presentationRules = new List<IPresentationRule>();
			this.IDPrefix = _.defaultTo(idPrefix, '');
		}

		public get Parent(): IViewContext<T>
		{
			return this._parent;
		}
		private _parent: IViewContext<T>;

		/**
		 * Retrieves the service based on the id.
		 * @param id
		 * @returns when found, it is typecasted. When not found, it returns null.
		 */
		public getService<T>(id: string): T
		{
			let service = <T>super.getService(id);
			if (service)
				return service;
			if (this.Parent)
				return <T>this.Parent.getService(id);
			return null;
		}

		/**
		 * Uses the Factories to find a matching IdentityMapper.
		 * @param matcher
		 */
		public getMapper(matcher: IdentityMatch|IdentityMatch[]): IIdentityMapper<T>
		{
			let mapper = super.getMapper(matcher);
			if (mapper)
				return mapper;
			if (this.Parent)
				return this.Parent.getMapper(matcher);
			return null;
		}

		///**
		//Creates an instance of the node defined by the nodeMapper.
		//@param nodeMapper - The definition of the node selected to be created.
		//@param id - the value to assign to the ID property of the new Identity.
		//@param parent - The parent Identity. Null if no parent.
		//*/
		//public create(nodeMapper: IIdentityMapper<T>, id: string, parent: IIdentity) : T
		//{
		//	let node = super.create(nodeMapper, id, parent);
		//	if (node)
		//		return node;
		//	if (this.Parent)
		//		return this.Parent.create(nodeMapper, id, parent);
		//	return null;
		//}
//#region Rules Management
		/**
		Container of rules supplied by business logic for the view to consider using.
		*/
		public get BusinessLogicRules(): List<IBusinessLogicRule>
		{
			return this._businessLogicRules;
		}
		private _businessLogicRules: List<IBusinessLogicRule>;

		/**
		Container of rules supplied by Presentation for the view to consider using.
		*/
		public get PresentationRules(): List<IPresentationRule>
		{
			return this._presentationRules;
		}
		private _presentationRules: List<IPresentationRule>;

		/**
		Searches self and ancestors for a matching Business Logic rule.
		@returns the INode found or null.
		*/
		public findBusinessLogicRule(ruleMatch: IdentityMatch): IBusinessLogicRule
		{
			for (let i = 0; i < this._businessLogicRules.count(); i++)
			{
				let item = this._businessLogicRules.at(i);
				if (!_.isNil(item) && item.isMatch(ruleMatch))
					return item;
			}
			if (this.Parent)
				return this.Parent.findBusinessLogicRule(ruleMatch);
			return null;
		}

		/**
		Searches self and ancestors for a matching Presentation rule.
		@returns the INode found or null.
		*/
		public findPresentationRule(ruleMatch: IdentityMatch): IPresentationRule
		{
			for (let i = 0; i < this._presentationRules.count(); i++)
			{
				let item = this._presentationRules.at(i);
				if (!_.isNil(item) && item.isMatch(ruleMatch))
					return item;
			}
			if (this.Parent)
				return this.Parent.findPresentationRule(ruleMatch);
			return null;
		}
//#endregion
//#region ID Generation
		/**
		When supplied, it is used to create a prefix on the ID assigned to the Element’s ID attribute. 
		We may choose to use guids for IDs, and keep the guid ID in the IView on its own property. 
		However, so long as we have the Element property, that probably isn’t needed.
		*/
		public IDPrefix: string;

		/**
		 * Creates a valid ID to apply to an HTML element.
		 * Combines values from several sources to form one of two patterns:
		 * [IDPrefix]_[localID] when applyPrefix is true
		 * [localID] when applyPrefix is false.
		 * localID is assumed to have invalid characters and is cleaned up to remove whitespace
		 * and replace punctuation with underscores.
		 * If LocalID is null or empty, the "ElementIDGenerator" service is used to create the result.
		 * That service must be a function that takes two parameters, the view and IDPrefix.
		 * It may generate an ID with or without the IDPrefix. It returns a string with the generated ID.
		 * @param localID
		 * @param applyPrefix - If null, it defaults to true.
		 */
		public getElementID(view: IView, localID: string, applyPrefix?: boolean): string
		{
			if (localID)
				localID = localID.trim();
			if (localID)
			{
				localID = localID.removeWhitespace().replacePunctuation('_');
				return (applyPrefix !== false) && this.IDPrefix ? this.IDPrefix + '_' + localID : localID;
			}
			else
			{
				if (!this._elementIDGenerator)
				{
					this._elementIDGenerator = <(view: IView, idPrefix: string) => string>this.getService(Service_ElementIDGenerator);
					if (_.isNil(this._elementIDGenerator))
						throw new ConfigurationError('Must supply an ElementIDGenerator service.');
				}
				return this._elementIDGenerator(view, this.IDPrefix);
			}
		}
		private _elementIDGenerator: (view: IView, idPrefix: string) => string;

		public copyFrom(source: INodeContext<T>)
		{
			super.copyFrom(source);
			let typedSource = <ViewContext<T>>source;
			this.IDPrefix = typedSource.IDPrefix;
			this._businessLogicRules = typedSource.BusinessLogicRules;
			this._presentationRules = typedSource.PresentationRules;
		}
//#endregion
	}
	export class ViewContextCreator extends BaseClassCreator
	{
		public Parent: IViewContext<any>;
		public IDPrefix: string;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.Parent, this.IDPrefix);
		}
	}

	ClassInfo.define('viewSOC', ViewContext, null, [InterfaceID_IViewContext], ViewContextCreator);

}