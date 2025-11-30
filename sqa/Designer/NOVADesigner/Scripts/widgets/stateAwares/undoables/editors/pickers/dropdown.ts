namespace Widget.Dropdown
{
	export interface Options extends Widget.Picker.Options
	{
		delay?:						number;
	}

	export interface Widget extends Widget.Picker.Widget
	{
		options:					Options;

		search:						string;
		timer:						number;

		_delete():					void;
	}

	$.widget
	(	'eliza.dropdown',
		$.eliza.picker,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				choices:				null,
				limitToChoices:			true,
				showMatchesOnly:		false,
				sortBy:					'none',
				highlightMatch:			'first',
				bestMatchClass:			null,
				delay:					2500,
				enableEdits:			false,
			},
			//#endreigon
			//#region _create
			_create:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();
				widget.search	= String.empty;
				widget.timer	= null;

				element
				.addClass('dropdown')
				.attr('spellcheck',			'false')
				.text
				(	_.isNil(options.nullChoice)
					? options.sortBy === 'text'
					  ? _.first(_.sortBy(_.values(widget._getChoices()), (c) => c.toLowerCase()))
					  : _.first(_.values(widget._getChoices()))
					: options.nullChoice
				)
				;
			},
			//#endregion
			//#region override(editor) _onKeypress
			_onKeypress:									function(event, ui)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let char	= String.fromCharCode(event.which);

				event.preventDefault();

				if(widget.timer)
					Delay.cancel(widget.timer);

				widget._displayMenu(widget.search += char);
				widget._setText(widget._getHighlightedMenu().text());

				widget.timer = Delay(() => { widget.search = String.empty; },  options.delay);
			},
			//#endregion
			//#region override(editor) _deleteNextCharacter
			_deleteNextCharacter:							function() { this._delete(); },
			//#endregion
			//#region override(editor) _deletePrevCharacter
			_deletePrevCharacter:							function() { this._delete(); },
			//#endregion
			//#region override(editor) _deleteAtBeginning
			_deleteAtBeginning:								function() { this._delete(); },
			//#endregion
			//#endregion
			//#region override(editor) _deleteAtend
			_deleteAtEnd:									function() { this._delete(); },
			//#endregion
			//#region override(picker) _arrowUp
			_arrowUp:										function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(event, ui);

				widget._setText(widget._getHighlightedMenu().text());

				if(widget.timer)
					Delay.cancel(widget.timer);
				widget.search	= String.empty;
			},
			//#endregion
			//#region override(picker) _arrowDown
			_arrowDown:										function(event, ui)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super(event, ui);

				widget._setText(widget._getHighlightedMenu().text());

				if(widget.timer)
					Delay.cancel(widget.timer);
				widget.search	= String.empty;
			},
			//#endregion
			//#region _delete
			_delete:										function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				event.preventDefault();

				if(widget.timer)
					Delay.cancel(widget.timer);

				widget._displayMenu(widget.search = String.empty);
				widget._setText(widget._getHighlightedMenu().text());

				widget.timer = Delay(() => { widget.search = String.empty; },  options.delay);
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	dropdown(options?: Widget.Dropdown.Options, element?: JQuery): Widget.Dropdown.Widget;
}

interface JQuery
{
	dropdown(...args: any[]):		any;
}
