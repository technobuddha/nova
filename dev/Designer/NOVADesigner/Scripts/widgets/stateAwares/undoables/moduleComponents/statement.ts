namespace Widget.Statement
{
	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		setValue:					(value: ModuleComponents.Statement) => JQueryPromise<void>;
		getValue:					() => ModuleComponents.Statement;
	}

	$.widget
	(	'eliza.statement',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				'prompts':			true,
			},
			//#endregion
			//#region _create
			_create:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				let application	= widget.pageState.application;

				element
				.attr('type', 'statement')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div name="tags">')
							.tags
							(	$.extend
								(	widget._passthroughOptions(),
									{ maxLength: 150 }
								)
							),
							$('<div name="statementLabel">')
							.statementLabel( widget._passthroughOptions( { required: (application instanceof Applications.SmsApplication), title: 'Statement Label', placeholder: 'Statement Label' } ) ),
							$('<div name="prompts">')
							.promptList( widget._passthroughOptions( { required: true, title: 'Prompts', placeholder: 'Prompts' } ) )
						)
					)
				)
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:								function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				widget._super(readonly);

				content.children('[name=statementLabel]').statementLabel('option', 'readonly', readonly);
				content.children('[name=tags]').tags('option', 'readonly', readonly);
				content.children('[name=prompts]').promptList('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(undoable) validate
			validate:									function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				content.children('[name=statementLabel]').statementLabel('validate');
				content.children('[name=tags]').tags('validate');
				content.children('[name=prompts]').promptList('validate');

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:									function(statement)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				return $.Deferred<void>(function(defer)
				{
					if(statement instanceof ModuleComponents.Statement)
					{
						widget._super(statement)
						.done
						(	function()
							{
								$.when
								(
									content.children('[name=statementLabel]').statementLabel('setValue', statement.StatementLabel),
									content.children('[name=tags]').tags('setValue', statement.Tags),
									content.children('[name=prompts]').promptList('setValue', statement.Prompts)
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
						throw new TypeError('setValue must be called with a Statement object');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let content		= widget._content();
				let statement	= new ModuleComponents.Statement(widget._super());

				statement.StatementLabel	= content.children('[name=statementLabel]').statementLabel('getValue');
				statement.Tags				= content.children('[name=tags]').tags('getValue');
				statement.Prompts			= content.children('[name=prompts]').promptList('getValue');

				return statement;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	statement(options?: Widget.Statement.Options, element?: JQuery): Widget.Statement.Widget;
}

interface JQuery
{
	statement:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'module'):						() => Modules.Module;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.Statement;
		//(command: 'value',		value: ModuleComponents.Statement):			JQuery;
		(...args: any[]): any;
	}
}

