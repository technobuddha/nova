/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace NoteComponentTests
	{

		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let factory = new UI.WidgetFactory(fallback);
			let resolver = new Widget.DiffEntity.EntityDiffResultFactoryResolver();
			factory.registerResolver(resolver);
			resolver.registerWithEntityName($.eliza.noteDiffEntity, Declarations.ThemeName.ScriptDocument, 'Note');
			factory.registerWithModel($.eliza.diffProperty, null, VersionDifferences.PropertyDifferenceResult);
			factory.registerWithModel($.eliza.freeFormStringDiffField, null, VersionDifferences.FreeFormStringDifferenceResult);
			factory.register($.eliza.promptListDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult));
			factory.register($.eliza.limitedBooleanDiffField, Declarations.ThemeName.ScriptDocument, 
				UI.WidgetFactory.createSelectionCriteria(Declarations.StyleName.LimitedBoolean, VersionDifferences.BooleanDifferenceResult));

			return factory;
		}

		export function getData(): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'Note';
			let noteStringProp = new VersionDifferences.PropertyDifferenceResult();
			noteStringProp.Property = 'NoteString';
			let noteStringDifferences = new VersionDifferences.FreeFormStringDifferenceResult();
			noteStringDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			noteStringDifferences.Original = "abc";
			noteStringDifferences.Revision = "bcdef";
			let part1 = new VersionDifferences.StringPart();
			part1.Action = "del";
			part1.Text = "a";
			noteStringDifferences.Parts.push(part1);
			let part2 = new VersionDifferences.StringPart();
			part2.Action = "nc";
			part2.Text = "bc";
			noteStringDifferences.Parts.push(part2);
			let part3 = new VersionDifferences.StringPart();
			part3.Action = "add";
			part3.Text = "def";
			noteStringDifferences.Parts.push(part3);
			noteStringProp.Differences.push(noteStringDifferences);
			data.PropertyDifferenceResults.push(noteStringProp);
			return data;
		}

		export function getDataWithLinefeed(): VersionDifferences.EntityDifferenceResult
		{
			let data = new VersionDifferences.EntityDifferenceResult();
			data.EntityName = 'Note';
			let noteStringProp = new VersionDifferences.PropertyDifferenceResult();
			noteStringProp.Property = 'NoteString';
			let noteStringDifferences = new VersionDifferences.FreeFormStringDifferenceResult();
			noteStringDifferences.DifferenceType = VersionDifferences.DifferenceType.Changed;
			noteStringDifferences.Original = "abc";
			noteStringDifferences.Revision = "bc\ndef";
			let part1 = new VersionDifferences.StringPart();
			part1.Action = "del";
			part1.Text = "a";
			noteStringDifferences.Parts.push(part1);
			let part2 = new VersionDifferences.StringPart();
			part2.Action = "nc";
			part2.Text = "bc";
			noteStringDifferences.Parts.push(part2);
			let part3 = new VersionDifferences.StringPart();
			part3.Action = "lf";
			part3.Text = "";
			noteStringDifferences.Parts.push(part3);
			let part4 = new VersionDifferences.StringPart();
			part4.Action = "add";
			part4.Text = "def";
			noteStringDifferences.Parts.push(part4);				
			noteStringProp.Differences.push(noteStringDifferences);
			data.PropertyDifferenceResults.push(noteStringProp);
			return data;
		}


		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{

				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.PropertyDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find(null,
					UI.WidgetFactory.createMatcher(null, VersionDifferences.FreeFormStringDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.LimitedBoolean, VersionDifferences.BooleanDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([Declarations.ThemeName.ScriptDocument],
					UI.WidgetFactory.createMatcher(Declarations.StyleName.PromptList, VersionDifferences.FreeFormStringDifferenceResult)));
				this.isNotNull(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default.find(
					UI.WidgetFactory.Default,
					Declarations.ThemeName.ScriptDocument,
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'Note')));

			}

			public createBasic()
			{
				let element = $('<div>').addClass('parent');
				element.noteDiffEntity(
				{
					'Theme': Declarations.ThemeName.ScriptDocument, 
					'WidgetFactory': getFactory(),
					'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				});
				this.isTrue(element['noteDiffEntity'] !== undefined);
				this.isNotNullOrUndefined(element.noteDiffEntity('instance'));
				this.areIdentical('null', element.noteDiffEntity('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('note', element.attr('type'));

			// <div class="border"><div class="content"><span name="NoteString"></span></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
				let noteStringContainer = content.children().first();
				this.areIdentical(Views.DiffResults.Note.PropertyNoteString, noteStringContainer.attr('name'));
				this.isTrue(noteStringContainer.hasClass('WidgetHolder'));
				this.isFalse(noteStringContainer.hasClass('freeFormString'));
				this.areIdentical("&nbsp;", noteStringContainer.html());
			}

			public setValue_NoteString_ForOriginalValue()
			{

				let element = $('<div>').addClass('parent');
				element.noteDiffEntity(
				{
					'Theme': Declarations.ThemeName.ScriptDocument, 
					'WidgetFactory': getFactory(),
					'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				});

				let data = getData();
				this.doesNotThrow(()=>element.noteDiffEntity('setValue', data));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('note', element.attr('type'));
			// <div class="border"><div class="content"><span name="NoteString" class="diffResult Property Field ValueHolding FreeFormString"><span class="Changed">abc</span></span></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
				let noteStringContainer = content.children().first();
				this.areIdentical(Views.DiffResults.Note.PropertyNoteString, noteStringContainer.attr('name'));
				this.isTrue(noteStringContainer.hasClass('WidgetHolder'));
				this.isTrue(noteStringContainer.hasClass('promptList'));
				let fieldDisplay = noteStringContainer.children().first();
				this.isFalse(fieldDisplay.hasClass('changed'));
				this.areIdentical('abc', fieldDisplay.text());
			}


			public setValue_NoteString_ForRevisionValue_UsingPromptListWidget()
			{
				let element = $('<div>').addClass('parent');
				element.noteDiffEntity(
				{
					'Theme': Declarations.ThemeName.ScriptDocument, 
					'WidgetFactory': getFactory(),
					'DiffSide': Declarations.VersionDifferences.DiffSide.Revision
				});
				let data = getData();
				this.doesNotThrow(()=>element.noteDiffEntity('setValue', data));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('note', element.attr('type'));
			// <div class="border"><div class="content"><span name="NoteString" class="diffResult Property Field ValueHolding FreeFormString promptList"><span class="Changed"><ul class="list"><li><span class="paragraph paragraphList PartRemoved">a</span><span>bc</span><span class="PartAdded">def</span></li></ul></span></span></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
				let noteStringContainer = content.children().first();
				this.areIdentical(Views.DiffResults.Note.PropertyNoteString, noteStringContainer.attr('name'));
				this.isTrue(noteStringContainer.hasClass('promptList'));
				let diffTypeContainer = noteStringContainer.children().first();
				this.isFalse(diffTypeContainer.hasClass('changed'));
				let promptListContainer = diffTypeContainer.children().first();
				this.isTrue(promptListContainer.hasClass('list'));
				this.areIdentical('UL', promptListContainer[0].tagName);
				let promptListItem = promptListContainer.children().first();
				this.areIdentical('LI', promptListItem[0].tagName);
				this.isTrue(promptListItem.hasClass('paragraph'));
				this.isTrue(promptListItem.hasClass('paragraphList'));

				let fieldDisplay = promptListItem.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(3)').first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('def', fieldDisplay.text());
			}

			public setValue_TwoLineNoteString_ForRevisionValue_UsingPromptListWidget()
			{
				// original: "abc"
				// revision: "bc[newline]def"

				let element = $('<div>').addClass('parent');
				element.noteDiffEntity(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
						'DiffSide': Declarations.VersionDifferences.DiffSide.Revision
				});
				
				let data = getDataWithLinefeed();
				this.doesNotThrow(()=>element.noteDiffEntity('setValue', data));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.areIdentical('note', element.attr('type'));
			// <div class="border"><div class="content"><span name="NoteString" class="diffResult Property Field ValueHolding FreeFormString promptList"><span class="Changed"><ul class="list"><li class="paragraph paragraphList"><span class="PartRemoved">a</span><span>bc</span></li><li class="paragraph paragraphList"><span class="PartAdded">def</span></li></ul></span></span></div></div>
				let border = element.children().first();
				this.isTrue(border.hasClass('border'));
				let content = border.children().first();
				this.isTrue(content.hasClass('content'));
				let noteStringContainer = content.children().first();
				this.areIdentical(Views.DiffResults.Note.PropertyNoteString, noteStringContainer.attr('name'));
				this.isTrue(noteStringContainer.hasClass('promptList'));
				let diffTypeContainer = noteStringContainer.children().first();
				this.isFalse(diffTypeContainer.hasClass('changed'));
				let promptListContainer = diffTypeContainer.children().first();
				this.isTrue(promptListContainer.hasClass('list'));
				this.areIdentical('UL', promptListContainer[0].tagName);
				let promptListItem = promptListContainer.children().first();
				this.areIdentical('LI', promptListItem[0].tagName);
				this.isTrue(promptListItem.hasClass('paragraph'));
				this.isTrue(promptListItem.hasClass('paragraphList'));

				let fieldDisplay = promptListItem.children().first();
				this.isTrue(fieldDisplay.hasClass('partRemoved'));
				this.areIdentical('a', fieldDisplay.text());
				fieldDisplay = promptListItem.children(':nth-child(2)').first();
				this.areIdentical('bc', fieldDisplay.text());

				let secondPromptListItem = promptListContainer.children(':nth-child(2)').first();
				this.areIdentical('LI', secondPromptListItem[0].tagName);
				this.isTrue(secondPromptListItem.hasClass('paragraph'));
				this.isTrue(secondPromptListItem.hasClass('paragraphList'));
				fieldDisplay = secondPromptListItem.children().first();
				this.isTrue(fieldDisplay.hasClass('partAdded'));
				this.areIdentical('def', fieldDisplay.text());
			}

			public setValue_InternalNote_False()
			{

				let element = $('<div>').addClass('parent');
				element.noteDiffEntity(
				{
					'Theme': Declarations.ThemeName.ScriptDocument, 
					'WidgetFactory': getFactory(),
					'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				});
				let data = new VersionDifferences.EntityDifferenceResult();
				data.EntityName = 'Note';
				let propertyResult = new VersionDifferences.PropertyDifferenceResult();
				propertyResult.Property = 'InternalNote';
				let fieldDiffResult = new VersionDifferences.BooleanDifferenceResult();
				fieldDiffResult.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldDiffResult.Original = false;
				fieldDiffResult.Revision = true;
				propertyResult.Differences.push(fieldDiffResult);
				data.PropertyDifferenceResults.push(propertyResult);
				this.doesNotThrow(()=>element.noteDiffEntity('setValue', data));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.isFalse(element.hasClass('internal'));
				this.areIdentical('note', element.attr('type'));
			}

			public setValue_InternalNote_True()
			{
				let element = $('<div>').addClass('parent');
				element.noteDiffEntity(
				{
					'Theme': Declarations.ThemeName.ScriptDocument, 
					'WidgetFactory': getFactory(),
					'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				});
				let data = new VersionDifferences.EntityDifferenceResult();
				data.EntityName = 'Note';
				let propertyResult = new VersionDifferences.PropertyDifferenceResult();
				propertyResult.Property = 'InternalNote';
				let fieldDiffResult = new VersionDifferences.BooleanDifferenceResult();
				fieldDiffResult.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldDiffResult.Original = true;
				fieldDiffResult.Revision = false;
				propertyResult.Differences.push(fieldDiffResult);
				data.PropertyDifferenceResults.push(propertyResult);
				this.doesNotThrow(()=>element.noteDiffEntity('setValue', data));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.isTrue(element.hasClass('internal'));
				this.areIdentical('note', element.attr('type'));
			}

			public setValue_ToDo_False()
			{
				let element = $('<div>').addClass('parent');
				element.noteDiffEntity(
				{
					'Theme': Declarations.ThemeName.ScriptDocument, 
					'WidgetFactory': getFactory(),
					'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				});
				let data = new VersionDifferences.EntityDifferenceResult();
				data.EntityName = 'Note';
				let propertyResult = new VersionDifferences.PropertyDifferenceResult();
				propertyResult.Property = 'ToDo';
				let fieldDiffResult = new VersionDifferences.BooleanDifferenceResult();
				fieldDiffResult.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldDiffResult.Original = false;
				fieldDiffResult.Revision = true;
				propertyResult.Differences.push(fieldDiffResult);
				data.PropertyDifferenceResults.push(propertyResult);
				this.doesNotThrow(()=>element.noteDiffEntity('setValue', data));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.isFalse(element.hasClass('todo'));
				this.areIdentical('note', element.attr('type'));
			}

			public setValue_ToDo_True()
			{
				let element = $('<div>').addClass('parent');
				element.noteDiffEntity(
				{
					'Theme': Declarations.ThemeName.ScriptDocument, 
					'WidgetFactory': getFactory(),
					'DiffSide': Declarations.VersionDifferences.DiffSide.Original
				});
				let data = new VersionDifferences.EntityDifferenceResult();
				data.EntityName = 'Note';
				let propertyResult = new VersionDifferences.PropertyDifferenceResult();
				propertyResult.Property = 'ToDo';
				let fieldDiffResult = new VersionDifferences.BooleanDifferenceResult();
				fieldDiffResult.DifferenceType = VersionDifferences.DifferenceType.Changed;
				fieldDiffResult.Original = true;
				fieldDiffResult.Revision = false;
				propertyResult.Differences.push(fieldDiffResult);
				data.PropertyDifferenceResults.push(propertyResult);
				this.doesNotThrow(()=>element.noteDiffEntity('setValue', data));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('Entity'));
				this.isTrue(element.hasClass('view'));
				this.isTrue(element.hasClass('moduleComponent'));
				this.isTrue(element.hasClass('todo'));
				this.areIdentical('note', element.attr('type'));
			}
		}
	}
}

