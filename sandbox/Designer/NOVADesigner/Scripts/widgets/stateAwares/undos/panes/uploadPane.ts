namespace Widget.UploadPane
{
	export interface Options	extends Widget.Pane.Options
	{
		accept?:																				string;
		pattern?:																				RegExp;
		maxFiles?:																				number;
	}

	export interface Widget		extends Widget.Pane.Widget
	{
		options:																				Options;

		processQueue:																			Array<File>;
		uploadQueue:																			Array<() => JQueryPromise<void>>;
		isBusy:																					boolean;
		inQueue:																				number;
		inError:																				number;
		inReady:																				number;
		inCloud:																				number;
		inReject:																				number;

		_onFileChange(target: JQuery, event: JQueryEventObject, ui: any):						void;
		_onChooseClick(target: JQuery, event: JQueryEventObject, ui: any):						void;
		_onDragenter(target: JQuery, event: JQueryEventObject, ui: any):						void;
		_onDragover(target: JQuery, event: JQueryEventObject, ui: any):							void;
		_onDragleave(target: JQuery, event: JQueryEventObject, ui: any):						void;
		_onDrop(target: JQuery, event: JQueryEventObject, ui: any):								void;
		_createTile(file: File):																JQueryPromise<JQuery>;
		_removeTile(tile: JQuery):																void;
		_createDetails(file: File):																JQueryPromise<JQuery>;
		_dequeueProcess():																		void;
		_displayCounts():																		void;
		_upload(tile: JQuery):																	void;
		_queueUpload(operation: () => JQueryPromise<void>):										void;
		_dequeueUpload():																		void;
		_readyToProcess():																		void;
		_busy(value: boolean):																	void;

		_add(files: FileList):																	void;
		_addTileToErrors(tile: JQuery):	void;
		_removeTileFromErrors(tile: JQuery):	void;
	}

	$.widget
	(	'eliza.uploadPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Upload',
				maxFiles:			20,
			},
			//#endregion
			//#region _create
			_create:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();
				widget.processQueue	= [];
				widget.uploadQueue	= [];
				widget.isBusy		= false;
				widget.inQueue		= 0;
				widget.inError		= 0;
				widget.inReady		= 0;
				widget.inCloud		= 0;
				widget.inReject		= 0;

				element
				.addClass('uploadPane')
				//#region form
				.append
				(	$('<form>')
					.append
					(	$('<input type="file" name="files" multiple="multiple">')
						.attr('accept',	options.accept)
						.on('change',	(event, ui) => widget._onFileChange($(this), event, ui))
					)
					.append
					(	$('<div class="choose">')
						.append
						(	$('<button>').text('Choose files')
							.button( { text: true, icons: { primary: 'ui-icon-document' }})
						)
						.append($('<p class="ui-state-default">').text('You may drag and drop files from Windows Explorer'))
						.on('click',	(event, ui) => widget._onChooseClick($(this), event, ui))
					)
				)
				//#endregion
				//#region status
				.append
				(	$('<div class="status">')
					.append
					(	$('<div class="queue"  count="0" title="Files waiting to be processed.">'),
						$('<div class="error"  count="0" title="Files with errors, which are preventing upload.">'),
						$('<div class="ready"  count="0" title="Files ready to be uploaded.">'),
						$('<div class="cloud"  count="0" title="Files that have been uploaded.">'),
						$('<div class="reject" count="0" title="Files that were not processed.">'),
						$('<div class="bulletin">')
						.append
						(	$('<div class="uploading">')
							.append
							(	$('<img src="/Images/uploading.gif"/>'),
								$('<span>').text('Uploading'),
								$('<span class="uploadQueue">').text('0'),
								$('<span>').text('files to the cloud.')
							),
							$('<div class="message">')
						)
					)
				)
				//#endregion
				//#region files
				.append
				(	$('<div class="files">')
					.append( $('<div class="scroll">') )
				)
				//#endregion
				.on('dragenter',	function(event, ui) { widget._onDragenter($(this), event, ui);  })
				.on('dragover',		function(event, ui) { widget._onDragover($(this), event, ui);   })
				.on('dragleave',	function(event, ui) { widget._onDragleave($(this), event, ui);  })
				.on('drop',			function(event, ui) { widget._onDrop($(this), event, ui);       });
			},
			//#endregion
			//#region override(pane)
			_beforeCloseOptions:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.uploadQueue.length > 0)
				{
					return	{
								save:				null,
								discardChanges:		null,
								message:			`There are ${widget.uploadQueue.length} files being uploaded.`,
								title:				'Files Are Being Uploaded'
							}
				}
				else
				{
					return	{
								save:				null,
								message:			`You have made changes to the information for files that have not been uploaded.`,
								title:				'File information has been edited'
							}
				}
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function(): Array<Tools.Item>
			{
				let widget	= this;
				let element	= widget.element;
				let options	= widget.options;

		return	[
					new Tools.Button
					(
						{
							icon:		'eliza-icon-upload',
							label:		'Upload All',
							onClick:	() => { widget.save();																	},
							enabled:	() => { return !widget.isBusy && element.find('.tile:not(.error)').length !== 0;		}
						}
					)
				];
			},
			//#endregion
			//#region _onFileChange
			_onFileChange:								function(target, event, ui)
			{
				let widget	= <Widget>this;

				widget._add($(event.target).prop('files'));
			},
			//#endregion
			//#region _onChooseClick
			_onChooseClick:								function(target, event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.preventDefault();
				event.stopImmediatePropagation();

				element.find('input[name=files]').trigger('click');
			},
			//#endregion
			//#region _onDragenter
			_onDragenter:								function(target, event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.stopPropagation();
				event.preventDefault();

				element.addClass('drag');
			},
			//#endregion
			//#region _onDragover
			_onDragover:								function(target, event, ui)
			{
				event.stopPropagation();
				event.preventDefault();
			},
			//#endregion
			//#region _onDragleave
			_onDragleave:								function(target, event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.stopPropagation();
				event.preventDefault();

				element.removeClass('drag');
			},
			//#endregion
			//#region _onDrop
			_onDrop:									function(target, event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.removeClass('drag');
				event.preventDefault();
				widget._add((event.originalEvent as DragEvent).dataTransfer.files);
			},
			//#endregion
			//#region _add
			_add:							function(filelist)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				_.each
				(	filelist,
					function(file)
					{
						if(options.pattern.test(file.name))
						{
							widget.processQueue.push(file);

							widget.inQueue++;
						}
						else
							widget.inReject++;

						widget._displayCounts();

					}
				);

				widget._dequeueProcess();
			},
			//#endregion
			//#region _dequeueProcess
			_dequeueProcess:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._busy(true);
				element.find('.status .message').text(String.empty);
				if(widget.processQueue.length && (widget.inError + widget.inReady) < options.maxFiles)
				{
					Delay
					(	function()
						{
							widget.inQueue--;

							widget._createTile(widget.processQueue.shift())
							.done
							(	function(tile)
								{
									if(tile)
										element.find('.files .scroll').append(tile);

									widget._busy(false);
									widget._dequeueProcess();
								}
							);
						}
					);
				}
				else
				{
					if(widget.processQueue.length)
						element.find('.status .message').text(`You are limited to uploading ${options.maxFiles} files at a time.`);
					widget._readyToProcess();
				}
			},
			//#endregion
			//#region _readyToProcess
			_readyToProcess:					function()
			{
				let widget	= <Widget>this;

				widget._busy(false);
			},
			//#endregion
			//#region _displayCounts
			_displayCounts:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('.status .queue').attr('count', widget.inQueue.toString());
				element.find('.status .error').attr('count', widget.inError.toString());
				element.find('.status .ready').attr('count', widget.inReady.toString());
				element.find('.status .cloud').attr('count', widget.inCloud.toString());
				element.find('.status .reject').attr('count', widget.inReject.toString());
			},
			//#endregion
			//#region _createTile
			_createTile:					function(file)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<JQuery>(function(defer)
				{
					widget._createDetails(file)
					.done
					(	function(details)
						{
							if(details)
							{
								let tile	= $('<div class="tile">')
								.uniqueId()
								.append
								(	$('<div class="header ui-widget-header">')
									.append
									(	$('<div class="filename">').attr('filename', file.name).text(file.name),
										$('<div class="upload">')
										.append
										(	$('<button>')
											.button
											(
												{
													label:	'Upload',
													icons:	{ primary: 'eliza-icon-upload' },
												}
											)
											.on
											(	'click',
												function()
												{
													widget._upload(tile);
													widget._removeTile(tile);
													widget.inReady--;
													widget.inCloud++;

													widget._setOption('dirty', widget.uploadQueue.length > 0 || element.find('.tile .dirty').length > 0);
													widget._displayCounts();
													widget._dequeueProcess();
												}
											)
										),
										$('<div class="close">')
										.append
										(	$('<button>')
											.button
											(
												{
													text:	false,
													icons:	{ primary: 'ui-icon-closethick' },
												}
											)
											.on
											(	'click',
												function()
												{
													if(tile.hasClass('error'))
														widget.inError--;
													else
														widget.inReady--;
													widget.inReject++;
													widget._removeTile(tile);

													widget._setOption('dirty', widget.uploadQueue.length > 0 || element.find('.tile .dirty').length > 0);
													widget._displayCounts();
													widget._dequeueProcess();
												}
											)
										)
									),
									details
								)
								.on
								(	'errorChange',
									function()
									{
										if(tile.find('[errorID]').length)
										{
											widget._addTileToErrors(tile);
										}
										else
										{
											widget._removeTileFromErrors(tile);
										}
									}
								)
								.on
								(	'update',
									function()
									{
										tile.addClass('dirty');
									}
								)
								;

								if(tile.find('[errorID]').length)
								{
									tile.addClass('error').children('.header').addClass('ui-state-error');
									widget.inError++;
									tile.find('.upload .ui-button').button('option', 'disabled', true);
								}
								else
									widget.inReady++;

								widget._displayCounts();
								defer.resolve(tile);
							}
							else
							{
								widget.inCloud++;
								widget._displayCounts();
								defer.resolve(null);
							}
						}
					);
				}).promise();
			},
			//#endregion
			//#region _removeTile
			_removeTile: function(tile: JQuery)
			{
				tile.remove();
			},
			//#endregion
			//#region _queueUpload
			_queueUpload:					function(operation)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.uploadQueue.push(operation);
				element.find('.uploadQueue').text(widget.uploadQueue.length.toString());
				element.find('.uploading').css('visibility', 'visible');
				widget._setOption('dirty', true);

				if(widget.uploadQueue.length === 1)
				{
					widget._dequeueUpload();
				}
			},
			//#endregion
			//#region _dequeueUpload
			_dequeueUpload:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.uploadQueue.length !== 0)
				{
					_.first(widget.uploadQueue)()
					.always
					(	function()
						{
							widget.uploadQueue.shift();
							element.find('.uploadQueue').text(widget.uploadQueue.length.toString());
							element.find('.uploading').css('visibility', widget.uploadQueue.length === 0 ? 'hidden' : 'visible');
							widget._setOption('dirty', widget.uploadQueue.length > 0 || element.find('.tile .dirty').length > 0);

							Delay(() => widget._dequeueUpload(), 1000);
						}
					);
				}
			},
			//#endregion
			//#region _busy
			_busy:							function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.isBusy !== value)
				{
					if(value)
						element.find('.tile .upload .ui-button').button('option', 'disabled', true);
					else
					{
						element.find('.tile .upload .ui-button').each
						(	function()
							{
								$(this).button('option', 'disabled', $(this).closest('.tile').find('[errorID]').length !== 0);
							}
						);
					}

					widget.isBusy	= value;
					widget.toolbar();
				}
			},
			//#endregion
			//#region _addTileToErrors
			_addTileToErrors: function(tile)
			{
				let widget	= <Widget>this;
				if(!tile.hasClass('error'))
				{
					widget.inError++;
					widget.inReady--;
					widget._displayCounts();
				}

				tile.addClass('error').children('.header').addClass('ui-state-error');
				tile.find('.upload .ui-button').button('option', 'disabled', true);
			},
			//#endregion
			//#region _removeTileFromErrors
			_removeTileFromErrors: function(tile)
			{
				let widget	= <Widget>this;
				if(tile.hasClass('error'))
				{
					widget.inError--;
					widget.inReady++;
					widget._displayCounts();
				}

				tile.removeClass('error').children('.header').removeClass('ui-state-error');
				tile.find('.upload .ui-button').button('option', 'disabled', false);
			},
			//#endregion
			//#region override(pane) canSave
			canSave:		function()
			{
				let widget		= <Widget>this;

				return widget.uploadQueue.length === 0;
			},
			//#endregion
			//#region override(pane) save
			save:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				_.each
				(	element.find('.tile:not(.error)'),
					function(tile)
					{
						widget._upload($(tile));
						widget._removeTile($(tile));
						widget.inReady--;
						widget.inCloud++;
					}
				);

				widget._displayCounts();
				widget._dequeueProcess();
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	uploadPane(options?: Widget.UploadPane.Options, element?: JQuery): Widget.UploadPane.Widget;
}

interface JQuery
{
	imageUploadPane(...args: any[]):		any;
}


