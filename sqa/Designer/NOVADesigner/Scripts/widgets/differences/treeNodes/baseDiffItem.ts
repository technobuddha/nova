namespace Widget.BaseDiffItem
{
/**
	Abstract base class for developing Version Difference widgets that display
	the comparison between two versions of an item.
	The TreeNodes use it to show a single pair of entities.
	The PropertySheetNodes use it to show a single pair of properties.
	It is capable of nesting, when there are children in a tree or entities within a property.

	Its presentation shows the original and revision versions of an entity side-by-side.
	Effectively, it creates a table row with the following columns.
		LeftColumn - Usage depends on subclass. Tree uses it for Tools. PropertySheet uses it for property name.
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

	declare type ModelDiffResult = VersionDifferences.BaseDifferenceResult;

	export interface Options extends Widget.BaseDiffResult.Options
	{
/**
		Width to nest a level, in pixels. Use 0 to avoid nesting.
*/
		NestingWidth?: number;
/**
		When true, includes the tools column.
		It defaults to true.
*/
		ShowLeftColumn?: boolean;
/**
		Determines if the original content is shown.
		Defaults to true.
*/
		ShowOriginal?: boolean;
/**
		Determines if the revision content is shown.
		Defaults to true.
*/
		ShowRevision?: boolean;

	}

	export interface Widget extends Widget.BaseDiffResult.Widget
	{
		options: Options;
		currentValue: () => ModelDiffResult;
		_prepareLeftColumn: (cell: JQuery, diffResult: ModelDiffResult)=> void;
		_prepareOriginalState: (cell: JQuery, diffResult: ModelDiffResult)=> void;
		_prepareOriginal: (cell: JQuery, diffResult: ModelDiffResult)=> void;
		_prepareRevisionState: (cell: JQuery, diffResult: ModelDiffResult)=> void;
		_prepareRevision: (cell: JQuery, diffResult: ModelDiffResult)=> void;
		_prepareEmptyDataCell: (cell: JQuery)=>void;
		_setEntityChanged: (cell: JQuery, diffResult: ModelDiffResult) => void;
		appendChildren: (diffResults: VersionDifferences.EntityDifferenceResult) => void;
		_applyNesting: (container: JQuery)=>void;
		_entityContainerClass: ()=> string;
		_presentationContainerClass: ()=> string;
		_leftColumnClass: ()=> string;
	}

	$.widget
	(	'eliza.baseDiffItem',
		$.eliza.baseDiffResult,
		<Widget>
		{
			//#region _create
			_create: function()
			{
				let widget	= <Widget>this;
				widget.options = $.extend(
				{
					NestingWidth: 20,
					ShowLeftColumn: true,
					ShowOriginal: true,
					ShowRevision: true,
				}, widget.options);
				let options	= widget.options;
				let element	= widget.element;
				
				//if (element[0].tagName !== 'TR')
				//	throw new Error('Requires the parent to be a <tr> tag.');
				widget._super();

				element.addClass(widget._presentationContainerClass()).addClass('entityComparison').addClass(widget._entityContainerClass())
				.on
				(	'mouseover',
					function(event)
					{
						event.stopPropagation();
						element.addClass('hover');
					}
				)
				.on
				(	'mouseout',
					function(event)
					{
						event.stopPropagation();
						element.removeClass('hover');
					}
				)

			},
			//#endregion

			//#region currentValue
			/**
			Returns the current value based on the last call to setValue
			or undefined if there is no current value.
			*/
			currentValue: function(): ModelDiffResult
			{
				return <ModelDiffResult>(<Widget>this)._super();
			},
			//#endregion

			//#region _displayValue
			/**
			Creates a table row (<tr>) with 4 columns.

			*/
			_displayValue: function(diffResult: ModelDiffResult): void
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				let treeContainer = element;
				treeContainer.empty();

				if (options.ShowLeftColumn)
				{
					let toolsContainer = $('<td>').addClass(widget._leftColumnClass);
					treeContainer.append(toolsContainer);
					widget._prepareLeftColumn(toolsContainer, diffResult);
				}

				if (options.ShowOriginal)
				{
					let originalStateContainer = $('<td>').addClass('originalState'); 
					originalStateContainer.append($('<div>').addClass('bar').html('&nbsp'));
					originalStateContainer.append($('<div>').addClass('gap').html('&nbsp'));
					let originalContainer = $('<td>').addClass('original');
					treeContainer
						.append(originalStateContainer)
						.append(originalContainer);
					widget._applyNesting(originalContainer);
					widget._prepareOriginalState(originalStateContainer, diffResult);
					widget._prepareOriginal(originalContainer, diffResult);
				}
				if (options.ShowOriginal && options.ShowRevision)
					treeContainer.append($('<td>').addClass('divider').html('&nbsp;'));

				if (options.ShowRevision)
				{
					let revisionStateContainer = $('<td>').addClass('revisionState');	
					revisionStateContainer.append($('<div>').addClass('bar').html('&nbsp'));
					revisionStateContainer.append($('<div>').addClass('gap').html('&nbsp'));
					let revisionContainer = $('<td>').addClass('revision');
					treeContainer
						.append(revisionStateContainer)
						.append(revisionContainer);
					widget._applyNesting(revisionContainer);
					widget._prepareRevisionState(revisionStateContainer, diffResult);
					widget._prepareRevision(revisionContainer, diffResult);
				}


			},
			//#endregion

			/**
			  Modifies the table cell that handles the LeftColumn column.
			*/
			_prepareLeftColumn: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				
			},

			/**
			  Modifies the table cell that handles the OriginalState column.
			*/
			_prepareOriginalState: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
			},

			/**
			  Modifies the table cell that handles the Original column.
			*/
			_prepareOriginal: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
			},

			/**
			  Modifies the table cell that handles the RevisionState column.
			*/
			_prepareRevisionState: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
			},
			/**
			  Fills the Original or Revision cell with content that indicates its empty.
			*/
			_prepareEmptyDataCell: function(cell: JQuery): void
			{
				let content = $('<div>').addClass('content').html('&nbsp;');
				(<Widget>this)._applyNesting(content);
				cell.append(content);
			},

			/**
			Called by prepareOriginal and prepareRevision if they communicate
			the state of hasChildrenWithPropertyChanges.
			*/
			_setEntityChanged: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				cell.toggleClass('entityChanged', diffResult.hasLocalChanges());
			},

			/**
			  Modifies the table cell that handles the Revision column.
			*/
			_prepareRevision: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
			},

			//#region _displayNull
			_displayNull: function(): void
			{
				let widget = <Widget>this;
				//!!PENDING - Not sure if this will ever happen
			},
			//#endregion
			/**
			Container should call this after it sets the value, to append all children
			*/
			appendChildren: function(diffResults: VersionDifferences.EntityDifferenceResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				if (diffResults.ChildrenDifferenceResults)
					for (let i = 0; i < diffResults.ChildrenDifferenceResults.length; i++)
					{
						let child = diffResults.ChildrenDifferenceResults[i];
						let tr = $('<tr>');
						widget.options.TableHostElement.append(tr);
						widget.createChildAndSetValue(UI.WidgetFactory.createMatcher(null, child.constructor),
							tr,
							<Widget.BaseDiffResult.Options>{
								PageState: options.PageState,
								NestingDepth: options.NestingDepth + 1,
								ShowLeftColumn:options.ShowLeftColumn,
								ShowOriginal: options.ShowOriginal,
								ShowRevision: options.ShowRevision,
								//OriginalAppVersion: options.OriginalAppVersion,
								//RevisionAppVersion: options.RevisionAppVersion
							},
							child);
					}
			},
			/**
			Assign defaults for options being passed into the child widget.
			This allows passing down options from parent to child.
			*/
			_prepareChildOptions: function(parentOptions: Options, childOptions: Options)
			{
				let widget = <Widget>this;
				widget._super(parentOptions, childOptions);
				
				if ((childOptions.NestingDepth === 0) || _.isNil(childOptions.NestingDepth))
					childOptions.NestingDepth = parentOptions.NestingDepth;
				//if (!_.isNil(parentOptions.ShowLeftColumn))
				//	childOptions.ShowLeftColumn = parentOptions.ShowLeftColumn;
				//if (!_.isNil(parentOptions.ShowOriginal))
				//	childOptions.ShowOriginal = parentOptions.ShowOriginal;
				//if (!_.isNil(parentOptions.ShowRevision))
				//	childOptions.ShowRevision = parentOptions.ShowRevision;
			},

			_entityContainerClass: function(): string
			{
				return '';
			},

			_presentationContainerClass: function(): string
			{
				return '';	
			},

			_leftColumnClass: function(): string
			{
				return '';	
			},

			/**
				Adds padding to the left side of the element reflecting the nesting depth
			*/
			_applyNesting: function(container: JQuery)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				if (options.NestingDepth && options.NestingWidth)
				{
					let width = options.NestingWidth * options.NestingDepth;
					container.css('paddingLeft', width);
				}
			}

		}
	);
}

interface JQueryElizaNamespace
{
	baseDiffItem: JQueryUI.Widget;
}

interface JQuery
{
	baseDiffItem(...args: any[]):		any;
}


