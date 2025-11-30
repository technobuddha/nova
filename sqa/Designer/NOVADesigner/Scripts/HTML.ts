namespace HTML
{
	let _nextEditorId	= 0;

	//#region dynamicContent
	export function dynamicContent(object, options)
	{
		object	= $.extend( { $type: 'ModuleCase', When: [] },	object );
		options	= $.extend
		(
			//#region base options
			{
				assemblyComponentInserter:			false,
				componentMenu:
				{
					'conditionBlock':	{ 'select':	false,	'clipboard':	false,	'move':		false,	'insert':	true,	'delete':	true,	'transform':	true,	'prompts':		false,	'options':	false	},
					'otherwise':		{ 'select':	false,	'clipboard':	false,	'move':		false,	'insert':	true,	'delete':	true,	'transform':	false,	'prompts':		false,	'options':	false	},
					'moduleCase':		{ 'select':	false,	'clipboard':	false,	'move':		false,	'insert':	false,	'delete':	false,	'transform':	false,	'prompts':		false,	'options':	false	},
					'htmlContent':		{ 'select':	false,	'clipboard':	false,	'move':		false,	'insert':	false,	'delete':	false,	'transform':	false,	'prompts':		false,	'options':	false	}
				},
				populate:
				{
					conditionBlock:
					{
						$type:			'ConditionBlock',
						Condition:
						{
							$type:				'ConditionExpression',
							ConditionVariable:	null,
							ConditionOperator:	'IS',
							ConditionValues:	[]
						},
						ConditionContents:
						[
							{
								$type:			ModuleComponents.HtmlContent.$type,
								Title:			'This is some HTML content',
								HTML:			'<span style="color: green">H</span><span style="color: blue">T</span><span style="color: red">M</span><span style="color: orange">L</span>'
							}
						]
					},
					otherwise:
					{
						$type:			'Otherwise',
						Components:
						[
							{
								$type:			ModuleComponents.HtmlContent.$type,
								Title:			'Otherwise, this is some HTML content',
								HTML:			'<span style="color: green">H</span><span style="color: blue">T</span><span style="color: red">M</span><span style="color: orange">L</span>'
							}
						]
					}
				}
			},
			//#endregion
			options,
			//#region overriding options
			{
				moduleType:		'HTMLDynamicContent',
				edId:			_nextEditorId++
			}
			//#endregion
		);
		let moduleCase;

		$('#' + options.dyncontId)
		.append
		(	$('<div class="modulePane">').pane()
			.append(moduleCase = ModuleComponents.deserialize(object).widget(options))
		);
		let config					= { removePlugins: 'elizadyncontent' };

		CKEDITOR.disableAutoInline	= true;
		$('.htmlEditContent').each
		(	function(index, eddiv)
			{
				let myid		= eddiv.id;
				let editorDyn	= <any>CKEDITOR.inline(myid, config);

				editorDyn.noEventPropagation = true;
				$(editorDyn.element.$).on
				(	'click',
					function()
					{
						let toolbar = $('#cke_'+editorDyn.element.$.id);

						$(toolbar).css('z-index', 120);
					}
				);
			// needed for widgets:
				editorDyn.pageState				= options.pageState;
				let application					= options.pageState.application;
				editorDyn.profile	= { };
				editorDyn.Definitions			= application.Definitions;
//				editorDyn.application			= application;				//!!OBSOLETE
			}
		);
		return moduleCase;
	}
	//#endregion
	//#region dynamicContentDlg
	export function dynamicContentDlg(object, options, onOK, onCancel)
	{
		object	= $.extend( { $type: 'ModuleCase', When: [] },	object );
		options	= $.extend
		(
			//#region base options
			{
				assemblyComponentInserter:			false,
				componentMenu:
				{
					'conditionBlock':	{ 'select':	false,	'clipboard':	false,	'move':		false,	'insert':	true,	'delete':	true,	'transform':	true,	'prompts':		false	},
					'otherwise':		{ 'select':	false,	'clipboard':	false,	'move':		false,	'insert':	true,	'delete':	true,	'transform':	false,	'prompts':		false	},
					'moduleCase':		{ 'select':	false,	'clipboard':	false,	'move':		false,	'insert':	false,	'delete':	false,	'transform':	false,	'prompts':		false	},
					'htmlContent':		{ 'select':	false,	'clipboard':	false,	'move':		false,	'insert':	false,	'delete':	false,	'transform':	false,	'prompts':		false	}
				},
				populate:
				{
					conditionBlock:
					{
						$type:			'ConditionBlock',
						Condition:
						{
							$type:				'ConditionExpression',
							ConditionVariable:	null,
							ConditionOperator:	'IS',
							ConditionValues:	[]
						},
						ConditionContents:
						[
							{
								$type:			'HTMLContent',
								Title:			'This is some HTML content',
								HTML:			'<span style="color: green">H</span><span style="color: blue">T</span><span style="color: red">M</span><span style="color: orange">L</span>'
							}
						]
					},
					otherwise:
					{
						$type:			'Otherwise',
						Components:
						[
							{
								$type:			'HTMLContent',
								Title:			'Otherwise, this is some HTML content',
								HTML:			'<span style="color: green">H</span><span style="color: blue">T</span><span style="color: red">M</span><span style="color: orange">L</span>'
							}
						]
					}
				}
			},
			//#endregion
			options,
			//#region overriding options
			{
				moduleType:		'HTMLDynamicContent'
			}
			//#endregion
		);
		let moduleCase;

		$('<div title="Dynamic Content">')
		.append
		(	$('<div class="modulePane">')
			.pane()
			.append( moduleCase = ModuleComponents.deserialize(object).widget(options)  )
		)
		.dialog
		(
			{
				modal:			true,
				width:			960,
				dialogClass:	'no-close',
				buttons:
				[
					{
						id:				'buttonOK',
						icons:			{ primary: 'ui-icon-check' },
						showText:		false,
						click:			function()
						{
							if(onOK) onOK( moduleCase.moduleComponent('getValue') );
							$(this).dialog('close').dialog('destroy').remove();
						}
					},
					{
						icons:		{ primary: 'ui-icon-close' },
						showText:	false,
						click:		function()
						{
							if(onCancel)	onCancel($(this));
							$(this).dialog('close').dialog('destroy').remove();
						}
					}
				]
			}
		)
		.on
		(	'errorChange',
			function()
			{
				if($(this).find('[errorID]').length)
					$('#buttonOK').button('disable');
				else
					$('#buttonOK').button('enable');
			}
		)
		.focus();
	}
	//#endregion
}
