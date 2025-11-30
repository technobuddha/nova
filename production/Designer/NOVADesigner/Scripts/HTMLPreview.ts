namespace HTMLPreview
{
	/**
	 * Style sheet class for the section containing the content to show.
	 */
	export const ContentToShowCss = 'contentToShow';

	export function GetContainerSelector(): string
	{
		return '.HTMLPreview .container';
	}

	export function GetContentToShow(): JQuery
	{
		return $(`${GetContainerSelector()}>.${ContentToShowCss}`);
	}

	//#region load
	export function load(callback)
	{
		if (callback) callback();
	}
	//#endregion
	//#region edit
	export function edit(definitionList, application, editorin /*, okCallback, cancelCallback? */)
	{
		let dialogContainer: JQuery = null;
		let definitionsForm: Widget.UIform.Options = null;

		let viewMgr = new ViewsManager();
		viewMgr.AddDefaultViews();
//		viewMgr.AddLitmusViews();
		viewMgr.SavesChanges = true;

		let applyTimerID = null;
		let var2AltMap: StringDictionary<Array<string>> = {};	// key is variable name, value is a list of alternation names
		for (let d = 0; d < definitionList.length; d++)
		{
			let def = application.Definitions[definitionList[d].toLowerCase()];
			if (def instanceof Definitions.Alternation)
			{
				if (var2AltMap[def.VariableName] === undefined)
					var2AltMap[def.VariableName] = [];
				var2AltMap[def.VariableName].push(def.Name);
			}
		}
/* OBSOLETE: server side email generator will call out any issues.
		// validate that we can open preview
		for (let d = 0; d < definitionList.length; d++)
		{
			if (!application.Definitions[definitionList[d].toLowerCase()])
			{
				Dialogs.message('Missing Definition', 'Application definition for:<br /><b>  ' + 
					definitionList[d] + 
					'</b><br />is missing.<br />Please define or remove from module.');
				return null;
			}
		}
*/
		function ApplyErrorsToProfile(errors: Array<Modules.Service.HtmlErrorDetails>)
		{
			// errors associated with alternations will come back with their alternation name in ErrorDetails.Data.DefinitionName
			// editableField always has the alternation.VariableName for alternations.

			function IsNameMatch(fromError: string, fromDef: string): boolean
			{
				if (var2AltMap[fromDef] !== undefined)
				{
					return var2AltMap[fromDef].indexOf(fromError) > -1;
				}

				return fromError === fromDef;
			}
			let editableFields = dialogContainer.find('.definitionValues [definitionname]');
			editableFields.each((index:number, elem: Element) =>
			{
				let editableField = $(elem);
				Errors.clear(editableField);
				let defName = editableField.attr('definitionname');
				if (defName && errors)
				{
					for (let i = 0; i < errors.length; i++)
					{
						let ed = errors[i];
						if (ed.Data && IsNameMatch(ed.Data['DefinitionName'], defName))
						{
							Errors.set(editableField, ed.ErrorMessage);
							break;
						}
					}
				}
			});
		}
		let processPreview =
		{
			//#region preview
			preview:	function()
			{
				killTimer();

				let htmlDoc_unchecked	= editorin.getData();
				let htmlDoc				= htmlDoc_unchecked;
				let target				= $(".contentToShow");
				target.empty().append($('<div class="waitingwheel">')
					.append( $('<img src="Images/waiting-wheel-300x300.gif" />') ));

				let ca = editorin.pageState().page.applicationPage("copy");

				Modules.Service.emailPreview(ca, editorin.ModuleId, editorin.LanguageCode, editorin.profile)
				.done(function(emailmessage)
					{
				//		target.empty().append($(emailmessage.BodyAsHtml));
						viewMgr.Attach(emailmessage);
						ApplyErrorsToProfile(emailmessage.Errors);
					})
				.fail(function()
					{
						target.html('<div class="previewError">Error has prevented loading the preview.</div>');
					});
			},
			//#endregion


		};

		function killTimer()
		{
			if (applyTimerID)
			{
				window.clearTimeout(applyTimerID);
				applyTimerID = 0;
			}
			if (dialogContainer)
				dialogContainer.find('[name=apply]').button('disable');
		}

		function _getButtonBar() : JQuery
		{
			function openFile()
			{
				$('<input type="file" accept="application/json">')
				.on
				(	'change',
					function(fevent)
					{
						killTimer();
						let	input		= fevent.target;
						let reader		= new FileReader();

						reader.onload	= function()
						{
							editorin.profile	= JSON.parse(reader.result);
							refresh();
						};
						reader.readAsText((input as HTMLInputElement).files[0]);
					}
				)
				.trigger('click');
			}
			function saveToFile()
			{
				killTimer();
				processPreview.preview();
				let blob		= new Blob([JSON.stringify(editorin.profile)], { type: 'application/json;charset=utf-8' });
				saveAs(blob, 'profile.json', true);	// reminder that saveAs is a var in FileSaver.

			}
			function clear()
			{
				editorin.profile	= <Widget.ProfileSheet.Profile>{};
				editorin.profileName = '';
				refresh();
			}
			function refresh()
			{
				killTimer();

				let editableFields = dialogContainer.find('.definitionValues [definitionname]');
				editableFields.val('');
				editableFields.each((index:number, elem: Element) =>
				{
					let editableField = $(elem);
					let defValue = editorin.profile[editableField.attr('definitionname')];
					if (defValue !== null)
						editableField.val(defValue);
				});
				processPreview.preview();
				dialogContainer.find('.button-bar .title').text(editorin.profileName);
			}
			let container = $('<div class="ui-widget-content button-bar">')
			.append
			( 
				$('<div class="title">').text(editorin.profileName) 
			)
			.append
			(	
				$('<button name="open" >')
				.button
				(	{
						icons:		{ primary: 'ui-icon-folder-open' },
						label:		'Open...',
					}
				)
				.on
				(	'click',
						openFile
				)
			)
			.append
			(	
				$('<button name="save" >')
				.button
				(	{
						icons:		{ primary: 'ui-icon-disk' },
						label:		'Save...',
					}
				)
				.on
				(	'click',
						saveToFile
				)
			)
			.append
			(	
				$('<button name="clear" >')
				.button
				(	{
						icons:		{ primary: 'ui-icon-cancel' },
						label:		'Clear',
					}
				)
				.on
				(	'click',
						clear
				)
			)
			.append
			(	
				$('<button name="apply" >')
				.button
				(	{
						icons:		{ secondary: 'ui-icon-arrow-1-e' },
						label:		'Apply',
						disabled:	true
					}
				)
				.on
				(	'click',
					()=>
					{
						processPreview.preview();
						dialogContainer.find('[name=apply]').button('disable');
					}

				)
			);

			return container;
		}
		function _getProfile() : JQuery
		{
			function definitionValueChange()
			{
				definitionValueEdit.call(this);

				let defName = $(this).attr('definitionname');
				let defval = this.value;

				if (!Object.isNullUndefinedOrEmpty(defval))
					editorin.profile[defName] = defval;
				else
					delete editorin.profile[defName];
			}

			function definitionValueEdit()
			{
				killTimer();

				let self = this;
				dialogContainer.find('[name=apply]').button('enable');
				applyTimerID = window.setTimeout(()=>
				{ 
					let defName = $(self).attr('definitionname');
					let defval = self.value;

					if (!Object.isNullUndefinedOrEmpty(defval))
						editorin.profile[defName] = defval;
					else
						delete editorin.profile[defName];

					processPreview.preview();
					dialogContainer.find('[name=apply]').button('disable');
				}, 10 * 1000);
			}

			function getValidProfileDefNames()
			{
				function addUsedName(name: string)
				{
					if (usedDefNames.indexOf(name) === -1)
						neededDefNames.push(name);
					usedDefNames.push(name);
				}
				let usedDefNames:Array<string> = [];
				let neededDefNames:Array<string> = [];
				for (let i = 0; i < definitionList.length; i++)
				{
					let defName = definitionList[i];
					let def = application.Definitions[defName.toLowerCase()];
					if (!def)
						continue;
					if (def instanceof Definitions.DefinitionList)
					{
						let dl = <Definitions.DefinitionList>def;
						for (let j = 0; j < dl.Definitions.length; j++)
						{
							if (dl.Definitions[j])
								addUsedName(dl.Definitions[j]);
						}
						continue;
					}
					if ((def instanceof Definitions.Alternation) && def.VariableName)
						defName = def.VariableName;
				// These are defensive as its possible the user can go into Source view and change the definition name to one of these.
					if (def instanceof Definitions.Constant ||
						def instanceof Definitions.Schedule)
						continue;

					addUsedName(defName);
				}
				return neededDefNames.sort();
			}


			let rows = UI.Field.collection
			(	getValidProfileDefNames(),
				{
					name:			'emailDefinitions',
					columnWidth:	[ 300, 400, 500 ],
					stripe:			true,
					allowAdd:		false,
					allowDel:		false,
					errorIndicator:	'image',
					populate:		function(i, definitionName) : Widget.UIcontrol_collection.CollectionColumns
					{
						let def = application.Definitions[definitionName.toLowerCase()];
						let valueOptions	= [];
						let makeEditBox		= false;
						let defValue = !_.isNil(editorin.profile[definitionName]) ? editorin.profile[definitionName] : undefined;
						switch (def.$type)
						{
							case 'Parameter':
							case 'Variable':
							{
								var noValOpt = true;

								if (def.hasOwnProperty('ValueOptions'))
								{
									if (def.ValueOptions.length > 0) 
										noValOpt = false;
								}
								if(noValOpt)
								{
//									valueOptions.push(def.Name);
									makeEditBox = true;
								}
								else
								{
									valueOptions = def.ValueOptions.slice();
								}
								break;
							}
// NOTE: Alternations are never passed in. So no testing here.
						}

						if ((defValue === undefined) && valueOptions.length)
							defValue = valueOptions[0];
						if (!_.isNil(defValue))	// allows empty string, but not null or undefined
							editorin.profile[definitionName] = defValue;
						if (defValue === undefined)
							defValue = null;

						let columns = 
							{ columns:
							[
								UI.Field.label
								(	def.Name,
									{
										name: 'defName',
									}
								),
								function()
								{
									let editField: JQuery = null;
									if (makeEditBox)
									{
										editField = UI.Field.text
										(	defValue,
											{
												name:			'definitionValue',
												title:			definitionName,
												required:		true,
												placeholder:	definitionName,
												change:			definitionValueChange
											}
										)
										.on(
											'keypress',
											definitionValueEdit
										);
									}
									else
									{
										editField = UI.Field.select
										(	defValue,
											{
												name:			'definitionValue',
												title:			definitionName,
												required:		true,
												values:			valueOptions,
												placeholder:	definitionName,
												change:			definitionValueChange
											}
										)
										.on(
											'keypress',
											definitionValueEdit
										);
									}
									editField.attr('definitionname', definitionName);
									return editField;
								}()
							]
						};

						return columns;
					}
				}
			);
			return rows;
		}
		definitionsForm =
		{
			columnWidth:	300,
			labelWidth:		0,
			errorIndicator: 'none',
			rows:
			[
				{
					columns: [ _getButtonBar() ]
				},
				{
					columns: [ _getProfile() ]
				}
			]
		};

		const padding = 20;
		let maxWidth = $(window).width() - padding;
		let maxHeight = $(window).height() - $('.statusBar').height() - padding;
		let title = `Email preview for ${editorin.Module.Name} (${Languages.get(editorin.LanguageCode).Name}) in ${editorin.pageState().application.Name}`;
		dialogContainer = $('<div>').addClass('customSizable')
		.append
		(	$('<div>').addClass('container')
			.append(	$('<div class="definitionValues" >')
				.append( UI.Form.create(definitionsForm) )
			)
			.append(	$('<div class="contentToShow" >')
			)
			.append(viewMgr.Render())
		)
		
		.dialog
		(
			{
				modal:			true,
				width:			maxWidth,
				height:			maxHeight,
				position:		{ my: 'center', at: 'center', of: window },
				dialogClass:	'HTMLPreview', // 'no-close HTMLPreview',
				title:  title,
				close:	function(evt)
				{
					viewMgr.Destroy();
					$(this).dialog('close').remove();
				},
				buttons: []
/*
				buttons:
				[
					{
						id:			'buttonTransform',
						icons:		{ primary: 'ui-icon-comment' },
						text:		'Show in Browser',
						showText:	true,
						click:		function()
						{
							processPreview.showwindow();
						}
					},
					{
						icons:		{ primary: 'ui-icon-close' },
						text:		'Done',
						showText:	true,
						click:		function()
						{
							$(this).dialog('close').remove();
							if (cancelCallback) cancelCallback();
						}
					}
				]
*/
			}
		);
/*
		.on
		(	'error',
			function()
			{
				if ($(this).find('[errorID]').length)
					$('#buttonOK').button('disable');
				else
					$('#buttonOK').button('enable');
			}
		);
*/
		dialogContainer.on(
			'sized',
			function()
			{
				maxWidth = $(window).width() - padding;
				maxHeight = $(window).height() - $('.statusBar').height() - padding;
				dialogContainer.dialog('option', 'width', maxWidth);
				dialogContainer.dialog('option', 'height', maxHeight);
			}
		);

		processPreview.preview();		// to create preview in case we have no definitions
		//$('div.definitionValues [name=definitionValue]').trigger('change');
		//$('div.definitionValues [name=definitionValue]').trigger('update');	// if we have only a text box
	}
	//#endregion
}
