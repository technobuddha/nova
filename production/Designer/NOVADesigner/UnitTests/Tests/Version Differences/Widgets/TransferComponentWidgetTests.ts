/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace TransferComponentTests
	{
		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.transferDiffEntity, Declarations.ThemeName.ScriptDocument, 'Transfer');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			factory.registerWithModel($.eliza.enumeratedTypeDiffField, null, VersionDifferences.EnumeratedTypeDifferenceResult);
			factory.register($.eliza.promptListDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult));
			factory.register($.eliza.transferLabelDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.TransferLabel, VersionDifferences.EnumeratedStringDifferenceResult));
			factory.register($.eliza.dropdownEnumeratedTypeDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedTypeDifferenceResult));
			return factory;
		}

		export function getData(transferType: VersionDifferences.TransferTypeEnum): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'Transfer';
			let fieldProp = new VersionDifferences.PropertyDifferenceResult();
			fieldProp.Property = Views.DiffResults.Transfer.PropertyTransferType;
			data.PropertyDifferenceResults.push(fieldProp);
			let fieldPropDifferences = new VersionDifferences.EnumeratedTypeDifferenceResult();
			fieldPropDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldPropDifferences.Original = transferType;
			fieldPropDifferences.Revision = VersionDifferences.TransferTypeEnum.UNKNOWN;
			fieldPropDifferences.EnumeratedTypeName = 'TransferType';
			fieldProp.Differences.push(fieldPropDifferences);

			let fieldProp2 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp2.Property = Views.DiffResults.Transfer.PropertyTransferLabel;
			data.PropertyDifferenceResults.push(fieldProp2);
			let fieldProp2Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp2Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp2Differences.Original = "OLDLABEL";
			fieldProp2Differences.Revision = "NEWLABEL";
			fieldProp2.Differences.push(fieldProp2Differences);

			let fieldProp3 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp3.Property = Views.DiffResults.Transfer.PropertyTransferNumber;
			data.PropertyDifferenceResults.push(fieldProp3);
			let fieldProp3Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp3Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp3Differences.Original = "OLDNUMBER";
			fieldProp3Differences.Revision = "NEWNUMBER";
			fieldProp3.Differences.push(fieldProp3Differences);

			let fieldProp4 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp4.Property = Views.DiffResults.Transfer.PropertyIntro;
			data.PropertyDifferenceResults.push(fieldProp4);
			let fieldProp4Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp4Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp4Differences.Original = "OLDINTRO";
			fieldProp4Differences.Revision = "NEWINTRO";
			fieldProp4.Differences.push(fieldProp4Differences);

			let fieldProp5 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp5.Property = Views.DiffResults.Transfer.PropertyMusic;
			data.PropertyDifferenceResults.push(fieldProp5);
			let fieldProp5Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp5Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp5Differences.Original = "OLDMUSIC";
			fieldProp5Differences.Revision = "NEWMUSIC";
			fieldProp5.Differences.push(fieldProp5Differences);

			let fieldProp6 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp6.Property = Views.DiffResults.Transfer.PropertyIvrNavigation;
			data.PropertyDifferenceResults.push(fieldProp6);
			let fieldProp6Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp6Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp6Differences.Original = "OLDIVR";
			fieldProp6Differences.Revision = "NEWIVR";
			fieldProp6.Differences.push(fieldProp6Differences);


			let fieldProp7 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp7.Property = Views.DiffResults.Transfer.PropertyWhisper;
			data.PropertyDifferenceResults.push(fieldProp7);
			let fieldProp7Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp7Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp7Differences.Original = "OLDWHISPER";
			fieldProp7Differences.Revision = "NEWWHISPER";
			fieldProp7.Differences.push(fieldProp7Differences);


			let fieldProp8 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp8.Property = Views.DiffResults.Transfer.PropertyPresence;
			data.PropertyDifferenceResults.push(fieldProp8);
			let fieldProp8Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp8Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp8Differences.Original = "OLDPRESENCE";
			fieldProp8Differences.Revision = "NEWPRESENCE";
			fieldProp8.Differences.push(fieldProp8Differences);


			let fieldProp9 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp9.Property = Views.DiffResults.Transfer.PropertyPostAccept;
			data.PropertyDifferenceResults.push(fieldProp9);
			let fieldProp9Differences = new VersionDifferences.FreeFormStringDifferenceResult();
			fieldProp9Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp9Differences.Original = "OLDPOSTACCEPT";
			fieldProp9Differences.Revision = "NEWPOSTACCEPT";
			fieldProp9.Differences.push(fieldProp9Differences);

			return data;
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
					UI.WidgetFactory.createMatcher(Declarations.StyleName.TransferLabel, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Transfer')));

				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.Default, 'TransferType'));
				this.isNotNull(Factories.EnumTypeMapsFactory.Default.getMap(Declarations.ThemeName.FriendlyNames, 'TransferType'));

			}



			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.transferDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.transferDiffEntity({}));
				this.isTrue(element['transferDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.transferDiffEntity('instance'));
				this.areIdentical('null', element.transferDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('transfer', element.attr('type'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'TransferType', VersionDifferences.TransferTypeEnum.UNKNOWN), 
					element.attr(Views.DiffResults.Transfer.ContainerTransferType));

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div name="transferLabel" ></div>
<div name="transferType"></div>
<div name="transferNumber"></div>
<div name="intro" ></div>
<div name="music" ></div>
<div name="ivrNavigation" ></div>
<div name="whisper" ></div>
<div name="presence" ></div>
<div name="postAccept" ></div>

*/
				let fieldDetails = content.children().first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyTransferLabel, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());
				fieldDetails = content.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyTransferType, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());
				fieldDetails = content.children(":nth-child(3)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyTransferNumber, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(4)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyIntro, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(5)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyMusic, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(6)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyIvrNavigation, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(7)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyWhisper, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(8)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyPresence, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = content.children(":nth-child(9)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyPostAccept, fieldDetails.attr('name'));
				this.areIdentical("&nbsp;", fieldDetails.html());
			}


			private _setValue_byTransferType(transferType: VersionDifferences.TransferTypeEnum)
			{

				let element = $('<div>').addClass('parent');
				element.transferDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				 });
				this.doesNotThrow(()=> element.transferDiffEntity({}));
				this.areIdentical('null', element.transferDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('transfer', element.attr('type'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'TransferType', VersionDifferences.TransferTypeEnum.UNKNOWN), 
					element.attr(Views.DiffResults.Transfer.ContainerTransferType));

				let data = getData(transferType);
				element.transferDiffEntity('setValue', data);

				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'TransferType', transferType), 
					element.attr(Views.DiffResults.Transfer.ContainerTransferType));


				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div name="transferLabel" class="transferLabel" >[value]</div>
<div name="transferType" class="dropdown">[value]</div>
<div name="transferNumber" class="promptList">[value]</div>
<div name="intro" class="promptList" >[value]</div>
<div name="music" class="promptList" >[value]</div>
<div name="ivrNavigation" class="promptList" >[value]</div>
<div name="whisper" class="promptList" >[value]</div>
<div name="presence" class="promptList" >[value]</div>
<div name="postAccept" class="promptList" >[value]</div>
*/
				let fieldDetails = content.children().first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyTransferLabel, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('transferLabel'));
				let innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical("OLDLABEL", innerFieldDetails.html());

				fieldDetails = content.children(":nth-child(2)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyTransferType, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('enumeratedType'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.areIdentical(Factories.EnumTypeMapsFactory.Default.getEnumMapName(Declarations.ThemeName.Default, 'TransferType', transferType), innerFieldDetails.html());

				fieldDetails = content.children(":nth-child(3)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyTransferNumber, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDNUMBER") > -1);

				fieldDetails = content.children(":nth-child(4)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyIntro, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDINTRO") > -1);

				fieldDetails = content.children(":nth-child(5)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyMusic, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDMUSIC") > -1);

				fieldDetails = content.children(":nth-child(6)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyIvrNavigation, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDIVR") > -1);

				fieldDetails = content.children(":nth-child(7)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyWhisper, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDWHISPER") > -1);

				fieldDetails = content.children(":nth-child(8)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyPresence, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDPRESENCE") > -1);

				fieldDetails = content.children(":nth-child(9)").first();
				this.areIdentical(Views.DiffResults.Transfer.PropertyPostAccept, fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('promptList'));
				innerFieldDetails = fieldDetails.children().first();
				this.isFalse(innerFieldDetails.hasClass('changed'));
				this.isTrue(innerFieldDetails.html().indexOf("OLDPOSTACCEPT") > -1);

				return true;
			}

			public setValue_TypeIsTRANSFER()
			{
				this._setValue_byTransferType(VersionDifferences.TransferTypeEnum.TRANSFER);
			}
			public setValue_TypeIsTRANSFER_INTERACTIVE()
			{
				this._setValue_byTransferType(VersionDifferences.TransferTypeEnum.TRANSFER_INTERACTIVE);
			}

			public setValue_TypeIsTRANSFER_WHISPER()
			{
				this._setValue_byTransferType(VersionDifferences.TransferTypeEnum.TRANSFER_WHISPER);
			}

		}
	}
}

