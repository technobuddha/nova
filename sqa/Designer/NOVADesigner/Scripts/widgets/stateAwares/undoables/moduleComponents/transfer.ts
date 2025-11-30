namespace Widget.Transfer
{
	//#region _transferTypes
	let _transferTypes		=
	{
		'TRANSFER':				'Transfer',
		'TRANSFER_WHISPER':		'Transfer with Whisper',
		'TRANSFER_INTERACTIVE':	'Interactive Transfer',
		'TRANSFER_LIVEAGENT':	'Live Agent',
	};
	//#endregion

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		_configureTransferType:		() => void;

		setValue:					(value: ModuleComponents.Transfer) => JQueryPromise<void>;
		getValue:					() => ModuleComponents.Transfer;
	}

	$.widget
	(	'eliza.transfer',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				'prompts':			true,
				'options':			true,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.attr('type',				'transfer')
				.attr('transferType',		'TRANSFER')
				.data('callerID',			ModuleComponents.Transfer.defaultCallerID())
				.data('whisperLoopCount',	ModuleComponents.Transfer.defaultWhisperLoopCount)
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div name="transferLabel">')
							.transferLabel
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: true, title: 'Transfer Label', placeholder: 'Transfer Label' }
								)
							)
						)
						.append
						(	$('<div name="transferType">')
							.dropdown
							(	$.extend
								(	widget._passthroughOptions(),
									{ choices: _transferTypes, title: 'Transfer Type', placeholder: 'Transfer Type' }
								)
							)
							.on('update', () => widget._configureTransferType())
						)
						.append
						(	$('<div name="liveAgentApplication">')
							.paragraph
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: false, title: 'Live Agent Application', placeholder: 'Application' }
								)
							)
						)
						.append
						(	$('<div name="transferNumber">')
							.promptList
							(	$.extend
								(	widget._passthroughOptions(),
									{
										required:			true,
										title:				'Transfer Number',
										placeholder:		'Transfer Number',
										question:			false,
										variable:			false,
										alternation:		false,
										definitionList:		false,
										markable:			false
									}
								)
							)
						)
						.append
						(	$('<div name="intro">')
							.promptList
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: true, title: 'Intro', placeholder: 'Intro' }
								)
							)
						)
						.append
						(	$('<div name="music">')
							.promptList
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: true, title: 'Music', placeholder: 'Music' }
								)
							)
						)
						.append
						(	$('<div name="ivrNavigation">')
							.promptList
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: false, title: 'IVR Navigation', placeholder: 'IVR Navigation' }
								)
							)
						)
						.append
						(	$('<div name="whisper">')
							.promptList
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: false, title: 'Whisper', placeholder: 'Whisper' }
								)
							)
						)
						.append
						(	$('<div name="presence">')
							.promptList
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: false, title: 'Presence', placeholder: 'Presence' }
								)
							)
						)
						.append
						(	$('<div name="postAccept">')
							.promptList
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: false, title: 'Post Accept', placeholder: 'Post Accept' }
								)
							)
						)
					)
				)
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				widget._super(readonly);

				content.children('[name=transferLabel]').transferLabel('option', 'readonly', readonly),
				content.children('[name=transferType]').dropdown('option', 'readonly', readonly);
				content.children('[name=liveAgentApplication]').paragraph('option', 'readonly', readonly);
				content.children('[name=transferNumber]').promptList('option', 'readonly', readonly);
				content.children('[name=intro]').promptList('option', 'readonly', readonly);
				content.children('[name=music]').promptList('option', 'readonly', readonly);
				content.children('[name=ivrNavigation]').promptList('option', 'readonly', readonly);
				content.children('[name=whisper]').promptList('option', 'readonly', readonly);
				content.children('[name=presence]').promptList('option', 'readonly', readonly);
				content.children('[name=postAccept]').promptList('option', 'readonly', readonly);
			},
			//#endregion
			//#region _configureTransferType
			_configureTransferType:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				let transferType	= content.children('[name=transferType]').dropdown('getValue');
				element.attr('transferType', transferType);

				switch(transferType)
				{
					case 'TRANSFER':
					{
						content.children('[name=liveAgentApplication]').paragraph('option', 'required', false);
						content.children('[name=intro]').promptList('option', 'required', true);
						content.children('[name=music]').promptList('option', 'required', true);
						content.children('[name=ivrNavigation]').promptList('option', 'required', false);
						content.children('[name=whisper]').promptList('option', 'required', false);
						content.children('[name=presence]').promptList('option', 'required', false);
						content.children('[name=postAccept]').promptList('option', 'required', false);
						break;
					}

					case 'TRANSFER_WHISPER':
					{
						content.children('[name=liveAgentApplication]').paragraph('option', 'required', false);
						content.children('[name=intro]').promptList('option', 'required', true);
						content.children('[name=music]').promptList('option', 'required', true);
						content.children('[name=ivrNavigation]').promptList('option', 'required', false);
						content.children('[name=whisper]').promptList('option', 'required', true);
						content.children('[name=presence]').promptList('option', 'required', false);
						content.children('[name=postAccept]').promptList('option', 'required', false);
						break;
					}

					case 'TRANSFER_INTERACTIVE':
					{
						content.children('[name=liveAgentApplication]').paragraph('option', 'required', false);
						content.children('[name=intro]').promptList('option', 'required', true);
						content.children('[name=music]').promptList('option', 'required', true);
						content.children('[name=ivrNavigation]').promptList('option', 'required', false);
						content.children('[name=whisper]').promptList('option', 'required', true);
						content.children('[name=presence]').promptList('option', 'required', true);
						content.children('[name=postAccept]').promptList('option', 'required', true);
						break;
					}

					case 'TRANSFER_LIVEAGENT':
					{
						content.children('[name=liveAgentApplication]').paragraph('option', 'required', true);
						content.children('[name=intro]').promptList('option', 'required', true);
						content.children('[name=music]').promptList('option', 'required', true);
						content.children('[name=ivrNavigation]').promptList('option', 'required', false);
						content.children('[name=whisper]').promptList('option', 'required', true);
						content.children('[name=presence]').promptList('option', 'required', true);
						content.children('[name=postAccept]').promptList('option', 'required', true);
						break;
					}
				}

				widget.validate();
			},
			//#endregion
			//#region override(moduleComponent) optionsDialog
			optionsDialog:				function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let content			= widget._content();
				let transferType	= content.find('[name=transferType]').val();
				let rows			= [];

				if
				(	transferType === 'TRANSFER_INTERACTIVE'
				||	transferType === 'TRANSFER_LIVEAGENT'
				)
				{
					rows.push
					(
						{
							label:		'Whisper Loop Count (0 for unlimited)',
							columns:
							[
								$('<span name="whisperLoopCount">')
								.inputEditor
								(
									{
										type:			'integer',
										required:		true,
										min:			0,
										title:			'Whisper Loop Count',
										placeholder:	'Whisper Loop Count',
										pageState:		widget.pageState.proxy
									}
								)
								.val(element.data('whisperLoopCount'))
							]
						}
					);
				}

				rows.push
				(
					{
						label:		'Caller ID',
						columns:
						[
							$('<span name="callerID" required="required" title="Caller ID">')
							.promptList
							(
								{
									required:			true,
									title:				'Caller ID',
									placeholder:		'Caller ID',
									markable:			false,
									question:			false,
									variable:			false,
									alternation:		false,
									definitionList:		false,
									pageState:			widget.pageState.proxy,
								}
							)
							.val(element.data('callerID'))
						]
					}
				);

				Dialogs.form
				(
					{
						title:		element.find('[name=transferLabel]').val().toUpperCase(),
						form:
						{
							labelWidth:		250,
							columnWidth:	250,
							rows:			rows
						}
					}
				)
				.done
				(	function(form)
					{
						if (widget.isEditable)
						{
							if(transferType === 'TRANSFER_INTERACTIVE' || transferType === 'TRANSFER_LIVEAGENT')
								element.data('whisperLoopCount', form.find('[name=whisperLoopCount]').val());
							element.data('callerID', form.find('[name=callerID]').val());
							element.closest('.pane').pane('option', 'dirty', true);
						}
					}
				);
			},
			//#endregion
			//#region override(moduleComponent) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				content.children('[name=transferLabel]').transferLabel('validate');
				content.children('[name=transferType]').dropdown('validate');
				content.children('[name=transferNumber]').promptList('validate');
				content.children('[name=intro]').promptList('validate');
				content.children('[name=music]').promptList('validate');
				content.children('[name=ivrNavigation]').promptList('validate');
				content.children('[name=whisper]').promptList('validate');
				content.children('[name=presence]').promptList('validate');
				content.children('[name=postAccept]').promptList('validate');

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(moduleComponent) setValue
			setValue:							function(transfer)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				return $.Deferred<void>(function(defer)
				{
					if(transfer instanceof ModuleComponents.Transfer)
					{
						widget._super(transfer)
						.done
						(	function()
							{
								element
								.data('callerID',			transfer.CallerID)
								.data('whisperLoopCount',	transfer.WhisperLoopCount)
								;

								$.when
								(
									content.children('[name=transferLabel]').transferLabel('setValue', transfer.TransferLabel),
									content.children('[name=transferType]').dropdown('setValue', transfer.TransferType),
									content.children('[name=transferNumber]').promptList('setValue', transfer.TransferNumber),
									content.children('[name=intro]').promptList('setValue', transfer.Intro),
									content.children('[name=music]').promptList('setValue', transfer.Music),
									content.children('[name=ivrNavigation]').promptList('setValue', transfer.IvrNavigation),
									content.children('[name=whisper]').promptList('setValue', transfer.Whisper),
									content.children('[name=presence]').promptList('setValue', transfer.Presence),
									content.children('[name=postAccept]').promptList('setValue', transfer.PostAccept),
									content.children('[name=liveAgentApplication]').paragraph('setValue', transfer.LiveAgentApplication)
								)
								.done
								(	function()
									{
										widget._checkIsEditable(false, true);
										widget._configureTransferType();
										defer.resolve();
									}
								)
								.fail(defer.reject)
								;
							}
						)
						.fail(defer.reject)
						;
					}
					else
						throw new TypeError('setValue must be called with a Transfer object');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:							function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let content		= widget._content();
				let transfer	= new ModuleComponents.Transfer(widget._super());

				transfer.CallerID				= element.data('callerID');
				transfer.WhisperLoopCount		= element.data('whisperLoopCount');
				transfer.TransferLabel			= content.children('[name=transferLabel]').transferLabel('getValue');
				transfer.TransferType			= content.children('[name=transferType]').dropdown('getValue');
				transfer.LiveAgentApplication	= content.children('[name=liveAgentApplication]').paragraph('getValue');
				transfer.TransferNumber			= content.children('[name=transferNumber]').promptList('getValue');
				transfer.Intro					= content.children('[name=intro]').promptList('getValue');
				transfer.Music					= content.children('[name=music]').promptList('getValue');
				transfer.IvrNavigation			= content.children('[name=ivrNavigation]').promptList('getValue');
				transfer.Whisper				= content.children('[name=whisper]').promptList('getValue');
				transfer.Presence				= content.children('[name=presence]').promptList('getValue');
				transfer.PostAccept				= content.children('[name=postAccept]').promptList('getValue');

				return transfer;
			},
			//#endregion
		}
	);
}

interface JQuery
{
	transfer:
	{
		(...args: any[]): any;
	}
}

interface JQueryElizaNamespace
{
	transfer(options?: Widget.Transfer.Options, element?: JQuery): Widget.Transfer.Widget;
}

