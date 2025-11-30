/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace ScriptSnippetComponentTests
	{
		export function getData(): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'ScriptSnippet';
			let fieldProp1 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp1.Property = Views.DiffResults.ScriptSnippet.PropertyDescription
			let fieldProp1Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp1Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp1Differences.Original = "OLDDESCRIPTION";
			fieldProp1Differences.Revision = "NEWDESCRIPTION";
			fieldProp1.Differences.push(fieldProp1Differences);
			data.PropertyDifferenceResults.push(fieldProp1);

			let fieldProp2 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp2.Property = Views.DiffResults.ScriptSnippet.PropertyFunctionName
			let fieldProp2Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp2Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp2Differences.Original = "OLDFUNCTIONNAME";
			fieldProp2Differences.Revision = "NEWFUNCTIONNAME";
			fieldProp2.Differences.push(fieldProp2Differences);
			data.PropertyDifferenceResults.push(fieldProp2);

			let fieldProp3 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp3.Property = Views.DiffResults.ScriptSnippet.PropertyScriptContent
			let fieldProp3Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp3Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp3Differences.Original = "OLDSCRIPT";
			fieldProp3Differences.Revision = "NEWSCRIPT";
			fieldProp3.Differences.push(fieldProp3Differences);
			data.PropertyDifferenceResults.push(fieldProp3);

			return data;

		}

		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.scriptSnippetDiffEntity, Declarations.ThemeName.ScriptDocument, 'ScriptSnippet');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			factory.register($.eliza.paragraphDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Paragraph, VersionDifferences.EnumeratedStringDifferenceResult));
			return factory;
		}

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Paragraph, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ScriptSnippet')));
			}

			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.scriptSnippetDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.isTrue(element['scriptSnippetDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.scriptSnippetDiffEntity('instance'));
				this.areIdentical('null', element.scriptSnippetDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('scriptSnippet', element.attr('type'));

			// <div class="border"><div class="content"><div name="description"></div></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));

				let fieldContainer = content.children().first();
				this.areIdentical('description', fieldContainer.attr('name'));
				this.areIdentical("&nbsp;", fieldContainer.html());
			}

			public setValue()
			{
				let element = $('<div>').addClass('parent');
				element.scriptSnippetDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });

				let data = getData();
				this.doesNotThrow(()=>element.scriptSnippetDiffEntity('setValue', data));

				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('scriptSnippet', element.attr('type'));

			// <div class="border"><div class="content"><div name="description class="paragraph"><span class="Changed">[value]</span></div></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
				let fieldContainer = content.children().first();
				this.areIdentical('description', fieldContainer.attr('name'));
				this.isTrue(fieldContainer.hasClass('paragraph'));
				let fieldDisplay = fieldContainer.children().first();
				this.isFalse(fieldDisplay.hasClass('changed'));
				this.areIdentical('OLDDESCRIPTION', fieldDisplay.text());
			}
		}
	}
}

