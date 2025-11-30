interface JQueryElizaNamespace
{
	explorerSheet: JQueryUI.Widget;
}

interface JQuery
{
	explorerSheet(...args: any[]):		any;
}

namespace Widgets
{
    export class OpenApplicationArgs
    {
        constructor(applicationName: string, versionNumber: number, moduleName: string, componentId: string, library: string, customer: string, program: string, folderpath: string)
        {
            this.ApplicationName = applicationName;
            this.VersionNumber = versionNumber;
            this.ModuleName = moduleName;
            this.ComponentId = componentId;
            this.Library = library;
            this.Customer = customer;
            this.Program = program;
            this.Folderpath = folderpath;
        }
        ApplicationName: string;
        VersionNumber: number;
        ModuleName: string;
        ComponentId: string;
        Library: string;
        Customer: string;
        Program: string;
        Folderpath: string;
    }

    $.widget
	(	'eliza.explorerSheet',
		$.eliza.sheet,
		{
			//#region options
			options:
			{
				title:	'Library',
				icon:	'eliza-icon-library'
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget	= this;
				let element	= widget.element;

				widget._super();
				element
				.addClass('explorerSheet')
				.append
				(	$('<div class="bar">')
					.append
					(	$('<button>')
						.button({ text: true, label: 'Refresh', icons: { primary: 'eliza-icon-refresh' } })
						.on
						(	'click',
							function ()
							{
								$('#applications').jstree('destroy');
								widget.refresh();
							}
						),
						$('<button>')
						.button({ text: true, label: 'Search', icons: { primary: 'eliza-icon-search' } })
						.on
						(	'click',
							function ()
							{
								if($('.page.modules').length)
									$('.pageManager').pageManager('activatePage', $('.page.modules'));
								else
									$('.pageManager').pageManager('addPage', $('<section>').modulesPage());
							}
						)
					)
				)
				.append( $('<div id="applications">') )
				;
			},

			//#endregion
			FindNodeByText: function (parentNode: any, path: string) : any
			{
				var child = null;
				for (var i = 0; i < parentNode.children.length; i++)
				{
					child = $('#applications').jstree('get_node', parentNode.children[i]);
                    if (child.text.toLowerCase() == path.toLowerCase())
						return child;
				}
				return null;
			},

            SelectComponent: function (componentId : string )
            {
                if (componentId.length > 0)
                {
                    let component = $('#' + componentId);
                    if (component.length)
                    {
                        let sheet = component.closest('.sheet');
                        let pane = component.closest('.pane');

                        if (sheet.length)
                        {
                            if (sheet.hasClass('minimized'))
                                sheet.trigger('restore');
                        }
                        else
                        {
                            if (pane.length)
                            {
                                pane.pane('showElement', component).closest('.page').page('showPane', pane);
                            }
                        }
                        component.scrollintoview();
                        //Wait for scrolinto view to do it's thing
                        Delay
                            (function ()
                            {
                                $(document.body).append
                                    ($('<div class="errorCallout">')
                                        .css
                                        (
                                        {
                                            top: $(window).height(),
                                            left: $(window).width() / 2,
                                            width: $(window).width(),
                                            height: $(window).height
                                        }
                                        )
                                        .animate
                                        (
                                        {
                                            top: component.offset().top,
                                            left: component.offset().left,
                                            width: component.outerWidth(),
                                            height: component.outerHeight()
                                        },
                                        {
                                            duration: 500,
                                            complete: function ()
                                            {
                                                $(this).animate
                                                    (
                                                    {
                                                        opacity: 0
                                                    },
                                                    {
                                                        duration: 400,
                                                        complete: function ()
                                                        {
                                                            $(this).remove();
                                                            component.focus();
                                                        }
                                                    }
                                                    );
                                            }
                                        }
                                        )
                                    );
                            },
                            250
                            );
                    }
                    else
                        Dialogs.message('Select component failed', 'The specified component was not found in the application.');
                }
            },

            ActivateModule: function ( moduleName: string)
            {
                if (moduleName.length > 0)
                {
                    var module = $("[title = '" + moduleName + "'] ");
                    if (module.length)
                        $('.applicationPage').applicationPage('activateModule', module[0].attributes["moduleid"].nodeValue);
                }
            },

            SetInitialPath: function ()
			{
                let widget = this;

                var path = '';
                if (window.location.href.indexOf('?') >= 0)
                    path = window.location.href.substring(window.location.href.indexOf('?') + 1);
                var splitPath = decodeURI(path).split('&');
				var root = $('#applications').jstree('get_node', '#');

				if (splitPath && (splitPath.length > 0))
				{
                    let appData = this.GetAppData(splitPath);

                    if ((appData.Library) && (appData.Library.length > 0))
                        root = widget.OpenPath(root, appData.Library);

                    if ((appData.Customer) && (appData.Customer.length > 0))
                        root = widget.OpenPath(root, appData.Customer);

                    if ((appData.Program) && (appData.Program.length > 0))
                        root = widget.OpenPath(root, appData.Program);

                    if ((appData.Folderpath) && (appData.Folderpath.length > 0))
                    {
                        var folderPaths = appData.Folderpath.split('/');
                        for (var j = 0; j < folderPaths.length; j++)
                            root = widget.OpenPath(root, folderPaths[j]);
                    }
                    if (appData.ApplicationName)
                    {
                        let es = this;

                        var matchedNode = this.FindNodeByText(root, appData.ApplicationName);
                        if (matchedNode != null)
                        {
                            if (appData.VersionNumber >= 1)
                            {
                                if (appData.ComponentId.length > 0)
                                {
                                    Ajax<boolean>('Applications', 'ApplicationContainsComponent', { applicationId: matchedNode.li_attr.applicationID, componentId: appData.ComponentId }).done(
                                        function (containsComponent)
                                        {
                                            if ( containsComponent == true )
                                                es.OpenApp(appData, es, matchedNode.li_attr.applicationID, appData.VersionNumber);
                                            else
                                                es.OpenVersion(appData, es, matchedNode.li_attr.applicationID, appData.VersionNumber);
                                        }
                                    );
                                }
                                else
                                    es.OpenVersion(appData, es, matchedNode.li_attr.applicationID, appData.VersionNumber);
                            }
                            else
                                es.OpenApp(appData, es, matchedNode.li_attr.applicationID, appData.VersionNumber);
                        }
                        else
                            Dialogs.message('Application not found', 'The application ' + appData.ApplicationName + ' was not found');
                    }
                }
			},

            OpenApp: function (appData: any, es:any, applicationId : any, versionNumber: number)
            {
                Applications.Editor.open(applicationId, versionNumber, false, null, es.BuildAppUri(appData, false)).done(function (result)
                {
                    let page = Applications.getPage(applicationId, versionNumber);
                    let pageState = <PageState>page.applicationPage('getPageState');
                    pageState.on('PAGE:loaded',
                        () =>
                        {
                            if (appData.ComponentId.length > 0)
                                es.SelectComponent(appData.ComponentId);
                            else
                                es.ActivateModule(appData.ModuleName);
                        });
                });
            },

            OpenVersion: function (appData: any, es: any, applicationId: any, versionNumber: number)
            {
                Versioning.Service.listVersions(applicationId, true, 0).done(
                    function (versions)
                    {
                        for (var i = 0; i < versions.length; i++)
                        {
                            if (versions[i].VersionNumber == appData.VersionNumber)
                            {
                                Versioning.getVersion(versions[i].ID, false)
                                    .done(function (appVersion)
                                    {
                                        appVersion.uri = es.BuildAppUri(appData, true);
                                        let page = Versioning.openApplicationPage(appVersion);

                                        let pageState = <PageState>page.applicationPage('getPageState');
                                        pageState.on('PAGE:loaded',
                                            () =>
                                            {
                                                if (appData.ComponentId.length > 0)
                                                    es.SelectComponent('Version' + versions[i].ID + '_' + appData.ComponentId);
                                                else
                                                    es.ActivateModule(appData.ModuleName);
                                            });
                                    });
                                break;
                            }
                        }
                    }
                );
            },


            BuildAppUri: function (appData: OpenApplicationArgs, includeVersion: boolean) : string
            {
                var uri = window.location.href;
                var index = uri.indexOf('?');
                if (index > -1)
                    uri = uri.substring(0, index);
                if ((appData.Library) && (appData.Library.length > 0))
                    uri += '?Library=' + appData.Library;

                if ((appData.Customer) && (appData.Customer.length > 0))
                    uri += '&Customer=' + appData.Customer;

                if ((appData.Program) && (appData.Program.length > 0))
                    uri += '&Program=' + appData.Program;

                if ((appData.Folderpath) && (appData.Folderpath.length > 0))
                    uri += '&Folderpath=' + appData.Folderpath;

                if ((appData.ApplicationName) && (appData.ApplicationName.length > 0))
                    uri += '&Application=' + appData.ApplicationName;

                if (includeVersion && appData.VersionNumber)
                    uri += '&Version=' + appData.VersionNumber.toString();

                return uri;
            },

            GetAppData: function (splitPath: string[])
            {
                let applicationName = '';
                let moduleName = '';
                let versionNumber = '';
                let componentId = '';
                let library = '';
                let customer = '';
                let program = '';
                let folderpath = '';
                for (var i = 0; i < splitPath.length; i++)
                {
                    var splitPathValues = splitPath[i].split('=');

                    if (splitPathValues[0].toLowerCase() == 'application')
                        applicationName = splitPathValues[1];

                    else if (splitPathValues[0].toLowerCase() == 'module')
                        moduleName = splitPathValues[1];

                    else if (splitPathValues[0].toLowerCase() == 'version')
                        versionNumber = splitPathValues[1];

                    else if (splitPathValues[0].toLowerCase() == 'componentid')
                        componentId = splitPathValues[1];

                    else if (splitPathValues[0].toLowerCase() == 'library')
                        library = splitPathValues[1];

                    else if (splitPathValues[0].toLowerCase() == 'customer')
                        customer = splitPathValues[1];

                    else if (splitPathValues[0].toLowerCase() == 'program')
                        program = splitPathValues[1];

                    else if (splitPathValues[0].toLowerCase() == 'folderpath')
                        folderpath = splitPathValues[1];

                }
                let appData = new OpenApplicationArgs(applicationName, Number(versionNumber), moduleName, componentId, library, customer, program, folderpath );
                return appData;
            },

			OpenPath: function (root: string, path: string)
			{
				let widget = this;
				var matchedNode = this.FindNodeByText(root, path);
				if (matchedNode != null)
				{
					root = matchedNode;
					$('#applications').jstree('select_node', matchedNode);
				}
				return root;
			},



			//#region refresh
			refresh:		function()
			{
				let widget = this;

				Directories.Service.list()
				.done
				(	function(list)
					{
						$('#applications')
						.jstree
						(
							{
								core:
								{
									check_callback:	true,
									data:			list
								}
							}
						)

						//#region on select_node.jstree
						.on
						(	'select_node.jstree',
							function(event, ui)
							{
								for(let i = 0; i < ui.selected.length; ++i)
								{
									let li = $('#' + ui.selected[i]);

									switch(li.attr('type'))
									{
										case 'root0':
										case 'root1':
										case 'directory':
										case 'customer':
										case 'program':
										{
											$(this).jstree('open_node', ui.selected[i]);
											break;
										}

										case 'application':
											{
												var path = [];
												var lnLevel = ui.node.parents.length;
												var lsSelectedID = ui.node.id;
												var loParent = $("#" + lsSelectedID);
												var lsParents = ui.node.text;
												for (var ln = 0; ln <= lnLevel - 1; ln++)
												{
													var loParent = loParent.parent().parent();
													if (loParent.children()[1] != undefined)
													{
														path.push(loParent.children()[1].textContent);
														lsParents += loParent.children()[1].textContent;
													}
                                                }
                                                var uri = '';

                                                if (window.location.href.indexOf('?') >= 0)
                                                    uri = window.location.href.substring(0, window.location.href.indexOf('?') + 1);
                                                else
                                                {
                                                    uri = window.location.href;
                                                    if ((uri.toLowerCase().endsWith('index.html') == false) && (uri.toLowerCase().endsWith('index.html/') == false) )
                                                    {
                                                        if (uri.endsWith("/") == false)
                                                            uri += '/';
                                                        uri += 'index.html?';
                                                    }
                                                    if (uri.endsWith("/") == true)
                                                        uri = uri.slice(0,uri.length);

                                                    if (uri.endsWith('?') == false )
                                                        uri += '?';
                                                }
                                                uri += 'Library=';
												uri += path[path.length - 1];
												var folderPath = false;
												for (var j = path.length - 2; j > -1 ; j--)
												{
													if (j == (path.length - 2))
													{
														if (path[path.length - 1].toLowerCase() == 'best practices')
														{
															uri += '&FolderPath=' + path[j];
															folderPath = true;
														}
														else if (path[path.length - 1].toLowerCase() == 'implementation')
															uri += '&Customer=' + path[j];
													}
													else if (folderPath == false)
														uri += '&Program=' + path[j];
													else
														uri += '/' + path[j];
												}
												uri += '&Application=' + ui.node.text;
												uri = encodeURI(uri);


											Applications.Editor.open(+li.attr('applicationID'), null, false, null, uri);
											break;
										}
									}
								}
								$(this).jstree('deselect_all');//.jstree('open_node', $('#directory-0'));
							}
						)
						//#endregion
						//#region on contextmenu
						.on
						(	'contextmenu',
							'a',
							function(event)
							{
								event.preventDefault();
								event.stopImmediatePropagation();

								let target	= $(event.target).closest('li');
								let menu	= $('<ul>').popupMenu( { anchor: target, my: 'left top', at: 'left+32 top+16', theme: widget._theme } );
								let tree	= $('#applications');
								let type	= target.attr('type');

								//#region menus
								const template	=
								{
									//#region newFolder
									newFolder:
									{	icon:		'eliza-icon-folder-empty',
										text:		'New Folder',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											let parentID	= +target.attr('directoryid');
											let level		= +target.attr('level');

											Directories.Service.create(parentID)
											.done
											(	function(result)
												{
													tree.jstree
													(	'create_node',
														target,
														{
															id:			'directory-' + result.directoryID,
															icon:		'/Images/Icons/16/6DA8D5/folder-full.png',
															text:		result.name,
															state:		'opened',
															li_attr:
															{
																type:			'directory',
																directoryID:	result.directoryID,
																level:			level+1
															}
														}
													);
													tree.jstree('open_node', target);
													tree.jstree('edit', $('#directory-' + result.directoryID));
													menu.remove();
												}
											);
										}
									},
									//#endregion
									//#region newCustomer
									newCustomer:
									{	icon:		'eliza-icon-customer',
										text:		'New Customer',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											let parentID	= +target.attr('directoryid');
											let level		= +target.attr('level');

											Customers.Service.create(parentID)
											.done
											(	function(result)
												{
													tree.jstree
													(	'create_node',
														target,
														{
															id:			'customer-' + result.customerID,
															icon:		'/Images/Icons/16/6DA8D5/customer.png',
															text:		result.name,
															state:		'opened',
															li_attr:
															{
																type:			'customer',
																customerID:		result.customerID,
																level:			level+1
															}
														}
													);
													tree.jstree('open_node', target);
													tree.jstree('edit', $('#customer-' + result.customerID));
													menu.remove();
												}
											);
										}
									},
									//#endregion
									//#region newProgramAtCustomer
									newProgramAtCustomer:
									{	icon:		'eliza-icon-program',
										text:		'New Program',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											let customerID	= +target.attr('customerid');
											let level		= target.attr('level');

											Programs.Service.create(customerID, null)
											.done
											(	function(result)
												{
													tree.jstree
													(	'create_node',
														target,
														{
															id:			'program-' + result.programID,
															icon:		'/Images/Icons/16/6DA8D5/program.png',
															text:		result.name,
															state:		'opened',
															li_attr:
															{
																type:			'program',
																programID:	result.programID,
																level:			level+1
															}
														}
													);
													tree.jstree('open_node', target);
													tree.jstree('edit', $('#program-' + result.programID));
													menu.remove();
												}
											);
										}
									},
									//#endregion
									//#region newProgramAtDirectory
									newProgramAtDirectory:
									{	icon:		'eliza-icon-program',
										text:		'New Program',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											let directoryID	= +target.attr('directoryid');
											let level		= +target.attr('level');

											Programs.Service.create(null, directoryID)
											.done
											(	function(result)
												{
													tree.jstree
													(	'create_node',
														target,
														{
															id:			'program-' + result.programID,
															icon:		'/Images/Icons/16/6DA8D5/program.png',
															text:		result.name,
															state:		'opened',
															li_attr:
															{
																type:			'program',
																programID:	result.programID,
																level:			level+1
															}
														}
													);
													tree.jstree('open_node', target);
													tree.jstree('edit', $('#program-' + result.programID));
													menu.remove();
												}
											);
										}
									},
									//#endregion
									//#region newSpeechApplication
									newSpeechApplication:
									{
										icon:		'eliza-icon-application',
										text:		'New Speech Application',
										separator:	false,
										enabled:	true,
										onClick:	function()
										{
											Applications.Editor.create('speechApplication', +target.attr('programID'));
										}
									},
									//#endregion
									//#region newSMSApplication
									newSMSApplication:
									{
										icon:		'eliza-icon-application',
										text:		'New SMS Application',
										separator:	false,
										enabled:	true,
										onClick:	function()
										{
											Applications.Editor.create('smsApplication', +target.attr('programID'));
										}
									},
									//#endregion
									//#region newEmailApplication
									newEmailApplication:
									{
										icon:		'eliza-icon-application',
										text:		'New Email Application',
										separator:	false,
										enabled:	true,
										onClick:	function()
										{
											Applications.Editor.create('emailApplication', +target.attr('programID'));
										}
									},
									//#endregion
									//#region importFromScriptMaster
									importFromScriptMaster:
									{
										icon:		'ui-icon-script',
										text:		'Import from ScriptMaster',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											Applications.Editor.importScript(+target.attr('programID'));
										}
									},
									//#endregion
									//#region pasteFromClipboard
									pasteFromClipboard:
									{
										icon:		'ui-icon-clipboard',
										text:		'Paste from Clipboard',
										separator:	false,
										enabled:	InternalClipboard.type === 'applications',
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											Applications.Editor.paste(+target.attr('programID'));
										}
									},
									//#endregion
									//#region renameItem
									renameItem:
									{
										icon:		'eliza-icon-rename',
										text:		'Rename',
										separator:	true,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											tree.jstree('edit', target);
										}
									},
									//#endregion
									//#region deleteFolder
									deleteFolder:
									{
										icon:		'ui-icon-trash',
										text:		'Delete',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											Dialogs.confirm
											(
												{
													title:		'Delete Folder',
													message:	$('<div>')
																.append( $('<p>').text('This will delete all folders, customers, programs, applications and modules within this folder.') )
																.append( $('<p>').text('This operation can not be undone!') ),
													onOK:		function()
													{
														Applications.Editor.closeAll()
														.done(function()
														{
															Directories.Service.remove(+target.attr('directoryID'))
															.done
															(	function()
																{
																	tree.jstree('delete_node', target);
																}
															);
														});
													}
												}
											);
										}
									},
									//#endregion
									//#region deleteCustomer
									deleteCustomer:
									{
										icon:		'ui-icon-trash',
										text:		'Delete',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											Dialogs.confirm
											(
												{
													title:		'Delete Customer',
													message:	$('<div>')
																.append( $('<p>').text('This will delete all programs, applications and modules within this customer.') )
																.append( $('<p>').text('This operation can not be undone!') ),
													onOK:		function()
													{
														Applications.Editor.closeAll()
														.done(function()
														{
															Customers.Service.remove(+target.attr('customerID'))
															.done
															(	function()
																{
																	tree.jstree('delete_node', target);
																}
															);
														});
													}
												}
											);
										}
									},
									//#endregion
									//#region deleteProgram
									deleteProgram:
									{
										icon:		'ui-icon-trash',
										text:		'Delete',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											Dialogs.confirm
											(
												{
													title:		'Delete Program',
													message:	$('<div>')
																.append( $('<p>').text('This will delete all applications and modules within this program.') )
																.append( $('<p>').text('This operation can not be undone!') ),
													onOK:		function()
													{
														Applications.Editor.closeAll()
														.done(function()
														{
															Programs.Service.remove(+target.attr('programID'))
															.done
															(	function()
																{
																	tree.jstree('delete_node', target);
																}
															);
														});
													}
												}
											);
										}
									},
									//#endregion
									//#region editApplication
									editApplication:
									{
										icon:		'ui-icon-pencil',
										text:		'Edit',
										separator:	false,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											Applications.Editor.open(+target.attr('applicationID'), null, false);
										}
									},
									//#endregion
									//#region copyApplication
									copyApplication:
									{
										icon:		'ui-icon-copy',
										text:		'Copy to Clipboard',
										separator:	true,
										enabled:	true,
										onClick:	function(cevent, cui)				// eslint-disable-line no-unused-vars
										{
											Applications.Editor.copy(+target.attr('applicationID'));
										}
									},
									//#endregion
									//#region deleteApplication
									deleteApplication:
									{
										icon:		'ui-icon-trash',
										text:		'Delete',
										separator:	false,
										enabled:	true,
										onClick:	function(devent, dui)				// eslint-disable-line no-unused-vars
										{
											Dialogs.confirm
											(
												{
													title:		'Delete Application: ' + target.text(),
													message:	$('<div>')
																.append($('<p>').text('This will delete the application: ' + target.text() + ' and all modules within this application.') )
																.append( $('<p>').text('This operation can not be undone!') ),
													onOK:		function()
													{
														let appid = parseInt(target.attr('applicationID'));
														Applications.Editor.closeAllForAppId(appid)
														.done(function()
														{
															Applications.Service.remove(appid)
															.done
															(	function()
																{
																	tree.jstree('delete_node', target);
																}
															);
														});
													}
												}
											);
										}
									},
									//#endregion

								};
								//#endregion
								//#region Build Menu
								if(type === 'root0')
									menu.popupMenu('addMenu', template.newFolder);

								if(type === 'root1')
									menu.popupMenu('addMenu', template.newCustomer);

								if(type === 'customer')
									menu.popupMenu('addMenu', template.newProgramAtCustomer);

								if(type === 'directory')
								{
									menu.popupMenu
									(	'addSubMenu',
										{
											icon:		'eliza-icon-new',
											text:		'New',
											separator:	false,
											enabled:	true,
											items:		[ template.newFolder, template.newProgramAtDirectory ]
										}
									);
								}

								if(type === 'program')
								{
									menu.popupMenu
									(	'addSubMenu',
										{
											icon:		'ui-icon-newwin',
											text:		'New',
											separator:	false,
											enabled:	true,
											items:		[ template.newSpeechApplication, template.newSMSApplication, template.newEmailApplication, template.importFromScriptMaster, template.pasteFromClipboard ]
										}
									);
								}

								if(type === 'directory' || type === 'customer' || type === 'program')
									menu.popupMenu('addMenu', template.renameItem);

								if(type === 'directory')
									menu.popupMenu('addMenu', template.deleteFolder);

								if(type === 'customer')
									menu.popupMenu('addMenu', template.deleteCustomer);

								if(type === 'program')
									menu.popupMenu('addMenu', template.deleteProgram);

								if(type === 'application')
								{
									menu
									.popupMenu('addMenu', template.editApplication)
									.popupMenu('addMenu', template.copyApplication)
									.popupMenu('addMenu', template.deleteApplication);
								}
								//#endregion
								menu.focus();
							}
						)
						//#endregion
						//#region on rename_node.jstree
						.on
						(	'rename_node.jstree',
							function(event, ui)
							{
								let tree = $('#applications');
								let type = ui.node.li_attr.type;

								if(type === 'directory')
								{
									Directories.Service.rename(ui.node.li_attr.directoryID, ui.text)
									.done
									(	function(newName)
										{
											if(newName !== ui.text)
												tree.jstree('rename_node', $('#' + ui.node.id), newName);
										}
									);
								}
								else
								if(type === 'customer')
								{
									Customers.Service.rename(ui.node.li_attr.customerID, ui.text)
									.done
									(
										function(newName)
										{
											if(newName !== ui.text)
												tree.jstree('rename_node', $('#' + ui.node.id), newName);
										}
									);
								}
								else
								if(type === 'program')
								{
									Programs.Service.rename(ui.node.li_attr.programID, ui.text)
									.done
									(	function(newName)
										{
											if(newName !== ui.text)
												tree.jstree('rename_node', $('#' + ui.node.id), newName);
										}
									);
								}
							}
						);
						//#endregion
					}
				);
			},
			//#endregion
			//#region addApplication
			addApplication:		function(programID, applicationID, applicationName)
			{
				let progNode	= $('#program-'	+ programID);

				$('#applications').jstree
				(	'create_node',
					progNode,
					{
						id:			'application-' + applicationID,
						icon:		'/Images/Icons/16/6DA8D5/application.png',
						text:		applicationName,
						state:		'opened',
						li_attr:
						{
							type:			'application',
							applicationID:	applicationID
						}
					}
				);
				$('#applications').jstree('open_node', progNode);
			},
			//#endregion
			//#region renameApplication
			renameApplication:	function(programID, applicationID, applicationName)
			{
				let progNode	= $('#program-'	    + programID);
				let appNode		= $('#application-'	+ applicationID);

				if(appNode.length)
					$('#applications').jstree('rename_node', appNode, applicationName);
				else
				{
					$('#applications').jstree
					(	'create_node',
						progNode,
						{
							id:			'application-' + applicationID,
							icon:		'/Images/Icons/16/6DA8D5/application.png',
							text:		applicationName,
							state:		'opened',
							li_attr:
							{
								type:			'application',
								applicationID:	applicationID
							}
						}
					);
				}
				$('#applications').jstree('open_node', progNode);
			},
			//#endregion
		}
	);
}
