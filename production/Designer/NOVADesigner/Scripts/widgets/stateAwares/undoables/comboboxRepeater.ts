namespace Widget.ComboboxRepeater
{
	interface IndexedSelection extends Selection
	{
		focusIndex:				number;
		anchorIndex:			number;
	}

	export interface Options extends Widget.Undoable.Options
	{
		limit:					number;
		choices?:				StringDictionary<string> | Array<string> | (() => (StringDictionary<string> | Array<string>));
		showMatchesOnly?:		boolean;											// when false or null, show all items. When true, eliminate those that don't match the user text in some way
		separator?:				() => JQuery;										// the text between each item
		item?:					(options: Widget.Picker.Options)	=> JQuery;
		pattern?:				string;	// regex pattern passed to children
		patternMessage?:		string;	// passed to children
		placeholder?:			string;	// passed to children
		label?:					string;	// passed to children
	}

	export interface Widget extends Widget.Undoable.Widget
	{
		options:				Options;

		_onFocusin(event: JQueryEventObject, ui: any):						void;
		_onFocusout(event: JQueryEventObject, ui: any):						void;
		_onEdit(event: JQueryEventObject, ui: any):							void;
		_onUpdate(event: JQueryEventObject, ui: any):						void;
		_getChoices():														StringDictionary<string>;
		_createCombobox(value: string):										JQuery;
		_configureComboboxes(editing?: boolean):							void;
		_passthroughOptions(extend?: Widget.Combobox.Options):				Widget.Combobox.Options;

		setValue(values: Array<string>):									JQueryPromise<void>;
		getValue():															Array<string>;
		expand():															void;
		contract():															void;
	}

	$.widget
	(	'eliza.comboboxRepeater',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				limit:				99999,
				choices:			null,
				showMatchesOnly:	true,
				separator:			() => $('<span class="separator" contenteditable="false">').text('OR'),
				pattern:			null,
				patternMessage:		null,
				placeholder:		'Value',
				label:				'Value'
			},
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super(key, value);

				//#region limit
				if(key === 'limit')
				{
					if(value > 0)
					{
						let index	= 0;

						$.each
						(	element.show().children(),
							function(i, child)
							{
								if($(child).hasClass('combobox'))
								{
									if(++index > value)
									{
										$(child).remove();
									}
								}
								else
								if(index >= value)
								{
									$(child).remove();
								}
							}
						);
						if(element.children('.combobox').length === 0)
							element.append( widget._createCombobox(String.empty) );
					}
					else
					{
						element.hide().children().remove();
						element.trigger('errorChange');
					}

					widget._configureComboboxes();
				}
				//#endregion
				else
				//#region choices
				if(key === 'choices')
				{
					_.each
					(	element.children('.combobox'),
						function(child)
						{
							$(child).combobox('option', 'choices', value).combobox('validate');
						}
					);
				}
				//#endregion
				else if ((key === 'pattern') || (key === 'patternMessages') || (key === 'placeholder') || (key === 'label'))
				{
					_.each
					(	element.children('.combobox'),
						function(child)
						{
							$(child).combobox('option', key, value).combobox('validate');
						}
					);
				}
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();

				element
				.uniqueId()
				.addClass('comboboxRepeater')
				.on('focusin',	(event, ui) => widget._onFocusin(event, ui))
				.on('focusout',	(event, ui) => widget._onFocusout(event, ui))
				.on('edit',		(event, ui) => widget._onEdit(event, ui))
				.on('update',	(event, ui) => widget._onUpdate(event, ui))
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:				function(readonly)
			{
				let widget = <Widget>this;
				let element = widget.element;

				widget._super(readonly);

				element.find('.combobox').each
				(	function()
					{
						if($(this).combobox('getValue') === String.empty && !$(this).is(':only-child'))
							$(this).nextRemove().remove();
						else
							$(this).combobox('option', 'readonly', readonly);

						widget._configureComboboxes();
					}
				);
			},
			//#endregion
			//#region _onFocusin
			_onFocusin:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let target	= $(event.target);
				let kill	= $();

				element.children('.combobox:not(:last-child)').each
				(	function()
					{
						if(!target.is(this) && $(this).text() === String.empty)
							kill = kill.add($(this));
					}
				);

				if(kill.length)
				{
					Delay
					(	function()
						{
							kill.each(function() { $(this).nextRemove().remove(); });
							target.trigger('focus');
						},
						150
					);
				}

				if(target.hasClass('combobox'))
				{
					let cbos	= element.children('.combobox');
					let last	= cbos.last();

					$('.caret').removeClass('caret').trigger('caretout');
					target.addClass('caret').trigger('caretin');

					if(last.combobox('getValue') !== String.empty && cbos.length < options.limit)
					{
						element.append
						(	options.separator(),
							widget._createCombobox(String.empty)
						);

						widget._configureComboboxes();
					}
				}
			},
			//#endregion
			//#region _onFocusout
			_onFocusout:								function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let target	= $(event.target);
				let focus	= $(event.relatedTarget);
				let cbos	= element.children('.combobox');
				let length	= cbos.length;
				let last	= cbos.last();

				$('.caret').removeClass('caret').trigger('caretout');

				if(!focus.parent().is(element))
				{
					if(length > 1 && target.hasClass('combobox') && !target.is(last) && target.combobox('getValue') === String.empty)
					{
						target.removeClass('combobox').nextRemove().remove();
						length--;
					}

					if(length > 1 && last.combobox('getValue') === String.empty)
						last.prevRemove().remove();
				}

				widget._configureComboboxes(false);
			},
			//#endregion
			//#region _onEdit
			_onEdit:									function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let target	= $(event.target);

				if(target.hasClass('combobox'))
				{
					let cbos	= element.children('.combobox');
					let last	= cbos.last();

					if(target.is(last) && last.combobox('getValue') !== String.empty && cbos.length < options.limit)
					{
						element.append
						(	options.separator(),
							widget._createCombobox(String.empty)
						);

						widget._configureComboboxes();
					}
				}
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:									function(event, ui)
			{
				let widget	= <Widget>this;

				widget._configureComboboxes();
			},
			//#endregion
			//#region _getChoices
			_getChoices:								function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let choices	= options.choices;

				if(_.isNil(choices))
					return null;
				else
				{
					let values	= _.isFunction(choices) ? choices() : choices;
					return _.isArray(values) ? _.keyBy(values) : values;
				}
			},
			//#endregion
			//#region _createCombobox
			_createCombobox: function(value: string)
			{
				let widget	= <Widget>this;
				let options = widget.options;

				return $('<span>').combobox( widget._passthroughOptions() ).val(value);
			},
			//#endregion
			//#region _configureCompboxes
			_configureComboboxes:							function(editing = true)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let choices	= widget._getChoices();
				let values	= _.map(element.children('.combobox'), (cbo) => $(cbo).combobox('getValue')) as Array<string>;

				element.children('.combobox').each
				(
					function()
					{
						if(choices)
						{
							let clone		= _.clone(choices);
							let thisValue	= $(this).combobox('getValue');

							_.each(values, (value) => { if(value !== thisValue) delete clone[value]; });
							$(this).combobox('option', 'choices', clone);
						}
						else
							$(this).combobox('option', 'choices', null);

						$(this).combobox('option', 'required', !editing || $(this).is(':first-child') || !$(this).is(':last-child'));
						$(this).combobox('option', 'pattern', options.pattern);
						$(this).combobox('option', 'patternMessage', options.patternMessage);
						$(this).combobox('option', 'placeholder', options.placeholder);
						$(this).combobox('option', 'label', options.label);


						$(this).combobox('validate');
					}
				);
			},
			//#enderegion
			//#region _passthroughOptions
			_passthroughOptions:						function(extend)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				//pagestate
				//choices
				//showMatchesOnly
				//required
				//tabReplacesEmpty
				//readonly:

				return $.extend(
				{ 
					pageState: widget.pageState.proxy, 
					redirectDo: widget, 
					choices: options.choices, 
					pattern: _.defaultTo(options.pattern, null),
					patternMessage: _.defaultTo(options.patternMessage, null),
					placeholder: _.defaultTo(options.placeholder, 'Value'),
					label: _.defaultTo(options.label, 'Value')
				}, extend) as Widget.Combobox.Options;
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(values)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(_.isArray(values))
					{
						element.empty()
						.append
						(	_.map
							(	values,
								function(value, i)
								{
									if(i < options.limit)
									{
										let item	= $();

										if(i > 0)
											item = item.add(options.separator());

										return item.add(widget._createCombobox(value));
									}
									else
										return null;
								}
							),
							values.length === 0 && options.limit > 0 ? widget._createCombobox(String.empty) : null
						)
						;

						widget._configureComboboxes();
						defer.resolve();
					}
					else
						throw new Error('setValue must be called with an Array');
				}).promise();
			},
			//#endregion
			//#region override (undoable) getValue
			getValue:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let values	= [] as Array<string>;

				element.find('.combobox').each
				(	function()
					{
						let text = $(this).combobox('getValue') as string;

						if(text !== String.empty)
							values.push(text);
					}
				);
				return values;
			},
			//#endregion
			//#region expand
			expand:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let cbos	= element.children('.combobox');

				if(cbos.length < options.limit && cbos.last().combobox('getValue') !== String.empty)
				{
					element.append
					(	options.separator(),
						widget._createCombobox(String.empty)
					);

					widget._configureComboboxes();
				}
			},
			//#endregion
			//#region contract
			contract:									function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let cbos		= element.children('.combobox');
				let selection	= window.getSelection();

				console.log('contract...');

				if((selection.anchorNode === null || !element.has($(selection.anchorNode))) && (selection.focusNode === null || !element.has($(selection.focusNode))))
				{
					if(cbos.length > 1 && cbos.last().combobox('getValue') === String.empty)
					{
						console.log('yep');
						cbos.last().prevRemove().remove();
						widget._configureComboboxes();
					}
				}
				else
				{
					console.log('no-focus', selection.anchorNode, selection.focusNode);
				}
			},
			//#endregion




		}
	);
}

interface JQueryElizaNamespace
{
	comboboxRepeater(options?: Widget.ComboboxRepeater.Options, element?: JQuery): Widget.ComboboxRepeater.Widget;
}

interface JQuery
{
	comboboxRepeater(...args: any[]):		any;
}

