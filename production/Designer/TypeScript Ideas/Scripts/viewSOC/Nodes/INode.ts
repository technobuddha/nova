/// <reference path="../Declarations.ts" />
/// <reference path="../IType.ts" />
/// <reference path="../IIdentity.ts" />
/// <reference path="../IdentityMatch.ts" />
/// <reference path="../Member Metadata.ts" />

namespace viewSOC
{
	/**
	A Node is part of a tree structure with parents and optional children. 
	Views and Rules both need a tree structure, so they are based on Nodes.
	*/

	/**
	 * The type name associated with the INode interface.
	 */
	export const InterfaceID_INode = "INode";

	/**
	Represents a node in a tree without children.
	@interface
	*/
	export interface INode extends IIdentity
	{
		/**
		The parent node in the tree. If null, there is no parent and this is the root.
		*/
		Parent: INode;

		/**
		Searches the current object and ancestors to find a match
		to the IdentityMatch.
		@returns The IIdentity found or null.
		*/
		findUpward(identityMatch: IdentityMatch): IIdentity;
	}
	InterfaceInfo.define(null, InterfaceID_INode, [InterfaceID_IIdentity]);



	/**
	 * Abstract implementation of INode.
	 */
	export abstract class Node extends Identity implements INode
	{
		constructor(id?: string, parent?: INode)
		{
			super(id);
			this._parent = _.defaultTo(parent, null);
			if (!_.isNil(parent) && parent.getTypeInfo() && parent.isAssignableFrom(InterfaceID_INodeWithChildren))
			{
				parent.typeCast<INodeWithChildren<INode>>(InterfaceID_INodeWithChildren).getChildren().add(this);
			}
		}

		/**
		The parent node in the tree. If null, there is no parent and this is the root.
		*/
		public get Parent(): INode
		{
			return this._parent;
		}
		private _parent: INode;

		/**
		Searches the current object and ancestors to find a match
		to the IdentityMatch.
		@returns The IIdentity found or null.
		*/
		public findUpward(identityMatch: IdentityMatch): IIdentity
		{
			if (this.isMatch(identityMatch))
				return this;
			if (this._parent)
				return this.Parent.findUpward(identityMatch);
			return null;
		}
	}

	export class NodeCreator extends IdentityCreator
	{
		public Parent: INode;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.Id, this.Parent);
		}
	}

	ClassInfo.define('viewSOC', Node, null, [InterfaceID_INode]);


}