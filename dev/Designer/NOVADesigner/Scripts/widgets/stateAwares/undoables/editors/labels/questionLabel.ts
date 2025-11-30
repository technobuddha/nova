namespace Widget.QuestionLabel
{
	export interface Options	extends Widget.Label.Options
	{
	}

	export interface Widget		extends Widget.Label.Widget
	{
		options:						Options;
	}

	$.widget
	(	'eliza.questionLabel',
		$.eliza.label,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				prefix:					ModuleComponents.Question.labelPrefix,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;

				widget._super();

				element
				.addClass('questionLabel')
				.attr('spellcheck', 'false')
				;
			},
			//#endregion
			//#region override(label) _onUpdate
			_onUpdate:					$.noop,
			//#endregion
			//#region override(editor) _beforeUpdate
			_beforeUpdate:				function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let component		= element.closest('.moduleComponent');
				let questionType	= component.attr('questionType');
				let id				= widget.pageState.stripPrefix(component.prop('id'));
				let label			= widget._getText();
				let prior			= _(widget.pageState.application.Labels).findKey(function(v) { return v === id; });

				if(questionType === 'Normal' && prior && prior !== label && ModuleComponents.Question.isValidLabel(prior) && ModuleComponents.Question.isValidLabel(label))
				{
					Bubble.show
					(
						{
							className:	'question',
							my:			'left bottom',
							at:			'left top',
							of:			element,
							duration:	8000,
							noClose:	true,
							contents:	$('<p>')
										.append($('<div>').text('Do you want to change all references to "Question ' + prior + '" to "Question ' + label + '" in this application?'))
										.append
										(	$('<div>').css('text-align', 'right')
											.append
											(	$('<button class="ui-state-default">').text('Yes').css({ margin: '4px', width: '36px' })
												.on
												(	'click',
													function()
													{
														$(this).closest('.bubble').remove();
														widget.pageState.page.applicationPage('search', { mode: 'text', search: '[Question ' + prior + ']', replaceWith: '[Question ' + label + ']', searchIn: 'all', matchCase: true, wholeWord: true } );
													}
												)
											)
											.append
											(	$('<button class="ui-state-default">').text('No').css({ margin: '4px', width: '36px' })
												.on
												(	'click',
													function()
													{
														$(this).closest('.bubble').remove();
													}
												)
											)
										)
						}
					);
				}

				return true;
			},
			//#endregion
			//#region override(label) validate
			validate:					function(errorMessage)
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let options			= widget.options;
				let component		= element.closest('.moduleComponent');
				let questionType	= component.attr('questionType');

				widget._super(errorMessage, questionType !== 'Normal' && questionType !== 'OpenEnded');
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	questionLabel(options?: Widget.QuestionLabel.Options, element?: JQuery): Widget.QuestionLabel.Widget;
}

interface JQuery
{
	questionLabel(...args: any[]):		any;
}
