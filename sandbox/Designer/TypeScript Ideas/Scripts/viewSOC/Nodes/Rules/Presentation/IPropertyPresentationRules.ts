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
	For implementing the presentation rules on an property. These rules
	have children that are property-level rules.
	*/

	/**
	 * The type name associated with the IPropertyPresentationRules interface.
	 */
	export const InterfaceID_IPropertyPresentationRules = "IPropertyPresentationRules";

	/**
	For implementing business logic rules on an property. 
	@interface
	*/
	export interface IPropertyPresentationRules extends IPresentationRuleWithChildren
	{
		/**
		The property name.
		*/
		PropertyName: string;

		/**
		The property type details including name.
		*/
		PropertyInfo: PropertyInfo;

	}
	InterfaceInfo.define(null, InterfaceID_IPropertyPresentationRules, [InterfaceID_IPresentationRuleWithChildren]);

	/**
	 * Class to create presentation rules for an property.
	 */
	export class PropertyPresentationRules extends PresentationRuleWithChildren implements IPropertyPresentationRules
	{
		constructor (propertyInfo: PropertyInfo, viewTypeInfo: TypeInfo, entityRules?: IEntityPresentationRules)
		{	
			if (entityRules == null)
				throw new ArgumentError();

			super(viewTypeInfo, entityRules.ModelTypeInfo.MemberName + '.' + propertyInfo.MemberName, entityRules);
			this._propertyInfo = propertyInfo;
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

	}
	export class PropertyPresentationRulesCreator extends PresentationRuleCreator
	{
		public PropertyInfo: PropertyInfo;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.PropertyInfo, this.ViewTypeInfo, this.Id, this.Parent);
		}
	}

	ClassInfo.define('viewSOC', PropertyPresentationRules, null, [InterfaceID_IPropertyPresentationRules], PropertyPresentationRulesCreator);

}