/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace GoToComponentTests
	{
		export function getData(): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'GoTo';
			let goToStringProp = new VersionDifferences.PropertyDifferenceResult();
			goToStringProp.Property = 'Target';
			let goToStringDifferences = new VersionDifferences.EnumeratedStringDifferenceResult();
			goToStringDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			goToStringDifferences.Original = "abc";
			goToStringDifferences.Revision = "bcdef";
			goToStringProp.Differences.push(goToStringDifferences);
			data.PropertyDifferenceResults.push(goToStringProp);
			return data;

		}

		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.gotoDiffEntity, Declarations.ThemeName.ScriptDocument, 'GoTo');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			factory.registerWithModel($.eliza.stringDiffField, null, VersionDifferences.EnumeratedStringDifferenceResult);
			factory.register($.eliza.dropdownDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedStringDifferenceResult));
			return factory;
		}

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'GoTo')));
			}

			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.gotoDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.isTrue(element['gotoDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.gotoDiffEntity('instance'));
				this.areIdentical('null', element.gotoDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('goto', element.attr('type'));

			// <div class="border"><div class="content"><span name="reference"></span></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
				let goToStringContainer = content.children().first();
				this.areIdentical('reference', goToStringContainer.attr('name'));
				this.isTrue(goToStringContainer.hasClass('WidgetHolder'));
				this.isFalse(goToStringContainer.hasClass('dropdown'));
				this.areIdentical("&nbsp;", goToStringContainer.html());
			}

			public setValue_reference_ForOriginalValue()
			{
				let element = $('<div>').addClass('parent');
				element.gotoDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });

				let data = getData();
				this.doesNotThrow(()=>element.gotoDiffEntity('setValue', data));

				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('goto', element.attr('type'));
			// <div class="border"><div class="content"><span name="reference" class="diffResult Property Field ValueHolding dropdown"><span class="Changed">abc</span></span></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
				let goToStringContainer = content.children().first();
				this.areIdentical('reference', goToStringContainer.attr('name'));
				this.isTrue(goToStringContainer.hasClass('WidgetHolder'));
				this.isTrue(goToStringContainer.hasClass('dropdown'));
				let fieldDisplay = goToStringContainer.children().first();
				this.isFalse(fieldDisplay.hasClass('changed'));
				this.areIdentical('abc', fieldDisplay.text());
			}

			public setValue_reference_ForRevisionValue()
			{
				let element = $('<div>').addClass('parent');
				element.gotoDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Revision
				 });

				let data = getData();
				this.doesNotThrow(()=>element.gotoDiffEntity('setValue', data));

				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('goto', element.attr('type'));
			// <div class="border"><div class="content"><span name="reference" class="diffResult Property Field ValueHolding dropdown"><span class="Changed">abc</span></span></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
				let goToStringContainer = content.children().first();
				this.areIdentical('reference', goToStringContainer.attr('name'));
				this.isTrue(goToStringContainer.hasClass('WidgetHolder'));
				this.isTrue(goToStringContainer.hasClass('dropdown'));
				let fieldDisplay = goToStringContainer.children().first();
				this.isTrue(fieldDisplay.hasClass('changed'));
				this.areIdentical('bcdef', fieldDisplay.text());
			}
		}
	}
}

