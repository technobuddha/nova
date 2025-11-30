namespace viewSOC
{
	/**
	 * The type name associated with the IViewWithChildren interface.
	 */
	export const InterfaceID_IViewWithChildren = "IViewWithChildren";

	/**
	For views that have child views.
	*/
	export interface IViewWithChildren extends INodeWithChildren<IView>, IView
	{
		/**
		Collection of all views that have been added.
		Basically a wrapper around getChildren().
		*/
		Views: List<IView>;
	}
	InterfaceInfo.define(null, InterfaceID_IViewWithChildren, [InterfaceID_INodeWithChildren]);

	/**
	 * Implementation of IViewWithChildren that consumes the View implementation
	 */
	export abstract class ViewWithChildren extends View implements IViewWithChildren
	{
		constructor(id?: string, parent?: IView, context?: IViewContext<IView>)
		{
			super(id, parent, context);
		}
		public get Views(): List<IView>
		{
			return this.getChildren();
		}
//#region for Mixin -- these are dummy functions.
		public getChildren(): List<IView> { return null; }
		public findDownward(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
		public findCurrent(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
//#endregion

	}
	ClassInfo.define('viewSOC', ViewWithChildren, null, [InterfaceID_IViewWithChildren], null);
	mixin_NodeWithChildren(ViewWithChildren);

}