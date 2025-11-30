namespace Widget.Otherwise
{
	import Value = ModuleComponents.Otherwise;

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		_onTested():				void;

		setValue(value: Value):		JQueryPromise<void>;
		getValue():					Value;
	}

	$.widget
	(	'eliza.otherwise',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				'select':			false,
				'edit':				true,
				'copy':				false,
				'delete':			true,
				'paste':			false,
				'move':				false,
				'lock':				false,
				'transform':		false,
				'prompts':			false,
				'preview':			false,
				'options':			false,
				'review':			false,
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
				.prop('id',			Guid.newGuid())
				.attr('type',		'otherwise')
				.attr('branchType',	'otherwise')
				.addClass('block')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<div name="condition" class="action">')
							.text('Otherwise')
						)
						.append
						(	$('<div name="contents">')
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
			//#region override(moduleComponent) _lane
			_lane:						function()
			{
				let widget	= <Widget>this;

				return widget._content().children('[name=contents]').children('.lane');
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
			test:							function(profile, override?)
			{
				let widget	= <Widget>this;

				widget._lane().children('.moduleComponent').each
				(	function()
					{
						$(this).moduleComponent('test', profile)
					}
				)

				widget.filter(override ? false : null);
				return null;
			},
			//#endregion
			//#region remove
			remove:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let mc		= element.parent().closest('.moduleComponent[type=moduleCase]');

				element.prev('.inserter').inserter('removeAfter');
				if(mc.length)
					mc.moduleCase('validate');
			},
			//#endregion
			//#region override(moduleComponent) setValue
			setValue:						function(otherwise)
			{
				let widget	= <Widget>this;
				let element = widget.element;
				let content	= widget._content();
				let options	= widget.options;

				return $.Deferred<void>(function(defer)
				{
					if(otherwise instanceof ModuleComponents.Otherwise)
					{
						let lane	= widget._lane().empty();

						_.each
						(	otherwise.Contents,
							function(component)
							{
								let w	= component.widget(widget._passthroughOptions());

								lane.append
								(	$('<div>').assemblyComponentInserter( $.extend({ id: 'B' + component.ID }, widget._passthroughOptions()) ),
									w
								);
							}
						);

						lane.append($('<div>').assemblyComponentInserter( $.extend({ id: 'A' + otherwise.ID }, widget._passthroughOptions()) ));

						widget._checkIsEditable(false, true);
						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with type ModuleComponents.Otherwise');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:						function()
			{
				let widget					= <Widget>this;
				let element					= widget.element;
				let otherwise				= new ModuleComponents.Otherwise();

				widget._lane().children('.moduleComponent').each
				(	function()
					{
						otherwise.Contents.push( $(this).moduleComponent('getValue') );
					}
				)

				return otherwise;
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	otherwise(options?: Widget.Otherwise.Options, element?: JQuery): Widget.Otherwise.Widget;
}

interface JQuery
{
	otherwise:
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
