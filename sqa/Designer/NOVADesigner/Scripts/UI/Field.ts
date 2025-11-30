namespace UI.Field
{
	export function checkbox(value: boolean, options: Widget.UIcontrol_checkbox.Options): JQuery
	{
		let widget	= $.eliza.UIcontrol_checkbox(options);

		widget.setValue(value);
		return widget.element;
	}

	export function collection(value: StringDictionary<any> | Array<any>, options: Widget.UIcontrol_collection.Options): JQuery
	{
		let widget	= $.eliza.UIcontrol_collection(options);

		widget.setValue(value);
		return widget.element;
	}

	export function hidden(options: Widget.UIcontrol_hidden.Options | Array<Widget.UIcontrol_hidden.Options>): JQuery
	{
		if(_.isArray(options))
			return $('<span rowClass="hidden">').append(options.map(function(option) { return $('<input>').UIcontrol_hidden(option); }));
		else
			return $('<input>').UIcontrol_hidden(options);
	}

	export function label(value: string, options: Widget.UIcontrol_label.Options): JQuery
	{
		let widget	= $.eliza.UIcontrol_label(options);

		widget.setValue(value);
		return widget.element;
	}

	export function select(value: string, options: Widget.UIcontrol_select.Options): JQuery
	{
		let widget	= $.eliza.UIcontrol_select(options);

		widget.setValue(value);
		return widget.element;
	}

	export function text(value: string, options: Widget.UIcontrol_text.Options): JQuery
	{
		let widget	= $.eliza.UIcontrol_text(options, $('<input>'));

		widget.setValue(value);
		return widget.element;
	}

	export function textarea(value: string, options: Widget.UIcontrol_text.Options): JQuery
	{
		let widget	= $.eliza.UIcontrol_text(options, $('<textarea>'));

		widget.setValue(value);
		return widget.element;
	}

	export function hiddenfield(options: Widget.UIcontrol_hiddenfield.Options): JQuery
	{
		return $('<input>').UIcontrol_hiddenfield(options);
	}
}
