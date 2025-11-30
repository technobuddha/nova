namespace Widget.OnoffSwitch
{
	//#region Options
	export interface Options
	{
		disabled?:							boolean;
		textMode?:							'on-off' | 'yes-no' | 'in-out';
	}
	//#endregion
	//#region Widget
	export interface Widget		extends JQueryUI.WidgetInstance
	{
		options:							Options;
		defaultElement:						string;

		val:
		{
			(value: boolean):				JQuery;
			():								boolean;
		}
		setValue(value: boolean):			JQueryPromise<void>;
		getValue():							boolean;
	}
	//#endregion

	$.widget
	(	'eliza.onoffSwitch',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				disabled:					false,
				textMode:					'on-off',
			},
			_setOption:						function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				if(key === 'disabled')
					element.toggleClass('ui-state-disabled', value).find('input').prop('disabled', value);
			},
			//#endregion
			//#region _create
			defaultElement:				'<div>',
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let id		= $.uniqueId();

				widget._super();

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); })
				.addClass('onoffSwitch')
				.addClass(options.textMode === 'yes-no' ? 'yesno' : options.textMode === 'in-out' ? 'inout' : null)
				.toggleClass('ui-state-disabled',	 options.disabled)
				.append
				(	$('<input type="checkbox">')
					.prop('id',			id)
					.prop('disabled',	options.disabled)
					.on
					(	'change',
						function(event)
						{
							event.stopPropagation();

							element.trigger('change').trigger('update');
						}
					),
					$('<label>').attr('for', id)
					.append( $('<span class="inner">') )
					.append( $('<span class="switch">') )
				);
			},
			//#endregion
			//#region val
			val:		function()
			{
				let widget	= this;
				let element	= widget.element;

				if(arguments.length > 0)
				{
					let value = arguments[0];
					if (_.isFunction(value)) value = value();

					element.find('input').prop('checked', value);
					return element;
				}
				else
					return element.find('input').prop('checked');
			},
			//#endregion
			//#region setValue
			setValue:						function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					element.find('input').prop('checked', value);
					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.find('input').prop('checked');
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	onoffSwitch(options?: Widget.OnoffSwitch.Options, element?: JQuery): Widget.OnoffSwitch.Widget;
}

interface JQuery
{
	onoffSwitch(...args: any[]):		any;
}
