/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace LoopBlockComponentTests
	{

		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.loopBlockDiffEntity, Declarations.ThemeName.ScriptDocument, 'LoopBlock');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			factory.registerWithModel($.eliza.stringDiffField, null, VersionDifferences.EnumeratedStringDifferenceResult);
			factory.register($.eliza.dropdownDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedStringDifferenceResult));
			factory.register($.eliza.inputEditorDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.InputEditor, VersionDifferences.IntegerDifferenceResult));
			factory.register($.eliza.timeDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.Time, VersionDifferences.EnumeratedStringDifferenceResult));
			return factory;
		}

		export function getData(): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'LoopBlock';
			let fieldProp = new VersionDifferences.PropertyDifferenceResult();
			fieldProp.Property = Views.DiffResults.LoopBlock.PropertyLoopCount;
			data.PropertyDifferenceResults.push(fieldProp);
			let fieldPropDifferences = new VersionDifferences.IntegerDifferenceResult();
			fieldPropDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldPropDifferences.Original = 1;
			fieldPropDifferences.Revision = 2;
			fieldProp.Differences.push(fieldPropDifferences);

			let fieldProp2 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp2.Property = 'LoopType';
			data.PropertyDifferenceResults.push(fieldProp2);
			let fieldProp2Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp2Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp2Differences.Original = "Count";
			fieldProp2Differences.Revision = "Time";
			fieldProp2.Differences.push(fieldProp2Differences);

			let fieldProp3 = new VersionDifferences.PropertyDifferenceResult();
			fieldProp3.Property = Views.DiffResults.LoopBlock.PropertyLoopTime;
			data.PropertyDifferenceResults.push(fieldProp3);
			let fieldProp3Differences = new VersionDifferences.EnumeratedStringDifferenceResult();
			fieldProp3Differences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			fieldProp3Differences.Original = "00:00";
			fieldProp3Differences.Revision = "05:05";
			fieldProp3.Differences.push(fieldProp3Differences);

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
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Dropdown, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.InputEditor, VersionDifferences.IntegerDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.Time, VersionDifferences.EnumeratedStringDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'LoopBlock')));
			}

			public createBasic()
			{

				let element = $('<div>').addClass('parent');
				element.loopBlockDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.doesNotThrow(()=> element.loopBlockDiffEntity({}));
				this.isTrue(element['loopBlockDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.loopBlockDiffEntity('instance'));
				this.areIdentical('null', element.loopBlockDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('loopBlock', element.attr('type'));

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div class="details">
<div name="loop" class="action">Loop</div>
<div name="for" class="description">for</div>
<div name="loopType"></div>
<div name="of" class="description">of</div>
<div name="loopCount" class="diffResult readonly Field ValueHolding Integer inputEditor"></div>
<div name="loopTime" style="display: none;"></div>
</div>
*/
				let details = content.children().first();
				this.isTrue(details.hasClass('details'));
				let fieldDetails = details.children().first();
				this.areIdentical('loop', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("Loop", fieldDetails.html());
				fieldDetails = details.children(":nth-child(2)").first();
				this.areIdentical('for', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('description'));
				this.areIdentical("for", fieldDetails.html());
				// loopType field defaults
				fieldDetails = details.children(":nth-child(3)").first();
				this.areIdentical('loopType', fieldDetails.attr('name'));
	//			this.isTrue(fieldDetails.hasClass('dropdown'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = details.children(":nth-child(4)").first();
				this.areIdentical('of', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('description'));
				this.areIdentical("of", fieldDetails.html());

				fieldDetails = details.children(":nth-child(5)").first();
				this.areIdentical('loopCount', fieldDetails.attr('name'));
//				this.isTrue(fieldDetails.hasClass('inputEditor'));
				this.areIdentical("&nbsp;", fieldDetails.html());

				fieldDetails = details.children(":nth-child(6)").first();
				this.areIdentical('loopTime', fieldDetails.attr('name'));
	//			this.isTrue(fieldDetails.hasClass('inputEditor'));
				this.areIdentical("&nbsp;", fieldDetails.html());

			}

			public setValue_LoopTypeIsCount()
			{

				let element = $('<div>').addClass('parent');
				element.loopBlockDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.doesNotThrow(()=> element.loopBlockDiffEntity({}));
				this.isTrue(element['loopBlockDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.loopBlockDiffEntity('instance'));
				this.areIdentical('null', element.loopBlockDiffEntity('option', 'NullClass'));

				let data = getData();
				element.loopBlockDiffEntity('setValue', data);

				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('loopBlock', element.attr('type'));

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div class="details">
<div name="loop" class="action">Loop</div>
<div name="for" class="description">for</div>
<div name="loopType">
	<span >1</span>
</div>
<div name="of" class="description">of</div>
<div name="loopCount" class="diffResult readonly Field ValueHolding Integer inputEditor">
	<span >Count</span>
</div>
<div name="loopTime" style="display: none;" class="String">
	<span >00:00</span>
</div>
</div>
*/
				let details = content.children().first();
				this.isTrue(details.hasClass('details'));
				let fieldDetails = details.children().first();
				this.areIdentical('loop', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("Loop", fieldDetails.html());
				fieldDetails = details.children(":nth-child(2)").first();
				this.areIdentical('for', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('description'));
				this.areIdentical("for", fieldDetails.html());
				// loopType field defaults
				fieldDetails = details.children(":nth-child(3)").first();
				this.areIdentical('loopType', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('dropdown'));
				let childFieldDetails = fieldDetails.children().first();
				this.areIdentical("SPAN", childFieldDetails[0].tagName);
				this.isFalse(childFieldDetails.hasClass('changed'));
				this.areIdentical("Count", childFieldDetails.html());

				fieldDetails = details.children(":nth-child(4)").first();
				this.areIdentical('of', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('description'));
				this.areIdentical("of", fieldDetails.html());

				fieldDetails = details.children(":nth-child(5)").first();
				this.areIdentical('loopCount', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('inputEditor'));
				this.areIdentical('block', fieldDetails.css('display'));
				childFieldDetails = fieldDetails.children().first();
				this.areIdentical("SPAN", childFieldDetails[0].tagName);
				this.isFalse(childFieldDetails.hasClass('changed'));
				this.areIdentical("1", childFieldDetails.html());

				fieldDetails = details.children(":nth-child(6)").first();
				this.areIdentical('loopTime', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('time'));
				this.areIdentical('none', fieldDetails.css('display'));
				childFieldDetails = fieldDetails.children().first();
				this.areIdentical("SPAN", childFieldDetails[0].tagName);
				this.isFalse(childFieldDetails.hasClass('changed'));
				this.areIdentical("00:00", childFieldDetails.html());

			}

			public setValue_LoopTypeIsTime()
			{
				let element = $('<div>').addClass('parent');
				element.loopBlockDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Revision
				 });
				this.doesNotThrow(()=> element.loopBlockDiffEntity({}));
				this.isTrue(element['loopBlockDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.loopBlockDiffEntity('instance'));
				this.areIdentical('null', element.loopBlockDiffEntity('option', 'NullClass'));

				let data = getData();
				element.loopBlockDiffEntity('setValue', data);

				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('loopBlock', element.attr('type'));

				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
/*
<div class="details">
<div name="loop" class="action">Loop</div>
<div name="for" class="description">for</div>
<div name="loopType">
	<span class="Changed">1</span>
</div>
<div name="of" class="description">of</div>
<div name="loopCount" class="diffResult readonly Field ValueHolding Integer inputEditor" style="display: none;" >
	<span class="Changed">Count</span>
</div>
<div name="loopTime" class="String">
	<span class="Changed">00:00</span>
</div>
</div>
*/
				let details = content.children().first();
				this.isTrue(details.hasClass('details'));
				let fieldDetails = details.children().first();
				this.areIdentical('loop', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('action'));
				this.areIdentical("Loop", fieldDetails.html());
				fieldDetails = details.children(":nth-child(2)").first();
				this.areIdentical('for', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('description'));
				this.areIdentical("for", fieldDetails.html());
				// loopType field defaults
				fieldDetails = details.children(":nth-child(3)").first();
				this.areIdentical('loopType', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('dropdown'));
				let childFieldDetails = fieldDetails.children().first();
				this.areIdentical("SPAN", childFieldDetails[0].tagName);
				this.isTrue(childFieldDetails.hasClass('changed'));
				this.areIdentical("Time", childFieldDetails.html());

				fieldDetails = details.children(":nth-child(4)").first();
				this.areIdentical('of', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('description'));
				this.areIdentical("of", fieldDetails.html());

				fieldDetails = details.children(":nth-child(5)").first();
				this.areIdentical('loopCount', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('inputEditor'));
				this.areIdentical('none', fieldDetails.css('display'));
				childFieldDetails = fieldDetails.children().first();
				this.areIdentical("SPAN", childFieldDetails[0].tagName);
				this.isTrue(childFieldDetails.hasClass('changed'));
				this.areIdentical("2", childFieldDetails.html());

				fieldDetails = details.children(":nth-child(6)").first();
				this.areIdentical('loopTime', fieldDetails.attr('name'));
				this.isTrue(fieldDetails.hasClass('time'));
				this.areIdentical('block', fieldDetails.css('display'));
				childFieldDetails = fieldDetails.children().first();
				this.areIdentical("SPAN", childFieldDetails[0].tagName);
				this.isTrue(childFieldDetails.hasClass('changed'));
				this.areIdentical("05:05", childFieldDetails.html());

			}
		}
	}
}

