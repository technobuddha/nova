namespace Widget.Semantics
{
	export interface Options extends Widget.Picker.Options
	{
		language:						string;
	}

	export interface Widget extends Widget.Picker.Widget
	{
		options:						Options;

		setValue:						(semantics: string[]) => JQueryPromise<void>;
		getValue:						() => string[];
	}


	$.widget
	(	'eliza.semantics',
		$.eliza.picker,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				trim:				true,
				compressWhitespace:	true,
				upperCase:			true,
				language:			null,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget			= this;
				let element			= widget.element;

				widget._super();

				element
				.addClass('semantics')
				.attr('spellcheck', 'false')
				;
			},
			//#endregion
			//#region override(picker) _getChoices
			_getChoices:								function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let outreach	: string;

				if(widget.pageState.application instanceof Applications.SpeechApplication)
					outreach	= 'Speech';
				else
				if(widget.pageState.application instanceof Applications.SmsApplication)
					outreach	= 'SMS';

				return !_.isNil(outreach) ? _.keyBy(Grammars.semantics[outreach][options.language]) : null;
			},
			//#endregion
			//#region override(editor) validate
			validate:					function(errorMessage)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let label			= element.attr('label') || element.attr('title') || element.attr('placeholder') || 'Unknown';
				let text			= widget._getText();

				if(!errorMessage && text !== String.empty)
				{
					if(!/^([A-Z0-9][A-Z0-9_]*\s)*([A-Z0-9][A-Z0-9_]*)$/.test(text))
						errorMessage	= `${label}  must be in the correct format.`;
				}

				if(!errorMessage && text !== String.empty)
				{
					let found		= false;
					let mySemantics	= text.split(' ').removeAllValues('DEFAULT');

					if
					(	!_.find
						(	widget._getChoices(),
							function(choice)
							{
								let semantics	= choice.split(' ');
								return mySemantics.length === semantics.length && _.every(semantics, (s) => mySemantics.includes(s));
							}
						)
					)
					{
						errorMessage	= `${label} "${text}" is not a valid semantic.`;
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(picker) setValue
			setValue:					function(semantics)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				widget._setDirty(false);

				return $.Deferred<void>(function(defer)
				{
					if(_.isArray(semantics))
					{
						semantics.removeAllValues('DEFAULT');

						widget.previousValue	= semantics;
						widget._setText(semantics.join(' '));

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of Array');
				}).promise();
			},
			//#endregion
			//#region override(picker) getValue
			getValue:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let semantics	= widget._getText().split(' ').removeAllValues('DEFAULT');

				return (semantics.length === 1 && semantics[0] === String.empty) ? [] : semantics;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	semantics(options?: Widget.Semantics.Options, element?: JQuery): Widget.Semantics.Widget;
}

interface JQuery
{
	semantics(...args: any[]):		any;
}
