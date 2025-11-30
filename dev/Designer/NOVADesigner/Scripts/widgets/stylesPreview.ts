namespace Widget.StylesPreview
{

/**
	StylesPreview widget displays how a dictionary of styles (name, value pairs) impacts some HTML.
	It supports multiple HTML tags, allowing evaluation of the same styles in many ways.
	It also can blend the styles in question with another source of styles, such as a style sheet class definition
	or the existing styles on a specific HTML tag.

	Options:
	* styles - A StringDictionary<string> that contains the style name value pairs to apply to the HTML.
		This often comes from the StylesEditor.
	* defaultTag - The HTML tag to setup by default. This is used when editing a single HTML element,
		and contains that element's tag.
	* blends - A StringDictionary of class definitions, where the key is a class definition name (or names)
		and the value is a StringDictionary that contains name value pairs for that class definition.
		If several class definitions have the same name, their styles are expected to have been blended
		in advance. For editing a single HTML element, this should have one entry, "Current" with all
		styles taken from DOM.cssText, except those in the styles dictionary.
	* tagPatterns - A StringDictionary<string> that defines the HTML to display in the preview for each tag.
		The key is the tag name, in lowercase. The value is the HTML.
	    One and only one tag in the HTML must have the attribute stylepreview='true'.
	    This attribute identifies the element that will be modified with styles supplied in styles and blends.
		If the content should show text, you can supply a token of [[text]] to get the lorum ispum string.
	* recent - Names to appear first in the blends dropdown. It will self-update as selections are made.

*/
	export interface Options
	{
		styles: StringDictionary<string>;
		defaultTag?: string;
		blends?: StringDictionary<StyleUtilities.CssClassDefinition>;
		tagPatterns: StringDictionary<string>;
		recent?: Array<string>;
	}

	export interface Widget		extends JQueryUI.WidgetInstance
	{
		options:								Options;

		refresh(): void;
		_refreshTagNames(): void;
		_refreshBlends(): void;

		addTagPattern(tagName: string, representation: string): void;
		_lastBlend: string;
	}

	export const p_TagPattern = '<p stylepreview="true">[[text]]</p>';
	export const table_TagPattern = '<table stylepreview="true"><tr><td>[[text]]</td></tr></table>';
	export const tr_TagPattern = '<table><tr stylepreview="true"><td>[[text]]</td></tr></table>';
	export const td_TagPattern = '<table><tr><td stylepreview="true">[[text]]</td></tr></table>';
	export const ul_TagPattern = '<ul stylepreview="true"><li>[[smalltext]]</li></ul>';
	export const ol_TagPattern = '<ol stylepreview="true"><li>[[smalltext]]</li></ol>';
	export const li_TagPattern = '<ul><li stylepreview="true">[[smalltext]]</li></ul>';
	export const div_TagPattern = '<div stylepreview="true">[[text]]</div>';
	export const center_TagPattern = '<center stylepreview="true">[[text]]</center>';
	export const span_TagPattern = '<span stylepreview="true">[[smalltext]]</span>';
	export const em_TagPattern = '<em stylepreview="true">[[smalltext]]</em>';
	export const strong_TagPattern = '<strong stylepreview="true">[[smalltext]]</strong>';
	export const h1_TagPattern = '<h1 stylepreview="true">[[smalltext]]</h1>';
	export const h2_TagPattern = '<h2 stylepreview="true">[[smalltext]]</h2>';
	export const h3_TagPattern = '<h3 stylepreview="true">[[smalltext]]</h3>';
	export const h4_TagPattern = '<h4 stylepreview="true">[[smalltext]]</h4>';

	$.widget
	(	'eliza.stylesPreview',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				styles : {},
				defaultTag : null,
				blends: null,
				tagPatterns: {
					p: p_TagPattern,
					table: table_TagPattern,
					tr: tr_TagPattern,
					td: td_TagPattern,
					ul: ul_TagPattern,
					ol: ol_TagPattern,
					li: li_TagPattern,
					div: div_TagPattern,
					center: center_TagPattern,
					span: span_TagPattern,
					em: em_TagPattern,
					strong: strong_TagPattern,
					h1: h1_TagPattern,
					h2: h2_TagPattern,
					h3: h3_TagPattern,
					h4: h4_TagPattern,
				},
				recent: null
			},
			//#endregion
			//#region _setOption
			_setOption: function(key: string, value: any)
			{
				let widget	= <Widget>this;
				widget._super(key, value);
				switch (key)
				{
					case 'styles':
						widget.refresh();
						break;
					case 'defaultTag':
					case 'tagPatterns':
						widget._refreshTagNames();
						widget.refresh();
						break;
					case 'blends':
					case 'recent':
						widget._refreshBlends();
						widget.refresh();
						break;
				}
			},
			//#endregion
			_lastBlend: '',
			//#region _create
			_create:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				widget._super();

				element
				.addClass('stylesPreview')
				;
				let header = $('<div>').addClass('header');
				let tagNames = $('<div>').attr('name', 'tagNames').dropdown({
					placeholder: 'tag',
					title: 'tag to draw',
					limitToChoices: true,
					showMatchesOnly: false
				});
				tagNames.on('update', function()
				{
					widget._refreshBlends();
					widget.refresh();
				});
				header.append($('<span>').html('Tag'));
				header.append(tagNames);
				let blends = $('<div>').attr('name', 'blends').dropdown({
					placeholder: 'Blend with',
					title: 'Blend with styles from',
					limitToChoices: true,
					showMatchesOnly: false,
					nullChoice: 'None'
				});
				blends.on('update', function()
				{
					let selected = blends.val();
					if (!Object.isNullUndefinedOrWhitespace(selected))
					{
						let pos = options.recent.indexOf(selected);
						if (pos > -1)
							options.recent.remove(pos);
						if (options.recent.length >= 3)
							options.recent.remove(2);
						options.recent = [selected].concat(options.recent);

/*
						let lb = widget._lastBlend;
						if (lb && lb != selected)
						{
							let pos = options.recent.indexOf(lb);
							if (pos > -1)
								options.recent.remove(pos);
							if (options.recent.length > 3)
								options.recent.remove(3);
							options.recent = [lb].concat(options.recent);
						}
						widget._lastBlend = selected;
*/
						widget._refreshBlends();
					}
					widget.refresh();
				});
				header.append($('<span>').html('Blend with'));
				header.append(blends);
				element.append(header);


				let preview = $('<div>').addClass('preview');
				element.append(preview);

				widget._refreshTagNames();
				widget._refreshBlends();
				widget.refresh();
			},
			//#endregion
			//#region build
			/**
				Draws the conten of the preview area.
			*/
			refresh:	function()
			{
				const lorem = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';
				const smalllorem = 'Lorem ipsum dolor sit amet.';
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				let preview = element.children('.preview');

				let html = null;
				let tagName = element.find('[name=tagNames]').val();
				if (tagName)
					html = options.tagPatterns[tagName];
				if (!html)
					html = p_TagPattern;
				html = html.replace('[[text]]', lorem).replace('[[smalltext]]', smalllorem);
				preview.empty().append(html);
				let styleHost = preview.find('[stylepreview]');

				let normalCss: StringDictionary<string> = {};
				let importantCss: StringDictionary<string> = {}

				function MergeCss(stylesContainer: StringDictionary<string>)
				{
					for (let bName in stylesContainer)
					{
						let bVal = stylesContainer[bName];
						if (bVal.endsWith('!important'))
							importantCss[bName] = bVal.replace('!important', '');
						else
							normalCss[bName] = bVal;
					}
				}

				let blendName = element.find('[name=blends]').val();
				if (blendName)
				{
					let blendDefinition = options.blends[blendName];
					if (blendDefinition)
					{
						MergeCss(blendDefinition.Styles);
					}
				}
				MergeCss(options.styles);

				styleHost.css(normalCss);
				styleHost.css(importantCss);
	//			element.focus();
			},
			//#endregion
			//#region _refreshTagNames
			_refreshTagNames: function(): void
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				let choices = [];
				for (var tn in options.tagPatterns)
					choices.push(tn);

				let tagNames = element.find('[name=tagNames]');
				let current = tagNames.val();
				if (!current)
				{
					if (options.defaultTag)
						current = options.defaultTag;
					else if (choices.length)
						current = choices[0];
				}

				tagNames.dropdown('option', 'choices', choices);
				tagNames.val(current);
			},
			//#endregion
			//#region _refreshBlends
			_refreshBlends: function(): void
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;
				let tagName = element.find('[name=tagNames]').val();

				let choices = StyleUtilities.UniqueClassNames(options.blends, tagName, options.recent);
				let blends = element.find('[name=blends]');
				let current = blends.val();
				blends.dropdown('option', 'choices', choices);
				blends.val(current);

			},
			//#endregion

			//#region addTagPattern
			/**
			Adds an item to the tagPattern options.
			@ tagName - The HTML tag name. If it already exists, the current value is replaced.
			@ representation - The HTML to generate in preview, with one and only one element
				marked with stylepreview='true' to indicate its styles get updated.
			*/
			addTagPattern: function(tagName: string, representation: string): void
			{
				let widget	= <Widget>this;
				let options = widget.options;
				options.tagPatterns[tagName.toLowerCase()] = representation;
			}
			//#endregion
		}
	);
}

// ---- REQUIRED FOR WIDGETS ---------------------------------------------------
interface JQueryElizaNamespace
{
	stylesPreview(options?: Widget.StylesPreview.Options, element?: JQuery): Widget.StylesPreview.Widget;
}

interface JQuery
{
	stylesPreview(...args: any[]):		any;
}
