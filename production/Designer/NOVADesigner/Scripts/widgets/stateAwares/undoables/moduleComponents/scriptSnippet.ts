

namespace Widget.ScriptSnippet
{
	const	functionPattern	= '[A-Za-z$_][A-Za-z0-9$_]*';

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		setValue:					(value: ModuleComponents.ScriptSnippet) => JQueryPromise<void>;
		getValue:					() => ModuleComponents.ScriptSnippet;

		edit:						() => void;
	}

	$.widget
	(	'eliza.scriptSnippet',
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

				element
				.attr('type', 'scriptSnippet')
				.data('scriptContent',	String.empty)
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div class="ui-icon eliza-icon-script">')
							.clickable()
							.on('click', () => widget.edit() )
						)
						.append
						(	$('<div name="description">')
							.paragraph
							(	widget._passthroughOptions(
								{ required: true, title: 'Description of the script', label: 'Description', placeholder: 'Description'})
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

				content.children('[name=functionName]').paragraph('option', 'readonly', readonly);
				content.children('[name=description]').paragraph('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(undoable) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let content	= widget._content();

				content.children('[name=description]').paragraph('validate');

				if(!errorMessage)
				{
					let pattern	= new RegExp('^' + functionPattern + '$');
					if(_.isNil(element.data('functionName')) || !pattern.test(element.data('functionName')))
					{
						errorMessage = 'You must supply a legal function name, edit the script to set the function name.';
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:							function(scriptSnippet)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				return $.Deferred<void>(function(defer)
				{
					if(scriptSnippet instanceof ModuleComponents.ScriptSnippet)
					{
						widget._super(scriptSnippet)
						.done
						(	function()
							{
								element
								.data('scriptContent',	scriptSnippet.ScriptContent)
								.data('functionName',	scriptSnippet.FunctionName)
								;

								$.when
								(
									content.children('[name=description]').paragraph('setValue', scriptSnippet.Description)
								)
								.done
								(	function()
									{
										widget._checkIsEditable(false, true);
										widget.validate();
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
						throw new TypeError('setValue must be called with a ScriptSnippet object');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:							function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let content			= widget._content();
				let scriptSnippet	= new ModuleComponents.ScriptSnippet(widget._super());

				scriptSnippet.ScriptContent		= element.data('scriptContent');
				scriptSnippet.FunctionName		= element.data('functionName');
				scriptSnippet.Description		= content.children('[name=description]').paragraph('getValue');

				return scriptSnippet;
			},
			//#endregion
			//#region edit
			edit:							function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let content			= widget._content();
				let scriptContent	= element.data('scriptContent');
				let functionName	= element.data('functionName');
				let description		= content.children('[name=description]').paragraph('getValue');

				Dialogs.form
				(
					{
						custom:			$('<div class="container">')
										.append
										(	$('<div class="comment">')
											.append
											(	$('<span>').text('// '),
												$('<span name="description">').
												paragraph( { required: true, title: 'Description', placeholder: 'Description'}).val(description)
											)
										)
										.append
										(	$('<div class="function">')
											.append
											(	$('<span>').text('function'),
												$('<span name="functionName">')
												.paragraph({ required: true, title: 'Function Name', placeholder: 'Function Name', pattern: functionPattern }).val(functionName),
												$('<span>').text('()')
											)
										)
										.append
										(	$('<div class="brace">')
											.text('{')
										)
										.append( UI.Field.textarea(scriptContent,  { name: 'scriptContent' } )
										)
										.append
										(	$('<div class="brace">')
											.text('}')
										),
						title:			'Custom Script',
						dialogClass:	'scriptSnippetEditor',
						width:			800,
						height:			550,
					}
				)
				.done
				(	function(form)
					{
						widget.do
						(	function()
							{
								element.data('scriptContent',	 form.find('[name=scriptContent]').val());
								element.data('functionName',	form.find('[name=functionName]').val());
								content.children('[name=description]').val(form.find('[name=description]').val());
								element.trigger('update');
							}
						);
						widget.validate();
					}
				);
			},
			//#endregion
		}
	);
}

interface JQuery
{
	scriptSnippet:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'module'):						() => Modules.Module;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.ScriptSnippet;
		//(command: 'value',		value: ModuleComponents.ScriptSnippet):			JQuery;
		(...args: any[]): any;
	}
}

interface JQueryElizaNamespace
{
	scriptSnippet: JQueryUI.Widget;
}