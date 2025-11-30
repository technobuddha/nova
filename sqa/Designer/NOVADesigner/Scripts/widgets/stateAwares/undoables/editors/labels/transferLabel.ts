
namespace Widget.TransferLabel
{
	export interface Options	extends Widget.Label.Options
	{
	}

	export interface Widget		extends Widget.Label.Widget
	{
		options:							Options;
	}

	$.widget
	(	'eliza.transferLabel',
		$.eliza.label,
		{
			//#region options
			options:
			<Options>
			{
				prefix:			ModuleComponents.Transfer.labelPrefix,
				legend:			'Transfer'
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
	transferLabel(options?: Widget.TransferLabel.Options, element?: JQuery): Widget.TransferLabel.Widget;
}

interface JQuery
{
	transferLabel(...args: any[]):		any;
}

