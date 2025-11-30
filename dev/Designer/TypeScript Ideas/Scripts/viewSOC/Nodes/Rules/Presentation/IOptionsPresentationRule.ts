/// <reference path="../../../Declarations.ts" />
/// <reference path="../../../IType.ts" />
/// <reference path="../../../Member Metadata.ts" />
/// <reference path="../../../IIdentity.ts" />
/// <reference path="../IRule.ts" />
/// <reference path="IPresentationRule.ts" />

namespace viewSOC
{
	/**
	For communicating option values to Views that implement IOptions.
	This rule allows defining the same named options. The implementer of IOptions
	should seek out an implementation of this rule that is compatible with its options
	and copy the values to itself.
	*/

	/**
	 * The Rule name associated with the IOptionsPresentationRule interface.
	 */
	export const InterfaceID_IOptionsPresentationRule = "IOptionsPresentationRule";

	/**
	For communicating option values to Views that implement IOptions.
	Generally each View with options has its own implementation of IOptions.
	That class should be created in the Options method here.
	@interface
	*/
	export interface IOptionsPresentationRule<TOptions extends IOptions> extends IPresentationRule
	{
		/**
		Access to the Options implementation.
		*/
		Options: TOptions;

	}
	InterfaceInfo.define(null, InterfaceID_IOptionsPresentationRule, [InterfaceID_IPresentationRule]);

	export class OptionsPresentationRule<TOptions extends IOptions> extends PresentationRule implements IOptionsPresentationRule<TOptions>
	{
		public constructor(viewTypeInfo: TypeInfo, options: TOptions, id?: string, parent?: IRule)
		{
			super(viewTypeInfo, id, parent);
			if (options == null)
				throw new ArgumentError();
			this.Options = options;
		}
		/**
		Access to the Options implementation.
		*/
		public Options: TOptions;

	}
	export class OptionsPresentationRuleCreator extends PresentationRuleCreator
	{
		public Options: IOptions;

		protected instanceCreator(constructorFunction: Function): IType
		{
			return new (<any>constructorFunction)(this.ViewTypeInfo, this.Options, this.Id, this.Parent);
		}
	}

	ClassInfo.define('viewSOC', OptionsPresentationRule, null, [InterfaceID_IOptionsPresentationRule], OptionsPresentationRuleCreator);

}