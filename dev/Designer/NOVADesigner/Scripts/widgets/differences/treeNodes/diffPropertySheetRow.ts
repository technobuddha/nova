namespace Widget.DiffPropertySheetRow
{
/**
	Abstract base class for developing Version Difference widgets associated
	with TreeNodes.

	This class is associated with the PropertySheet theme. 

	Its presentation shows the original and revision versions of an entity side-by-side.
	Effectively, it creates a table row with the following columns.
		Property Name - Uses the "Tools" field.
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

	export interface Options extends Widget.BaseDiffItem.Options
	{
		EntityPresentationFactory: Factories.EntityPresentationFactory;
		/**
		Current EntityPresentation. 
		*/
		//EntityPresentation: Factories.EntityPresentation;
		//PropertyPresentation: Factories.PropertyPresentation;

		/**
		The EntityDifferenceResult of containing the properties to list.
		If null, the PropertyPresentation property must be assigned to a property
		that contains an Entity. In that case, the first call to setValue/displayValue
		will be considered the root of the property tree, and the EntityDiffResult
		it contains will generate the top level property list.
		*/
		ContainingEntityDiffResult: VersionDifferences.EntityDifferenceResult;

		/**
		Theme names for the EntityPresentationFactory.
		Defaults to "PropertySheet" and "Default".
		*/
		PresentationThemeNames: Array<string>;

		/**
		The root's difference type, used to vary content.
		*/
		DifferenceType: VersionDifferences.DifferenceType; 
	}

	export interface Widget extends Widget.BaseDiffItem.Widget
	{
		options: Options;
		_displayRoot: (diffResult: ModelDiffResult)=>void,
		_displayHeader: (propertyDiffResult: VersionDifferences.PropertyDifferenceResult)=> void;
		_displayPropertyWithEntity: (propertyDiffResult: VersionDifferences.PropertyDifferenceResult)=>void;
		_displayProperty: (parent: JQuery, propertyDiffResult: VersionDifferences.PropertyDifferenceResult, 
			diffSide: Declarations.VersionDifferences.DiffSide)=>void;
		_appendChildProperties: (diffResults: VersionDifferences.EntityDifferenceResult)=> void;
	}

	$.widget
	(	'eliza.diffPropertySheetRow',
		$.eliza.baseDiffItem,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				EntityPresentationFactory: Factories.EntityPresentationFactory.Default,
				ContainingEntityDiffResult: null,
				PresentationThemeNames: [Declarations.ThemeName.PropertySheet, Declarations.ThemeName.Default]
			},
			//#endregion

			_create: function()
			{
				let widget = <Widget>this;
				let options = widget.options;
				widget._super();

				//if (!options.EntityPresentation)
				//	throw new Declarations.ConfigurationError('Requires EntityPresentation option');
			},

			//#region setValue
			/**
			There are several ways to present the data based on the diffResult type.
			* options.ContainingEntityDiffResult is null - resolve the EntityDiffResult and use it as described below
			* entityDifferenceResult - Show a header row with the property name and then use appendChildren to show the properties
			* propertyDifferenceResult - Show the property normally
			*/
			setValue: function(diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;

				// without ContainingEntityDiffResult, we start with a root entity from PropertyDiffResult...
				if (!options.ContainingEntityDiffResult)
				{
					widget._displayRoot(diffResult);
					return;
				}

				let propertyDiffResult: VersionDifferences.PropertyDifferenceResult = null;
				if (diffResult instanceof VersionDifferences.PropertyDifferenceResult)
					propertyDiffResult = diffResult;
				else
					throw new Declarations.ArgumentError('Must supply a PropertyDifferenceResult');

				if (propertyDiffResult.first() instanceof VersionDifferences.EntityDifferenceResult)
				{
					widget._displayPropertyWithEntity(propertyDiffResult);
				}
				else if (propertyDiffResult.first() instanceof VersionDifferences.ListOfDifferenceResults)
				{
//!!!PENDING					widget._displayList(propertyDiffResult);
				}
				else
				{
					widget._super(diffResult);
				}
			},
			//#endregion

			/**
			 When options.ContainingEntityDiffResult is null, it means create the root of the 
			 Property Sheet. It expects diffResult to be an EntityDiffResult. It creates a list of child properties
			 without any header.
			*/
			_displayRoot: function(diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;

				if (diffResult instanceof VersionDifferences.EntityDifferenceResult)
				{
					options.ContainingEntityDiffResult = diffResult;
					options.NestingDepth = -1;	// it will be incremented to 0 to start the root level
					widget._appendChildProperties(options.ContainingEntityDiffResult);
				}
				else 
					throw new Declarations.ConfigurationError('Must supply EntityDifferenceResult');
			},

			/**
			Populates the current TR element as a header above a list of child properties.
			It contains the property name in the LeftColumn and still has the Divider
			but the Original and Revision columns are empty.
			*/
			_displayHeader: function(propertyDiffResult: VersionDifferences.PropertyDifferenceResult)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				let treeContainer = element;
				treeContainer.empty().addClass('header');

				if (options.ShowLeftColumn)
				{
					let nameContainer = $('<td>').addClass(widget._leftColumnClass);
					treeContainer.append(nameContainer);
					widget._prepareLeftColumn(nameContainer, propertyDiffResult);
				}

				if (options.ShowOriginal)
				{
					treeContainer.append($('<td>').attr('colspan', 2).addClass('emptyCell').html('&nbsp;'));
				}
				if (options.ShowOriginal && options.ShowRevision)
					treeContainer.append($('<td>').addClass('divider').html('&nbsp;'));

				if (options.ShowRevision)
				{
					treeContainer.append($('<td>').attr('colspan', 2).addClass('emptyCell').html('&nbsp;'));
				}
			},

			/** 
				When the propertyDiffResult contains an EntityDiffResult, it generates a header row in the 
			    current TR element. Then uses appendChildren to generate child properties in their own TR elements.
			*/
			_displayPropertyWithEntity: function(propertyDiffResult: VersionDifferences.PropertyDifferenceResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				widget._displayHeader(propertyDiffResult);
				widget._appendChildProperties(<VersionDifferences.EntityDifferenceResult>propertyDiffResult.first());
			},

			/**
			  Shows the Property Name.
			*/
			_prepareLeftColumn: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				if (diffResult instanceof VersionDifferences.PropertyDifferenceResult)
				{
					let widget = <Widget>this;
					let options = widget.options;
					widget._applyNesting(cell);
					let presentation = options.EntityPresentationFactory.getPropertyPresentation(options.PresentationThemeNames,
						options.ContainingEntityDiffResult.EntityName, diffResult.Property);
					let displayName = presentation ? presentation.getDisplayName() : 'UNKNOWN';
					cell.append($('<div>').addClass('propertyName').text(displayName));

				}
			},

			/**
			  Modifies the table cell that handles the OriginalState column.
			*/
			_prepareOriginalState: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				let element = widget.element;
				switch (options.DifferenceType)
				{
					//case VersionDifferences.DifferenceType.Changed:
					//	element.addClass('entityChanged');
					//	break;
					case VersionDifferences.DifferenceType.Added:
						element.addClass('treeAddition');
						break;
					case VersionDifferences.DifferenceType.Removed:
						element.addClass('treeDeletion');
						break;
					default:
						if (diffResult.hasLocalChanges())
							element.addClass('entityChanged');
						break;
				}
			},
			/**
			  Modifies the table cell that handles the Original column.
			*/
			_prepareOriginal: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				switch (options.DifferenceType)
				{
					case VersionDifferences.DifferenceType.Changed:
					case VersionDifferences.DifferenceType.Unchanged:
					case VersionDifferences.DifferenceType.Removed:
						if (diffResult instanceof VersionDifferences.PropertyDifferenceResult)
							widget._displayProperty(cell, diffResult, 
								Declarations.VersionDifferences.DiffSide.Original);
						break;
					default:
						widget._prepareEmptyDataCell(cell);
						break;
				}
			},

			/**
			  Modifies the table cell that handles the OriginalState column.
			*/
			_prepareRevisionState: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				let element = widget.element;
				switch (options.DifferenceType)
				{
					//case VersionDifferences.DifferenceType.Changed:
					//	element.addClass('entityChanged');
					//	break;
					case VersionDifferences.DifferenceType.Added:
						element.addClass('treeAddition');
						break;
					case VersionDifferences.DifferenceType.Removed:
						element.addClass('treeDeletion');
						break;
					default:
						if (diffResult.hasLocalChanges())
							element.addClass('entityChanged');
						break;

				}
			},
			/**
			  Modifies the table cell that handles the Revision column.
			*/
			_prepareRevision: function(cell: JQuery, diffResult: ModelDiffResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				switch (options.DifferenceType)
				{
					case VersionDifferences.DifferenceType.Changed:
					case VersionDifferences.DifferenceType.Unchanged:
					case VersionDifferences.DifferenceType.Added:
						if (diffResult instanceof VersionDifferences.PropertyDifferenceResult)
							(<Widget>this)._displayProperty(cell, diffResult, 
								Declarations.VersionDifferences.DiffSide.Revision);
						break;
					default:
						widget._prepareEmptyDataCell(cell);
						break;
				}
			},


			/** 
				Generates the widgets associated with the propertyDiffResult
				for the given side.
			*/
			_displayProperty: function(parent: JQuery, propertyDiffResult: VersionDifferences.PropertyDifferenceResult, 
				diffSide: Declarations.VersionDifferences.DiffSide): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				widget.createChildAndSetValue(
					UI.WidgetFactory.createMatcher(null, propertyDiffResult.constructor),
					parent,
					<Widget.BaseDiffResult.Options>{
						PageState: options.PageState,
						DiffSide: diffSide,
						NestingDepth: options.NestingDepth,
						ShowLeftColumn:options.ShowLeftColumn,
						ShowOriginal: options.ShowOriginal,
						ShowRevision: options.ShowRevision,
						EntityPresentationFactory: options.EntityPresentationFactory,
						ContainingEntityDiffResult: options.ContainingEntityDiffResult,
						DifferenceType: options.DifferenceType
					},
					propertyDiffResult);
			},

			_presentationContainerClass: function(): string
			{
				return 'propertySheetRow';	
			},

			_leftColumnClass: function(): string
			{
				return 'propertyNameColumn';	
			},

			/**
			Container should call this after it sets the value, to append all child properties
			*/
			_appendChildProperties: function(diffResult: VersionDifferences.EntityDifferenceResult): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				let presentations = options.EntityPresentationFactory.getPropertyPresentations(options.PresentationThemeNames,
					options.ContainingEntityDiffResult.EntityName, options.PageState.application.$type);	//ALERT: Does not use PageState.ApplicationType because that is all lower case.
				if (presentations)
					for (let i = 0; i < presentations.length; i++)
					{
						let child: VersionDifferences.PropertyDifferenceResult = diffResult.getProperty(presentations[i].InternalName);
						if (!child)
						{
							child = new VersionDifferences.PropertyDifferenceResult();
							child.Property = presentations[i].InternalName;
							let fake = new VersionDifferences.EnumeratedStringDifferenceResult();
							fake.Original = "n/a";
							fake.Revision = "n/a";
							fake.DifferenceType = VersionDifferences.DifferenceType.Unchanged;
							child.Differences.push(child);
						}
//						let child = <VersionDifferences.PropertyDifferenceResult>diffResult.PropertyDifferenceResults[i];
						let tr = $('<tr>');
						widget.options.TableHostElement.append(tr);
						tr.diffPropertySheetRow({
							WidgetFactory: options.WidgetFactory,
							TableHostElement: options.TableHostElement,
							OriginalAppVersion: options.OriginalAppVersion,
							RevisionAppVersion: options.RevisionAppVersion,
							ContainingEntityDiffResult: diffResult,
							DifferenceType: options.DifferenceType
						});
						tr.diffPropertySheetRow('setValue', child);

					}
			},

		}
	);
}

interface JQueryElizaNamespace
{
	diffPropertySheetRow: JQueryUI.Widget;
}

interface JQuery
{
	diffPropertySheetRow(...args: any[]):		any;
}


