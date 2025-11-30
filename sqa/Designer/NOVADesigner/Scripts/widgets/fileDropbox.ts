namespace Widget.FileDropbox
{
	export interface Options
	{
		multiple?:								boolean;
		readAs?:								'ArrayBuffer' | 'BinaryString' | 'DataURL' | 'Text';
		loaded?:								(event: Event, result: any) => void;
	}

	export interface Widget		extends JQueryUI.WidgetInstance
	{
		options:								Options;

		_onDragenter(event: JQueryEventObject):	void;
		_onDragexit(event: JQueryEventObject):	void;
		_onDragover(event: JQueryEventObject):	void;
		_onDrop(event: JQueryEventObject):		void;
	}

	$.widget
	(	'eliza.fileDropbox',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				multiple:		false
			},
			//#endregion
			//#region _create
			_create:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget._super();

				element
				.addClass('fileDropbox')
				.on('dragenter',	(event) => widget._onDragenter(event))
				.on('dragexit',		(event) => widget._onDragexit(event))
				.on('dragover',		(event) => widget._onDragover(event))
				.on('drop',			(event) => widget._onDrop(event))
				;
			},
			//#endregion
			//#region _onDragenter
			_onDragenter:						function(event)
			{
				event.stopPropagation();
				event.preventDefault();
			},
			//#endregion
			//#region _onDragenter
			_onDragexit:						function(event)
			{
				event.stopPropagation();
				event.preventDefault();
			},
			//#endregion
			//#region _onDragenter
			_onDragover:						function(event)
			{
				event.stopPropagation();
				event.preventDefault();
			},
			//#endregion
			//#region _onDrop
			_onDrop:							function(event)
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				event.stopPropagation();
				event.preventDefault();

				var files = (event.originalEvent as DragEvent).dataTransfer.files;		// get list of dropped files
				if(files.length > 0)													// One file at least neccessary to continue
				{
					for(let i = 0; i < (options.multiple ? files.length : 1); ++i)
					{
						let file	= files[i];
						let reader	= new FileReader();

						reader.onload	= (event: Event) => widget._trigger('loaded', event, (event.target as FileReader).result);
						reader.onerror	= (event: Event) => widget._trigger('error',  event, null);

						switch(options.readAs)
						{
							case 'ArrayBuffer':		reader.readAsArrayBuffer(file);		break;
							case 'BinaryString':	reader.readAsBinaryString(file);	break;
							case 'DataURL':			reader.readAsDataURL(file);			break;
							default:				reader.readAsText(file);			break;
						}
					}
				}
			},
			//#endregion
		}
	)
}

interface JQueryElizaNamespace
{
	fileDropbox(options?: Widget.FileDropbox.Options, element?: JQuery): Widget.FileDropbox.Widget;
}

interface JQuery
{
	fileDropbox(...args: any[]):		any;
}