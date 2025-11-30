/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace EntityDiffResultFactoryResolverTests
	{

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public checkDefault()
			{
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default);
			}

			public register_NoTheme()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				this.doesNotThrow(()=> testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 'Entity.Test'));

			}

			public register_Theme()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				this.doesNotThrow(()=> testItem.registerWithEntityName($.eliza.testDiffEntityWidget, "THEME", 'Entity.Test'));
			}

			public register_AllParametersUsed()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				this.doesNotThrow(()=> testItem.registerWithEntityName($.eliza.testDiffEntityWidget, "THEME",
					'Entity.Test', UI.WidgetFactory.createSelectionCriteria("STYLE1"),
					(optionsToModify: Object, theme: string, matcher?: UI.WidgetMatcher) => 
					{
						optionsToModify['PROPERTY'] = 1;
					 }));
			}

			public defineStatic_AlParametersUsed()
			{
				let testItem = Widget.DiffEntity.EntityDiffResultFactoryResolver.Default;
				this.doesNotThrow(()=> Widget.DiffEntity.EntityDiffResultFactoryResolver.define(
					$.eliza.testDiffEntityWidget, "THEME",
					'Entity.Test', UI.WidgetFactory.createSelectionCriteria("STYLE1"),
					(optionsToModify: Object, theme: string, matcher?: UI.WidgetMatcher) => 
					{
						optionsToModify['PROPERTY'] = 1;
					 }));
			}


			public tryToCreate_NoTheme_Success()
			{
				let factory = new UI.WidgetFactory();
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				factory.registerResolver(testItem);
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 'Entity.Test');

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Entity.Test');
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					factory,
					element, {}, null, matcher));
				this.areIdentical(result, element.testDiffEntityWidget('instance'));
				this.isTrue(result instanceof $.eliza.testDiffEntityWidget);
			}

			public tryToCreate_EmptyTheme_Fail()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 'Entity.Test');

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Entity.Test');
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {}, '', matcher));
				this.isNull(result);
			}

			public tryToCreate_TypeNameNotRegistered_False()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 'Entity.Test');

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'UNKNOWN');
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {}, null, matcher));
				this.isNull(result);
				this.isUndefined(element.testDiffEntityWidget('instance'));
			}

			public tryToCreate_HasTheme_Success()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, "THEME", 'Entity.Test');

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Entity.Test');
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {}, "THEME", matcher));
				this.areIdentical(result, element.testDiffEntityWidget('instance'));
				this.isTrue(result instanceof $.eliza.testDiffEntityWidget);
			}


			public tryToCreate_Style_Success()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 
					'Entity.Test', UI.WidgetFactory.createSelectionCriteria(["STYLE"]));

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher("STYLE", 'Entity.Test');
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {}, null, 
					matcher));
				this.areIdentical(result, element.testDiffEntityWidget('instance'));
				this.isTrue(result instanceof $.eliza.testDiffEntityWidget);
			}

			public tryToCreate_TwoStyles_Success()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 
					'Entity.Test', UI.WidgetFactory.createSelectionCriteria(["STYLE", "STYLE2"]));

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher("STYLE2", 'Entity.Test');
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {}, null, matcher));
				this.areIdentical(result, element.testDiffEntityWidget('instance'));
				this.isTrue(result instanceof $.eliza.testDiffEntityWidget);
			}

			public tryToCreate_StyleMismatch_Fail()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 
					'Entity.Test', UI.WidgetFactory.createSelectionCriteria(["STYLE"]));

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher("UNKNOWN", 'Entity.Test');
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {}, null, 
					matcher));
				this.isNull(result);
				this.isUndefined(element.testDiffEntityWidget('instance'));
			}

			public tryToCreate_StyleNotSupplied_Fail()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 
					'Entity.Test', UI.WidgetFactory.createSelectionCriteria(["STYLE"]));

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Entity.Test');
				
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {}, null, matcher));
				this.isNull(result);
				this.isUndefined(element.testDiffEntityWidget('instance'));
			}


			public tryToCreate_OptionsParameterNull_Success()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, null, 'Entity.Test');

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Entity.Test');
				
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, null, null, matcher));
				this.areIdentical(result, element.testDiffEntityWidget('instance'));
				this.isTrue(result instanceof $.eliza.testDiffEntityWidget);
			}

			public tryToCreate_OptionsSupplied_Success()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, "THEME", 'Entity.Test');

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Entity.Test');
				
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {'one': 1, 'two': 2}, "THEME", matcher));
				this.areIdentical(result, element.testDiffEntityWidget('instance'));
				this.isTrue(result instanceof $.eliza.testDiffEntityWidget);
				this.areIdentical(1, element.testDiffEntityWidget('option', 'one'));
				this.areIdentical(2, element.testDiffEntityWidget('option', 'two'));
			}


			public tryToCreate_OptionsSuppliedThruOptionsResolver_Success()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, "THEME", 'Entity.Test', 
					null,
					(optionsToModify: Object, theme: string, matcher?: UI.WidgetMatcher) => 
					{
						optionsToModify['ten'] = 10;
						optionsToModify['twenty'] = 20;
					 });

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Entity.Test');
				
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {}, "THEME", matcher));
				this.areIdentical(result, element.testDiffEntityWidget('instance'));
				this.isTrue(result instanceof $.eliza.testDiffEntityWidget);
				this.areIdentical(10, element.testDiffEntityWidget('option', 'ten'));
				this.areIdentical(20, element.testDiffEntityWidget('option', 'twenty'));
			}

			public tryToCreate_OptionsSuppliedThruParameterAndOptionsResolver_Success()
			{
				let testItem = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
				testItem.registerWithEntityName($.eliza.testDiffEntityWidget, "THEME", 'Entity.Test', null,
					(optionsToModify: Object, theme: string, matcher?: UI.WidgetMatcher) => 
					{
						optionsToModify['ten'] = 10;
						optionsToModify['twenty'] = 20;
					 });

				let element = $('<span>');
				let matcher = Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Entity.Test');
				
				let result;
				this.doesNotThrow(()=> result = testItem.create(
					UI.WidgetFactory.Default,
					element, {'one': 1, 'two': 2}, "THEME", matcher));
				this.areIdentical(result, element.testDiffEntityWidget('instance'));
				this.isTrue(result instanceof $.eliza.testDiffEntityWidget);
				this.areIdentical(1,  element.testDiffEntityWidget('option', 'one'));
				this.areIdentical(2,  element.testDiffEntityWidget('option', 'two'));
				this.areIdentical(10, element.testDiffEntityWidget('option', 'ten'));
				this.areIdentical(20, element.testDiffEntityWidget('option', 'twenty'));
			}

		}
	}
}

