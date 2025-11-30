namespace Widget.ModuleSelect
{
	import Automatic = Widget.Undoable.Automatic;

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		_onUpdate(event: JQueryEventObject, ui: any):		void;
		_onTested():										void;

		_refreshChildren():									void;

		setValue(value: ModuleComponents.ModuleSelect):			JQueryPromise<void>;
		getValue():											ModuleComponents.ModuleSelect;
	}

	$.widget
	(	'eliza.moduleSelect',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region options
			options:
				<Options>
				{
					'options': true
				},
			//#endregion
			//#region _create
			_create: function()
			{
				let widget = <Widget>this;
				let element = widget.element;
				let options = widget.options;

				widget._super();

				element
					.addClass('block')
					.attr('type', 'moduleSelect')
					.append
					($('<div class="border">')
						.append
						($('<div class="content">')
							.append
							(
								$('<div class="details">')
								.append(
									$('<span name="select" class="action">').text('Select'))
								.append(
									$('<div name="label">').paragraph(
										$.extend(widget._passthroughOptions(),
										{
											required: true,
											title: 'Label',
											label: 'Label',
											placeholder: 'Label'
										})
									)
									.on('update do', ()=> widget._refreshChildren())
								)
								.append(
									$('<div name="on" class="description">')
									.text('on')
								)
								.append(
									$('<div name="definition">')
									.definition
									($.extend(widget._passthroughOptions(),
											{
												limitToChoices: true,
												showMatchesOnly: true,

												alternation: false,
												constant: false,
												definitionList: true,
												parameter: true,
												promptBuilder: false,
												schedule: false,
												synthesized: false,
												variable: false,
												user: true,
												system: true,
												question: true,
												internal: true,
												allowEdit: true,

											}
										)
									)
								)
								.append(// edited in the Options
									$('<input type="hidden" name="initialSequenceNumber">')
								)
							)
							.append
							($('<div class="branches">')
								.append($('<div class="gutter left">'))
								.append
								($('<div class="lane">')
									.append($('<div>').assemblyComponentInserter(widget._passthroughOptions()))
								)
								.append($('<div class="gutter right">'))
							)
						)
					)
					.on('update', (event, ui) => widget._onUpdate(event, ui))
					.on('tested', () => widget._onTested())
					.on('refreshChildren', (event)=>
					{
						event.stopImmediatePropagation();
						widget._refreshChildren();
					});
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly: function(readonly)
			{
				let widget = <Widget>this;

				widget._super(readonly);
				let details	= widget._content().children('.details');

				details.children('[name=label]').paragraph('option', 'readonly', readonly);
				details.children('[name=definition]').definition('option', 'readonly', readonly);

				widget._lane().children('.moduleComponent[type=selectConditionBlock]').each
				(function()
					{
						$(this).selectConditionBlock('option', 'readonly', readonly);
					}
				);
			},
			//#endregion
			//#region override(moduleComponent) _lane
			_lane: function()
			{
				let widget = <Widget>this;

				return widget._content().children('.branches').children('.lane');
			},
			//#endregion
			//#region _onUpdate
			_onUpdate: function(event, ui)
			{
				let widget = <Widget>this;

				widget.validate();
			},
			//#endregion
			//#region _onTested
			_onTested: function()
			{
				let widget = <Widget>this;
				let element = widget.element;
				let passed = 0;
				let failed = 0;
				let total = 0;

				widget._lane().find('.moduleComponent').each
				(function()
					{
						++total;
						if ($(this).hasClass('passed')) ++passed;
						if ($(this).hasClass('failed')) ++failed;
					}
				);

				if (passed === total)
					element.addClass('passed').removeClass('failed filtered');
				else if (failed > 0)
					element.addClass('failed').removeClass('passed filtered');
				else
					element.removeClass('passed failed filtered');
			},
			//#endregion
			//#region override(moduleComponent) test
			test: function(profile)
			{
				let widget = <Widget>this;
				let element = widget.element;
				let ok = null;

				let ms = widget.getValue();
				let seq = 0;
				widget._lane().children('.moduleComponent').each
				(function()
					{
						let childElement = $(this);
						switch (childElement.attr('type'))
						{
							case 'selectConditionBlock':
							{
								let cond = new Conditions.ConditionExpression();
								cond.ConditionVariable = ms.DefinitionName;
								cond.ConditionOperator = 'IS';
								cond.ConditionValues = [seq.toString()];
								childElement.moduleComponent('option', 'testCondition', cond);
								try
								{
									let value = childElement.moduleComponent('test', profile, ok);

									if (value !== null)
										ok = ok || value;
								}
								finally
								{
									childElement.moduleComponent('option', 'testCondition', null);
								}
								break;
							}
						}
						seq++;
					}
				);

				return ok;
			},
			//#endregion

			//#region override(moduleComponent) inserted
			inserted: function()
			{
				let widget = <Widget>this;

				widget.validate();
			},
			//#endregion
			//#region _refreshChildren
			_refreshChildren: function()
			{
				let widget = <Widget>this;
				let content	= widget._content();
				let label = content.find('.details>[name=label]').val();

				content.find('.branches>.lane>.selectConditionBlock').each((index, elem)=> 
					$(elem).selectConditionBlock('setLabel', label, index + 1));
			},
			//#endregion
			//#region override(moduleComponent) validate
			validate:									function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(errorMessage);
				let details	= widget._content().children('.details');
				details.children('[name=label]').paragraph('validate');
				details.children('[name=definition]').definition('validate');
			},
			//#endregion
			//#region override(moduleComponent) setValue
			setValue:									function(select)
			{
				let widget	= <Widget>this;
				let element = widget.element;
				let options	= widget.options;
				let details	= widget._content().children('.details');

				return $.Deferred<void>(function(defer)
				{
					if(select instanceof ModuleComponents.ModuleSelect)
					{
						$.when
						(
							widget._super(select),
							details.children('[name=label]').paragraph('setValue', select.Label),
							details.children('[name=definition]').definition('setValue', select.DefinitionName)
						)
						.done
						(	function()
							{
								details.children('[name=initialSequenceNumber]').val(select.InitialSequenceNumber.toString());
								let lane	= widget._lane().empty();

								lane
								.append
								(	_.map
									(	select.When,
										(conditionBlock) =>
										$('<div>').branchComponentInserter($.extend({ id: conditionBlock.ID, owner: 'moduleSelect'}, widget._passthroughOptions()))
										.add(conditionBlock.widget(widget._passthroughOptions()))
									),
									$('<div>').branchComponentInserter($.extend({ owner: 'moduleSelect'}, widget._passthroughOptions()))
								);
								widget._checkIsEditable(false, true);
								widget.validate();
								widget._refreshChildren();
								defer.resolve();

							}
						)
						.fail(defer.reject)
						;
					}
					else
						throw new TypeError('setValue must be called with type ModuleSelect');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:									function()
			{
				let widget				= <Widget>this;
				let element				= widget.element;
				let details	= widget._content().children('.details');

				let select			= new ModuleComponents.ModuleSelect(widget._super());
				select.Label = details.children('[name=label]').paragraph('getValue');
				select.DefinitionName = details.children('[name=definition]').definition('getValue');
				select.InitialSequenceNumber = parseInt(details.children('[name=initialSequenceNumber]').val());

				widget._lane().children().each
				(	function()
					{
						switch($(this).attr('type'))
						{
							case 'selectConditionBlock':
							{
								select.When.push($(this).selectConditionBlock('getValue'));
								break;
							}

						}
					}
				);

				return select;
			},
			//#endregion

			/**
			 * Supports the 'childAdded' event.
			 */
			_onChildAdded:	function()
			{
				(<Widget>this)._refreshChildren();
			},
			/**
			 * Supports the 'childAdded' event.
			 */
			_onChildRemoved: function()
			{
				(<Widget>this)._refreshChildren();
			},

			//#region override(moduleComponent) optionsDialog
			/**
			 * Actual option value is stored in name=initialSequenceNumber
			 * @returns {} 
			 */
			optionsDialog:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				if (widget.isEditable)
					Dialogs.form
					(
						{
							title:		'Options for Select',
							form:
							{
								labelWidth:		400,

								columnWidth:	50,
								rows:
								[
									{
										label: 'Initial sequence number',
										columns:
										[
											UI.Field.text
												(content.find('[name=initialSequenceNumber]').val(),
													{
														name: 'initialSequenceNumber',
														disableEnterKey: true,					
														required: true,			
														placeholder: 'Initial sequence number',
														pattern: '[0-9]{0,2}',		
														trim: true,						
													}
												)
										]
									},
								]

							}
						}
					)
					.done
					(	function(form)
						{
							if (widget.isEditable)
							{
								content.find('.details>[name=initialSequenceNumber]').val(form.find('[name=initialSequenceNumber]').val());
								element.closest('.pane').pane('option', 'dirty', true);
								widget._refreshChildren();
							}
						}
					);

			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	moduleSelect(options?: Widget.ModuleSelect.Options, element?: JQuery): Widget.ModuleSelect.Widget;
}


interface JQuery
{
	moduleSelect:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'editable'):					boolean;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'option',		option: 'editable',	value: boolean):	JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.ModuleSelect;
		//(command: 'value',		value: ModuleComponents.Note):			JQuery;
		(...args: any[]): any;
	}
}



