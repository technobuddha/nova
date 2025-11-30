namespace Widgets.ParagraphList
{
	export interface Options extends Widget.Paragraph.Options
	{
	}

	export interface Widget extends Widget.Paragraph.Widget
	{
		options:				Options;
	}

	$.widget
	(	'eliza.paragraphList',
		$.eliza.paragraph,
		<Widget>
		{
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element.addClass('paragraphList');
			},
			//#endregion
			//#region override(editor) _deleteAtBeginning
			_deleteAtBeginning:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let prev	= element.prev();

				if(prev.length)
				{
					widget.do
					(	function()
						{
							let ptext	= prev.paragraphList('getValue');

							prev.paragraphList('setValue', ptext + widget.getValue());
							element.remove();
							prev.caret(ptext.length);
						}
					);
				}
			},
			//#endregion
			//#region override(editor) _deleteAtEnd
			_deleteAtEnd:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let next	= element.next();

				if(next.length)
				{
					widget.do
					(	function()
						{
							let ntext	= next.paragraphList('getValue');
							let etext	= widget.getValue();

							widget.setValue(etext + ntext);
							next.remove();
							element.caret(etext.length);
						}
					);
				}
			},
			//#endregion
			//#region override(editor) _enter
			_enter:						function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let list	= element.parent();

				event.preventDefault();
				event.stopImmediatePropagation();

				widget.do
				(	function()
					{
						let text1		= widget.focus.text.slice(0, widget.focus.offset);
						let text2		= widget.focus.text.slice(widget.focus.offset, widget.focus.length);
						let newElement	= list.list('newElement').text(text2);

						element.text(text1);
						element.after( newElement );
						newElement.caret(0);
					}
				);
				element.trigger('update');
				return true;
			},
			//#endregion
		}
	);
}

interface JQuery
{
	paragraphList(...args: any[]):														any;
	//paragraphList(options: EditorOptions):												JQuery;
	//paragraphList(command: 'option',		option: 'editable'):						boolean;
	//paragraphList(command: 'option',		option: 'required'):						boolean;
	//paragraphList(command: 'option',		option: 'pattern'):							string;
	//paragraphList(command: 'option',		option: 'title'):							string;
	//paragraphList(command: 'option',		option: 'label'):							string;
	//paragraphList(command: 'option',		option: EditorOptions):						JQuery;
	//paragraphList(command: 'option',		option: 'editable',		value: boolean):	JQuery;
	//paragraphList(command: 'option',		option: 'required',		value: boolean):	JQuery;
	//paragraphList(command: 'option',		option: 'pattern',		value: string):		JQuery;
	//paragraphList(command: 'option',		option: 'title',		value: string):		JQuery;
	//paragraphList(command: 'option',		option: 'label',		value: string):		JQuery;
	//paragraphList(command: 'validate'):													JQuery;
	//paragraphList(command: 'value'):													string;
	//paragraphList(command: 'value',			value: string):								JQuery;
}

interface JQueryElizaNamespace
{
	paragraphList: JQueryUI.Widget;
}


