/// <reference path="../../Declarations.ts" />
/// <reference path="../../IType.ts" />
/// <reference path="../../Member Metadata.ts" />
/// <reference path="../../IIdentity.ts" />
/// <reference path="../../Nodes/INode.ts" />
/// <reference path="../../Nodes/INodeContext.ts" />
/// <reference path="IOptions.ts" />
/// <reference path="IElementState.ts" />
/// <reference path="IView.ts" />
/// <reference path="IModelView.ts" />
/// <reference path="ITemplateView.ts" />

namespace viewSOC
{
/**
An EntityView is a view that knows about a specific entity (class). 
It defines list of PropertyViews associated with the properties on the entity that it wants to show, 
correctly defining the <TModel> on each based on the property type. 
*/

//		export const option_WrapperElementTag = "wrapperElementTag";
//		export const option_WrapperElementClass = "wrapperElementClass";

		/**
		 * Options for all BaseEntityView implementations.
		 */
		export class EntityViewOptions extends OptionsManagerInContainer
		{
			constructor(container: IOptionsContainer)
			{
				super(container);
			}

//			/**
//			Gets or sets the tag applied to the wrapper element around the content,
//			such as "span" or "div".
//			*/
//			public get WrapperElementTag(): string
//			{
//				return this.get(option_WrapperElementTag);
//			}
//			public set WrapperElementTag(value: string)
//			{
//				this.set(option_WrapperElementTag, value);
//			}
//
//			/**
//			Gets or sets a style sheet class that contains two inner styles,
//			"true" for the true value and "false" for the false value.
//			*/
//			public get WrapperElementClass(): string
//			{
//				return this.get(option_WrapperElementClass);
//			}
//			public set WrapperElementClass(value: string)
//			{
//				this.set(option_WrapperElementClass, value);
//			}

		}

	/**
	 * The type name associated with the IEntityView interface.
	 */
	export const InterfaceID_IEntityView = 'IEntityView';

	/**
	Use IEntityView to define Views that map to an entity. It contains child
	views representing the entity's properties. It is built upon a TemplateView,
	where tokens in the templateView are expected to be property names from the entity.
	*/
	export interface IEntityView<TModel> extends IModelView<TModel>, ITemplateView
	{
//		/**
//		The model typeInfo for the data.
//		*/
//		ModelTypeInfo: TypeInfo;

		/**
		Reference to the actual entity.
		*/
		Entity: TModel;

		/**
		The list of propertyViews. It will be created from the template
		and setValue will send values into each.
		*/
		PropertyViews: StringDictionary<IPropertyView<any>>;

		/**
		The Entity BusinessLogicRules associated with this entity.
		*/
		EntityBusinessLogicRules: IEntityBusinessLogicRules;

		/**
		The Entity PresentationRules associated with this entity.
		*/
		EntityPresentationRules: IEntityPresentationRules;

	}
	InterfaceInfo.define(null, InterfaceID_IEntityView, [InterfaceID_IModelView_Of_TModel, InterfaceID_ITemplateView]);

	/**
	 * Implementation of IEntityView
	 * It is an ITemplateView, so it expects the create the DataView based on the TokenMap.
	 * The token for the DataView is named "DataView". Its View can be any ModelView implementation,
	 * and it should be data type compatible with the TModel.
	 * If you assign the Html property, ensure that it has a DataView token.
	 */
	export abstract class EntityView<TModel> extends TemplateView implements IEntityView<TModel>
	{
		constructor(modelTypeInfo: TypeInfo, id?: string, parent?: IView)
		{
			super(id, parent);
			if (modelTypeInfo == null)
				throw new ArgumentError();
			this._entity = null;
			this._modelTypeInfo = modelTypeInfo;
			this._entityBusinessLogicRules = null;
			this._entityPresentationRules = null;
			this._propertyViews = {};
		}

		/**
		The property name.
		*/
		public get EntityName(): string
		{
			return this._modelTypeInfo.MemberName;
		}

		/**
		The model typeInfo for the data. Should match TModel
		*/
		public get ModelTypeInfo(): TypeInfo
		{
			return this._modelTypeInfo;
		}
		protected _modelTypeInfo: TypeInfo;

		/**
		Reference to the actual entity.
		*/
		public get Entity(): TModel
		{
			return this._entity;
		}
		private _entity: TModel;


		/**
		The Entity BusinessLogicRules associated with this entity.
		*/
		public get EntityBusinessLogicRules(): IEntityBusinessLogicRules
		{
			this.resolveContext();
			return this._entityBusinessLogicRules;
		}
		private _entityBusinessLogicRules: IEntityBusinessLogicRules;

		/**
		The Entity PresentationRules associated with this entity.
		*/
		public get EntityPresentationRules(): IEntityPresentationRules
		{
			this.resolveContext();
			return this._entityPresentationRules;
		}
		private _entityPresentationRules: IEntityPresentationRules;

		/**
		The list of propertyViews. It will be created from the template
		and setValue will send values into each.
		*/
		public get PropertyViews(): StringDictionary<IPropertyView<any>>
		{
			return this._propertyViews;
		}
		private _propertyViews: StringDictionary<IPropertyView<any>>;


		public get Options(): EntityViewOptions
		{
			return <EntityViewOptions>super.Options;
		}

		protected get OptionsConstructorFunction(): Function
		{
			return EntityViewOptions;
		}

		protected createElement(elementID: string): JQuery
		{
			this.createTokenMapOfProperties();
			let wrapperElement = super.createElement(elementID);
			return wrapperElement;
		}
		/**
		 * Callback from the TemplateResolver that provides each view it creates.
		 * @param tokenName
		 * @param view
		 */
		protected viewCreatedNotification(tokenName: string, view: IView)
		{
			if (view.isAssignableFrom(InterfaceID_IPropertyView))
				this.PropertyViews[tokenName] = <IPropertyView<any>>view;
		}

		/**
		 * Create a TokenMap representing each property declared in EntityBusinessLogicRules.
		 * They all create PropertyViews.
		 */
		protected createTokenMapOfProperties()
		{
			if (this.EntityBusinessLogicRules && this.EntityBusinessLogicRules.PropertyRules)
				this.EntityBusinessLogicRules.PropertyRules.forEach((item: IPropertyBusinessLogicRules) =>
				{
					this.map(item.PropertyName, this.createPropertyViewIdentityMatcher(item), this.createConstructorParameters(item));
				});
		}
		protected createPropertyViewIdentityMatcher(item: IPropertyBusinessLogicRules) : IdentityMatch|IdentityMatch[]
		{
			let matches: IdentityMatch[] = [];
			let memberResolver = this.getTypeInfo().MemberResolver;
			let matchToPropertyView = new TypeToCreateMatcher(memberResolver.getMemberInfo(InterfaceID_IPropertyView));
			let allMatcher = new AllMatcher([matchToPropertyView]);
			if (item.ModelTypeInfo)
				allMatcher.MatchList.push(new ModelTypeInfoMatcher(item.ModelTypeInfo));
			let match = new IdentityMatch(null, allMatcher);
			matches.push(match);

			let orMatch = new IdentityMatch(null, matchToPropertyView);
			matches.push(orMatch);

			return matches;
		}
		protected createConstructorParameters(item: IPropertyBusinessLogicRules): IClassCreator
		{
			let classCreator = new PropertyViewCreator(null);
//			classCreator.id =;
			classCreator.PropertyInfo = item.PropertyInfo;
			classCreator.Parent = this;
			return classCreator;
		}


		/**
		 * Looks for an EntityBusinessLogicRule for this Property.
		 * @param businessRules
		 */
		protected fillBusinessLogicRules(parentContext: IViewContext<IView>, businessLogicRules: List<IBusinessLogicRule>)
		{
			let match = new IdentityMatch(
				this.getTypeInfo().MemberResolver.getMemberInfo(InterfaceID_IEntityBusinessLogicRules),
				new ModelTypeInfoMatcher(this.ModelTypeInfo));
			// the parent must contain an EntityBusinessLogicRule. It will be the source for the property.
			this._entityBusinessLogicRules = <IEntityBusinessLogicRules>parentContext.findBusinessLogicRule(match);
			if (this._entityBusinessLogicRules)
				businessLogicRules.add(this._entityBusinessLogicRules);

		}

		/**
		 * Looks for a PropertyPresentationRule for this Property.
		 * @param presentationRules
		 */
		protected fillPresentationRules(parentContext: IViewContext<IView>, presentationRules: List<IBusinessLogicRule>)
		{
			let match = new IdentityMatch(
				this.getTypeInfo().MemberResolver.getMemberInfo(InterfaceID_IEntityPresentationRules),
				new ModelTypeInfoMatcher(this.ModelTypeInfo));
			this._entityPresentationRules = <IEntityPresentationRules>parentContext.findPresentationRule(match);

			if (this._entityPresentationRules)
				presentationRules.add(this._entityPresentationRules);
		}

		/**
		Supplies the value. The implementor should apply that value in some way to the HTML and Views it contains.
		*/
		public setValue(entity: TModel) : void
		{
			this._entity = entity;
			for (let tokenName in this.PropertyViews)
			{
				let propertyView = this.PropertyViews[tokenName];
				if (propertyView.PropertyBusinessLogicRule)
				{
					let value = propertyView.PropertyBusinessLogicRule.getPropertyValue(entity);
					propertyView.setValue(value);
				}
			}
		}


	}

	export class EntityViewCreator extends ViewCreator
	{
		public ModelTypeInfo: TypeInfo;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.ModelTypeInfo, this.Id, this.Parent);
		}
	}
	ClassInfo.define('viewSOC', EntityView, null, [InterfaceID_IEntityView], null);
}