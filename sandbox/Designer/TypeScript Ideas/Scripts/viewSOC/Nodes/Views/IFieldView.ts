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

namespace viewSOC
{
/**
A FieldView is a View that represents a simple data element, such as integer, boolean or string.
Here are examples of implementations.
•	class BooleanFieldView : IFieldView<Boolean>
•	class CheckBoxBooleanFieldView : BooleanFieldView – Example that provides an editor UI capability with a checkbox.
•	class IntegerFieldView: IFieldView<Number>

*/

		export const option_WrapperElementTag = "wrapperElementTag";
		export const option_WrapperElementClass = "wrapperElementClass";

		/**
		 * Options for all BaseFieldView implementations.
		 */
		export class FieldViewOptions extends OptionsManagerInContainer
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
	 * The type name associated with the IFieldView interface.
	 */
	export const InterfaceID_IFieldView = "IFieldView";

	/**
	Use IFieldView to define Views that contains other Views, with HTML formatting around them. 
	It does not care about the Model itself. If a parent View has a Model, 
	it must pass it down to child Views that support the model.
	*/
	export interface IFieldView<TModel> extends IModelView<TModel>
	{
	}
	InterfaceInfo.define(null, InterfaceID_IFieldView, [InterfaceID_IModelView_Of_TModel]);

	/**
	 * Implementation of IFieldView
	 * A view that uses a combination of HTML or jquery and tokens that map to views to build
	 * a view with children.
	 */
	export abstract class FieldView<TModel> extends View implements IFieldView<TModel>
	{
		constructor(modelTypeInfo: TypeInfo, id?: string, parent?: IView)
		{
			super(id, parent);
			if (!modelTypeInfo)
				throw new ArgumentError('modelTypeInfo');
			this._modelTypeInfo = modelTypeInfo;
		}

		/**
		The model typeInfo for the data. Should match TModel
		*/
		public get ModelTypeInfo(): TypeInfo
		{
			return this._modelTypeInfo;
		}
		protected _modelTypeInfo: TypeInfo;

		public get Options(): FieldViewOptions
		{
			return <FieldViewOptions>super.Options;
		}

		protected get OptionsConstructorFunction(): Function
		{
			return FieldViewOptions;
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

		protected createElement(): JQuery
		{
			let wrapperElement = this.createWrapperElement();
			this.appendContent(wrapperElement);
			this.attachEventHandlers(wrapperElement);
			return wrapperElement;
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
		Supplies the value. The implementor should apply that value in some way to the HTML and Views it contains.
		*/
		public setValue(value: TModel) : void
		{
			if (this.Element)
				this.updateElementWithValue(this.Element, value);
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
		protected abstract updateElementWithValue(element: JQuery, value: TModel);

	}
	export class FieldViewCreator extends ViewCreator
	{
		public ModelTypeInfo: TypeInfo;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.ModelTypeInfo, this.Id, this.Parent);
		}
	}


	ClassInfo.define('viewSOC', FieldView, null, [InterfaceID_IModelView_Of_TModel], null);
}