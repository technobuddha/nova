namespace Widget.List
{
	type Value	= Array<string>;

	export interface Options extends Widget.Undoable.Options
	{
		required?:			boolean;
		pattern?:			string;
		title?:				string;
		label?:				string;
		placeholder?:		string;
	}

	export interface Widget extends Widget.Undoable.Widget
	{
		options:															Options;

		_passthroughOptions():												any;

		newElement(content: string):										JQuery;
		setValue(value: Value):												JQueryPromise<void>;
		getValue():															Value;
	}

	$.widget
	(	'eliza.list',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				required:		false,
				pattern:		null,
				title:			null,
				label:			null,
				placeholder:	null,
			},
			_setOptions:				function(values)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super(values);

				if('required' in values || 'pattern' in values || 'title' in values || 'label' in values)
				{
					element.children().each
					(	function()
						{
							$(this).paragraphList('option', widget._passthroughOptions());
						}
					);

					widget.validate();
				}
			},
			//#endregion
			//#region _create
			_create:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('list')
				.append(widget.newElement(String.empty))
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(readonly);

				element.children('.paragraphList').paragraphList('option', 'readonly', readonly);
			},
			//#endregion
			//#region _passthroughOptions
			_passthroughOptions:				function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				return	{
							pageState:		widget.pageState.proxy,
							required:		options.required,
							pattern:		options.pattern,
							title:			options.title,
							label:			options.label,
							placeholder:	options.placeholder,
							redirectDo:		widget
						};
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:							function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(_.isArray(value))
					{
						element.empty().append( _.map(value, (content) => widget.newElement(content)) );

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an Array');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return _.map(element.children(), (child) => $(child).paragraphList('getValue')) as Value;
			},
			//#endregion
			//#region newElement
			newElement:						function(content)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let pl		= $('<li spellcheck="true">')
				.paragraphList( $.extend(widget._passthroughOptions(), { pageState: widget.pageState.proxy }))

				pl.paragraphList('setValue', content);

				return pl;
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	list(options?: Widget.List.Options, element?: JQuery): Widget.List.Widget;
}

interface JQuery
{
	list(...args: any[]):													any;
	//list(options: EditorOptions):											JQuery;
	//list(command: 'option',		option: 'editable'):						boolean;
	//list(command: 'option',		option: 'required'):						boolean;
	//list(command: 'option',		option: 'pattern'):							string;
	//list(command: 'option',		option: 'title'):							string;
	//list(command: 'option',		option: 'label'):							string;
	//list(command: 'option',		option: EditorOptions):						JQuery;
	//list(command: 'option',		option: 'editable',		value: boolean):	JQuery;
	//list(command: 'option',		option: 'required',		value: boolean):	JQuery;
	//list(command: 'option',		option: 'pattern',		value: string):		JQuery;
	//list(command: 'option',		option: 'title',		value: string):		JQuery;
	//list(command: 'option',		option: 'label',		value: string):		JQuery;
	//list(command: 'add',		value: string):								JQuery;
	//list(command: 'validate'):												JQuery;
	//list(command: 'value'):													string[];
	//list(command: 'value',		value: string[]):							JQuery;
}

