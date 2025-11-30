namespace Widget.VersionComparison
{

/**
	Shows the difference results between two versions of an outreach, by component.
	Always supply the three options: Original, Revision, and DiffResults.
	DiffResults is expected to contain one or more EntityDifferenceResults identified
	as "ModuleTreeNodeContainer". They are the root to a module/language/content type node.
*/


	export interface Options
	{
		PageState: PageState;
		Original: Versioning.AppVersion,
		Revision: Versioning.AppVersion,
		DiffResults: VersionDifferences.BaseDifferenceResult;
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
		options: Options;
		_factory: UI.WidgetFactory;
		_modelDiffResults: Array<VersionDifferences.ModuleDifferenceResult>;
		_definitionDiffResults: VersionDifferences.EntityDifferenceResult;
		_showModule: (index: number) => void;
		_showDefinitions: ()=> void;
	}

	$.widget
	(	'eliza.versionComparison',
		<Widget>
		{
			_factory: null,
			_modelDiffResults: null,
			_definitionDiffResults: null,
			//#region options
			options:
			<Options>
			{
			},
			//#endregion
			//#region _create
			_create: function(): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				let element = widget.element;

				widget._super();

				if (!options.Original || !options.Revision || !options.DiffResults)
					throw new Declarations.ConfigurationError('Must set Original, Revision and DiffResults options.');

				widget._factory = new UI.WidgetFactory(UI.WidgetFactory.Default);
				widget._factory.registerResolver(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default);
/* caller should use this to set options.DiffResults
						let converted = VersionDifferences.DiffResultsFactory.Default.convert(differenceResults);
*/
				widget._modelDiffResults = VersionDifferences.getModuleDifferenceResults(options.DiffResults);
				widget._definitionDiffResults = VersionDifferences.getDefinitionDifferenceResults(options.DiffResults);

				let outerContainer = $('<div>').addClass('componentAssembly').addClass('versionComparison');
				element.append(outerContainer);
				let header = $('<div>').addClass('worksheetHeader');
				outerContainer.append(header);
				let dropdown = $('<select>').attr('name', 'outreachComponents');
				for (let i = 0; i < widget._modelDiffResults.length; i++)
				{
					let stateClass = '';
					switch (widget._modelDiffResults[i].treeNodeType)
					{
						case 'TreeNode.Addition':
							stateClass = 'added';
							break;
						case 'TreeNode.Deletion':
							stateClass = 'deleted';
							break;
						case 'TreeNode.Changed':
							stateClass = 'changed';
							break;
					}
					dropdown.append($('<option/>')
						.attr('value', i)
						.text(widget._modelDiffResults[i].friendlyName)
						.addClass(stateClass));
				}
				let definitionsIndex = widget._modelDiffResults.length;
				dropdown.append($('<option/>')
					.attr('value', 'DEFINITIONS')
					.text('Definitions')
					.toggleClass('changed', widget._definitionDiffResults.HasChildrenWithPropertyChanges));



				let dropdownElement = (<HTMLSelectElement>dropdown[0]);

				header.append($('<span>').addClass('label').html('Outreach component:'));
				header.append(dropdown);

				let col1Title = (options.Original.VersionNumber > 0) ? 
					`Version ${options.Original.VersionNumber} on ${options.Original.Created.format('shortDateTime')}` :
					`Version n/a on ${options.Original.Created.format('shortDateTime')}`;
				let col2Title = (options.Revision.VersionNumber > 0) ?
					`Version ${options.Revision.VersionNumber} on ${options.Revision.Created.format('shortDateTime')}` :
					'<i>Work in progress</i>';
					
				header.append($('<div>').addClass('columnTitles').addClass('header ui-state-default').append(
					$('<div>').addClass('columnTitle').append(
						$('<span>').html(col1Title)
					)
				).append(
					$('<div>').addClass('columnTitle').append(
						$('<span>').html(col2Title)
					)
				));

						
				let treeContainer = $('<div>').addClass('versionDifferences').addClass('treeContainer');
				outerContainer.append(treeContainer);
				dropdown.on(
					'change',
					function(ev)
					{
						if (dropdownElement.selectedIndex === definitionsIndex)
						{
							widget._showDefinitions();
						}
						else
							widget._showModule(dropdownElement.selectedIndex);
					});
				dropdownElement.selectedIndex = 0;	
				Delay(()=> dropdown.trigger('change'), 10);// trigger the initial selectIndex event but only after the messagebox has been constructed

			},
			//#endregion

			_showModule: function(index: number)
			{
				let widget = <Widget>this;
				let options = widget.options;
				let element = widget.element;

				let rootEntity = widget._modelDiffResults[index];
				let treeContainer = $('.versionDifferences.treeContainer');
				treeContainer.empty();
				let content = $('<table>').addClass('tree').addClass('scriptDocument');
				if (rootEntity.moduleType === 'FlowModule')
					content.addClass('flowchart');
				else
					content.addClass('script');
				treeContainer.append(content);
				let createdWidget = widget._factory.create(content, 
					{
						PageState: options.PageState,
						WidgetFactory: widget._factory,
						TableHostElement: content,
						OriginalAppVersion: options.Original,
						RevisionAppVersion: options.Revision
					},
					[Declarations.ThemeName.ScriptDocument, Declarations.ThemeName.Default],
					UI.WidgetFactory.createMatcher(null, VersionDifferences.ModuleDifferenceResult));

				(<Widget.BaseWithFactory.Widget>createdWidget).setValue(rootEntity);
			},

			_showDefinitions: function()
			{
				let widget = <Widget>this;
				let options = widget.options;
				let element = widget.element;

				let treeContainer = $('.versionDifferences.treeContainer');
				treeContainer.empty();
				let content = $('<table>').addClass('tree').addClass('definitions');
				treeContainer.append(content);
				let createdWidget = widget._factory.create(content, 
					{
						PageState: options.PageState,

						WidgetFactory: widget._factory,
						TableHostElement: content,
						OriginalAppVersion: options.Original,
						RevisionAppVersion: options.Revision
					},
					[Declarations.ThemeName.Definitions, Declarations.ThemeName.Default],
					Widget.DiffEntity.EntityDiffResultFactoryResolver.createMatcher(null, 'ListOfDefinitionsTreeNodeContainer'));

				(<Widget.BaseWithFactory.Widget>createdWidget).setValue(widget._definitionDiffResults);
			}
		}
	);

}

interface JQueryElizaNamespace
{
	versionComparison: JQueryUI.Widget;
}

interface JQuery
{
	versionComparison(...args: any[]):		any;
}


