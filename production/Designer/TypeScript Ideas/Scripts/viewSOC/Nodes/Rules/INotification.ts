/// <reference path="../../Declarations.ts" />
/// <reference path="../../IType.ts" />
/// <reference path="../../IIdentity.ts" />
/// <reference path="../../Member Metadata.ts" />
/// <reference path="IRule.ts" />

namespace viewSOC
{

	/**
	 * For the INotification interface
	 */
	export const InterfaceID_INotification = "INotification";

	/**
	Delegate for INotification.subscribe.
	*/
	type ruleSubscriptionHandler = (sender: any, rule: IRule) => void;


	/**
	Interface for rules where invocation of the rule should notify Views that have attached 
	callback functions. This interface lets views register multiple callbacks.
	*/
	export interface INotififcation
	{
		/**
		Adds a callback to a list. Callback functions take one parameter, an IRule (the rule instance).
		*/
		subscribe(callback: ruleSubscriptionHandler): void;

		/**
		Invokes the callbacks.
		*/
		notify(sender: any);
	}
	InterfaceInfo.define(null, InterfaceID_INotification);
}