namespace Widget.GrammarsPage
{
	const _uploaded		= '[Local File]';
	const _regexPattern	= /^([^\s:]+)\s*::\s*(?:\s*(.+)\s*)$/;

	export interface Options	extends Widget.Page.Options
	{
	}

	export interface Widget		extends Widget.Page.Widget
	{
		options:								Options;

		_beforeUpload():						JQueryPromise<void>;

		open(name: string):						void;
		remove(name: string):					void;
		overwrite(name: string):				void;
		saved(name: string):					void;
	}



	$.widget
	(	'eliza.grammarsPage',
		$.eliza.page,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:			'Grammars',
				icon:			'grammars'
			},
			//#endregion
			//#region _create
			_create:							function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				widget._super();
				element
				.addClass('grammarsPage')
				//#region on page:closed
				.on
				(	'page:closed',					//TODO NOVA-1344 should do this when firing closed, not in response
					function(event, ui)				// eslint-disable-line no-unused-vars
					{
						SheetManager.execute
						(
							{
								invisible:	'.grammarsSheet',
								minimize:	[ '.modulesSheet', '.definitionsSheet', '.profileSheet', '.previewSheet' ],
								restore:	'.explorerSheet'
							}
						);
					}
				);
				//#endregion

				//#region menu
				element.children('.menu').append
				(	$('<button>')
					.button( { icons: { primary: 'ui-icon-disk' }, label: 'Open' } )
					.on
					(	'click',
						function()
						{
							widget._beforeUpload()
							.done
							(	function()
								{
									$('<input>').attr('type', 'file').attr('name', 'txtFiles').attr('accept', 'text/plain|application/json')
									.on
									(	'change',
										function(event, ui)				// eslint-disable-line no-unused-vars
										{
											let file					= (event.target as HTMLInputElement).files[0];
											let period					= file.name.lastIndexOf('.');
											let basename				= file.name.substr(0, period);
											let extension				= file.name.substr(period);
											let name					= basename.toLowerCase();
											let grammarDefinitionType	= name.indexOf('mappings') >= 0 || name.indexOf('regex') >= 0	? 'Mappings'	: 'Template';
											let language				= name.indexOf('spanish') >= 0									? 'sp'			: 'en';
											let outreach				= name.indexOf('sms') >= 0										? 'SMS'			: 'Speech';
											let regex					= name.indexOf('regex') >= 0;
											let reader		= new FileReader();

											reader.onload	=
											(	function()
												{
											return	function(cevent)				// eslint-disable-line no-unused-vars
													{
														let text	= cevent.target.result;

														if(regex)
														{
															let lines	= text.split('\n');

															text		= '';
															for(let i = 0; i < lines.length; ++i)
															{
																let line	= lines[i];
																let match	= line.match(_regexPattern);

																if(match)
																	text += match[1] + ':: YES|NO :: ' + match[2] + '\n';
																else
																	text += '!!' + line;
															}
														}
														else
														if(extension === '.json')
														{
															let mappings	= JSON.parse(text);

															text			= '';
															if(mappings.MappingDefinitions)
															{
																$.each
																(	mappings.MappingDefinitions,
																	function(key, map)
																	{
																		text	+= map.GrammarName + ' :: ' + map.Semantics.join('|');
																		if(map.QuestionTextRegEx)
																			text += ' :: ' + map.QuestionTextRegEx.Pattern;
																		text	+= '\n';
																	}
																);
															}
														}
														let grammarDefinition	=
														{
															Original:				null,
															Name:					basename,
															OutReachType:			outreach,
															GrammarDefinitionType:	grammarDefinitionType,
															Language:				language,
															Text:					text
														};

														widget.openPane($('<article>').grammarPane( { dirty: true, upload: true } ).val(grammarDefinition), _uploaded);
													};
												}
											)();
											reader.readAsText(file);
										}
									)
									.trigger('click');
								}
							);
						}
					)
				);
				//#endregion
			},
			//#endregion
			//#region _beforeUpload
			_beforeUpload:			function()
			{
				let widget	= <Widget>this;

				return $.Deferred<void>(function(defer)
				{
					if(_uploaded in widget.beingEdited)
					{
						let pane	= widget.beingEdited[_uploaded];

						if(pane.pane('option', 'dirty'))
						{
							Dialogs.action
							(
								{
									title:		'Unsaved Changes',
									message:	'You currently have an local file with unsaved changes?',
									buttons:
									[
										{ action: 'save',		text: 'Save Changes',		icons: { primary: 'ui-icon-disk' }	},
										{ action: 'discard',	text: 'Discard Changes',	icons: { primary: 'ui-icon-trash' }	},
									]
								}
							)
							.done
							(	function(action)
								{
									switch(action)
									{
										case 'save':
										{
											pane.pane('save')
											.done
											(	function()
												{
													pane.pane('close')
													.done
													(	function()
														{
															delete widget.beingEdited[_uploaded];
															defer.resolve();
														}
													)
													.fail(defer.reject);
												}
											)
											.fail(defer.fail);
											break;
										}

										case 'discard':
										{
											pane.pane('option', 'dirty', false);
											pane.pane('close')
											.done
											(	function()
												{
													delete widget.beingEdited[_uploaded];
													defer.resolve();
												}
											)
											.fail(defer.reject);
											break;
										}
									}
								}
							)
							.fail(defer.reject);
						}
						else
							defer.resolve();
					}
					else
						defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(page) friendlyName
			friendlyName:	function()
			{
				return 'Grammars';
			},
			//#endregion
			//#region override(page) activate
			activate:				function()
			{
				let widget	= <Widget>this;

				widget._super();

				SheetManager.execute
				(
					{
						visible:	'.grammarsSheet',
						minimize:	[ '.explorerSheet' ],
						invisible:	[ '.modulesSheet', '.definitionsSheet', '.profileSheet', '.previewSheet' ]
					}
				);
			},
			//#endregion
			//#region override(page) deactivate
			deactivate:				function()
			{
				let widget	= <Widget>this;

				widget._super();

				SheetManager.execute
				(
					{
						invisible:	[ '.grammarsSheet', '.modulesSheet', '.definitionsSheet', '.profileSheet', '.previewSheet' ],
						restore:	'.explorerSheet'
					}
				);
			},
			//#endregion
			//#region open
			open:								function(name)
			{
				let widget	= <Widget>this;

				if(name in widget.beingEdited)
					widget.beingEdited[name].pane('activate');
				else
				{
					Grammars.Service.get(name)
					.done
					(	function(grammarDefinition)
						{
							widget.openPane( $('<article>').grammarPane().val(grammarDefinition), name);
						}
					);
				}
			},
			//#endregion
			//#region remove
			remove:								function(name)
			{
				let widget	= <Widget>this;

				Dialogs.confirm
				(
					{
						title:		'Delete Grammar',
						message:	'Are you sure you want to delete the grammar "' + name + '"?  This action can not be undone.',
						onOK:		function()
						{
							if(name in widget.beingEdited)
								widget.beingEdited[name].pane('option', 'dirty', false).pane('close');

							Grammars.Service.del(name);
						}
					}
				);
			},
			//#endregion
			//#region overwrite
			overwrite:		function(name)
			{
				let widget	= <Widget>this;

				if(name in widget.beingEdited)
					widget.beingEdited[name].pane('option', 'dirty', false).pane('close');
			},
			//#endregion
			//#region saved
			saved:			function(original, name)
			{
				let widget	= <Widget>this;

				if(original !== name)
				{
					widget.beingEdited[name]	= widget.beingEdited[original].attr('key', name);
					delete widget.beingEdited[original];
				}
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	grammarsPage: JQueryUI.Widget;
}

interface JQuery
{
	grammarsPage(...args: any[]):		any;
}

