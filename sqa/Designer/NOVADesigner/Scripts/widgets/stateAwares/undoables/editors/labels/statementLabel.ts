namespace Widget.StatementLabel
{
	export interface Options	extends Widget.Label.Options
	{
	}

	export interface Widget		extends Widget.Label.Widget
	{
		options:							Options;
	}

	$.widget
	(	'eliza.statementLabel',
		$.eliza.label,
		{
			//#region options
			options:
			<Options>
			{
				prefix:			ModuleComponents.Statement.labelPrefix,
				legend:			'Statement'
			},
			//#region
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();

				element
				.addClass('transferLabel')
				.attr('spellcheck', 'false')
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	statementLabel(options?: Widget.TransferLabel.Options, element?: JQuery): Widget.TransferLabel.Widget;
}

interface JQuery
{
	statementLabel(...args: any[]):		any;
}

