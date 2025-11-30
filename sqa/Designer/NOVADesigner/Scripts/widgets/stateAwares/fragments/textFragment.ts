interface JQueryElizaNamespace
{
	textFragment: JQueryUI.Widget;
}

interface JQuery
{
	textFragment(...args: any[]):		any;
}

namespace Widget.TextFragment
{
	export interface Options extends Widget.Fragment.Options
	{
	}

	export interface Widget extends Widget.Fragment.Widget
	{
		options:					Options;

		setValue:					(fragment: Fragments.TextFragment) => JQueryPromise<any>;
		getValue:					() => Fragments.TextFragment;
	}

	$.widget
	(	'eliza.textFragment',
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
				.attr('type', 'textFragment')
				;
			},
			//#endregion
			//#region override(fragment) captureText
			captureText:				function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return UI.denormalizeText(element.text());
			},
			//#endregion
			//#region setValue
			setValue:					function(fragment)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
				{
					element.text(UI.normalizeText(fragment.Text));

					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region getValue
			getValue:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let fragment	= new Fragments.TextFragment();
				fragment.Text	= UI.denormalizeText(element.text());

				return fragment;
			},
			//#endregion
		}
	);
}
