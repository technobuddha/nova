namespace Widget.FunctionRecorded
{
	export interface Options extends Widget.FunctionNode.Options
	{
		accepts?:													Definitions.DataType[];
	}

	export interface Widget  extends Widget.FunctionNode.Widget
	{
		options:													Options;

		_onUpdate(event: JQueryEventObject, ui: any):				void;

		setValue(spokenAs: Definitions.SpokenAs):					JQueryPromise<void>
		getValue():													Definitions.SpokenAs;
	}

	$.widget
	(	'eliza.functionRecorded',
		$.eliza.functionNode,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				input:		'String',
			},
			_setOption:								function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(key, value);

				if(key === 'accepts')
				{
					widget._setOption('input', _.isNil(value) || !_.isArray(value) || value.length === 0 ? 'String' : value[0]);
				}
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
				.addClass('functionRecorded')
				.on('update',	(event, ui) => widget._onUpdate(event, ui))
				;
			},
			//#endregion
			//#region override _onUpdate
			_onUpdate:								function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let spoken	= widget.getValue();

				widget._setOption('accepts', Object.isNullUndefinedOrWhitespace(spoken) ? [] : Definitions.spokenAsDataType[ spoken ]);
				element.find('.ui-icon').removeClass('eliza-icon-voice-talents eliza-icon-recording').addClass(Object.isNullUndefinedOrWhitespace(spoken) ? 'eliza-icon-voice-talents' : 'eliza-icon-recording');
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
					(	$('<div class="ui-icon">').addClass(Object.isNullUndefinedOrWhitespace(spokenAs) ? 'eliza-icon-voice-talents' : 'eliza-icon-recording'),
						$('<div name="arguments">').dropdown
						(
							{
								choices:		$.extend({ [String.empty]: '[Recorded by Voice Talent]'}, _.mapValues(_.omit(Functions.spokenAs, 'Custom'), (sa) => `Spoken As ${sa}`)),
								pageState:		pageState.proxy
							}
						).val(_.defaultTo(spokenAs, String.empty))
					)
					;

					widget._setOptions( { accepts: Object.isNullUndefinedOrWhitespace(spokenAs) ? [] : Definitions.spokenAsDataType[spokenAs] } );

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let value	= element.find('[name=arguments]').val();

				return Object.isNullUndefinedOrWhitespace(value) ? null : value;
			}
			//#endregion
		}
	);
};

interface JQueryElizaNamespace
{
	functionRecorded(options?: Widget.FunctionRecorded.Options, element?: JQuery): Widget.FunctionRecorded.Widget;
}

interface JQuery
{
	functionRecorded:
	{
		(...args: any[]):													any;
	}
}



