namespace Widget.DiffTree
{
/**
	Abstract base class for developing Version Difference widgets associated
	with TreeNodes.

	It is associated with data in the BaseTreeDifferenceResult class.

	This class is associated with the ScriptDocument theme. 

	Its presentation shows the original and revision versions of an entity side-by-side.
	Effectively, it creates a table row with the following columns.
		Tools (aka 'LeftColumn') - a column dedicated to tools, including the Property Sheet button and Bindings button.
		   This is similar to the column showing the menu on a module component.
		OriginalState - a thin area that visually identifies the state of Original.
		   For example, green background for addition.
		Original - Displays the entity in its original form. For an addition, this is empty.
		Divider - Divides original from revision.
		RevisionState - a thin area that visually identifies the state of Revision.
		   For example, red background for deletion.
		Revision - Displays the entity in its revision form. Even when showing a deletion,
		   it can show the original with a style that makes it appear deleted.
	This class expects the parent element to be a <tr> tag of a table.
*/

	declare type ModelDiffResult = VersionDifferences.BaseTreeDifferenceResult;

	export interface Options extends Widget.BaseDiffItem.Options
	{

	}

	export interface Widget extends Widget.BaseDiffItem.Widget
	{
		options: Options;
		_displayEntity: (parent: JQuery, entityDiffResult: VersionDifferences.EntityDifferenceResult, 
			diffSide: Declarations.VersionDifferences.DiffSide)=>void;
		_propertiesSheet: (diffResult: VersionDifferences.BaseDifferenceResult)=>void;
		_jsonView: (diffResult: VersionDifferences.BaseDifferenceResult)=>void;
	}

	$.widget
	(	'eliza.diffTree',
		$.eliza.baseDiffItem,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
			},
			//#endregion

			//#region setValue
			setValue: function(diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				widget._super(diffResult);
				widget.appendChildren(diffResult.EntityDifferenceResult);
			},
			//#endregion

			/**
			  Modifies the table cell that handles the Tools column.
			*/
			_prepareLeftColumn: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				let widget	= <Widget>this;
				cell.append(
					$('<div name="propertysheet" class="ui-icon eliza-icon-properties">')
					.on(
						'click',
							function(event)
							{
								event.stopPropagation();
								event.preventDefault();
								if (event.ctrlKey)
									widget._jsonView(diffResult);
								else
									widget._propertiesSheet(diffResult);
							}
					)
				);
			},


			/**
			  Modifies the table cell that handles the Original column.
			*/
			_prepareOriginal: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				(<Widget>this)._displayEntity(cell, diffResult.EntityDifferenceResult, 
					Declarations.VersionDifferences.DiffSide.Original);
			},


			/**
			  Modifies the table cell that handles the Revision column.
			*/
			_prepareRevision: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				(<Widget>this)._displayEntity(cell, diffResult.EntityDifferenceResult, 
					Declarations.VersionDifferences.DiffSide.Revision);
			},

			/** 
				Generates the widgets associated with the entityDiffResult
				for the given side.
			*/
			_displayEntity: function(parent: JQuery, entityDiffResult: VersionDifferences.EntityDifferenceResult, 
				diffSide: Declarations.VersionDifferences.DiffSide): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				widget.createChildAndSetValue(
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, entityDiffResult.EntityName),
					parent,
					<Widget.BaseDiffResult.Options>{
						PageState: options.PageState,
						DiffSide: diffSide,
						NestingDepth: options.NestingDepth,
						ShowLeftColumn:options.ShowLeftColumn,
						ShowOriginal: options.ShowOriginal,
						ShowRevision: options.ShowRevision,
						//OriginalAppVersion: options.OriginalAppVersion,
						//RevisionAppVersion: options.RevisionAppVersion
					},
					entityDiffResult);
			},


			_propertiesSheet: function(diffResult: VersionDifferences.BaseDifferenceResult)
			{
				let widget = <Widget>this;
				let options = widget.options;

				let diffType = VersionDifferences.DifferenceType.Unchanged;

				let entityDiffResult: VersionDifferences.EntityDifferenceResult = null;
				if (diffResult instanceof VersionDifferences.EntityDifferenceResult)
					entityDiffResult = diffResult;
				else  if (diffResult instanceof VersionDifferences.BaseTreeDifferenceResult)
				{
					entityDiffResult = (<VersionDifferences.BaseTreeDifferenceResult>diffResult).EntityDifferenceResult;
					switch (diffResult.$type)
					{
						case 'TreeNode.Addition':
						case 'TreeNode.MoveTo':
							diffType = VersionDifferences.DifferenceType.Added;
							break;
						case 'TreeNode.Deletion':
						case 'TreeNode.MoveFrom':
							diffType = VersionDifferences.DifferenceType.Removed;
							break;
						case 'TreeNode.NoChange':
							if (entityDiffResult.HasChildrenWithPropertyChanges)
								diffType = VersionDifferences.DifferenceType.Changed;
							break;
					}
				}
				else if (diffResult instanceof VersionDifferences.PropertyDifferenceResult)
				{
					if (diffResult.first() instanceof VersionDifferences.EntityDifferenceResult)
						entityDiffResult = <VersionDifferences.EntityDifferenceResult>diffResult.first();
				}
				if (!entityDiffResult)
					throw new Declarations.ArgumentError();

				let message = $('<div>').versionComparisonPropertySheet(<Widget.VersionComparisonPropertySheet.Options>
				{
					PageState: options.PageState,
					OriginalAppVersion: options.OriginalAppVersion,
					RevisionAppVersion: options.RevisionAppVersion,
					EntityDiffResult: entityDiffResult,
					DifferenceType: diffType
				});

				Dialogs.message(`Version comparison on ${entityDiffResult.EntityName}`, message,
					{
						width: 1000
					});

			},

			_jsonView: function(diffResult: VersionDifferences.BaseDifferenceResult)
			{
				let message = '<pre>' + JSON.stringify(diffResult, null, 3) + '</pre>';
				Dialogs.messageBox(
					{
						title: 'JSON representation',
						message: message,
						height: 600,
						width: 1200
					});
			},

			_presentationContainerClass: function(): string
			{
				return 'tree';
			},

			_leftColumnClass: function(): string
			{
				return 'tools';	
			},


		}
	);
}

interface JQueryElizaNamespace
{
	diffTree: JQueryUI.Widget;
}

interface JQuery
{
	diffTree(...args: any[]):		any;
}


