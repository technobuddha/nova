namespace Widget.GrammarPane
{
	export interface Options	extends Widget.Pane.Options
	{
		upload:															boolean;
	}

	export interface Widget		extends Widget.Pane.Widget
	{
		options:														Options;

		setValue(grammarDefinition: Grammars.GrammarDefinition):		JQueryPromise<void>;
	}

	const	_uploaded		= '[Local File]';
	const	_mappingPattern	= /^([^\s:]+)\s*::\s*(?:\<([^>]+)\>\s*)?([^,:!]*)(?:,\s*([^:!]+))?(?:::\s*([^!]+))?(?:\s*!+\s+(.*))?$/;

	//#region _display
	function _display(text, grammarDefinitionType)
	{
		text = text.replace(/\r/gm, '');
		if(grammarDefinitionType === Grammars.definitionTypes['Mappings'])
		{
			let table;
			let panel	= $('<div class="details">')
			.append
			(	table = $('<table class="stripe">')
				.append
				(	$('<tr>')
					.append( $('<th>').text('Grammar Name') )
					.append( $('<th>').text('Semantic Values') )
					.append( $('<th>').text('Additional Semantics') )
					.append( $('<th>').text('Question Label') )
					.append( $('<th>').text('Regular Expression') )
					.append( $('<th>').text('Comments') )
				)
			);
			let lines	= text.split('\n');

			for(let i = 0; i < lines.length; ++i)
			{
				let line	= lines[i];
				let match	= line.match(_mappingPattern);

				if(match)
				{
					table.append
					(	$('<tr>')
						.append( $('<td>').text(match[1]) )
						.append( $('<td>').text(match[3]) )
						.append( $('<td>').text(match[4]) )
						.append( $('<td>').text(match[2]) )
						.append( $('<td>').text(match[5]) )
						.append( $('<td>').text(match[6]) )
					);
				}
				else
				if(line.trim() === '')
				{
					table.append
					(	$('<tr>')
						.append( $('<td colspan="6">').text(String.nbsp) )
					);
				}
				else
				{
					table.append
					(	$('<tr class="comment">')
						.append( $('<td colspan="6">').text(line) )
					);
				}
			}
			return panel;
		}
		else
		{
			return $('<pre class="display">').text(text);
		}
	}
	//#endregion

	$.widget
	(	'eliza.grammarPane',
		$.eliza.pane,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Grammar',
				upload:				false,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget				= <Widget>this;
				let options				= widget.options;
				let element				= widget.element;

				widget._super();

				element
				.addClass('grammarPane')
			},
			//#endregion
			//#region override(pane) _createToolbar
			_createToolbar:			function(): Array<Tools.Item>
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					new Tools.Button
					(
						{
							className:	'save',
							icon:		'eliza-icon-upload',
							label:		'Upload',
							onClick:	() => { widget.save();										},
							enabled:	() => { return element.find('[errorID]').length === 0;		}
						}
					)
				];
			},
			//#endregion
			//#region override(pane) _beforeSave
			/*
			 *	@description			Extends the base method to add a warning that an existing grammar will be overridden
			 */
			_beforeSave: function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							let name	= element.find('[name=name]').val();

							if(options.upload && Grammars.names.includes(name))
							{
								Dialogs.action
								(
									{
										title:		'Overwrite Grammar',
										message:	$('<p>The Grammar Definition "' + name + '" already exists.<br/>Do you want to overwrite it?</p>'),
										buttons:
										[
											{ action: 'override', text: 'Yes',	icons: { primary: 'ui-icon-disk' } }
										],
										cancel:		{ text: 'No' }
									}
								)
								.done
								(	function(action)
									{
										switch(action)
										{
											case 'override':
											{
												$('.grammarsPage').grammarsPage('overwrite', name);
												widget._setOption('upload',		false);
												defer.resolve();
											}
										}
									}
								)
								.fail(defer.reject);
							}
							else
								defer.resolve();
						}
					)
					.fail(defer.reject);
				}).promise();
			},
			//#endregion
			//#region override(pane) _save
			/*
			 *	@description			Implement the virual method to saveAs the pane to the server
			 */
			_save:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					widget._super()
					.done
					(	function()
						{
							let original							= element.data('originalName');
							let grammarDefinition					= new Grammars.GrammarDefinition();
							grammarDefinition.Name					= element.find('[name=name]').val();
							grammarDefinition.OutreachType			=  element.find('[name=outreachType]').val();
							grammarDefinition.GrammarDefinitionType	= element.find('[name=grammarDefinitionType]').val();
							grammarDefinition.Language				= element.find('[name=language]').val();
							grammarDefinition.Text					= element.find('[name=text]').val();

							Grammars.Service.set(grammarDefinition, element.data('originalName'))
							.done
							(	function()
								{
									$('.grammarsPage').grammarsPage('saved', original, grammarDefinition.Name);
									widget._setOption('upload',		false);
									widget._setOption('title',		grammarDefinition.Name);
									widget._setOption('dirty',		false);
									element.data('originalName',	grammarDefinition.Name);

									defer.resolve();
								}
							)
							.fail(defer.reject)
							;
						}
					)
					.fail(defer.reject)
					;
				}).promise();
			},
			//#endregion
			//#region override(pane) friendlyName
			friendlyName:				function()
			{
				return 'Grammars';
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:					function(grammarDefinition)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				element.empty()
				.data('originalName',	options.upload ? _uploaded : grammarDefinition.Name)
				//#region form
				.append
				(	UI.Form.create
					(
						{
							labelWidth:		180,
							columnWidth:	300,
							rows:
							[
								{
									label: 'Name',
									columns:
									[
										UI.Field.text
										(	grammarDefinition.Name,
											{
												name:		'name',
												change:		function() { if(!options.upload) widget._setOption('title', $(this).val()); },
												validator:	function(control)
												{
													let name	= control.val();

													if(name.trim() === String.empty)
														return 'Name is required';
													else
													if(!options.upload && name !== element.data('originalName') && Grammars.names.includes(name))
														return 'Grammar already exists';
													else
														return null;
												}
											}
										)
									]
								},
								{
									label:	'Outreach Type',
									columns:
									[
										UI.Field.select
										(	grammarDefinition.OutreachType as string,
											{
												name:		'outreachType',
												values:		Grammars.outreachTypes
											}
										)
									]
								},
								{
									label: 'Type',
									columns:
									[
										UI.Field.select
										(	grammarDefinition.GrammarDefinitionType,
											{
												name:		'grammarDefinitionType',
												values:		Grammars.definitionTypes,
												change:		function()
												{
													element.find('.display').replaceWith( _display( element.find('[name=text]').val(), element.find('[name=grammarDefinitionType]').val()) );
													if(element.find('[name=grammarDefinitionType]').val() === 'Mappings')
														element.find('[name=language]').parents('tr').removeClass('invisible');
													else
														element.find('[name=language]').parents('tr').addClass('invisible');
												}
											}
										)
									]
								},
								{
									label:	'Language',
									columns:
									[
										UI.Field.select
										(	grammarDefinition.Language,
											{
												name:		'language',
												values:		Languages.select
											}
										)
									],
									className: grammarDefinition.GrammarDefinitionType === 'Mappings' ? null : 'invisible'
								},
								{
									label:		'',
									columns:
									[
										UI.Field.textarea
										(	grammarDefinition.Text,
											{
												name: 'text',
											}
										)
									],
									className:	'invisible'
								}
							]
						}
					)
				)
				.append( _display(grammarDefinition.Text, grammarDefinition.GrammarDefinitionType) );
				//#endregion

				widget._setOption('title',		options.upload ? _uploaded : grammarDefinition.Name);
			},
			//#endregion
		}
	);
}

interface JQuery
{
	grammarPane(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	grammarPane: JQueryUI.Widget;
}

