namespace Widget.VersionComparisonPropertySheet
{

/**
	Shows the difference results between two versions of an EntityDifferenceResult
	in the form of a Property Sheet.
*/


	export interface Options
	{
		PageState: PageState,
		OriginalAppVersion: Versioning.AppVersion,
		RevisionAppVersion: Versioning.AppVersion,
		EntityDiffResult: VersionDifferences.EntityDifferenceResult;
		/**
		The root's difference type, used to vary content.
		*/
		DifferenceType: VersionDifferences.DifferenceType; 
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
		options: Options;
		_factory: UI.WidgetFactory;
		_modelDiffResults: Array<VersionDifferences.ModuleDifferenceResult>;
		_definitionDiffResults: VersionDifferences.EntityDifferenceResult;
		_showEntity: (propertySheetContainer: JQuery)=> void;
	}

	$.widget
	(	'eliza.versionComparisonPropertySheet',
		<Widget>
		{
			_factory: null,
			_modelDiffResults: null,

			//#region _create
			_create: function(): void
			{
				let widget = <Widget>this;
				let options = widget.options;
				let element = widget.element;

				widget._super();
				let origAV = options.OriginalAppVersion;
				let revAV = options.RevisionAppVersion;

				if (!origAV || !revAV || !options.EntityDiffResult)
					throw new Declarations.ConfigurationError('Must set OriginalAppVersion, RevisionAppVersion and EntityDiffResult options.');

				widget._factory = new UI.WidgetFactory(UI.WidgetFactory.Default);
				widget._factory.registerResolver(Widget.DiffEntity.EntityDiffResultFactoryResolver.Default);

				let outerContainer = $('<div>').addClass('versionComparisonPropertySheet');
				element.append(outerContainer);
				let header = $('<div>').addClass('worksheetHeader');
				outerContainer.append(header);
				
				let col1Title = (origAV.VersionNumber > 0) ? 
					`Version ${origAV.VersionNumber} on ${origAV.Created.format('shortDateTime')}` :
					`Version n/a on ${origAV.Created.format('shortDateTime')}`; 
				let col2Title = (revAV.VersionNumber > 0) ?
					`Version ${revAV.VersionNumber} on ${revAV.Created.format('shortDateTime')}` :
					'<i>Work in progress</i>'; 
				let headerTbl = $('<table>').addClass('columnTitles ui-state-default');
				let headerRow = $('<tr>');
					
				headerRow.append(
					$('<td>').addClass('propertyNameTitle').append(
						$('<span>').text('Property')
					));
				headerRow.append(
					$('<td>').addClass('columnTitle').append(
						$('<span>').html(col1Title)
					));
				headerRow.append(
					$('<td>').addClass('columnTitle').append(
						$('<span>').html(col2Title)
					));
				headerTbl.append(headerRow);
				header.append(headerTbl);
						
				let propertySheetContainer = $('<div>').addClass('versionDifferences').addClass('propertySheetContainer');
				outerContainer.append(propertySheetContainer);
				widget._showEntity(propertySheetContainer);
			},
			//#endregion

			_showEntity: function(propertySheetContainer: JQuery)
			{
				let widget = <Widget>this;
				let options = widget.options;
				let element = widget.element;

				propertySheetContainer.empty();
				let content = $('<table>').addClass('propertySheet');
				content.diffPropertySheetRow(
				{
					PageState: options.PageState,
					WidgetFactory: widget._factory,
					TableHostElement: content,
					DifferenceType: options.DifferenceType,
					OriginalAppVersion: options.OriginalAppVersion,
					RevisionAppVersion: options.RevisionAppVersion
				});
				propertySheetContainer.append(content);
				content.diffPropertySheetRow('setValue', options.EntityDiffResult);
				
			}
		}
	);

}

interface JQueryElizaNamespace
{
	versionComparisonPropertySheet: JQueryUI.Widget;
}

interface JQuery
{
	versionComparisonPropertySheet(...args: any[]):		any;
}


