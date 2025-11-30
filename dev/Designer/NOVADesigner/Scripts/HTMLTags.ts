namespace HTMLTags
{
	/**
	A number of classes built around describing HTML tags that support editing in EMail.
	Built around CKEDITOR's API.
	*/

// --- HtmlTag factory ---------------------------
	/**
	 * Holds singletons of each IHtmlTag implementation.
	 */
	var HtmlTags: StringDictionary<IHtmlTag> = {};

	export function RegisterHtmlTag(htmlTag: IHtmlTag) : IHtmlTag
	{
		HtmlTags[htmlTag.TagName] = htmlTag;
		return htmlTag;
	}
	/**
	 * Retrieve an item from the factory of HtmlTags.
	 * @param tagName
	 */
	export function GetHtmlTag(tagName: string): IHtmlTag
	{
		let result = HtmlTags[tagName];
		if (result === undefined)
		{
			result = new UnknownHtmlTag(tagName);
			RegisterHtmlTag(result);
		}
		return result;
	}

	/**
	 * Determines the list of Html tags that can be inserted into the parent tag name.
	 * @param parentTagName
	 * @param containingBlockTagName - The block tag associated with this parent tag. It can be the same as parentTagName
	 */
	export function GetInsertableHtmlTags(parentTagName: string, containingBlockTagName: string): Array<IHtmlTag>
	{
		let parentTagHtml = GetHtmlTag(parentTagName);
		let list: Array<IHtmlTag> = [];
		let tagToInsert = '';
		for (tagToInsert in HtmlTags)
			if (GetHtmlTag(tagToInsert).Recommended)
				if (parentTagHtml.CanInsertTag(tagToInsert, containingBlockTagName))
					list.push(HtmlTags[tagToInsert]);

		return list;
	}

	/**
	 * Determines the list of Html tags that can be wrapped around any selected contend in the parent tag name.
	 * @param parentTagName
	 * @param containingBlockTagName - The block tag associated with this parent tag. It can be the same as parentTagName
	 */
	export function GetWrappableHtmlTags(parentTagName: string, containingBlockTagName: string): Array<IHtmlTag>
	{
		let parentTagHtml = GetHtmlTag(parentTagName);
		let list: Array<IHtmlTag> = [];
		let wrappingTag = '';
		for (wrappingTag in HtmlTags)
			if (GetHtmlTag(wrappingTag).Recommended)
				if (parentTagHtml.CanWrapContent(wrappingTag, containingBlockTagName))
					list.push(HtmlTags[wrappingTag]);

		return list;
	}

	export function GetAllTagNames() : Array<string>
	{
		let list: Array<string> = [];
		let tagToInsert = '';
		for (tagToInsert in HtmlTags)
			list.push(HtmlTags[tagToInsert].TagName);

		return list;
	}

// --- Interfaces and classes that support the factory ----------------------------

	export enum HtmlTagType
	{
		inline,	// such as span
		block,	// such as div
		unknown
	}
	export enum HtmlTagChildContent
	{
		any,	// any kind of content
		inline,	// only inline content, such as p
		none,	// cannot add child content
		special,	// Imposes specific rules on the content. Table, ul, ol, and tr all use this.
		unknown
	}

	/**
	  Describes and supports an HTML tag
	*/
	export interface IHtmlTag
	{
		TagName: string;

		TagType: HtmlTagType;

		TagChildContent: HtmlTagChildContent;

		/**
		When TagChildContent is special, this is the list of tag names it supports as a child.
		*/
		PermittedChildTagNames: Array<string>;
		/**
		When the tag must have a specific parent, this is a list of valid parents.
		*/
		PermittedParentTagNames: Array<string>;

		/**
		Determines if this tag is shown in a list of recommendations, such as in a menu.
		Examples: <em> is true while <b> is false.
		*/
		Recommended: boolean;

		/**
		Gets a list of configuration item objects for the Properties Editor.
		@mode - Allows passing in a string to customize the request.
		*/
		GetItemConfigs(mode: string) : Array<Widget.PropertiesEditor.IPropertyItemConfig>;

		/**
		HTML that will be merged with attributes and drawn as a preview.
		The HTML can have these elements.
		* Use the token [[text]] to get a long lorem epsom string.
		* use the token [[smalltext]] to get a short lorem epson string.
		*/
		GetTagPreview(attributes: StringDictionary<any>): string;

		/**
		Returns a representation of all attributes on the element.
		The 'styles' attribute is included.
		*/
		GetAttributeValues(element: CKEDITOR.dom.element, editor: CKEDITOR.editor): StringDictionary<any>;

		/**
		Creates an instance of this tag with the supplied attributes.
		@attributeValues - The name/value pairs of attributes that have values.
		*/
		CreateElement(attributeValues: StringDictionary<any>, editor: CKEDITOR.editor): CKEDITOR.dom.element;

		/**
		Creates a formatted representation of the tag for display.
		It returns HTML with attribute names and values color coded.
		The attributes will always be in an order of class first, styles second,
		and all other attributes after.
		@attributeValues - The name/value pairs of attributes that have values.
		@truncate - When true, limit the number of styles and attributes to 4. If
		  there are more of each, draw the first 3 and add "[# more]", like "[5 more]"
		*/
		GetFormattedElement(attributeValues: StringDictionary<any>, truncate?: boolean): string;

		/**
		Returns a list of all tag names that this tagName can be changed to.
		It should not include this instance's tag name.
		This list allows changing the tag in the UI.
		If no changes are permitted, return [].
		*/
		AlternativeTagsList(parentTagName: string): Array<string>;

		/**
		Replaces the ckeditor element with a new instance based on the attributeValues.
		It preserves all child elements, and cke- attributes.
		If the tagName changes, call this on the original tag name so it can strip its structure out
		and then uses another htmltag class to 
		*/
		ReplaceElement(attributeValues: StringDictionary<any>, 
			originalElement: CKEDITOR.dom.element, editor: CKEDITOR.editor): CKEDITOR.dom.element;

		/**
		Removes the tag enclosure around current node, leaving only its inner content.
		Does nothing if the parent is body.
		@returns true when the data was changed.
		*/
		ElevateNode(currentElement: CKEDITOR.dom.element, editor: CKEDITOR.editor): boolean;

		/**
		Determines if this tag allows the supplied tag to be inserted.
		*/
		CanInsertTag(tagNameToInsert: string, containingBlockTagName: string): boolean;

		/**
		Determines if this tag permits the supplied tag to appear in its content area,
		wrapping the selected content.
		*/
		CanWrapContent(tagNameToWrap: string, containingBlockTagName: string): boolean;
	}

	abstract class BaseHtmlTag implements IHtmlTag
	{
		constructor(tagName: string, tagType: HtmlTagType, tagChildContent: HtmlTagChildContent)
		{
			this._tagName = tagName;
			this._tagType = tagType;
			this._tagChildContent = tagChildContent;
		}

		public get TagName(): string { return this._tagName; }

		private _tagName: string;

		public get TagType(): HtmlTagType { return this._tagType; }
		private _tagType: HtmlTagType;

		public get TagChildContent(): HtmlTagChildContent { return this._tagChildContent; }
		private _tagChildContent: HtmlTagChildContent;

		/**
		A list of specific child tag names supported by this tag. No others are permitted.
		Not used when null.
		*/
		public get PermittedChildTagNames(): Array<string> { return this._permittedChildTagNames; }
		protected _permittedChildTagNames: Array<string> = null;

		/**
		A list of specific parent tag names supported by this tag. No others are permitted.
		Not used when null.
		*/
		public get PermittedParentTagNames(): Array<string> { return this._permittedParentTagNames; }
		protected _permittedParentTagNames: Array<string> = null;

		/**
		Determines if this tag is shown in a list of recommendations, such as in a menu.
		Examples: <em> is true while <b> is false.
		*/
		public get Recommended(): boolean { return this._recommended; }
		protected _recommended: boolean = true;

		/**
		Gets a list of configuration item objects for the Properties Editor.
		@mode - Allows passing in a string to customize the request.
		*/
		public GetItemConfigs(mode: string) : Array<Widget.PropertiesEditor.IPropertyItemConfig>
		{
			let configs: Array<Widget.PropertiesEditor.IPropertyItemConfig> = [];
			let attrs: Array<Widget.PropertiesEditor.IPropertyItemConfig> = [];
			this.AddAttributeItemConfigs(attrs, mode);
			configs.push(new Widget.PropertiesEditor.PropertyGroupConfig('Attributes', attrs));
			configs.push(new Widget.TagEditor.Attributes.AttributesCustomPropertyGroupConfig());
			configs.push(this.CreateStyleItemConfig());
			return configs;
		}
		protected AddAttributeItemConfigs(items: Array<Widget.PropertiesEditor.IPropertyItemConfig>, mode: string)
		{
			items.push(this.CreateClassItemConfig());
		}

		protected CreateClassItemConfig(): Widget.PropertiesEditor.IPropertyItemConfig
		{
			return new Widget.TagEditor.Attributes.CssClassNamePropertyItemConfig();
		}

		/**
		 * Creates the default EmailStyleConfiguration for StylesPropertyItemConfig.
		 */
		protected CreateStyleItemConfig(): Widget.PropertiesEditor.IPropertyItemConfig
		{
			return new Widget.StylesEditor.StylesPropertyItemConfig(
				Widget.StylesEditor.CreateDefaultEmailStyleConfigurationGroups());
		}


		/**
		HTML that will be merged with attributes and drawn as a preview.
		The HTML can have these elements.
		* Use the token [[text]] to get a long lorem epsom string.
		* use the token [[smalltext]] to get a short lorem epson string.
		*/
		public GetTagPreview(attributes: StringDictionary<any>): string
		{
			let preview = '<' + this.TagName + ' ' + this.GetUnformattedAttributes(attributes);
			switch (this.TagChildContent)
			{
				case HtmlTagChildContent.any:
				case HtmlTagChildContent.unknown:
					preview += '>[[text]]</' + this.TagName + '>';
					break;
				case HtmlTagChildContent.inline:
					preview += '>[[smalltext]]</' + this.TagName + '>';
					break;
				case HtmlTagChildContent.none:
					preview += '/>';
					break;
				case HtmlTagChildContent.special:
					preview += '>';	// subclass will append inner content and end tag.
					break;

			}
			return preview;
		}

		/**
		 * Creates the attributes part of the tag.
			The attributes will always be in an order of class first, styles second,
			and all other attributes after.
			@attributeValues - The name/value pairs of attributes that have values.
		 */
		protected GetUnformattedAttributes(attributeValues: StringDictionary<any>): string
		{
			function BuildStyle(styleData: any): string
			{
				if (typeof styleData === 'string')
					return styleData;
				if (typeof styleData !== 'object')
					throw new Error('not supported');
				let s = '';
				let styles = <StringDictionary<string>>styleData;
				for (let styleName in styles)
				{
					if (styles[styleName])
						s += `${styleName}:${styles[styleName]};`;
				}
				return s;
			}
			let text = '';
			if (attributeValues)
			{
				if (attributeValues['class'])
					text += this.GetUnformattedAttribute('class', attributeValues['class']);
				if (attributeValues['style'])
					text += this.GetUnformattedAttribute('style', BuildStyle(attributeValues['style']));
				for (let attrName in attributeValues)
				{
					switch (attrName)
					{
						case 'class':
						case 'style':
						case 'error':
							continue;
						default:
							if (attrName.startsWith('data-') || attrName.startsWith('cke-'))
								continue;
							text += this.GetUnformattedAttribute(attrName, attributeValues[attrName]);
							break;
					}
				}
			}
			return text;
		}

		/**
		 * Creates a single attribute
			Always ends in a space character to act as a separator for the next item.
		 * @param attrName
		 * @param attrValue
		 */
		protected GetUnformattedAttribute(attrName: string, attrValue: any): string
		{
			if (_.isNil(attrValue))
				return String.empty;

			switch (typeof attrValue)
			{
				case 'boolean':
					attrValue = attrValue ? 'true' : 'false';
					break;
				case 'string':
					attrValue = HTMLEditor.HTMLEncode(attrValue);
					break;
				default:
					attrValue = attrValue.toString();
					break;
			}
			return `${attrName}="${attrValue}" `;
		}

		/**
		Returns a representation of all attributes on the element.
		The 'styles' attribute is included.
		*/
		public GetAttributeValues(element: CKEDITOR.dom.element, editor: CKEDITOR.editor): StringDictionary<any>
		{
			let attrs = <StringDictionary<any>>{};
			for (let attrName in element.$.attributes)
			{
				if (attrName === 'style')
				{
					attrs['style'] = StyleUtilities.ExtractStyles($(element.$));
				}
				else if (element.hasAttribute(attrName))	 // confirms it has a value
				{
					attrs[attrName] = element.getAttribute(attrName);
				}
			}

			return attrs;
		}

		/**
		Creates an instance of this tag with the supplied attributes.
		@attributeValues - The name/value pairs of attributes that have values.
		*/
		public CreateElement(attributeValues: StringDictionary<any>, editor: CKEDITOR.editor): CKEDITOR.dom.element
		{
			let newElement = new CKEDITOR.dom.element( this.TagName, editor.document);
			if (attributeValues)
				for (let attrName in attributeValues)
					newElement.setAttribute(attrName, attributeValues[attrName]);
			return newElement;
		}

		/**
		Creates a formatted representation of the tag for display.
		It returns HTML with attribute names and values color coded.
		The attributes will always be in an order of class first, styles second,
		and all other attributes after.
		@attributeValues - The name/value pairs of attributes that have values.
		@truncate - When true, limit the number of styles and attributes to 4. If
		  there are more of each, draw the first 3 and add "[# more]", like "[5 more]"
		*/
		public GetFormattedElement(attributeValues: StringDictionary<any>, truncate: boolean = false): string
		{
			let result = `&lt;${this.TagName}`;
			let attrs = this.GetFormattedAttributes(attributeValues, truncate).trim();
			if (attrs)
				result += ' ' + attrs;
			result += '&gt;';
			return result;
		}

		/**
		 * Creates the attributes part of the tag, applying color formatting to values and attributes.
			The attributes will always be in an order of class first, styles second,
			and all other attributes after.
			@attributeValues - The name/value pairs of attributes that have values.
			@truncate - When true, limit the number of styles and attributes to 4. If
			there are more of each, draw the first 3 and add "[# more]", like "[5 more]"
		 */
		protected GetFormattedAttributes(attributeValues: StringDictionary<any>, truncate: boolean = false): string
		{
			function BuildStyle(styleData: any): string
			{
				if (typeof styleData === 'string')
					return styleData;
				if (typeof styleData !== 'object')
					throw new Error('not supported');
				let s = '';
				let c = 0;
				let styles = <StringDictionary<string>>styleData;
				for (let styleName in styles)
				{
					if (styles[styleName])
					{
						if (truncate && c > 4)
						{
							s += '...';
							break;
						}
						s += `<span style="white-space:nowrap;"><span class="html-style-name">${styleName}</span>:<span class="html-style-value">${styles[styleName]}</span></span>;<wbr />`;
						c++;
					}
				}
				return s;
			}
			let text = '';
			if (attributeValues)
			{
				if (attributeValues['class'])
					text += this.GetFormattedAttribute('class', attributeValues['class']);
				if (attributeValues['style'])
				{
					for (let name in attributeValues['style'])	// ensures there is at least one style
					{
						text += this.GetFormattedAttribute('style', BuildStyle(attributeValues['style']), false);
						break;
					}
				}
				let count = 0;
				for (let attrName in attributeValues)
				{
					if (truncate && count > 3)
					{
						text += '...';
						break;
					}
					switch (attrName)
					{
						case 'class':
						case 'style':
						case 'error':
							continue;
						default:
							if (attrName.startsWith('data-') || attrName.startsWith('cke-'))
								continue;
							text += this.GetFormattedAttribute(attrName, attributeValues[attrName]);
							break;
					}
					count++;
				}
			}
			return text;
		}

		/**
		 * Creates a single attribute, where these style sheet classes are used:
			html-attribute-name - attribute name
			html-attribute-value - attribute value
			Always ends in a space character to act as a separator for the next item.
		 * @param attrName
		 * @param attrValue
		 */
		protected GetFormattedAttribute(attrName: string, attrValue: any, encode: boolean = true): string
		{
			if (_.isNil(attrValue))
				return String.empty;

			switch (typeof attrValue)
			{
				case 'boolean':
					attrValue = attrValue ? 'true' : 'false';
					break;
				case 'string':
					if (encode)
						attrValue = HTMLEditor.HTMLEncode(attrValue);
					break;
				default:
					attrValue = attrValue.toString();
					break;
			}
			let result = `<span class="html-attribute-name">${attrName}</span>=<wbr /><span class="html-attribute-value">"${attrValue}"<wbr /></span>`;
			//if (encode)
			//	result = '<span style="white-space:nowrap;">' + result + '</span>';
			result += ' ';
			return result;
		}

		/**
		Returns a list of all tag names that this tagName can be changed to.
		It should not include this instance's tag name.
		This list allows changing the tag in the UI.
		If no changes are permitted, return [].
		* @returns This class returns [].
		*/
		public AlternativeTagsList(parentTagName: string): Array<string>
		{
			return [];
		}

		/**
		Replaces the ckeditor element with a new instance based on the attributeValues.
		It preserves all child elements, and cke- attributes.
		If the tagName changes, call this on the original tag name so it can strip its structure out
		and then uses another htmltag class to 
		*/
		public ReplaceElement(attributeValues: StringDictionary<any>, 
			originalElement: CKEDITOR.dom.element, editor: CKEDITOR.editor): CKEDITOR.dom.element
		{
			let newElement = this.CreateElement(attributeValues, editor);
			for (let attrName in originalElement.$.attributes)
			{
				let attrValue = originalElement.$.attributes[attrName];
				if (attrName.startsWith('cke'))
					newElement.setAttribute(attrName, attrValue.value);
			}
			originalElement.moveChildren( newElement );
			newElement.replace(originalElement);
			return newElement;
		}

		/**
		Removes the tag enclosure around current node, leaving only its inner content.
		Does nothing if the parent is body.
		@returns true when the data was changed.
		*/
		public ElevateNode(currentElement: CKEDITOR.dom.element, editor: CKEDITOR.editor): boolean
		{
			if (this.CanElevateNode(currentElement, editor))
			{
				let content = currentElement.getHtml();
				//!!!PENDING: need to insert the content after the current node in the parent, and then remove the current node.
			}
			return false;
		}

		/**
		 * Determines if ElevateNode will do anything based on its tag type and potentionally the containing 
			and even children tags.
		 * @param currentElement
		 * @param editor
		 * @returns This class returns true when TagChildContent is 'any' or 'inline'.
		 */
		protected CanElevateNode(currentElement: CKEDITOR.dom.element, editor: CKEDITOR.editor): boolean
		{
			switch (this.TagChildContent)
			{
				case HtmlTagChildContent.any:
				case HtmlTagChildContent.inline:
					return true;
				default:
					return false;
			}
		}
		/**
		Determines if this tag allows the supplied tag to be inserted.
		*@returns This class returns false.
		*/
		public CanInsertTag(tagNameToInsert: string, containingBlockTagName: string): boolean
		{
			if (!this.IsPermittedParentTagName(tagNameToInsert))
				return false;
			let otherHtmlTag = GetHtmlTag(tagNameToInsert);
			if (otherHtmlTag.TagChildContent === HtmlTagChildContent.special)
				return this.CanInsertTagForSpecial(tagNameToInsert);

			switch (this.TagChildContent)
			{
				case HtmlTagChildContent.any:
					return true;
				case HtmlTagChildContent.inline:
					if (otherHtmlTag.TagType === HtmlTagType.inline)
						return true;
					if (tagNameToInsert !== containingBlockTagName)
						return GetHtmlTag(containingBlockTagName).CanInsertTag(containingBlockTagName, containingBlockTagName);
					return false;
				case HtmlTagChildContent.none:
				case HtmlTagChildContent.unknown:
					return false;
				case HtmlTagChildContent.special:
					return this.CanInsertTagForSpecial(tagNameToInsert);
			}
			return false;
		}


		/**
		 * Used by CanInsertTag when TagChildContent = special to determine if the tag is insertable.
		 * @param tagNameToInsert
		 */
		protected CanInsertTagForSpecial(tagNameToInsert: string): boolean
		{
			if (this._permittedChildTagNames && this._permittedChildTagNames.indexOf(tagNameToInsert) > -1)
				return true;
			return false;
		}
		/**
		Determines if this tag permits the supplied tag to appear in its content area,
		wrapping the selected content.
		*/
		public CanWrapContent(tagNameToWrap: string, containingBlockTagName: string): boolean
		{
			if (!this.IsPermittedParentTagName(tagNameToWrap))
				return false;
			let otherHtmlTag = GetHtmlTag(tagNameToWrap);
			switch (otherHtmlTag.TagChildContent)
			{
				case HtmlTagChildContent.none:
				case HtmlTagChildContent.unknown:
					return false;
				case HtmlTagChildContent.special:
					return this.CanInsertTagForSpecial(tagNameToWrap);
			}

			switch (this.TagChildContent)
			{
				case HtmlTagChildContent.any:
					return true;
				case HtmlTagChildContent.inline:
					if (otherHtmlTag.TagType === HtmlTagType.inline)
						return true;
					if (tagNameToWrap !== containingBlockTagName)
						return GetHtmlTag(containingBlockTagName).CanWrapContent(containingBlockTagName, containingBlockTagName);
					return false;
				case HtmlTagChildContent.none:
				case HtmlTagChildContent.unknown:
					return false;
				case HtmlTagChildContent.special:
				//!!!PENDING: Table, tr, ul, and ol all can support the child content
				// within their inner td, th or li tag. Support them
				// when we built out those features with this capability.
					return false;
			}
			return false;

		}

		/**
		 * Determines if the tagName is not invalid as a parent name due to PermittedParentTagNames rule.
		 * @param tagName
		 */
		protected IsPermittedParentTagName(tagName: string): boolean
		{
			let otherHtmlTag = GetHtmlTag(tagName);
			let rptn = otherHtmlTag.PermittedParentTagNames;
			if (rptn && rptn.length)
				return rptn.indexOf(this.TagName) > -1;
			return true;
		}
	}

	export const AlternativeTextContentBlockTags = ['p', 'div', 'center', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

	export class ParagraphHtmlTag extends BaseHtmlTag
	{
		constructor()
		{
			super('p', HtmlTagType.block, HtmlTagChildContent.inline);
		}

		public AlternativeTagsList(parentTagName: string): Array<string>
		{
			let x = [].concat(AlternativeTextContentBlockTags);
			x.removeValue(this.TagName);
			return x;
		}
		/**
		HTML that will be merged with attributes and drawn as a preview.
		The HTML can have these elements.
		* Use the token [[text]] to get a long lorem epsom string.
		* use the token [[smalltext]] to get a short lorem epson string.
		*/
		public GetTagPreview(attributes: StringDictionary<any>): string
		{
			let preview = super.GetTagPreview(attributes);
			return preview.replace('[[smalltext]]', '[[text]]');
		}
	}

	/**
	 * Any Html block tag that supports both inline text and block children.
	 */
	export class BlockContainerHtmlTag extends BaseHtmlTag
	{
		constructor(tagName: string, recommended: boolean = true)
		{
			super(tagName, HtmlTagType.block, HtmlTagChildContent.any);
			this._recommended = recommended;
		}

		/**
		Returns a list of all tag names that can be used here, including the actual tag name.
		This list allows changing the tag in the UI.
		If no changes are permitted, still return the actual tag name.
		*/
		public AlternativeTagsList(parentTagName: string): Array<string>
		{
			let x = [].concat(AlternativeTextContentBlockTags);
			x.removeValue(this.TagName);
			return x;
		}

	}


	export class TableHtmlTag extends BaseHtmlTag
	{
		constructor()
		{
			super('table', HtmlTagType.block, HtmlTagChildContent.special);
			this._permittedChildTagNames = ['tr'];
			this._recommended = false;	//!!! If we want, this can be true. Just leaving it off while we have another way to insert a table
		}
		/**
		Gets a list of configuration item objects for the Properties Editor.
		@mode - Allows passing in a string to customize the request.
		*/
		public GetItemConfigs(mode: string) : Array<Widget.PropertiesEditor.IPropertyItemConfig>
		{
			let items = super.GetItemConfigs(mode);
			let styleGroup = Widget.StylesEditor.StyleGroupInHtmlAttributes(Widget.StylesEditor.EmailStyleBordersConfigurationName, items);
			styleGroup.Items.push(Widget.StylesEditor.CreateEmailStyleItemConfig('border-collapse'));
			styleGroup.Items.push(Widget.StylesEditor.CreateEmailStyleItemConfig('border-spacing'));

			return items;
		}

		protected AddAttributeItemConfigs(items: Array<Widget.PropertiesEditor.IPropertyItemConfig>, mode: string)
		{
			super.AddAttributeItemConfigs(items, mode);
			items.push(new Widget.PropertiesEditor.TextPropertyItemConfig('cellpadding', 'Number',
				'Specifies the space, in pixels, between the cell wall and the cell content.',
				'https://www.w3schools.com/tags/att_table_cellpadding.asp',
				'\\d*'));
			items.push(new Widget.PropertiesEditor.TextPropertyItemConfig('cellspacing', 'Number',
				'Specifies the space, in pixels, between cells.',
				'https://www.w3schools.com/tags/att_table_cellspacing.asp',
				'\\d*'));
		}
		public GetTagPreview(attributes: StringDictionary<any>): string
		{
			let preview = super.GetTagPreview(attributes);
			preview += '<tr><td>[[text]]</td></tr></table>';
			return preview;
		}
	}

	export class TableRowHtmlTag extends BaseHtmlTag
	{
		constructor()
		{
			super('tr', HtmlTagType.block, HtmlTagChildContent.special);
			this._permittedParentTagNames = ['table', 'tbody', 'thead', 'tfoot'];
			this._permittedChildTagNames = ['td', 'th'];
			this._recommended = false;
		}
		public GetTagPreview(attributes: StringDictionary<any>): string
		{
			let preview = '<table>' + super.GetTagPreview(attributes);
			preview += '<td>[[text]]</td></tr></table>';
			return preview;
		}

	}

	export class TableCellHtmlTag extends BaseHtmlTag
	{
		constructor(tagName: string, recommended: boolean = true)
		{
			super(tagName, HtmlTagType.block, HtmlTagChildContent.any);
			this._permittedParentTagNames = ['tr'];
			this._recommended = recommended;
		}
		/**
		Gets a list of configuration item objects for the Properties Editor.
		@mode - Allows passing in a string to customize the request.
		*/
		public GetItemConfigs(mode: string) : Array<Widget.PropertiesEditor.IPropertyItemConfig>
		{
			let items = super.GetItemConfigs(mode);
			let styleGroup = Widget.StylesEditor.StyleGroupInHtmlAttributes(Widget.StylesEditor.EmailStyleMarginsPaddingConfigurationName, items);
			let item = Widget.StylesEditor.CreateEmailStyleItemConfig('white-space');
			item.Advanced = true;
			styleGroup.Items.push(item);

			return items;
		}
		protected AddAttributeItemConfigs(items: Array<Widget.PropertiesEditor.IPropertyItemConfig>, mode: string)
		{
			super.AddAttributeItemConfigs(items, mode);
			items.push(new Widget.PropertiesEditor.TextPropertyItemConfig('colspan', 'Number',
				'The number of columns a cell should span.',
				'https://www.w3schools.com/tags/att_td_colspan.asp',
				'\\d*'));
			let item = new Widget.PropertiesEditor.TextPropertyItemConfig('rowspan', 'Number',
				'The number of rows a cell should span.',
				'https://www.w3schools.com/tags/att_td_rowspan.asp',
				'\\d*');
			item.Advanced = true;
			items.push(item);
		}
		protected CreateStyleItemConfig(): Widget.PropertiesEditor.IPropertyItemConfig
		{
		// The order is very different because td/th emphasize alignment and fonts are less likely set per individual td/th.
			return new Widget.StylesEditor.StylesPropertyItemConfig(
				[
					Widget.StylesEditor.CreateEmailStyleGroupConfig(Widget.StylesEditor.EmailStylePositionConfigurationName,
						['text-align', 'vertical-align']),
					Widget.StylesEditor.CreateDefaultEmailStyleGroupConfig(Widget.StylesEditor.EmailStyleBackgroundConfigurationName),
					Widget.StylesEditor.CreateDefaultEmailStyleGroupConfig(Widget.StylesEditor.EmailStyleBordersConfigurationName),
					Widget.StylesEditor.CreateDefaultEmailStyleGroupConfig(Widget.StylesEditor.EmailStyleDimensionsConfigurationName),
					Widget.StylesEditor.CreateDefaultEmailStyleGroupConfig(Widget.StylesEditor.EmailStyleMarginsPaddingConfigurationName),		
					Widget.StylesEditor.CreateDefaultEmailStyleGroupConfig(Widget.StylesEditor.EmailStyleFontConfigurationName),
					Widget.StylesEditor.CreateDefaultEmailStyleGroupConfig(Widget.StylesEditor.EmailStyleCustomConfigurationName),
				]);
		}

		/**
		Returns a list of all tag names that can be used here, including the actual tag name.
		This list allows changing the tag in the UI.
		If no changes are permitted, still return the actual tag name.
		*/
		public AlternativeTagsList(parentTagName: string): Array<string>
		{
			return [this.TagName === 'td' ? 'th': 'td'];
		}
		public GetTagPreview(attributes: StringDictionary<any>): string
		{
			let preview = '<table><tr>' + super.GetTagPreview(attributes);
			preview += '</tr></table>';
			return preview;
		}

	}

	export class AnyListHtmlTag extends BaseHtmlTag
	{
		constructor(tagName: string)
		{
			super(tagName, HtmlTagType.block, HtmlTagChildContent.special);
			this._permittedChildTagNames = ['li'];
		}

		/**
		Returns a list of all tag names that can be used here, including the actual tag name.
		This list allows changing the tag in the UI.
		If no changes are permitted, still return the actual tag name.
		*/
		public AlternativeTagsList(parentTagName: string): Array<string>
		{
			return [this.TagName === 'ul' ? 'ol': 'ul'];
		}

		public GetTagPreview(attributes: StringDictionary<any>): string
		{
			let preview = super.GetTagPreview(attributes);
			preview += '<li>[[smalltext]]</li></' + this.TagName +'>';
			return preview;
		}

	}

	export class ListItemHtmlTag extends BaseHtmlTag
	{
		constructor()
		{
			super('li', HtmlTagType.block, HtmlTagChildContent.any);
			this._permittedParentTagNames = ['ul', 'ol'];
			this._recommended = false;
		}
		public GetTagPreview(attributes: StringDictionary<any>): string
		{
			let preview = '<ul>' + super.GetTagPreview(attributes) + '</ul>';
			return preview;
		}

	}

	export class AnyInlineTextHtmlTag extends BaseHtmlTag
	{
		constructor(tagName: string, recommended: boolean = true)
		{
			super(tagName, HtmlTagType.inline, HtmlTagChildContent.inline);
			this._recommended = recommended;
		}

		/**
		Returns a list of all tag names that can be used here, including the actual tag name.
		This list allows changing the tag in the UI.
		If no changes are permitted, still return the actual tag name.
		*/
		public AlternativeTagsList(parentTagName: string): Array<string>
		{
			let x = [].concat(['span', 'strong', 'b', 'em', 'i', 'font']);
			x.removeValue(this.TagName);
			return x;
		}

	}

	export class ImageHtmlTag extends BaseHtmlTag
	{
		constructor()
		{
			super('img', HtmlTagType.inline, HtmlTagChildContent.none);
		}

		protected AddAttributeItemConfigs(items: Array<Widget.PropertiesEditor.IPropertyItemConfig>, mode: string)
		{
			super.AddAttributeItemConfigs(items, mode);
			//!!PENDING: Replace TextPropertyItemConfig with an editor for the image library
			items.push(new Widget.TagEditor.Attributes.SrcFromImageLibraryPropertyItemConfig());
			let y = new Widget.PropertiesEditor.TextPropertyItemConfig('alt', 'Alternative text', 
				'Specifies an alternate text for an image, if the image cannot be displayed.',
				'https://www.w3schools.com/tags/att_img_alt.asp',
				'');
			y.Required = true;
			items.push(y);
		}

		protected CreateStyleItemConfig(): Widget.PropertiesEditor.IPropertyItemConfig
		{
		// The order is very different because images emphasize dimensions and borders, any rarely use fonts and backgrounds
			return new Widget.StylesEditor.StylesPropertyItemConfig(
				Widget.StylesEditor.CreateEmailStyleConfigurationGroups(
				[
				Widget.StylesEditor.EmailStyleDimensionsConfigurationName,
				Widget.StylesEditor.EmailStyleBordersConfigurationName,
				Widget.StylesEditor.EmailStyleMarginsPaddingConfigurationName,		
				Widget.StylesEditor.EmailStyleBackgroundConfigurationName,
//				Widget.StylesEditor.EmailStylePositionConfigurationName,	// never applies. To center, use display:block; margin: 0 auto;
//				Widget.StylesEditor.EmailStyleFontConfigurationName,	// only applies when alt text is shown. Leave it to custom style fields.
				Widget.StylesEditor.EmailStyleCustomConfigurationName
			]));
		}

	}

	export class AnchorHtmlTag extends BaseHtmlTag
	{
		constructor()
		{
			super('a', HtmlTagType.inline, HtmlTagChildContent.any);
		}

		protected AddAttributeItemConfigs(items: Array<Widget.PropertiesEditor.IPropertyItemConfig>, mode: string)
		{
			super.AddAttributeItemConfigs(items, mode);
			items.push(new Widget.TagEditor.Attributes.HrefFromLinkLibraryPropertyItemConfig());
			items.push(new Widget.PropertiesEditor.ComboboxPropertyItemConfig('target', 'target', 
				'Leave it empty or use "_blank". Other choices don\'t make sense in emails.',
				'https://www.w3schools.com/tags/att_a_target.asp',
				['_blank']));
		}

		protected CanElevateNode(currentElement: CKEDITOR.dom.element, editor: CKEDITOR.editor): boolean
		{
			return true;
		}
	}

	/**
	 * This is not registered in the HtmlTags factory unless the factory cannot resolve the requested tag. 
	   It is created when a tag is not found in the factory.
	 */
	export class UnknownHtmlTag extends BaseHtmlTag
	{
		constructor(tagName: string)
		{
			super(tagName, HtmlTagType.unknown, HtmlTagChildContent.unknown);
		}
	}

// The registration order impacts lists shown to the user. This has been carefully ordered as a result.
	RegisterHtmlTag(new ParagraphHtmlTag());
	RegisterHtmlTag(new AnyListHtmlTag('ul'));
	RegisterHtmlTag(new AnyListHtmlTag('ol'));
	RegisterHtmlTag(new ImageHtmlTag());
	RegisterHtmlTag(new AnchorHtmlTag());
	RegisterHtmlTag(new BlockContainerHtmlTag('div'));
	RegisterHtmlTag(new BlockContainerHtmlTag('center'));
	RegisterHtmlTag(new BlockContainerHtmlTag('h1'));
	RegisterHtmlTag(new BlockContainerHtmlTag('h2'));
	RegisterHtmlTag(new BlockContainerHtmlTag('h3'));
	RegisterHtmlTag(new BlockContainerHtmlTag('h4', false));
	RegisterHtmlTag(new BlockContainerHtmlTag('h5', false));
	RegisterHtmlTag(new BlockContainerHtmlTag('h6', false));
	RegisterHtmlTag(new TableHtmlTag());
	RegisterHtmlTag(new TableRowHtmlTag());
	RegisterHtmlTag(new TableCellHtmlTag('td', false));
	RegisterHtmlTag(new TableCellHtmlTag('th', false));
	RegisterHtmlTag(new ListItemHtmlTag());
	RegisterHtmlTag(new AnyInlineTextHtmlTag('span', false));
	RegisterHtmlTag(new AnyInlineTextHtmlTag('strong'));
	RegisterHtmlTag(new AnyInlineTextHtmlTag('b', false));
	RegisterHtmlTag(new AnyInlineTextHtmlTag('em'));
	RegisterHtmlTag(new AnyInlineTextHtmlTag('i', false));
	RegisterHtmlTag(new AnyInlineTextHtmlTag('font', false));

}