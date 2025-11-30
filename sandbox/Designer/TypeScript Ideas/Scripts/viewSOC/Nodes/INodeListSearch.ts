/// <reference path="../IList.ts" />
/// <reference path="../Member Metadata.ts" />
/// <reference path="../IdentityMatch.ts" />
/// <reference path="INode.ts" />

namespace viewSOC
{
	export const InterfaceID_INodeListSearch = "INodeListSearch";

	/**
	A pattern for searching downward in node trees.

	Use the mixin feature to add code to your implementation
	through the mixin_NodeListSearch function.
	*/
	export interface INodeListSearch
	{
		/**
		Searches self and all levels of children using IdentityMatch.  
		@returns the INode found or null.
		*/
		findDownward(identityMatch: IdentityMatch): INode;

		/**
		Searches self and the immediate children using IdentityMatch.  
		@returns the INode found or null.
		*/
		findCurrent(identityMatch: IdentityMatch): INode;
	}
	InterfaceInfo.define(null, InterfaceID_INodeListSearch)



//#region Mixins

	/**
		* To add code for the findCurrent and findDownward functions to your class,
	    * 1. Implement INodeListSearch
	    * 2. Add compatible dummy members as shown here.
			//#region mixin from mixin_NodeListSearch replaces these
			public findDownward(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
			public findCurrent(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
			//#endregion
	    * 3. Pass in your constructor function into this function. 
	*/
		export function mixin_NodeListSearch(toModify: Function): void
		{
			let toModifyPrototype = toModify.prototype;
			let mixmePrototype = NodeWithChildren.prototype;
			toModifyPrototype.findCurrent = mixmePrototype.findCurrent;
			toModifyPrototype.findDownward = mixmePrototype.findDownward;

		}
//#endregion mixins
}