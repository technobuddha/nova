/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace ConditionBlockComponentTests
	{
		export function getFactory(): UI.WidgetFactory
		{
			let expressionFactory = Tests.VersionDiff.Widgets.ConditionExpressionTests.getFactory();
			let groupFactory = Tests.VersionDiff.Widgets.ConditionGroupTests.getFactory(expressionFactory);
			let factory = new UI.WidgetFactory(groupFactory);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.conditionBlockDiffEntity, 
				Declarations.ThemeName.ScriptDocument, 'ConditionBlock');
			resolver.registerWithEntityName($.eliza.conditionExpressionDiffEntity, 
				Declarations.ThemeName.ScriptDocument, 'ConditionExpression');
			resolver.registerWithEntityName($.eliza.conditionGroupDiffEntity, 
				Declarations.ThemeName.ScriptDocument, 'ConditionGroup');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);

			return factory;
		}

		export function getConditionExpressionData(
			conditionOperator: VersionDifferences.ConditionOperatorEnum): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'ConditionBlock';

			let fieldProp = new VersionDifferences.PropertyDifferenceResult();
			fieldProp.Property = 'Condition';
			data.PropertyDifferenceResults.push(fieldProp);
			let expressionData = Tests.VersionDiff.Widgets.ConditionExpressionTests.getData(conditionOperator);
			fieldProp.Differences.push(expressionData);

			return data;
		}

		export function getConditionGroupData(
			conditionOperator: VersionDifferences.ConditionConjunctionEnum): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'ConditionBlock';

			let fieldProp = new VersionDifferences.PropertyDifferenceResult();
			fieldProp.Property = 'Condition';
			data.PropertyDifferenceResults.push(fieldProp);
			let groupData = Tests.VersionDiff.Widgets.ConditionGroupTests.getData(conditionOperator);
			fieldProp.Differences.push(groupData);

			return data;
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
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ConditionBlock')));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ConditionExpression')));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ConditionGroup')));
			}

			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.conditionBlockDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.conditionBlockDiffEntity({}));
				this.isTrue(element['conditionBlockDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.conditionBlockDiffEntity('instance'));
				this.areIdentical('null', element.conditionBlockDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('conditionBlock', element.attr('type'));

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div name="condition" class="condition">
	<div class="conditionExpression">
				[content]
	</div>
</div>

				or 

<div name="condition" class="condition">
	<div class="conditionGroup">
				[content]
	</div>
</div>
*/
				let conditionContainer = content.children().first();
				this.areIdentical('condition', conditionContainer.attr('name'));
				this.isTrue(conditionContainer.hasClass('condition'));
				
				this.areIdentical("", conditionContainer.html());
			}

			public setValue_ConditionExpression()
			{
				let element = $('<div>').addClass('parent');
				element.conditionBlockDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.conditionBlockDiffEntity({}));
				this.isTrue(element['conditionBlockDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.conditionBlockDiffEntity('instance'));
				this.areIdentical('null', element.conditionBlockDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('conditionBlock', element.attr('type'));

				let data = getConditionExpressionData(VersionDifferences.ConditionOperatorEnum.IS);
				element.conditionBlockDiffEntity('setValue', data);

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div name="condition" class="condition">
	<div class="conditionExpression">
				[content]
	</div>
</div>

*/
				let conditionContainer = content.children().first();
				this.areIdentical('condition', conditionContainer.attr('name'));
				this.isTrue(conditionContainer.hasClass('condition'));
				
				let expressionContainer = conditionContainer.children().first();
				this.areIdentical("DIV", expressionContainer[0].tagName);
				this.isTrue(expressionContainer.hasClass('conditionExpression'));
				this.isTrue(conditionContainer.html().indexOf(Views.DiffResults.ConditionExpression.PropertyConditionOperator) > -1);
				this.isTrue(conditionContainer.html().indexOf('>IS<') > -1);
			}

			public setValue_ConditionGroup()
			{
				let element = $('<div>').addClass('parent');
				element.conditionBlockDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.conditionBlockDiffEntity({}));
				this.isTrue(element['conditionBlockDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.conditionBlockDiffEntity('instance'));
				this.areIdentical('null', element.conditionBlockDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('conditionBlock', element.attr('type'));

				let data = getConditionGroupData(VersionDifferences.ConditionConjunctionEnum.AND);
				element.conditionBlockDiffEntity('setValue', data);

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*


<div name="condition" class="condition">
	<div class="conditionGroup">
				[content]
	</div>
</div>
*/
				let conditionContainer = content.children().first();
				this.areIdentical('condition', conditionContainer.attr('name'));
				this.isTrue(conditionContainer.hasClass('condition'));
				
				let groupContainer = conditionContainer.children().first();
				this.areIdentical("DIV", groupContainer[0].tagName);
				this.isTrue(groupContainer.hasClass('conditionGroup'));
				this.isTrue(conditionContainer.html().indexOf(Views.DiffResults.ConditionGroup.PropertyConditionConjunction) > -1);
				this.isTrue(conditionContainer.html().indexOf('>All<') > -1);
			}


		}
	}
}

