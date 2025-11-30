namespace Widget.FunctionSpokenAs
{
	export interface Options extends Widget.FunctionNode.Options
	{
		defaultTo?:													Definitions.SpokenAs;
		accepts?:													Definitions.DataType[];
	}

	export interface Widget  extends Widget.FunctionNode.Widget
	{
		options:													Options;

		_onUpdate(event: JQueryEventObject, ui: any):				void;
		_nullChoice():												string;

		setValue(spokenAs: Definitions.SpokenAs):						JQueryPromise<void>
		getValue():													Definitions.SpokenAs;
	}

	$.widget
	(	'eliza.functionSpokenAs',
		$.eliza.functionNode,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				defaultTo:		'Text' as Definitions.SpokenAs,
			},
			_setOption:								function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(key, value);

				if(key === 'defaultTo')
				{
					element.find('[name=arguments]').dropdown('option', 'nullChoice', widget._nullChoice())

					if(_.isNil(widget.getValue()))
						widget._setOption('accepts', Definitions.spokenAsDataType[value]);
				}
				else
				if(key === 'accepts')
				{
					widget._setOption('input', value[0]);
				}
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let pageState	= widget.pageState;

				widget._super();

				element
				.addClass('functionSpokenAs')
				.on('update',	(event, ui) => widget._onUpdate(event, ui))
				;
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:								function(event, ui)
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				widget._setOption('accepts', Definitions.spokenAsDataType[ _.defaultTo(widget.getValue(), options.defaultTo) ]);
			},
			//#endregion
			//#region _nullChoice
			_nullChoice:							function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				return `${options.defaultTo} (Default)`;
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(spokenAs)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let pageState	= widget.pageState;

				return $.Deferred<void>(function(defer)
				{
					element.empty()
					.append
					(	$('<div class="ui-icon eliza-icon-recording">'),
						$('<div name="function">').text('Spoken As'),
						$('<div name="arguments">').dropdown
						(
							{
								nullChoice:		widget._nullChoice(),
								choices:		_.omit(Functions.spokenAs, 'Custom'),
								pageState:		pageState.proxy
							}
						).val(spokenAs)
					)
					;

					widget._setOptions( { accepts: Definitions.spokenAsDataType[_.defaultTo(spokenAs, options.defaultTo)] } );

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.find('[name=arguments]').val();
			}
			//#endregion
		}
	);
};

interface JQueryElizaNamespace
{
	functionSpokenAs(options?: Widget.FunctionSpokenAs.Options, element?: JQuery): Widget.FunctionSpokenAs.Widget;
}

interface JQuery
{
	functionSpokenAs:
	{
		(...args: any[]):													any;
	}
}



