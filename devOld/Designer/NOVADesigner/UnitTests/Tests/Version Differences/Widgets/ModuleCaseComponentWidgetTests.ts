/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace ModuleCaseComponentTests
	{
		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.moduleCaseDiffEntity, Declarations.ThemeName.ScriptDocument, 'ModuleCase');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			return factory;
		}

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ModuleCase')));
			}

			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.moduleCaseDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.isTrue(element['moduleCaseDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.moduleCaseDiffEntity('instance'));
				this.areIdentical('null', element.moduleCaseDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.isTrue(element.hasClass('block'));
				this.areIdentical('moduleCase', element.attr('type'));

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));

			// <div name="case"><span class="action">Case</span></div>
				let caseContainer = content.children().first();
				this.areIdentical('case', caseContainer.attr('name'));
				let caseHolder = caseContainer.children().first();
				this.isTrue(caseHolder.hasClass('action'));
				this.areIdentical("Case", caseHolder.html());
			}

		}
	}
}

