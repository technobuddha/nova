/**
	Tools to manage style sheet class definitions and style name, value pairs.
*/
namespace StyleUtilities
{

	export const inlineStyleTemplate = "[name]: [value];";
	export const classDefinitionStyleTemplate = "[name]: [value];\r\n";

	const commentfinderregex = '(\\/\\*(?:\\w|\\W(?!\\/))*\\*\\/)';	// allows * and \r\n within the content of the comment. Basically anything from /* to */

	/**
		Converts a string of valid CSS styles into a StringDictionary where
		style names are the keys and style values are the values to those keys.
	*/
	export function ToDictionary(css: string): StringDictionary<string>
	{
		let styles = <StringDictionary<string>>{};
		let csscommentfinder = new RegExp(commentfinderregex, 'g');
		let cleaned = css.replace(csscommentfinder, '');
		let cssstylefinder = /\s*([a-z\-]+)\s*\:\s*([^;]*)(;|$)/g;
		let m;
		while (m = cssstylefinder.exec(cleaned))
		{
			let styleName = m[1].trim();
			let styleValue = m[2].trim();
			if (styleValue)
				styles[styleName] = styleValue;
		}
		return styles;
	}

	/**
		Converts a StringDictionary into a string of valid CSS styles.
		
		@param styles - style names are the keys and style values are the values to those keys.
		@param template - will contain the name and value result. If null, it is "[name]: [value];".
		Requires tokens of [name] and [value]. For class definitions, use "     [name]: [value];\r\n"
	*/
	export function ToCss(styles: StringDictionary<string>, template: string): string
	{
		if (!template)
			template = inlineStyleTemplate;
		let css = '';
		for (let name in styles)
		{
			if (styles[name])
				css += template.replace('[name]', name).replace('[value]', styles[name]);
		}

		return css;
	}

	/**
	 * Retrieves the styles in the styles attribute of the element.
	 * @param element
	 * @returns A dictionary of name, value pairs. If none, it returns an empty object.
	 */
	export function ExtractStyles(element: JQuery): StringDictionary<string>
	{
		return ToDictionary(element[0].style.cssText);
	}

	/**
	 * Retrieves all styles currently active on this element, except for those already
	   in the styles= attribute. Effectively, they are styles applied by classes.
	 * @param element
	 */
	export function ExtractBlendedStyles(element: JQuery): StringDictionary<string>
	{
		let styles = <StringDictionary<string>> {};
		let saved = element[0].style.cssText;
		element[0].style.cssText = '';
		try
		{
			let compstyle = window.getComputedStyle(element[0]);
			for (let i = 0; i < compstyle.length; i++)
			{
				styles[compstyle[i]] = compstyle.getPropertyValue(compstyle[i]);
			}
		}
		finally
		{
			element[0].style.cssText = saved;
		}
		return styles;
	}

	/**
	 * Pass in the <style> tag element and get back its representation as objects.
	 * @param element
	 */
	export function ExtractFromStyleTag(element: JQuery): StyleTagContents
	{
		if (element[0].tagName === 'style')
		{
			return ExtractFromStyleBlock(element.text());
		}
		else
			return new StyleTagContents();
	}

	/**
	 * Pass in the <style> tag element and get back its representation as objects.
	 * @param element
	 */
	export function ExtractFromStyleBlock(css: string): StyleTagContents
	{
		let styleTagContents = new StyleTagContents();

		styleTagContents.MediaQueryDefinitions = ExtractMediaQueryDefinitions(css);
		if (styleTagContents.MediaQueryDefinitions.length)
		{
			let sources: Array<string> = [];
			for (var i = 0; i < styleTagContents.MediaQueryDefinitions.length; i++)
				sources.push(styleTagContents.MediaQueryDefinitions[i].Source);
			css = DeleteStrings(css, sources);
		}

		styleTagContents.NormalClassDefinitions = ExtractCssClassDefinitions(css);

		//REMINDERS:
		//@-ms-viewport acts as a class name.
		// This pattern exists. .ExternalClass is defined twice and deserves to be merged.
		//	.ExternalClass { width: 100%; }
		//	.ExternalClass, .ExternalClass p, .ExternalClass span, .ExternalClass font, 					
		//	.ExternalClass td, .ExternalClass div {line-height: 100%;}

		return styleTagContents;
	}

	/**
	 * Pass in the <style> tag element and get back its representation as objects.
	 * @param element
	 */
	export function ExtractMediaQueryDefinitions(css: string): Array<MediaQueryDefinition>
	{
		let definitions: Array<MediaQueryDefinition> = [];

		// For @ media, it gets everything inside of its parenthesis until it hits a double }}
		// Need a second parse phase to process the inner content, just like ExtractFromStyleTag.
		let mediaContainer = new RegExp('((?:(?:' + commentfinderregex + '*\\s*)*)@media[^{]+)\\{([\\s\\S]+?})\\s*}', 'g');
//		let mediaContainer = /(@media[^{]+)\{([\s\S]+?})\s*}/g;

		// Extract and remove all @media tags so the remainder is the class definitions.
		let m = null;
		while (m = mediaContainer.exec(css))
		{
			let mediaQueryDef = new MediaQueryDefinition();

			let query = m[1];
			let comments = ExtractComments(query);
			query = DeleteStrings(query, comments);
			mediaQueryDef.Query = query.trim();

			mediaQueryDef.ClassDefinitions = ExtractCssClassDefinitions(m[3]);
			if (comments.length)
				mediaQueryDef.CommentsAbove = comments.join('\r\n');
			definitions.push(mediaQueryDef);
			mediaQueryDef.Source = m[0];
		}

		return definitions;
	}


	/**
	 * Extracts all style sheet class definitions from the source.
	 * @param element
	 */
	export function ExtractCssClassDefinitions(css: string): Array<CssClassDefinition>
	{
		let definitions: Array<CssClassDefinition> = [];

		// For all class definitions. It captures two things:
		// * content before the { - includes preceding comments, which must be extracted in a separate step
		// * content before } - includes comments, to be run through ToDictionary.
		let classDefinitionContainer = /((?:(?:[^,{]+),?)*?)\{([^}]*)}/g;

		let m = null;
		while (m = classDefinitionContainer.exec(css))
		{
			let header = m[1];
			let commentsAbove = ExtractComments(header);
			let selector = DeleteStrings(header, commentsAbove).trim();
			let body = m[2];
			let commentsInside = ExtractComments(body);
			body = DeleteStrings(body, commentsInside).trim();

			let cssClassDefinition = new CssClassDefinition();
			cssClassDefinition.Selector = selector;
			if (commentsAbove.length)
				cssClassDefinition.CommentsAbove = commentsAbove.join(' ');
			cssClassDefinition.Styles = ToDictionary(body);
			if (commentsInside.length)
				cssClassDefinition.CommentsInside = commentsInside.join(' ');
			cssClassDefinition.Source = m[0];
			definitions.push(cssClassDefinition);
		}

		return definitions;	
	}

	/**
	 * Returns a list of all comments found.
	 * @param css
	 */
	export function ExtractComments(css: string) : Array<string>
	{
		let comments: Array<string> = [];
		let m = null;
		let csscommentfinder = new RegExp(commentfinderregex, 'g');
		while (m = csscommentfinder.exec(css))
		{
			comments.push(m[1]);
		}
		return comments;
	}

	/**
	 * Utility to delete all strings found in the array
	 * @param css
	 * @param comments
	 */
	export function DeleteStrings(source: string, toDelete: Array<string>) : string
	{
		for (var i = 0; i < toDelete.length; i++)
			source = source.replace(toDelete[i], '');
		return source;
	}

	/**
	 * Returns a sorted list of unique class names valid for the given tag.
	 * If recent is supplied, they also appear before the sorted list, and no duplicates will appear later.
	 * @param classDefs
	 * @param tagName
	 * @param recent
	 */
	export function UniqueClassNames(classDefs: StringDictionary<CssClassDefinition>|Array<CssClassDefinition>, tagName?: string, recent?: Array<string>)
	{
		function TryAddToChoices(classDef: CssClassDefinition)
		{
			let validNames = classDef.GetTopLevelClassNames(tagName);
			for (let i = 0; i < validNames.length; i++)
			{
				let name = validNames[i];
				if (recent && recent.indexOf(name) > -1)
					continue;
				choices.push(name);
			}
		}
		let choices = [];
		if (typeof classDefs === 'array')
			for (let i = 0; i < (<Array<CssClassDefinition>>classDefs).length; i++)
				TryAddToChoices(classDefs[i]);
		else
			for (let key in classDefs)
			{
				TryAddToChoices(classDefs[key]);
			}
		choices = _.uniq(choices.sort((a: string, b: string) => {
			a = a.toLowerCase();
			b = b.toLowerCase();
			if (a < b)
				return -1;
			else if (a > b)
				return 1;
			return 0;
		}));
		if (recent)
			choices = recent.concat(choices);

		return choices;
	}

	/**
	 * Describes a single class definition entry in a CSS file.
	 */
	export class CssClassDefinition
	{
		constructor(selector: string = null, styles: StringDictionary<string> = null, commentsAbove: string = null, commentsInside: string = null)
		{
			this.Selector = selector;
			this.Styles = styles;
			this.CommentsAbove = commentsAbove;
			this.CommentsInside = commentsInside;
		}
		/**
		The class definition selector for this group of styles. 
		It can contain class names, tag names, and various selector syntax.
		It can contain multiple of these.
		*/
		public Selector: string;

		/**
		Any CSS comments found above this style and after any previous style.
		*/
		public CommentsAbove: string;

		/**
		All CSS comments found within this style, combined into a single string.
		*/
		public CommentsInside: string;

		/**
		The style name value pairs.
		*/
		public Styles: StringDictionary<string>;

		/**
		The exact text that was the source.
		*/
		public Source: string;


		/**
		 * Generates the class definition represented by this object.
		 */
		public Format(nestingDepth: number, nestingColumns: number): string
		{
			if (_.isNil(nestingColumns))
				nestingColumns = 2;
			let nest = '';
			if (nestingColumns > 0)
				nest = nest.pad(nestingColumns, ' ');
			let padding = '';
			for (let i = 0; i < nestingDepth; i++)
				padding += nest;
			let result = '';
			if (this.CommentsAbove)
				result += padding + this.CommentsAbove + '\r\n';
			result += padding + this.Selector + '\r\n';
			result += padding + '{\r\n';
			if (this.CommentsInside)
				result += padding + this.CommentsInside + '\r\n';
			result += ToCss(this.Styles, padding + nest + StyleUtilities.classDefinitionStyleTemplate);
			result += padding + '}\r\n';

			return result;
		}

		/**
		 * Looks through the selector for available class names that are top level.
		 * So in ".classname>.classname2", .classname2 would not be returned.
		 * If a selector has a tag name + class name (TD.classname), its
		 * class name is returned only if the tagName matches (case insensitive).
		 * @param tagName
		 * @returns 0 or more names found.
		 */
		public GetTopLevelClassNames(tagName?: string): Array<string>
		{
			let names: Array<string> = [];
			if (this.Selector)
			{
				let selectors = this.Selector.split(',');
				for (let i = 0; i < selectors.length; i++)
				{
					let m = /^\s*([A-Za-z]+)?\.([A-Za-z]\w*)/.exec(selectors[i]);	// tagname.classname where tagname is optional
					if (m)
					{
						if (!_.isNil(m[1]))	// has a tagname
						{
							if (!tagName || (tagName.toLowerCase() != m[1].toLowerCase()))
								continue;
						}
						names.push(m[2]);
					}
				};
			};
			return names;
		}

		public StylesAsString(): string
		{
			return ToCss(this.Styles, null);
		}
	}

	/**
	 * Hosts a @media query definition.
	 */
	export class MediaQueryDefinition
	{
		/**
		The full media query line, including "@media". If there are multiple queries, all are here.
		*/
		public Query: string;

		public ClassDefinitions: Array<CssClassDefinition> = [];

		public CommentsAbove: string;
		/**
		The exact text that was the source.
		*/
		public Source: string;
	}

	/**
	 * Reflects all contents within a Style tag, taking
	   class definitions, @ media queries and comments into account.
	 */
	export class StyleTagContents
	{
		public NormalClassDefinitions: Array<CssClassDefinition> = [];

		public MediaQueryDefinitions: Array<MediaQueryDefinition> = [];

		/**
		 * Returns an array of all class names found in NormalClassDefinitions,
		   sorted alphabetically with no duplicates.
		   It does not include classes attached to tag names, like "TD.classname"
		   unless the tagName parameter is supplied and matches.
		   It will look in classDefinition selectors that are comma delimited 
		   for all in that selector that are TOP LEVEL. 
		   In .classname>.classname2, it gets .classname, but not .classname2.
		   This is useful for pick lists of class names.
		   @tagName - optional tag name to permit including class attached to this specific
		   tag name. Case insensitive match.
		 */
		public GetUniqueNormalClassNames(tagName?: string): Array<string>
		{
			return UniqueClassNames(this.NormalClassDefinitions, tagName, null);
		}

		public Source(includeMediaQueries: boolean = false) : string
		{
			let source = '';
			for (var i = 0; i < this.NormalClassDefinitions.length; i++)
				source += this.NormalClassDefinitions[i].Source + '\r\n';
			if (includeMediaQueries)
				for (var i = 0; i < this.MediaQueryDefinitions.length; i++)
					source += this.MediaQueryDefinitions[i].Source + '\r\n';
			return source;
		}
	}

}