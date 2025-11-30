namespace viewSOC
{
	/**
	Bitset style enum identifying characteristics that can impact the View's presentation and behavior.
	*/
	export enum ElementState
	{
		Hidden = 0x01,
		Disabled = 0x02,
		Inactive = 0x04,
		Focus = 0x08,
		Editable = 0x10,
	}

	/**
	 * The type name associated with the IElementState interface.
	 */
	export const InterfaceID_IElementState = "IElementState";

	/**
	Interface that can be added to IView to know about element characteristics like
	Hidden, Disabled, and Inactive. It uses bitwise flags to determine state, allowing for extensions.
	*/
	export interface IElementState
	{
		/**
		Returns a bitset of the element state. 
		*/
		getElementStates(): ElementState;

		/**
		  Checks if all members of the bitwise set ‘state’ are set.
			When there are multiple states requested, all must be set to return true.
		@param states
		@return When true, all states requested were set.
		*/
		hasElementState(states: ElementState): boolean;

	}
	InterfaceInfo.define(null, InterfaceID_IElementState, null);

	/**
	 * View uses this to supply standardized ways to resolve each ElementState.
	 */
	export class ElementStateResolvers
	{
		/**
		 * Callback that determines if this View has focus.
		 * If unassigned, focus is not supported.
		 */
		protected hasFocus(view: IView): boolean
		{
			return false;
		}

		/**
		 * Callback that determines if this View is hidden.
		 * If unassigned, use a default check for visibility.
		 */
		protected isHidden(view: IView): boolean
		{
			return !view.Element.is(':visible');
		}

		/**
		 * Callback that determines if this View is disabled.
		 * If unassigned, it looks for a disabled attribute on the element.
		 */
		protected isDisabled(view: IView): boolean
		{
			return view.Element.is(':disabled');
		}

		/**
		 * Callback that determines if this View is inactive.
		 * If unassigned, inactive is not supported.
		 */
		protected isInactive(view: IView): boolean
		{
			return false;
		}

		/**
		 * Callback that determines if this View is hidden.
		 * If unassigned, editable is not supported and this always returns false.
		 */
		protected isEditable(view: IView): boolean
		{
			return false;
		}

		/**
		 * Entry point to resolve a state value.
		 * @param state
		 * @param view
		 */
		public getStateValue(state: ElementState, view: IView): boolean
		{
			switch (state)
			{
				case ElementState.Focus:
					return this.hasFocus(view);
				case ElementState.Disabled:
					return this.isDisabled(view);
				case ElementState.Hidden:
					return this.isHidden(view);
				case ElementState.Inactive:
					return this.isInactive(view);
				case ElementState.Editable:
					return this.isEditable(view);
				default:
					throw new NotSupportedError();
			}
		}

	}
	ClassInfo.define('viewSOC', ElementStateResolvers, null, null, NotITypeParameterlessCreator);

}