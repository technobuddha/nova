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
A PropertyView is a View associated with an entity's property.
It usually does not output the property's value. Instead, it creates a PropertyView 
that handles the actual data in its DataView property. 
It inherits TemplateView to create content with factory retrievable FieldViews for its data.
*/

		/**
		 * Options for all BasePropertyView implementations.
		 */
		export class PropertyViewOptions extends OptionsManagerInContainer
		{

			constructor(container: IOptionsContainer)
			{
				super(container);
				this.init(option_WrapperElementTag, 'span');
				this.init(option_WrapperElementClass, null);
			}

			/**
			Gets or sets the tag applied to the wrapper element around the content,
			such as "span" or "div".
			*/
			public get WrapperElementTag(): string
			{
				return this.get(option_WrapperElementTag);
			}
			public set WrapperElementTag(value: string)
			{
				this.set(option_WrapperElementTag, value);
			}

			/**
			Gets or sets a style sheet class that contains two inner styles,
			"true" for the true value and "false" for the false value.
			*/
			public get WrapperElementClass(): string
			{
				return this.get(option_WrapperElementClass);
			}
			public set WrapperElementClass(value: string)
			{
				this.set(option_WrapperElementClass, value);
			}

		}

	/**
	 * The type name associated with the IPropertyView interface.
	 */
	export const InterfaceID_IPropertyView = 'IPropertyView';

	/**
	 * The Token ID for the view that will be assigned to the DataView property.
	 */
	export const TokenID_DataView = 'DataView';

	/**
	Use IPropertyView to define Views that contains other Views, with HTML formatting around them. 
	It does not care about the Model itself. If a parent View has a Model, 
	it must pass it down to child Views that support the model.
	*/
	export interface IPropertyView<TModel> extends IModelView<TModel>, ITemplateView
	{
		/**
		The model typeInfo for the data.
		*/
		PropertyInfo: PropertyInfo;

		/**
		The View that actually holds the data, such as a FieldView.
		ModelView.setValue directs itself to this View.
		*/
		DataView: IModelView<TModel>;

		/**
		The user friendly version of the property name, usually used in hints and error messages.
		*/
		DisplayName: string;

		/**
		The Property BusinessLogicRule for this property.
		*/
		PropertyBusinessLogicRule: IPropertyBusinessLogicRules;

		/**
		The Property PresentationRule for this property.
		*/
		PropertyPresentationRule: IPropertyPresentationRules;
	}
	InterfaceInfo.define(null, InterfaceID_IPropertyView, [InterfaceID_IModelView_Of_TModel, InterfaceID_ITemplateView]);

	/**
	 * Implementation of IPropertyView
	 * It is an ITemplateView, so it expects the create the DataView based on the TokenMap.
	 * The token for the DataView is named "DataView". Its View can be any ModelView implementation,
	 * and it should be data type compatible with the TModel.
	 * If you assign the Html property, ensure that it has a DataView token.
	 */
	export class PropertyView<TModel> extends TemplateView implements IPropertyView<TModel>
	{
		constructor(propertyInfo: PropertyInfo, id?: string, parent?: IView)
		{
			super(id, parent);
			if (propertyInfo == null)
				throw new ArgumentError();
			this._propertyInfo = propertyInfo;
			this._propertyBusinessLogicRule = null;
			this._propertyPresentationRule = null;
			this._dataView = null;
			this.DisplayName = null;
		}

		/**
		The property name.
		*/
		public get PropertyName(): string
		{
			return this._propertyInfo.MemberName;
		}


		/**
		The model typeInfo for the data.
		*/
		public get PropertyInfo(): PropertyInfo
		{
			return this._propertyInfo;
		}
		protected _propertyInfo: PropertyInfo;

		/**
		The model typeInfo for the data.
		*/
		public get ModelTypeInfo(): TypeInfo
		{
			return this.PropertyInfo.PropertyTypeInfo;
		}

		/**
		The Property BusinessLogicRule for this property.
		*/
		public get PropertyBusinessLogicRule(): IPropertyBusinessLogicRules
		{
			this.resolveContext();
			return this._propertyBusinessLogicRule;
		}
		private _propertyBusinessLogicRule: IPropertyBusinessLogicRules;

		/**
		The Property PresentationRule for this property.
		*/
		public get PropertyPresentationRule(): IPropertyPresentationRules
		{
			this.resolveContext();
			return this._propertyPresentationRule;
		}
		private _propertyPresentationRule: IPropertyPresentationRules;

		/**
		The View that actually holds the data, such as a FieldView.
		ModelView.setValue directs itself to this View.
		This is generated for you from the template and tokenmap.
		*/
		public get DataView(): IModelView<TModel>
		{
			return this._dataView;
		}
		private _dataView: IModelView<TModel>;

		/**
		The user friendly version of the property name, usually used in hints and error messages.
		*/
		public DisplayName: string;


		public get Options(): PropertyViewOptions
		{
			return <PropertyViewOptions>super.Options;
		}

		protected get OptionsConstructorFunction(): Function
		{
			return PropertyViewOptions;
		}

		public create(): JQuery
		{
			let element = super.create();
			if (this._modelPendingToDraw !== undefined)
			{
				this.updateElementWithValue(element, this._modelPendingToDraw);
				this._modelPendingToDraw = undefined;
			}

			return element;
		}

		protected mapTokens()
		{
			this.map(TokenID_DataView, this.createDataViewMatch(), this.createConstructorParameters());
		}
		/**
		 * Creates a IdentityMatch that is used to populate "DataView" token in the token map.
		 */
		protected createDataViewMatch() : IdentityMatch|IdentityMatch[]
		{
			return new IdentityMatch(null,
				 new AllMatcher([
					 new ModelTypeInfoMatcher(this.PropertyInfo.PropertyTypeInfo),
					 new TypeToCreateMatcher(this.getTypeInfo().MemberResolver.getMemberInfo(InterfaceID_IView))
					 ]));
		}

		protected createConstructorParameters(): IClassCreator
		{
			let classCreator = new FieldViewCreator(null);
//			creator.id = 
			classCreator.ModelTypeInfo = this.ModelTypeInfo;
			classCreator.Parent = this;
			return classCreator;
		}

		/**
		 * Determines if the template is generated once, during creation,
		 * or each time the value is set. 
		 * When true, it is generated once.
		 */
		protected staticTemplate(): boolean
		{
			return true;
		}

		protected createElement(elementID: string): JQuery
		{
			this.mapTokens();
			this.prepareHtml();
			let wrapperElement = this.createWrapperElement();
			this.appendContent(wrapperElement);
			this.attachEventHandlers(wrapperElement);
			return wrapperElement;
		}


		protected prepareHtml()
		{
			if (Object.isNullUndefinedOrEmpty(this.Html))
				this.Html = '<span token="' + TokenID_DataView + '" />';
		}

		/**
			* Creates the wrapper element using option.WrapperElementTag, option.WrapperElementClass
			and the id from ElementID. It also assigns the type name as a style sheet.
			<tag class="TypeName WrapperElementClass" id="ElementID"></tag>
			*/
		protected createWrapperElement(): JQuery
		{
			return $(`<${this.Options.WrapperElementTag}>`)
				.addClass(this.getTypeInfo().TypeName)
				.addClass(this.Options.WrapperElementClass)
				.attr('id', this.ElementID);
		}

		/**
			* Subclasses use this to inject content into the wrapperElement.
			* @param wrapperElement
			* @returns same wrapperElement for chaining
			*/
		protected appendContent(wrapperElement: JQuery): JQuery
		{
			if (this.staticTemplate())
				wrapperElement.append(this.generateFromTemplate(this.createElementWithTokens(null)));
			return wrapperElement;
		}

		/**
		 * Subclasses use this to attach event handlers to the wrapper element 
		   and children, if they like.
		   wrapperElement.on("name", function);
		 * @param wrapperElement
		 */
		protected attachEventHandlers(wrapperElement: JQuery): JQuery
		{
			return wrapperElement;
		}
		/**
		 * Callback from the TemplateResolver that provides each view it creates.
		 * @param tokenName
		 * @param view
		 */
		protected viewCreatedNotification(tokenName: string, view: IView)
		{
			if (!this._dataView && (tokenName === TokenID_DataView))
				this._dataView = <IModelView<TModel>>view;
		}

		/**
		Supplies the value. The implementor should apply that value in some way to the HTML and Views it contains.
		*/
		public setValue(value: TModel) : void
		{
			if (this.Element)
			{
				if (!this.staticTemplate() && this.DataView)
				{
					this.DataView.destroy();
					this.DataView = null;
					this.Element.empty();
				}

				this.updateElementWithValue(this.Element, value);
			}
			else
				this._modelPendingToDraw = value;
		}

		/**
		  If setValue is called before the createElement, it preserves the model here.
		  createElement will apply it later. A value of undefined means there is no value
		  as null is a legal value for a model.
		*/
		protected _modelPendingToDraw: TModel = undefined;

		/**
		 * Creates container on or inside the element to represent the value.
		 * @param element
		 * @param value
		 */
		protected updateElementWithValue(element: JQuery, value: TModel)
		{
			if (this.DataView)
				this.DataView.setValue(value);
		}

		/**
		 * Looks for a PropertyBusinessLogicRule for this Property.
		 * @param businessRules
		 */
		protected fillBusinessLogicRules(parentContext: IViewContext<IView>, businessLogicRules: List<IBusinessLogicRule>)
		{
			let match = new IdentityMatch(
				this.getTypeInfo().MemberResolver.getMemberInfo(InterfaceID_IEntityBusinessLogicRules),
				new ModelTypeInfoMatcher(this._propertyInfo.EntityTypeInfo));
			// the parent must contain an EntityBusinessLogicRule. It will be the source for the property.
			let entityRule = <IEntityBusinessLogicRules>parentContext.findBusinessLogicRule(match);
			if (entityRule)
			{
				this._propertyBusinessLogicRule = entityRule.PropertyRules.first((item) => item.PropertyName === this._propertyInfo.MemberName);
				if (this._propertyBusinessLogicRule)
					businessLogicRules.add(this._propertyBusinessLogicRule);
			}
		}

		/**
		 * Looks for a PropertyPresentationRule for this Property.
		 * @param presentationRules
		 */
		protected fillPresentationRules(parentContext: IViewContext<IView>, presentationRules: List<IBusinessLogicRule>)
		{
			// the parent must contain an EntityPresentationRule. It will be the source for the property.
			let match = new IdentityMatch(
				this.getTypeInfo().MemberResolver.getMemberInfo(InterfaceID_IEntityPresentationRules),
				new ModelTypeInfoMatcher(this._propertyInfo.EntityTypeInfo));
			let entityRule = <IEntityPresentationRules>parentContext.findPresentationRule(match);
			if (entityRule)
			{
				this._propertyPresentationRule = entityRule.PropertyRules.first((item) => item.PropertyName === this._propertyInfo.MemberName);
				if (this._propertyPresentationRule)
					presentationRules.add(this._propertyPresentationRule);
			}
		}
	}
	export class PropertyViewCreator extends ViewCreator
	{
		public PropertyInfo: PropertyInfo;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.PropertyInfo, this.Id, this.Parent);
		}
	}

	ClassInfo.define('viewSOC', PropertyView, null, [InterfaceID_IPropertyView], PropertyViewCreator);
}