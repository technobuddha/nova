/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace WidgetFactoryTests
	{
		export class TestCustomWidgetFactoryResolver extends UI.BaseWidgetFactoryResolver<UI.WidgetFactoryRegistration>
		{
			public find(sourceFactory: UI.WidgetFactory, 
				theme: string, matcher: UI.WidgetMatcher): UI.WidgetFactoryRegistration
			{
				throw new Error('not supported');
			}
			public create(sourceFactory: UI.WidgetFactory, 
				element: JQuery, options: {}, theme: string, matcher?: UI.WidgetMatcher): JQueryUI.WidgetInstance
			{
				options['PROPERTY'] = "Resolver";
				element.testWidget(options);
				return element.testWidget('instance');
			}
		}

		class DataThatMapsToTestWidget
		{
		}
		class DataThatMapsToTestWidget2
		{
		}

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public checkDefault()
			{
				this.isNotNull(UI.WidgetFactory.Default);
			}

			public createMatcher_AllParameters()
			{
				let matcher = UI.WidgetFactory.createMatcher("STYLE", DataThatMapsToTestWidget, "PROPERTY");
				this.areIdentical("STYLE", matcher[UI.StyleWidgetFilter]);
				this.areIdentical(DataThatMapsToTestWidget, matcher[UI.ModelWidgetFilter]);
				this.areIdentical("PROPERTY", matcher[UI.PropertyWidgetFilter]);
			}
			public createSelectionCriteria_AllParameters()
			{
				let selCriteria = UI.WidgetFactory.createSelectionCriteria("STYLE", DataThatMapsToTestWidget, "PROPERTY");
				this.areIdentical("STYLE", selCriteria.Criteria[UI.StyleWidgetFilter]);
				this.areIdentical(DataThatMapsToTestWidget, selCriteria.Criteria[UI.ModelWidgetFilter]);
				this.areIdentical("PROPERTY", selCriteria.Criteria[UI.PropertyWidgetFilter]);
			}

			public register_NoTheme()
			{
				let testItem = new UI.WidgetFactory();
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				this.isNull(testItem.find(null, matcher));
				let selCriteria = UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget);
				testItem.register($.eliza.testWidget, null, selCriteria);
				let registration = testItem.find(null, matcher);
				this.isNotNull(registration);
				this.areIdentical(Declarations.ThemeName.Default, registration.Theme);
				this.isNull(registration.OptionsResolver);
				this.areIdentical(selCriteria, registration.SelectionCriteria);
				this.areIdentical(registration.WidgetConstructorFunction, $.eliza.testWidget);
			}

			public register_NoSelectionCriteria()
			{
				let testItem = new UI.WidgetFactory();
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				this.isNull(testItem.find(null, matcher));
				testItem.register($.eliza.testWidget, null, null);
				let registration = testItem.find(null, matcher);
				this.isNotNull(registration);
				this.areIdentical(Declarations.ThemeName.Default, registration.Theme);
				this.isNull(registration.OptionsResolver);
				this.isNull(registration.SelectionCriteria);
				this.areIdentical(registration.WidgetConstructorFunction, $.eliza.testWidget);
			}


			public register_Theme()
			{
				let testItem = new UI.WidgetFactory();
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				this.isNull(testItem.find(["THEME"], matcher));
				let selCriteria = UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget);
				testItem.register($.eliza.testWidget, "THEME", selCriteria);
				let registration = testItem.find(['THEME'], matcher);
				this.isNotNull(registration);
				this.areIdentical('THEME', registration.Theme);
				this.isNull(registration.OptionsResolver);
				this.areIdentical(selCriteria, registration.SelectionCriteria);
				this.areIdentical(registration.WidgetConstructorFunction, $.eliza.testWidget);
			}

			public register_AllParametersUsed()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, "THEME", 
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget), 
					(optionsToModify: Object, theme: string, matcher?: UI.WidgetMatcher) => 
					{
						optionsToModify['PROPERTY'] = 1;
					 });
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				let registration = testItem.find(['THEME'], matcher);
				this.isNotNull(registration);
				this.areIdentical('THEME', registration.Theme);
				this.isNotNull(registration.OptionsResolver);
				this.isNotNull(registration.SelectionCriteria);
				this.areIdentical(registration.WidgetConstructorFunction, $.eliza.testWidget);
			}

	

			public create_NoTheme_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null, 
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_ModelNameNotRegistered_Error()
			{
				let testItem = new UI.WidgetFactory();
				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				let result;
				this.throws(()=> result = testItem.create(element, {}, null, matcher));
			}

			public create_HasTheme_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, "THEME",
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, ["THEME"], matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_HasTheme_PassInNullTheme_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, "THEME",
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				this.throws(()=> testItem.create(element, {}, null, matcher));
			}

			public create_HasTheme_PassInWrongTheme_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, "THEME",
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				this.throws(()=> testItem.create(element, {}, ["UNKNOWN"], matcher));
			}

			public create_MatchTwoEntities_FindFirst_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, [DataThatMapsToTestWidget, DataThatMapsToTestWidget2]));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget);
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_MatchTwoEntities_FindLast_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, [DataThatMapsToTestWidget, DataThatMapsToTestWidget2]));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget2);
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}


			public create_ModelMismatch_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget2);
				this.throws(()=> testItem.create(element, {}, null, matcher));
			}

			public create_MatcherNotSuppliedToCreate_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register( $.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget));

				let element = $('<span>');
				this.throws(()=> testItem.create(element, {}, null, null));
			}

			public create_MatchProperty_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, null, "Property1"));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, null, "Property1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_MatchTwoProperties_FindFirst_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, null, ["Property1", "Property2"]));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, null, "Property1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_MatchTwoProperties_FindLast_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register( $.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, null, ["Property1", "Property2"]));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, null, "Property2");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}


			public create_MatchProperty_PropertyMismatch_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, null, ["Property1", "Property2"]));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, null, "UNKNOWN");
				this.throws(()=> testItem.create(element, {}, null, matcher));
			}

			public create_PropertyNotSuppliedToCreate_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, null, ["Property1", "Property2"]));

				let element = $('<span>');
				this.throws(()=> testItem.create(element, {}, null, null));
			}

			public create_MatchModelAndProperty_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget, "Property1"));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget, "Property1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_MatchModelAndProperty_EntityMismatch_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget, "Property1"));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget2, "Property1");
				this.throws(()=> testItem.create(element, {}, null, matcher));
			}

			public create_MatchEntityAndProperty_PropertyMismatch_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(null, DataThatMapsToTestWidget, "Property1"));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher(null, DataThatMapsToTestWidget, "Property2");
				this.throws(()=> testItem.create(element, {}, null, matcher));
			}

// ---
			public create_MatchStyle_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria("STYLE1"));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_MatchTwoStyles_FindFirst_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(["STYLE1", "STYLE2"]));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_MatchTwoStyles_FindLast_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(["STYLE1", "STYLE2"]));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE2");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}


			public create_MatchStyle_StyleMismatch_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria(["STYLE1", "STYLE2"]));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("UNKNOWN");
				this.throws(()=> testItem.create(element, {}, null, matcher));
			}

			public create_MatchStyle_StyleNotSuppliedToCreate_Error()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null,
					UI.WidgetFactory.createSelectionCriteria("STYLE1"));

				let element = $('<span>');
				this.throws(()=> testItem.create(element, {}, null, null));
			}

			public create_OptionsParameterNull_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null, 
					UI.WidgetFactory.createSelectionCriteria("STYLE1"));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, null, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
			}

			public create_OptionsSupplied_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null, 
					UI.WidgetFactory.createSelectionCriteria("STYLE1"));

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {'one': 1, 'two': 2}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
				this.areIdentical(1, element.testWidget('option', 'one'));
				this.areIdentical(2, element.testWidget('option', 'two'));
			}


			public create_OptionsSuppliedThruOptionsResolver_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null, 
					UI.WidgetFactory.createSelectionCriteria("STYLE1"),
					(optionsToModify: Object, theme: string, matcher?: UI.WidgetMatcher) => 
					{
						optionsToModify['ten'] = 10;
						optionsToModify['twenty'] = 20;
					 });

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
				this.areIdentical(10, element.testWidget('option', 'ten'));
				this.areIdentical(20, element.testWidget('option', 'twenty'));
			}

			public create_OptionsSuppliedThruParameterAndOptionsResolver_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null, 
					UI.WidgetFactory.createSelectionCriteria("STYLE1"),
					(optionsToModify: Object, theme: string, matcher?: UI.WidgetMatcher) => 
					{
						optionsToModify['ten'] = 10;
						optionsToModify['twenty'] = 20;
					 });

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {'one': 1, 'two': 2}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
				this.areIdentical(1,  element.testWidget('option', 'one'));
				this.areIdentical(2,  element.testWidget('option', 'two'));
				this.areIdentical(10, element.testWidget('option', 'ten'));
				this.areIdentical(20, element.testWidget('option', 'twenty'));
			}


			public create_OptionsResolverUsingCriteria_Success()
			{
				let testItem = new UI.WidgetFactory();
				testItem.register($.eliza.testWidget, null, 
					UI.WidgetFactory.createSelectionCriteria("STYLE1"),
					(optionsToModify: Object, theme: string, matcher?: UI.WidgetMatcher) => 
					{
						optionsToModify['1'] = matcher[UI.StyleWidgetFilter];
					 });

				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE1");
				let result;
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
				this.areIdentical("STYLE1", element.testWidget('option', '1'));
			}

			public registerResolver_andCreate()
			{
				let testItem = new UI.WidgetFactory();
				testItem.registerResolver(new TestCustomWidgetFactoryResolver());
				let result;
				let element = $('<span>');
				let matcher = UI.WidgetFactory.createMatcher("STYLE");
				this.doesNotThrow(()=> result = testItem.create(element, {}, null, matcher));
				this.areIdentical(result, element.testWidget('instance'));
				this.isTrue(result instanceof $.eliza.testWidget);
				this.areIdentical('Resolver', element.testWidget('option', 'PROPERTY'));

			}

		}
	}
}

