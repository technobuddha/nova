
namespace Widget.StandaloneCondition
{
/**
	StandaloneCondition widget is used where you want the Widget.Condition.Widget outside of the ComponentAssembly.
	It establishes the correct style sheet classes needed to let the Widget.Condition.Widget look correct.
	It establishes and supports the transform menu to change the type of condition.
*/
	export interface Options extends Widget.StateAware.Options
	{
		definitionPlaceholder?:			string;
		definitions?:					StringDictionary<Definitions.Definition> | (() => StringDictionary<Definitions.Definition>);
		visible?:						boolean;
	}

	export interface Widget extends Widget.StateAware.Widget
	{
		options:							Options;

		setValue:							(value: Conditions.Condition) => void;
		getValue:							() => Conditions.Condition;
		val:								() => any;
		validate:							(errorMessage?: string)=> void;

		_conditionElement:					JQuery; // always points to the element hosting the condition widget itself.
	}


	$.widget
	(	'eliza.standaloneCondition',
		$.eliza.stateAware,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				definitionPlaceholder:	'Definition',
				visible: true,
			},
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;

				widget._super(key, value);
				widget._conditionElement.condition('option', key, value);
				if (key === 'visible')	// adds or removes validation errors
					widget.validate(null);
			},
			//#endregion

			//#region _create
			_create:		function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				widget._super();

				let transformMenu: JQuery = $('<div name="transform">').addClass('ui-icon ui-icon-lightbulb');
				if  (!widget.pageState.isEditable)
					transformMenu.hide();	//!NOTE: Monitor pageState for check in/out state not implemented right now.
				widget._conditionElement = $('<div name="condition">').condition(
					{ 
						definitionPlaceholder: options.definitionPlaceholder,
						definitions: options.definitions,
						pageState: widget.pageState.proxy
					});

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('standaloneCondition componentAssembly canTransform')
					.append($('<div>').addClass('moduleComponent')
						.append($('<div>').addClass('border')
							.append($('<div>').addClass('content').append(widget._conditionElement))
						)
						.append($('<div>').addClass('moduleComponentMenu')
							.append(transformMenu)
						)
					);
				
				transformMenu.on
					(	'click',
						function(event)
						{
							let menu		= $('<ul>').popupMenu(	{ anchor: $(this), theme: widget.pageState.theme } )
							//let component	= element.closest('.moduleComponent');
							let items		= [];
							widget._conditionElement.condition('populateTransformMenu', items);

							event.stopPropagation();
							event.preventDefault();

							if(items.length)
							{
								_.each(items, (item) => menu.popupMenu('addMenu', item));
								menu.focus();
							}
						}
					)
			},
			//#endregion

			//#region setValue
			setValue:					function(value)
			{
				let widget	= <Widget>this;
				if (widget.options.visible)
					widget._conditionElement.condition('setValue', value);
			},
			//#endregion
			//#region getValue
			getValue:					function()
			{
				let widget	= <Widget>this;
				return widget.options.visible ? widget._conditionElement.condition('getValue') : null;
			},
			//#endregion
			//#region val
			val:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(arguments.length > 0)
				{
					widget.setValue(arguments[0]);
					return element;
				}
				else
				{
					return widget.getValue();
				}
			},
			//#endregion
			validate:	function(errorMessage?: string): void
			{
				let widget	= <Widget>this;
				if (widget.options.visible)
					widget._conditionElement.condition('validate');
				else
					Errors.clear(this.element, true);
			}
		}
	);
}
interface JQueryElizaNamespace
{
	standaloneCondition: JQueryUI.Widget;
}

interface JQuery
{
	standaloneCondition(...args: any[]):		any;
}
