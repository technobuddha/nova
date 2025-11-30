namespace Widget.UIform_row
{
	export interface Options
	{
		row:											UI.Form.UIRow;
		form:											UI.Form.UIForm;
	}

	export interface Widget		extends JQueryUI.WidgetInstance
	{
		options:										Options;
		defaultElement:									string;
	}

	$.widget
	(	'eliza.UIform_row',
		<Widget>
		{
			defaultElement:				'<tr>',
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let row		= options.row;
				let form	= options.form;
				let colspan	= 1 + (form.labelWidth > 0 ? 1 : 0) + (form.buttonWidth > 0 ? 1 : 0);

				widget._super();

				element
				.addClass('row')
				.addClass(row.className)
				.attr('key',	row.key)
				.on
				(	'errorChange',
					function()
					{
						let line			= $(this);
						let errorMessage	= new Array<string>();
						let severity		= 'warning';

						line.find('[errorID]').each
						(	function()
							{
								errorMessage.push($(this).attr('errorMessage'));

								if($(this).attr('errorSeverity') === 'error')
									severity = 'error';
							}
						);

						if(line.is('[errorID]'))
							errorMessage.push(line.attr('errorMessage'));

						if(errorMessage.length)
						{
							if(form.labelWidth > 0)
								line.children('.label').addClass('error');

							if(form.errorIndicator === 'image')
								line.children('.alert').empty().append( $('<img>').attr('src', `Images/Errors/${severity}.png`).attr('title', errorMessage.join('\n')) );
							else
							if(form.errorIndicator === 'row')
								line.addClass('error');

							if(element.attr('hide') === 'true')
								element.show();
						}
						else
						{
							if(form.labelWidth > 0)
								line.children('.label').removeClass('error');

							if(form.errorIndicator === 'image')
								line.children('.alert').empty();
							else
								line.removeClass('error');

							if(element.attr('hide') === 'true')
								element.hide();
						}
					}
				)
				.on
				(	'update',
					function()
					{
						if(options.row.rowValidator)
							options.row.rowValidator($(this));
					}
				)
				;

				if (row.custom)
				{
					element.append(row.custom);
				}
				else
				{
					if(row.errorMessageName)
					{
						element
						.attr('hide', 'true')
						.css('display', 'none')
						;

						if(form.errorIndicator === 'image')
							element.append( $('<td class="cell alert">') );

						element.append
						(	$('<td>')
							.attr('colspan', colspan)
							.append
							(
								$('<div>')
								.uniqueId()
								.attr('name', row.errorMessageName)
							)
						);
					}
					else
					if(row.message)
					{
						if(form.errorIndicator === 'image')
						{
							element.append
							(	$('<td class="cell icon">')
								.append( row.icon ? $('<img>').attr('src', '/Images/Errors/' + row.icon + '.png') : null )
							);
						}

						element.append
						(	$('<td>')
							.attr('colspan', colspan)
							.append
							(
								$('<div>').text(row.message).uniqueId()
							)
						);
					}
					else
					{
						if(form.errorIndicator === 'image')
							element.append( $('<td class="cell alert">') );

						if(form.labelWidth > 0)
						{
							if(_.isNil(row.label))
							{
								if(row.columns.length)
								{
									if(row.columns[0].attr('colspan'))
										row.columns[0].attr('colspan', +row.columns[0].attr('colspan') + 1);
									else
										row.columns[0].attr('colspan', '2');
								}
							}
							else
							{
								element.append
								(	$('<td>').addClass('label')
									.append(row.label)
								);
							}
						}

						$.each
						(	row.columns,
							function(k, column)
							{
								element
								.addClass(column.attr('rowClass'))
								.append
								(	$('<td class="cell">')
									.attr('colspan',	column.attr('colspan'))
									.append
									(
										column
										.uniqueId()
										.addClass('field')
									)
								)
								;
							}
						);

						if(options.row.rowValidator)
							options.row.rowValidator(element);

						if(row.sortable)
						{
							element.draggable
							(
								{
									axis:				'y',
									scroll:				true,
									//containment:		the parent form...
									cursor:				'ns-resize',
									handle:				element.find('.ui-icon.ui-icon-carat-2-n-s'),
									helper:				function()
									{
										let helper	= $('<div class="ui-state-active">').css
										(
											{
												display:			'flex',
												'flex-direction':	'row',
											}
										)

										element.children().each
										(	function()
											{
												helper.append
												(	$('<span>')
													.css
													(
														{
															width:		$(this).innerWidth(),
															height:		$(this).innerHeight(),
															margin:		0,
															padding:	0,
															border:		'none',
														}
													)
													.html($(this).html())
												)
											}
										);

										return helper;
									}
								}
							)

							element.droppable
							(
								{
									drop:				function(event, ui)
									{
										$(this).before(ui.draggable);
									}
								}
							)
						}
					}

					if(form.buttonWidth > 0)
					{
						element
						.append( $('<td class="button">') );
					}
				}

				element.trigger('errorChange');
			}
		}
	);
}

interface JQueryElizaNamespace
{
	UIform_row(options?: Widget.UIform_row.Options, element?: JQuery): Widget.UIform_row.Widget
}

interface JQuery
{
	UIform_row(...args: any[]):		any;
}
