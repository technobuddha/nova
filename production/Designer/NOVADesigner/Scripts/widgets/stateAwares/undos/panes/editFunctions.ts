namespace Widget.EditFunctions
{
	export interface Options	extends Widget.Pane.Options
	{
	}

	export interface Widget		extends Widget.Page.Widget
	{
		options:															Options;
		functionContainer:													Functions.IFunctionContainer;
		definition:															Definitions.Definition;

		_onUpdate(event: JQueryEventObject, ui: any):						void;

		clear():															void;
		validate():															void;
		setValue(dp: Functions.IFunctionContainer):							JQueryPromise<void>;
		getValue():															Functions.IFunctionContainer;
	}

	$.widget
	(	'eliza.editFunctions',
		$.eliza.pane,
		<Widget>
		{
			options:
			<Options>
			{
				title:		'Functions'
			},
			//#region _create
			_create:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element
				.uniqueId()
				.addClass('editFunctions')
				.append
				(	$('<div class="scroll">')
					.append
					(	$('<div class="contents">')
					)
				)
				.on('update',	(event, ui) => widget._onUpdate(event, ui))
				;
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:						function(event, ui)
			{
				let widget		= <Widget>this;

				console.log('update fired');
				widget.validate();
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					new Tools.Button
					(
						{
							icon:		'eliza-icon-save',
							label:		'Save',
							onClick:	() => widget.save(),
							enabled:	() => element.find('[errorID], .error-input, .error-output').length === 0,
						}
					),
					new Tools.Button
					(
						{
							icon:		'ui-icon-trash',
							label:		'Clear',
							onClick:	() => widget.clear(),
							enabled:	true
						}
					)
				] as Array<Tools.Item>;
			},
			//#endregion
			//#region clear
			clear:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let pageState	= widget.pageState;

				element.find('.functionComponent, .functionInserter').remove();
				element.find('.functionDefinition').after($('<div>').functionInserter({ pageState: pageState.proxy }));
				element.find('.functionSpokenAs').functionSpokenAs('option', 'defaultTo', widget.definition.spokenAs()).val(null);
				element.find('.functionRecorded').functionRecorded().val(null);

				widget.validate();
			},
			//#endregion
			//#region validate
			validate:								function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let contents	= element.children('.scroll').children('.contents');
				let nodes		= _.map(contents.find('.functionNode'), (e) => $(e));
				let spokenAs	= widget.definition.spokenAs() as Definitions.SpokenAs;
				let incoming	= widget.definition.DataType;
				let fn			= element.find('.functionComponent').last();

				if(fn.length)
					spokenAs	= (fn.val() as Functions.Function).spokenAs();

				element.find('.functionSpokenAs').functionSpokenAs('option', 'defaultTo', spokenAs);

				_.each
				(	nodes,
					function(node, index)
					{
						if(index < nodes.length-1)
						{
							let next		= nodes[index + 1];
							let myInput		= node.functionNode('option', 'input');
							let myOutput	= node.functionNode('option', 'output');
							let input		= next.functionNode('option', 'input');

							node.functionNode('option', 'incoming', incoming);

							if(next.is('.functionSpokenAs'))
							{
								let accepts	= next.functionSpokenAs('option', 'accepts');

								if(accepts.includes(myOutput))
								{
									input	= myOutput;
									next.functionSpokenAs('option', 'input', myOutput);
								}
								else
								{
									input	= accepts[0];
									next.functionSpokenAs('option', 'input', input);
								}

								next.toggleClass('error-input', myOutput !== input);
							}
							else
							if(next.is('.functionEmailed'))
							{
								next.functionEmailed('option', 'input', myOutput);
								input = myOutput;
							}

							if(index > 0)
							{
								let prev		= nodes[index - 1];
								let output		= prev.functionNode('option', 'output');

								node
								.toggleClass('error-input',  myInput  !== output)
								.toggleClass('error-output', myOutput !== input)
								;
							}

							incoming	= myOutput;
						}
					}
				);

				element.closest('.pane').pane('toolbar');
			},
			//#endregion
			//#region setValue
			setValue:								function(fc)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let pageState	= widget.pageState;
				let application	= pageState.application;
				let contents	= element.children('.scroll').children('.contents');;

				return $.Deferred<void>(function(defer)
				{
					if(_.isObjectLike(fc) && 'Functions' in fc)
					{
						widget.functionContainer= fc;
						var definition			= widget.definition	= application.Definitions[fc.Definition.toLowerCase()];
						let spokenAs			= definition.spokenAs();
						let type				= definition.DataType;

						contents.append($('<div>').functionDefinition( { pageState: pageState.proxy }).val(widget.definition));

						_.each
						(	fc.Functions,
							function(fn)
							{
								let	fc:	JQuery;

								contents.append
								(	$('<div>').functionInserter( { pageState: pageState.proxy } ),
									fc = $('<div>').functionComponent( { incoming: type, pageState: pageState.proxy }).val(fn)
								)

								type	= fc.functionComponent('option', 'output');
							}
						);

						if (pageState.application instanceof Applications.EmailApplication)
						{
							contents.append
							(	$('<div>').functionInserter( { pageState: pageState.proxy } ),
								$('<div>').functionEmailed( { pageState: pageState.proxy } )
							)
						}
						else
						if
						(	(definition instanceof Definitions.Alternation)
						||	(definition instanceof Definitions.Variable)
						||	(definition instanceof Definitions.Constant)
						)
						{
							var speakable	= definition as Definitions.ISpeakable;

							contents.append
							(	$('<div>').functionInserter( { pageState: pageState.proxy } ),
								$('<div>').functionRecorded( { pageState: pageState.proxy } ).val(fc.SpokenAs)
							)
						}
						else
						{
							contents.append
							(	$('<div>').functionInserter( { pageState: pageState.proxy } ),
								$('<div>').functionSpokenAs( { defaultTo: spokenAs, pageState: pageState.proxy } ).val(fc.SpokenAs)
							)
						}

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a FunctionComponent');
				}).promise();
			},
			//#endregion
			//#region getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let fc		= widget.functionContainer;
				let spoken	= element.find('.functionSpokenAs, .functionRecorded').val();

				fc.Functions	= _.map(element.find('.functionComponent'), (f) => $(f).functionComponent('getValue') as Functions.Function);
				fc.SpokenAs		= Object.isNullUndefinedOrWhitespace(spoken) ? null : spoken;

				return fc;
			},
			//#endregion
		}
	);

}

interface JQueryElizaNamespace
{
	editFunctions(options?: Widget.EditFunctions.Options, element?: JQuery): Widget.EditFunctions.Widget;
}

interface JQuery
{
	editFunctions(...args: any[]):		any;
}

