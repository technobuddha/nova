namespace Widget.FunctionComponent
{
	export interface Options extends Widget.FunctionNode.Options
	{
	}

	export interface Widget  extends Widget.FunctionNode.Widget
	{
		options:														Options;
		defaultElement:													string;

		_onUpdate(event: JQueryEventObject, ui: any):					void;
		_onCloseClick(event: JQueryEventObject, ui: any):				void;
		_render(fn: Functions.Function):								JQuery[];

		setValue(fn: Functions.Function):								JQueryPromise<void>
		getValue():														Functions.Function;
	}

	$.widget
	(	'eliza.functionComponent',
		$.eliza.functionNode,
		<Widget>
		{
			//#region options
			_setOption:							function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(key, value);

				if(key === 'incoming')
					widget._render(widget.getValue());
			},
			//#endregion
			//#region _create
			defaultElement:								'<div>',
			_create:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element
				.addClass('functionComponent')
				.on('update',	(event, ui) => widget._onUpdate(event, ui))
				;
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:									function(event, ui)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let fn			= widget.getValue();
				let operation	= Functions.operations[fn.Operation];
				if (operation)
				{
					let procedure = operation.procedures[fn.Procedure];
					if (!procedure)	// when the operation is switched and update occurs, we don't know the procedure yet
						procedure = operation.procedures[_.first(_.keys(operation.availableProcedures(options.incoming, widget.pageState.application)))];
					widget._setOptions({ input: procedure && procedure.input, output: procedure && procedure.output });

					let next = element.next();
					while (next.length > 0 && !next.hasClass('functionNode')) next = next.next();
					if (next.length > 0)
						next.functionNode('option', 'incoming', procedure && procedure.output);
				}
				widget._render(fn);
				widget.validate();
			},
			//#endregion
			//#region _onCloseClick
			_onCloseClick:								function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let next	= element.next();

				while(next.length > 0 && !next.hasClass('functionInserter'))
					next = next.next();

				if(next.length > 0)
					next.functionInserter('removeBefore');
			},
			//#endregion
			//#region _renderArguments
			_render:							function(fn)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let pageState	= widget.pageState;
				let available: StringDictionary<string>= null;
				let procedure: Functions.Procedure = null;
				let operation	= fn && Functions.operations[fn.Operation];	// fn.Operation = "" when showing error
				if (operation)
				{
					available = operation.availableProcedures(options.incoming, pageState.application);
					procedure = _.defaultTo(available[fn.Procedure] && operation.procedures[fn.Procedure],
						operation.procedures[_.first(_.keys(available))]
					);
				}
				if (procedure)
				{
					element.empty()
						.append($('<div class="ui-icon eliza-icon-function">'),
							$('<div class="input">').text(procedure.input),
							$('<div class="output">').text(procedure.output),
							$('<div class="name" name="operation">')
							.dropdown
							(
								{
									choices: Functions.availableOperations(options.incoming, pageState.application),
									resetValue: false,
									pageState: pageState.proxy
								}
							).val(fn.Operation),
							$('<div class="name" name="procedure">')
							.dropdown
							(
								{
									choices: available,
									pageState: pageState.proxy
								}
							).val(procedure.name),
							_.map(procedure.arguments,
								function(argument, i)
								{
									let e = $();

									if (argument.before)
										e = e.add($('<div class="before">').text(argument.before));
									let container = null;
									switch (argument.type)
									{
									case 'Integer':
									{
										container = $('<div name="argument">')
											.inputEditor
											(
												{
													type: 'integer',
													min: argument.min,
													max: argument.max,
													required: true,
													pageState: pageState.proxy
												}
											);

										if (fn.Arguments && fn.Arguments.length > i)
											container.text(_.defaultTo(fn.Arguments[i], String.empty)).inputEditor('validate');
										break;
									}

									case 'Choice':
									{
										container = $('<div name="argument">')
											.dropdown
											(
												{
													choices: argument.choices,
													required: true,
													pageState: pageState.proxy
												}
											);
										if (fn.Arguments && fn.Arguments.length > i)
											container.val(fn.Arguments[i]).dropdown('validate');
										break;
									}
									}
									if (container)
										e = e.add(container);


									if (argument.after)
										e = e.add($('<div class="after">').text(argument.after));

									return e;
								}
							),
							$('<div class="close">').text('Ⓧ')
							.on('click', (event, ui) => widget._onCloseClick(event, ui))
						);
					widget._setOptions( { input: procedure.input, output: procedure.output } );
				}
				else
				{
					element.empty()
						.append($('<div class="ui-icon eliza-icon-function">'),
							$('<div class="input">').text(options.incoming),
							$('<div class="output">').text('unknown'),
							$('<div class="name" name="operation">')
								.text('There are no choices available for this data type.'),
							$('<div class="close">').text('Ⓧ')
							.on('click', (event, ui) => widget._onCloseClick(event, ui))
						);
				}

			},
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(fn)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let pageState	= widget.pageState;

				return $.Deferred<void>(function(defer)
				{
					if(fn instanceof Functions.Function)
					{
						widget._render(fn);
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a Function');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return new Functions.Function
				(
					{
						Operation:  _.defaultTo(element.find('[name=operation]').val(), ''),
						Procedure:	_.defaultTo(element.find('[name=procedure]').val(), ''),
						Arguments:	_.map(element.find('[name=argument]'), (a) => $(a).val())
					}
				);
			},
			//#endregion
		}
	);
};

interface JQueryElizaNamespace
{
	functionComponent(options?: Widget.FunctionComponent.Options, element?: JQuery): Widget.FunctionComponent.Widget;
}

interface JQuery
{
	functionComponent:
	{
		(...args: any[]):													any;
	}
}



