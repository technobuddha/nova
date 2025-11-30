namespace Widget.UIcontrol_label
{
	export interface Options	extends Widget.UIControl.Options
	{
	}

	export interface Widget		extends Widget.UIControl.Widget
	{
		options:								Options;
		defaultElement:							string;

		setValue(value: string):				JQueryPromise<void>;
		getValue():								string;
	}

	$.widget
	(	'eliza.UIcontrol_label',
		$.eliza.UIcontrol,
		<Widget>
		{
			//#region _create
			defaultElement:					'<p>',
			_create:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('UIcontrol_label')
				;
			},
			//#endregion
			//#region override(undosable) setValue
			setValue:						function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(_.isString(value))
					{
						element.text(value);
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a string argument');
				}).promise();
			},
			//#endregoin
			//#region override(undosable) getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.text();
			},
			//#endregion

		}
	);
}

interface JQueryElizaNamespace
{
	UIcontrol_label(options?: Widget.UIcontrol_label.Options, element?: JQuery): Widget.UIcontrol_label.Widget;
}

interface JQuery
{
	UIcontrol_label(...args: any[]):		any;
}


