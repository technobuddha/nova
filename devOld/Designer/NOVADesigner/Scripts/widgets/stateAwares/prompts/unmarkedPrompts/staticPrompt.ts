namespace Widget.StaticPrompt
{
	import Value	= Prompts.StaticPrompt;

	export interface Options extends Widget.UnmarkedPrompt.Options
	{
		choices?:					string[],
	}

	export interface Widget extends Widget.UnmarkedPrompt.Widget
	{
		options:										Options;

		_setText(value: string):						void;
		_getText():										string;
		_onEdit(event: JQueryEventObject, ui: any):		void;
		_displayMenu():									void;

		setValue(value: Prompts.StaticPrompt):			JQueryPromise<void>;
		getValue():										Prompts.StaticPrompt;
	}

	$.widget
	(	'eliza.staticPrompt',
		$.eliza.unmarkedPrompt,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				choices:			null
			},
			_setOptions:								function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(key, value);

				if(key === 'choices')
					element.attr('spellcheck', value ? 'false' : 'true');
			},
			//#endregion
			//#region _create
			_create:									function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();

				element
				.attr('type',			'staticPrompt')
				.attr('spellcheck',		options.choices ? 'false' : 'true')
				.on('edit',	(event, ui) => widget._onEdit(event, ui))
				;
			},
			//#endregion
			//#region override(prompt) _onCaretin
			_onCaretin:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				if(options.choices)
					widget._displayMenu();
			},
			//#endregion
			//#region override(prompt) _onCaretout
			_onCaretout:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.choices)
				{
					let menu	= $(element.parent().attr('menu'));
					let li		= menu.find('li.ui-state-highlight').first();

					if(li.length)
						element.text( li.text() );
				}

				widget._super();
			},
			//#endregion
			//#region _onEdit
			_onEdit:									function(event, ui)
			{
				let widget	= <Widget>this;

				widget._displayMenu();
			},
			//#endregion
			//#region _setText
			_setText:							function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.text(UI.normalizeText(value));
			},
			//#endregion
			//#region _getText
			_getText:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return UI.denormalizeText(element.text());
			},
			//#endregion
			//#region _displayMenu
			_displayMenu:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(element.hasClass('caret') && options.choices)
				{
					let text		= widget._getText();
					let list		= element.parent().picker('openMenu').children('ul');
					let choices		= options.choices.sort(function(a, b) { return a.toLowerCase().localeCompare(b.toLowerCase()); } );
					let maxScore	= 0;
					let maxIndex	= 0;

					if(text.length)
					{
						let matcher = new RegExp($.ui.autocomplete.escapeRegex(text), 'i');

						_.each
						(	choices,
							function(choice, index)
							{
								let output	= String.empty;
								let matched	= false;
								let myScore	= 0;

								if(choice.trim().toLowerCase() === text.trim().toLowerCase())
								{
									myScore	= Infinity;
									matched	= true;
								}
								else
								{
									let score	= 3;

									for(;;)
									{
										let pos = choice.search(matcher);

										if(pos === -1)	break;

										myScore	+= pos === 0 ? score : 1;
										score	 = 1;
										matched  = true;
										output	+= choice.slice(0, pos) + '<span style="background-color: #BBBBBB">' + choice.substr(pos, text.length) + '</span>';
										choice	 = choice.slice(pos + text.length);
									}
								}

								if(matched)
								{
									if(myScore > maxScore)
									{
										maxScore	= myScore;
										maxIndex	= index;
									}
									list.append( $('<li>').addClass('ui-state-default').html(output + choice) );
								}
								else
									list.append( $('<li>').addClass('ui-state-default').text(choice) );
							}
						);

						list.find('li').eq(maxIndex).addClass('ui-state-highlight');
					}
					else
					{
						_.each
						(	choices,
							function(choice, i)
							{
								list.append( $('<li class="ui-state-default">').addClass(i === 0 ? 'ui-state-highlight' : null).text(choice) );
							}
						);
					}

					list.show().position( { of:	element, my: 'left top', at: 'left bottom', collision: 'flip' });
				}
			},
			//#endregion
			//#region override(prompt) validate
			validate:									function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let label	= element.attr('label') || element.attr('placeholder') || element.attr('title') || 'Value';

				if(options.choices)
				{
					let text	= widget._getText();

					if(!errorMessage && text === String.empty)
						errorMessage = label + ' is required.';

					if(!errorMessage)
					{
						let found = false;

						for(let i = 0; i < options.choices.length; ++i)
						{
							if(text === options.choices[i])
							{
								found	= true;
								break;
							}
						}

						if(!found)
							errorMessage = '"' + text + '" is not a valid choice.';
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(prompt) captureText
			captureText:						function(text)
			{
				let widget	= <Widget>this;

				return widget._getText();
			},
			//#endregion
			//#region override(unmarkedPrompt) releaseText
			releaseText:						function(text)
			{
				let widget	= <Widget>this;

				widget._setText(text);
				widget.validate();
			},
			//#endregion
			//#region override(prompt) setValue
			setValue:									function(prompt)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<any>(function(defer)
				{
					if(prompt instanceof Prompts.StaticPrompt)
					{
						widget._setText(prompt.Text);

						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a StaticPrompt');

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region override(prompt) getValue
			getValue:									function()
			{
				let widget	= <Widget>this;
				let prompt	= new Prompts.StaticPrompt();

				prompt.Text	= widget._getText();

				return prompt;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	staticPrompt(options?: Widget.StaticPrompt.Options, element?: JQuery): Widget.StaticPrompt.Widget;
}

interface JQuery
{
	staticPrompt(...args: any[]):		any;
}
