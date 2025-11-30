namespace Widget.GoTo
{
	import Value = ModuleComponents.GoTo;

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		setValue(value: Value):		JQueryPromise<void>;
		getValue():					Value;
	}

	$.widget
	(	'eliza.goto',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				if(widget.pageState)
				{
					widget.pageState
					.on
					(	'MODULE:deleting',
						function(moduleID)
						{
							let goto	= widget.getValue();

							if(goto.Target && goto.Target.Reference === moduleID)
							{
								goto.Target	= null;
								widget.setValue(goto);
								element.trigger('update');
							}
						}
					)
					.on
					(	'MODULE:renamed',
						function(moduleID, oldName, newName)
						{
							let	reference	= element.find('[name=reference]');
							if(reference.text().trim() === oldName)
								reference.text(newName);
						}
					)
				}

				element
				.attr('type', 'goto')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div name="reference">')
							.on('mousedown mouseup click', (event) => event.stopPropagation())
							.dropdown
							(
								{
									choices:			function()
									{
										let references	= new Array<[string, string]>();
										let application	= widget.pageState.application;

										if(application instanceof Applications.SpeechApplication)
										{
											references.push(['ID:' + application.Inbound.Reference,		application.Inbound.Name]);
											references.push(['ID:' + application.Outbound.Reference,	application.Outbound.Name]);
											_.each(application.Modules, (reference) => references.push(['ID:' + reference.Reference, reference.Name]));
										}
										else
										if(application instanceof Applications.SmsApplication)
										{
											_.each(application.Modules, (reference) => references.push(['ID:' + reference.Reference, reference.Name]));
										}
										else
										if(application instanceof Applications.EmailApplication)
										{
											_.each(application.Modules, (reference) => references.push(['ID:' + reference.Reference, reference.Name]));
										}

										return references.length ? _.fromPairs(_.sortBy(references, (reference) => reference[1].toLowerCase())) : null;
									},
									title:				'Module',
									placeholder:		'Module',
									showMatchesOnly:	false,
									required:			true,
								}
							)
						)
						.on
						(	'click',
							function()
							{
								let reference = element.find('[name=reference]').dropdown('getValue');

								if(reference)
									widget.pageState.page.applicationPage('activateModule', reference.substr(3));
							}
						)
					)
				)
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:				function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(readonly);

				widget._content().children('[name=reference]').dropdown('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(undoable) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._content().children('.details').children('[name=reference]').dropdown('validate');

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:							function(goto)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					if(goto instanceof ModuleComponents.GoTo)
					{
						widget._super(goto)
						.done
						(	function()
							{
								let content	= widget._content();

								$.when
								(
									content.children('[name=reference]').dropdown('setValue', goto.Target && goto.Target.Reference ? 'ID:' + goto.Target.Reference : null)
								)
								.done
								(	function()
									{
										widget._checkIsEditable(false, true);
										widget.validate();
										defer.resolve();
									}
								)
								.fail(defer.reject);
							}
						)
						.fail(defer.reject)
						;
					}
					else
						throw new TypeError('setValue must be called with an argument type of ModuleComponents.GoTo');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:							function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= widget.pageState.application;
				let content		= widget._content();
				let goto		= new ModuleComponents.GoTo(widget._super());

				let	reference			= content.children('[name=reference]').dropdown('getValue');
				if(reference)
				{
					reference	= +reference.substr(3);
					goto.Target				= new ModuleReferences.ModuleReference();
					goto.Target.Reference	= reference ? +reference : null;
					goto.Target.Name		= content.children('[name=reference]').text();
					goto.Target.Type		= 'module';
				}
				else
					goto.Target				= null;

				return goto;
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	goto(options?: Widget.GoTo.Options, element?: JQuery): Widget.GoTo.Widget
}

interface JQuery
{
	goto:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'module'):						() => Modules.Module;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.Note;
		//(command: 'value',		value: ModuleComponents.Note):			JQuery;
		(...args: any[]): any;
	}
}
