/// <reference path="Declarations.ts" />
/// <reference path="IType.ts" />
/// <reference path="Member Metadata.ts" />
/// <reference path="IdentityMatch.ts" />

namespace viewSOC
{
	/**
	 * The type name associated with the IIdentity interface.
	 */
	export const InterfaceID_IIdentity = "IIdentity";


/**
Provides a way to identify classes and instances of them.
@interface
*/
	export interface IIdentity extends IType
	{
		/**
		Instance specific ID.
		*/
		ID: string;

		/**
		Determines if this instance matches the criteria.
		*/
		isMatch(criteria: IdentityMatch): boolean;

	}
	InterfaceInfo.define(null, InterfaceID_IIdentity);

	/**
	 * Abstract implementation of IIdentity.
	 */
	export abstract class Identity extends TypedClass implements IIdentity
	{
		constructor(id?: string)
		{
			super();
			this._id = _.defaultTo(id, null);
		}

		/**
		* Identity of a instance.
		* Do not use the \ character because it is part of the path syntax.
		*/
		public get ID(): string
		{
			return this._id;
		}

		private _id: string;

		protected setId(id: string)
		{
			this._id = id;
		}

		/**
		 * Determines if IdentityMatch determines if the instance is a match. 
		 * @param criteria
		 */
		public isMatch(criteria: IdentityMatch): boolean
		{
			return criteria.isMatch(this);
		}

	}
	export class IdentityCreator extends BaseClassCreator
	{
		public Id: string;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.Id);
		}
	}
	ClassInfo.define('viewSOC', Identity, null, [InterfaceID_IIdentity]);


	/**
	 * The Rule name associated with the IIdentityWithModel interface.
	 */
	export const InterfaceID_IIdentityWithModel = "IIdentityWithModel";


	/**
	All rules implement this interface.
	@interface
	*/
	export interface IIdentityWithModel extends IIdentity
	{
		/**
		The MemberInfo for the model. For an entity rule, this should be the entity's MemberInfo.
		For a property, this should be the property's MemberInfo.
		*/
		ModelTypeInfo:TypeInfo;

	}
	InterfaceInfo.define(null, InterfaceID_IIdentityWithModel, [InterfaceID_IIdentity]);

	/**
	 * Matcher for the IIdentityWithModel.ModelTypeInfo property.
	 */
	export class ModelTypeInfoMatcher extends TypeIdentifierPropertyMatcher
	{
		public constructor (matchTo: TypeInfoSource)
		{
			super(MemberResolver.Current.getMemberInfo(InterfaceID_IIdentityWithModel, true), "ModelTypeInfo", matchTo);
		}
	}

}