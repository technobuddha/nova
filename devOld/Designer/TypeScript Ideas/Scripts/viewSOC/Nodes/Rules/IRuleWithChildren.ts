/// <reference path="../../Declarations.ts" />
/// <reference path="../../IType.ts" />
/// <reference path="../../Member Metadata.ts" />
/// <reference path="../../IIdentity.ts" />
/// <reference path="../../IdentityMatch.ts" />
/// <reference path="../INode.ts" />
/// <reference path="../INodeWithChildren.ts" />
/// <reference path="../INodeListSearch.ts" />
/// <reference path="IRule.ts" />

namespace viewSOC
{
	export const InterfaceID_IRuleWithChildren = "IRuleWithChildrenOfT";

	/**
	A Rule with a searchable list of child IRules.

	A quick way to implement this interface is through a mixin from the RuleWithChildren class.
	It supplies all of the code needed. You just declare stubs for all members
	required by IList and call RuleWithChildren.ruleWithChildren_mixin(myinstance) after 
	creating your instance.

	*/
	export interface IRuleWithChildren<T extends IRule> extends INodeWithChildren<T>
	{
	}
	InterfaceInfo.define(null, InterfaceID_IRuleWithChildren, [InterfaceID_INodeWithChildren])

//#region RuleWithChildren
	/**
	 * A complete implementation of IRuleWithChildren that inherits from Rule.
	 * This implementation can be a source for mixins. See mixin_RuleWithChildren and mixin_NodeListSearch.
	 * In this implementation, the constructor automatically adds this instance into the parent node.
	 */
	export abstract class RuleWithChildren<T extends INode> extends Rule implements IRuleWithChildren<T>
	{
		constructor(id?: string, parent?: IRuleWithChildren<INode>)
		{
			super(id, parent);
		}

//#region mixin from NodeWithChildren replaces these
		public getChildren(): List<T> { return null; }
		public findDownward(identityMatch: IdentityMatch): INode { return null; }
		public findCurrent(identityMatch: IdentityMatch): INode  { return null; }
//#endregion
	}
	ClassInfo.define('viewSOC', RuleWithChildren, null, [InterfaceID_IRuleWithChildren], null);

	mixin_NodeWithChildren(RuleWithChildren);

//#endregion RuleWithChildren

//#region mixins
	/**
		* To add code for all IRuleWithChildren functions to your class:
	    * 1. Implement IRuleWithChildren
	    * 2. Add compatible dummy members as shown here.
		//#region mixin from mixin_RuleWithChildren replaces these
				public getChildren(): List<T> { return null; }
				public findDownward(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
				public findCurrent(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
		//#endregion

	    * 3. Pass in your constructor function into this function. 
	@toModify - the constructor (class name as a type) that will have its members replaced.
	*/
	export function mixin_RuleWithChildren(toModify: Function): void
	{
		applyMixins(toModify.prototype, [RuleWithChildren.prototype]);
	}

//#endregion mixins
}