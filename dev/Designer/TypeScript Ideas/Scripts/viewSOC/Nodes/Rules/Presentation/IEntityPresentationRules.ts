/// <reference path="../../../Declarations.ts" />
/// <reference path="../../../IType.ts" />
/// <reference path="../../../Member Metadata.ts" />
/// <reference path="../../../IIdentity.ts" />
/// <reference path="../IRule.ts" />
/// <reference path="../IRuleWithChildren.ts" />
/// <reference path="IPresentationRule.ts" />
/// <reference path="IPresentationRuleWithChildren.ts" />

namespace viewSOC
{
	/**
	For implementing the business logic rules on an entity. These rules
	have children that are entity-level rules. They also have a collection of
	IPropertyPresentationRules, one for each property on the entity.
	*/

	/**
	 * The type name associated with the IEntityPresentationRules interface.
	 */
	export const InterfaceID_IEntityPresentationRules = "IEntityPresentationRules";

	/**
	For implementing business logic rules on an entity. 
	@interface
	*/
	export interface IEntityPresentationRules extends IPresentationRuleWithChildren, IIdentityWithModel
	{

//		/**
//		The ModelType for this entity rule.
//		*/
//		ModelTypeInfo: TypeInfo;

		/**
		One defined for each property on the entity, holding the property business logic rules.
		*/
		PropertyRules: List<IPropertyPresentationRules>;

	}
	InterfaceInfo.define(null, InterfaceID_IEntityPresentationRules, [InterfaceID_IPresentationRuleWithChildren, InterfaceID_IIdentityWithModel]);

	/**
	 * Class to create business rules for an entity. Usually you subclass for each entity
	 * and your class populates its properties and own entity level rules.
	 */
	export class EntityPresentationRules extends PresentationRuleWithChildren implements IEntityPresentationRules
	{
		/**
		 * Constructor
		 * @param source - either the function constructor or an instance of the type.
		 */
		constructor (modelTypeInfo: TypeInfoSource)
		{
			super(null);
			if (modelTypeInfo == null)
				throw new ArgumentError();
			this._modelTypeInfo = TypeManager.Current.toTypeInfo(modelTypeInfo);
			this.setId(this._modelTypeInfo.MemberName);
			this._propertyRules = null;
		}

		/**
		The ModelType for this entity rule.
		*/
		public get ModelTypeInfo(): TypeInfo
		{
			return this._modelTypeInfo;
		}
		private _modelTypeInfo: TypeInfo;

		/**
		Exposes the full path to the membername.
		*/
		public get EntityName(): string
		{
			return this._modelTypeInfo.MemberName;
		}

		/**
		The list of entity level rules. It is the same as getChildren(), only with a better name.
		*/
		public get Rules(): List<IPresentationRule>
		{
			return this.getChildren();
		}

		/**
		One defined for each property on the entity, holding the property business logic rules.
		*/
		public get PropertyRules(): List<IPropertyPresentationRules>
		{
			if (this._propertyRules == null)
				this._propertyRules = new List<IPropertyPresentationRules>();
			return this._propertyRules;
		}
		private _propertyRules: List<IPropertyPresentationRules> = null;


	}
	export class EntityPresentationRulesCreator extends BaseClassCreator
	{
		public ModelTypeInfo: TypeInfoSource;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.ModelTypeInfo);
		}
	}

	ClassInfo.define('viewSOC', EntityPresentationRules, null, [InterfaceID_IEntityPresentationRules], EntityPresentationRulesCreator);

}