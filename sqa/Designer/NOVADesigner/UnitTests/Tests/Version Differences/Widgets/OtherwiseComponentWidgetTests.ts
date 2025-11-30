/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace OtherwiseComponentTests
	{
		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.otherwiseDiffEntity, Declarations.ThemeName.ScriptDocument, 'OtherwiseBlock');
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
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'OtherwiseBlock')));
			}

			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.otherwiseDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.isTrue(element['otherwiseDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.otherwiseDiffEntity('instance'));
				this.areIdentical('null', element.otherwiseDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.isTrue(element.hasClass('block'));
				this.areIdentical('otherwise', element.attr('type'));
				this.areIdentical('otherwise', element.attr('branchType'));

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));

			// <div name="condition" class="action">Otherwise</div>
				let caseContainer = content.children().first();
				this.areIdentical('condition', caseContainer.attr('name'));	//no, its not 'otherwise'
				this.isTrue(caseContainer.hasClass('action'));
				this.areIdentical("Otherwise", caseContainer.html());
			}

		}
	}
}

