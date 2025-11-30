/// <reference path="../../../Declarations.ts" />
/// <reference path="../../../IType.ts" />
/// <reference path="../../../Member Metadata.ts" />
/// <reference path="../../../IIdentity.ts" />
/// <reference path="../IRule.ts" />
/// <reference path="../IRuleWithChildren.ts" />
/// <reference path="IPresentationRule.ts" />

namespace viewSOC
{
	/**
	For implementing the presentation rules with children.
	*/

	/**
	 * The type name associated with the IPresentationRuleWithChildren interface.
	 */
	export const InterfaceID_IPresentationRuleWithChildren = "IPresentationRuleWithChildren";

	/**
	For implementing business logic rules on an property. 
	@interface
	*/
	export interface IPresentationRuleWithChildren extends IPresentationRule, IRuleWithChildren<IPresentationRule>
	{
		/**
		The rules specific to this property.
		*/
		Rules: List<IPresentationRule>;

	}
	InterfaceInfo.define(null, InterfaceID_IPresentationRuleWithChildren, [InterfaceID_IPresentationRule, InterfaceID_IRuleWithChildren]);

	/**
	 * Class to create presentation rules for an property.
	 */
	export class PresentationRuleWithChildren extends PresentationRule implements IPresentationRuleWithChildren
	{
		constructor (viewTypeInfo: TypeInfo, id?: string, parent?: IPresentationRuleWithChildren)
		{	
			super(viewTypeInfo, id, parent);
		}

		/**
		One defined for each property on the property, holding the property business logic rules.
		*/
		public get Rules(): List<IPresentationRule>
		{
			return this.getChildren();
		}

//#region mixin from mixin_RuleWithChildren replaces these
		public getChildren(): List<IPresentationRule> { return null; }
		public findDownward(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
		public findCurrent(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
//#endregion

	}
	ClassInfo.define('viewSOC', PresentationRuleWithChildren, null, [InterfaceID_IPresentationRuleWithChildren], PresentationRuleCreator);
	mixin_RuleWithChildren(PresentationRuleWithChildren);
}