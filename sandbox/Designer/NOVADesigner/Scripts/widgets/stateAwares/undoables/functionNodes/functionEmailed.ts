namespace Widget.FunctionEmailed
{
	export interface Options extends Widget.FunctionNode.Options
	{
	}

	export interface Widget  extends Widget.FunctionNode.Widget
	{
		options:													Options;
	}

	$.widget
	(	'eliza.functionEmailed',
		$.eliza.functionNode,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				input:		'String',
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
				.addClass('functionEmailed')
				.append
				(	$('<div class="ui-icon eliza-icon-email">'),
					$('<div name="function">').text('Shown in the email'),
					$('<div class="input">').text(options.input)
				)
				;
			},
			//#endregion
		}
	);
};

interface JQueryElizaNamespace
{
	functionEmailed(options?: Widget.FunctionEmailed.Options, element?: JQuery): Widget.FunctionEmailed.Widget;
}

interface JQuery
{
	functionEmailed:
	{
		(...args: any[]):													any;
	}
}



