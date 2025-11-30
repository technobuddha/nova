namespace Widget.Note
{
	import Value	= ModuleComponents.Note;

	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		setValue(value: Value):		JQueryPromise<void>;
		getValue():					ModuleComponents.Note;
	}

	$.widget
	(	'eliza.note',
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
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.attr('type', 'note')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append
						(	$('<ul name="noteString">')
							.list
							(	$.extend
								(	widget._passthroughOptions(),
									{ required: true, title: 'Note', placeholder: 'Note' }
								)
							)
						)
					)
				)
				;
			},
			//#endregion
			//#region override(undoable) _checkIsEditable
			_checkIsEditable:					function(override = false, force = false)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(override || element.hasClass('todo'));
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				widget._super(readonly);

				content.find('[name=noteString]').list('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(undoable) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('[name=noteString]').list('validate');

				if(!errorMessage)
				{
					if(element.hasClass('todo'))
						errorMessage	= element.find('[name=noteString]').list('getValue').join('\n');
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(moduleComponnet) transformMenu
			transformMenu:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

		return	[
					{	icon:		'ui-icon-document',
						text:		'to External Note',
						separator:	false,
						enabled:	element.hasClass('internal') && !element.hasClass('todo'),
						onClick:	function()
						{
							widget.do(() => element.removeClass('internal'));
							element.trigger('update');
						}
					},
					{	icon:		'ui-icon-document',
						text:		'to Internal Note',
						separator:	false,
						enabled:	!element.hasClass('internal') && !element.hasClass('todo'),
						onClick:	function()
						{
							widget.do(() => element.addClass('internal'));
							element.trigger('update');
						}
					},
				];
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:							function(note)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				return $.Deferred<void>(function(defer)
				{
					if(note instanceof ModuleComponents.Note)
					{
						widget._super(note)
						.done
						(	function()
							{
								element
								.toggleClass('internal',	note.InternalNote)
								.toggleClass('todo',		note.ToDo);

								$.when
								(
									content.find('[name=noteString]').list('setValue', note.NoteString)
								)
								.done
								(	function()
									{
										if(note.ToDo)
											Errors.set(element, note.NoteString[0]);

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
						throw new TypeError('setValue must be called with a Note object');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();
				let note	= new ModuleComponents.Note(widget._super());

				note.InternalNote	= element.hasClass('internal');
				note.ToDo			= element.hasClass('todo');
				note.NoteString		= content.children('[name=noteString]').list('getValue');

				return note;
			},
			//#endregion
			//#region remove
			remove:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				if (widget.isEditable || element.hasClass('todo'))
					element.next('.inserter').inserter('removeBefore');
			},
			//#endregion

		}
	);
}


interface JQueryElizaNamespace
{
	note(options?: Widget.Note.Options, element?: JQuery): Widget.Note.Widget;
}

interface JQuery
{
	note:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'module'):						() => Modules.Module;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.Note;
		//(command: 'value',		value: ModuleComponents.Note):			JQuery;
		(...args: any[]): any;
	}
}


