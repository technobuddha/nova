/// <reference path="../../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../../tsUnit/tsUnitExtensions.ts" />
/// <reference path="../../../Mocks/CompatibleEntities.ts" />



namespace Tests.VersionDiff.Widgets
{
	export namespace TreeNodeWidgetTests
	{
		// These tests will use the Statement module component for its entityDifferenceResult.
		export function getFactory(fallback?: UI.WidgetFactory): UI.WidgetFactory
		{
			let statementFactory = Tests.VersionDiff.Widgets.StatementComponentTests.getFactory();
			let factory = new UI.WidgetFactory(statementFactory);
			let theme = Declarations.ThemeName.ScriptDocument;
			factory.registerWithModel($.eliza.additionDiffTree, theme, VersionDifferences.AdditionTreeDifferenceResult);
			factory.registerWithModel($.eliza.deletionDiffTree, theme, VersionDifferences.DeletionTreeDifferenceResult);
			factory.registerWithModel($.eliza.noChangeDiffTree, theme, VersionDifferences.NoChangeTreeDifferenceResult);
			factory.registerWithModel($.eliza.moveFromDiffTree, theme, VersionDifferences.MoveFromTreeDifferenceResult);
			factory.registerWithModel($.eliza.moveToDiffTree, theme, VersionDifferences.MoveToTreeDifferenceResult);
			return factory;
		}

		export function getAdditionTreeData(hasChanges: boolean) : VersionDifferences.AdditionTreeDifferenceResult
		{
			let treediffResult = new VersionDifferences.AdditionTreeDifferenceResult();
			treediffResult.EntityDifferenceResult = 
				Tests.VersionDiff.Widgets.StatementComponentTests.getData();
			treediffResult.HasChildrenWithPropertyChanges = hasChanges === true;
			return treediffResult;
		}
		export function getDeletionTreeData(hasChanges: boolean) : VersionDifferences.DeletionTreeDifferenceResult
		{
			let treediffResult = new VersionDifferences.DeletionTreeDifferenceResult();
			treediffResult.EntityDifferenceResult = 
				Tests.VersionDiff.Widgets.StatementComponentTests.getData();
			treediffResult.HasChildrenWithPropertyChanges = hasChanges === true;
			return treediffResult;
		}
		export function getNoChangeTreeData(hasChanges: boolean) : VersionDifferences.NoChangeTreeDifferenceResult
		{
			let treediffResult = new VersionDifferences.NoChangeTreeDifferenceResult();
			treediffResult.EntityDifferenceResult = 
				Tests.VersionDiff.Widgets.StatementComponentTests.getData();
			treediffResult.HasChildrenWithPropertyChanges = hasChanges === true;
			return treediffResult;
		}
		export function getMoveToTreeData(hasChanges: boolean) : VersionDifferences.MoveToTreeDifferenceResult
		{
			let treediffResult = new VersionDifferences.MoveToTreeDifferenceResult();
			treediffResult.EntityDifferenceResult = 
				Tests.VersionDiff.Widgets.StatementComponentTests.getData();
			treediffResult.HasChildrenWithPropertyChanges = hasChanges === true;
			return treediffResult;
		}

		export function getMoveFromTreeData(hasChanges: boolean) : VersionDifferences.MoveFromTreeDifferenceResult
		{
			let treediffResult = new VersionDifferences.MoveFromTreeDifferenceResult();
			treediffResult.EntityDifferenceResult = 
				Tests.VersionDiff.Widgets.StatementComponentTests.getData();
			treediffResult.HasChildrenWithPropertyChanges = hasChanges === true;
			return treediffResult;
		}


		export class UnitTests extends tsUnit.TestClassExtended 
		{
			public confirmFactoryRegistration()
			{
				let theme = Declarations.ThemeName.ScriptDocument;
				this.isNotNull(UI.WidgetFactory.Default.find([theme],
					UI.WidgetFactory.createMatcher(null, VersionDifferences.AdditionTreeDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([theme],
					UI.WidgetFactory.createMatcher(null, VersionDifferences.DeletionTreeDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([theme],
					UI.WidgetFactory.createMatcher(null, VersionDifferences.NoChangeTreeDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([theme],
					UI.WidgetFactory.createMatcher(null, VersionDifferences.MoveFromTreeDifferenceResult)));
				this.isNotNull(UI.WidgetFactory.Default.find([theme],
					UI.WidgetFactory.createMatcher(null, VersionDifferences.MoveToTreeDifferenceResult)));
			}

			public addition_createBasic()
			{
				let element = $('<tr>').addClass('parent');
				element.additionDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['additionDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.additionDiffTree('instance'));
				this.areIdentical('null', element.additionDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));
				this.isTrue(element.hasClass('entityComparison'));
				this.isTrue(element.hasClass('treeAddition'));
				this.areIdentical('', element.html());

			}

			public addition_setValue_NoChildChanges()
			{
				let element = $('<tr>').addClass('parent');
				element.additionDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['additionDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.additionDiffTree('instance'));
				let data = getAdditionTreeData(false);
				this.doesNotThrow(()=> element.additionDiffTree('setValue', data));

				this.areIdentical('null', element.additionDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));
/*
<tr class="EntityComparison TreeAddition">
	<td class="Tools">
		<div name="propertysheet" class="ui-icon eliza-icon-properties"></div>
	</td>
	<td class="originalState"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="original">&nbsp;</td>
	<td class="divider" >&nbsp;</td>
	<td class="revisionState"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="revision diffResult readonly Entity View moduleComponent" type="statement">
		[statement content]
	</td>
</tr>
*/
				let entityContainer = element;
				this.isTrue(entityContainer.hasClass('entityComparison'));
				this.isTrue(entityContainer.hasClass('treeAddition'));
				this.areIdentical('TR', entityContainer[0].tagName);
				this.areIdentical(6, entityContainer.children().length);

				let colContainer = entityContainer.children().first();
				this.isTrue(colContainer.hasClass('tools'));
				this.areIdentical('TD', colContainer[0].tagName);
				let propertySheetContainer = colContainer.children().first();
				this.isTrue(propertySheetContainer.hasClass('eliza-icon-properties'));
				this.areIdentical('propertysheet', propertySheetContainer.attr('name'));

				colContainer = entityContainer.children(':nth-child(2)').first();
				this.isTrue(colContainer.hasClass('originalState'));
				this.isFalse(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.areIdentical(2, colContainer.children().length);
				let innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());

				colContainer = entityContainer.children(':nth-child(3)').first();
				this.isTrue(colContainer.hasClass('original'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.areIdentical(1, colContainer.children().length);
				let innerColContainer = colContainer.children().first();
				this.isTrue(innerColContainer.hasClass('content'));
				this.areIdentical('&nbsp;', innerColContainer.html());

				colContainer = entityContainer.children(':nth-child(4)').first();
				this.isTrue(colContainer.hasClass('divider'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.areIdentical('&nbsp;', colContainer.html());

				colContainer = entityContainer.children(':nth-child(5)').first();
				this.isTrue(colContainer.hasClass('revisionState'));
				this.isFalse(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());

				colContainer = entityContainer.children(':nth-child(6)').first();
				this.isTrue(colContainer.hasClass('revision'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.isTrue(colContainer.hasClass('moduleComponent'));
				this.areIdentical('statement', colContainer.attr('type'));
				this.isTrue(colContainer.html().indexOf('prompt') > -1);

			}

			public deletion_createBasic()
			{
				let element = $('<tr>').addClass('parent');
				element.deletionDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['deletionDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.deletionDiffTree('instance'));
				this.areIdentical('null', element.deletionDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));
				this.isTrue(element.hasClass('entityComparison'));
				this.isTrue(element.hasClass('treeDeletion'));
				this.areIdentical('', element.html());

			}

			public deletion_setValue_NoChildChanges()
			{
				let element = $('<tr>').addClass('parent');
				element.deletionDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['deletionDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.deletionDiffTree('instance'));
				let data = getDeletionTreeData(false);
				this.doesNotThrow(()=> element.deletionDiffTree('setValue', data));

				this.areIdentical('null', element.deletionDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));
/*
<tr class="EntityComparison TreeDeletion">
	<td class="Tools">
		<div name="propertysheet" class="ui-icon eliza-icon-properties"></div>
	</td>
	<td class="originalState"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="original diffResult readonly Entity View moduleComponent" type="statement">
		[statement content]
	</td>
	<td class="divider" >&nbsp;</td>
	<td class="revisionState"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="revision">&nbsp;</td>
</tr>
*/
				let entityContainer = element;
				this.isTrue(entityContainer.hasClass('entityComparison'));
				this.isTrue(entityContainer.hasClass('treeDeletion'));
				this.areIdentical(6, entityContainer.children().length);

				let colContainer = entityContainer.children().first();
				this.isTrue(colContainer.hasClass('tools'));
				this.areIdentical('TD', colContainer[0].tagName);
				let propertySheetContainer = colContainer.children().first();
				this.isTrue(propertySheetContainer.hasClass('eliza-icon-properties'));
				this.areIdentical('propertysheet', propertySheetContainer.attr('name'));

				colContainer = entityContainer.children(':nth-child(2)').first();
				this.isTrue(colContainer.hasClass('originalState'));
				this.isFalse(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				let innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());

				colContainer = entityContainer.children(':nth-child(3)').first();
				this.isTrue(colContainer.hasClass('original'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.isTrue(colContainer.hasClass('moduleComponent'));
				this.areIdentical('statement', colContainer.attr('type'));
				this.isTrue(colContainer.html().indexOf('prompt') > -1);

				colContainer = entityContainer.children(':nth-child(4)').first();
				this.isTrue(colContainer.hasClass('divider'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.areIdentical('&nbsp;', colContainer.html());

				colContainer = entityContainer.children(':nth-child(5)').first();
				this.isTrue(colContainer.hasClass('revisionState'));
				this.isFalse(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());

				colContainer = entityContainer.children(':nth-child(6)').first();
				this.isTrue(colContainer.hasClass('revision'));
				this.areIdentical('TD', colContainer[0].tagName);
				let innerColContainer = colContainer.children().first();
				this.isTrue(innerColContainer.hasClass('content'));
				this.areIdentical('&nbsp;', innerColContainer.html());

			}

			public noChange_createBasic()
			{
				let element = $('<tr>').addClass('parent');
				element.noChangeDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['noChangeDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.noChangeDiffTree('instance'));
				this.areIdentical('null', element.noChangeDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));
				let entityContainer = element;
				this.isTrue(entityContainer.hasClass('entityComparison'));
				this.isTrue(entityContainer.hasClass('treeNoChange'));
				this.areIdentical('', entityContainer.html());

			}

			public noChange_setValue_WithChildChanges()
			{
				let element = $('<tr>').addClass('parent');
				element.noChangeDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['noChangeDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.noChangeDiffTree('instance'));

				let data = getNoChangeTreeData(true);
				this.doesNotThrow(()=> element.noChangeDiffTree('setValue', data));

				this.areIdentical('null', element.noChangeDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));
/*
<tr class="EntityComparison TreeNoChange">
	<td class="Tools">
		<div name="propertysheet" class="ui-icon eliza-icon-properties"></div>
	</td>
	<td class="originalState entityChanged"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="original diffResult readonly Entity View moduleComponent" type="statement">
		[statement content]
	</td>
	<td class="divider" >&nbsp;</td>
	<td class="revisionState entityChanged"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="revision diffResult readonly Entity View moduleComponent" type="statement">
		[statement content]
	</td>
</tr>
*/
				let entityContainer = element;
				this.isTrue(entityContainer.hasClass('entityComparison'));
				this.isTrue(entityContainer.hasClass('treeNoChange'));
				this.areIdentical(6, entityContainer.children().length);

				let colContainer = entityContainer.children().first();
				this.isTrue(colContainer.hasClass('tools'));
				this.areIdentical('TD', colContainer[0].tagName);
				let propertySheetContainer = colContainer.children().first();
				this.isTrue(propertySheetContainer.hasClass('eliza-icon-properties'));
				this.areIdentical('propertysheet', propertySheetContainer.attr('name'));

				colContainer = entityContainer.children(':nth-child(2)').first();
				this.isTrue(colContainer.hasClass('originalState'));
				this.isTrue(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				let innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());

				colContainer = entityContainer.children(':nth-child(3)').first();
				this.isTrue(colContainer.hasClass('original'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.isTrue(colContainer.hasClass('moduleComponent'));
				this.areIdentical('statement', colContainer.attr('type'));
				this.isTrue(colContainer.html().indexOf('prompt') > -1);

				colContainer = entityContainer.children(':nth-child(4)').first();
				this.isTrue(colContainer.hasClass('divider'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.areIdentical('&nbsp;', colContainer.html());

				colContainer = entityContainer.children(':nth-child(5)').first();
				this.isTrue(colContainer.hasClass('revisionState'));
				this.isTrue(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());

				colContainer = entityContainer.children(':nth-child(6)').first();
				this.isTrue(colContainer.hasClass('revision'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.isTrue(colContainer.hasClass('moduleComponent'));
				this.areIdentical('statement', colContainer.attr('type'));
				this.isTrue(colContainer.html().indexOf('prompt') > -1);

			}

			public moveTo_createBasic()
			{
				let element = $('<tr>').addClass('parent');
				element.moveToDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['moveToDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.moveToDiffTree('instance'));
				this.areIdentical('null', element.moveToDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));

				let entityContainer = element;
				this.isTrue(element.hasClass('entityComparison'));
				this.isTrue(element.hasClass('treeMoveTo'));
				this.areIdentical('', element.html());

			}

			public moveTo_setValue_WithChildChanges()
			{
				let element = $('<tr>').addClass('parent');
				element.moveToDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['moveToDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.moveToDiffTree('instance'));
				let data = getMoveToTreeData(true);
				this.doesNotThrow(()=> element.moveToDiffTree('setValue', data));

				this.areIdentical('null', element.moveToDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));
/*
<tr class="EntityComparison TreeMoveTo">
	<td class="Tools">
		<div name="propertysheet" class="ui-icon eliza-icon-properties"></div>
	</td>
	<td class="originalState"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="original centerInCell">
		<div><span class="ui-icon ui-icon-carat-2-n-s">&nbsp;</span><span>Go to origin</span></div>
	</td>
	<td class="divider" >&nbsp;</td>
	<td class="revisionState entityChanged"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="revision diffResult readonly Entity View moduleComponent" type="statement">
		[statement content]
	</td>
</tr>
*/
				let entityContainer = element;
				this.isTrue(entityContainer.hasClass('entityComparison'));
				this.isTrue(entityContainer.hasClass('treeMoveTo'));
				this.areIdentical(6, entityContainer.children().length);

				let colContainer = entityContainer.children().first();
				this.isTrue(colContainer.hasClass('tools'));
				this.areIdentical('TD', colContainer[0].tagName);
				let propertySheetContainer = colContainer.children().first();
				this.isTrue(propertySheetContainer.hasClass('eliza-icon-properties'));
				this.areIdentical('propertysheet', propertySheetContainer.attr('name'));

				colContainer = entityContainer.children(':nth-child(2)').first();
				this.isTrue(colContainer.hasClass('originalState'));
				this.isFalse(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				let innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());

				colContainer = entityContainer.children(':nth-child(3)').first();
				this.isTrue(colContainer.hasClass('original'));
				this.isTrue(colContainer.hasClass('centerInCell'));
				this.areIdentical('TD', colContainer[0].tagName);
				innerCol = colContainer.children().first();
				let movePart = innerCol.children().first();
				this.isTrue(movePart.hasClass('ui-icon'));
				this.isTrue(movePart.hasClass('ui-icon-carat-2-n-s'));
				this.areIdentical('&nbsp;', movePart.html());
				movePart = innerCol.children(':nth-child(2)').first();
				this.areIdentical('Go to origin', movePart.html());

				colContainer = entityContainer.children(':nth-child(4)').first();
				this.isTrue(colContainer.hasClass('divider'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.areIdentical('&nbsp;', colContainer.html());

				colContainer = entityContainer.children(':nth-child(5)').first();
				this.isTrue(colContainer.hasClass('revisionState'));
				this.isTrue(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());

				colContainer = entityContainer.children(':nth-child(6)').first();
				this.isTrue(colContainer.hasClass('revision'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.isTrue(colContainer.hasClass('moduleComponent'));
				this.areIdentical('statement', colContainer.attr('type'));
				this.isTrue(colContainer.html().indexOf('prompt') > -1);

			}

			public moveFrom_createBasic()
			{
				let element = $('<tr>').addClass('parent');
				element.moveFromDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['moveFromDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.moveFromDiffTree('instance'));
				this.areIdentical('null', element.moveFromDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));

				this.isTrue(element.hasClass('entityComparison'));
				this.isTrue(element.hasClass('treeMoveFrom'));
				this.areIdentical('', element.html());

			}

			public moveFrom_setValue_WithChildChanges()
			{
				let element = $('<tr>').addClass('parent');
				element.moveFromDiffTree(
				{
						'Theme': Declarations.ThemeName.ScriptDocument, 
						'WidgetFactory': getFactory(),
				 });
				this.isTrue(element['moveFromDiffTree'] !== undefined);
				this.isNotNullOrUndefined(element.moveFromDiffTree('instance'));
				let data = getMoveFromTreeData(true);
				this.doesNotThrow(()=> element.moveFromDiffTree('setValue', data));

				this.areIdentical('null', element.moveFromDiffTree('option', 'NullClass'));
				this.isTrue(element.hasClass('diffResult'));
				this.isTrue(element.hasClass('tree'));
/*
<tr class="EntityComparison TreeMoveFrom">
	<td class="Tools">
		<div name="propertysheet" class="ui-icon eliza-icon-properties"></div>
	</td>
	<td class="originalState entityChanged"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="original diffResult readonly Entity view moduleComponent" type="statement">
		[statement content]
	</td>
	<td class="divider" >&nbsp;</td>
	<td class="revisionState"><div class="bar">&nbsp;</div><div class="gap">&nbsp;</div></td>
	<td class="revision centerInCell">
		<div><span class="ui-icon ui-icon-carat-2-n-s">&nbsp;</span><span>Go to destination</span></div>
	</td>
</tr>
*/
				let entityContainer = element;
				this.isTrue(entityContainer.hasClass('entityComparison'));
				this.isTrue(entityContainer.hasClass('treeMoveFrom'));
				this.areIdentical(6, entityContainer.children().length);

				let colContainer = entityContainer.children().first();
				this.isTrue(colContainer.hasClass('tools'));
				this.areIdentical('TD', colContainer[0].tagName);
				let propertySheetContainer = colContainer.children().first();
				this.isTrue(propertySheetContainer.hasClass('eliza-icon-properties'));
				this.areIdentical('propertysheet', propertySheetContainer.attr('name'));

				colContainer = entityContainer.children(':nth-child(2)').first();
				this.isTrue(colContainer.hasClass('originalState'));
				this.isTrue(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				let innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());


				colContainer = entityContainer.children(':nth-child(3)').first();
				this.isTrue(colContainer.hasClass('original'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.isTrue(colContainer.hasClass('moduleComponent'));
				this.areIdentical('statement', colContainer.attr('type'));
				this.isTrue(colContainer.html().indexOf('prompt') > -1);

				colContainer = entityContainer.children(':nth-child(4)').first();
				this.isTrue(colContainer.hasClass('divider'));
				this.areIdentical('TD', colContainer[0].tagName);
				this.areIdentical('&nbsp;', colContainer.html());

				colContainer = entityContainer.children(':nth-child(5)').first();
				this.isTrue(colContainer.hasClass('revisionState'));
				this.isFalse(colContainer.hasClass('entityChanged'));
				this.areIdentical('TD', colContainer[0].tagName);
				innerCol = colContainer.children().first();
				this.isTrue(innerCol.hasClass('bar'));
				this.areIdentical('&nbsp;', innerCol.html());
				innerCol = colContainer.children(':nth-child(2)').first();
				this.isTrue(innerCol.hasClass('gap'));
				this.areIdentical('&nbsp;', innerCol.html());


				colContainer = entityContainer.children(':nth-child(6)').first();
				this.isTrue(colContainer.hasClass('revision'));
				this.isTrue(colContainer.hasClass('centerInCell'));
				this.areIdentical('TD', colContainer[0].tagName);
				innerCol = colContainer.children().first();
				let movePart = innerCol.children().first();
				this.isTrue(movePart.hasClass('ui-icon'));
				this.isTrue(movePart.hasClass('ui-icon-carat-2-n-s'));
				this.areIdentical('&nbsp;', movePart.html());
				movePart = innerCol.children(':nth-child(2)').first();
				this.areIdentical('Go to destination', movePart.html());

			}

		}
	}
}

