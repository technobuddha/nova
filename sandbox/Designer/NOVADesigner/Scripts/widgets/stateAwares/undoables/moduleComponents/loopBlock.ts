namespace Widget.LoopBlock
{
	import Value	= ModuleComponents.LoopBlock;

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		_onTested():					void;

		setValue(value: Value):		JQueryPromise<void>;
		getValue():					ModuleComponents.LoopBlock;
	}

	$.widget
	(	'eliza.loopBlock',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('block')
				.attr('type', 'loopBlock')
				.append
				(
					$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div class="details">')
							.append
							(	$('<div name="loop" class="action">')
								.text('Loop')
							)
							.append
							(	$('<div name="for" class="description">')
								.text('for')
							)
							.append
							(	$('<div name="loopType">')
								.dropdown
								(
									$.extend
									(	widget._passthroughOptions(),
										{ choices: { 'CountBased': 'Count', 'TimeBased': 'Time' }, required: true, title: 'Loop Type', placeholder: 'Loop Type' }
									)
								)
								.on
								(	'update',
									function()
									{
										if($(this).val() === 'TimeBased')
										{
											$(this).parent().find('[name=loopCount]').inputEditor('option', 'required', false).hide().inputEditor('validate');
											$(this).parent().find('[name=loopTime]').inputEditor('option', 'required', true).show().inputEditor('validate');
										}
										else
										{
											$(this).parent().find('[name=loopCount]').inputEditor('option', 'required', true).show().inputEditor('validate');
											$(this).parent().find('[name=loopTime]').inputEditor('option', 'required', false).hide().inputEditor('validate');
										}
									}
								)
							)
							.append( $('<div name="of" class="description">').text('of') )
							.append
							(
								$('<div name="loopCount" required="required" pattern="[1-9][0-9]{0,2}" title="Count">')
								.inputEditor
								(	$.extend
									(	widget._passthroughOptions(),
										{ type: 'integer' }
									)
								)
							)
							.append
							(	$('<div name="loopTime" pattern="([0-9]{1,2}:)?[0-9]{2}|[0-9]" title="Time">')
								.inputEditor
								(	$.extend
									(	widget._passthroughOptions(),
										{ type: 'interval.short' }
									)
								)
								.hide()
							)
						)
						.append
						(	$('<div name="loopContents">')
							.append($('<div class="gutter left">'))
							.append
							(	$('<div class="lane">')
								.append( $('<div>').assemblyComponentInserter( widget._passthroughOptions() ) )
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
			_applyReadOnly:				function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let details	= widget._content().children('.details');

				widget._super(readonly);

				details.children('[name=loopType]').dropdown('option', 'readonly', readonly);
				details.children('[name=loopCount]').inputEditor('option', 'readonly', readonly);
				details.children('[name=loopTime]').inputEditor('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(moduleComponent) _lane
			_lane:						function()
			{
				let widget	= <Widget>this;

				return widget._content().children('[name=loopContents]').children('.lane');
			},
			//#endregion
			//#region override(moduleComponent) test
			test:						function(profile)
			{
				let widget			= <Widget>this;
				let element			= widget.element;

				widget._lane().children('.moduleComponent').each
				(	function()
					{
						$(this).moduleComponent('test', profile);
					}
				)
				;

				return null;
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
			//#region override(moduleComponent) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let details	= element.children('.details');

				details.children('[name=loopType]').dropdown('validate');
				details.children('[name=loopCount]').inputEditor('validate');
				details.children('[name=loopTIme]').inputEditor('validate');

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(moduleComponent) setValue
			setValue:						function(loopBlock)
			{
				let widget	= <Widget>this;
				let element = widget.element;
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					if(loopBlock instanceof ModuleComponents.LoopBlock)
					{
						widget._super(loopBlock)
						.done
						(	function()
							{
								let content	= widget._content();
								let details	= content.children('.details');
								let lane	= widget._lane();

								$.when
								(
									details.children('[name=loopType]').dropdown('setValue', loopBlock.LoopType),
									details.children('[name=loopCount]').inputEditor('setValue', loopBlock.LoopCount),
									details.children('[name=loopTime]').inputEditor('setValue', loopBlock.LoopTime)
								)
								.done
								(	function()
									{
										if(loopBlock.LoopType === 'TimeBased')
										{
											details.children('[name=loopCount]').inputEditor('option', 'required', false).hide().inputEditor('validate');
											details.children('[name=loopTime]').inputEditor('option', 'required', true).show().inputEditor('validate');
										}
										else
										{
											details.children('[name=loopCount]').inputEditor('option', 'required', true).show().inputEditor('validate');
											details.children('[name=loopTime]').inputEditor('option', 'required', false).hide().inputEditor('validate');
										}

										lane.empty();

										_.each
										(	loopBlock.LoopContents,
											function(component)
											{
												let w	= component.widget($.extend(widget._passthroughOptions(), { inLoop: true }));

												lane.append
												(	$('<div>').assemblyComponentInserter( $.extend( { id: 'B' + component.ID }, widget._passthroughOptions()) ),
													w
												);

												w.moduleComponent('inserted');
											}
										);

										lane.append($('<div>').assemblyComponentInserter( $.extend( { id: 'A' + loopBlock.ID }, widget._passthroughOptions()) ));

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
						throw new TypeError('setValue must be called with type ModuleComponents.LoopBlock');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:						function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let content			= widget._content();
				let details			= content.children('.details');
				let loopBlock		= new ModuleComponents.LoopBlock(widget._super());
				loopBlock.LoopType	= details.children('[name=loopType]').dropdown('getValue');
				loopBlock.LoopCount	= +details.children('[name=loopCount]').inputEditor('getValue');
				loopBlock.LoopTime	= details.children('[name=loopTime]').inputEditor('getValue');

				widget._lane().children('.moduleComponent').each
				(	function()
					{
						loopBlock.LoopContents.push( $(this).moduleComponent('getValue') );
					}
				)

				return loopBlock;
			},
			//#endregion
		}
	);
}


interface JQueryElizaNamespace
{
	loopBlock(options?: Widget.LoopBlock.Options, element?: JQuery): Widget.LoopBlock.Widget;
}

interface JQuery
{
	loopBlock:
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
