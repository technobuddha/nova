namespace Widget.FunctionDefinition
{
	export interface Options extends Widget.FunctionNode.Options
	{
	}

	export interface Widget  extends Widget.FunctionNode.Widget
	{
		options:													Options;

		setValue(definition: Definitions.Definition):				JQueryPromise<void>
		getValue():													Definitions.Definition;
	}

	$.widget
	(	'eliza.functionDefinition',
		$.eliza.functionNode,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element
				.addClass('functionDefinition')
				;
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(definition)
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(definition instanceof Definitions.Definition)
					{
						element.empty()
						.append
						(	$('<div class="ui-icon">').addClass(definition.icon()),
							$('<div class="name definition-color">').attr('definitionType', definition.$type.toSmallCase()).text(definition.Name)
						);

						widget._setOptions( { output: definition.DataType } );

						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a Definition');
				}).promise();
			},
			//#endregion
		}
	);
};

interface JQueryElizaNamespace
{
	functionDefinition(options?: Widget.FunctionDefinition.Options, element?: JQuery): Widget.FunctionDefinition.Widget;
}

interface JQuery
{
	functionDefinition:
	{
		(...args: any[]):													any;
	}
}



