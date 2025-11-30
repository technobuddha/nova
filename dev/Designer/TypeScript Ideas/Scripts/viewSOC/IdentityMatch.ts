/// <reference path="Declarations.ts" />
/// <reference path="IType.ts" />
/// <reference path="IIdentity.ts" />

namespace viewSOC
{

//	export const InterfaceID_IResultTypeRedirect = "IResultTypeRedirect";
//
//
//	/**
//	IdentityMatch normally checks the typeInfo of the IIdentity object passed in
//	against ResultType.
//	When IIdentity object implements this, it supplies another TypeInfo,
//	such as IdentityMapper's TypeToCreate.
//	*/
//	export interface IResultTypeRedirect
//	{
//		getMatchResultTypeInfo(): TypeInfo;
//	}
//	InterfaceInfo.define(null, InterfaceID_IResultTypeRedirect);


/**
Passed into IIdentity.isMatch with criteria and code that determines if
the IIdentity instance is a match.
This class is intended for subclassing to support views and rules with additional
properties to match.
@class
*/
	export class IdentityMatch extends TypedClass
	{
		constructor(resultType?: TypeInfoSource,
			propertyMatcher?: IMatcher,
			or?: IdentityMatch)
		{
			super();
			this.ResultTypeInfo = TypeManager.Current.toTypeScriptTypeInfo(resultType);
			this.PropertyMatcher = _.defaultTo(propertyMatcher, null);
			this.Or = _.defaultTo(or, null);
		}

		/**
		Search parameter: The type that you want to return.
		It can be an exact class match, an ancestor or even an interface.
		It is applied against the type of each instance passed into isMatch first.
		If it does not match, the instance is rejected.
		*/
		public ResultTypeInfo: TypeScriptTypeInfo;

		/**
		Search parameter. Matches against properties on the instance passed into isMatch.
		The IMatcher interface has many implementations. If you want to evaluate two or more
		properties, start with AnyMatcher for an OR evaluation or AllMatcher for an AND evaluation.
		Many Identity implementations have defined property specific IMatchers.
		For example, IDMatcher matches to IIdentity.ID and ViewTypeInfoMatcher matches
		to IPresentationRule.ViewTypeInfo.
		*/
		public PropertyMatcher: IMatcher;

		/**
		* If the criteria on the current instances does not match,
		* this IdentityMatch is checked. It provides basic OR logic.
		*/
		public Or: IdentityMatch;

		/**
		 * Determines if the object matches the criteria.
		 * @param checkThis
		 */
		public isMatch(checkThis: IIdentity): boolean
		{
			let typeInfo = TypeInfo.retrieveTypeInfo(checkThis);
			if (this.ResultTypeInfo && !typeInfo.isAssignableFrom(this.ResultTypeInfo))
				return false;
			if (this.PropertyMatcher !== null)
			{
				if (!this.PropertyMatcher.identitySupported(typeInfo))
					return false;
				if (this.PropertyMatcher.isMatch(checkThis, typeInfo))
					return true;
				return this.tryOr(checkThis, false);
			}
			return this.tryOr(checkThis, true);
		} 


//		protected getIdentityTypeInfo(checkThis: IIdentity): TypeInfo
//		{
//			return (checkThis.isAssignableFrom(InterfaceID_IResultTypeRedirect)) ?
//				checkThis.typeCast<IResultTypeRedirect>(InterfaceID_IResultTypeRedirect).getMatchResultTypeInfo() :
//				checkThis.getTypeInfo();
//		}

		/**
		Invokes the Or IdentityMatch if available.
		Returns the value of that match or false if Or was not assigned.
		*/
		protected tryOr(checkThis: IIdentity, defaultResult: boolean) : boolean
		{
			if (this.Or)
				return this.Or.isMatch(checkThis);
			return defaultResult;
		}

	}

	export class IdentityMatchCreator extends BaseClassCreator
	{
		public ResultTypeInfo: TypeInfo;
		public PropertyMatcher: IMatcher;
		public Or: IdentityMatch;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.ResultTypeInfo, this.PropertyMatcher, this.Or);
		}
	}

	ClassInfo.define('viewSOC', IdentityMatch, null, null, IdentityMatchCreator);

	/**
	 * Matcher for the Identity.ID property.
	 */
	export class IDMatcher extends StringPropertyMatcher
	{
		public constructor (matchTo: string)
		{
			super(Identity, "ID", matchTo);
		}
	}
	/*
	Each implementation of IIdentity may offer its own property-specific implementations
	of IMatcher. 
	*/

}