/// <reference path="../Declarations.ts" />
/// <reference path="../IType.ts" />
/// <reference path="../Member Metadata.ts" />
/// <reference path="INode.ts" />
/// <reference path="INodeListSearch.ts" />

namespace viewSOC
{
	export const InterfaceID_INodeWithChildren = "INodeWithChildrenOfT";

	/**
	A Node with a searchable list of child INodes.

	A quick way to implement this interface is through a mixin from the NodeWithChildren class.
	It supplies all of the code needed. You just declare stubs for all members
	required by IList and call NodeWithChildren.nodeWithChildren_mixin(myinstance) after 
	creating your instance.

	*/
	export interface INodeWithChildren<T extends INode> extends INode, INodeListSearch
	{
		/**
		Exposes the child list. Implementations will likely add a property that returns the same
		info, but better named.
		*/
		getChildren(): List<T>;
	}
	InterfaceInfo.define(null, InterfaceID_INodeWithChildren, [InterfaceID_INode, InterfaceID_INodeListSearch])

//#region NodeWithChildren
	/**
	 * A complete implementation of INodeWithChildren that inherits from Node.
	 * This implementation can be a source for mixins. See mixin_NodeWithChildren and mixin_NodeListSearch.
	 * In this implementation, the constructor automatically adds this instance into the parent node.
	 */
	export abstract class NodeWithChildren<T extends INode> extends Node implements INodeWithChildren<T>
	{
		constructor(id?: string, parent?: INodeWithChildren<INode>)
		{
			super(id, parent);
			this._children = null;
		}

		/**
		Exposes the child list. Implementations will likely add a property that returns the same
		info, but better named.
		*/
		public getChildren(): List<T>
		{
			if (!this._children)
				this._children = new List<T>();
			return this._children;
		}
		private _children: List<T>

		/**
		Searches self and all levels of children using IdentityMatch.  
		Searches each level before going into its children.
		@returns the INode found or null.
		*/
		public findDownward(identityMatch: IdentityMatch): INode
		{
			let result = this.findCurrent(identityMatch);
			if (result)
				return result;
			let list = this.getChildren();
			for (let i = 0; i < list.count(); i++)
			{
				let item = list.at(i);
// this is the C# representation of what is happening
	//			if ((item != null) && (item is INodeListSearch<INode>))
	//				result = ((INodeListSearch)item).findDownward(identityMatch);

				if (!_.isNil(item) && item.isAssignableFrom(InterfaceID_INodeListSearch))
				{
					// We know that item implements INodeListSearch, but TypeScript does not.
					// TypeScript error TS2352 on the typecast.
					// return (<INodeListSearch>item).findDownward(identityMatch);
					result = item.typeCast<INodeListSearch>(InterfaceID_INodeListSearch).findDownward(identityMatch);
					if (result)
						return result;
				}
			}
			return null;
		}

		/**
		Searches self and its immediate children using IdentityMatch.  
		@returns the INode found or null.
		*/
		public findCurrent(identityMatch: IdentityMatch): INode
		{
			if (this.isMatch(identityMatch))
				return this;
			let list = this.getChildren();
			for (let i = 0; i < list.count(); i++)
			{
				let item = list.at(i);
				if (!_.isNil(item) && item.isMatch(identityMatch))
					return item;
			}
			return null;
		}
	}
	ClassInfo.define('viewSOC', NodeWithChildren, null, [InterfaceID_INodeWithChildren], null);

//#endregion NodeWithChildren

//#region mixins
	/**
		* To add code for all INodeWithChildren functions to your class:
	    * 1. Implement INodeWithChildren
	    * 2. Add compatible dummy members as shown here.
		//#region mixin from mixin_NodeWithChildren replaces these
				public getChildren(): List<T> { return null; }
				public findDownward(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
				public findCurrent(identityMatch: viewSOC.IdentityMatch): viewSOC.INode { return null; }
		//#endregion

	    * 3. Pass in your constructor function into this function. 
	@toModify - the constructor (class name as a type) that will have its members replaced.
	*/
	export function mixin_NodeWithChildren(toModify: Function): void
	{
		applyMixins(toModify.prototype, [NodeWithChildren.prototype]);
	}

//#endregion mixins
}