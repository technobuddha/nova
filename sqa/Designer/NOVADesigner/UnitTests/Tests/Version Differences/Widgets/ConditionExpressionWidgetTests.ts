/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace ConditionExpressionTests
	{

		export function getData(conditionOperator: VersionDifferences.ConditionOperatorEnum): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'ConditionExpression';
			let fieldProp = new VersionDifferences.PropertyDifferenceResult();
			fieldProp.Property = 'ConditionVariable';	// very different name from what the UI will use...
			data.PropertyDifferenceResults.push(fieldProp);
			let fieldPropDifferences = new VersionDifferences.DefinitionNameDifferenceResult();
			fieldPropDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldPropDifferences.Original = "OLDDEFINITION";
			fieldPropDifferences.Revision = "NEWDEFINITION";
			fieldProp.Differences.push(fieldPropDifferences);

			let fieldProp2 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp2.Property = Views.DiffResults.ConditionExpression.PropertyConditionOperator;
			data.PropertyDifferenceResults.push(fieldProp2);
			let fieldProp2Differences = new VersionDifferences.EnumeratedTypeDifferenceResult();
			fieldProp2Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp2Differences.Original = conditionOperator;
			fieldProp2Differences.Revision = VersionDifferences.ConditionOperatorEnum.UNKNOWN;
			fieldProp2Differences.EnumeratedTypeName = 'ConditionOperator';
			fieldProp2.Differences.push(fieldProp2Differences);

			let fieldProp3 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp3.Property = Views.DiffResults.ConditionExpression.PropertyConditionValues;
			data.PropertyDifferenceResults.push(fieldProp3);
			let fieldProp3Differences = new VersionDifferences.ListOfStringsDifferenceResult();
			fieldProp3Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp3Differences.Original = ["OLD1", "OLD2"];
			fieldProp3Differences.Revision = ["NEW1", "NEW2"];
			fieldProp3.Differences.push(fieldProp3Differences);

			return data;
		}

		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.conditionExpressionDiffEntity, Declarations.ThemeName.ScriptDocument, 'ConditionExpression');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			factory.registerWithModel($.eliza.stringDiffField, null, VersionDifferences.EnumeratedTypeDifferenceResult);
			factory.register($.eliza.definitionDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Definition, VersionDifferences.DefinitionNameDifferenceResult));
			factory.register($.eliza.conditionValuesDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.ConditionValues, VersionDifferences.ListOfStringsDifferenceResult));
			factory.register($.eliza.dropdownEnumeratedTypeDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedTypeDifferenceResult));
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
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Definition, VersionDifferences.DefinitionNameDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.ConditionValues, VersionDifferences.ListOfStringsDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedTypeDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ConditionExpression')));

				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.FriendlyNames, 'ConditionOperator'));
			}


			public createBasic()
			{

				let element = $('<div>').addClass('parent');
				element.conditionExpressionDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.conditionExpressionDiffEntity({}));
				this.isTrue(element['conditionExpressionDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.conditionExpressionDiffEntity('instance'));
				this.areIdentical('null', element.conditionExpressionDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('condition'));

/*
<div class="conditionExpression">
	<div name="if" class="action"></div>
	<div name="conditionDefinition" ></div>
	<div name="conditionOperator" ></div>
	<div name="conditionValues" ></div>
</div>
*/
				let content = element.children().first();
				this.isTrue(content.hasClass('conditionExpression'));
				let fieldDetails = content.children().first();
				this.areIdentical('if', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("", fieldDetails.html());
				fieldDetails = content.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.ConditionExpression.PropertyConditionDefinition, fieldDetails.attr('name'));
//				this.areIdentical("", element.html());
				fieldDetails = content.children(":nth-child(3)").first();
				this.areIdentical(Views.DiffResults.ConditionExpression.PropertyConditionOperator, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(4)").first();
				this.areIdentical(Views.DiffResults.ConditionExpression.PropertyConditionValues, fieldDetails.attr('name'));
//				this.areIdentical("", element.html());
			}


			private _setValue(conditionOperator: VersionDifferences.ConditionOperatorEnum)
			{
				let element = $('<div>').addClass('parent');
				element.conditionExpressionDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.conditionExpressionDiffEntity({}));
				this.isTrue(element['conditionExpressionDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.conditionExpressionDiffEntity('instance'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('condition'));

				let data = getData(conditionOperator);
				element.conditionExpressionDiffEntity('setValue', data);

/*
<div class="conditionExpression">
	<div name="if" class="action"></div>
	<div name="conditionDefinition" class="definition" >[Value]</div>
	<div name="conditionOperator" class="dropdown" >[value]</div>
	<div name="conditionValues" class="ListOfStrings" >
		<span class="combobox">[value]</span>
		<span class="separator"> OR </span>
		<span class="combobox" >[value]</span>
	</div>
</div>
*/
				let content = element.children().first();
				this.isTrue(content.hasClass('conditionExpression'));

				let fieldDetails = content.children().first();
				this.areIdentical('if', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("", fieldDetails.html());

				fieldDetails = content.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.ConditionExpression.PropertyConditionDefinition, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('definition'));
				let innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical("OLDDEFINITION", innerFieldDetails.html());

				fieldDetails = content.children(":nth-child(3)").first();
				this.areIdentical(Views.DiffResults.ConditionExpression.PropertyConditionOperator, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('dropdown'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.FriendlyNames, 'ConditionOperator', conditionOperator), 
					innerFieldDetails.html());

				fieldDetails = content.children(":nth-child(4)").first();
				this.areIdentical(Views.DiffResults.ConditionExpression.PropertyConditionValues, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('listOfStrings'));
//				this.areIdentical("", fieldDetails.html());
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				let insideConditionValues = innerFieldDetails.children().first();
				this.areIdentical(3, insideConditionValues.children().length);
				let valueDetails = insideConditionValues.children().first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD1", valueDetails.html());
				valueDetails = insideConditionValues.children(":nth-child(2)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('separator'));
				this.areIdentical(" OR ", valueDetails.html());
				valueDetails = insideConditionValues.children(":nth-child(3)").first();
				this.areIdentical('SPAN', valueDetails[0].tagName);
				this.isTrue(valueDetails.hasClass('combobox'));
				this.areIdentical("OLD2", valueDetails.html());
			}

			public setValue_Operator_IS()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.IS);
			}

			public setValue_Operator_ISNOT()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.ISNOT);
			}

			public setValue_Operator_EMPTY()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.EMPTY);
			}
			public setValue_Operator_NOTEMPTY()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.NOTEMPTY);
			}
			public setValue_Operator_GREATERTHAN()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.GREATERTHAN);
			}
			public setValue_Operator_GREATERTHANOREQUALTO()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.GREATERTHANOREQUALTO);
			}
			public setValue_Operator_LESSTHAN()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.LESSTHAN);
			}
			public setValue_Operator_LESSTHANOREQUALTO()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.LESSTHANOREQUALTO);
			}

			public setValue_Operator_ISOPEN()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.ISOPEN);
			}
			public setValue_Operator_ISCLOSED()
			{
				this._setValue(VersionDifferences.ConditionOperatorEnum.ISCLOSED);
			}

		}
	}
}

