namespace Widget.Condition
{
	import Value	=	Conditions.Condition;

	export interface Options extends Widget.Undoable.Options
	{
		definitions:					StringDictionary<Definitions.Definition> | (() => StringDictionary<Definitions.Definition>);
		module:							() => Modules.Module;
		definitionPlaceholder:			string;
		/**
		When true, definitions lists are filtered to show only items recognized to have date info.
		*/
		filterForDates?:			boolean;
	}

	export interface Widget extends Widget.Undoable.Widget
	{
		options:					Options;

		_applyReadOnlyExpression(node: JQuery, readonly: boolean):			void;
		_applyReadOnlyGroup(node: JQuery, readonly: boolean):				void;
		_getDefinitions():													StringDictionary<Definitions.Definition>;
		_configureConditionDefinition(target: JQuery):						void;
		_configureConditionOperator(target: JQuery):						void;
		_configureConditionValues(target: JQuery):							void;
		_configureConditionDateElements(target: JQuery):					void;
		_configureConditionDateValueSource(target: JQuery):					void;
		_configureConditionDateIntervalFields(target: JQuery):				void;
		_updateConditionValuesAsDefinition(target: JQuery):					void;
		_fetchExpression(node: JQuery):										Conditions.ConditionExpression;
		_fetchGroup(node: JQuery):											Conditions.ConditionGroup;
		_fetchDateElements(node: JQuery):									Conditions.ConditionDateElements;
		_fetchDateValueSource(node: JQuery):								Conditions.ConditionDateValueSource;
		_fetchNumberOfDays(node: JQuery):									number;
		_fetchRelationOperator(node: JQuery):								Conditions.ConditionDateRelationOperator;
		_fetchIntervalDateElements(node: JQuery):							Conditions.ConditionIntervalDateElements;
		_populateDateElements(node: JQuery, val: Conditions.ConditionDateElements): void;
		_populateDateValueSource(node: JQuery, val: Conditions.ConditionDateValueSource): void;
		_populateNumberOfDays(node: JQuery, val: number):					void;
		_populateRelationOperator(node: JQuery, val: Conditions.ConditionDateRelationOperator): void;
		_populateIntervalDateElements(node: JQuery, val: Conditions.ConditionIntervalDateElements): void;
		_filterExpression(node: JQuery, filter: any):						boolean;
		_filterGroup(node: JQuery, filter: any):							boolean;
		_legendExpression(node: JQuery):									string;
		_legendGroup(node: JQuery):											string;

		_populate(condition: Conditions.Condition):							JQuery;
		_deleteExpressionButton():											JQuery;
		_deleteGroupButton():												JQuery;
		_definitionEditor():												JQuery;
		_operatorEditor():													JQuery;
		_valueEditor():														JQuery;
		_valuePrefixText():													JQuery;
		_valueSourceEditor():												JQuery;
		_dateIntervalFieldsEditor():										JQuery;
		_conjunctionEditor():												JQuery;
		_addConditionButton():												JQuery;
		_dateElementsEditor():												JQuery;
		_intervalDateElementsEditor():										JQuery;
		_lastDateValueSource:												Conditions.ConditionDateValueSource;
		_isDateExpression(node: JQuery):									boolean;
		_isDateIntervalExpression(node: JQuery):									boolean;

		filter(filter: any):												boolean;
		legend():															string;
		canTransformToSimple():												boolean;
		canTransformToComplex():											boolean;
		canTransformToNormalExpression():									boolean;
		canTransformToDateExpression():										boolean;
		canTransformToDateIntervalExpression():								boolean;
		transformToSimple():												boolean;
		transformToComplex():												boolean;
		transformToNormalExpression():										boolean;
		transformToDateExpression():										boolean;
		transformToDateIntervalExpression():								boolean;
		_promptToTransform():												void;
		populateTransformMenu(menuItems: any[]):							void;
		setValue(condition: Value):											JQueryPromise<void>;
		getValue():															Value;
		renameDefinition(originalName: string, newName: string):			boolean;
	}


	$.widget
	(	'eliza.condition',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				definitions:			null,
				module:					null,
				definitionPlaceholder:	'Definition',
				filterForDates:			false
			},
			_setOption:		function(key, value)
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let element		= widget.element;
				let prev = options[key];
				widget._super(key, value);

			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget._lastDateValueSource = 'DEFINITION';

				//#region when definitions changed
				if(widget.pageState)
				{
					widget.pageState
					.on
					(	'DEFINITION:updated DEFINITION:removed',
						function(key)
						{
							element.find('[name=conditionDefinition]').each
							(	function()
								{
									let  parent = $(this).parent();
									widget._configureConditionDefinition(parent);
									widget._configureConditionDateElements(parent);
									widget._configureConditionOperator(parent);
									widget._configureConditionDateIntervalFields(parent);
									widget._configureConditionValues(parent);
									widget._configureConditionDateValueSource(parent);

									$(this).definition('validate');
								}
							)

						}
					);
				}
				//#endregion

				element
				.addClass('condition')
				;

				widget.setValue(new Conditions.ConditionExpression());
			},
			//#endregion
			//#region override(undoable) _setStateSelect
			_setStateSelect:							function(select)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('[name=conditionValues]').each
				(	function()
					{
						$(this).comboboxRepeater('expand');
					}
				);

				widget._super(select);

				element.find('[name=conditionValues]').each
				(	function()
					{
						$(this).comboboxRepeater('contract');
					}
				);
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:				function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let cond	= element.children().first();

				widget._super(readonly);

				if(cond.hasClass('conditionExpression'))
					widget._applyReadOnlyExpression(cond, readonly);
				else
				if(cond.hasClass('conditionGroup'))
					widget._applyReadOnlyGroup(cond, readonly);
			},
			//#endregion
			//#region _applyReadOnlyExpression
			_applyReadOnlyExpression:	function(node, readonly)
			{
				node.find('[name=conditionDefinition]').definition('option', 'readonly', readonly);
				node.find('[name=conditionDateElements]').dropdown('option', 'readonly', readonly);
				node.find('[name=conditionOperator]').dropdown('option', 'readonly', readonly);
				node.find('[name=conditionValues]').comboboxRepeater('option', 'readonly', readonly);
				node.find('[name=conditionDateValueSource] input:radio').attr('disable', readonly? 'disable': '');

			},
			//#endregion
			//#region _applyReadOnlyGroup
			_applyReadOnlyGroup:				function(node, readonly)
			{
				let widget	= <Widget>this;

				node.find('[name=conditionConjunction]').dropdown('option', 'readonly', readonly);

				node.find('.conditionExpression, .conditionGroup').each
				(	function()
					{
						if($(this).hasClass('conditionExpression'))
							widget._applyReadOnlyExpression($(this), readonly);
						else
						if($(this).hasClass('conditionGroup'))
							widget._applyReadOnlyGroup($(this), readonly);
					}
				);
			},
			//#endregion
			//#region _getDefinitions
			_getDefinitions:			function()
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let definitions	= options.definitions;

				return	definitions
						? (_.isFunction(definitions) ? definitions() : definitions)
						: (widget.pageState && widget.pageState.application ? widget.pageState.application.Definitions : {});
			},
			//#endregion
			//#region _deleteExpressionButton
			_deleteExpressionButton:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return 	$('<span class="ui-icon ui-icon-trash conditionButton" tabindex="0" title="Delete Condition">')
				.on
				(	'click',
					function()
					{
						if(widget.isEditable)
						{
							let condition	= $(this).closest('.parenthesis');

							if(condition.children().length > 2 /* counting the 'inserter' row */)
							{
								widget.do(() => $(this).parent().parent().remove());
								element.trigger('update');
							}
							else
							{
								Bubble.show
								(
									{	my:			'left bottom',
										at:			'left top',
										of:			$(this),
										className:	'error',
										contents:	$('<p>').text('You cannot delete the only item.')
									}
								);
							}
						}
					}
				)
				.clickable();
			},
			//#endregion
			//#region _deleteGroupButton
			_deleteGroupButton:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	$('<span class="ui-icon ui-icon-trash conditionButton" tabindex="0">')
				.attr('title', 'Delete Condition Group')
				.clickable()
				.on
				(	'click',
					function()
					{
						if(widget.isEditable)
						{
							if($(this).closest('.parenthesis').children().length > 2)
							{
								widget.do(() => $(this).closest('.conditionGroup').remove());
								element.trigger('update');
							}
							else
							{
								Bubble.show
								(
									{	my:			'left bottom',
										at:			'left top',
										of:			$(this),
										className:	'error',
										contents:	$('<p>').text('You cannot delete the only item.')
									}
								);
							}
						}
					}
				)
			},
			//#endregion
			//#region _definitionEditor
			_definitionEditor:							function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;

		return	$('<div name="conditionDefinition">')
				.definition
				(
					{
						redirectDo:		widget,
						required:		true,
						alternation:	false,
						definitionList:	true,
						promptBuilder:	true,
						pageState:		widget.pageState.proxy,
						module:			options.module,
						placeholder:	options.definitionPlaceholder
					}
				)
				//#region on update
				.on
				(	'update',
					function()
					{
						let parent = $(this).parent();
						widget._configureConditionDateElements(parent);
						widget._configureConditionOperator(parent);
						widget._configureConditionDateIntervalFields(parent);
						widget._configureConditionValues(parent);
						widget._configureConditionDateValueSource(parent);
						widget.pageState.fire('CONDITION:updated');

					// transform prompt shown only at the top level.
						let container = parent.parent().closest('.conditionGroup,.conditionExpression,.condition').first();

						if (!container.hasClass('conditionGroup') && !widget._isDateExpression(parent) &&
							!widget._isDateIntervalExpression(parent))
						{
							widget._promptToTransform();
						}
					}
				)
				//#endregion
			},
			//#endregion
			//#region _operatorEditor
			_operatorEditor:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	$('<div name="conditionOperator">')
				.dropdown
				(
					{
						redirectDo:					widget,
						pageState:					widget.pageState.proxy,
						required:					true,
						placeholder:				'Operator',
						title:						'Operator',
						choices:					Conditions.ConditionExpressionUtilities.defaultConditionOperators	//!!NOTE: Originally had ISOPENED and ISCLOSED. Not sure they are needed as the last two require selecting a specific definition
					}
				)
				//#region on update
				.on
				(	'update',
					function()
					{
						widget._configureConditionValues($(this).parent());
					}
				)
				//#endregion
				;
			},
			//#endregion
			//#region _dateIntervalFieldsEditor:
			_dateIntervalFieldsEditor:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return	$('<div class="dateIntervalContainer">')
					.append( $('<div name="conditionNumberOfDays">').inputEditor({
						type:			'integer',
						redirectDo:		widget,
						pageState:		widget.pageState.proxy,
						required:		true,
						placeholder:	'Days',
						title:			'Number of Days',
						min:			1
					}))
					.append($('<span>').text(' days '))
					.append( $('<div name="conditionRelationOperator">').dropdown({
						redirectDo:		widget,
						pageState:		widget.pageState.proxy,
						required:		true,
						placeholder:	'Relation',
						title:			'Relation to second Date',
						choices:		Conditions.ConditionExpressionUtilities.dateIntervalConditionRelationOperators
					}));
			},
			//#endregion
			//#region _valueEditor
			_valueEditor:										function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	$('<div name="conditionValues">')
				.comboboxRepeater
				(
					{
						redirectDo:		widget,
						pageState:	widget.pageState.proxy,
					}
				).
				on('update',
					function(evt: JQueryEventObject)
					{
						let target = $(evt.currentTarget).closest('.conditionExpression');
						widget._updateConditionValuesAsDefinition(target);
					}
				)
				;
			},
			//#endregion
			//#region _valuePrefixText:
			_valuePrefixText:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return	$('<span name="conditionValuesPrefix">');
			},
			//#endregion
			//#region _valueSourceEditor
			_valueSourceEditor:			function(): JQuery
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let dbID1	= $.uniqueId();
				let dbID2	= $.uniqueId();

				let buttonset = $('<div name="conditionDateValueSource">').uniqueId();
				buttonset.append
				(	$('<input type="radio">')
					.prop('id',			dbID1)
					.prop('checked',	true)
					.attr('name',		buttonset.prop('id'))
					.attr('value',		'Definitions')
					.on
					(	'click',
						function(evt: JQueryEventObject)
						{
							if (widget.isEditable && widget._lastDateValueSource === 'TEXT')
							{
								// for undo to capture the old value, reassign the old value
								let target = $(evt.currentTarget).closest('.conditionExpression');
								widget._populateDateValueSource(target, 'TEXT');
								widget.do(()=>
								{
									widget._populateDateValueSource(target, 'DEFINITION');
									widget._configureConditionValues(target);
									target.find('[name=conditionValues]').comboboxRepeater('setValue', ['']);
								});
								target.closest('.pane').pane('option', 'dirty', true);
							}
						}
					)
				)
				.append
				(	$('<label>').attr('title', 'Value contains a Definition')
					.attr('for',	dbID1)
					.append( $('<span>').addClass('ui-icon eliza-icon-definitions') )
				)
				.append
				(	$('<input type="radio">')
					.prop('id',			dbID2)
					.prop('checked',	false)
					.attr('name',		buttonset.prop('id'))
					.attr('value',		'Text')
					.on
					(	'click',
						function(evt: JQueryEventObject)
						{
							if (widget.isEditable && widget._lastDateValueSource === 'DEFINITION')
							{
								let target = $(evt.currentTarget).closest('.conditionExpression');
								// for undo to capture the old value, reassign the old value
								widget._populateDateValueSource(target, 'DEFINITION');
								widget.do(()=>
								{
									widget._populateDateValueSource(target, 'TEXT');
									widget._configureConditionValues(target);
									target.find('[name=conditionValues]').comboboxRepeater('setValue', ['']);
								});
								target.closest('.pane').pane('option', 'dirty', true);
							}
						}
					)
				)
				.append
				(	$('<label>').attr('title', 'Value is as shown')
					.attr('for',	dbID2)
					.append( $('<span>').addClass('ui-icon ui-icon-pencil'))
				)
				.buttonset();
				return buttonset;
			},
			//#endregion
			//#region _dateElementsEditor
			_dateElementsEditor:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

		return	$('<div name="conditionDateElements">')
				.dropdown
				(
					{
						redirectDo:					widget,
						pageState:					widget.pageState.proxy,
						required:					false,
						placeholder:				'Using',
						title:						'Using Date Elements',
						choices:					Conditions.ConditionExpressionUtilities.defaultConditionDateElements,
						limitToChoices:				true
					}
				)
				//#region on update
				.on
				(	'update',
					function()
					{
						let parent = $(this).parent();
						widget._configureConditionOperator(parent);
						widget._configureConditionValues(parent);
						widget._configureConditionDateValueSource(parent);
					}
				)
				//#endregion
				;
			},
			//#endregion
			//#region _intervalDateElementsEditor
			_intervalDateElementsEditor:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

		return	$('<div name="conditionIntervalDateElements">')
				.dropdown
				(
					{
						redirectDo:					widget,
						pageState:					widget.pageState.proxy,
						required:					false,
						placeholder:				'Using',
						title:						'Using Date Elements',
						choices:					Conditions.ConditionExpressionUtilities.defaultConditionIntervalDateElements,
						limitToChoices:				true,
						tabAfterClickToClose:		false
					}
				)
				.addClass('indicator')
				//#region on update
				.on
				(	'update',
					function()
					{
						let parent = $(this).parent();
						let errorOP = false;
						let cO = parent.find('[name=conditionOperator]');
						let val = widget._fetchIntervalDateElements(parent);
						if (val === 'DATEWITHOUTYEAR')
						{
							let op = cO.val();
							if (op === 'DATEINTERVALISATLEAST')
								errorOP = true;
						}
						widget._configureConditionOperator(parent);
						// to report a required field error
						// Done after configure because configure fixes an error to be the first of the valid values
						if (errorOP)
							cO.val('');

					}
				)
				//#endregion
				;
			},
			//#endregion
			//#region _conjunctionEditor
			_conjunctionEditor:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	$('<div name="conditionConjunction" required="required">')
				.dropdown
				(
					{
						redirectDo:		widget,
						choices:
						{
							AND:		'All',
							OR:			'Any'
						},
						placeholder:	'Operator',
						pageState: widget.pageState.proxy,
					}
				)
				;
			},
			//#endregion
			//#region _addConditionButton
			_addConditionButton:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let allowsDateExpr = widget.pageState.application || widget.pageState.applicationFn;

		return	$('<div class="addCondition conditionButton" tabindex="0">')
				.attr('title', 'Add Condition')
				.toggleClass('noDateExpression', !allowsDateExpr)
				//#region on focus
				.on
				(	'focus',
					function()
					{
						if(widget.isEditable)
						{
							let menu = $('<ul class="addConditionMenu">')
							//#region Expression
							.append
							(	$('<li class="ui-state-default ui-state-highlight">').text('Expression')
								.on
								(	'click',
									function()
									{
										let	newNode			=	widget._populate(new Conditions.ConditionExpression());

										widget.do(() => $(this).closest('.addCondition').before(newNode));
										element.trigger('update');

										Delay(() => newNode.focusNext(2));	// 1=delete icon 2= definition
										$(this).closest('.addConditionMenu').remove();
									}
								)
							)
							//#endregion
							//#region Group
							.append
							(	$('<li class="ui-state-default">').text('Group')
								.on
								(	'click',
									function()
									{
										let self = this;

										widget.do
										(	function()
											{
												let parentConjunction	= $(self).closest('.conditionGroup').children('.contents').children('.conditionConjunction').children('[name=conditionConjunction]').val();
												let conditionGroup		= new Conditions.ConditionGroup();
												conditionGroup.ConditionConjunction	= parentConjunction === 'AND' ? 'OR' : 'AND';
												conditionGroup.Conditions			= [ new Conditions.ConditionExpression() ];

												let newNode = widget._populate(conditionGroup);

												$(self).closest('.addCondition').before(newNode);
												Delay(() => newNode.focusNext(2));	// 1=delete icon 2= any/all
											}
										);
										element.trigger('update');
										$(self).closest('.addConditionMenu').remove();
									}
								)
							);
							//#endregion

							//#region DateExpression
							if (allowsDateExpr)
								menu.append
								(	$('<li class="ui-state-default">').text('Date Expression')
									.on
									(	'click',
										function()
										{
											let	newNode			=	widget._populate(new Conditions.ConditionDateExpression());

											widget.do(() => $(this).closest('.addCondition').before(newNode));
											element.trigger('update');

											Delay(() => newNode.focusNext(2));	// 1=delete icon 2= definition
											$(this).closest('.addConditionMenu').remove();
										}
									)
								)
								.append
								(	$('<li class="ui-state-default">').text('Date Interval')
									.on
									(	'click',
										function()
										{
											let	newNode			=	widget._populate(new Conditions.ConditionDateIntervalExpression());

											widget.do(() => $(this).closest('.addCondition').before(newNode));
											element.trigger('update');

											Delay(() => newNode.focusNext(2));	// 1=delete icon 2= definition
											$(this).closest('.addConditionMenu').remove();
										}
									)
								);

							//#endregion
							//#region on mouseover
							menu
							.on
							(	'mouseover',
								'li',
								function()
								{
									$(this).parent().children().removeClass('ui-state-highlight');
									$(this).addClass('ui-state-highlight');
								}
							)
							//#endregion
							$(this).append(menu);
						}
					}
				)
				//#endregion
				//#region on blur
				.on
				(
					'blur',
					function()
					{
						element.find('.addConditionMenu').remove();
					}
				)
				//#endregion
				//#region on keydown
				.on
				(	'keydown',
					function(event)
					{
						let ul			= element.find('ul');
						let lis			= ul.find('li');
						let highlight	= lis.filter('.ui-state-highlight').first();
						let index		= lis.index(highlight);
						let length		= lis.length;

						lis.removeClass('ui-state-highlight');
						//#region right / down
						if
						(
							event.which === Keycode.arrowDown			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.arrowRight			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
						)
						{
							event.preventDefault();
							index += 1;
							if(index >= length)	index -= length;
							if(index <  0     ) index += length;
							lis.eq(index).addClass('ui-state-highlight');
						}
						//#endregion
						//#region left / up
						else
						if
						(
							event.which === Keycode.arrowUp				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.arrowLeft			&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
						)
						{
							event.preventDefault();
							index -= 1;
							if(index >= length)	index -= length;
							if(index <  0     ) index += length;
							lis.eq(index).addClass('ui-state-highlight');
						}
						//#endregion
						//#region a-z
						else
						if(event.which >= Keycode.a && event.which <= Keycode.z && !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							let key = String.fromCharCode(event.which).toLowerCase();

							for(let i = 0; i < length; ++i)
							{
								if($(lis[i]).text()[0].toLowerCase() === key)
								{
									$(lis[i]).trigger('click');
									break;
								}
							}
						}
						//#endregion
						//#region space / enter
						else
						if
						(
							event.which === Keycode.space				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey) ||
							event.which === Keycode.enter				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey)
						)
						{
							event.preventDefault();
							highlight.trigger('click');
						}
						//#endregion
						//#region escape
						else
						if(event.which === Keycode.escape				&& !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
						{
							event.preventDefault();
							element.trigger('blur');
						}
						//#endregion
					}
				)
				//#endregion
			},
			//#endregion
			//#region _populate
			_populate:											function(condition: Conditions.Condition)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;

				if(condition instanceof Conditions.ConditionExpression)
				//#region conditionExpression
				{

					let row	= $('<div class="conditionExpression">')
					.append( $('<div class="command">').append(widget._deleteExpressionButton()) )
					.append( $('<div name="if" class="action">') )
					.append( widget._definitionEditor() )
					.append( widget._dateElementsEditor() )
					.append( widget._operatorEditor() )
					.append( widget._dateIntervalFieldsEditor() )
					.append( $('<div>').addClass('valuesContainer')
						.append( widget._valuePrefixText() )
						.append( widget._valueEditor() )
						.append( widget._valueSourceEditor() ))
					.append( widget._intervalDateElementsEditor() )
					;
					let showDateElements = condition instanceof Conditions.ConditionDateExpression;
					if (showDateElements)
						row.addClass('dateExpression');
					let showInterval = condition instanceof Conditions.ConditionDateIntervalExpression;
					if (showInterval)
						row.addClass('dateIntervalExpression');

					widget._configureConditionDefinition(row);
					row.find('[name=conditionDefinition]').definition('setValue', condition.ConditionVariable);

					widget._configureConditionDateElements(row);
					widget._populateDateElements(row, showDateElements ?
						(<Conditions.ConditionDateExpression>condition).DateElements : 'UNKNOWN');

					widget._configureConditionOperator(row);
					row.find('[name=conditionOperator]').dropdown('setValue', condition.ConditionOperator);

					widget._configureConditionDateIntervalFields(row);
					if (condition instanceof Conditions.ConditionDateIntervalExpression)
					{
						widget._populateNumberOfDays(row, condition.NumberOfDays);
						widget._populateRelationOperator(row, condition.RelationOperator);
						widget._populateIntervalDateElements(row, condition.DateElements);
					}
					// set datevalue source before values because of a dependency
					widget._configureConditionDateValueSource(row);
					widget._populateDateValueSource(row, showDateElements ? (<Conditions.ConditionDateExpression>condition).ValueSource : 'DEFINITION');


					widget._configureConditionValues(row);
					row.find('[name=conditionValues]').comboboxRepeater('setValue', condition.ConditionValues);
					widget._updateConditionValuesAsDefinition(row);	// this happens before and after setvalue intentionally


					return row;
				}
				//#endregion
				else
				if(condition instanceof Conditions.ConditionGroup)
				//#region conditionGroup
				{
			return	$('<div class="conditionGroup">')
					.append( $('<div class="command">').append(widget._deleteGroupButton()) )
					//#region contents
					.append
					(	$('<div class="contents">')
						//#region conditionConjunction
						.append
						(	$('<div class="conditionConjunction">')
							.append( $('<div name="if" class="action">') )
							.append( widget._conjunctionEditor().val(condition.ConditionConjunction) )
							.append
							(	$('<div name="ofTheFollowing" class="description">')
								.text('of the following conditions:')
							)
						)
						//#endregion
						//#region parenthesis
						.append
						(	$('<div class="parenthesis">')
							//#region subConditions
							.append
							(	_.map
								(	condition.Conditions,
									function(subCondition)
									{
										return widget._populate(subCondition);
									}
								)
							)
							//#endregion
							.append( widget._addConditionButton() )
						)
						//#endregion
					)
					//#endregion
					;
				}
				//#endregion
			},
			//#endregion
			//#region _configureConditionDefinition
			_configureConditionDefinition:	function(target)
			{
				let widget				= <Widget>this;
				let options				= widget.options;
				let all = widget._getDefinitions();
				target.find('[name=conditionDefinition]').definition('option', 'definitions',
					widget._isDateExpression(target) && options.filterForDates ? Definitions.filterForDates(all) : all);
			},
			//#endregion
			//#region _configureConditionOperator
			_configureConditionOperator:	function(target)
			{
				let widget				= <Widget>this;
				let options				= widget.options;
				let definitions			= widget._getDefinitions();
				let definitionName		= target.find('[name=conditionDefinition]').val().toLowerCase();
				let definition			= definitions[definitionName];
				let values				= {} as StringDictionary<string>;

				if(widget._isDateExpression(target))
					values = Conditions.ConditionExpressionUtilities.dateConditionOperators;
				else
				if(widget._isDateIntervalExpression(target))
				{
					values = widget._fetchIntervalDateElements(target) === 'DATEWITHOUTYEAR'
					? Conditions.ConditionExpressionUtilities.dateIntervalWithoutYearsConditionOperators
					:Conditions.ConditionExpressionUtilities.dateIntervalConditionOperators;
				}
				else
				if(definition && definition.operators)
				{
					$.extend(values, definition.operators);
				}
				else
				{
					switch(definition ? definition.$type.toSmallCase() : 'unknown')
					{
						//#region alternation / variable
						case 'alternation':
						case 'variable':
						{
							values	=
							{
								'IS':					'IS',
								'ISNOT':				'IS NOT',
								'EMPTY':				'IS EMPTY',
								'NOTEMPTY':				'IS NOT EMPTY',
							};
							break;
						}
						//#endregion
						//#region schedule
						case 'schedule':
						{
							values				=
							{
								'ISOPEN':				'IS ACTIVE',
								'ISCLOSED':				'IS INACTIVE'
							};
							break;
						}
						//#endregion
						//#region definitionlist
						case 'definitionList':
						{
							values =
							{
								'IS':					'COUNT IS',
								'ISNOT':				'COUNT IS NOT',
								'GREATERTHAN':			'COUNT GREATER THAN',
								'LESSTHAN':				'COUNT IS LESS THAN',
								'GREATERTHANOREQUALTO':	'COUNT IS EQUAL TO OR GREATER THAN',
								'LESSTHANOREQUALTO':	'COUNT EQUAL TO OR LESS THAN',
							}
							break;
						}
						//#endregion
						//#region promptBuilder
						case 'promptBuilder':
						{
							values =
							{
								'EMPTY':				'IS EMPTY',
								'NOTEMPTY':				'IS NOT EMPTY',
							}
							break;
						}
						//#endregion
						//#region parameter / constant / unknown
						case 'parameter':
						case 'constant':
						case 'unknown':
						{
							values = Conditions.ConditionExpressionUtilities.defaultConditionOperators;
							break;
						}
						//#endregion
					}
				}

				target.find('[name=conditionOperator]').dropdown('option', 'choices', values);
			},
			//#endregion
			//#region _configureConditionValues
			_configureConditionValues:		function(target)
			{
				let widget				= <Widget>this;
				let options				= widget.options;
				let operator			= target.find('[name=conditionOperator]').val();
				let definitions			= widget._getDefinitions();
				let definitionName		= target.find('[name=conditionDefinition]').val().toLowerCase();
				let definition			= (definitionName in definitions && definitions[definitionName]) ? definitions[definitionName] : null;
				let isDateExp			= widget._isDateExpression(target);
				let isIntervalExp		= widget._isDateIntervalExpression(target);
				let dElement			= widget._fetchDateElements(target);
				let vSource				= widget._fetchDateValueSource(target);


				let defsToPassIn		= vSource === 'DEFINITION' ? definitions : null;
				if (defsToPassIn)
				{
					let lang		= widget.element.closest('.assembly').attr('lang');
					let temp : StringDictionary<Definitions.Definition> = {};
					for (let name in defsToPassIn)
					{
						let def = defsToPassIn[name];
						if (def && !((def instanceof Definitions.Synthesized) || (def instanceof Definitions.Alternation)))
							if (Definitions.includeInDropDown(def, lang))
								temp[name] = def;
					}
					defsToPassIn = temp;
				}

				let choices				= Conditions.ConditionExpressionUtilities.operatorToNameMap(definition, operator, dElement, defsToPassIn);
				let limit				= Conditions.ConditionExpressionUtilities.operatorToValuesLimit(definition, operator, dElement);
				let regexPattern		= Conditions.ConditionExpressionUtilities.operatorToValidationPattern(operator, dElement, defsToPassIn);
				let placeHolder			= Conditions.ConditionExpressionUtilities.toPlaceholder(operator, dElement, defsToPassIn);

				target.find('[name=conditionValues]')
				.comboboxRepeater('option', 'placeholder',	placeHolder)
				.comboboxRepeater('option', 'label',	placeHolder)
				.comboboxRepeater('option', 'limit',	limit)
				.comboboxRepeater('option', 'choices',	choices)
				.comboboxRepeater('option', 'pattern', regexPattern)

				widget._updateConditionValuesAsDefinition(target);
			},
			//#endregion
			//#region _updateConditionValuesAsDefinition
			_updateConditionValuesAsDefinition: function(target): void
			{
				let widget				= <Widget>this;
				let condValues			= target.find('[name=conditionValues]');
				let definitions			= widget._getDefinitions();
				let vals				= condValues.val();
				let definitionName		= vals.length ? vals[0].toLowerCase() : '';
				let definition			= (definitionName in definitions && definitions[definitionName]) ? definitions[definitionName] : null;
				let isDateExp			= widget._isDateExpression(target);
				let isIntervalExp		= widget._isDateIntervalExpression(target);
				let vSource				= isDateExp ? widget._fetchDateValueSource(target) :
					(isIntervalExp ? 'DEFINITION' : null);

				if (definition && (isDateExp || isIntervalExp) && vSource === 'DEFINITION')
				{
					condValues.addClass('definition-color');
					condValues.attr('definitionType', definition ? definition.$type.toSmallCase() : 'unknown');
				}
				else
				{
					condValues.removeClass('definition-color');
					condValues.removeAttr('definitionType');
				}
/* in case we want it... the infrastructure is in place
				target.find('[name=conditionValuesPrefix]').html(
					 (isDateExp && vSource === 'DEFINITION') ? 'the value from&nbsp;' : '');
*/

			},
			//#endregion
			//#region _configureConditionDateElements
			/**
			Adjusts the "As Date Elements" dropdown based on nearby field values
			*/
			_configureConditionDateElements:	function(target): void
			{
				let show: boolean = (<Widget>this)._isDateExpression(target);
				target.find('[name=conditionDateElements]').toggle(show).dropdown('option', 'required', show);
			},
			//#endregion
			//#region _configureDateValueSource
			/**
			Adjusts the "Date Value Source" toggle based on nearby field values
			*/
			_configureConditionDateValueSource:	function(target): void
			{
				let widget			= <Widget>this;
			},
			//#endregion
			//#region _configureDateValueSource
			/**
			Adjusts the group containing NumberOfDays and RelationOperator
			*/
			_configureConditionDateIntervalFields:	function(target): void
			{
				let widget			= <Widget>this;
				let container = target.find('.dateIntervalContainer');
				let isIntervalExp = widget._isDateIntervalExpression(target);
				container.css('display', isIntervalExp ? 'inline-block' : 'none');
				container.children('[name=conditionNumberOfDays]').inputEditor('option', 'required', isIntervalExp);
				container.children('[name=conditionRelationOperator]').dropdown('option', 'required', isIntervalExp);

				target.find('[name=conditionIntervalDateElements]').toggle(isIntervalExp).dropdown('option', 'required', isIntervalExp);
			},
			//#endregion
			//#region _isDateExpression
			_isDateExpression:			function(node) : boolean
			{
				if (node.hasClass('conditionExpression'))
				{
					return node.hasClass('dateExpression');
				}
				return node.closest('.conditionExpression').hasClass('dateExpression');
			},
			//#endregion
			//#region _isDateIntervalExpression
			_isDateIntervalExpression:			function(node) : boolean
			{
				if (node.hasClass('conditionExpression'))
				{
					return node.hasClass('dateIntervalExpression');
				}
				return node.closest('.conditionExpression').hasClass('dateIntervalExpression');
			},
			//#endregion
			//#region _fetchExpression
			_fetchExpression:			function(node)
			{
				let widget			= <Widget>this;
				let options			= widget.options;
				let showDateElements = widget._isDateExpression(node);
				let showInterval = widget._isDateIntervalExpression(node);
				let conditionExpression	= showDateElements ?
					new Conditions.ConditionDateExpression() :
					(showInterval ? new Conditions.ConditionDateIntervalExpression() : new Conditions.ConditionExpression());
				conditionExpression.ConditionVariable	= node.find('[name=conditionDefinition]').val();
				conditionExpression.ConditionOperator	= node.find('[name=conditionOperator]').val();

				let dElement: Conditions.ConditionDateElements = null;
				let vSource: Conditions.ConditionDateValueSource = null;
				if (showDateElements)
				{
					dElement = (<Conditions.ConditionDateExpression>conditionExpression).DateElements = widget._fetchDateElements(node);
					vSource = (<Conditions.ConditionDateExpression>conditionExpression).ValueSource = widget._fetchDateValueSource(node);
				}
				if (conditionExpression instanceof Conditions.ConditionDateIntervalExpression)
				{
					dElement = 'DATE';
					vSource = 'DEFINITION';
					conditionExpression.NumberOfDays = widget._fetchNumberOfDays(node);
					conditionExpression.RelationOperator = widget._fetchRelationOperator(node);
					conditionExpression.DateElements = widget._fetchIntervalDateElements(node);
				}

				let definitions			= (<Widget>this)._getDefinitions();
				let definitionName		= conditionExpression.ConditionVariable.toLowerCase();
				let definition = (definitionName in definitions && definitions[definitionName]) ? definitions[definitionName] : null;


				let values	= node.find('[name=conditionValues]').val();
				conditionExpression.ConditionValues = Conditions.ConditionExpressionUtilities.userToInternalValue(definition, conditionExpression.ConditionOperator, values, dElement, !vSource ? definitions : null);

				return conditionExpression;
			},
			//#endregion
			//#region _fetchGroup
			_fetchGroup:				function(node)
			{
				let widget				= <Widget>this;
				let conditionGroup		= new Conditions.ConditionGroup();
				let contents			= node.children('.contents');

				conditionGroup.ConditionConjunction	= contents.children('.conditionConjunction').children('[name=conditionConjunction]').val();

				contents.children('.parenthesis').children('.conditionExpression, .conditionGroup').each
				(	function()
					{
						if($(this).hasClass('conditionExpression'))
							conditionGroup.Conditions.push( widget._fetchExpression($(this)) );
						else
						if($(this).hasClass('conditionGroup'))
							conditionGroup.Conditions.push( widget._fetchGroup($(this)) );
					}
				);
				return conditionGroup;
			},
			//#endregion
			//#region _fetchDateElements
			/**
			Retrieves the value from the As Date Type dropdown or UNKNOWN
			when that dropdown is not shown.
			*/
			_fetchDateElements: function(node: JQuery): Conditions.ConditionDateElements
			{
				let widget			= <Widget>this;
				return widget._isDateExpression(node) ? node.find('[name=conditionDateElements]').val() :
				 	(widget._isDateIntervalExpression(node) ? 'DATE' : 'UNKNOWN');
			},
			//#endregion
			//#region _fetchNumberOfDays
			_fetchNumberOfDays: function(node: JQuery):number
			{
				let widget			= <Widget>this;
				let val: number = widget._isDateIntervalExpression(node) ?
					parseInt(node.find('[name=conditionNumberOfDays]').val(), 10) : 1;
				if (isNaN(val))
					val = 1;
				return val;
			},
			//#endregion
			//#region _fetchRelationOperator
			_fetchRelationOperator: function(node: JQuery): Conditions.ConditionDateRelationOperator
			{
				let widget			= <Widget>this;
				return widget._isDateIntervalExpression(node) ?
					node.find('[name=conditionRelationOperator]').val() : 'UNKNOWN';
			},
			//#endregion
			//#region _fetchIntervalDateElements
			/**
			Retrieves the value from the Date Interval Expression's DateElement dropdown or UNKNOWN
			when that dropdown is not shown.
			*/
			_fetchIntervalDateElements: function(node: JQuery): Conditions.ConditionIntervalDateElements
			{
				let widget			= <Widget>this;
				return widget._isDateIntervalExpression(node) ? node.find('[name=conditionIntervalDateElements]').val() : 'UNKNOWN';
			},
			//#endregion
			//#region _fetchDateValueSource
			/**
			Retrieves the value from the As Date Type dropdown or UNKNOWN
			when that dropdown is not shown.
			*/
			_fetchDateValueSource: function(node: JQuery): Conditions.ConditionDateValueSource
			{
				let widget			= <Widget>this;
				let options			= widget.options;
				if (widget._isDateExpression(node))
				{
					if (node.find('[name=conditionDateValueSource]>:radio:nth-of-type(2):checked').length)
						return 'TEXT'
/*
					if (node.find('[name=conditionDateValueSource]').val() === true)
						return 'TEXT';
*/
				}

				return 'DEFINITION';
			},
			//#endregion
			//#region _populateDateElements
			_populateDateElements(node: JQuery, val: Conditions.ConditionDateElements): void
			{
				let widget			= <Widget>this;
				node.find('[name=conditionDateElements]').dropdown('setValue', val);
			},
			//#endregion
			//#region _populateNumberOfDays
			_populateNumberOfDays: function(node: JQuery, val: number): void
			{
				let widget			= <Widget>this;
				node.find('[name=conditionNumberOfDays]').inputEditor('setValue', val);
			},
			//#endregion
			//#region _populateRelationOperator
			_populateRelationOperator(node: JQuery, val: Conditions.ConditionDateRelationOperator): void
			{
				let widget			= <Widget>this;
				node.find('[name=conditionRelationOperator]').dropdown('setValue', val);
			},
			//#endregion
			//#region _populateDateValueSource
			/**
			Retrieves the value from the As Date Type dropdown or UNKNOWN
			when that dropdown is not shown.
			*/
			_populateDateValueSource: function(node: JQuery, val: Conditions.ConditionDateValueSource)
			{
				let widget			= <Widget>this;
				let options			= widget.options;
				node.find('[name=conditionDateValueSource]>:radio:nth-of-type(1)').prop('checked', val === 'DEFINITION');
				node.find('[name=conditionDateValueSource]>:radio:nth-of-type(2)').prop('checked', val === 'TEXT');
				widget._lastDateValueSource = val;
			},
			//#endregion
			//#region _populateIntervalDateElements
			_populateIntervalDateElements(node: JQuery, val: Conditions.ConditionIntervalDateElements): void
			{
				let widget			= <Widget>this;
				node.find('[name=conditionIntervalDateElements]').dropdown('setValue', val);
			},
			//#endregion
			//#region _filterExpression
			_filterExpression:			function(node, filters)
			{

		// NOTE: Javascript == operator does not work when comparing identical date values.
		// So we will compare the valueOf() when checking dates

				// NOTE: Javascript == operator does not work when comparing identical date values.
				// So we will compare the valueOf() when checking dates

				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let definitions		= widget._getDefinitions();
				let condition		= widget._fetchExpression(node);
				let language		= element.closest('.assembly').attr('lang');
				let resolution		: Definitions.Resolution;

				try
				{
					resolution = Definitions.resolve({ name: condition.ConditionVariable, profile: filters, definitions: definitions, language: language });
					let test: string|number = resolution.value;

					if(!Object.isNullUndefinedOrEmpty(test))
					{
						let firstVal = null;
						test = Conditions.ConditionExpressionUtilities.resolveForFilter(<string>test, true, condition,definitions, filters, language);

						try
						{
							firstVal =  condition.ConditionValues.length && !Object.isNullUndefinedOrEmpty(condition.ConditionValues[0])
							?	Conditions.ConditionExpressionUtilities.resolveForFilter(condition.ConditionValues[0], false, condition, definitions, filters, language)
							:	null;
						}
						catch (ex)
						{
							resolution = Definitions.resolve({ name: condition.ConditionValues[0], profile: filters, definitions: definitions, language: language });
							if (Object.isNullUndefinedOrEmpty(resolution.value))
								return true;

							throw ex;
						}

						switch(condition.ConditionOperator)
						{
							case 'IS':
							case 'DATEON':
							{
								for(let i = 0; i < condition.ConditionValues.length; ++i)
								{
									try
									{
										if (Object.isNullUndefinedOrEmpty(condition.ConditionValues[i]))
											return true;

										if(test == Conditions.ConditionExpressionUtilities.resolveForFilter(
											condition.ConditionValues[i], false, condition,
											definitions, filters, language))				// eslint-disable-line eqeqeq
											return true;
									}
									catch (ex)
									{
										resolution = Definitions.resolve({ name: condition.ConditionValues[i], profile: filters, definitions: definitions, language: language });
										if (Object.isNullUndefinedOrEmpty(resolution.value))
											return true;
										throw ex;
									}
								}
								return false;
							}
							case 'ISNOT':
							case 'DATENOTON':
							{
								return !_.isNil(firstVal) ? test != firstVal : true;				// eslint-disable-line eqeqeq
							}
							case 'GREATERTHAN':
							case 'DATEAFTER':
							{
								return !_.isNil(firstVal) ? test > firstVal : true;
							}
							case 'LESSTHAN':
							case 'DATEBEFORE':
							{
								return !_.isNil(firstVal) ? test < firstVal : true;
							}
							case 'GREATERTHANOREQUALTO':
							case 'DATEONORAFTER':
							{
								return !_.isNil(firstVal) ? test >= firstVal : true;
							}
							case 'LESSTHANOREQUALTO':
							case 'DATEONORBEFORE':
							{
								return !_.isNil(firstVal) ? test <= firstVal : true;
							}
							case 'EMPTY':
							{
								return Object.isNullUndefinedOrEmpty(test);
							}
							case 'NOTEMPTY':
							{
								return !Object.isNullUndefinedOrEmpty(test);
							}
							case 'ISOPEN':
							{
								return test === 'true';
							}
							case 'ISCLOSED':
							{
								return test === 'false';
							}
							case 'DATEINTERVALIS':
							case 'DATEINTERVALISATLEAST':
							case 'DATEINTERVALISWITHIN':
								if (condition instanceof Conditions.ConditionDateIntervalExpression)
									switch (condition.DateElements)
									{
										case 'DATE':
											return Conditions.ConditionExpressionUtilities.isDatesDifferenceMatch(
												<number>test, <number>firstVal, condition.ConditionOperator,
												condition.NumberOfDays, condition.RelationOperator);
										case 'DATEWITHOUTYEAR':
											return Conditions.ConditionExpressionUtilities.isDatesWithoutYearDifferenceMatch(
												<number>test, <number>firstVal, condition.ConditionOperator,
												condition.NumberOfDays, condition.RelationOperator);
										default:
											throw new Error('Not supported DateElement');
									}
								break;

						}
					}
					else if (condition.ConditionOperator === 'EMPTY')
						return true;
				}
				catch (ex)
				{
					// for date conversion errors
					// falls thru to return null.
					if (resolution && resolution.filterUsed)
					{
						$('.profileSheet').profileSheet('reportError', resolution.filterUsed, ex.message);
					}
				}
				return null;
			},
			//#endregion
			//#region _filterGroup
			_filterGroup:			function(node, filter)
			{
				let widget		= <Widget>this;
				let contents	= node.children('.contents');
				let conjunction	= contents.children('.conditionConjunction').children('[name=conditionConjunction]').val();
				let group		= contents.children('.parenthesis');
				let result		= null;

				group.children().each
				(	function()
					{
						let value	= null;

						if($(this).hasClass('conditionExpression'))
							value	= widget._filterExpression($(this), filter);
						else
						if($(this).hasClass('conditionGroup'))
							value	= widget._filterGroup($(this), filter);
						if(value !== null)
						{
							if(result === null)
								result	= value;
							else
							if(value !== null)
							{
								if(conjunction === 'OR')
									result	= result || value;
								else
									result	= result && value;
							}
						}
					}
				);
				return result;
			},
			//#endregion
			//#region _legendExpression
			_legendExpression:			function(node)
			{
				let widget			= <Widget>this;
				let options			= widget.options;
				let definitionName	= node.find('[name=conditionDefinition]').val();
				let operator		= node.find('[name=conditionOperator]').val();
				let values			= node.find('[name=conditionValues]').val();
				let dElement		= '';
				let interval		= '';
				if (widget._isDateExpression(node))
					dElement = ' ' + widget._fetchDateElements(node);
				else if (widget._isDateIntervalExpression(node))
					interval = ' ' + widget._fetchNumberOfDays(node) + ' ' + widget._fetchRelationOperator(node);

				return `IF ${definitionName}${dElement} ${operator}${interval} ${values.join(' OR ')}`;
			},
			//#endregion
			//#region _legendGroup
			_legendGroup:			function(node)
			{
				let widget		= <Widget>this;
				let contents	= node.children('.contents');
				let conjunction	= contents.children('.conditionConjunction').children('[name=conditionConjunction]').val();
				let group		= contents.children('.parenthesis');
				let result		= `IF ${conjunction === 'OR' ? 'Any' : 'All'} of the following conditions: ( `;

				group.children().each
				(	function()
					{
						if($(this).hasClass('conditionExpression'))
							result	= `${result} [${widget._legendExpression($(this))}], `;
						else
						if($(this).hasClass('conditionGroup'))
							result	= `${result} [${widget._legendGroup($(this))}], `;
					}
				);

				if(result.substr(result.length - 2) === ', ')
					result = result.substr(0, result.length - 2) + ')';
				else
					result = result + ')';
				return result;
			},
			//#endregion
			//#region _promptToTransform
			/**
			If the Definitions field has changed, this can prompt the user to switch from ConditionExpression
			to ConditionDateExpression, so long as it is not already that type of Expression and the name
			picked is considered a Date Definition.
			*/
			_promptToTransform:	function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;
				if (widget._isDateExpression(element) || widget._isDateIntervalExpression(element))
					return;

				let definitions		= widget._getDefinitions();
				let definitionName	= element.find('[name=conditionDefinition]').val().toLowerCase();
				if (Definitions.filterForDates(definitions)[definitionName] === undefined)
					return;


				//#region show bubble to change all references
				let bubbleContents	= $('<p>')
				.append
				(	$('<div>')
					.text('This Definition can hold a date value. Do you want to change this Condition to compare against other date values?')
				)
				.append
				(	$('<div>').css({ 'text-align': 'right', 'margin-top': '8px'})
					.append
					(	$('<button class="ui-state-default">')
						.text('Yes')
						.css({ margin: '4px', width: '36px' })
						.on
						(	'click',
							function()
							{
								$(this).closest('.bubble').remove();
								widget.transformToDateExpression();
								Delay(()=> element.find('[name=conditionDateElements]').focus().triggerHandler('edit'), 10);
							}
						)
					)
					.append
					(	$('<button class="ui-state-default">')
						.text('Interval between dates')
						.css({ margin: '4px', width: '150px' })
						.on
						(	'click',
							function()
							{
								$(this).closest('.bubble').remove();
								widget.transformToDateIntervalExpression();
							}
						)
					)
					.append
					(	$('<button class="ui-state-default">')
						.text('No')
						.css({ margin: '4px', width: '36px' })
						.on
						(	'click',
							function()
							{
								$(this).closest('.bubble').remove();
							}
						)
					)
				);

				Bubble.show
				(
					{
						className:	'question',
						my:			'left bottom',
						at:			'left top',
						of:			element,
						contents:	bubbleContents,
						duration:	8000,
						noClose:	true
					}
				);
				//#endregion
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:							function(condition)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					if(condition instanceof Conditions.Condition)
					{
						element
						.empty()
						.append( widget._populate(condition) )
						.find('.command').first().remove()
						;

						widget._applyReadOnly(!widget.isEditable);
						widget.validate();

						defer.resolve();
					}
					else
						throw new TypeError('Argument must be a Condition');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let cond	= element.children().first();

				if(cond.hasClass('conditionExpression'))
					return <Conditions.Condition>widget._fetchExpression(cond);
				else
				if(cond.hasClass('conditionGroup'))
					return <Conditions.Condition>widget._fetchGroup(cond);
				else
					throw new Error('unknown condition class');
			},
			//#endregion
			//#region validate
			validate:	function(errorMessage?: string): void
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let node	= element.children().first();

				if(!errorMessage && node.hasClass('conditionExpression'))
				{
					node.find('[name=conditionDefinition]').definition('validate');
					node.find('[name=conditionDateElements]').dropdown('validate');
					node.find('[name=conditionOperator]').dropdown('validate');
					node.find('[name=conditionValues]').comboboxRepeater('validate');
					node.find('[name=conditionNumberOfDays]').inputEditor('validate');
					node.find('[name=conditionRelationOperator]').dropdown('validate');


					let op	= node.find('[name=conditionOperator]').val();
					let values = node.find('[name=conditionValues]').val();
					let dElements = widget._fetchDateElements(node);
					errorMessage = Conditions.ConditionExpressionUtilities.validate(op, values, dElements, widget._getDefinitions());
					if (errorMessage)
						Errors.set(node.find('[name=conditionValues]'), errorMessage);
				}
				widget._super(errorMessage);
			},
			//#endregion
			//#region filter
			filter:						function(values)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let cond	= element.children().first();

				if(cond.hasClass('conditionExpression'))
					return widget._filterExpression(cond, values);
				else
				if(cond.hasClass('conditionGroup'))
					return widget._filterGroup(cond, values);
				else
					throw new Error('unknown condition class');
			},
			//#endregion
			//#region legend
			legend:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let cond	= element.children().first();

				if(cond.hasClass('conditionExpression'))
					return widget._legendExpression(cond);
				else
				if(cond.hasClass('conditionGroup'))
					return widget._legendGroup(cond);
				else
					throw new Error('unknown condition class');
			},
			//#endregion
			//#region canTransformToSimple
			canTransformToSimple:		function()
			{
				let widget		= <Widget>this;
				let value		= widget.getValue();

				return ((value instanceof Conditions.ConditionGroup) && value.Conditions.length === 1);
			},
			//#endregion
			//#region canTransformToNormalExpression
			canTransformToNormalExpression:		function()
			{
				let widget		= <Widget>this;
				let value		= widget.getValue();

				return (value instanceof Conditions.ConditionDateExpression) || (value instanceof Conditions.ConditionDateIntervalExpression);
			},
			//#endregion
			//#region canTransformToComplex
			canTransformToComplex:		function()
			{
				let widget	= <Widget>this;

				return (widget.getValue() instanceof Conditions.ConditionExpression);	// covers ConditionDateExpression too
			},
			//#endregion
			//#region canTransformToDateExpression
			canTransformToDateExpression:		function()
			{
				let widget	= <Widget>this;

				return (widget.getValue() instanceof Conditions.ConditionExpression)
					&& !widget._isDateExpression(widget.element.find('.conditionExpression'));
			},
			//#endregion
			//#region canTransformToDateIntervalExpression
			canTransformToDateIntervalExpression:		function()
			{
				let widget	= <Widget>this;

				return (widget.getValue() instanceof Conditions.ConditionExpression)
					&& !widget._isDateIntervalExpression(widget.element.find('.conditionExpression'));
			},
			//#endregion
			//#region transformToSimple
			transformToSimple:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.canTransformToSimple())
				{
					widget.do(() => {
						let cond = widget.getValue() as Conditions.Condition;
						if (cond instanceof Conditions.ConditionGroup)
						{
							widget.setValue(cond.Conditions[0]);
							widget.element.trigger('transformed', cond.Conditions[0]);
						}
					});
					element.trigger('update');
					return true;
				}
				else
					return false;
			},
			//#endregion
			//#region transformToComplex
			transformToComplex:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.canTransformToComplex())
				{
					widget.do
					(	function()
						{
							let	conditionGroup	= new Conditions.ConditionGroup();
							conditionGroup.ConditionConjunction	= 'OR';
							conditionGroup.Conditions			= [ widget.getValue() ];
							widget.setValue(conditionGroup);
							widget.element.trigger('transformed', conditionGroup);
						}
					);
					element.trigger('update');
					return true;
				}
				else
					return false;
			},
			//#endregion
			//#region transformToNormalExpression
			transformToNormalExpression:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.canTransformToNormalExpression())
				{
					widget.do(() => {
						let cond = widget.getValue() as Conditions.Condition;

						let newCond = new Conditions.ConditionExpression(cond.serialize());
						newCond.ConditionOperator = 'IS';
						newCond.ConditionValues = [''];
						widget.setValue(newCond);
						widget.element.trigger('transformed', newCond);
						Delay(()=> element.find('[name=conditionOperator]').focus().triggerHandler('edit'), 10);

					});
					element.trigger('update');
					return true;
				}
				else
					return false;
			},
			//#endregion
			//#region transformToDateExpression
			transformToDateExpression:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.canTransformToDateExpression())
				{
					widget.do(() => {
						let orig = widget._fetchExpression(element);
						let newCond = new Conditions.ConditionDateExpression(orig.serialize());
						newCond.ConditionOperator = 'DATEON';
						newCond.DateElements = 'DATE';
						widget.setValue(newCond);
						widget.element.trigger('transformed', newCond);
						Delay(()=> element.find('[name=conditionDateElements]').focus().triggerHandler('edit'), 10);
					});
					element.trigger('update');
					return true;
				}
				else
					return false;
			},
			//#endregion
			//#region transformToDateIntervalExpression
			transformToDateIntervalExpression:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(widget.canTransformToDateIntervalExpression())
				{
					widget.do(() => {
						let orig = widget._fetchExpression(element);
						let newCond = new Conditions.ConditionDateIntervalExpression(orig.serialize());
						newCond.ConditionOperator = 'DATEINTERVALIS';
						newCond.NumberOfDays = null;
						newCond.RelationOperator = null;
						widget.setValue(newCond);
						widget.element.trigger('transformed', newCond);
						Delay(()=> element.find('[name=conditionOperator]').focus().triggerHandler('edit'), 10);
					});
					element.trigger('update');
					return true;
				}
				else
					return false;
			},
			//#endregion
			//#region populateTransformMenu
			/**
			Establishes the menu item objects that will be inserted into the Transform menu associated
			with modifying the Condition.
			*/
			populateTransformMenu:		function(menuItems: any[]):	void
			{
				let widget = <Widget>this;
				let element = widget.element;

				menuItems.push(
					{	icon:		'ui-icon-lightbulb',
						text:		'to Date Expression Condition',
						separator:	false,
						enabled:	widget.canTransformToDateExpression(),
						onClick:	function()
						{
							widget.transformToDateExpression();
						}
					});

				menuItems.push(
					{	icon:		'ui-icon-lightbulb',
						text:		'to Date Interval Expression Condition',
						separator:	false,
						enabled:	widget.canTransformToDateIntervalExpression(),
						onClick:	function()
						{
							widget.transformToDateIntervalExpression();
						}
					});

				menuItems.push(
					{	icon:		'ui-icon-lightbulb',
						text:		'to Basic Expression Condition',
						separator:	false,
						enabled:	widget.canTransformToNormalExpression(),
						onClick:	function()
						{
							widget.transformToNormalExpression();
						}
					});

				menuItems.push(
					{	icon:		'ui-icon-lightbulb',
						text:		'to Complex Condition',
						separator:	false,
						enabled:	widget.canTransformToComplex(),
						onClick:	function()
						{
							widget.transformToComplex();
						}
					});
				menuItems.push(
					{	icon:		'ui-icon-lightbulb',
						text:		'remove Complex Condition',
						separator:	false,
						enabled:	widget.canTransformToSimple(),
						onClick:	function()
						{
							widget.transformToSimple();
						}
					});

			},
			//#endregion
			//#region renameDefinition
			/**
			Renames matching definition names.
			*/
			renameDefinition: function (originalName: string, newName: string):	boolean
			{
				let widget = <Widget>this;
				let condition = widget.getValue();
				if (condition.renameDefinition(originalName, newName))
				{
					widget.setValue(condition);
					return true;
				}
				return false;
			}
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	condition(options?: Widget.Condition.Options, element?: JQuery): Widget.Condition.Widget;
}

interface JQuery
{
	condition(...args: any[]):		any;
}

