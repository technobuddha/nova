namespace viewSOC
{

	/**
	 * The type name associated with the IModelView interface.
	 */
	export const InterfaceID_IModelView_Of_TModel = "IModelView_Of_TModel";

	/**
	Extends the View to know about data in a static way.
	It associates the view with the type of model, and supplies a way to assign a value for the model.
	It does not support editing views. Use IEditableView for that extension.
	*/
	export interface IModelView<TModel> extends IView, IIdentityWithModel
	{
		/**
		Supplies the value. The implementor should apply that value in some way to the HTML and Views it contains.
		*/
		setValue(value: TModel) : void;
	}
	InterfaceInfo.define(null, InterfaceID_IModelView_Of_TModel, [InterfaceID_IView, InterfaceID_IIdentityWithModel]);
}