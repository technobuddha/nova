namespace Widget.LibraryPane
{
	//#region Options
	export interface Options	extends Widget.Page.Options
	{
	}
	//#endregion
	//#region Widget
	export interface Widget		extends Widget.Page.Widget
	{
		options:									Options;
	}
	//#endregion

	$.widget
	(	'eliza.storagePage',
		$.eliza.page,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:			'Storage',
				icon:			'storage'
			},
			//#endregion
			//#region _create
			_create:						function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				widget._super();

				element
				.addClass('storagePage')
				;

				element.children('.menu')
				.append
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-search' }, label: 'Audio Search' } )
					.on
					(	'click',
						function()
						{
							if(widget.beingEdited['audio:search'])
								widget.beingEdited['audio:search'].pane('activate');
							else
								widget.openPane($('<article>').audioSearchPane(), 'audio:search');
						}
					)
				)
				.append
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-upload' }, label: 'Audio Upload' } )
					.on
					(	'click',
						function()
						{
							if(widget.beingEdited['audio:upload'])
								widget.beingEdited['audio:upload'].pane('activate');
							else
								widget.openPane($('<article>').audioUploadPane(), 'audio:upload');
						}
					)
				)
				.append
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-search' }, label: 'Image Search' } )
					.on
					(	'click',
						function()
						{
							if(widget.beingEdited['image:search'])
								widget.beingEdited['image:search'].pane('activate');
							else
								widget.openPane($('<article>').imageSearchPane(), 'image:search');
						}
					)
				)
				.append
				(	$('<button>')
					.button( { icons: { primary: 'eliza-icon-upload' }, label: 'Image Upload' } )
					.on
					(	'click',
						function()
						{
							if(widget.beingEdited['image:upload'])
								widget.beingEdited['image:upload'].pane('activate');
							else
								widget.openPane($('<article>').imageUploadPane(), 'image:upload');
						}
					)
				)
				;
			},
			//#endregion
			//#region override(page) _beforeClose
			_beforeClose:				function()
			{
				let widget	= <Widget>this;

				return $.Deferred<void>(function(defer)
				{
					let messages	= $('<ul>');
					let hasUploads	= false;
					let hasUnsaved	= false;

					$.each
					(	widget.beingEdited,
						function(id, pane)
						{
							if(pane.pane('option', 'dirty'))
							{
								if(pane.pane('canSave'))
								{
									messages.append( $('<li>').text('There are unsaved changes in "' + pane.pane('friendlyName') + '".'));
								}
								else
								{
									messages.append( $('<li>').text('There are files being uploaded in "' + pane.pane('friendlyName') + '".'));
									hasUploads = true;
								}
								hasUnsaved	= true;
							}
						}
					);

					if(hasUnsaved)
					{
						let buttons	= [];


						if(!hasUploads)
							buttons.push( { action: 'discard',	text: 'Discard Changes',	icons: { primary: 'ui-icon-trash' }	});

						Dialogs.action
						(
							{
								title:		hasUploads ? 'Files being uploaded' : 'Edits Made',
								message:	messages,
								buttons:	buttons
							}
						)
						.done
						(	function(action)
							{
								switch(action)
								{
									case 'discard':
									{
										widget._discardChanges().done(defer.resolve).fail(defer.reject);
										break;
									}
								}
							}
						)
						.fail(defer.reject);
					}
					else
						defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(page) activate
			activate:					function()
			{
				let widget	= <Widget>this;

				widget._super();

				SheetManager.execute
				(
					{
						restore:	[ '.explorerSheet' ],
						invisible:	[ '.modulesSheet',  '.definitionsSheet', '.profileSheet', '.previewSheet' ]
					}
				);
			},
			//#endregion
			//#region override(page) deactivate
			deactivate:					function()
			{
				let widget	= <Widget>this;

				widget._super();

				SheetManager.execute
				(
					{
						restore:	[ '.explorerSheet' ],
						invisible:	[ '.modulesSheet',  '.definitionsSheet', '.profileSheet', '.previewSheet' ]
					}
				);
			},
			//#endregion
			//#region override(page) friendlyName
			friendlyName:	function()
			{
				return 'Library';
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	storagePage(options?: Widget.LibraryPane.Options, element?: JQuery): Widget.LibraryPane.Widget;
}

interface JQuery
{
	storagePage(...args: any[]):		any;
}
