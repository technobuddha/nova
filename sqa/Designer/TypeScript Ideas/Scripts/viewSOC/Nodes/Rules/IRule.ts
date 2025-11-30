/// <reference path="../../Declarations.ts" />
/// <reference path="../../IType.ts" />
/// <reference path="../../Member Metadata.ts" />
/// <reference path="../INode.ts" />

namespace viewSOC
{
	/**
	A Rule is used to communicate business logic and presentation expectations into the Views. 
	A Rule is based on INode, so that it can have a tree structure with parents and optional children. 
	*/

	/**
	 * The Rule name associated with the IRule interface.
	 */
	export const InterfaceID_IRule = "IRule";


	/**
	All rules implement this interface.
	@interface
	*/
	export interface IRule extends INode
	{
	}
	InterfaceInfo.define(null, InterfaceID_IRule, [InterfaceID_INode]);

	/**
	 * Implementation of IRule.
	 */
	export abstract class Rule extends Node implements IRule
	{
	}
	ClassInfo.define('viewSOC', Rule, null, [InterfaceID_IRule], null);


	export class RuleCreator extends NodeCreator
	{
	}


}