namespace Widget.FunctionNode
{
	export interface Options	extends Widget.Undoable.Options
	{
		incoming?:													Definitions.DataType;
		input?:														Definitions.DataType;
		output?:													Definitions.DataType;
	}

	export interface Widget		 extends Widget.Undoable.Widget
	{
		options:													Options;
		defaultElement:												string;
	}

	$.widget
	(	'eliza.functionNode',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{

				input:		null,
				output:		null,
			},
			_setOption:									function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(key, value);

				if(key === 'input')
				{
					if(_.isNil(value))
						element.children('.input').remove();
					else
					if(element.children('.input').length)
						element.children('.input').text(Definitions.dataTypeLegend[value]);
					else
						element.append( $('<div class="input">').text(Definitions.dataTypeLegend[value]) );
				}
				else
				if(key === 'output')
				{
					if(_.isNil(value))
						element.children('.output').remove();
					else
					if(element.children('.output').length)
						element.children('.output').text(Definitions.dataTypeLegend[value]);
					else
						element.append( $('<div class="output">').text(Definitions.dataTypeLegend[value]) );
				}
			},
			//#endregion
			//#region _create
			defaultElement:				'<div>',
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('functionNode')
				.append
				(	options.input	? $('<div class="input">').text(Definitions.dataTypeLegend[options.input])		: null,
					options.output	? $('<div class="output">').text(Definitions.dataTypeLegend[options.output])	: null
				)
				;
			},
			//#endregion
		}
	);
};

interface JQueryElizaNamespace
{
	functionNode(options?: Widget.FunctionNode.Options, element?: JQuery): Widget.FunctionNode.Widget;
}

interface JQuery
{
	functionNode:
	{
		(...args: any[]):													any;
	}
}
