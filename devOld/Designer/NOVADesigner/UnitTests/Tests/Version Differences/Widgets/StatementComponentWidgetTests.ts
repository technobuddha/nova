/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace StatementComponentTests
	{

		export function getData(): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'Statement';

			let fieldProp5 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp5.Property = Views.DiffResults.Statement.PropertyTags;
			data.PropertyDifferenceResults.push(fieldProp5);
			let fieldProp5Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp5Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp5Differences.Original = "OLDTAGS = ABC";
			fieldProp5Differences.Revision = "NEWTAGS = DEF";
			fieldProp5.Differences.push(fieldProp5Differences);

			let fieldProp6 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp6.Property = Views.DiffResults.Statement.PropertyPrompt;
			data.PropertyDifferenceResults.push(fieldProp6);
			let fieldProp6Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp6Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp6Differences.Original = "OLDPROMPT";
			fieldProp6Differences.Revision = "NEWPROMPT";
			fieldProp6.Differences.push(fieldProp6Differences);

			return data;
		}

		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.statementDiffEntity, Declarations.ThemeName.ScriptDocument, 'Statement');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);

			factory.register($.eliza.promptListDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult));
			factory.register($.eliza.tagsDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Tags, VersionDifferences.FreeFormStringDifferenceResult));
			return factory;
		}

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Statement')));
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Tags, VersionDifferences.FreeFormStringDifferenceResult)));
			}



			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.statementDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.statementDiffEntity({}));
				this.isTrue(element['statementDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.statementDiffEntity('instance'));
				this.areIdentical('null', element.statementDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('statement', element.attr('type'));
/*
<div class="border">
	<div class="content">
		<div name="questionTags" tags" rowclass="tags">
			<span class="ui-icon ui-icon-tag" />
			<span class="tagDisplay">&nbsp;</span>
		</div>
		<div name="prompts" class="promptList">[Value]</div>
	</div>
</div>
*/				
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));

				let fieldDetails = content.children().first();
				this.areIdentical(Views.DiffResults.Statement.PropertyTags, fieldDetails.attr('name'));
//				this.areIdentical("tags", fieldDetails.attr('rowclass'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.Statement.PropertyPrompt, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

			}

			public setValue()
			{
				let element = $('<div>').addClass('parent');
				element.statementDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.statementDiffEntity({}));
				this.isTrue(element['statementDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.statementDiffEntity('instance'));
				this.areIdentical('null', element.statementDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('statement', element.attr('type'));

				let data = getData();
				element.statementDiffEntity('setValue', data);

/*
<div class="border">
	<div class="content">
		<div name="questionTags" tags" rowclass="tags">
			<span class="ui-icon ui-icon-tag" />
			<span class="tagDisplay">&nbsp;</span>
		</div>
		<div name="prompts" class="promptList">[Value]</div>
	</div>
</div>
*/				
				let fieldDetails = element.children().first();

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));

				fieldDetails = content.children().first();
				this.areIdentical(Views.DiffResults.Statement.PropertyTags, fieldDetails.attr('name'));
				this.areIdentical("tags", fieldDetails.attr('rowclass'));
				this.isTrue(fieldDetails.hasClass('tags'));
				let innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical(2, innerFieldDetails.children().length);
				this.isTrue(innerFieldDetails.children().first().hasClass('ui-icon-tag'));
				let tagDisplayContainer = innerFieldDetails.children(':nth-child(2)').first();
				this.isTrue(tagDisplayContainer.hasClass('tagDisplay'));
				this.isTrue(tagDisplayContainer.html().indexOf("OLDTAGS = ABC") > -1);


				fieldDetails = content.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.Statement.PropertyPrompt, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDPROMPT") > -1);
			}

		}
	}
}

