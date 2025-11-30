interface JQueryElizaNamespace
{
	dataManagementPage: JQueryUI.Widget;
}

interface JQuery
{
	dataManagementPage(...args: any[]):		any;
}

namespace Widgets
{
	$.widget
	(	'eliza.dataManagementPage',
		$.eliza.page,
		{
			//#region options
			options:
			{
				title:			'Data Management',
				icon:			'data-management'
			},
			//#endregion
			//#region _create
			_create:		function()
			{
				let widget			= this;
				let element			= widget.element;

				widget._super();
				element
				.addClass('dataManagementPage')
				//#region wake
				.on
				(	'activate',
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
						SheetManager.execute
						(
							{
								restore:	[ '.explorerSheet' ],
								invisible:	[ '.modulesSheet',  '.definitionsSheet', '.profileSheet', '.previewSheet' ]
							}
						);
					}
				)
				//#endregion
				//#region sleep
				.on
				(	'activate',
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
					}
				);
				//#endregion
				element.children('.menu').append
				//#region Genders
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-genders' }, label: 'Genders' } )
					.on
					(	'click',
						function()
						{
							if('genders' in widget.beingEdited)
								widget.beingEdited['genders'].pane('activate');
							else
								widget.openPane($('<article>').gendersPane(), 'genders');
						}
					)
				)
				//#endregion
				//#region Languages
				.append
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-languages' }, label: 'Languages' } )
					.on
					(	'click',
						function()
						{
							if('translation' in widget.beingEdited)
								Bubble.show({ my: 'left top', at: 'left bottom', of: $(this), contents: 'You must close translations before opening languages'});
							else
							if('languages' in widget.beingEdited)
								widget.beingEdited['languages'].pane('activate');
							else
								widget.openPane($('<article>').languagesPane(), 'languages');
						}
					)
				)
				//#endregion
				//#region Languages
				.append
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-languages' }, label: 'Translation' } )
					.on
					(	'click',
						function()
						{
							if('languages' in widget.beingEdited)
								Bubble.show({ my: 'left top', at: 'left bottom', of: $(this), contents: 'You must close languages before opening translations'});
							else
							if('translation' in widget.beingEdited)
								widget.beingEdited['translation'].pane('activate');
							else
								widget.openPane($('<article>').translationPane(), 'translation');
						}
					)
				)
				//#endregion
				//#region Voice Talents
				.append
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-voice-talents' }, label: 'Voice Talents' } )
					.on
					(	'click',
						function()
						{
							if('voiceTalents' in widget.beingEdited)
								widget.beingEdited['voiceTalents'].pane('activate');
							else
								widget.openPane($('<article>').voiceTalentsPane(), 'voiceTalents');
						}
					)
				)
				//#endregion
				//#region Release States
				.append
				(	$('<button>')
					.button( { icons: {  }, label: 'Release States' } )
					.on
					(	'click',
						function()
						{
							if('releaseStates' in widget.beingEdited)
								widget.beingEdited['releaseStates'].pane('activate');
							else
								widget.openPane($('<article>').releaseStatesPane(), 'releaseStates');
						}
					)
				);
				//#endregion
			},
			//#endregion
			//#region override friendlyName
			friendlyName:	function(format)
			{
				return 'Data Management';
			},
			//#endregion

		}
	);
}
