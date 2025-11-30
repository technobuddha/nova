namespace Widget.HtmlContent
{
	export interface Options extends Widget.ModuleComponent.Options
	{
	}

	export interface Widget extends Widget.ModuleComponent.Widget
	{
		options:					Options;

		setValue:					(value: ModuleComponents.HtmlContent) => JQueryPromise<void>;
		getValue:					() => ModuleComponents.HtmlContent;
	}

	$.widget
	(	'eliza.htmlContent',
		$.eliza.moduleComponent,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				'transform':		false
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
				.attr('type', 'htmlContent')
				.append
				(	$('<div class="border">')
					.append
					(	$('<div class="content">')
						.append($('<p name="title" class="htmlTitle" required="required">').paragraph(
							$.extend
								(	widget._passthroughOptions(),
									{ required: true, title: 'Title', placeholder: 'Title' }
								)))
						.append($('<p name="html" class="htmlContent">') )	//!! Should this have an editable widget?
					)
				)
				;
			},
			//#endregion
			//#region override(undoable) _applyReadOnly
			_applyReadOnly:					function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				widget._super(readonly);

				content.find('[name=title]').paragraph('option', 'readonly', readonly);
			},
			//#endregion
			//#region override(undoable) validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('[name=title]').paragraph('validate');

				widget._super(errorMessage);
			},
			//#endregion

			//#region override(undoable) setValue
			setValue:							function(htmlContent)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				return $.Deferred<void>(function(defer)
				{
					if(htmlContent instanceof ModuleComponents.HtmlContent)
					{
						widget._super(htmlContent)
						.done
						(	function()
							{
								
								$.when
								(
									content.find('[name=title]').paragraph('setValue', htmlContent.Title)
								)
								.done
								(	function()
									{
										content.find('[name=html]').html(htmlContent.HTML);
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
						throw new TypeError('setValue must be called with a HtmlContent object');
				}).promise();
			},
			//#endregion
			//#region override(moduleComponent) getValue
			getValue:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();
				let htmlContent	= new ModuleComponents.HtmlContent(widget._super());

				htmlContent.Title = content.children('[name=title]').paragraph('getValue');
				htmlContent.HTML = content.children('[name=html]').html();

				return htmlContent;
			},
			//#endregion
		}
	);
}

interface JQuery
{
	htmlContent:
	{
		//(options: ModuleComponents.Options):							JQuery;
		//(command: 'option',		option: 'pageState'):					PageStateProxy;
		//(command: 'option',		option: 'module'):						() => Modules.Module;
		//(command: 'option',		option: ModuleComponents.Options):		JQuery;
		//(command: 'validate'):											JQuery;
		//(command: 'value'):												ModuleComponents.HtmlContent;
		//(command: 'value',		value: ModuleComponents.HtmlContent):			JQuery;
		(...args: any[]): any;
	}
}

interface JQueryElizaNamespace
{
	htmlContent: JQueryUI.Widget;
}

