namespace CKEditorUtilities
{
	/**
	Works within the CKEDITOR API to interact with the content in a CKEditor.
	*/

	/**
		* Variation of the same named function style.js.
		* The original could not be guaranteed to replace the tagName of the actual tag.
		* For certain tags, like 'section', it would insert a new child tag with the requested tag.
		* Our goal is to create a new element with the new tag, but all of the same attributes
		* and inner content.
		* @param {} newStyle 
		* @param {} elementPath 
		* @returns {} 
		*/
	export function ApplyStyle( newStyle: CKEDITOR.style, elementPath: CKEDITOR.dom.elementPath, editor: CKEDITOR.editor )
	{
		let block = elementPath.block || elementPath.blockLimit;
		if (block && !block.isReadOnly())
		{
			let sel = editor.getSelection();
			let ranges = sel.getRanges();

			let iterator = ranges['createIterator']();
			if (newStyle['_'].enterMode)
				iterator.enlargeBr = (newStyle['_'].enterMode !== CKEDITOR.ENTER_BR);
			let range;
			if ((range = iterator.getNextRange())) // only the first
			{
				let bookmark = range.createBookmark(true);

				// create a new element based on the current. This is how to switch tags
				let newBlock = GetElement(newStyle, range.document, block);
				// replace one element for another
				ReplaceBlock(block, newBlock);

				range.moveToBookmark(bookmark);
				sel.selectRanges([range]);
			}
		}
	}

	// removeNoAttribsElement lifted from the style.js file. They are hidden within the style class.
	// If the element has no more attributes, remove it.
	function removeNoAttribsElement( element: CKEDITOR.dom.element, forceRemove: boolean ) {
		let nonWhitespaces = CKEDITOR.dom.walker['whitespaces'](true);
		// If no more attributes remained in the element, remove it,
		// leaving its children.
		if ( !element.hasAttributes() || forceRemove ) {
			if ( CKEDITOR.dtd['$block'][ element.getName() ] ) {
				let previous = <CKEDITOR.dom.element>element.getPrevious( nonWhitespaces ),
					next = <CKEDITOR.dom.element>element.getNext( nonWhitespaces );

				if ( previous && ( previous.type === CKEDITOR.NODE_TEXT || !previous.isBlockBoundary( { br: 1 } ) ) )
					element.append( 'br', true );
				if ( next && ( next.type === CKEDITOR.NODE_TEXT || !next.isBlockBoundary( { br: 1 } ) ) )
					element.append( 'br' );

				element.remove( true );
			} else {
				// Removing elements may open points where merging is possible,
				// so let's cache the first and last nodes for later checking.
				let firstChild = <CKEDITOR.dom.element>element.getFirst();
				let lastChild = <CKEDITOR.dom.element>element.getLast();

				element.remove( true );

				if ( firstChild ) {
					// Check the cached nodes for merging.
					firstChild.type === CKEDITOR.NODE_ELEMENT && firstChild.mergeSiblings();

					if ( lastChild && !firstChild.equals( lastChild ) && lastChild.type === CKEDITOR.NODE_ELEMENT )
						lastChild.mergeSiblings();
				}

			}
		}
	}
	// getElement lifted from the style.js file. They are hidden within the style class.
	export function GetElement( newStyle: CKEDITOR.style,  targetDocument :CKEDITOR.dom.document, element : CKEDITOR.dom.element): CKEDITOR.dom.element {
		let el,
			elementName = newStyle['element'];

		// The "*" element name will always be a span for this function.
		if ( elementName === '*' )
			elementName = 'span';

		// Create the element.
		el = new CKEDITOR.dom.element( elementName, targetDocument );

		// #6226: attributes should be copied before the new ones are applied
		if ( element )
			element.copyAttributes( el, null );

		el = setupElement( el, newStyle );

		// Avoid ID duplication.
		if ( targetDocument.getCustomData( 'doc_processing_style' ) && el.hasAttribute( 'id' ) )
			el.removeAttribute( 'id' );
		else
			targetDocument.setCustomData( 'doc_processing_style', 1 );

		return el;
	}

	// setupElement lifted from the style.js file. They are hidden within the style class.
	function setupElement( el, newStyle ): CKEDITOR.dom.element {
		let def = newStyle._.definition,
			attributes = def.attributes,
			styles = CKEDITOR['style'].getStyleText( def );

		// Assign all defined attributes.
		if ( attributes ) {
			for ( let att in attributes )
				el.setAttribute( att, attributes[ att ] );
		}

		// Assign all defined styles.
		if ( styles )
			el.setAttribute( 'style', styles );

		return el;
	}

	// replaceBlock is lifted from the style.js file. They are hidden within the style class.
	// Replace the original block with new one, with special treatment
	// for <pre> blocks to make sure content format is well preserved, and merging/splitting adjacent
	// when necessary. (#3188)
	export function ReplaceBlock( block: CKEDITOR.dom.element, newBlock: CKEDITOR.dom.element ) {
		// Block is to be removed, create a temp element to
		// save contents.
		let removeBlock = !newBlock;
		if ( removeBlock ) {
			newBlock = block.getDocument().createElement( 'div' );
			block.copyAttributes( newBlock, null );
		}
/* OMITTED because we don't support pre and didn't want to carry over the additional functions it needs
		let newBlockIsPre = newBlock && newBlock.is( 'pre' ),
			blockIsPre = block.is( 'pre' ),
			isToPre = newBlockIsPre && !blockIsPre,
			isFromPre = !newBlockIsPre && blockIsPre;

		if ( isToPre )
			newBlock = toPre( block, newBlock );
		else if ( isFromPre )
		// Split big <pre> into pieces before start to convert.
			newBlock = fromPres( removeBlock ? [ block.getHtml() ] : splitIntoPres( block ), newBlock );
		else
*/
			block.moveChildren( newBlock );

		newBlock.replace( block );
/* OMITTED because we don't support pre and didn't want to carry over the additional functions it needs
		if ( newBlockIsPre ) {
			// Merge previous <pre> blocks.
			mergePre( newBlock );
		} else 
*/				
		if ( removeBlock ) {
			removeNoAttribsElement( newBlock, true );
		}
	}

	/**
	 * Extracts a StyleTagContents object from the <style> tags in the editor.
	 * @param element
	 */
	export function ExtractFromStyleTags(editor: CKEDITOR.editor): StyleUtilities.StyleTagContents
	{
		let styleTags = editor.document.find('style');
		let text = '';
		for (let i = 0; i < styleTags.count(); i++)
		{
			let item = <CKEDITOR.dom.element> styleTags.getItem(i);
			if (!item.hasAttribute('data-cke-temp'))
				text += item.getHtml();
		}
		if (text)
		{
			return StyleUtilities.ExtractFromStyleBlock(text);
		}
		else
			return new StyleUtilities.StyleTagContents();
	}


// --- CKEditorTag factory ---------------------------
	/**
	 * Holds singletons of each ICKEditorTag implementation.
	 */
	var CKEditorTags: StringDictionary<ICKEditorTag> = {};

	export function RegisterCKEditorTag(ckEditorTag: ICKEditorTag)
	{
		CKEditorTags[ckEditorTag.HtmlTag.TagName] = ckEditorTag;
	}
	/**
	 * Retrieve an item from the factory of CKEditorTags.
	 * @param tagName
	 */
	export function GetCKEditorTag(tagName: string): ICKEditorTag
	{
		let result = CKEditorTags[tagName];
		if (result === undefined)
		{
			result = new UnknownCKEditorTag(tagName);
			RegisterCKEditorTag(result);
		}
		return result;
	}

	/**
	 * Returns the element in the path. It knows to ignore specially marked elements
	   like widget (elizaDefinition) and fake objects, returning the parent to it.
	 * @param elementPath
	 * @return The element or null if no element could be resolved (including when the element is body).
	 */
	export function ResolveSelection(editor: CKEDITOR.editor): CKEDITOR.dom.element
	{
		let sel = editor.getSelection();
		if (sel)
		{
			let elementToEdit = sel.getStartElement();
			if (elementToEdit)
			{
				let elementPath = new CKEDITOR.dom.elementPath(elementToEdit, editor.document.getBody());
				return ResolveElement(elementPath);
			}
		}
		return null;
	}
	/**
	 * Returns the element in the path. It knows to ignore specially marked elements
	   like widget (elizaDefinition) and fake objects, returning the parent to it.
	 * @param elementPath
	 * @return The element or null if no element could be resolved (including when the element is body).
	 */
	export function ResolveElement(elementPath: CKEDITOR.dom.elementPath): CKEDITOR.dom.element
	{
		if (elementPath && elementPath.elements.length)
		{
			for (let i = 0; i < elementPath.elements.length - 1; i++)	// the last item is always the body. We never return the body
			{
				let elementToEdit = elementPath.elements[i]; //elementPath.block || elementPath.blockLimit;
				if (IsEditableElement(elementToEdit))
						return elementToEdit;
			}
		}
		return null;
	}
	/**
	 * Determines if the element passed in is editable. Some elements represent structures of ckeditor,
	   like fake objects and widgets. They are not editable. Body is also not editable.
	 * @param element
	 * @return True when element is editable.
	 */
	export function IsEditableElement(element: CKEDITOR.dom.element): boolean
	{
		if (element && !element.isReadOnly())
			if ((element.getAttribute('contenteditable') !== 'false') &&
				!element.hasAttribute('data-cke-widget-wrapper') &&
				!element.hasAttribute('data-cke-widget-data') &&
				!element.hasAttribute('data-cke-widget-upcasted') &&
				!element.hasAttribute('data-cke-widget-keep-attr') &&
				!element.hasAttribute('data-cke-widget-editable') &&
				!element.hasAttribute('data-cke-realelement') &&
				(element.getName() !== 'body'))
				return true;
		return false;
	}

	/**
	 * Creates HTML that represents the element's tag.
	 * @param element
	 * @truncate - When true, limit the number of styles and attributes to 4. If
		  there are more of each, draw the first 3 and add "[# more]", like "[5 more]"
	 */
	export function GetFormattedElement(context: CKEditorElementContext, truncate?: boolean): string
	{
		var cket = CKEditorUtilities.GetCKEditorTag(context.Element.getName());
		var attributes = cket.ToTagEditorAttributesData(context);
		return cket.HtmlTag.GetFormattedElement(attributes, truncate);
	}

	/**
	 * Carries data shared with CKEDITOR and its users.
	 */
	export class CKEditorElementContext
	{
	// REMINDER: This class was mostly created to bypass $.extend converting the Element from its native type to plain object.
		// Jquery's $.isPlainObject returns true for CKEDITOR.dom.element!
		constructor(element : CKEDITOR.dom.element, editor: CKEDITOR.editor, bookmark: Object = null)
		{
			this._element = element;
			this._editor = editor;
			this.PageState = this.Editor['pageState']();
			this.Bookmark = bookmark;
		}
		public get Element() : CKEDITOR.dom.element { return this._element; }
		public _element : CKEDITOR.dom.element;
		public get Editor() : CKEDITOR.editor { return this._editor; }
		public _editor : CKEDITOR.editor;

		public Bookmark : Object;
		public get PageState(): PageStateProxy { return this._pageState; }
		public set PageState(pageState: PageStateProxy) { this._pageState = pageState; }
		private _pageState: PageStateProxy = null;

		public get StyleTagContents(): StyleUtilities.StyleTagContents
		{
			if (!this._styleTagContents)
				this._styleTagContents = ExtractFromStyleTags(this.Editor);
			return this._styleTagContents;
		}
		public set StyleTagContents(styleTagContents: StyleUtilities.StyleTagContents)
		{
			this._styleTagContents = styleTagContents;
		}
		private _styleTagContents: StyleUtilities.StyleTagContents = null;
	}



// --- Interfaces and classes that support the factory ----------------------------

	/**
	  Describes and supports an HTML tag
	*/
	export interface ICKEditorTag
	{
		HtmlTag:  HTMLTags.IHtmlTag;

		/**
		Opens a suitable editor for this tag. 
		Since an editor is async, any changes need to come from the editor calling FinishEditor.
		*/
		DisplayEditor(context: CKEditorElementContext) : void;

		/**
		Opens a suitable editor to create a new element based on the newTagName. 
		The context's Element is expected to be the parent element and should already have
		the insertion point for inserting, or selection range for wrapping.
		Since an editor is async, any changes need to come from the editor calling FinishEditor.
		*/
		DisplayEditorForInsertOrWrap(newTagName: string, initialAttributes: StringDictionary<any>, context: CKEditorElementContext) : void;

		/**
		Begins the process of inserting, when there is an insertion point, or wrapping when there is a range.
		It may open the TagEditor based on what the subclass needs.
		*/
		StartInsertOrWrap(newTagName: string, context: CKEditorElementContext) : void;

		/**
		Creates a representation of element that works with TagEditor
		*/
		ToTagEditorData(context: CKEditorElementContext): StringDictionary<any>;

		/**
		Creates a representation of element that works with TagEditorAttributes
		*/
		ToTagEditorAttributesData(context: CKEditorElementContext): StringDictionary<any>;

		/**
		Creates an instance of this tag with the supplied attributes.
		@attributeValues - The name/value pairs of attributes that have values.
		*/
		CreateElement(attributeValues: StringDictionary<any>, editor: CKEDITOR.editor): CKEDITOR.dom.element;

		/**
		Replaces the ckeditor element with a new instance based on the attributeValues.
		It preserves all child elements, and cke- attributes.
		If the tagName changes, call this on the original tag name so it can strip its structure out
		and then uses another htmltag class to 
		*/
		ReplaceElement(attributeValues: StringDictionary<any>, 
			contextWithOriginalElement: CKEditorElementContext): CKEDITOR.dom.element;

		/**
		Inserts a new element at the insertion point where the parent element
		is context.Element. Does not work with a range.
		*/
		InsertElement(attributeValues: StringDictionary<any>, 
			contextWithParentElement: CKEditorElementContext): CKEDITOR.dom.element;

		/**
		Inserts a new element at the start of range where the parent element
		is context.Element. Does not work with an insertion point.
		*/
		WrapContentWithElement(attributeValues: StringDictionary<any>, 
			contextWithParentElement: CKEditorElementContext): CKEDITOR.dom.element;

		/**
		Removes the tag enclosure around current node, leaving only its inner content.
		Does nothing if the parent is body.
		@returns true when the data was changed.
		*/
		ElevateNode(contextWithElementToElevate: CKEditorElementContext): boolean;

	}

	abstract class BaseCKEditorTag implements ICKEditorTag
	{
		constructor(htmlTag: HTMLTags.IHtmlTag|string)
		{
			if (typeof htmlTag === 'string')
				this._htmlTag = HTMLTags.GetHtmlTag(htmlTag);
			else
				this._htmlTag = htmlTag;
		}

		public get HtmlTag(): HTMLTags.IHtmlTag { return this._htmlTag }
		private _htmlTag: HTMLTags.IHtmlTag;

		/**
		Opens a suitable editor for this tag. 
		Since an editor is async, any changes need to come from the editor calling FinishEditor.
		*/
		public DisplayEditor(context: CKEditorElementContext) : void
		{
			let editor = context.Editor;
			let element = context.Element;
			var sel = editor.getSelection();
			if (!sel) return;
			sel.selectElement(element);
			//var ranges = sel.getRanges();
			//if (!ranges || !ranges.length) return;
				
			//var bookmark = ranges[0].createBookmark(true);
			//sel.selectElement(element);

			var htmlTag = HTMLTags.GetHtmlTag(element.getName());
			var options: Widget.TagEditor.Options = 
					{
						configuration: null,
						pageState : ()=> {return context.PageState;},
						htmlTag: htmlTag,
						styleTagContents: context.StyleTagContents,
						originalTagName: htmlTag.TagName,
						parentTagName: 'body',
						focusOnSetValue: true,
						CKEditorElementContext: context 
					};

			Dialogs.pane({
				width: 1000,
				pane: $.eliza.tagEditorPane( 
					{ 
						pageState: ()=> context.PageState,
						onSave : this.FinishEditor,
						propertiesEditorOptions: options
					} ).element,
				value: this.ToTagEditorData(context)
			});
		}

		/**
		Called by the TagEditor with the results.
		* @param tagContent - The top level dictionary of two items: TagName and Attributes, which is the value from TagEditor.GetValue.
		*/
		public FinishEditor(tagContent: StringDictionary<any>, context: CKEditorElementContext) : void
		{
			// this is currently designed to handle changing tags, only if they have the same parent and child HTML.
			// If we want to convert <div> to <ul>, then we'll need to move the child content into a new child LI tag.
			// Same ideas for table, li, ul, ol.
			let newTagName = Widget.TagEditor.TagNameFromTagEditorData(tagContent);
			if (newTagName === this.HtmlTag.TagName)
			{
				let sel = context.Editor.getSelection();
				if (!sel) return;
				let ranges = sel.getRanges();
				if (!ranges || ranges.length !== 1) return;
				let range = ranges[0];

				context.Editor.fire( 'saveSnapshot' );

				this.ReplaceElement(Widget.TagEditor.AttributesFromTagEditorData(tagContent), context);
				if (context.Bookmark)
					range.moveToBookmark(context.Bookmark);
				sel.selectRanges([range]);
				// Save the undo snapshot after all changes are affected. (#4899)
				setTimeout( function() {
					context.Editor.fire( 'saveSnapshot' );
				}, 0 );


			}
			else
			{
				let altCKEdTag = GetCKEditorTag(newTagName);
				(<BaseCKEditorTag>altCKEdTag).FinishEditor(tagContent, context);
			}

		}

		/**
		Begins the process of inserting, when there is an insertion point, or wrapping when there is a range.
		It may open the TagEditor based on what the subclass needs.
		This action marks the editor as 'dirty'.
		*/
		public StartInsertOrWrap(newTagName: string, context: CKEditorElementContext) : void
		{
			let tagContent = Widget.TagEditor.ToTagEditorData(newTagName, {});
			this.FinishEditorForInsertOrWrap(tagContent, context);
		}

		/**
		Opens a suitable editor to create a new element based on the newTagName. 
		The context's Element is expected to be the parent element and should already have
		the insertion point for inserting, or selection range for wrapping.
		Since an editor is async, any changes need to come from the editor calling FinishEditor.
		*/
		public DisplayEditorForInsertOrWrap(newTagName: string, initialAttributes: StringDictionary<any>, context: CKEditorElementContext) : void
		{
			let editor = context.Editor;
			let element = context.Element;

			let htmlTag = HTMLTags.GetHtmlTag(newTagName);
			let options: Widget.TagEditor.Options = 
					{
						configuration: null,
						pageState : ()=> {return context.PageState;},
						htmlTag: htmlTag,
						styleTagContents: context.StyleTagContents,
						originalTagName: newTagName,
						parentTagName: 'body',
						CKEditorElementContext: context 
					};

			if (!initialAttributes)
				initialAttributes = {};
			Dialogs.pane({
				width: 1000,
				pane: $.eliza.tagEditorPane( 
					{ 
						pageState: ()=> context.PageState,
						onSave : this.FinishEditorForInsertOrWrap,
						propertiesEditorOptions: options
					} ).element,
				value: Widget.TagEditor.ToTagEditorData(newTagName, initialAttributes)
			});
		}

		/**
		Called by the TagEditor with the results to insert at insertion point or wrap on selection.
		* @param tagContent - The top level dictionary of two items: TagName and Attributes, which is the value from TagEditor.GetValue.
		*/
		public FinishEditorForInsertOrWrap(tagContent: StringDictionary<any>, context: CKEditorElementContext) : void
		{
			// this is currently designed to handle changing tags, only if they have the same parent and child HTML.
			// If we want to convert <div> to <ul>, then we'll need to move the child content into a new child LI tag.
			// Same ideas for table, li, ul, ol.
			let newTagName = Widget.TagEditor.TagNameFromTagEditorData(tagContent);
			if (newTagName === this.HtmlTag.TagName)
			{
				let sel = context.Editor.getSelection();
				if (!sel) return;
				let ranges = sel.getRanges();
				if (!ranges || ranges.length !== 1) return;
				let range = ranges[0];
				context.Editor.fire( 'saveSnapshot' );

				let attributes = Widget.TagEditor.AttributesFromTagEditorData(tagContent);
				if (range.collapsed)
					this.InsertElement(attributes, context);
				else
					this.WrapContentWithElement(attributes, context);

				// Save the undo snapshot after all changes are affected. (#4899)
				setTimeout( function() {
					context.Editor.fire( 'saveSnapshot' );
				}, 0 );

			}
			else
			{
				let altCKEdTag = GetCKEditorTag(newTagName);
				(<BaseCKEditorTag>altCKEdTag).FinishEditor(tagContent, context);
			}

		}
		/**
		Creates a representation of element that works with TagEditor
		*/
		public ToTagEditorData(context: CKEditorElementContext): StringDictionary<any>
		{
			let tagName = context.Element.getName();
			return Widget.TagEditor.ToTagEditorData(tagName, this.ToTagEditorAttributesData(context));
		}

		/**
		Creates a representation of element that works with TagEditorAttributes
		*/
		public ToTagEditorAttributesData(context: CKEditorElementContext): StringDictionary<any>
		{
			let attributes: StringDictionary<any> = {};
			let srcAtt = context.Element.$.attributes;
			for (let i = 0; i < srcAtt.length; i++)
			{
				let n = srcAtt[i].name;
				let v = srcAtt[i].value;
				if (n === 'style')
					attributes['style'] = StyleUtilities.ToDictionary(v);
				else if (!Object.isNullUndefinedOrEmpty(v))
					if (!n.startsWith('cke') && !n.startsWith('data-cke'))
						attributes[n] = v;
			}
			return attributes;
		}

		/**
		Creates an instance of this tag with the supplied attributes.
		@attributeValues - The name/value pairs of attributes that have values.
		*/
		public CreateElement(attributeValues: StringDictionary<any>, editor: CKEDITOR.editor): CKEDITOR.dom.element
		{
			let newElement = new CKEDITOR.dom.element( this.HtmlTag.TagName, editor.document);
			if (attributeValues)
				for (let attrName in attributeValues)
					if (attrName != 'style')
						newElement.setAttribute(attrName, attributeValues[attrName]);
					else
					{
						let styles = <StringDictionary<string>>attributeValues[attrName];
						for (let styleName in styles)
							newElement.setStyle(styleName, styles[styleName]);
					}
			return newElement;
		}

		/**
		Replaces the ckeditor element with a new instance based on the attributeValues.
		It preserves all child elements, and cke- attributes.
		If the tagName changes, call this on the original tag name so it can strip its structure out
		and then uses another htmltag class to 
		*/
		public ReplaceElement(attributeValues: StringDictionary<any>, 
			contextWithOriginalElement: CKEditorElementContext): CKEDITOR.dom.element
		{
			let originalElement = contextWithOriginalElement.Element;
			let newElement = this.CreateElement(attributeValues, contextWithOriginalElement.Editor);
			for (let i = 0; i < originalElement.$.attributes.length; i++)
			{
				let attr = originalElement.$.attributes[i];
				if (attr.name.startsWith('cke') || attr.name.startsWith('data-cke'))
					if (this.KeepCKEAttribute(attr))
						newElement.setAttribute(attr.name, attr.value);
			}
			originalElement.moveChildren( newElement );
			newElement.replace(originalElement);
			return newElement;
		}

		/**
		 * Used by ReplaceElement as it migrates cke- and data-cke attributes
		   from the original, to select if the attribute should be kept.
		 * @param attr
		 * @return when true, keep it.
		 */
		protected KeepCKEAttribute(attr: Attr): boolean
		{
			return true;
		}

		/**
		Inserts a new element at the insertion point where the parent element
		is context.Element. Does not work with a range.
		*/
		public InsertElement(attributeValues: StringDictionary<any>, 
			contextWithParentElement: CKEditorElementContext): CKEDITOR.dom.element
		{
			let sel = contextWithParentElement.Editor.getSelection();
			if (!sel) return null;
			let ranges = sel.getRanges();
			if (!ranges || ranges.length !== 1) return null;
			let range = ranges[0];
			if (range.collapsed)
			{
				let newElement = this.CreateElement(attributeValues, contextWithParentElement.Editor);
				newElement.setHtml(this.InnerContentAfterInsert());
				range.insertNode(newElement);
				range = sel.getRanges()[0];
				range.moveToElementEditablePosition( newElement, false);
				sel.selectRanges([range]);
				// Save the undo snapshot after all changes are affected. (#4899)
				setTimeout( function() {
					contextWithParentElement.Editor.fire( 'saveSnapshot' );
				}, 0 );
			}

		}

		/**
		 * Inserted as HTML into the content of the new item created by InsertElement.
		 */
		protected InnerContentAfterInsert(): string
		{
			if (this.HtmlTag.TagType == HTMLTags.HtmlTagType.block)
				return '<br />';
			else
				return '&#8203;&#8203;&#8203;&#8203;&#8203;&#8203;&#8203;';
		}

		/**
		Inserts a new element at the start of range where the parent element
		is context.Element. Does not work with an insertion point.
		*/
		public WrapContentWithElement(attributeValues: StringDictionary<any>, 
			contextWithParentElement: CKEditorElementContext): CKEDITOR.dom.element
		{
			let sel = contextWithParentElement.Editor.getSelection();
			if (!sel) return null;
			let ranges = sel.getRanges();
			if (!ranges || ranges.length !== 1) return null;
			let range = ranges[0];
			//if (!range.collapsed && range.startContainer.$ &&  range.endContainer.$ && 
			//	(range.startContainer.$.parentNode === range.endContainer.$.parentNode))
			if (!range.collapsed)
			{
				let newElement = this.CreateElement(attributeValues, contextWithParentElement.Editor);
				let fragment = range.extractContents(false, false);	// a CKEDITOR.dom.documentFragment, with original selected content deleted
//				let newContent = contextWithParentElement.Editor.create
				fragment.appendTo(newElement);	//!!! appendTo is undocumented. Does it work? http://ckeditor.com/forums/CKEditor-3.x/heres-how-insert-text-and-tags-cursor
				contextWithParentElement.Editor.insertElement(newElement);
				// Save the undo snapshot after all changes are affected. (#4899)
				setTimeout( function() {
					contextWithParentElement.Editor.fire( 'saveSnapshot' );
				}, 0 );
			}
		}

		/**
		Removes the tag enclosure around current node, leaving only its inner content.
		Does nothing if the parent is body.
		@returns true when the data was changed.
		*/
		public ElevateNode(contextWithCurrewntElement: CKEditorElementContext): boolean
		{
			if (this.CanElevateNode(contextWithCurrewntElement))
			{
				let content = contextWithCurrewntElement.Element.getHtml();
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
		protected CanElevateNode(contextWithCurrentElement: CKEditorElementContext): boolean
		{
			switch (this.HtmlTag.TagChildContent)
			{
				case HTMLTags.HtmlTagChildContent.any:
				case HTMLTags.HtmlTagChildContent.inline:
					return true;
				default:
					return false;
			}
		}

	}

	export class ParagraphCKEditorTag extends BaseCKEditorTag
	{
		constructor()
		{
			super('p');
		}
	}
	RegisterCKEditorTag(new ParagraphCKEditorTag());

	/**
	 * Any Html block tag that supports both inline text and block children.
	 */
	export class BlockContainerCKEditorTag extends BaseCKEditorTag
	{
		constructor(tagName: string)
		{
			super(tagName);
		}
	}
	RegisterCKEditorTag(new BlockContainerCKEditorTag('div'));
	RegisterCKEditorTag(new BlockContainerCKEditorTag('center'));
	RegisterCKEditorTag(new BlockContainerCKEditorTag('h1'));
	RegisterCKEditorTag(new BlockContainerCKEditorTag('h2'));
	RegisterCKEditorTag(new BlockContainerCKEditorTag('h3'));
	RegisterCKEditorTag(new BlockContainerCKEditorTag('h4'));
	RegisterCKEditorTag(new BlockContainerCKEditorTag('h5'));
	RegisterCKEditorTag(new BlockContainerCKEditorTag('h6'));

	export class TableCKEditorTag extends BaseCKEditorTag
	{
		constructor()
		{
			super('table');
		}
	}
	RegisterCKEditorTag(new TableCKEditorTag());

	export class TableRowCKEditorTag extends BaseCKEditorTag
	{
		constructor()
		{
			super('tr');
		}
	}
	RegisterCKEditorTag(new TableRowCKEditorTag());

	export class TableCellCKEditorTag extends BaseCKEditorTag
	{
		constructor(tagName: string)
		{
			super(tagName);
		}
	}
	RegisterCKEditorTag(new TableCellCKEditorTag('td'));
	RegisterCKEditorTag(new TableCellCKEditorTag('th'));

	export class AnyListCKEditorTag extends BaseCKEditorTag
	{
		constructor(tagName: string)
		{
			super(tagName);
		}
	}
	RegisterCKEditorTag(new AnyListCKEditorTag('ul'));
	RegisterCKEditorTag(new AnyListCKEditorTag('ol'));

	export class ListItemCKEditorTag extends BaseCKEditorTag
	{
		constructor()
		{
			super('li');
		}
	}
	RegisterCKEditorTag(new ListItemCKEditorTag());

	export class AnyInlineTextCKEditorTag extends BaseCKEditorTag
	{
		constructor(tagName: string)
		{
			super(tagName);
		}
	}
	RegisterCKEditorTag(new AnyInlineTextCKEditorTag('span'));
	RegisterCKEditorTag(new AnyInlineTextCKEditorTag('strong'));
	RegisterCKEditorTag(new AnyInlineTextCKEditorTag('b'));
	RegisterCKEditorTag(new AnyInlineTextCKEditorTag('em'));
	RegisterCKEditorTag(new AnyInlineTextCKEditorTag('i'));
	RegisterCKEditorTag(new AnyInlineTextCKEditorTag('font'));

	export class ImageCKEditorTag extends BaseCKEditorTag
	{
		constructor()
		{
			super('img');
		}

		public StartInsertOrWrap(newTagName: string, context: CKEditorElementContext) : void
		{
			let self = this;
			var mgr = new ImageLibraryUtilities.ImageUrlManager(context.PageState.applicationId);
			mgr.ChangeImage('')
			.done(function (url:string)
			{
				let initialAttributes: StringDictionary<any> = {
					'src': url
				};

				self.DisplayEditorForInsertOrWrap(newTagName, initialAttributes, context);
			});
		}

	}
	RegisterCKEditorTag(new ImageCKEditorTag());

	export class AnchorCKEditorTag extends BaseCKEditorTag
	{
		constructor()
		{
			super('a');
		}

		public StartInsertOrWrap(newTagName: string, context: CKEditorElementContext) : void
		{
			this.DisplayEditorForInsertOrWrap(newTagName, null, context);
		}

		/**
		Creates a representation of element that works with TagEditorAttributes
		*/
		public ToTagEditorAttributesData(context: CKEditorElementContext): StringDictionary<any>
		{
			let attributes = super.ToTagEditorAttributesData(context);
			delete attributes['data-cke-saved-href'];
			delete attributes['data-cke-saved-name'];
			return attributes;
		}
		/**
		 * Used by ReplaceElement as it migrates cke- and data-cke attributes
		   from the original, to select if the attribute should be kept.
		 * @param attr
		 * @return when true, keep it.
		 */
		protected KeepCKEAttribute(attr: Attr): boolean
		{
			switch (attr.name)
			{
				case 'data-cke-saved-href':
				case 'data-cke-saved-name':
					return false;
				default:
					return true;
			}
		}

		protected CanElevateNode(contextWithCurrentElement: CKEditorElementContext): boolean
		{
			return true;
		}
	}
	RegisterCKEditorTag(new AnchorCKEditorTag());


	/**
	 * This is not registered in the CKEditorTags factory unless the factory cannot resolve the requested tag. 
	   It is created when a tag is not found in the factory.
	 */
	export class UnknownCKEditorTag extends BaseCKEditorTag
	{
		constructor(tagName: string)
		{
			super(tagName);
		}

	}
}