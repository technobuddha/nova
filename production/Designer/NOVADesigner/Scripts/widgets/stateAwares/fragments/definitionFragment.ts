namespace Widget.DefinitionFragment
{
	export interface Options extends Widget.Fragment.Options
	{
	}

	export interface Widget extends Widget.Fragment.Widget
	{
		options:					Options;
		spokenAs:					Definitions.SpokenAs;
		functions:					Functions.Function[];

		setValue:					(fragment: Fragments.DefinitionFragment) => JQueryPromise<any>;
		getValue:					() => Fragments.DefinitionFragment;
	}

	$.widget
	(	'eliza.definitionFragment',
		$.eliza.fragment,
		<Widget>
		{
			//#region _create
			_create:		function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();

				element
				.addClass('definition-color')
				.attr('type', 'definitionFragment')
				;

				//#region when definitions updated
				if(widget.pageState)
				{
					widget.pageState
					.on
					(	'DEFINITION:updated DEFINITION:removed',
						function(key)
						{
							if(element.text().toLowerCase() === key)
							{
								let prompt	= element.closest('.promptList');
								if(prompt)
									prompt.promptList('setValue', prompt.promptList('getValue').unmark());
							}
						}
					)
					;
				}
				//#endregion
			},
			//#endregion
			//#region override(fragment) captureText
			captureText:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let text	= UI.denormalizeText(element.text());

				if(text.trim() === String.empty)
					return String.empty;
				else
				if(widget.spokenAs || (widget.functions && widget.functions.length > 0))
					return `[${text}⦕${JSON.stringify({ SpokenAs: widget.spokenAs, Functions: widget.functions })}⦖]`;
				else
					return `[${text}]`;
			},
			//#endregion
			//#region setValue
			setValue:					function(fragment)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					widget.spokenAs		= fragment.SpokenAs;
					widget.functions	= fragment.Functions;

					element
					.toggleClass('functions', !_.isNil(fragment.SpokenAs) || (!_.isNil(fragment.Functions) && fragment.Functions.length > 0))
					.removeAttr('definitionType')
					.text(UI.normalizeText(fragment.Definition));

					if(widget.pageState && widget.pageState.application)
					{
						let application	= widget.pageState.application;
						let key			= fragment.Definition.toLowerCase();

						if(key in application.Definitions)
							element.attr('definitionType', application.Definitions[key].$type.toSmallCase());
						else
							element.removeAttr('definitionType');
					}



					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region getValue
			getValue:					function()
			{
				let widget			= <Widget>this;
				let element			= widget.element;
				let fragment		= new Fragments.DefinitionFragment();
				fragment.Definition	= UI.denormalizeText(element.text());
				fragment.SpokenAs	= widget.spokenAs;
				fragment.Functions	= widget.functions;

				return fragment;
			},
			//#endregion
			//#region validate
			validate:					function(errorMessage?)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let defFrag = <Fragments.DefinitionFragment>widget.getValue();
				if (defFrag && defFrag.Definition)
				{
					let def = widget.pageState.application.Definitions[defFrag.Definition.toLowerCase()];
					if (def && def instanceof Definitions.RetrievableDefinition)
						if ((def.RetrieveFrom === 'Internal') && Object.isNullUndefinedOrEmpty(def.InternalValue))
						{
							Errors.set(element, `Prompt contains Definition with unassigned Internal Value field. Definition: ${def.Name}`, 'error');
							return;
						}
				}
				widget._super(errorMessage);
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	definitionFragment(options?: Widget.DefinitionFragment.Options, element?: JQuery): Widget.DefinitionFragment.Widget;
}

interface JQuery
{
	definitionFragment(...args: any[]):		any;
}
