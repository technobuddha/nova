/// <reference path="../../../../../../Scripts/ViewSOC/IType.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/IdentityMatch.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/IIdentity.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Member Metadata.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/IRule.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/IRuleWithChildren.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/Presentation/IPresentationRule.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/Presentation/IPresentationRuleWithChildren.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/Presentation/IOptionsPresentationRule.ts" />
/// <reference path="../../../../../../Scripts/ViewSOC/Nodes/Rules/Presentation/IEntityPresentationRules.ts" />
/// <reference path="../../../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../../../Data For Tests/ForTypeManagement.ts" />

namespace Tests
{
	export namespace OptionsPresentationRuleTests
	{
		const localNamespace = 'Tests.OptionsPresentationRulesTests';

		export const option_TestClassOption1 = "Option1";
		export class OptionsForTestViewWithOptions extends viewSOC.FieldViewOptions
		{
			public constructor(container: viewSOC.IOptionsContainer)
			{
				super(container);
				this.init(option_TestClassOption1, 1);
			}

			public get one(): number
			{
				return this.get(option_TestClassOption1);
			}
			public set one(value: number)
			{
				this.set(option_TestClassOption1, value);
			}
		}

		export class TestViewWithOptions extends viewSOC.FieldView<number>
		{
			protected updateElementWithValue(element: JQuery, value: number)
			{
			}
			public get Options(): OptionsForTestViewWithOptions
			{
				return <OptionsForTestViewWithOptions>super.Options;
			}

			protected get OptionsConstructorFunction(): Function
			{
				return OptionsForTestViewWithOptions;
			}

		}


		export class TestCases extends tsUnit.TestClassExtended {

			public constructor_validParameters_NoParent()
			{
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.ClassInfo(typeManager, localNamespace, TestViewWithOptions, 'viewSOC', null, viewSOC.FieldViewCreator);

				let viewTypeInfo = viewSOC.TypeInfo.retrieveTypeInfo(TestViewWithOptions);
				let options = new OptionsForTestViewWithOptions(null);
				this.areIdentical(1, options.one);
				options.one = 100;
				this.areIdentical(100, options.one);
				let testItem: viewSOC.OptionsPresentationRule<OptionsForTestViewWithOptions> = null;
				this.doesNotThrow(()=> testItem = 
					new viewSOC.OptionsPresentationRule<OptionsForTestViewWithOptions>(viewTypeInfo, options, "ID", null));
				this.areIdentical("ID", testItem.ID);
				this.areIdentical(options, testItem.Options);
				this.isNull(testItem.Parent);
				this.areIdentical(viewTypeInfo, testItem.ViewTypeInfo);

			}


			public transferToView()
			{
				let typeManager = new viewSOC.TypeManager(viewSOC.TypeManager.Default);
				new viewSOC.ClassInfo(typeManager, localNamespace, TestViewWithOptions, 'viewSOC', null, viewSOC.FieldViewCreator);

				let viewTypeInfo = viewSOC.TypeInfo.retrieveTypeInfo(TestViewWithOptions);
				let options = new OptionsForTestViewWithOptions(null);
				this.areIdentical(1, options.one);
				options.one = 100;
				this.areIdentical(100, options.one);
				let testItem: viewSOC.OptionsPresentationRule<OptionsForTestViewWithOptions> = null;
				this.doesNotThrow(()=> testItem = 
					new viewSOC.OptionsPresentationRule<OptionsForTestViewWithOptions>(viewTypeInfo, options, "ID", null));

				let modelTypeInfo = typeManager.getTypeInfo(Number);

				let view = new TestViewWithOptions(modelTypeInfo, "TestView", null);
				view.Context.PresentationRules.add(testItem);
				this.areIdentical(100, view.Options.one);
			}

		}
	}
}