interface JQueryElizaNamespace
{
	emailAssembly: JQueryUI.Widget;
}

interface JQuery
{
	emailAssembly(...args: any[]):		any;
}

namespace Widgets
{
	/* PETER'S NOTES:
	We are on CKEditor v4.5.4. Consider upgrading to current release of v4.5.x
	Our plugin file, ThirdParty\ckeditor\plugins\elizadyncontent\plugin.js,
	consumes the EBEval object defined in config.js.
	*/
	$.widget
	(	'eliza.emailAssembly',
		$.eliza.assembly,
		{
			/**
			Handle to a interval timer that runs while ckEditor is visible.
			Supports the pulse event.
			*/
			_pulseTimeHandle : 0,

			//#region _create
			_create:					function()
			{
				let widget		= this;
				let element		= widget.element;

				widget._super();

				widget._ckEditor = null;
				widget._changeEventActive = true;
				widget._canSetupEditor = false;
				widget._delayedLoad = false;
				widget._loaded = false;
				widget._initialized = false;
				widget._delayedCheckContent = false;
				widget._refreshErrorDisplay = null;

				element
				.addClass('email')
				.on
				(	'sized',
					function(event)
					{
						widget._autoSize();
					}
				)
				.on
				(	'nodeInserted',
					function()
					{
						if(widget.content)
							if (widget._canSetupEditor)
								widget._loadCKEditor(widget.content);
					}
				);

				widget.pageState.on('PAGE:closed',
					function()
					{
						widget.content = null;
						widget._abandonInstance();

					});
				widget.pageState.on('MODULE:activated',
					function()
					{
						widget._enablePulse();

					});
				widget.pageState.on('MODULE:closed',
					function()
					{
						widget._disablePulse();

					});
				widget.pageState
				.on
				(	'DEFINITION:updated DEFINITION:removed',
					function(key)
					{
						if (widget._ckEditor)
						{
							(<any>widget._ckEditor).Definitions	= widget.pageState.application.Definitions;
						}
						widget.revalidate();
					}
				);
				widget.pageState
				.on
				(	'EMAIL:validate',
					function()
					{
						widget.validate(null);
					}
				);

			},
			//#endregion
			//#region _loadCKEditor
			_loadCKEditor:				function(content)
			{
				let widget		= this;
				let element		= widget.element;
				let options		= widget.options;

				let application	= widget.pageState.application;
				let module		= _.isFunction(options.module)		? options.module()		: options.module;
				
				let textarea = null;	//element.find('textarea.ckeditor');

				CKEDITOR.disableAutoInline	= true;
				content = HTMLEditor.insertPluginCssLinks(content);
				element.empty().append(textarea = $('<textarea cols="80" rows="500" class="ckeditor">').uniqueId().val(content) );
				widget._abandonInstance();
				widget._ckEditor	= CKEDITOR.replace(textarea.prop('id'), {});

				widget._ckEditor.on			// load stylesheet does not work in IE11
				(	'instanceReady',
					function()
					{
//						widget._delayedLoad = !_.isNil(widget.content);
						widget._initialized = true;
						widget._loaded = true;
						widget._canSetupEditor = true;
						widget._autoSize();
						widget._applyReadOnly(!widget.pageState.isEditable);
//						widget._enablePulse();
					}
				);
				widget._ckEditor.on			
				(	'instanceDestroyed',
					function()
					{
						widget._abandonInstance();
					}
				);

				widget._ckEditor.on			//change event in wysiwyg mode
				(	'change',
					function()
					{
						if (widget._changeEventActive && widget.isEditable)
						{
							element.closest('.pane').pane('option', 'dirty', true);
							if (widget._refreshErrorDisplay)
								window.clearTimeout(widget._refreshErrorDisplay);
							widget._refreshErrorDisplay = window.setTimeout(()=> {
								widget._refreshErrorDisplay = null;
								widget.validate(null);
							}, 2000);
						}
					}
				);
				widget._ckEditor.on
				(	'dataReady',
					function(evt)
					{
						widget.validate(null);
					}

				);
				widget._ckEditor.on
				(	'dialogHide',
					function(evt)
					{
						widget.validate(null);
					}
				);
				widget._ckEditor.on
				(	'mode',
					function(evt)
					{
						if (this.mode === 'wysiwyg')
						Delay(function()	// give ckeditor time to write out its data before revalidate overwrites it
							{
								// see if the user has tried to delete our autodeletetags and restore them
								let current = widget._ckEditor.getData();
								let revised  = HTMLEditor.insertPluginCssLinks(current);
								if (current != revised)
									widget._ckEditor.setData(revised);
								widget.revalidate(null);
								widget._enablePulse();
							}, 100);
						else
							widget._disablePulse();
					}
				);
/* the 'change' event above appears to work correctly when mode=== source.
//NOTE: attachListener exists, but at the moment, does not appear to fire the event as coded.
				widget._ckEditor.on			//change event in source mnode
				(	'mode',
					function()
					{
						if(this.mode === 'source')
						{
							//TODO according to the type definition, the editable function requires an argument	- PHH
							let editable = <any>emaileditor.editable();

							editable.attachListener
							(	editable,
								'input',
								function()
								{
									element.closest('.pane').pane('option', 'dirty', true);
								}
							);
						}
					}
				);
*/
				(<any>widget._ckEditor).profile	= <Widget.ProfileSheet.Profile>{};
				(<any>widget._ckEditor).profileName	= '';
				(<any>widget._ckEditor).Definitions				= application.Definitions;
				(<any>widget._ckEditor).pageState				= options.pageState;	//note: this is a function
				(<any>widget._ckEditor).ModuleId				= module.ModuleId;
				(<any>widget._ckEditor).Module					= module;
				(<any>widget._ckEditor).LanguageCode			= element.attr('lang');


			},
			//#endregion
			//#region override(assembly) setValue
			setValue:						function(content: string)
			{
				let widget	= this;
				let element	= widget.element;
				if (!content)
					content = HTMLEditor.defaultFullHTML;
				else
				{
					content = HTMLEditor.ensureHtmlIsPage(content);
					content = HTMLEditor.checkEmailContent(content, widget.pageState.application);
				}

				return $.Deferred(function(defer)
				{
					let cIndex			= -1;

		//			element.find('[errorID]').each( function() { Errors.clear($(this)); } );
					defer.done(function()
					{
						widget.validate(null);
					});

					let worker = function()
					{
						if(++cIndex < 1)
						{
							try
							{
								widget.content	= content;
								widget._delayedLoad = true;

							}
							catch(e)
							{
								defer.reject();
								throw e;
							}
							return true;
						}
						else
						{
							defer.resolve();
							return false;
						}
					};

					Dispatcher.start('email', worker);
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget		= this;
				let element		= widget.element;
				let textarea	= element.find('textarea.ckeditor');
				let editor		= CKEDITOR.instances[textarea.prop('id')];

				if (editor && widget._initialized && !widget._delayedLoad)
				{
					HTMLEditor.cleanHTMLBeforeSave(editor);
					widget.content = editor.getData();
					widget.content = HTMLEditor.removePluginCssLinks(widget.content);
					HTMLEditor.restoreHTMLAfterSave(editor);
					return widget.content;
				}
				else if (widget.content)
					return widget.content;
				else
					return null;
			},
			//#endregion

//#region override(pane) activate
			activate:					function(activateOptions)
			{
				let widget	= this;
				let element	= widget.element;

				widget._super();

				if (widget.pageState.isLoading)
				{
					Delay(()=> widget.activate(activateOptions), 1000);
					return;
				}

				widget._canSetupEditor = true;

				if (widget._delayedLoad && widget.content)
				{
					widget._delayedLoad = false;
					if (widget._delayedCheckContent)
					{
						widget.content = HTMLEditor.checkEmailContent(widget.content, widget.pageState.application);
					}
					widget._loadCKEditor(widget.content);
				}
				else
				{
					widget._autoSize();
					widget._checkIsEditable(false, true);
					widget._enablePulse();
				}
				widget._delayedCheckContent = false;
			},
			//#endregion
			//#region override(pane) deactivate
			deactivate:					function()
			{
				let widget	= this;
				let element	= widget.element;

				widget._super();
				widget._disablePulse();

				widget._canSetupEditor = false;
				if (!widget._delayedLoad)
				{
					if (widget._loaded)
						widget.content = widget.getValue();
					widget._delayedLoad = !_.isNil(widget.content);
				}
			},
			//#endregion
			_autoSize: function()
			{
				let widget	= this;
				let element	= widget.element;
				if (widget._ckEditor)
				{
					let overall = element.find('.cke');
					if (overall.length)
					{
						let top = element.find('.cke_top');
						let bottom = element.find('.cke_bottom');
						let height = overall[0].clientHeight - top[0].clientHeight - bottom[0].clientHeight;
						let contents = element.find('.cke_contents');
						contents.css('height', height);
					}
				}
			},
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:				function(readonly)
			{
				let widget	= this;
				let element	= widget.element;
				let cond	= element.children().first();

				widget._super(readonly);
				if (widget._ckEditor && widget._initialized)
				{
					// ckeditor does not feed the command while readonly.
					if (readonly)
						widget._ckEditor.execCommand( 'setReadWrite', false );
					widget._ckEditor.setReadOnly(readonly);
					if (!readonly)
					{
						widget._ckEditor.execCommand( 'setReadWrite', true );
						widget.refreshToolbar();
					}
				}
				
			},
			//#endregion

			_abandonInstance: function()
			{
				let widget	= this;
				widget._ckEditor = null;
				widget._changeEventActive = true;
				widget._canSetupEditor = false;
				widget._delayedLoad = false;
				widget._initialized = false;
				widget._loaded = false;
				if (widget._refreshErrorDisplay)
				{
					window.clearTimeout(widget._refreshErrorDisplay);
					widget._refreshErrorDisplay = null;
				}
				widget._disablePulse();
						
			},

			validate: function(errorMessage?)
			{
				let widget	= this;
				let editor = widget._ckEditor;
				let content = (editor && widget._initialized && !widget._delayedLoad)? editor.getData() : widget.content;
				if (content)
				{
					let count = HTMLEditor.countErrors(content);
					if (editor)
						editor._errorCount = count;
					if (count > 0)
						if (count === 1)
							errorMessage = 'Email content contains 1 error.';
						else
							errorMessage = `Email content contains ${count} errors.`;
					else
						errorMessage = null;
				}
				else if (editor)
					editor._errorCount = 0;
				widget._super(errorMessage);
				widget.refreshToolbar();
			},

			/**
			Calls editor.setData safely such that multiple attempts to setData will play nice with the
			async behavior of setData.
			Expect up to 3 back-to-back requests: removeDefinition, updateDefinition and renameDefinition.
			*/
			_setData: function(newContent)
			{
				let widget	= this;
				let editor = widget._ckEditor;
				if (!widget._updatingData)
				{
					widget._updatingData = true;
					widget._pendingLoad = false;
					newContent = HTMLEditor.insertPluginCssLinks(newContent);
					widget._ckEditor.setData(newContent, {
						internal: false,	// callback does not work if true
						noSnapshot: true,
						callback: function()
							{
								widget._updatingData = false;
								if (widget._pendingSetData)
								{
									widget._setData(widget._pendingSetData[0]);	//!!RECURSION
									if (widget._pendingSetData.length > 1)
										widget._pendingSetData.splice(0, 1);
									else
										widget._pendingSetData = null;
								}
								else
								{
									widget._pendingSetData = null;
									widget._delayedLoad = false;
									widget._loaded = true;
									widget.content = newContent;
									widget.validate(null);
								}
							}
					});
				}
				else
				{
					if (!widget._pendingSetData)
						widget._pendingSetData = [];
					widget._pendingSetData.push(newContent);
				}
			},

			/**
			Full validation, which includes changing the error attributes on various elements.
			*/
			revalidate: function()
			{
				let widget	= this;
				let editor = widget._ckEditor;

				if(widget.content)
					if (widget._ckEditor && widget._initialized && !widget._delayedLoad && widget._canSetupEditor)
					{
						let current = widget.getValue();	// strips out plugin link tags
						let reviewed = HTMLEditor.checkEmailContent(current, widget.pageState.application);

						if (current != reviewed)
						{
							widget._setData(reviewed);
						}
					}
					else
						widget._delayedCheckContent = true;
			},
			refreshToolbar: function()
			{
				let widget	= this;
				let editor = widget._ckEditor;
				if (editor && widget._initialized)
				{
				//	editor.fire('activeFilterChange');
					editor.getCommand('findFirstError').setState(editor._errorCount ? CKEDITOR.TRISTATE_OFF : CKEDITOR.TRISTATE_DISABLED);
					editor.getCommand('findNextError').setState(editor._errorCount ? CKEDITOR.TRISTATE_OFF : CKEDITOR.TRISTATE_DISABLED);
				}
			},
			//#region showError
			/**
			Once the Error Display finishes the animation, invoke the FindFirstError command
			*/
			_showErrorCallback:	function()
			{
				let widget	= this;
				if (widget._ckEditor)
					widget._ckEditor.execCommand('findFirstError');
			},
			//#endregion
			//#region renameDefinition
			/**
			Definitions editors that rename a definition can have the assembly also rename that definition.
			*/
			renameDefinition: function(originalName: string, newName: string)
			{
				let widget	= this;
				let original = (widget._ckEditor && widget._initialized && !widget._delayedLoad) ? widget._ckEditor.getData() : widget.content;
				let revised = HTMLEditor.modifyHtmlBody(original, (body) => {
						return HTMLEditor.renameDefinition(body, originalName, newName, widget.pageState.application);
					});

//				let revised = HTMLEditor.renameDefinition(original, originalName, newName, widget.pageState.application);

				if (original != revised)
				{
					if (widget._ckEditor && widget._initialized && !widget._delayedLoad && widget._canSetupEditor)
						widget._setData(revised);
					else
					{
						widget._delayedLoad = true;
						widget.content = revised;
					}
					widget.element.closest('.pane').pane('option', 'dirty', true);
				}
			},
			//#endregion
			//#region _enablePulse
			/**
			Starts firing the pulse event every second.
			Designed to help plugins refresh their toolbar commands based on changes to the selection,
			because the selectionChange event is not effective. It is only fired if the insertion point start
			is in a different node than the last time checked.
			Should be disabled while ckEditor is not available.
			*/
			_enablePulse: function()
			{
				let widget	= this;
				if ((widget._pulseTimeHandle === 0) && !widget.element.is(':hidden'))
				{
					widget._pulseTimeHandle = window.setInterval(function()
					{
						if (!widget.element.is(':hidden'))
							widget._ckEditor.fire('pulse');
						else
							widget._disablePulse();
					}, 1000);
				}
			},
			//#endregion
			//#region _disablePulse
			_disablePulse: function()
			{
				let widget	= this;
				if (widget._pulseTimeHandle !== 0)
				{
					window.clearInterval(widget._pulseTimeHandle);
					widget._pulseTimeHandle = 0;
				}
			}
			//#endregion

		}
	);

}
