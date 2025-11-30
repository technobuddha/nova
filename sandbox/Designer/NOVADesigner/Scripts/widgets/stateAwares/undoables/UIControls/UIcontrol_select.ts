namespace Widget.UIcontrol_select
{
	export interface Options	extends Widget.UIControl.Options
	{
		required?:									boolean;
		noDuplicates?:								boolean;
		nullChoice?:								string;
		values?:									Array<string> | StringDictionary<string>;
		placeholder?:								string;										//TODO NOVA-1348 this has never worked properly
	}

	export interface Widget		extends Widget.UIControl.Widget
	{
		options:									Options;
		defaultElement:								string;

		setValue(value: string):					JQueryPromise<void>;
		getValue():									string;
	}

	$.widget
	(	'eliza.UIcontrol_select',
		$.eliza.UIcontrol,
		<Widget>
		{
			//#region _create
			defaultElement:				'<select>',
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let values	= options.values;

				widget._super();

				element
				.addClass('UIcontrol_select')
				.attr('tabindex',		'0')
				.attr('required',		options.required		? 'required'			: null)
				.attr('noDuplicates',	options.noDuplicates	? 'true'				: null)
				.append
				(	options.required || !_.isNil(options.nullChoice)	? $('<option value="">').text(options.nullChoice || String.empty)	: null,
					_.isArray(values)
					?	_.map(values, (value)		=> $('<option>').attr('value', value).text(value) )
					:	_.map(values, (value, key)	=> $('<option>').attr('value', key).text(value) )
				)
				//#region on change
				.on
				(	'change',
					function()
					{
						widget.validate();

						widget.do(() => element.data('value', element.prop('value')));

						element.trigger('update');
					}
				)
				//#endregion
			},
			//#endregion
			//#region override(undoable) _getStateValue
			_getStateValue:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.data('value');
			},
			//#endregion
			//#region override(undoable) _getStateSelect
			_getStateSelect:			function()
			{
				return null;
			},
			//#endregion
			//#region override(undoable) _setStateValue
			_setStateValue:				function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element
				.prop('value',	value)
				.data('value',	value)
				.trigger('update')
				;

				widget.validate();
			},
			//#endregion
			//#region override(undoable) _setStateSelect
			_setStateSelect:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.focus();
			},
			//#endregion
			//#region override(undoable)  _applyReadOnly
			_applyReadOnly:				function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(readonly);

				element.attr('disabled',	readonly ? 'disabled' : null);
			},
			//#endregion
			//#region override(UIcontrol) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let row		= element.parent();
				let label	= row.children('.label').text() || element.attr('label') || element.attr('title') || 'Unknown';
				if(label.endsWith(':')) label = label.substr(0, label.length-1);

				let val	= element.val();

				if(!errorMessage && element.attr('required') === 'required' && val === String.empty)
				{
					errorMessage	= `${label} is required.`;
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					value	= _.defaultTo(value,	String.empty);

					if(_.isString(value))
					{
						let values	= options.values;
						value		= _.isArray(values)
									? (values.includes(value)	? value : (options.required || options.nullChoice ? String.empty : values[0]))
									: (value in values			? value : (options.required || options.nullChoice ? String.empty : _.keys(values)[0]));

						element
						.prop('value',	value)
						.data('value',	value)
						;

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a string argument');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				return element.prop('value');
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	UIcontrol_select(options?: Widget.UIcontrol_select.Options, element?: JQuery): Widget.UIcontrol_select.Widget;
}

interface JQuery
{
	UIcontrol_select(...args: any[]):		any;
}

