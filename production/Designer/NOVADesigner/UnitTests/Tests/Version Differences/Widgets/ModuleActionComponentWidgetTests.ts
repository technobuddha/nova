/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace ModuleActionComponentTests
	{
		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.moduleActionDiffEntity, Declarations.ThemeName.ScriptDocument, 'ModuleAction');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			factory.registerWithModel($.eliza.stringDiffField, null, VersionDifferences.EnumeratedStringDifferenceResult);
			factory.registerWithModel($.eliza.enumeratedTypeDiffField, null, VersionDifferences.EnumeratedTypeDifferenceResult);
			factory.register($.eliza.dropdownEnumeratedTypeDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedTypeDifferenceResult));
			factory.register($.eliza.dropdownDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedStringDifferenceResult));
			factory.register($.eliza.inputEditorDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.InputEditor, VersionDifferences.IntegerDifferenceResult));
			factory.register($.eliza.promptListDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult));
			factory.register($.eliza.timeDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Time, VersionDifferences.EnumeratedStringDifferenceResult));
			factory.register($.eliza.definitionDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Definition, VersionDifferences.DefinitionNameDifferenceResult));
			factory.register($.eliza.languageDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Language, VersionDifferences.EnumeratedStringDifferenceResult));
			return factory;
		}

		export function getData(actionType: VersionDifferences.ActionTypeEnum): VersionDifferences.EntityDifferenceResult
		{
			window['Languages'] = {
				'get': function(code: string): any
				{
					switch (code)
					{
						case 'en':
							return {'Name': 'English', 'Code': 'en'};
						case 'sp':
							return {'Name': 'Spanish', 'Code': 'sp'};
					}
					return null;
				}
			};

			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'ModuleAction';
			let fieldProp = new VersionDifferences.PropertyDifferenceResult();
			fieldProp.Property = 'ActionType';
			data.PropertyDifferenceResults.push(fieldProp);
			let fieldPropDifferences = new VersionDifferences.EnumeratedTypeDifferenceResult();
			fieldPropDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldPropDifferences.Original = actionType;
			fieldPropDifferences.Revision = VersionDifferences.ActionTypeEnum.UNKNOWN;
			fieldPropDifferences.EnumeratedTypeName = 'ModuleActionType';
			fieldProp.Differences.push(fieldPropDifferences);

			let fieldProp2 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp2.Property = Views.DiffResults.ModuleAction.PropertyTime;
			data.PropertyDifferenceResults.push(fieldProp2);
			let fieldProp2Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp2Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp2Differences.Original = "00:00";
			fieldProp2Differences.Revision = "05:05";
			fieldProp2.Differences.push(fieldProp2Differences);

			let fieldProp3 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp3.Property = Views.DiffResults.ModuleAction.PropertyActionDefinition;
			data.PropertyDifferenceResults.push(fieldProp3);
			let fieldProp3Differences = new VersionDifferences.DefinitionNameDifferenceResult();
			fieldProp3Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp3Differences.Original = "OLDNAME";
			fieldProp3Differences.Revision = "NEWNAME";
			fieldProp3.Differences.push(fieldProp3Differences);

			let fieldProp4 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp4.Property = Views.DiffResults.ModuleAction.PropertyActionValue;
			data.PropertyDifferenceResults.push(fieldProp4);
			let fieldProp4Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp4Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp4Differences.Original = "OLDACTIONVALUE";
			fieldProp4Differences.Revision = "NEWACTIONVALUE";
			fieldProp4.Differences.push(fieldProp4Differences);

			let fieldProp5 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp5.Property = Views.DiffResults.ModuleAction.PropertyCallResult;
			data.PropertyDifferenceResults.push(fieldProp5);
			let fieldProp5Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp5Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp5Differences.Original = "OLDCALLRESULT";
			fieldProp5Differences.Revision = "NEWCALLRESULT";
			fieldProp5.Differences.push(fieldProp5Differences);

			let fieldProp6 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp6.Property = Views.DiffResults.ModuleAction.PropertyLanguage;
			data.PropertyDifferenceResults.push(fieldProp6);
			let fieldProp6Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp6Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp6Differences.Original = "en";
			fieldProp6Differences.Revision = "sp";
			fieldProp6.Differences.push(fieldProp6Differences);

			return data;
		}

		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.EnumeratedTypeDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedTypeDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.InputEditor, VersionDifferences.IntegerDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Time, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Language, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Definition, VersionDifferences.DefinitionNameDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ModuleAction')));

				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.Default, 'ModuleActionType'));
				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.FriendlyNames, 'ModuleActionType'));

			}




			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.moduleActionDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.doesNotThrow(()=> element.moduleActionDiffEntity({}));
				this.isTrue(element['moduleActionDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.moduleActionDiffEntity('instance'));
				this.areIdentical('null', element.moduleActionDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('moduleAction', element.attr('type'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'ModuleActionType', VersionDifferences.ActionTypeEnum.UNKNOWN), 
					element.attr(Views.DiffResults.ModuleAction.ContainerActionType));

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div class="details">
	<div name="actionType" class=""></div>
	<div name="time" class=""></div>
	<div name="actionDefinition" class="" ></div>
	<div name="to" class="action">TO</div>
	<div name="actionValue" class="" ></div>
	<div name="callResult" class="" ></div>
	<div name="language" class="" ></div>
	<div class="action" name="andExitModule">And Exit Module</div>
</div>
*/
				let details = content.children().first();
				this.isTrue(details.hasClass('details'));
				let fieldDetails = details.children().first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyActionType, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());
				fieldDetails = details.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyTime, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());
				fieldDetails = details.children(":nth-child(3)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyActionDefinition, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = details.children(":nth-child(4)").first();
				this.areIdentical('to', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("TO", fieldDetails.html());

				fieldDetails = details.children(":nth-child(5)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyActionValue, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = details.children(":nth-child(6)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyCallResult, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = details.children(":nth-child(7)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyLanguage, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = details.children(":nth-child(8)").first();
				this.areIdentical('andExitModule', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("And Exit Module", fieldDetails.html());
			}


			private _setValue_byActionType(actionType: VersionDifferences.ActionTypeEnum)
			{

				let element = $('<div>').addClass('parent');
				element.moduleActionDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.doesNotThrow(()=> element.moduleActionDiffEntity({}));
				this.areIdentical('null', element.moduleActionDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('moduleAction', element.attr('type'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'ModuleActionType', VersionDifferences.ActionTypeEnum.UNKNOWN), 
					element.attr(Views.DiffResults.ModuleAction.ContainerActionType));

				let data = getData(actionType);
				element.moduleActionDiffEntity('setValue', data);

				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'ModuleActionType', actionType), 
					element.attr(Views.DiffResults.ModuleAction.ContainerActionType));


				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div class="details">
	<div name="actionType" class="dropdown">[enum data]</div>
	<div name="time" class="stateAware undoable editor inputEditor time">[time data]</div>
	<div name="actionDefinition" class="stateAware undoable editor picker definition" >[DefinitionName]</div>
	<div name="to" class="action">TO</div>
	<div name="actionValue" class="stateAware undoable editor picker promptList unmarkable" >
		[PromptList data]
	</div>
	<div name="callResult" class="stateAware undoable editor picker dropdown" >[DropDown data]</div>
	<div name="language" class="stateAware undoable editor picker language" >[DropDown data]</div>
	<div class="action" name="andExitModule">And Exit Module</div>
</div>
*/
				let details = content.children().first();
				this.isTrue(details.hasClass('details'));
				let fieldDetails = details.children().first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyActionType, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('dropdown'));
				let innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.FriendlyNames, 'ModuleActionType', actionType), innerFieldDetails.html());

				fieldDetails = details.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyTime, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('time'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical("00:00", innerFieldDetails.html());
				fieldDetails = details.children(":nth-child(3)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyActionDefinition, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('definition'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical("OLDNAME", innerFieldDetails.html());

				fieldDetails = details.children(":nth-child(4)").first();
				this.areIdentical('to', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("TO", fieldDetails.html());

				fieldDetails = details.children(":nth-child(5)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyActionValue, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDACTIONVALUE") > -1);

				fieldDetails = details.children(":nth-child(6)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyCallResult, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('dropdown'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical("OLDCALLRESULT", innerFieldDetails.html());

				fieldDetails = details.children(":nth-child(7)").first();
				this.areIdentical(Views.DiffResults.ModuleAction.PropertyLanguage, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('language'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical("English", innerFieldDetails.html());

				fieldDetails = details.children(":nth-child(8)").first();
				this.areIdentical('andExitModule', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("And Exit Module", fieldDetails.html());

				return true;
			}

			public setValue_TypeIsExitModule()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.ExitModule);
			}
			public setValue_TypeIsExitLoop()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.ExitLoop);
			}

			public setValue_TypeIsEndCall()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.EndCall);
			}
			public setValue_TypeIsGetUsersByPhone()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.GetUsersByPhone);
			}
			public setValue_TypeIsGetUsersByMrn()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.GetUsersByMrn);
			}
			public setValue_TypeIsSetCallResult()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.SetCallResult);
			}
			public setValue_TypeIsSetNextInboundUser()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.SetNextInboundUser);
			}
			public setValue_TypeIsSetLanguage()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.SetLanguage);
			}
			public setValue_TypeIsSetDefinition()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.SetDefinition);
			}
			public setValue_TypeIsDelay()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.Delay);
			}
			public setValue_TypeIsHold()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.Hold);
			}
			public setValue_TypeIsResetUser()
			{
				this._setValue_byActionType(VersionDifferences.ActionTypeEnum.ResetUser);
			}

		}
	}
}

