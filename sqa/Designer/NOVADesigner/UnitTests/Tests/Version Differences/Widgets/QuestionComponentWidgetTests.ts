/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace QuestionComponentTests
	{

		export function getData(questionType: VersionDifferences.QuestionTypeEnum): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'Question';

			let fieldProp = new VersionDifferences.PropertyDifferenceResult();
			fieldProp.Property = 'QuestionType';
			data.PropertyDifferenceResults.push(fieldProp);
			let fieldPropDifferences = new VersionDifferences.EnumeratedTypeDifferenceResult();
			fieldPropDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldPropDifferences.Original = questionType;
			fieldPropDifferences.Revision = VersionDifferences.QuestionTypeEnum.Normal;
			fieldPropDifferences.EnumeratedTypeName = 'QuestionType';
			fieldProp.Differences.push(fieldPropDifferences);


			if (questionType !== VersionDifferences.QuestionTypeEnum.Hold)
			{
				let fieldProp2 = new VersionDifferences.PropertyDifferenceResult();
				fieldProp2.Property = Views.DiffResults.Question.PropertyQuestionLabel;
				data.PropertyDifferenceResults.push(fieldProp2);
				let fieldProp2Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
				fieldProp2Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldProp2Differences.Original = "OLDLABEL";
				fieldProp2Differences.Revision = "NEWLABEL";
				fieldProp2.Differences.push(fieldProp2Differences);
			}

			let fieldProp3 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp3.Property = Views.DiffResults.Question.PropertyEnableAMD;
			data.PropertyDifferenceResults.push(fieldProp3);
			let fieldProp3Differences = new VersionDifferences.BooleanDifferenceResult();
			fieldProp3Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp3Differences.Original = false;
			fieldProp3Differences.Revision = true;
			fieldProp3.Differences.push(fieldProp3Differences);

			let fieldProp4 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp4.Property = Views.DiffResults.Question.PropertyEnableDTMF;
			data.PropertyDifferenceResults.push(fieldProp4);
			let fieldProp4Differences = new VersionDifferences.BooleanDifferenceResult();
			fieldProp4Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp4Differences.Original = true;
			fieldProp4Differences.Revision = false;
			fieldProp4.Differences.push(fieldProp4Differences);

			let fieldProp5 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp5.Property = Views.DiffResults.Question.PropertyQuestionTags;
			data.PropertyDifferenceResults.push(fieldProp5);
			let fieldProp5Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp5Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp5Differences.Original = "OLDTAGS = ABC";
			fieldProp5Differences.Revision = "NEWTAGS = DEF";
			fieldProp5.Differences.push(fieldProp5Differences);

			let fieldProp6 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp6.Property = Views.DiffResults.Question.PropertyQuestionPrompt;
			data.PropertyDifferenceResults.push(fieldProp6);
			let fieldProp6Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp6Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp6Differences.Original = "OLDQUESTIONPROMPT";
			fieldProp6Differences.Revision = "NEWQUESTIONPROMPT";
			fieldProp6.Differences.push(fieldProp6Differences);


			let fieldProp7 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp7.Property = Views.DiffResults.Question.PropertyDisplayText;
			data.PropertyDifferenceResults.push(fieldProp7);
			let fieldProp7Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp7Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp7Differences.Original = "OLDDISPLAYTEXT";
			fieldProp7Differences.Revision = "NEWDISPLAYTEXT";
			fieldProp7.Differences.push(fieldProp7Differences);

			if (questionType === VersionDifferences.QuestionTypeEnum.Hold)
			{
				let fieldProp8 = new VersionDifferences.PropertyDifferenceResult();
				fieldProp8.Property = Views.DiffResults.Question.PropertyHoldPrompt;
				data.PropertyDifferenceResults.push(fieldProp8);
				let fieldProp8Differences = new VersionDifferences.FreeFormStringDifferenceResult();
				fieldProp8Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldProp8Differences.Original = "OLDHOLDPROMPT";
				fieldProp8Differences.Revision = "NEWHOLDPROMPT";
				fieldProp8.Differences.push(fieldProp8Differences);


				let fieldProp9 = new VersionDifferences.PropertyDifferenceResult();
				fieldProp9.Property = Views.DiffResults.Question.PropertyReadyPrompt;
				data.PropertyDifferenceResults.push(fieldProp9);
				let fieldProp9Differences = new VersionDifferences.FreeFormStringDifferenceResult();
				fieldProp9Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldProp9Differences.Original = "OLDREADYPROMPT";
				fieldProp9Differences.Revision = "NEWREADYPROMPT";
				fieldProp9.Differences.push(fieldProp9Differences);
			}
			
			if (questionType === VersionDifferences.QuestionTypeEnum.Normal)
			{
				let fieldProp10 = new VersionDifferences.PropertyDifferenceResult();
				fieldProp10.Property = Views.DiffResults.Question.PropertySemantics;
				data.PropertyDifferenceResults.push(fieldProp10);
				let fieldProp10Differences = new VersionDifferences.ListOfStringsDifferenceResult();
				fieldProp10Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldProp10Differences.Original = ["YES", "NO"];
				fieldProp10Differences.Revision = ["YES", "NO", "MAYBE"];
				fieldProp10.Differences.push(fieldProp10Differences);

				let fieldProp11 = new VersionDifferences.PropertyDifferenceResult();
				fieldProp11.Property = Views.DiffResults.Question.PropertyVerification;
				data.PropertyDifferenceResults.push(fieldProp11);
				let fieldProp11Differences = new VersionDifferences.DefinitionNameDifferenceResult();
				fieldProp11Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldProp11Differences.Original = "OLDVERIFICATION";
				fieldProp11Differences.Revision = "NEWVERIFICATION";
				fieldProp11.Differences.push(fieldProp11Differences);

				let fieldProp12 = new VersionDifferences.PropertyDifferenceResult();
				fieldProp12.Property = Views.DiffResults.Question.PropertyVerificationType;
				data.PropertyDifferenceResults.push(fieldProp12);
				let fieldProp12Differences = new VersionDifferences.EnumeratedTypeDifferenceResult();
				fieldProp12Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldProp12Differences.Original = VersionDifferences.VerificationTypeEnum.DATEOFBIRTH;
				fieldProp12Differences.Revision = VersionDifferences.VerificationTypeEnum.YEAR;
				fieldProp12Differences.EnumeratedTypeName = 'VerificationType';
				fieldProp12.Differences.push(fieldProp12Differences);

				let fieldProp13 = new VersionDifferences.PropertyDifferenceResult();
				fieldProp13.Property = Views.DiffResults.Question.PropertyPardonMes;
				data.PropertyDifferenceResults.push(fieldProp13);
				let fieldProp13Differences = new VersionDifferences.FreeFormStringDifferenceResult();
				fieldProp13Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldProp13Differences.Original = "OLDPARDONME";
				fieldProp13Differences.Revision = "NEWPARDONME";
				fieldProp13.Differences.push(fieldProp13Differences);

			}

			return data;
		}

		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.questionDiffEntity, Declarations.ThemeName.ScriptDocument, 'Question');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);

			factory.register($.eliza.indicatorDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Indicator, VersionDifferences.BooleanDifferenceResult));
			factory.register($.eliza.promptListDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult));
			factory.register($.eliza.questionLabelDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.QuestionLabel, VersionDifferences.EnumeratedStringDifferenceResult));
			factory.register($.eliza.dropdownEnumeratedTypeDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedTypeDifferenceResult));
			factory.register($.eliza.paragraphDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Paragraph, VersionDifferences.FreeFormStringDifferenceResult));
			factory.register($.eliza.tagsDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Tags, VersionDifferences.FreeFormStringDifferenceResult));
			factory.register($.eliza.semanticsDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Semantics, VersionDifferences.ListOfStringsDifferenceResult));
			factory.register($.eliza.definitionDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Definition, VersionDifferences.DefinitionNameDifferenceResult));
			return factory;
		}

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Question')));
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.QuestionLabel, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedTypeDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Tags, VersionDifferences.FreeFormStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Semantics, VersionDifferences.ListOfStringsDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Indicator, VersionDifferences.BooleanDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Definition, VersionDifferences.DefinitionNameDifferenceResult)));

				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.Default, 'QuestionType'));
				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.FriendlyNames, 'QuestionType'));
				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.FriendlyNames, 'VerificationType'));

			}



			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.questionDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.questionDiffEntity({}));
				this.isTrue(element['questionDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.questionDiffEntity('instance'));
				this.areIdentical('null', element.questionDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('question', element.attr('type'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.FriendlyNames, 'QuestionType', VersionDifferences.QuestionTypeEnum.Normal), 
					element.attr(Views.DiffResults.Question.ContainerQuestionType));
/*
<div class="indicators">
	<div name="enableAMD" class="indicator">AMD</div>
	<div name="enableDTMF" class="indicator">DTMF</div>
</div>
<div class="border">
	<div class="content">
		<div name="hold" class="action">HOLD</div>
		<div name="questionLabel" class="questionLabel" >[Value]</div>
		<div name="questionTags" tags" rowclass="tags">
			<span class="ui-icon ui-icon-tag" />
			<span class="tagDisplay">&nbsp;</span>
		</div>
		<div name="questionPrompt" class="promptList">[Value]</div>
		<div name="displayText" class="paragraph" >[Value]</div>
		<div name="holdPrompt" class="promptList">[Value]</div>
		<div name="readyPrompt" class="promptList" ></div>
		<div name="semantics" class="semantics">[Value]</div>
		<div name="verification" class="definition">[Value]</div>
		<div name="verificationType" class="picker" >Year</div>
		<div name="pardonMe" class="promptList" >[Value]</div>
	</div>
</div>
*/				this.areIdentical(2, element.children().length);
				let indicator = element.children().first();
				this.isTrue(indicator.hasClass('indicators'));
				let fieldDetails = indicator.children().first();
				this.areIdentical(Views.DiffResults.Question.PropertyEnableAMD, fieldDetails.attr('name'));
				this.areIdentical("AMD", fieldDetails.html());
				fieldDetails = indicator.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyEnableDTMF, fieldDetails.attr('name'));
				this.areIdentical("DTMF", fieldDetails.html());

				let border = element.children(":nth-child(2)").first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));

				fieldDetails = content.children().first();
				this.areIdentical("hold", fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("HOLD", fieldDetails.html());

				fieldDetails = content.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyQuestionLabel, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(3)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyQuestionTags, fieldDetails.attr('name'));
//				this.areIdentical("tags", fieldDetails.attr('rowclass'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(4)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyQuestionPrompt, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(5)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyDisplayText, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(6)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyHoldPrompt, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(7)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyReadyPrompt, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(8)").first();
				this.areIdentical(Views.DiffResults.Question.PropertySemantics, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(9)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyVerification, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(10)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyVerificationType, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(11)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyPardonMes, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());
			}

			private _setValue_byQuestionType(questionType: VersionDifferences.QuestionTypeEnum)
			{
				let element = $('<div>').addClass('parent');
				element.questionDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.questionDiffEntity({}));
				this.isTrue(element['questionDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.questionDiffEntity('instance'));
				this.areIdentical('null', element.questionDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('question', element.attr('type'));

				let data = getData(questionType);
				element.questionDiffEntity('setValue', data);

				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'QuestionType', questionType), 
					element.attr(Views.DiffResults.Question.ContainerQuestionType));
/*
<div class="indicators">
	<div name="enableAMD" class="indicator">AMD</div>
	<div name="enableDTMF" class="indicator">DTMF</div>
</div>
<div class="border">
	<div class="content">
		<div name="hold" class="action">HOLD</div>
		<div name="questionLabel" class="questionLabel" >[Value]</div>
		<div name="questionTags" tags" rowclass="tags">
			<span class="ui-icon ui-icon-tag" />
			<span class="tagDisplay">&nbsp;</span>
		</div>
		<div name="questionPrompt" class="promptList">[Value]</div>
		<div name="displayText" class="paragraph" >[Value]</div>
		<div name="holdPrompt" class="promptList">[Value]</div>
		<div name="readyPrompt" class="promptList" ></div>
		<div name="semantics" class="semantics">[Value]</div>
		<div name="verification" class="definition">[Value]</div>
		<div name="verificationType" class="dropdown" >Year</div>
		<div name="pardonMe" class="promptList" >[Value]</div>
	</div>
</div>
*/				
				this.areIdentical(2, element.children().length);
				let indicator = element.children().first();
				this.isTrue(indicator.hasClass('indicators'));

				let fieldDetails = indicator.children().first();
				let innerFieldDetails: JQuery;
				this.areIdentical(Views.DiffResults.Question.PropertyEnableAMD, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('indicator'));
//				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(fieldDetails.hasClass('changed'));
				this.isTrue(fieldDetails.hasClass('off'));
				this.areIdentical("AMD", fieldDetails.html());

				fieldDetails = indicator.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyEnableDTMF, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('indicator'));
//				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(fieldDetails.hasClass('changed'));
				this.isTrue(fieldDetails.hasClass('on'));
				this.areIdentical("DTMF", fieldDetails.html());

				let border = element.children(":nth-child(2)").first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));

				fieldDetails = content.children().first();
				this.areIdentical("hold", fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("HOLD", fieldDetails.html());

				if (questionType !== VersionDifferences.QuestionTypeEnum.Hold)
				{
					fieldDetails = content.children(":nth-child(2)").first();
					this.areIdentical(Views.DiffResults.Question.PropertyQuestionLabel, fieldDetails.attr('name'));
					this.isTrue(fieldDetails.hasClass('questionLabel'));
					innerFieldDetails = fieldDetails.children().first();
					this.isFalse(innerFieldDetails.hasClass('changed'));
					this.areIdentical("OLDLABEL", innerFieldDetails.html());
				}

				fieldDetails = content.children(":nth-child(3)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyQuestionTags, fieldDetails.attr('name'));
				this.areIdentical("tags", fieldDetails.attr('rowclass'));
				this.isTrue(fieldDetails.hasClass('tags'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical(2, innerFieldDetails.children().length);
				this.isTrue(innerFieldDetails.children().first().hasClass('ui-icon-tag'));
				let tagDisplayContainer = innerFieldDetails.children(':nth-child(2)').first();
				this.isTrue(tagDisplayContainer.hasClass('tagDisplay'));
				this.isTrue(tagDisplayContainer.html().indexOf("OLDTAGS = ABC") > -1);

				fieldDetails = content.children(":nth-child(4)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyQuestionPrompt, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDQUESTIONPROMPT") > -1);

				fieldDetails = content.children(":nth-child(5)").first();
				this.areIdentical(Views.DiffResults.Question.PropertyDisplayText, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('paragraph'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDDISPLAYTEXT") > -1);

				if (questionType === VersionDifferences.QuestionTypeEnum.Hold)
				{
					fieldDetails = content.children(":nth-child(6)").first();
					this.areIdentical(Views.DiffResults.Question.PropertyHoldPrompt, fieldDetails.attr('name'));
					this.isTrue(fieldDetails.hasClass('promptList'));
					innerFieldDetails = fieldDetails.children().first();
					this.isFalse(innerFieldDetails.hasClass('changed'));
					this.isTrue(innerFieldDetails.html().indexOf("OLDHOLDPROMPT") > -1);

					fieldDetails = content.children(":nth-child(7)").first();
					this.areIdentical(Views.DiffResults.Question.PropertyReadyPrompt, fieldDetails.attr('name'));
					this.isTrue(fieldDetails.hasClass('promptList'));
					innerFieldDetails = fieldDetails.children().first();
					this.isFalse(innerFieldDetails.hasClass('changed'));
					this.isTrue(innerFieldDetails.html().indexOf("OLDREADYPROMPT") > -1);
				}

				if (questionType === VersionDifferences.QuestionTypeEnum.Normal)
				{
					fieldDetails = content.children(":nth-child(8)").first();
					this.areIdentical(Views.DiffResults.Question.PropertySemantics, fieldDetails.attr('name'));
					this.isTrue(fieldDetails.hasClass('semantics'));
					innerFieldDetails = fieldDetails.children().first();
					this.isFalse(innerFieldDetails.hasClass('changed'));
					this.isTrue(innerFieldDetails.html().indexOf("YES") > -1);

					fieldDetails = content.children(":nth-child(9)").first();
					this.areIdentical(Views.DiffResults.Question.PropertyVerification, fieldDetails.attr('name'));
					this.isTrue(fieldDetails.hasClass('definition'));
					innerFieldDetails = fieldDetails.children().first();
					this.isFalse(innerFieldDetails.hasClass('changed'));
					this.areIdentical("OLDVERIFICATION", innerFieldDetails.html());

					fieldDetails = content.children(":nth-child(10)").first();
					this.areIdentical(Views.DiffResults.Question.PropertyVerificationType, fieldDetails.attr('name'));
					this.isTrue(fieldDetails.hasClass('dropdown'));
					innerFieldDetails = fieldDetails.children().first();
					this.isFalse(innerFieldDetails.hasClass('changed'));
					this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(
						Declarations.ThemeName.FriendlyNames, 'VerificationType', VersionDifferences.VerificationTypeEnum.DATEOFBIRTH), innerFieldDetails.html());

					fieldDetails = content.children(":nth-child(11)").first();
					this.areIdentical(Views.DiffResults.Question.PropertyPardonMes, fieldDetails.attr('name'));
					this.isTrue(fieldDetails.hasClass('promptList'));
					innerFieldDetails = fieldDetails.children().first();
					this.isFalse(innerFieldDetails.hasClass('changed'));
					this.isTrue(innerFieldDetails.html().indexOf("OLDPARDONME") > -1);
				}
			}


			public setValue_TypeIsNormal()
			{
				this._setValue_byQuestionType(VersionDifferences.QuestionTypeEnum.Normal);
			}
			public setValue_TypeIsOpenEnded()
			{
				this._setValue_byQuestionType(VersionDifferences.QuestionTypeEnum.OpenEnded);
			}

			public setValue_TypeIsHold()
			{
				this._setValue_byQuestionType(VersionDifferences.QuestionTypeEnum.Hold);
			}

		}
	}
}

