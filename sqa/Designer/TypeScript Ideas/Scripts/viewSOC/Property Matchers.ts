/// <reference path="Declarations.ts" />
/// <reference path="IType.ts" />
/// <reference path="IIdentity.ts" />

namespace viewSOC
{
/**
 * IdentityMatch allows expansion to match to properties on any implementation of IIdentity.
 * Property Matchers define a structure to match to a property's value.
 * Property Matchers are specific to the type of property, such as for an integer or string.
 * However, there can be multiple matchers for a given type.
 */

	export const InterfaceID_IMatcher = "IMatcher";
	export const InterfaceID_IPropertyMatcher = "IPropertyMatcher";

	/**
	IdentityMatch normally checks the typeInfo of the IIdentity object passed in
	against ResultType.
	When IIdentity object implements this, it supplies another TypeInfo,
	such as IdentityMapper's TypeToCreate.
	*/
	export interface IMatcher
	{

		/**
		 Call before trying to match to determine if the identity instance is compatible with this test.
		@return true when it is compatible.
		*/
		identitySupported(identityType: TypeInfo): boolean;

		/**
		Looks at the propertyName in checkThis to see if its value matches
		to the rules of the implementation.
		*/
		isMatch(checkThis: IIdentity, identityType: TypeInfo): boolean;
	}
	InterfaceInfo.define(null, InterfaceID_IMatcher);

	/**
	IdentityMatch normally checks the typeInfo of the IIdentity object passed in
	against ResultType.
	When IIdentity object implements this, it supplies another TypeInfo,
	such as IdentityMapper's TypeToCreate.
	*/
	export interface IPropertyMatcher extends IMatcher
	{
		/**
		The name of the property to test.
		*/
		PropertyName: string;

	}
	InterfaceInfo.define(null, InterfaceID_IPropertyMatcher, [InterfaceID_IMatcher]);

	/**
	IdentityMatch normally checks the typeInfo of the IIdentity object passed in
	against ResultType.
	When IIdentity object implements this, it supplies another TypeInfo,
	such as IdentityMapper's TypeToCreate.
	*/
	export abstract class BaseMatcher implements IMatcher
	{
		public constructor(supportedTypeInfo: TypeInfoSource)
		{
			if (!supportedTypeInfo)
				throw new ArgumentError('supportedTypeInfo');
			this._supportedTypeInfo = TypeManager.Current.toTypeScriptTypeInfo(supportedTypeInfo);
		}

		/**
		Required. The checkInfo object passed into identitySupported() must
		be assignable to this TypeInfo in order to be approved.
		*/
		protected _supportedTypeInfo: TypeScriptTypeInfo;

		/**
		 Call before trying to match to determine if the identity instance is compatible with this test.
		@return true when it is compatible.
		*/
		public identitySupported(identityType: TypeInfo): boolean
		{
			return identityType.isAssignableFrom(this._supportedTypeInfo.MemberName);
		}

		/**
		Gets the value or values from the Identity to match.
		*/
		public abstract isMatch(checkThis: IIdentity, identityType: TypeInfo): boolean;

		/**
		 * Utility.
		 * If criteria value starts with ~, the rest is a regular expression.
		 * If not, the match compares the two exactly.
		 * @param criteriaValue
		 * @param compareTo
		 */
		protected isExactOrRegExMatch(criteriaValue: string, compareTo: any)
		{
			if (typeof compareTo !== 'string')
				throw new ArgumentError();
			if (criteriaValue.indexOf("~") === 0)
			{
				let re = new RegExp(criteriaValue.substring(1, criteriaValue.length));
				return re.test(compareTo);
			}
			return criteriaValue === compareTo;
		}
		/**
		 * Utility.
		 * Match the value's TypeInfo.
		 * @param criterialValue
		 * @param value
		 */
		protected isTypeInfoAMatch(criteriaValue: TypeScriptTypeInfo, compareTo: any): boolean
		{
			if (compareTo instanceof TypeScriptTypeInfo)
			{
				return (<TypeInfo>compareTo).isAssignableFrom(criteriaValue);
			}
			throw new ArgumentError();
		}

		/**
		 * Utility.
		 * Match the number.
		 * @param criterialValue
		 * @param value
		 */
		protected isNumberAMatch(criteriaValue: number, compareTo: any): boolean
		{
			if (typeof compareTo !== 'number')
				throw new ArgumentError();

			return criteriaValue === compareTo;
		}

	}

	ClassInfo.define('viewSOC', BaseMatcher, null, [InterfaceID_IMatcher], null);

	/**
	IdentityMatch normally checks the typeInfo of the IIdentity object passed in
	against ResultType.
	When IIdentity object implements this, it supplies another TypeInfo,
	such as IdentityMapper's TypeToCreate.
	*/
	export abstract class BasePropertyMatcher extends BaseMatcher implements IPropertyMatcher
	{
		public constructor(supportedTypeInfo: TypeInfoSource, propertyName: string)
		{
			super(supportedTypeInfo);
			if (!propertyName)
				throw new ArgumentError('propertyName');
			this._propertyName = propertyName;
		}

		/**
		The name of the property to test.
		*/
		public get PropertyName(): string
		{
			return this._propertyName;
		}
		private _propertyName: string;

		/**
		Looks at the propertyName in checkThis to see if its value matches
		to the rules of the implementation.
		*/
		public isMatch(checkThis: IIdentity, identityType: TypeInfo): boolean
		{
			let value = checkThis[this.PropertyName];
			if (value === undefined)
				throw new ConfigurationError(`Could not find the property ${this.PropertyName} on the entity.`);
			return this.isValueAMatch(value);
		}

		/**
		 * Evaluates the value against the criteria of the subclass.
		 * @param value
		 * @Returns true when the value matches to the criteria.
		 */
		protected abstract isValueAMatch(value: any): boolean;

	}

	export class PropertyMatchersCreator extends BaseClassCreator
	{
		public SupportedTypeInfo: TypeScriptTypeInfo;
		public PropertyName: string;
		public MatchTo: any;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.SupportedTypeInfo, this.PropertyName, this.MatchTo);
		}
	}

	ClassInfo.define('viewSOC', BasePropertyMatcher, null, [InterfaceID_IPropertyMatcher], null);

	/**
	 * For matching to the TypeInfo. Criteria can either be a TypeInfo or ConstructorFunction.
	 */
	export class TypeIdentifierPropertyMatcher extends BasePropertyMatcher
	{
		public constructor(supportedTypeInfo: TypeInfoSource, propertyName: string, matchTo: TypeInfoSource)
		{
			super(supportedTypeInfo, propertyName);
			if (matchTo == null)
				throw new ArgumentError();
			this.MatchTo = TypeManager.Current.toTypeScriptTypeInfo(matchTo);
		}
		/**
		Criteria. The property's value must be an exact match, extends this, or implements this.
		*/
		public MatchTo: TypeScriptTypeInfo;

		protected isValueAMatch(value: any): boolean
		{
			if (value === null)
				return false;
			return this.isTypeInfoAMatch(this.MatchTo, value);
		}
	}

	/**
	 * For matching to a string, allowing for exact or regular expression match.
	 * For a regex, the first character must be a ~. The rest is the pattern.
	 */
	export class StringPropertyMatcher extends BasePropertyMatcher
	{
		public constructor(supportedTypeInfo: TypeInfoSource, propertyName: string, matchTo: string)
		{
			super(supportedTypeInfo, propertyName);
			if ((matchTo == null) || (typeof matchTo !== 'string'))
				throw new ArgumentError('matchTo');
			this.MatchTo = matchTo
		}
		/**
		Criteria. The property's value must be an exact case sensitive match or 
		must be a regular expression pattern preceded by "~".
		*/
		public MatchTo: string;

		protected isValueAMatch(value: any): boolean
		{
			if (value === null)
				return false;
			return this.isExactOrRegExMatch(this.MatchTo, value);
		}

	}

	/**
	 * For matching to any string within an array, allowing for exact or regular expression match.
	 * For a regex, the first character must be a ~. The rest is the pattern.
	 */
	export class ArrayOfStringsPropertyMatcher extends BasePropertyMatcher
	{
		public constructor(supportedTypeInfo: TypeInfoSource, propertyName: string, matchTo: string)
		{
			super(supportedTypeInfo, propertyName);
			if ((matchTo == null) || (typeof matchTo !== 'string'))
				throw new ArgumentError();
			this.MatchTo = matchTo
		}
		/**
		Criteria. The property's value must be an exact case sensitive match or 
		must be a regular expression pattern preceded by "~".
		*/
		public MatchTo: string;

		protected isValueAMatch(value: any): boolean
		{
			if (value === null)
				return false;
			if (!(value instanceof Array))
				throw new ArgumentError();

			let list = <Array<string>>value;
			let re: RegExp = null;
			if (this.MatchTo.indexOf("~") === 0)
				re = new RegExp(this.MatchTo.substring(1, this.MatchTo.length));
			for (let i = 0; i < list.length; i++)
			{
				if (re)
				{
					if (re.test(list[i]))
						return true;
				}
				else if (this.MatchTo === list[i])
					return true;
			}
			return false;
		}

	}

	/**
	 * For matching to a number exactly.
	 */
	export class IntegerPropertyMatcher extends BasePropertyMatcher
	{
		public constructor(supportedTypeInfo: TypeInfoSource, propertyName: string, matchTo: number)
		{
			super(supportedTypeInfo, propertyName);
			if ((matchTo == null) || (typeof matchTo !== 'number'))
				throw new ArgumentError();
			this.MatchTo = matchTo
		}
		/**
		Criteria. The exact value to match.
		*/
		public MatchTo: number;

		protected isValueAMatch(value: any): boolean
		{
			if (value === null)
				return false;
			return this.isNumberAMatch(this.MatchTo, value);
		}

	}

	/**
	 * For an enumerated type, which is effectively an integer match.
	 */
	export class EnumPropertyMatcher extends IntegerPropertyMatcher
	{
	}

	/**
	 * For matching to a string, allowing for exact or regular expression match.
	 * For a regex, the first character must be a ~. The rest is the pattern.
	 */
	export class ConstructorFunctionPropertyMatcher extends BasePropertyMatcher
	{
		public constructor(supportedTypeInfo: TypeInfoSource, propertyName: string, matchTo: Function)
		{
			super(supportedTypeInfo, propertyName);
			if ((matchTo == null) || (typeof matchTo !== 'function'))
				throw new ArgumentError('matchTo');
			this.MatchTo = matchTo
		}
		/**
		Criteria. The property's value must be an exact case sensitive match or 
		must be a regular expression pattern preceded by "~".
		*/
		public MatchTo: Function;

		protected isValueAMatch(value: any): boolean
		{
			if (value === null)
				return false;
			return this.MatchTo === value;
		}

	}
	/**
	 * Base class for evaluating a list of IMatchers using boolean logic.
	 */
	export abstract class BaseMatcherList extends BaseMatcher
	{
		public constructor(matchList: Array<IMatcher>)
		{
			super(Identity);
			this.MatchList = _.defaultTo(matchList, []);
		}

		/**
		Criteria. The Matchers.
		*/
		public MatchList: Array<IMatcher>;
	}

	/**
	 * Basically an AND operator against other matchers.
	 * NOTE: If a match's identifierSupported() function returns false,
	 * it immediately returns false.
	 */
	export class AllMatcher extends BaseMatcherList
	{
		public constructor(matchList: Array<IMatcher>)
		{
			super(matchList);
		}

		/**
		Returns false if any do not match. Returns true if all match.
		*/
		public isMatch(checkThis: IIdentity, identityType: TypeInfo): boolean
		{
			for (let i = 0; i < this.MatchList.length; i++)
			{
				if (!this.MatchList[i].identitySupported(identityType) ||
					!this.MatchList[i].isMatch(checkThis, identityType))
					return false;
			}
			return true;
		}

	}
	/**
	 * Basically an OR operator against other matchers.
	 * NOTE: If a match's identifierSupported() function returns false,
	 * it is ignored.
	 */
	export class AnyMatcher extends BaseMatcherList
	{
		public constructor(matchList: Array<IMatcher>)
		{
			super(matchList);
		}

		/**
		Returns true if any match. Returns false if none match.
		*/
		public isMatch(checkThis: IIdentity, identityType: TypeInfo): boolean
		{
			for (let i = 0; i < this.MatchList.length; i++)
			{
				if (this.MatchList[i].identitySupported(identityType)
				 && this.MatchList[i].isMatch(checkThis, identityType))
					return true;
			}
			return false;
		}

	}

	/**
	* The function pattern used by IdentityMatch's Callback.
	*/
	export type IsMatchHandler = (checkThis: IIdentity) => boolean;

	/**
	 * Hookup a callback that implements isMatchHandler to provide custom matching.
	 */
	export class CallbackMatcher extends BaseMatcher
	{
		public constructor(isMatchHandler: IsMatchHandler)
		{
			super(Identity);
			if (!isMatchHandler)
				throw new ArgumentError();
			this.IsMatchHandler = isMatchHandler;
		}

		/**
		Function callback.
		*/
		public IsMatchHandler: IsMatchHandler;

		/**
		Returns true if any match. Returns false if none match.
		*/
		public isMatch(checkThis: IIdentity, identityType: TypeInfo): boolean
		{
			return this.IsMatchHandler(checkThis);
		}

	}
}