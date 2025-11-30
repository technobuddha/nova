namespace Widget.VersionsDisplay
{
	import AppVersion = Versioning.AppVersion;


	export interface Options	extends Widget.Display.Options
	{
	}

	export interface Widget		extends Widget.Display.Widget
	{
		options:														Options;

		pageState:														PageStateProxy;
		timer:															number;
		lastWidth:														number;
		lastHeight:														number;
		idPrefix:														string;
		refreshing:														boolean;
		theme:															string;
		appVersions:													Array<AppVersion>;

		_size():														void;
		_fillInGrid():													void;
		_createButtonBar(parent: JQuery):								void;
		_getGrid():														JQuery;
		_displayMenu(key: string):										void;
		_getSelectedVersions():											Array<AppVersion>;
		_openVersionAsApp(appVersionId: number, closeFirst: boolean, uri: string):	void;
		_compareVersions(older: AppVersion, newer: AppVersion):			void;
		_compareClientDocs(older: AppVersion, newer: AppVersion):		void;
		_tryCompare(compareName: any):									void;

		refresh():														void;





	}

	$.widget
	(	'eliza.versionsDisplay',
		$.eliza.display,
		{
			//#region options
			options:
			<Options>
			{
				title:		'Versions',
				icon:		'eliza-icon-versions',
			},
			//#endregion
			//#region _create
			_create:										function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				widget.appVersions = null;	// data placeholder

				widget._super();
				widget.pageState	= null;

				element
				.addClass('versionsDisplay');
				widget._createButtonBar(element);
				//#region content - Content comes from the refresh function
				element.append( $('<div class="contents ui-widget-content">') )
				//#endregion
				//#region on sized
				.on
				(	'sized',
					function()
					{
						if(widget.timer)
							clearTimeout(widget.timer);

						widget.timer = Delay( widget._size(), 250);
					}
				);
				//#endregion
			},
			//#endregion
			//#region _size
			_size:										function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(element.hasClass('minimized'))
				{
					widget.lastWidth	= 0;
					widget.lastHeight	= 0;
				}
				else
				{
					if(widget.pageState)
					{
						let target	= element.find('.contents');
						let tWidth	= target.width();
						let tHeight	= target.height();
						let grid	= target.find('.grid');

						if(grid.length)
						{
							if(widget.lastWidth !== tWidth || widget.lastHeight !== tHeight)
							{
// REMINDER: there is a hidden column on the left that must be taken into account (due to multiselect)
								//#region resize the grid
								let gWidth	= tWidth  -   4;
								let gHeight	= tHeight -  30;
								let tsWidth = 100;
								let userWidth = 150;
								let rsWidth = 120;
								let fixed = 20 + 18;	// menu column + scrollbar width
								let descWidth = gWidth - tsWidth - userWidth - rsWidth - fixed;
								if (descWidth < 50)
								{
									descWidth = 0;
									rsWidth = gWidth - tsWidth - userWidth - fixed;
									if (rsWidth < 40)
										rsWidth = 0;
								}

								grid.jqGrid('setGridHeight', gHeight);
								grid.jqGrid('setGridWidth', gWidth);
								grid.trigger('reloadGrid');
								let th = grid.closest('.ui-jqgrid-view');
								let td = grid.find('tr[role=row]');
								th.find('.ui-jqgrid-labels>th:eq(4)').css('width', userWidth);
								td.each( function() { $(this).find('td[role=gridcell]:eq(4)').css( { 'width': userWidth, 'overflow': 'hidden' } ); } );
								th.find('.ui-jqgrid-labels>th:eq(5)').css('width', rsWidth);
								td.each( function() { $(this).find('td[role=gridcell]:eq(5)').css( { 'width': rsWidth, 'overflow': 'hidden' } ); } );
								th.find('.ui-jqgrid-labels>th:eq(6)').css('width', descWidth);
								td.each( function() { $(this).find('td[role=gridcell]:eq(6)').css( { 'width': descWidth, 'overflow': 'hidden' } ); } );

								target.find('.ui-jqgrid-htable, .ui-jqgrid-btable').css('width', gWidth-18);
								target.find('.ui-jqgrid-bdiv').css({ 'width': gWidth, 'overflow-x': 'hidden' })
								.on('scroll', function()
								{
									Access.keepAlive(false);
								});
								widget.lastWidth	= tWidth;
								widget.lastHeight	= tHeight;
								//#endregion
							}
						}
					}
				}
			},
			//#endregion
			//#region _fillInGrid
			_fillInGrid:				function()
			{
				let widget = <Widget>this;
				let grid = widget._getGrid();// gridContainer;
				//#region grid configuration
				grid.jqGrid
				(
					{
						datatype:		'local',
						idPrefix:		 widget.idPrefix,
						colNames:		[ '&nbsp;', '#', 'Created', 'User', 'Release state', 'Description', 'hidden'  ],
						colModel:
						[

							//#region menu
							{
								name:		'menu',
								index:		'menu',
								width:		20,
								sortable:	false,
								fixed:		true,
								formatter: function(cellvalue, foptions, rowObject)				// eslint-disable-line no-unused-vars
								{
									return '<span class="ui-icon eliza-icon-menu">';
								}
							},
							//#endregion
							//#region version number
							{
								name:		'versionnumber',
								index:		'versionnumber',
								width:		30,
								fixed:		true,
								align:		'right',
								formatter:	function(cellvalue, foptions, rowObject)				// eslint-disable-line no-unused-vars
								{
									if ((rowObject.versionnumber === 0) ||
										(rowObject.id === 0))
										cellvalue = '';
									return '<span>' + cellvalue + '</span>';
								}
							},
							//#endregion
							//#region time stamp
							{
								name:		'timestamp',
								index:		'timestamp',
								width:		100,
								sorttype:	function(cellValue, rowObject)
								{
									return rowObject.sorttimestamp;
								},
								formatter:	function(cellvalue, foptions, rowObject)				// eslint-disable-line no-unused-vars
								{
									return '<span>' + Escape.HTML(cellvalue) + '</span>';
								}
							},
							//#endregion
							//#region User
							{
								name:		'user',
								index:		'user',
								width:		120,
								sorttype:	'text',
								formatter:	function(cellvalue, foptions, rowObject)				// eslint-disable-line no-unused-vars
								{
									return '<span>' + Escape.HTML(cellvalue) + '</span>';
								}
							},
							//#endregion
							//#region releaseState
							{
								name:		'releaseState',
								index:		'releaseState',
								width:		100,
								sorttype:	'text',
								formatter:	function(cellvalue, foptions, rowObject)				// eslint-disable-line no-unused-vars
								{
									return '<span>' + Escape.HTML(cellvalue) + '</span>';
								}
							},
							//#endregion
							//#region Description
							{
								name:		'description',
								index:		'description',
								width:		200,
								formatter:	function(cellvalue, foptions, rowObject)				// eslint-disable-line no-unused-vars
								{
									return '<span>' + Escape.HTML(cellvalue) + '</span>';
								}
							},
							//#endregion
							//#region sorttimestamp
							{
								name:		'sorttimestamp',
								index:		'sorttimestamp',
								sortable:	false,
								hidden:		true,
							},
							//#endregion
						],
						multiselect:	true,
						width:			null,
						shrinkToFit:	false,
						sortname:		'timestamp',
						sortorder:		'desc',
						rowNum:			1000,
					//#region onCellSelect
						onCellSelect:	function(key, column, cellContents, event)
						{
							Access.keepAlive();	// because stopPropagation prevents window.click from doing this

							event.stopPropagation();
							if (column === 1)
								widget._displayMenu(key);
						},
						//#endregion
						//#region beforeSelectRow
						beforeSelectRow: function(rowid, e)
						{
// click on the menu does not select the row
							if ((e.target != null) && $(e.target).is('.eliza-icon-menu'))	// eslint-disable-line no-eq-null, eqeqeq
								return false;
							let selRowIds = grid.jqGrid('getGridParam', 'selarrrow');
							return ($.inArray(rowid, selRowIds) >= 0) || (selRowIds.length < 2);
						},
						//#endregion
					}
				);
				//#endregion
				grid.jqGrid('hideCol', 'cb');	// because we have multiselection, it adds a column that we don't want

				//#region populate the grid
				$.each
				(	widget.appVersions,
					function(index, appVersion)
					{
						let created = appVersion.Created;
						let rs = (appVersion.ID > 0) ? ReleaseStates.get(appVersion.ReleaseStateID).Name : '';
						grid.jqGrid
						(	'addRowData',
							index,
							{
								'id':	appVersion.ID,
								'versionnumber': appVersion.VersionNumber,
								'timestamp': created.format('shortDateTime'),
								'sorttimestamp': created.valueOf(),
								'user': appVersion.UserDisplayName,
								'releaseState': rs,
								'description': appVersion.Description
							}
						);
					}
				);
				//#endregion

				widget.lastWidth	= 0;
				widget.lastWidth	= 0;
				widget._size();

				Delay
				(	function()
					{
						if (!widget.refreshing)
						{
							widget.refreshing = true;
							try
							{
								grid.jqGrid('sortGrid', 'name', false).trigger('reloadGrid');
							}
							finally
							{
								widget.refreshing = false;
							}
						}
					},
					10
				);
			},
			//#endregion
			//#region _createButtonBar
			_createButtonBar:						function(parent)
			{
				let widget = <Widget>this;
				parent.append(
					$('<div class="ui-widget-content button-bar">')
						//#region Compare
						.append
						(	$('<button name="compare">')
							.button
							(	{
									icons:		{ primary: 'eliza-icon-compare' },
									label:		'Compare',
								}
							)
							.on
							(	'click',
								function(event)
								{
									event.stopPropagation();

									$('<ul>').popupMenu( { at: 'left top', of: 'left top', anchor: $(this) } )
									.popupMenu
									(	'addMenu',
										{
											icon:		'eliza-icon-compare',
											text:		'Visual Comparison',
											enabled:	true,
											onClick:	function()
											{
												widget._tryCompare('versions');
											}
										}
									)
									.popupMenu
									(	'addMenu',
										{
											icon:		'eliza-icon-compare',
											text:		'Compare using Client Docs',
											enabled:	true,
											onClick:	function()
											{
												let selected = widget._getSelectedVersions();
												if (selected.length !== 2)
													Dialogs.message('Selection error', 'Select the two versions to compare first.');
												else
												{
													let older = selected[0];
													let temp = selected[1];
													let newer = temp;
													if (temp.Created < older.Created)
													{
														newer = older;
														older = temp;
													}
													widget._compareClientDocs(older, newer);
												}
											}
										}
									)
									.focus();
								}
							)
						)
						//#endregion
					);
			},
			//#endregion
			//#region _getGrid
			_getGrid:	function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.find('.contents .grid');
			},
			//#endregion
			//#region _displayMenu
			_displayMenu:	function(key)
			{
				let widget = <Widget>this;

				let prefix = widget.idPrefix;
				if(key.substr(0, prefix.length) === prefix)
					key = key.substr(prefix.length);

				let appVersion = widget.appVersions[parseInt(key)];
				if (!appVersion)
					return;

				let menu = $('<ul>')
				.popupMenu( { my: 'left top', at: 'left top', anchor: $(event.target), theme: widget.theme } );

				//#region View replacing current app
				menu.popupMenu
				(	'addMenu',
					{	icon:		'eliza-icon-view',
						text:		'View',
						separator:	false,
						enabled:	true,
						//#region onClick
						onClick:	function()
						{
							if (appVersion.ID !== 0)
							// NOTE: This action will reboot the ApplicationPage
							// and fully replace the PageState object.
							// Nothing should happen to locals after this point.
                                widget._openVersionAsApp(appVersion.ID, true, appVersion.uri);
							else
								Applications.Editor.open(widget.pageState.applicationId, 0);
						}
						//#endregion
					}
				);
				//#endregion
				//#region View replacing current app
				menu.popupMenu
				(	'addMenu',
					{	icon:		'eliza-icon-view',
						text:		'View side-by-side',
						separator:	false,
						enabled:	true,
						//#region onClick
						onClick:	function()
						{
							if (appVersion.ID !== 0)
                                widget._openVersionAsApp(appVersion.ID, false, appVersion.uri);
							else
								Applications.Editor.open(widget.pageState.applicationId, 0);
						}
						//#endregion
					}
				);
				//#endregion
            	//#region Details
				menu.popupMenu
				(	'addMenu',
					{	icon:		'eliza-icon-properties',
						text:		'Details',
						separator:	false,
						enabled:	true,
						//#region onClick
						onClick:	function()
						{
							let fmtDate = appVersion.Created.format('shortDateTime');
							let msg = '<p>Version number: ' + appVersion.VersionNumber + '</p>' +
								'<p>Created by: ' + appVersion.UserDisplayName + '</p>' +
								'<p>When: ' + fmtDate + '</p>' +
								'<p>Release State: ' + ReleaseStates.get(appVersion.ReleaseStateID).Name + '</p>';
							if (appVersion.Description)
								msg += '<hr /><p>' + appVersion.Description + '</p>';
							Dialogs.messageBox({
								width:			300,
								title:			'Version Details',
								message:		msg,
								buttons:		{ ok: true, cancel: false }
							});
						}
						//#endregion
					}
				);
				//#endregion

				menu.focus();
			},
			//#endregion
			//#region _getSelectedVersions
			// Returns an array of 0 or more AppVersions
			// based on the current selections
			_getSelectedVersions: function()
			{
				let widget = <Widget>this;
				let grid = widget._getGrid();
				let selRowIds = grid.jqGrid('getGridParam', 'selarrrow');
				let prefix = widget.idPrefix;
				let selected = [];
				for (let i = 0; i < selRowIds.length; i++)
				{
					let key = selRowIds[i];
					if(key.substr(0, prefix.length) === prefix)
						key = key.substr(prefix.length);

					let appVersion = widget.appVersions[parseInt(key)];
					selected.push(appVersion);
				}
				return selected;
			},
			//#endregion
			//#region _openVersionAsApp
            _openVersionAsApp: function (appVersionId, closeFirst, uri: string)
			{
                let widget = <Widget>this;
                let versionUri = uri;
				// Load appversion first so we have it
				// after the ApplicationPage closes this Versioning window
				// Close must be successful to continue with creating
				// a new ApplicationPage window.
				Versioning.getVersion(appVersionId, false)
				.done(function(appVersion)
                {
                    appVersion.uri = versionUri;
					if (closeFirst)
					{
						widget.pageState.page.page('close')
						.done(function()
						{
                            Versioning.openApplicationPage(appVersion);
						});
					}
					else
                        Versioning.openApplicationPage(appVersion);
				});
			},
			//#endregion
			//#region _compareVersions
			_compareVersions: function(older, newer)
			{
				let widget = <Widget>this;
				Versioning.compareVersions(older.ID, newer.ID || 0)
				.done(function (jsonDiffResults)
					{
						let diffResults = VersionDifferences.DiffResultsFactory.Default.convert(jsonDiffResults);


						let message = $('<div>').versionComparison(
						{
							PageState: widget.pageState,
							Original: older,
							Revision: newer,
							DiffResults: diffResults
						});

						Dialogs.message(`Version comparison on ${widget.pageState.application.Name}`, message,
							{
								width: 1000
							});

					});

			},
			//#endregion
			//#region _compareClientDocs
			_compareClientDocs: function(older, newer)
			{
				window.open('Services/CompareCustomerDocHandler.ashx?appId=' + older.ApplicationID + '&olderVersionId=' + older.ID + '&newerVersionId=' + newer.ID );

			},
			//#endregion
			//#region _tryCompare
			// Call to invoke a compare function
			// It saves the existing app data if selected for comparison
			_tryCompare:	function(compareName)
			{
				let widget	= <Widget>this;
				let fn = compareName === 'versions' ?
					widget._compareVersions :
					widget._compareClientDocs;

				let selected = widget._getSelectedVersions();
				if (selected.length !== 2)
					Dialogs.message('Selection error', 'Select the two versions to compare first.');
				else
				{
					let older = selected[0];
					let temp = selected[1];
					let newer = temp;
					if (temp.Created < older.Created)
					{
						newer = older;
						older = temp;
					}
					if ((newer.ID === 0) && widget.pageState.isDirty)
					{
						Dialogs.saveOrDiscardChanges(
						{
							title:	'Compare with latest changes',
							message: 'Compare is applied against saved data. You have made changes that have not been saved. What do you want to do?',
							save:				{ text: 'Save',				icons: { primary: 'ui-icon-disk' } },
							discardChanges:		{ text: 'Use the last saved data',	icons: { primary: 'ui-icon-document' } },
						})
						.done
						(	function(action)
							{
								if(action === 'save')
								{
									widget.pageState.page.applicationPage('save')
									.done(function()
									{
										fn.call(widget, older, newer);
									});
								}
								else
								if(action === 'discard')
								{
									fn.call(widget, older, newer);
								}
							}
						);

					}
					else
						fn.call(widget, older, newer);
				}
			},
			//#endregion
			//#region override(satellite) pageCreated
			pageCreated:				function(pageState)
			{
				let widget	= <Widget>this;

				widget._super(pageState);

				if(pageState.widgetName === 'applicationPage')
				{
					pageState
					//#region on PAGE:activated
					.on
					(	'PAGE:activated',
						function()
						{
							widget.pageState	= pageState;
						}
					)
					//#endregion
					//#region on PAGE:deactivated
					.on
					(	'PAGE:deactivated',
						function()
						{
							widget.pageState	= null;
							widget.close();
						}
					)
					//#endregion
					//#region on PAGE:checkIn
					.on
					(	'PAGE:checkIn',
						function()
						{
							if(widget.pageState === pageState)
								widget.refresh();
						}
					)
					//#endregion
					//#region on PAGE:closed
					.on
					(	'PAGE:closed',
						function()
						{
							if (widget.pageState === pageState)
							{
								widget.pageState	= null;
								widget.close();
								pageState.destroy();
							}
						}
					);
					//#endregion
				}
			},
			//#endregion
			//#region override(display) restore
			restore:				function()
			{
				let widget	= <Widget>this;

				widget._super();
				widget.refresh();
			},
			//#endregion
			//#region override(display) maximize
			maximize:				function()
			{
				let widget	= <Widget>this;

				widget._super();
				widget.refresh();
			},
			//#endregion
			//#region refresh
			refresh:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let contents	= element.find('.contents');
				widget.appVersions = null;
				widget.idPrefix = null;

				if(element.hasClass('normal'))
				{
					let pageState	= widget.pageState;

					if(pageState === null || pageState.application === null)
						contents.empty();
					else
					{
						if (widget.refreshing)
							return;
						widget.refreshing = true;

						let application	= pageState.application;
						let gridContainer		= $('<table class="grid">').uniqueId();
						widget.idPrefix = gridContainer.prop('id') + '_';

						contents.empty().append( gridContainer );
                        let uri = application.uri;
						Versioning.Service.listVersions(application.ApplicationId, false, pageState.isDirty ? 1 : 2)
						.done
						(	function(appVersions)
                        {
                            for (var i = 0; i < appVersions.length; i++)
                                appVersions[i].uri = uri + '&Version=' + appVersions[i].VersionNumber;

								widget.appVersions = appVersions;
								widget._fillInGrid();
							}
						)
						.always
						(
							function ()
							{
								widget.refreshing = false;
							}
						);
					}
				}
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	versionsDisplay(options?: Widget.VersionsDisplay.Options, element?: JQuery): Widget.VersionsDisplay.Widget;
}

interface JQuery
{
	versionsDisplay(...args: any[]):		any;
}

