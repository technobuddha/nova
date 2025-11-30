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
	For implementing the business logic rules on an property. These rules
	have children that are property-level rules.
	*/

	/**
	 * The type name associated with the IPropertyBusinessLogicRules interface.
	 */
	export const InterfaceID_IPropertyBusinessLogicRules = "IPropertyBusinessLogicRules";

	/**
	For implementing business logic rules on an property. 
	@interface
	*/
	export interface IPropertyBusinessLogicRules extends IIdentityWithModel, IRuleWithChildren<IBusinessLogicRule>
	{
		PropertyName: string;

		/**
		The property type details including name.
		*/
		PropertyInfo: PropertyInfo;

		/**
		The rules specific to this property.
		*/
		Rules: List<IBusinessLogicRule>;

		/**
		Default value for the property.
		*/
		DefaultValue: any;

		/**
		Transfers the property value onto the entity.
		*/
		setPropertyValue(entity: any, propertyValue: any): void;

		/**
		Retrieves the property value from the entity.
		*/
		getPropertyValue(entity: any): any;

		/**
		Assigns the property to the default value, which comes from the DefaultValue property.
		*/
		applyDefaultValue(entity: any): void;

	}
	InterfaceInfo.define(null, InterfaceID_IPropertyBusinessLogicRules, [InterfaceID_IIdentityWithModel]);

	/**
	 * Class to create business rules for an property. Usually you subclass for each property
	 * and your class populates its properties and own property level rules.
	 * Its ID will always be [Entity member name].[propertyname].
	 * The entity is always the parent
	 */
	export class PropertyBusinessLogicRules extends RuleWithChildren<IBusinessLogicRule> implements IPropertyBusinessLogicRules
	{
		constructor (propertyInfo: PropertyInfo, entityRules: IEntityBusinessLogicRules)
		{	
			if (entityRules == null)
				throw new ArgumentError('entityRules');
			if (propertyInfo == null)
				throw new ArgumentError('propertyInfo');

			super(entityRules.ModelTypeInfo.MemberName + '.' + propertyInfo.MemberName, entityRules);

			this._propertyInfo = propertyInfo;
			this._defaultValue = this._propertyInfo.PropertyTypeInfo.DefaultValue;

			entityRules.PropertyRules.add(this);
		}

		/**
		The PropertyInfo determined from the EntityType and property name.
		*/
		public get PropertyInfo(): PropertyInfo
		{
			return this._propertyInfo;
		}
		private _propertyInfo: PropertyInfo

		/**
		The property name.
		*/
		public get PropertyName(): string
		{
			return this.PropertyInfo.MemberName;
		}

		/**
		The ModelType for this property rule.
		*/
		public get ModelTypeInfo(): TypeInfo
		{
			return this._propertyInfo.PropertyTypeInfo;
		}


		/**
		The default value to assign when using applyDefaultValue
		*/
		public get DefaultValue(): any
		{
			return this._defaultValue;
		}
		private _defaultValue: any;

		public set DefaultValue(value: any)
		{
			this._defaultValue = value;
		}


		/**
		One defined for each property on the property, holding the property business logic rules.
		*/
		public get Rules(): List<IBusinessLogicRule>
		{
			return this.getChildren();
		}


		/**
		Transfers the property value onto the entity.
		This class expects the property Name to be an existing property name in the entity:
		entity[this.PropertyName] !== undefined.
		*/
		public setPropertyValue(entity: any, propertyValue: any): void
		{
			if (entity == null)
				throw new ArgumentError();
			if (entity[this.PropertyName] !== undefined)
				entity[this.PropertyName] = this.ModelTypeInfo.resolveValue(propertyValue);
			else
				throw new NotSupportedError('Property name [' + this.PropertyName + '] does not exist on the entity class.');
		}

		/**
		Retrieves the property value from the entity.
		This class expects the property Name to be an existing property name in the entity:
		entity[this.propertyName] !== undefined.
		*/
		public getPropertyValue(entity: any): any
		{
			if (entity == null)
				throw new ArgumentError();
			if (entity[this.PropertyName] !== undefined)
				return entity[this.PropertyName];
			else
				throw new NotSupportedError('Property name [' + this.PropertyName + '] does not exist on the entity class.');
		}

		/**
		Assigns the property to the default value.
		*/
		public applyDefaultValue(entity: any): void
		{
			this.setPropertyValue(entity, this.DefaultValue);
		}
	}


	export class PropertyBusinessLogicCreator extends BaseClassCreator
	{
		public PropertyName: string;
		public Parent: IEntityBusinessLogicRules;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.PropertyName, this.Parent);
		}
	}


	ClassInfo.define('viewSOC', PropertyBusinessLogicRules, null, [InterfaceID_IPropertyBusinessLogicRules], PropertyBusinessLogicCreator);

}