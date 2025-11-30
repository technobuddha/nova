namespace Widget.ModuleCase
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

		setValue(value: ModuleComponents.ModuleCase):		JQueryPromise<void>;
		getValue():											ModuleComponents.ModuleCase;
	}

	$.widget
	(	'eliza.moduleCase',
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
			_create:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('block')
				.attr('type', 'moduleCase')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(
							$('<div name="case">')
							.append($('<span class="action">').text('Case'))
						)
						.append
						(	$('<div class="branches">')
							.append($('<div class="gutter left">'))
							.append
							(	$('<div class="lane">')
								.append( $('<div>').assemblyComponentInserter( widget._passthroughOptions() ))
							)
							.append($('<div class="gutter right">'))
						)
					)
				)
				.on('update', (event, ui) => widget._onUpdate(event, ui))
				.on('tested', () => widget._onTested() )
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:								function(readonly)
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super(readonly);

				widget._lane().children('.moduleComponent[type=conditionBlock]').each
				(	function()
					{
						$(this).conditionBlock('option', 'readonly', readonly);
					}
				)
			},
			//#endregion
			//#region override(moduleComponent) _lane
			_lane:							function()
			{
				let widget	= <Widget>this;

				return widget._content().children('.branches').children('.lane');
			},
			//#endregion
			//#region _onUpdate
			_onUpdate:									function(event, ui)
			{
				let widget	= <Widget>this;

				widget.validate();
			},
			//#endregion
			//#region _onTested
			_onTested:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let passed	= 0;
				let failed	= 0;
				let total	= 0;

				widget._lane().find('.moduleComponent').each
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
			test:										function(profile)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let ok			= null;

				widget._lane().children('.moduleComponent').each
				(	function()
					{
						switch($(this).attr('type'))
						{
							case 'conditionBlock':
							{
								let value	= $(this).moduleComponent('test', profile, ok);

								if(value !== null)
									ok = ok || value;
								break;
							}

							case 'otherwise':
							{
								$(this).moduleComponent('test', profile, ok);
								break;
							}
						}
					}
				);

				return ok;
			},
			//#endregion
			//#region override(moduleComponent) transformMenu
			transformMenu:								function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let prevComponent	= element.findPrev('.moduleComponent');
				let moduleCase		= widget.getValue();

		return	[
					{
						icon:		'ui-icon-lightbulb',
						text:		'to IF',
						separator:	false,
						enabled:	widget.isEditable && moduleCase.When.length === 1 && ( !moduleCase.Otherwise || moduleCase.Otherwise.length === 0 ),
						onClick:	function()
						{
							let inserter		= element.next('.inserter');
							let conditionBlock	= moduleCase.When[0];

							widget.do
							(	Automatic.never,
								function()
								{
									inserter.inserter('removeBefore');
									inserter.inserter('insertBefore', conditionBlock);
								}
							);
						}
					},
					{	icon:		'ui-icon-lightbulb',
						text:		'Recreate from Question',
						separator:	false,
						enabled:	widget.isEditable && prevComponent.attr('type') === 'question',
						onClick:	function()
						{
							Dialogs.confirm
							(
								{
									title:		'Overwrite',
									message:	$('<p>').text('This action will replace the current Case, including any child elements, using values from the preceding Question. It can be undone.')
												.add( $('<p>').text('Do you want to replace the Case?') )
								}
							)
							.done
							(	function()
								{
									let newMC	= ModuleComponents.ModuleCase.fromQuestion(prevComponent.question('getValue'));
									newMC.ID	= moduleCase.ID;

									widget.do(() => widget.setValue(newMC));
									element.trigger('update');
								}
							);
						}
					}
				];
			},
			//#endregion
			//#region override(moduleComponent) inserted
			inserted:									function()
			{
				let widget	= <Widget>this;

				widget.validate();
			},
			//#endregion
			_onChildAdded:	function()
			{
				let widget	= <Widget>this;
				widget.validate();
			},
			_onChildRemoved: function()
			{
				let widget	= <Widget>this;
				widget.validate();			
			},

			//#region override(moduleComponent) validate
			validate:									function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(!errorMessage)
				{
					let prev	= element.prev().prev();

					if(prev.length && prev.attr('type') === 'question')
					{
						let	question	= prev.question('getValue') as ModuleComponents.Question;

						if(question.QuestionType === 'Normal')
						{
							let mc			= widget.getValue();
							let label		= question.QuestionLabel;
							let definition	= widget.pageState.application.Definitions[(Definitions.questionPrefix + label).toLowerCase()];

							if(definition instanceof Definitions.Variable && definition.RetrieveFrom === 'Question')
							{
								if
								(	_.every
									(	mc.When,
										function(w)
										{
											let c	= w.Condition;
											return c instanceof Conditions.ConditionExpression && c.ConditionVariable === definition.Name && c.ConditionOperator === 'IS';
										}
									)
								)
								{
									let semantics	= _.fromPairs(_.map(definition.ValueOptions, (s) => [ s, 0 ])) as StringDictionary<number>;

									_.each
									(	mc.When,
										function(w)
										{
											let c	= w.Condition as Conditions.ConditionExpression;

											_.each
											(	c.ConditionValues,
												function(v)
												{
													if(v in semantics)
														semantics[v] += 1;
												}
											);
										}
									)

									let ambiguous	= _.keys(_.pickBy(semantics, (s) => s >   1));
									let noBranch	= _.keys(_.pickBy(semantics, (s) => s === 0));
									let error		= [] as Array<string>
									let b			= mc.When.length + (mc.Otherwise ? 1 : 0);

									if(ambiguous.length)
										error.push(`Question ${label} ${'branch'.quantity(b)} ${'is'.quantity(b)} ambiguous because ${ambiguous.coordinate()} ${'is'.quantity(ambiguous.length)} in more than one branch.`);

									if(!mc.Otherwise && noBranch.length)
										error.push(`Question ${label} doesn't have ${noBranch.length === 1 ? 'a branch' : 'branches'} defined for ${noBranch.coordinate()}.`);

									if(error.length)
										errorMessage = error.join('\n');
								}
							}
						}
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(moduleComponent) setValue
			setValue:									function(moduleCase)
			{
				let widget	= <Widget>this;
				let element = widget.element;
				let options	= widget.options;
				let content	= widget._content();

				return $.Deferred<void>(function(defer)
				{
					if(moduleCase instanceof ModuleComponents.ModuleCase)
					{
						widget._super(moduleCase)
						.done
						(	function()
							{
								let lane	= widget._lane().empty();

								lane
								.append
								(	_.map
									(	moduleCase.When,
										(conditionBlock) =>
										$('<div>').branchComponentInserter($.extend({ id: conditionBlock.ID}, widget._passthroughOptions()))
										.add(conditionBlock.widget(widget._passthroughOptions()))
									),
									$('<div>').branchComponentInserter(widget._passthroughOptions())
								)

								if(moduleCase.Otherwise)
								{
									lane.append
									(
										new ModuleComponents.Otherwise(moduleCase.Otherwise).widget(widget._passthroughOptions())
									);
								}

								widget._checkIsEditable(false, true);
								widget.validate();
								defer.resolve();
							}
						)
						.fail(defer.reject)
						;
					}
					else
						throw new TypeError('setValue must be called with type ModuleCase');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:									function()
			{
				let widget				= <Widget>this;
				let element				= widget.element;
				let moduleCase			= new ModuleComponents.ModuleCase(widget._super());

				widget._lane().children().each
				(	function()
					{
						switch($(this).attr('type'))
						{
							case 'conditionBlock':
							{
								moduleCase.When.push($(this).conditionBlock('getValue'));
								break;
							}

							case 'otherwise':
							{
								moduleCase.Otherwise = $(this).otherwise('getValue').Contents;
								break;
							}
						}
					}
				);

				return moduleCase;
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	moduleCase(options?: Widget.ModuleCase.Options, element?: JQuery): Widget.ModuleCase.Widget;
}


interface JQuery
{
	moduleCase:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'editable'):					boolean;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'option',		option: 'editable',	value: boolean):	JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.Note;
		//(command: 'value',		value: ModuleComponents.Note):			JQuery;
		(...args: any[]): any;
	}
}



