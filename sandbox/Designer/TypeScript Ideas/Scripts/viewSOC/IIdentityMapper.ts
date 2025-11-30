/// <reference path="Declarations.ts" />
/// <reference path="IIdentity.ts" />
/// <reference path="Member Metadata.ts" />


namespace viewSOC
{
	/**
	 * The type name associated with the IIdentityMapper interface.
	 */
	export const InterfaceID_IIdentityMapper_Of_T = "IIdentityMapper_Of_T";

	/**
	IdentityFactory maintains objects with this interface.
	Each describes a case that the factory uses to create an IIdentity based class.
	* The TypeToCreate must be assigned to the class to create.
	* The ID is used to uniquely identify this IdentityMapper. It is not used to 
	  supply a value to the ID property of each new Identity created from this Mapper.
	*/
	export interface IIdentityMapper<T extends IIdentity> extends IIdentity, IIdentityWithModel
	{
		/**
		 The constructor function of the class that implements IIdentity for the factory to create.
		This property is associated with IResultTypeRedirect.
		*/
		TypeToCreate: Function;

		/**
		 The recommended type to select this IdentityMapper, such as the model associated with it.
		For searches with isMatch, use ModelTypeInfoMatcher.
		*/
// from IIdentityWithModel		ModelTypeInfo: TypeInfo;

		/**
		 A list of category strings that can be used to select this IdentityMapper 
		For searches with isMatch, use CategoriesMatcher.
		*/
		Categories: Array<string>;

		/** 
		Determines if this IdentityMapper matches to the criteria supplied 
		*/
		isMatch(criteria: IdentityMatch): boolean;

		/**
		Creates an instance of the ClassCreator. Use this instance
		to create the actual instance associated with this Mapper.
		*/
		makeClassCreatorInstance(): IClassCreator;
	}
	InterfaceInfo.define(null, InterfaceID_IIdentityMapper_Of_T, [InterfaceID_IIdentity, InterfaceID_IIdentityWithModel]);

	/**
	 * Implementation of IIdentityMapper.
	 */
	export class IdentityMapper<T extends IIdentity> extends Identity implements IIdentityMapper<T>
	{
		constructor(typeToCreate: Function, modelType?: TypeInfoSource, id?: string, categories?: Array<string>)
		{
			super(id);
			if (!typeToCreate)
				throw new ArgumentError();
			this.TypeToCreate = typeToCreate;
			this.ModelTypeInfo = TypeInfo.retrieveTypeInfo(_.defaultTo(modelType, null), true);
			this.Categories = _.defaultTo(categories, null);
		}

		/**
		 The constructor function of the class that implements IIdentity for the factory to create.
		*/
		public TypeToCreate: Function;
	
		/**
		 The recommended type to select this IdentityMapper, such as the model associated with it.
		*/
		public ModelTypeInfo: TypeInfo;

		/**
		 A list of category strings that can be used to select this IdentityMapper 
		*/
		public Categories: Array<string>;

		/** 
		Determines if this IdentityMapper matches to the criteria supplied 
		*/
		public isMatch(criteria: IdentityMatch): boolean
		{
			return criteria.isMatch(this);
		}

		/**
		Creates an instance of the ClassCreator. Use this instance
		to create the actual instance associated with this Mapper.
		*/
		public makeClassCreatorInstance(): IClassCreator
		{
			let info = <ClassInfo>TypeInfo.retrieveTypeInfo(this.TypeToCreate);
			return info.makeClassCreatorInstance();
		}

		public getMatchResultTypeInfo(): TypeInfo
		{
			return TypeInfo.retrieveTypeInfo(this.TypeToCreate);
		}
	}
	export class IdentityMapperCreator extends IdentityCreator
	{
		public TypeToCreate: Function;
		public ModelTypeInfo: TypeInfo;
		public Categories: Array<string>;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.TypeToCreate, this.ModelTypeInfo, this.Id, this.Categories);
		}
	}
	ClassInfo.define('viewSOC', IdentityMapper, null,
		[InterfaceID_IIdentityMapper_Of_T], IdentityMapperCreator);

	/**
	 * Matcher for the IdentityMapper.TypeToCreate property.
	 */
	export class TypeToCreateMatcher extends TypeIdentifierPropertyMatcher
	{
		public constructor (matchTo: TypeInfoSource)
		{
			super(IdentityMapper, "TypeToCreate", matchTo);
		}

		protected isValueAMatch(value: any): boolean
		{
			if (value === null)
				return false;
			let typeInfo = TypeManager.Current.toTypeScriptTypeInfo(value);
			if (!typeInfo)
				throw new ArgumentError();
			return this.isTypeInfoAMatch(this.MatchTo, typeInfo);
		}

	}

	/**
	 * Matcher for the IdentityMapper.Categories property.
	 */
	export class CategoriesMatcher extends ArrayOfStringsPropertyMatcher
	{
		public constructor (matchTo: string)
		{
			super(IdentityMapper, "Categories", matchTo);
		}
	}

}