namespace Widget.UIcontrol_collection
{
	type CollectionValue	=	StringDictionary<any>
							|	Array<any>
							;

	export interface CollectionColumns
	{
		columns:													Array<JQuery>;
		allowDel?:													boolean;
		allowSort?:													boolean;
		key?:														string;
		title?:														string;
		icon?:														string;
	}

	export interface Options	extends Widget.UIControl.Options, UI.Form.UIForm
	{
		maxRows?:													number;
		minRows?:													number;
		allowAdd?:													boolean;
		allowDel?:													boolean;
		beforeAdd?:													(callback: (key: string, value: any) => void) => void;
		beforeDel?:													(row: any, callback: () => void) => void;
		onDel?:														(row: JQuery) => void;
		onAdd?:														(key: string, value: any) => void;
		disabled?:													boolean;
		newRow?:													any;
		columnHeading?:												Array<string>;
		stripe?:													boolean;
		populate:													(key: string, value: any) => CollectionColumns;
		fetch?:														(rows: JQuery) => CollectionValue;
		additional?:												() => JQuery;
		rowValidator?:												(row: JQuery) => void;
		sortable?:													boolean;
		sorted?:													() => void;
		deleteIcon?:												string;
		deleteTooltip?:												string;
		addIcon?:													string;
		addTooltip?:												string;
	}

	export interface Widget		extends Widget.UIform.Widget
	{
		options:													Options;
		defaultElement:												string;

		value:														CollectionValue;

		_form(value: CollectionValue):										JQuery;
		_addRow(form: UI.Form.UIForm):										UI.Form.UIRow;
		_delButton(form: UI.Form.UIForm, title: string, icon: string):		JQuery;

		setValue(value: CollectionValue):									JQueryPromise<void>;
		getvalue():															CollectionValue;
	}

	$.widget
	(	'eliza.UIcontrol_collection',
		$.eliza.UIcontrol,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				maxRows:		Infinity,
				minRows:		0,
				allowAdd:		true,
				allowDel:		true,
				columnWidth:	150,
				beforeAdd:		function(callback)				{ callback(null, this.options.newRow); },
				beforeDel:		function(row, callback)			{ callback(); },

				errorIndicator:	'row',
				labelWidth:		0,
				buttonWidth:	0,

				populate:		(k, v) => null,
				fetch:			(r) => null,

				addIcon:		'ui-icon-plusthick',
				addTooltip:		'Add Row',
				deleteIcon:		'ui-icon-trash',
				deleteTooltip:	'Delete Row',

			},
			//#endregion
			//#region _create
			defaultElement:						'<div>',
			_create:							function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;

				widget._super();

				element
				.addClass('collection')
				.attr('severity', options.severity)
				;
			},
			//#endregion
			//#region override(undoable) _getStateValue
			_getStateValue:				function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				return options.fetch ? widget.getValue() : null;
			},
			//#endregion
			//#region override(undoable) _getStateSelect
			_getStateSelect:			function()
			{
				return null;
			},
			//#endregion
			//#region override(undoable) _setStateValue
			_setStateValue:				function(value, operation)
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				if(options.fetch)
					widget.setValue(value);
			},
			//#endregion
			//#region override(undoable) _setStateSelect
			_setStateSelect:			$.noop,
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:		function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(readonly);

				element.empty().append(widget._form(widget.value));
			},
			//#endregion
			//#region _form
			_form:				function(value)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let columnWidths	= widget.isEditable && options.allowDel ? [ 24 ] : [];
				let columnWidth		= options.columnWidth;

				options.numberColumns	= _.isArray(columnWidth) ? columnWidth.length : 1;

				if(_.isArray(columnWidth))
					columnWidths = columnWidths.concat(columnWidth);
				else
				{
					for(let i = 0; i < options.numberColumns; ++i)
						columnWidths.push(columnWidth);
				}

				if(widget.isEditable && options.sortable)
					columnWidths.push(24);

				let	form: UI.Form.UIForm	=
				{
					errorIndicator:	options.errorIndicator,
					numberColumns:	options.numberColumns,
					labelWidth:		options.labelWidth,
					columnWidth:	columnWidths,
					buttonWidth:	options.buttonWidth,
					className:		options.className,
					rows:			[],
				}

				if(options.columnHeading)
				{
					let headings	= _.map(options.columnHeading, (heading) => $('<span class="columnHeading">').text(heading) );

					if(widget.isEditable && options.allowDel)
						headings.unshift($('<span class="columnHeading delete">').text(String.nbsp));
					if(widget.isEditable && options.sortable)
						headings.push($('<span class="columnHeading sortable">').text(String.nbsp));

					form.rows.push({ columns: headings, className: 'heading marginal' });
				}

				let count	= 0;
				_.each
				(	value,
					function(v, k)
					{
						let row	= options.populate.call(element, k.toString(), v);

						++count;
						if(widget.isEditable && options.allowDel)
						{
							if(_.defaultTo(row.allowDel, true))
								row.columns.unshift( widget._delButton(form, row.title, row.icon) );
							else
								row.columns.unshift($('<span>').text(String.nbsp));
						}

						if(widget.isEditable && options.sortable)
						{
							if(_.defaultTo(row.allowSort, true))
								row.columns.push( $('<span class="ui-icon ui-icon-carat-2-n-s">') );
							else
								row.columns.push( $('<span>').text(String.nbsp));
						}

						form.rows.push
						(
							{
								className:		'data',
								columns:		row.columns,
								key:			row.key,
								rowValidator:	options.rowValidator,
								sortable:		options.sortable && _.defaultTo(row.allowSort, true),
							}
						);
					}
				);

				if(widget.isEditable && count < options.maxRows && options.allowAdd)
					form.rows.push( widget._addRow(form) );

				let formElement	= UI.Form.create(form).addClass(options.stripe ? 'stripe' : null);

				if(options.sortable && options.sorted)
				{
					formElement.on('drop', () => Delay( options.sorted.bind(element) ));
				}

				return formElement;
			},
			//#endregion
			//#region _addRow
			_addRow:		function(form)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				let row: UI.Form.UIRow	=
				{
					sortable:	true,
					className:	'add marginal',
					columns:
					[	$('<span tabindex="0" class="ui-icon ui-icon-plusthick">').attr('title', options.addTooltip)
						.on
						(	'click',
							function()
							{
								let thisRow	= $(this).closest('.row');

								options.beforeAdd.call
								(	widget,
									function(key, value)
									{
										widget.do
										(	function()
											{
												let row	= options.populate.call(element, key, _.isNil(value) ? null : value);

												if(options.allowDel)
												{
													if(_.defaultTo(row.allowDel, true))
														row.columns.unshift( widget._delButton(form, row.title, row.icon) );
													else
														row.columns.unshift($('<span>').text(String.nbsp));
												}

												let insertRow = UI.Form.row
												(
													{
														className:		'data',
														columns:		row.columns,
														rowValidator:	options.rowValidator,
													},
													form
												);

												thisRow.before(insertRow);

												insertRow.find('[noDuplicates=true]').each( function() { $(this).undoable('validate'); });

												let rows	= element.children('.form').children('.content').children('.row.data').length;

												element.children('.form').children('.content').children('.row.add').scrollintoview();
												if(rows >= options.maxRows)
													element.children('.form').children('.content').children('.row.add').remove();

												Delay
												(	function()
													{
														insertRow.focusNext(!options.disabled && options.allowDel ? 2 : 1);
													}
												);
											}
										);

										if(options.onAdd) options.onAdd(key, value);

										widget.validate();
										element.trigger('errorChange').trigger('update');
									}
								);
							}
						)
						.on('keydown', function(e) { if(e.which === Keycode.space || e.which === Keycode.enter) { event.preventDefault(); $(this).trigger('click'); }})
					]
				};

				if(options.additional)
					row.columns.push(options.additional());

				return row;
			},
			//#endregion
			//#region _delButton
			_delButton:	function(form, title, icon)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;
				let button	= $('<span tabindex="0" class="ui-icon">').addClass(_.defaultTo(icon, options.deleteIcon)).attr('title', _.defaultTo(title, options.deleteTooltip))
				.on
				(	'click',
					function()
					{
						let row		= $(this).closest('.row');

						options.beforeDel
						(	row,
							function()
							{
								let focus	= row.next();

								widget.do
								(	function()
									{
										row.remove();
										if(row.find('[errorID]').length || row.is('[errorID]'))
											element.trigger('errorChange');

										let rows	= element.children('.form').children('.content').children('.row.data').length;
										let hasAdd	= element.children('.form').children('.content').children('.row.add').length > 0;

										if(widget.isEditable && rows < options.maxRows && !hasAdd && options.allowAdd)
											element.append( UI.Form.row( widget._addRow(form), options ) );
									}
								);

								if(options.onDel)
									options.onDel(row);

								widget.validate();
								element.trigger('update');

								Delay
								(	function()
									{
										focus.focusNext();
									}
								);
							}
						);
					}
				)
				.on('keydown',	function(e) { if(e.which === Keycode.space) { event.preventDefault(); $(this).trigger('click'); }});

				return button;
			},
			//#endregion
			//#region override(undoable) validate
			validate:						function(errorMessage)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let rows	= element.children('.form').children('.content').children('.row.data');

				if(!errorMessage)
				{	if(rows.length < options.minRows)
						errorMessage	= `You must supply at least ${options.minRows} ${'value'.quantity(options.minRows)}.`;
					else
					if(rows.length > options.maxRows)
						errorMessage	= `You can not have more than ${options.maxRows} $('value'.quantity(options.maxRows)}.`
				}

				if(options.rowValidator)
					rows.each(function() { options.rowValidator($(this)); });

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:						function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(_.isNil(value) || _.isArray(value) || _.isObjectLike(value))
					{
						widget.value	= value || [];

						element.empty().append( widget._form(value) ).trigger('errorChange');
						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an array or a collection');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(options.fetch)
					return options.fetch(element.children('.form').children('.content').children('.row.data'));
				else
					return widget.value;
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	UIcontrol_collection(options?: Widget.UIcontrol_collection.Options, element?: JQuery): Widget.UIcontrol_collection.Widget;
}

interface JQuery
{
	UIcontrol_collection(...args: any[]):		any;
}

