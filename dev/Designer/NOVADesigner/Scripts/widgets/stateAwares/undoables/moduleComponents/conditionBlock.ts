namespace Widget.ConditionBlock
{
	import Automatic = Widget.Undoable.Automatic;

	//#region Options
	export interface Options extends Widget.ModuleComponent.Options
	{
	}
	//#endregion
	//#region Widget
	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:												Options;

		_onTested():											void;

		setValue(value: ModuleComponents.ConditionBlock):		JQueryPromise<void>;
		getValue():												ModuleComponents.ConditionBlock;
	}
	//#endregion

	$.widget
	(	'eliza.conditionBlock',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				'transform':		true
			},
			//#endregion
			//#region _create
			_create:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('block')
				.attr('type', 'conditionBlock')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div name="condition">')
							.condition(widget._passthroughOptions())
						)
						.append
						(	$('<div name="conditionContents">')
							.append($('<div class="gutter left">'))
							.append
							(	$('<div class="lane">')
								.append( $('<div>').assemblyComponentInserter(widget._passthroughOptions()) )
							)
							.append($('<div class="gutter right">'))
						)
					)
				)
				.on('tested',	() => widget._onTested())
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;

				widget._super(readonly);

				widget._content().children('[name=condition]').condition('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(moduleComponent) _lane
			_lane:					function()
			{
				let widget	= <Widget>this;

				return widget._content().children('[name=conditionContents]').children('.lane');;
			},
			//#endregion
			//#region _onTested
			_onTested:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let lane	= widget._lane();
				let passed	= 0;
				let failed	= 0;
				let total	= 0;

				lane.find('.moduleComponent').each
				(	function()
					{
						++total;
						if($(this).hasClass('passed'))	++passed;
						if($(this).hasClass('failed'))	++failed;
					}
				);

				if(passed === total)
					element.addClass('passed').removeClass('failed filtered');
				else
				if(failed > 0)
					element.addClass('failed').removeClass('passed filtered');
				else
					element.removeClass('passed failed filtered');
			},
			//#endregion
			//#region override(moduleComponent) test
			test:						function(profile, override?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let ok		= widget._content().children('[name=condition]').condition('filter', profile);

				widget._lane().children('.moduleComponent').each
				(	function()
					{
						$(this).moduleComponent('test', profile);
					}
				);

				widget.filter(override ? false : ok);
				return ok;
			},
			//#endregion
			//#region override(moduleComponent) filter
			filter:						function(filtered)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.children('.filter').attr('title', widget._content().children('[name=condition]').condition('legend'));

				widget._super(filtered);
			},
			//#endregion
			//#region override(moduleComponent) validate
			validate:						function(errorMessage?)
			{
				let widget	= <Widget>this;

				widget._content().children('[name=condition]').condition('validate');

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(moduleComponent) transformMenu
			transformMenu:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let content		= widget._content();
				let condition	= content.children('[name=condition]');
				let parentType	= element.parent().closest('.moduleComponent').attr('type');

				let menuItems = [];
				condition.condition('populateTransformMenu', menuItems);

				menuItems.push(
					{	icon:		'ui-icon-lightbulb',
						text:		'to Case',
						separator:	false,
						enabled:	parentType !== 'moduleCase',
						onClick:	function()
						{
							widget.do
							(	Automatic.never,
								function()
								{
									let inserter	= element.next('.inserter');
									let moduleCase	= new ModuleComponents.ModuleCase({ When: [ widget.getValue() ]});

									inserter.inserter('removeBefore');
									inserter.inserter('insertBefore', moduleCase);
								}
							);
						}
					});
				menuItems.push(
					{	icon:		'ui-icon-lightbulb',
						text:		'to Select on Count',
						separator:	false,
						enabled:	() =>
						{
							let cond = condition.condition('getValue');
							if (cond && cond.$type === Conditions.ConditionExpression.$type)
								return parentType !== 'moduleCase' && parentType !== 'moduleSelect';
							return false;
						},
						onClick:	function()
						{
							widget.do
							(	Automatic.never,
								function()
								{
									let inserter	= element.next('.inserter');
									let moduleCase	= new ModuleComponents.ModuleSelect();
									moduleCase.When = [];
									let condBlock = widget.getValue();
									if (condBlock)
									{
										let scb = new ModuleComponents.SelectConditionBlock();
										scb.ConditionContents = condBlock.ConditionContents;
										moduleCase.When.push(scb);
										let ce = <Conditions.ConditionExpression>condBlock.Condition;
										if (!moduleCase.DefinitionName)
											moduleCase.DefinitionName = ce.ConditionVariable;
										if (ce.ConditionValues && ce.ConditionValues.length && !isNaN(parseInt(ce.ConditionValues[0])))
											moduleCase.InitialSequenceNumber = parseInt(ce.ConditionValues[0]);
									}

									inserter.inserter('removeBefore');
									inserter.inserter('insertBefore', moduleCase);
								}
							);
						}
					});
				return	menuItems;
			},
			//#endregion
			//#region remove
			remove:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let mc		= element.parent().closest('.moduleComponent[type=moduleCase]');

				widget._super();

				if(mc.length)
					mc.moduleCase('validate');
			},
			//#endregion
			//#region override(moduleComponent) setValue
			setValue:						function(conditionBlock)
			{
				let widget	= <Widget>this;
				let element = widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					if(conditionBlock instanceof ModuleComponents.ConditionBlock)
					{
						widget._super(conditionBlock)
						.done
						(	function()
							{
								let content	= widget._content();
								let lane	= widget._lane();

								$.when
								(
									content.children('[name=condition]').condition('setValue', conditionBlock.Condition)
								)
								.done
								(	function()
									{
										lane.empty();

										_.each
										(	conditionBlock.ConditionContents,
											function(component)
											{
												let w	= component.widget(widget._passthroughOptions());

												lane.append
												(	$('<div>').assemblyComponentInserter( $.extend({ id: 'B' + component.ID}, widget._passthroughOptions()) ),
													w
												);

												w.moduleComponent('inserted');
											}
										);

										lane.append($('<div>').assemblyComponentInserter( $.extend({ id: 'A' + conditionBlock.ID}, widget._passthroughOptions()) ));

										widget._checkIsEditable(false, true);
										widget.validate();
										defer.resolve();
									}
								)
								.fail(defer.reject)
								;
							}
						)
						.fail(defer.reject)
						;
					}
					else
						throw new TypeError('setValue must be called with type ModuleComponents.ConditionBlock');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:						function()
			{
				let widget					= <Widget>this;
				let element					= widget.element;
				let content					= widget._content();
				let conditionBlock			= new ModuleComponents.ConditionBlock(widget._super());
				conditionBlock.Condition	= content.children('[name=condition]').condition('getValue');

				widget._lane().children('.moduleComponent').each
				(	function()
					{
						conditionBlock.ConditionContents.push( $(this).moduleComponent('getValue') );
					}
				);

				return conditionBlock;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	conditionBlock(options?: Widget.ConditionBlock.Options, element?: JQuery): Widget.ConditionBlock.Widget;
}

interface JQuery
{
	conditionBlock:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'editable'):					boolean;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'option',		option: 'editable',	value: boolean):	JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.ConditionBlock;
		//(command: 'value',		value: ModuleComponents.Note):			JQuery;
		(...args: any[]): any;
	}
}


