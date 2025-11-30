
namespace Widget.TransferLabel
{
	export interface Options	extends Widget.Editor.Options
	{
		module?:							() => Modules.Module;
	}

	export interface Widget		extends Widget.Editor.Widget
	{
		options:							Options;
	}

	$.widget
	(	'eliza.transferLabel',
		$.eliza.editor,
		{
			//#region options
			options:
			<Options>
			{
				pattern:			'[A-Z][A-Z0-9_]*',
				patternMessage:		'Must start with a letter and consist of letters, numbers and underscore (_)',
				trim:				true,
				upperCase:			true,
			},
			//#region
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;

				widget._super();

				if(widget.pageState)
					widget.pageState.on('LABEL:updated LABEL:removed', function(label) { if(widget.getValue() === label) widget.validate(); });

				let application	= widget.pageState.application;
				let module		= options.module();

				element.data( 'elizaVal', function() { return widget.val.apply(widget, arguments); } );
				element
				.addClass('transferLabel')
				.attr('spellcheck', 'false')
				//#region on focus
				.on
				(	'focus',
					function()
					{
						if(widget._getText() === String.empty)
							widget._setText(ModuleComponents.Transfer.prefix).caret(ModuleComponents.Transfer.prefix.length);
					}
				)
				//#endregion
				//#region on update
				.on
				(	'update',
					function()
					{
						if(!element.is('[errorID]'))
						{
							let page		= widget.pageState.page;
							let component	= element.closest('.moduleComponent');
							let id			= widget.pageState.stripPrefix(component.prop('id'));
							let label		= widget._getText();
							let prior		= _(application.Labels).findKey(function(v) { return v === id; });

							if(prior)
							{
								if(prior !== label)
								{
									page.applicationPage('removeLabel', prior, module.ModuleId);
								}
							}

							page.applicationPage('updateLabel', label, id, module.ModuleId);
						}
					}
				);
				//#endregion
			},
			//#endregion
			//#region _destroy
			_destroy:					function()
			{
				let widget	= <Widget>this;

				Errors.clear(this.element);
				widget._super();
			},
			//#endregion
			//#region override(editor) validate
			validate:		function(errorMessage)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let pageState		= widget.pageState;
				let component		= element.closest('.moduleComponent');
				let id				= pageState.stripPrefix(component.prop('id'));
				let label			= widget._getText();

				if(!errorMessage && pageState.page && !pageState.page.applicationPage('checkLabel', label, id))
					errorMessage = 'Label "' + label + '" is in use.';

				if(!errorMessage && label === ModuleComponents.Transfer.prefix)
					errorMessage = 'Add text after "' + ModuleComponents.Transfer.prefix + '" in Transfer Label.';

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(editor) setValue
			setValue:					function(label)
			{
				let widget	= <Widget>this;
				widget._setDirty(false);

				return $.Deferred<void>(function(defer)
				{
					if(label === null || _.isString(label))
					{
						widget._setText(label);
						widget.validate();
						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with an argument type of String');
				}).promise();
			},
			//#endregion
			//#region override(editor) getValue
			getValue:					function()
			{
				let widget	= <Widget>this;

				return widget._getText();
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	transferLabel: JQueryUI.Widget;
}

interface JQuery
{
	transferLabel(...args: any[]):		any;
}

