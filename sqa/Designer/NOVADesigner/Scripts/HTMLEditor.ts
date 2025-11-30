namespace HTMLEditor
{
	export function HTMLEncode(content: string) : string
	{
		return content.replace(/&/g, '&amp;')
							.replace(/"/g, '&quot;')
							.replace(/'/g, '&#39;')
							.replace(/</g, '&lt;')
							.replace(/>/g, '&gt;');
	}

	// Wrapper around PromptList.getTtext
	export function promptListToText(promptList: PromptLists.PromptList) : string
	{
		if (promptList)
			return promptList.getText();	//!! Phil is planning to change text() to setText().
		return '';
	}
	// Wrapper around PromptList.setTtext
	export function textToPromptList(text: string) : PromptLists.PromptList
	{
		let pl = new PromptLists.PromptList();
		pl.setText(text);
		return pl;
	}


	//#region cleanHTMLBeforeSave
	export function cleanHTMLBeforeSave(editor)
	{
		if (editor.widgets && editor.widgets.instances)
			$.each
			(	editor.widgets.instances,
				function(i, instance)
				{
					let widget		= instance;

					if(_.isFunction(widget.cleanBeforeSave))
					{
						widget.cleanBeforeSave();
					}
				}
			);
	}
	//#endregion
	//#region cleanHTMLBeforeSave
	export function restoreHTMLAfterSave(editor)
	{
		if (editor.widgets && editor.widgets.instances)
			$.each
			(	editor.widgets.instances,
				function(i, instance)
				{
					let widget		= instance;

					if(_.isFunction(widget.restoreAfterSave))
					{
						widget.restoreAfterSave();
					}
				}
			);
	}
	//#endregion


	//#region isBrowserIE
	//!!!PENDING: Remove if we elizadyncontent is obsolete
	export function isBrowserIE()
	{
		let isOpera		= !!window['opera'] || navigator.userAgent.indexOf(' OPR/') >= 0;					/* Opera 8.0+ (UA detection to detect Blink/v8-powered Opera)	*/
		let isFirefox	= window['InstallTrigger']															/* Firefox 1.0													*/	// eslint-disable-line no-unused-vars
		let isSafari	= Object.prototype.toString.call(window['HTMLElement']).indexOf('Constructor') > 0;	/* At least Safari 3+: "[object HTMLElementConstructor]"		*/	// eslint-disable-line no-unused-vars
		let isChrome	= !!window['chrome'] && !isOpera;													/* Chrome 1+													*/	// eslint-disable-line no-unused-vars
		let isIE		= /*@cc_on!@*/false || !!document['documentMode'];									/* At least IE6													*/

		return isIE;
	}
	//#endregion
	//#region appendStyleSheet2
	//!!!PENDING: Remove if we elizadyncontent is obsolete
	export function appendStyleSheet2(mydocument, stylepath)
	{
		if (HTMLEditor.isBrowserIE())
		{
			if(mydocument.createStyleSheet)
			{
				mydocument.createStyleSheet(stylepath);
			}
			else
			{
				$('<link rel="stylesheet" type="text/css" href="' + stylepath + '" />').appendTo('head');
			}
		}
		else
		{
			mydocument.appendStyleSheet(stylepath);
		}
	}
	//#endregion

//#region countErrors
	/**
	Returns a count of the number of errors found within the email content.
	@returns 0 when there are no errors.
	*/
	export function countErrors(content: string): number
	{
		let result = 0;
		HTMLEditor.modifyHtmlBody(content, (body)=>
		{
			result = $('<div>').html(body).find('[error=true]').length;
			return '';
		});
		return result;
	}
//#endregion

//#region getProcessorByNode
	/**
	 * Returns the CKEditor node is supported by the contentProcessors or null.
	 * 
	 * @param node
	 */
	export function getProcessorByNode(node: CKEDITOR.dom.node): BaseContentProcessor
	{
		for (let i = 0; i < contentProcessors.length; i++)
		{
			let cp = contentProcessors[i];
			if (cp.IsSupportedNode(node))
				return cp;
		}
		return null;
	}
//#endregion

//#region checkEmailContent
	/**
	Takes the original content and returns it, after processing it for errors.
	Elements that support errors must have an 'error' attribute set to 'true' or 'false'.
	Each found will be checked based on the HTML container with that attribute.
	There is support for: Inserted Definition and Inserted Condition (pending!)
	*/
	export function checkEmailContent(content: string, app: Applications.Application): string
	{
		return HTMLEditor.modifyHtmlBody(content, (body) =>
		{
			try
			{
				let root = $('<root>').html(body);
				_.each(contentProcessors, (item: BaseContentProcessor) => item.Check(root, app));

				return root.html(); // root[0].outerHTML;
			}
			catch (ex)
			{
				console.warn('checkEmailContent was passed invalid HTML and did not process it.' + ex.Message);
			}
		});
	}
//#endregion
//#region checkEmailContent
	/**
	Takes the original content and returns it, after renaming any definitions.
	*/
	export function renameDefinition(content: string, originalName: string, newName: string, app: Applications.Application) : string
	{
		try
		{
			let root = $('<root>').html(content);
			_.each(contentProcessors, (item: BaseContentProcessor) => item.renameDefinitions(root, originalName, newName, app));

			return root.html(); // root[0].outerHTML;
		}
		catch (ex)
		{
			console.warn('renameDefinition was passed invalid HTML and did not process it.' + ex.Message);
		}
	}
//#endregion

	//#region getDefinitionsUsedInWidgets
	export function getDefinitionsUsedInWidgets(htmlContent: string, app: Applications.Application) : Array<string>
	{
		let definitionList = [];
		HTMLEditor.modifyHtmlBody(htmlContent, (body)=>
			{
				try
				{
					let root = $('<root>').html(body);
					_.each(contentProcessors, (item: BaseContentProcessor) => {
						let defs = item.scanDefinitions(root, app);
						for (let i = 0; i < defs.length; i++)
							if (definitionList.indexOf(defs[i]) === -1)
								definitionList.push(defs[i]);

					});
				}
				catch (ex)
				{
					console.warn('getDefinitionsUsedInWidgets was passed invalid HTML and did not process it.' + ex.Message);
				}

				return '';	// result is ignored
			});

		return definitionList;
	}
	//#endregion
	let closeheadre = /\<\/head\>/i;

	function createPluginCssLink(pluginPath: string): string
	{
		return `<link autodeletetag="true" href="../ThirdParty/ckeditor/plugins/${pluginPath}" rel="stylesheet" type="text/css">`;
	}
	/**
	 * When ckeditor is in full page mode, each plugin's style sheet files fail to 
	 * load using editor.addContentCss within the plugin code because
	 * the full HTML is the actual location for <link> tags to the file.
	 * This ensures all plugins have added their <link> tags when in full page mode.
	 * NOTE: Must work without an editor instance available.
	 * @param fullPage
	 */
	export function insertPluginCssLinks(fullPage: string): string
	{
		if (closeheadre.test(fullPage) && (fullPage.indexOf('autodeletetag') === -1))
		{
			let links = '';
			_.each(contentProcessors, (item: BaseContentProcessor) => {
				let path = item.getCssFilePath();
				if (path)
					links += createPluginCssLink(path);

			});
			fullPage = fullPage.replace(/\<\/head\>/i, links + '</head>');
		}
		return fullPage;
	}

	/**
	 * Call before saving to remove <link> tags previously added above.
	 * Removes all link tags with autodeletetag attribute.
	 * @param fullPage
	 */
	export function removePluginCssLinks(fullPage: string): string
	{
		if (closeheadre.test(fullPage))
		{
			let re = /\<link[^\>]*autodeletetag[^\>]*\>\s?/ig;
			fullPage = fullPage.replace(re, '');
		}
		return fullPage;
	}


	let contentProcessors: Array<BaseContentProcessor> = [];

	/**
	 * For developing ContentProcessors used by checkEmailContent. Each subclass should be registered
	 * in contentProcessors array.
	 */
	abstract class BaseContentProcessor
	{
		/**
		 * Determines if the element is valid for this content processor.
		 * @param element
		 */
		public abstract IsSupported(element: JQuery): boolean;

		/**
		 * Returns a jquery collection of all elements that this processes.
		 * @param element
		 */
		protected abstract Find(element: JQuery) : JQuery;
		/**
		 * Modifies the element. If the plugin data can be validated,
		 * it must modify the error attribute with true for error and false for OK.
		 * @param element
		 */
		public Check(root: JQuery, app: Applications.Application): void
		{
			let match = this.Find(root);
			match.each((index:number, elem: Element)=>
				{
					let element = $(elem);
					let valid = this.Validate(element, app);
					if (!valid)
						element.attr('error', 'true');
					else
						element.removeAttr('error');
				});
		}
		/**
		 * Determines the correct state for the error attribute.
		 * @param element
		 * @returns true when there is no error; false when there is an error.
		 */
		protected abstract Validate(element: JQuery, app: Applications.Application): boolean;

		/**
		 * Determines if the CKEditor node is valid for this content processor.
		 * @param element
		 */
		public IsSupportedNode(node: CKEDITOR.dom.node): boolean
		{
			return this.IsSupported($(node.$));
		}


		/**
		 * Determines if the CKEditor node is supported by this contentProcessor and returns
		 * the node that can be selected within CKEditor.
		 * 
		 * @param element
		 * @returns Returns the CKEditor node that is what should be selected within the ckEditor if found.
		 * Returns null if not supported by contentProcessors. 
		 */
		public selectableElementOfPlugin(node: CKEDITOR.dom.node): CKEDITOR.dom.node
		{
			return node;
		}

		/**
		 * Returns the command registered with CKEditor to open the editor dialog.
		 * @param node
		 * @return The command that will work with CKEDITOR.execCommand or null if not used.
		 */
		public abstract openEditorCmd(node: CKEDITOR.dom.node): string;

		/**
		Renames all definitions that match originalName for this plugin.
		*/
		public renameDefinitions(root: JQuery, originalName: string, newName: string, app: Applications.Application): void
		{
			let match = this.Find(root);
			match.each((index:number, elem: Element)=>
				{
					let element = $(elem);
					this.renameDefinition(element, originalName, newName, app);
				});
		}

		/**
		Definitions editors that rename a definition can have the assembly also rename that definition.
		*/
		protected renameDefinition(element: JQuery, originalName: string, newName: string, app: Applications.Application)
		{
			// implemented by subclasses
		}

		/**
		 * Retrieve all definition names contained all widgets of this type
		 * @param root
		 * @param app
		 */
		public scanDefinitions(root: JQuery, app: Applications.Application): Array<string>
		{
			let definitions: Array<string> = [];
			let match = this.Find(root);
			match.each((index:number, elem: Element)=>
				{
					let element = $(elem);
					this.scanWidgetDefinitions(element, definitions, app);
				});
			return definitions;
		}

		protected scanWidgetDefinitions(element: JQuery, destination: Array<string>, app: Applications.Application): void
		{
		}

		/**
		 * Any plugin with a Css file can supply its path starting from the folder below \ckeditor\plugins\
		 */
		public getCssFilePath(): string
		{
			return '';
		}
	}

	/**
	 * Supports the elizaDefinition plugin.
	 * Its HTML pattern is:
	 *   <span class="elizadefinition" datatype="alternation|variable|parameter" data-retrievefrom="none|user|internal|system" error="true|false" >Definition name case insensitive</span>
	 * If functions were applied, there is an additional attribute 'functions' that contains HTMLEncoded JSON representing the
	 * objects from the functions defined.
	 */
	class DefinitionContentProcessor extends BaseContentProcessor
	{
		/**
		 * Determines if the element is valid for this content processor.
		 * @param element
		 */
		public IsSupported(element: JQuery): boolean
		{
			return element.hasClass('elizadefinition');
		}

		/**
		 * Returns a jquery collection of all elements that this processes.
		 * @param element
		 */
		protected Find(element: JQuery) : JQuery
		{
			return element.find('.elizadefinition');
		}
		protected Validate(element: JQuery, app: Applications.Application): boolean
		{
			return _.isNil(Definitions.validate(element.text(), app, true));
		}

		/**
		 * The node is inside of a widget's <span> tag which is what we need to select.
		 * @param element
		 */
		public selectableElementOfPlugin(node: CKEDITOR.dom.node): CKEDITOR.dom.node
		{
			return node.getParent();
		}

		/**
		 * Returns the command registered with CKEditor to open the editor dialog.
		 * @param node
		 * @return The command that will work with CKEDITOR.execCommand or null if not used.
		 */
		public openEditorCmd(node: CKEDITOR.dom.node): string
		{
			return 'elizadefinition';
		}

		/**
		Changes the inner text.
		*/
		protected renameDefinition(element: JQuery, originalName: string, newName: string, app: Applications.Application)
		{
			if (element.text() === originalName)
				element.text(newName);
		}
		protected scanWidgetDefinitions(element: JQuery, destination: Array<string>, app: Applications.Application): void
		{
			destination.push(element.text());
		}

		public getCssFilePath(): string
		{
			return 'elizadefinition/styles/elizadefinitionstyle.css';
		}

	}
	contentProcessors.push(new DefinitionContentProcessor());


	/**
	 * Supports the elizaLink plugin.
	 * Its HTML pattern is:
	 *   <a href="url" >inner content</a>
	 * The url may contain definition names found within square braces.
	 * For example:
	 * domain.com?type=[User Gender]&firstname=[User FirstName]
	 * The inner content may have definitions too, but those would be elizadefinition plugins.
	 */
	class LinkContentProcessor extends BaseContentProcessor
	{
		/**
		 * Determines if the element is valid for this content processor.
		 * @param element
		 */
		public IsSupported(element: JQuery): boolean
		{
			if (element.length)
				if ((element[0].tagName === 'A') && element[0].hasAttribute('href'))
					return true;
			return false;
		}

		/**
		 * Returns a jquery collection of all elements that this processes.
		 * @param element
		 */
		protected Find(element: JQuery) : JQuery
		{
			return element.find('a[href]');
		}
		protected Validate(element: JQuery, app: Applications.Application): boolean
		{
			let url = element.attr('href');
			let pl = HTMLEditor.textToPromptList(url);
			
			let valid = _.isNil(pl.validate(app));
			element.toggleClass('error', !valid);
			if (valid)
				element.removeAttr('error');
			else
				element.attr('error', 'true');
			return valid;
		}

		/**
		 * The node is inside of a widget's <span> tag which is what we need to select.
		 * @param element
		 */
		public selectableElementOfPlugin(node: CKEDITOR.dom.node): CKEDITOR.dom.node
		{
			return node;	//.getParent();	//!!TEST THIS
		}

		/**
		 * Returns the command registered with CKEditor to open the editor dialog.
		 * @param node
		 * @return The command that will work with CKEDITOR.execCommand or null if not used.
		 */
		public openEditorCmd(node: CKEDITOR.dom.node): string
		{
			return 'elizalink';
		}

		/**
		Changes the inner text.
		*/
		protected renameDefinition(element: JQuery, originalName: string, newName: string, app: Applications.Application)
		{
			let url = element.attr('href');
			let pl = HTMLEditor.textToPromptList(url);
			if (pl.renameDefinition(originalName, newName))
			{
				element.attr('href', HTMLEditor.promptListToText(pl));
				this.Validate(element, app);
			}
		}

		protected scanWidgetDefinitions(element: JQuery, destination: Array<string>, app: Applications.Application): void
		{
			let url = element.attr('href');
			let pl = HTMLEditor.textToPromptList(url);
			Definitions.addDefinitionsNames(pl, destination, app);
		}

		public getCssFilePath(): string
		{
			return 'elizalink/styles/elizalinkstyle.css';
		}

	}
	contentProcessors.push(new LinkContentProcessor());

	/**
	 * Supports the elizaImageLibrary plugin.
	 * It supports all <img> tags.
	 * It is a validation error to have a URL that fails IsValidImageUrl.

	 */
	class ImageLibraryContentProcessor extends BaseContentProcessor
	{
		/**
		 * Determines if the element is valid for this content processor.
		 * @param element
		 */
		public IsSupported(element: JQuery): boolean
		{
			return element.length && (element[0].tagName === 'IMG');
		}

		/**
		 * Returns a jquery collection of all elements that this processes.
		 * @param element
		 */
		protected Find(element: JQuery) : JQuery
		{
			return element.find('img');
		}
		protected Validate(element: JQuery, app: Applications.Application): boolean
		{
			let url = element.attr('src');			
			let valid = Images.IsValidImageUrl(url);
			element.toggleClass('error', !valid);
			if (valid)
				element.removeAttr('error');
			else
				element.attr('error', 'true');
			return valid;
		}

		/**
		 * The node is inside of a widget's <span> tag which is what we need to select.
		 * @param element
		 */
		public selectableElementOfPlugin(node: CKEDITOR.dom.node): CKEDITOR.dom.node
		{
			return node;
		}

		/**
		 * Returns the command registered with CKEditor to open the editor dialog.
		 * @param node
		 * @return The command that will work with CKEDITOR.execCommand or null if not used.
		 */
		public openEditorCmd(node: CKEDITOR.dom.node): string
		{
			return 'elizaimagelibrary';
		}

		public getCssFilePath(): string
		{
			return 'elizaimagelibrary/styles/elizaimagelibrarystyle.css';
		}

	}
	contentProcessors.push(new ImageLibraryContentProcessor());

	/**
	 * Supports the elizaBreakTag plugin.
	 * It interacts with any <br> tag.
	 */
	class BreakTagContentProcessor extends BaseContentProcessor
	{
		public IsSupported(element: JQuery): boolean
		{
			if (element.length)
				if (element[0].tagName === 'BR')
					return true;
			return false;
		}
		protected Find(element: JQuery) : JQuery
		{
			return element.find('br');
		}
		protected Validate(element: JQuery, app: Applications.Application): boolean
		{
			return true;
		}

		/**
		 * The node is inside of a widget's <span> tag which is what we need to select.
		 * @param element
		 */
		public selectableElementOfPlugin(node: CKEDITOR.dom.node): CKEDITOR.dom.node
		{
			return node
		}

		public openEditorCmd(node: CKEDITOR.dom.node): string
		{
			return null;
		}

		/**
		Changes the inner text.
		*/
		protected renameBreakTag(element: JQuery, originalName: string, newName: string, app: Applications.Application)
		{
		}
		protected scanWidgetBreakTags(element: JQuery, destination: Array<string>, app: Applications.Application): void
		{
		}

		public getCssFilePath(): string
		{
			return 'elizabreaktag/styles/elizabreaktagstyle.css';
		}

	}
	contentProcessors.push(new BreakTagContentProcessor());

	/**
	 * Supports the elizaTextDestination plugin.
	 * Its HTML pattern is:
	 *   <span destination="html|text" >content</span>
	 * or
	 *   <p destination="html|text" >content</p>
	 */
	class TextDestinationContentProcessor extends BaseContentProcessor
	{
		/**
		 * Determines if the element is valid for this content processor.
		 * @param element
		 */
		public IsSupported(element: JQuery): boolean
		{
			return !Object.isNullUndefinedOrEmpty(element.attr('destination'));
		}

		/**
		 * Returns a jquery collection of all elements that this processes.
		 * @param element
		 */
		protected Find(element: JQuery) : JQuery
		{
			return element.find('[destination]');
		}

		protected Validate(element: JQuery, app: Applications.Application): boolean
		{
			return true;
		}

		/**
		 * The node is inside of a widget's <span> tag which is what we need to select.
		 * @param element
		 */
		public selectableElementOfPlugin(node: CKEDITOR.dom.node): CKEDITOR.dom.node
		{
			return node.getParent();
		}

		/**
		 * Returns the command registered with CKEditor to open the editor dialog.
		 * @param node
		 * @return The command that will work with CKEDITOR.execCommand or null if not used.
		 */
		public openEditorCmd(node: CKEDITOR.dom.node): string
		{
			return 'elizatextdestination';
		}

		public getCssFilePath(): string
		{
			return 'elizatextdestination/styles/elizatextdestinationstyle.css';
		}

	}
	contentProcessors.push(new TextDestinationContentProcessor());


	/**
	 * Supports the elizaCondition plugin.
	 */
	class ConditionContentProcessor extends BaseContentProcessor
	{
		/**
		 * Determines if the element is valid for this content processor.
		 * @param element
		 */
		public IsSupported(element: JQuery): boolean
		{
			return element.hasClass('elizacondition');
		}

		/**
		 * Returns a jquery collection of all elements that this processes.
		 * @param element
		 */
		protected Find(element: JQuery) : JQuery
		{
			return element.find('.elizacondition');
		}
		protected Validate(element: JQuery, app: Applications.Application): boolean
		{
			let jsonElement = element.children('.elizacondition-json');
			if (jsonElement.length)
			{
				let json = jsonElement.text().trim();
				if (json)
				{
					let condition = Conditions.deserialize(JSON.parse(json));
					let message = condition.validate(app);
					return _.isNil(message);
				}
			}
			return true;
		}


		/**
		 * Returns the command registered with CKEditor to open the editor dialog.
		 * @param node
		 * @return The command that will work with CKEDITOR.execCommand or null if not used.
		 */
		public openEditorCmd(node: CKEDITOR.dom.node): string
		{
			return 'elizacondition';
		}
		/**
		 * The node is inside of a widget's <span> tag which is what we need to select.
		 * @param element
		 */
		public selectableElementOfPlugin(node: CKEDITOR.dom.node): CKEDITOR.dom.node
		{
			return node.getParent();
		}

		/**
		Changes the inner text.
		*/
		protected renameDefinition(element: JQuery, originalName: string, newName: string, app: Applications.Application)
		{
			let cwhb = new HTMLEditor.ConditionWidgetHtmlBuilder(app, element);
			let condition = cwhb.getCondition();
			if (condition && condition.renameDefinition(originalName, newName))
			{
				cwhb.setCondition(condition);
				cwhb.replaceInner(element, false);
			}
		}
		protected scanWidgetDefinitions(element: JQuery, destination: Array<string>, app: Applications.Application): void
		{
			let cwhb = new HTMLEditor.ConditionWidgetHtmlBuilder(app, element);
			let condition = cwhb.getCondition();
			if (condition)
			{
				Definitions.addDefinitionsNames(condition, destination, app);
			}
		}
		public getCssFilePath(): string
		{
			return 'elizacondition/styles/elizaconditionstyle.css';
		}

	}
	contentProcessors.push(new ConditionContentProcessor());

	//!!!PENDING: Support for elizaerrorfinder plugins

/**
  A class that can manage the HTML structure of an elizacondition widget.
  Must be loaded when using elizacondition widget.
  External to that widget's code because building the HTML can occur independently of the widget's execution.

  The HTML of the elizacondition widget is:
		<div class="elizacondition" error="true|false"  data-cke-survive="true" logicgroup="group#|none">
			<div class="elizacondition-json" data-cke-survive="true">{ "$type": "ConditionExpression", "ConditionVariable": "User Age", "ConditionOperator": "GREATERTHANOREQUALTO", "ConditionValues": [ "60" ] }
			</div>
			<div class="elizacondition-header" data-cke-survive="true"  contenteditable="false">
				<div class="erroricon">&nbsp;</div>
				<div class="elizacondition-conditiondescription">
					IF User Age EQUAL TO OR GREATER THAN 60
				</div>
			</div>
			<div class="elizacondition-content">
				<p>You’re over 60 years old
				</p>
			</div>
		</div>

*/
	// when this name is used in the logicgroup attribute, the condition is not part of a group.
	// It displays the text "IF" instead of "WHEN"
	export const StandAlongConditionLogicGroupName = "none";

	export class ConditionWidgetHtmlBuilder
	{
		public constructor(application: Applications.Application, html?: string|JQuery, elseKeyword? : string, supportsLogicGroup? : boolean)
		{
			this._application = application;
			this._supportsLogicGroup = _.defaultTo(supportsLogicGroup, true);
			this._source =  $('<div>');
			if (html && html instanceof jQuery)
			{
				let element = <JQuery>html;
				if (element.hasClass('elizacondition'))
					html = element[0].outerHTML;
				else
					throw new Error('Jquery element must have the class elizacondition.');
			}
			if (!html)
				html = ConditionWidgetHtmlBuilder.getTemplate(this._supportsLogicGroup, false);
			this._source.html(<string>html);
			this._elseKeyword = _.defaultTo(elseKeyword, 'OTHERWISE');
			this._currentLogicGroup = this.getElement().attr('logicgroup');
			if (!this._currentLogicGroup)
				this._currentLogicGroup = this._supportsLogicGroup ? "group1" : StandAlongConditionLogicGroupName;


		}
		public getHtml(): string
		{
			return this._source.html();
		}
		private _source: JQuery;

		/**
		 * Gets a jquery wrapper around the source that can modify the source.
		 */
		public getElement(): JQuery
		{ 
			return this._source.children().first();
		}

		/**
		 * Replaces element's innerHTML except for the elizacondition-content. Expects element to be the outer HTML of an elizacondition.
		 * @param element
		 */
		public replaceInner(element: JQuery, updateContent: boolean): void
		{
			if (element.hasClass('elizacondition'))
			{
				element.children('.elizacondition-json').text(this.getJSON());
				element.children('.elizacondition-header').html(this.getHeader());

				if (updateContent)
					element.children('.elizacondition-content').html(this.getContent());
				element.attr('error', this.getElement().attr('error'));
				element.attr('logicgroup', this.getElement().attr('logicgroup'));
			}
			else
				throw new Error('Jquery element must have the class elizacondition.');
		}

		private _application: Applications.Application;

		private _elseKeyword: string;

		private _supportsLogicGroup: boolean;

		private _currentLogicGroup: string;

		public static getTemplate(supportsLogicGroup: boolean, includeNewAttriute : boolean): string
		{
           return	'<div class="elizacondition" data-cke-survive="true" error="false"' + 
							(supportsLogicGroup ? ' logicgroup="group1"' : 'logicgroup="none"') + 
							(includeNewAttriute ? ' new="true"' : '') + ' >' +
						'<div class="elizacondition-json" data-cke-survive="true"></div>' + // hosts the json data. Style sheet will hide it. Its inner text will host the JSON
						'<div class="elizacondition-header" data-cke-survive="true" contenteditable="false" >' + (supportsLogicGroup ? '<span class="group">&nbsp;</span>' : '') + '<div class="elizacondition-conditionDescription"></div></div>' + // hosts the condition description. Non-editable by the user. Internally styled like <span class="keyword">IF</span><span class="definition">User Age<span>, etc
						'<div class="elizacondition-content"></div>' + // hosts the content shown if this condition is used. Editable
                    '</div>';
		}

		/**
		 * For widget.requiredCondition field.
		 */
		public static getRequiredContent(): string
		{
            return 'div(elizacondition);div(elizacondition-json);div(elizacondition-header);div(elizacondition-content);div(elizacondition-conditionDescription)';
		}

		/**
		 * For widget.editables.content.selector field
		 */
		public static getEditablesSelector(): string
		{
			return '.elizacondition-content';
		}

		/**
		 * Converts a Condition to JSON
		 * @param condition
		 * @returns JSON. If condition is null, it will be ''.
		 */
		public static conditionToJSON(condition: Conditions.Condition): string
		{
			return condition ? JSON.stringify(condition.serialize()) : '';
		}

		/**
		 * Converts JSON to a Condition.
		 * @param json
		 * @return the Condition from JSON; null if JSON was ''; the default ConditionExpression
		   if the JSON was invalid.
		 */
		public static JSONToCondition(json: string): Conditions.Condition
		{
			if (json)
			{
				try
				{
					return Conditions.deserialize(JSON.parse(json));
				}
				catch (e)
				{
					// user edits to the HTML can invalidate the json
					return new Conditions.ConditionExpression();
				}
			}
			return null;

		}

		protected getChildContent(nodeName: string) : string
		{
			return this.getElement().children(`.elizacondition-${nodeName}`).html();
		}

		/**
		 * Adds or replaces the content of the child identified by newJSON.
		 * @param newContent
		 * @returns the revised source.
		 */
		protected setChildContent(nodeName: string, newContent: string): void
		{
			let child = this.getElement().children(`.elizacondition-${nodeName}`);
			if (!child.length)
				this._source.append(child = $('<div>').addClass(`elizacondition-${nodeName}`));
			child.html(newContent);
		}

		public getLogicGroup(): string
		{
			return this._currentLogicGroup;
		}
		public setLogicGroup(logicGroup: string): void
		{
			let lgEl = this.getElement().find('>.elizacondition-header>.group');
			if (!lgEl.length)
				this.getElement().children('.elizacondition-header').append(lgEl = $('<span>').addClass('group').html('&nbsp;'));
			lgEl.removeClass(this._currentLogicGroup).addClass(logicGroup);
			this.getElement().attr('logicgroup', logicGroup);
			this._currentLogicGroup = logicGroup;
		}

		public getJSON(): string
		{
			return this.getElement().children('.elizacondition-json').text().trim();
		}

		/**
		 * Adds or updates the elizacondition-json node
		 * @param newJSON
		 * @return the revised source
		 */
		public setJSON(newJSON: string): void
		{
			newJSON = newJSON ? newJSON.trim() : '';

			this.getElement().children('.elizacondition-json').text(newJSON);
		}

		/**
		 * Gets the html from the elizacondition-header that reflects
		 */
		public getHeader(): string
		{
			return this.getChildContent('header');
		}

		public getConditionDescription(): string
		{
			return this.getChildContent('conditionDescription');
		}

		/**
		 * Adds or updates the elizacondition-header node
		 * @param newHeader
		 * @return the revised source
		 */
		public setHeader(newHeader: string): void
		{
			this.setChildContent('header', newHeader);
		}

		/**
		 * Gets the html from the elizacondition-content node.
		 */
		public getContent(): string
		{
			return this.getChildContent('content');
		}

		/**
		 * Adds or updates the elizacondition-json node
		 * @param source
		 * @param content
		 * @return the revised source
		 */
		public setContent(content: string): void
		{
			content = content.trim();
			if (!content)
				content = '<p>&nbsp;</p>';
			this.setChildContent('content', content);
		}

		/**
		 * Gets the condition if defined or null if not.
		 * @param source
		 */
		public getCondition(): Conditions.Condition
		{
			return ConditionWidgetHtmlBuilder.JSONToCondition(this.getJSON());
		}

		/**
		 * Converts the condition object into content for the elizacondition-json and header children.
		 * @param newCondition - if null, indicates an OTHERWISE statement
		 * @param error - when true, there is invalid data in the condition.
		 */
		public setCondition(newCondition: Conditions.Condition): void
		{
			let hasError = newCondition ? !!newCondition.validate(this._application) : false;
			this.setJSON(ConditionWidgetHtmlBuilder.conditionToJSON(newCondition));
			this.setHeader(this.createHeaderHtml(newCondition, hasError));
			this.getElement().attr('error', hasError.toString());
		}

		/**
		 * Creates HTML to be inserted into the elizacondition-header section
		 * @param condition
		 */
		public createHeaderHtml(condition: Conditions.Condition, hasError: boolean): string
		{
			let wrapper = $('<div>');
			if (hasError)
				wrapper.append($('<div>').addClass('errorIcon').html('&nbsp'));
			if (this._supportsLogicGroup)
				wrapper.append($('<span>').addClass('group').addClass(this._currentLogicGroup).html('&nbsp;'));
			
			let conditionElement = $('<span>').addClass('conditionDescription');
			//!!!PENDING: Change text to WHEN for logicGroup <> None
			let keyword = this._currentLogicGroup != StandAlongConditionLogicGroupName ? "WHEN" : "IF";
			conditionElement.html(condition ? condition.asFormatted(keyword) : `<span class="keyword">${this._elseKeyword}</span>`);
			wrapper.append(conditionElement);

			return wrapper.html();
		}
		
		public hasError(): boolean
		{
			return this.getElement().attr('error') === 'true';
		}

	}

	/**
	 * Adds all elements with tabIndex attribute that are contained in the 'content'
	 * into ckeditor's focus list for the supplied dialog.
	 * ckeditor maintains control over tabbing by capturing a list of controls
	 * into ckdlg._.focusList. It does not know how to handle custom html we've added.
	 * Call this whenever the field list is different from what ckeditor registers itself.
	 * @param ckdlg
	 * @param contentId
	 */
	export function fixFocusElements(ckdlg, content: JQuery, setFocus: boolean)
	{
// this is a big freakin' hack because ckeditor takes control over tab order using dialogObj._.focusList. It is not prepared for changes to that list
		let local = ckdlg._;
		let saved = [];
		for (let i = 0; i < local.focusList.length; i++)
		{
			let el = local.focusList[i];
			if (el instanceof CKEDITOR.ui.dialog.button)
				saved.push(el);
		}
		local.focusList = [];
		let tabs		= content.find('[tabindex]');	// includes hidden fields, which conditions have to cover several types of expressions
		tabs.each(function(idx: number, element: HTMLElement)
		{
			ckdlg.addFocusable(new CKEDITOR.dom.element(element));
		});
		for (let i = 0; i < saved.length; i++)
		{
			saved[i].focusIndex = local.focusList.length + 1;
			local.focusList.push(saved[i]);	// does not use addFocusable because these objects already have been setup with event handlers that we don't want to duplicate
		}
		local.currentFocusIndex = 0;
		if (setFocus)
		{
			local.focusList[0].focus();
			local.hasFocus = true;
		}
	}

	export const defaultheadblock = '  <head>\n    <title></title>\n   </head>\n';
	export const defaultDOCTYPE = '<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN" "http://www.w3.org/TR/html4/loose.dtd">\n';
	export const defaultFullHTML = HTMLEditor.defaultDOCTYPE +
						'<html>\n' +
							HTMLEditor.defaultheadblock + 
						'   <body>\n' +
						'\n' +
						'   </body>\n' +
						'</html>';
	/**
	 * Ensures that the html is a full page with !DOCTYPE, html, and body tags.
	 * @param content
	 */
	export function ensureHtmlIsPage(content : string) : string
	{
		if (!/\<body/i.test(content))
			content = '<body>\n' + content + '\n</body>\n';
		
		if (!/\<html/i.test(content))
			content = '<html>\n' + defaultheadblock + content + '</html>\n';

		if (content.indexOf('<!DOCTYPE'))
			content = defaultDOCTYPE + content;
		return content;
	}

	/**
	 * JQuery does not operate well on the entire HTML page. It discards html, head, and body tags
	   when you assign it into the jquery.html() function.
	   This extracts the body as a string and passes it to a callback where you can use
	   JQuery or any other mechanism to evaluate and potentially change it.
	 * @param fullPage - HTML, which can be a full page or just a snippet. If it lacks
	   a body tag, the entire content is passed into the callback.
	 * @param callback - Passed one parameter, the body tag's inner HTML. It must return
	   a string that is the new inner HTML.
	 * @return a replacement for the full page.
	 */
	export function modifyHtmlBody(fullPage: string, callback: (body:string) => string): string
	{
		let re = /\<body([^\>]*)\>([\W\w]*)\<\/body\>/i;
		let m = re.exec(fullPage);	// steal the body
		if (m && m.length)
		{
		// When the user's input includes $1, $2..$9, javascript's string.replace will replace them based on captures.
		// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/n
		// We cannot allow that, so we are doing this in stages.
			let inner = callback(m[2]);
			fullPage = fullPage.replace(re, '<body' + m[1] + '>[[PLACEHOLDER]]</body>');
			fullPage = fullPage.replace('[[PLACEHOLDER]]', inner);
		}
		else
			fullPage = callback(fullPage);
		return fullPage;
	}
}
