/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace ConditionGroupTests
	{
		export function getData(conditionConjunction: VersionDifferences.ConditionConjunctionEnum): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'ConditionGroup';
			let fieldProp = new VersionDifferences.PropertyDifferenceResult();
			fieldProp.Property = Views.DiffResults.ConditionGroup.PropertyConditionConjunction;
			data.PropertyDifferenceResults.push(fieldProp);
			let fieldPropDifferences = new VersionDifferences.EnumeratedTypeDifferenceResult();
			fieldPropDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldPropDifferences.Original = conditionConjunction;
			fieldPropDifferences.Revision = VersionDifferences.ConditionConjunctionEnum.UNKNOWN;
			fieldPropDifferences.EnumeratedTypeName = 'ConditionConjunction';
			fieldProp.Differences.push(fieldPropDifferences);

			return data;
		}
		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.conditionGroupDiffEntity, Declarations.ThemeName.ScriptDocument, 'ConditionGroup');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			factory.registerWithModel($.eliza.stringDiffField, null, VersionDifferences.EnumeratedTypeDifferenceResult);
			factory.register($.eliza.dropdownEnumeratedTypeDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, 
					VersionDifferences.EnumeratedTypeDifferenceResult));
			return factory;
		}


		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.EnumeratedTypeDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, 
						VersionDifferences.EnumeratedTypeDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ConditionGroup')));

				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(null, 'ConditionConjunction'));
			}


			public createBasic()
			{

				let element = $('<div>').addClass('parent');
				element.conditionGroupDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.conditionGroupDiffEntity({}));
				this.isTrue(element['conditionGroupDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.conditionGroupDiffEntity('instance'));
				this.areIdentical('null', element.conditionGroupDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('condition'));

/*
<div class="conditionGroup">
	<div class="contents">
		<div class="conditionConjunction">
			<div name="if" class="action"></div>
			<div name="conditionConjunction" ></div>
			<div name="ofTheFollowing" class="description">of the following conditions:</div>
		</div>
	</div>
</div>
*/
				let conditionGroupContainer = element.children().first();
				this.isTrue(conditionGroupContainer.hasClass('conditionGroup'));
				let contents = conditionGroupContainer.children().first();
				this.isTrue(contents.hasClass('contents'));
				let conjunctionContainer = contents.children().first();
				this.areIdentical(3, conjunctionContainer.children().length);

				let fieldDetails = conjunctionContainer.children().first();
				this.areIdentical('if', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("", fieldDetails.html());

				fieldDetails = conjunctionContainer.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.ConditionGroup.PropertyConditionConjunction, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = conjunctionContainer.children(":nth-child(3)").first();
				this.areIdentical('ofTheFollowing', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('description'));
				this.areIdentical("of the following conditions:", fieldDetails.html());
			}

			private _setValue(conditionConjunction: VersionDifferences.ConditionConjunctionEnum)
			{
				let element = $('<div>').addClass('parent');
				element.conditionGroupDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.conditionGroupDiffEntity({}));
				this.isTrue(element['conditionGroupDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.conditionGroupDiffEntity('instance'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('condition'));

				let data = getData(conditionConjunction);
				element.conditionGroupDiffEntity('setValue', data);

/*
<div class="conditionGroup">
	<div class="contents">
		<div class="conditionConjunction">
			<div name="if" class="action"></div>
			<div name="conditionConjunction" class="dropdown" >[value]</div>
			<div name="ofTheFollowing" class="description">of the following conditions:</div>
		</div>
	</div>
</div>
*/
				let conditionGroupContainer = element.children().first();
				this.isTrue(conditionGroupContainer.hasClass('conditionGroup'));
				let contents = conditionGroupContainer.children().first();
				this.isTrue(contents.hasClass('contents'));
				let conjunctionContainer = contents.children().first();
				this.areIdentical(3, conjunctionContainer.children().length);

				let fieldDetails = conjunctionContainer.children().first();
				this.areIdentical('if', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("", fieldDetails.html());

				fieldDetails = conjunctionContainer.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.ConditionGroup.PropertyConditionConjunction, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('dropdown'));
				let innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(null, 'ConditionConjunction', conditionConjunction), 
					innerFieldDetails.html());

				fieldDetails = conjunctionContainer.children(":nth-child(3)").first();
				this.areIdentical('ofTheFollowing', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('description'));
				this.areIdentical("of the following conditions:", fieldDetails.html());

			}

			public setValue_Conjunction_AND()
			{
				this._setValue(VersionDifferences.ConditionConjunctionEnum.AND);
			}

			public setValue_Conjunction_OR()
			{
				this._setValue(VersionDifferences.ConditionConjunctionEnum.OR);
			}

		}
	}
}

