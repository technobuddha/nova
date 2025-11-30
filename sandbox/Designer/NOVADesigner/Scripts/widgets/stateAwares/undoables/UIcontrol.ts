
namespace Widget.UIControl
{
	export interface Options	extends Widget.Undoable.Options
	{
		className?:						string;
		colspan?:						number;
		name?:							string;
		label?:							string;
		title?:							string;
		rowClass?:						string;
		severity?:						Errors.Severity;
		change?:						(event?: JQueryEventObject, ui?: any) => void | Array<(event?: JQueryEventObject, ui?: any) => void>;
		error?:							(event?: JQueryEventObject, ui?: any) => void | Array<(event?: JQueryEventObject, ui?: any) => void>;
		attributes?:					StringDictionary<string>;
		validator?:						(JQuery) => string;
	}

	export interface Widget		extends Widget.Undoable.Widget
	{
		options:																					Options;
	}

	$.widget
	(	'eliza.UIcontrol',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				if(key === 'title')
					element.attr('title', value);
				else
				if(key === 'label')
					element.attr('label', value);
				else
				if(key === 'name')
					element.attr('name', value);
				else
				if(key === 'severity')
					element.attr('severity', value);
				else
				if(key === 'colspan')
					element.attr('colspan', value);
				else
				if(key === 'rowClass')
					element.attr('rowClass', value);
				else
				if(key === 'className')
					element.removeClass(options.className).addClass(value);

				widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._setOptions
				(
					{
						title:			options.title		|| element.attr('title'),
						label:			options.label		|| element.attr('label'),
						name:			options.name		|| element.attr('name'),
						severity:		options.severity	|| element.attr('severity'),
						colspan:		options.colspan		|| element.attr('colspan')		|| 1,
						rowCLass:		options.rowClass	|| element.attr('rowClass'),
					}
				);

				widget._super();

				element
				.addClass('UIcontrol')
				.addClass(options.className)
				;

				if(options.change)
				{
					if(_.isArray(options.change))
						_.each(options.change, (change) => element.on('update', change) );
					else
						element.on('update', options.change);
				}

				if(options.error)
				{
					if(_.isArray(options.error))
						_.each(options.error, (error) => element.on('errorChange', error) );
					else
						element.on('errorChange', options.error);
				}

				if(options.attributes)
				{
					$.each
					(	options.attributes,
						function(key, value)
						{
							element.attr(key, value);
						}
					);
				}
			},
			//#endregion
			//#region validate
			validate:						function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;
				let row		= element.closest('.row');
				let label	= row.children('.label').text() || element.attr('label') || element.attr('title') || 'Unknown';
				let tagName	= element.prop('tagName').toLowerCase();

				if(label.endsWith(':')) label = label.substr(0, label.length-1);

				if(tagName === 'input' || tagName === 'textarea' || tagName === 'select')
				{
					let val	= element.val();

					if(!errorMessage && element.attr('required') === 'required' && val === String.empty)
					{
						errorMessage	= `${label} is required.`;
					}

					if(!errorMessage && element.attr('pattern'))
					{
						if(!(new RegExp(element.attr('pattern')).test(val)))
							errorMessage	= label + ' must be in the correct format';
					}

					if(!errorMessage && element.attr('noDuplicates')			&& val !== String.empty)
					{
						let dups	= 0;

						element.closest('.form').find('.field[name="' + element.attr('name') + '"]').each
						(	function()
							{
								if($(this).val() === val) ++dups;
							}
						);

						if(dups > 1)
							errorMessage = label + ' no duplicates allowed';
					}
				}

				if(!errorMessage && options.validator)
				{
					errorMessage = options.validator(element);
				}

				if(errorMessage)
					Errors.set(element, errorMessage);
				else
					Errors.clear(element);
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	UIcontrol(options?: Widget.UIControl.Options, element?: JQuery): Widget.UIControl.Widget;
}

interface JQuery
{
	UIcontrol(...args: any[]):		any;
}

