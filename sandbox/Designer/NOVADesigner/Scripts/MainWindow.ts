namespace MainWindow
{
	/*
	Elements that construct the main window's frame:
	* Title bar and its buttons
	* Status bar
	*/
	//#region _getTitleBarOptions
	// Options object for the titlebar widget
	// Installs buttons and sheets related to the title bar.
	function _getTitleBarOptions()
	{
		return	{
					buttons:
					[
						{
							title:		'Settings',
							icon:		'settings',
							onClick:	function()
							{
								UI.settings();
							}
						},
						{
							title:		'Window',
							icon:		'new-window',
							onClick:	function()
							{
								$('.pageManager').pageManager('addPage', $('<section>').emptyPage() );
							}
						},
						{
							title:		'Storage',
							icon:		'Storage',
							onClick:	function()
							{
								if($('.storagePage').length)
									$('.pageManager').pageManager('activatePage', $('.storagePage') );
								else
									$('.pageManager').pageManager('addPage', $('<section>').storagePage() );
							}
						},
						{
							title:		'Grammars',
							icon:		'grammars',
							onClick:	function()
							{
								if($('.grammarsPage').length)
									$('.pageManager').pageManager('activatePage', $('.grammarsPage') );
								else
									$('.pageManager').pageManager('addPage', $('<section>').grammarsPage() );
							}
						},
						{
							title:		'Data Management',
							icon:		'data-management',
							onClick:	function()
							{
								if($('.dataManagementPage').length)
									$('.pageManager').pageManager('activatePage', $('.dataManagementPage') );
								else
									$('.pageManager').pageManager('addPage', $('<section>').dataManagementPage() );
							}
						}
					],
					windows:
					[
						{
							title:		'Library',
							icon:		'library',
							target:		'explorerSheet',
							active:		true
						},
						{
							title:		'Modules',
							icon:		'modules',
							target:		'modulesSheet',
							active:		true
						},
						{
							title:		'Definitions',
							icon:		'definitions',
							target:		'definitionsSheet',
							active:		true
						},
						{
							title:		'Profiles',
							icon:		'profile',
							target:		'profileSheet',
							active:		true
						},
						//{
						//	title:		'Preview',
						//	icon:		'puzzle',
						//	target:		'previewSheet',
						//	active:		true
						//},
						{
							title:		'Errors',
							icon:		'warning',
							target:		'errorDisplay',
							active:		true
						},
						{
							title:		'Review Notes',
							icon:		'review-view',
							target:		'reviewNotesDisplay',
							active:		true
						},
					],
					rightElements: getRightElements()
				};
	}
	//#endregion
	function getRightElements(): Array<JQuery>
	{
		let arr = new Array<JQuery>();
		arr.push($('<div>').logoutButton());

		if (WidgetTester.Activated && (window.location.hostname === 'localhost'))
		{
			arr.push($('<div>').button({
					label: 'Tester',
				})
				.on('click',
					function()
					{
						WidgetTester.Run();
					})
			);
		}

		return arr;
	}

	//#region _setupElements
	export function setup()
	{
		$(document.body)
		.interfaceManager()
		//#region titleBar
		.append
		(	$('<header>')
			.titleBar( _getTitleBarOptions() )
		)
		//#endregion
		//#region sheetManager
		.append
		(	$('<main>')
			.sheetManager()
			.append
			(	$('<section id="explorer">')
				.explorerSheet()
			)
			.append
			(	$('<section id="modules">')
				.modulesSheet()
				.sheet('minimize')
				.hide()
			)
			.append
			(	$('<section id="definitions">')
				.definitionsSheet()
				.sheet('minimize')
				.hide()
			)
			.append
			(	$('<section id="profiles">')
				.profileSheet()
				.sheet('minimize')
				.hide()
			)
			.append
			(	$('<section id="preview">')
				.previewSheet()
				.sheet('minimize')
				.hide()
			)
			.append
			(	$('<section id="grammars">')
				.grammarsSheet()
				.hide()
			)
		)
		//#endregion
		//#region displayManager
		.append
		(	$('<main>')
			.displayManager()
			.displayManager
			(	'addDisplay',
				[
					$('<section>').errorDisplay(),
					$('<section>').versionsDisplay().display('close'),
					$('<section>').searchDisplay().display('close'),
					$('<section>').reviewNotesDisplay().display('close'),
				]
			)
		)
		//#endregion
		//#region pageManager
		.append
		(	$('<main>')
			.pageManager()
		)
		//#endregion
		//#region statusBar
		.append
		(	$('<footer id="status">')
			.statusBar()
		)
		//#endregion
		//#region on dragover dragenter
		.on
		(	'dragover dragenter',
			function(event)
			{
				event.preventDefault();
				let dt = event.originalEvent.dataTransfer;

				dt.effectAllowed = dt.dropEffect = 'none';
			}
		);
		//#endregion
	}
	//#endregion
}


