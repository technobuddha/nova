namespace Widget.Tags
{
	type Value	= StringDictionary<string>;

	export interface Options extends Widget.Undoable.Options
	{
		maxLength?:						number;
		colspan?:						number;
	}

	export interface Widget extends Widget.Undoable.Widget
	{
		options:									Options;

		value:										Value;

		_display():									void;

		setValue(tags: Value):						JQueryPromise<void>;
		getValue():									Value;
	}

	$.widget
	(	'eliza.tags',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				maxLength:	40,
				colspan:	null
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();
				widget.value	= null;

				element
				.addClass('tags')
				.attr('rowClass', 'tags')
				.attr('colspan', options.colspan)
				.append
				(	$('<span class="ui-icon ui-icon-tag" tabindex="0">')
					//#region on click
					.on
					(	'click',
						function()
						{
							// While readonly is blocked here, the dialog itself is wired
							// to work in readonly mode, in case we decide to show it.
							if(widget.isEditable)
							{
								let tags	= $.extend({}, widget.value) as StringDictionary<string>;

								Dialogs.form
								(
									{
										title:		'Tags',
										width:		480,
										form:
										{
											labelWidth:			50,
											columnWidth:		400,
											rows:
											[
												{
													label:		'Tags',
													columns:
													[
														UI.Field.collection
														(	tags,
															{
																pageState:		widget.pageState.proxy,
																readonly:		options.readonly,
																name:			'tags',
																label:			'Tags',
																labelWidth:		0,
																newRow:			String.empty,
																populate:		function(key, value)
																{
															return	{
																		columns:
																		[
																			UI.Field.text
																			(	key,
																				{
																					pageState:		widget.pageState.proxy,
																					readonly:		options.readonly,
																					name:			'key',
																					required:		true,
																					noDuplicates:	true,
																					label:			'Tag',
																					placeholder:	'Tag',
																				}
																			),
																			UI.Field.text
																			(	value,
																				{
																					pageState:		widget.pageState.proxy,
																					readonly:		options.readonly,
																					name:			'value',
																					required:		true,
																					label:			'Value',
																					placeholder:	'Value',
																				}
																			)
																		]
																	};
																},
																fetch:			function(rows)
																{
																	let result	= <StringDictionary<string>>{};

																	rows.each
																	(	function()
																		{
																			result[$(this).find('[name=key]').val()] = $(this).find('[name=value]').val();
																		}
																	);

																	return result;
																},
															}
														)
													]
												}
											]
										}
									}
								)
								.done
								(	function(form)
									{
										if(widget.isEditable && form.pane('option', 'dirty'))
										{
											widget.do
											(	function()
												{
													widget.value = form.find('[name=tags]').val();
													widget._display();
												}
											);
											element.trigger('update');
										}
									}
								);
							}
						}
					)
					//#endregion
				)
				.append( $('<span class="tagDisplay">') )
				.on(
					"keydown",
					function(event) {
						if (event.which === Keycode.enter)
						{
							event.stopPropagation();
							event.preventDefault();
							element.children('.ui-icon').trigger('click');
						}
					});
				widget._display();
			},
			//#endregion
			//#region override(undoable) _getStateValue
			_getStateValue:					function()
			{
				let widget	= this;
				let element	= widget.element;

				return $.extend({}, widget.value);
			},
			//#endregion
			//#region override(undoable) _getStateSelect
			_getStateSelect:				$.noop,
			//#endregion
			//#region override(undoable) _setStateValue
			_setStateValue:					function(value)
			{
				let widget	= this;
				let element	= widget.element;

				widget.value = $.extend({}, value);
				widget._display();
			},
			//#endregion
			//#region override(undoable) _setStateSelect
			_setStateSelect:				$.noop,
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let tagIcon	= element.find('.ui-icon-tag');

				widget._super(readonly);

				if(readonly)
					tagIcon.removeAttr('tabindex');
				else
					tagIcon.attr('tabindex', '0');
			},
			//#endregion
			//#region _display
			_display:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let tags		= widget.value;
				let tagDisplay	= String.empty;

				if(tags)
				{
					_.each
					(	tags,
						function(value, key)
						{
							if(!key.startsWith('$'))
							{
								if(tagDisplay)	tagDisplay += '; ';
								tagDisplay += key + '=' + value;
							}
						}
					);
				}

				if(tagDisplay === String.empty) tagDisplay	= String.nbsp;

				element.find('.tagDisplay').text(tagDisplay.ellipsis(options.maxLength));
			},
			//#endregion
			//#region setValue
			setValue:						function(tags)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					widget.value	= tags;
					widget._display();
					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region getValue
			getValue:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return  $.extend({}, widget.value) as Value;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	tags(options?: Widget.Tags.Options, element?: JQuery): Widget.Tags.Widget;
}

interface JQuery
{
	tags(...args: any[]):		any;
}

