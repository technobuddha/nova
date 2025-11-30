namespace Widget.UIform
{
	export interface Options	extends Widget.UIControl.Options, UI.Form.UIForm
	{
	}

	export interface Widget		extends Widget.UIControl.Widget
	{
		options:							Options;
		defaultElement:						string;
	}

	$.widget
	(	'eliza.UIform',
		$.eliza.UIcontrol,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				errorIndicator:	'image',
				numberColumns:	1,
				labelWidth:		200,
				columnWidth:	200,
				rows:			[],
				buttonWidth:	0,
				instanceCreated: null,
				instancePopulated: null

			},
			//#endregion
			//#region _create
			defaultElement:				'<table>',
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let columnWidth	= options.columnWidth;
				if (options.instanceCreated)
					options.instanceCreated(this);
				widget._super();
				options.numberColumns	= _.isArray(columnWidth) ? columnWidth.length : options.numberColumns;

				element
				.uniqueId()
				.addClass('form')
				.addClass(options.className)
				.append
				(	$('<colgroup>')
					.append
					(	_.concat
						(
							options.errorIndicator === 'image'		? $('<col>').css('width', '20px')						: null,
							options.labelWidth > 0					? $('<col>').css('width', `${options.labelWidth}px`)	: null,
							_.isArray(columnWidth)
							?	_.map(columnWidth,							(width)	=> $('<col>').css('width', `${width}px`) )
							:	_.map(_.range(0, options.numberColumns),	()		=> $('<col>').css('width', `${options.columnWidth}px`) ),
							options.buttonWidth > 0					? $('<col>').css('width', `${options.buttonWidth}px`)	: null
						)
					),
					$('<tbody class="content">')
					.append( _.map(options.rows, (row) => UI.Form.row(row, options)) )
				);
				if (options.instancePopulated)
					options.instancePopulated(this);
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	UIform(options: Widget.UIform.Options): Widget.UIform.Widget;
}

interface JQuery
{
	UIform(...args: any[]):		any;
}