/// <reference path="../../../Declarations.ts" />
/// <reference path="../../../IType.ts" />
/// <reference path="../../../Member Metadata.ts" />
/// <reference path="../../../IIdentity.ts" />
/// <reference path="../IRule.ts" />
/// <reference path="../IRuleWithChildren.ts" />
/// <reference path="IBusinessLogicRule.ts" />

namespace viewSOC
{
	/**
	For implementing the business logic rules on an entity. These rules
	have children that are entity-level rules. They also have a collection of
	IPropertyBusinessLogicRules, one for each property on the entity.
	*/

	/**
	 * The type name associated with the IEntityBusinessLogicRules interface.
	 */
	export const InterfaceID_IEntityBusinessLogicRules = "IEntityBusinessLogicRules";

	/**
	For implementing business logic rules on an entity. 
	@interface
	*/
	export interface IEntityBusinessLogicRules extends IIdentityWithModel, IRuleWithChildren<IBusinessLogicRule>
	{
//		/**
//		The ModelType for this entity rule.
//		*/
//		ModelTypeInfo: TypeInfo;

		/**
		One defined for each property on the entity, holding the property business logic rules.
		*/
		PropertyRules: List<IPropertyBusinessLogicRules>;

		/**
		The list of entity level rules. It is the same as getChildren(), only with a better name.
		*/
		Rules: List<IBusinessLogicRule>;

		/**
		 * Adds all or the specified list of properties as PropertyBusinessLogicRules into the PropertyRules collection.
		 * @param propertyNames - When null, all properties registered with the ModelTypeInfo are converted.
		 * Otherwise the names specified are added, but must be in ModelTypeInfo's registered properties collection.
		 */
		autoFillPropertyRules(propertyNames?: Array<string>): void;

	}
	InterfaceInfo.define(null, InterfaceID_IEntityBusinessLogicRules, [InterfaceID_IIdentityWithModel, InterfaceID_IRuleWithChildren]);

	/**
	 * Class to create business rules for an entity. Usually you subclass for each entity
	 * and your class populates its properties and own entity level rules.
	 */
	export class EntityBusinessLogicRules extends RuleWithChildren<IBusinessLogicRule> implements IEntityBusinessLogicRules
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
		public get Rules(): List<IBusinessLogicRule>
		{
			return this.getChildren();
		}

		/**
		One defined for each property on the entity, holding the property business logic rules.
		*/
		public get PropertyRules(): List<IPropertyBusinessLogicRules>
		{
			if (this._propertyRules == null)
				this._propertyRules = new List<IPropertyBusinessLogicRules>();
			return this._propertyRules;
		}
		private _propertyRules: List<IPropertyBusinessLogicRules> = null;

		/**
		 * Adds all or the specified list of properties as PropertyBusinessLogicRules into the PropertyRules collection.
		 * @param propertyNames - When null, all properties registered with the ModelTypeInfo are converted.
		 * Otherwise the names specified are added, but must be in ModelTypeInfo's registered properties collection.
		 */
		public autoFillPropertyRules(propertyNames?: Array<string>): void
		{
			if (this._modelTypeInfo instanceof ClassInfo)
			{
				let classInfo = <ClassInfo>this._modelTypeInfo;
				if ((propertyNames == null) || !propertyNames.length)
				{
					let allProperties = classInfo.getProperties();
					allProperties.forEach(propertyInfo => new PropertyBusinessLogicRules(propertyInfo, this));
				}
				else
				{
					for (let i = 0; i < propertyNames.length; i++)
					{
						let propertyInfo = (<ClassInfo>this.ModelTypeInfo).getProperty(propertyNames[i], true);

						new PropertyBusinessLogicRules(propertyInfo, this);
					}
				}
			}
			else
				throw new NotSupportedError("The Model is not using ClassInfo.");
		}

	}
	export class EntityBusinessLogicRulesCreator extends BaseClassCreator
	{
		public ModelTypeInfo: TypeInfoSource;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.ModelTypeInfo);
		}
	}

	ClassInfo.define('viewSOC', EntityBusinessLogicRules, null, [InterfaceID_IEntityBusinessLogicRules], EntityBusinessLogicRulesCreator);

}