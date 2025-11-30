namespace Widget.TagEditor
{

	export function ToTagEditorData(tagName: string, attributes: StringDictionary<any>)
	{
		let data : StringDictionary<any> = {};
		data['TagName'] = tagName;
		data['Attributes'] = attributes;
		return data;
	}

	export function TagNameFromTagEditorData(data: StringDictionary<any>): string
	{
		return data['TagName'];
	}

	export function AttributesFromTagEditorData(data: StringDictionary<any>): StringDictionary<any>
	{
		return data['Attributes'];
	}

/**
	TagEditor widget provides an editor for the tagName and attributes of a single HTML tag.
	It is a Properties Editor that has two predefined configuration items:
	* Group with Tag Name ConfigItem
	* TagAttributesEditor

	Values are a StringDictionary<any> that expect these items:
	* TagName - Required. String. Used to select the IHtmlTag object
	* Attributes - Optional. A StringDictionary<any> processed by the TagAttributesEditor.

*/
	export interface Options extends Widget.PropertiesEditor.Options
	{
		htmlTag: HTMLTags.IHtmlTag,
		styleTagContents?: StyleUtilities.StyleTagContents,
		originalTagName: string,
		parentTagName: string,
		CKEditorElementContext?: CKEditorUtilities.CKEditorElementContext
	}

	export interface Widget	 extends Widget.PropertiesEditor.Widget
	{
		options: Options;
		getVisibleAttributes(): StringDictionary<any>;
	}

	$.widget
	(	'eliza.tagEditor',
		$.eliza.propertiesEditor,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				configuration: null,
				htmlTag: null,
				styleTagContents: null,
				originalTagName: null,
				parentTagName: 'body',
				CKEditorElementContext: null,
				pageState: null,
				showProtection: true
			},
			//#endregion
			//#region _setOption
			_setOption: function(key: string, value: any)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				widget._super(key, value);
				switch (key)
				{
					case 'htmlTag':
					case 'styleTagContents':
						element.find('.tagPreview').tagPreview('option', key, value);
						element.find('.tagAttributesEditor').tagAttributesEditor('option', key, value);
						break;
				}
			},
			//#endregion

			//#region _create
			_create:							function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;
				if (!options.htmlTag)
					throw new Error();

				let nameGroup = new PropertiesEditor.PropertyGroupConfig('HTML Tag', [
						new TagNamePropertyItemConfig()
						]);
				nameGroup.Clearable = false;
				nameGroup.Collapsable = false;
				options.configuration = [
					nameGroup,
					new TagAttributesPropertyHost.TagAttributesPropertyItemConfig()
				];

				options.originalTagName = options.htmlTag.TagName;
				widget._super();

				element.addClass('tagEditor');
				let tagPreview = $('<div>').tagPreview({
					htmlTag: options.htmlTag,
					attributes: null,
					styleTagContents : options.styleTagContents
				});

				element.append(tagPreview);
				element.on('update', function(evt)
				{
					let attributes = widget.getVisibleAttributes();
					element.find('.tagPreview').tagPreview('option', 'attributes', attributes);
				});

			},
			//#endregion
			//#region setValue
			/**
			Value must be a StringDictionary<any>, where names are legal property names, case sensitive.
			*/
			setValue: function(value: StringDictionary<any>)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;
				let tagName = value['TagName'];
				if (tagName === undefined)
					throw new Error();
				if (tagName !== options.htmlTag.TagName)
				{
					let htmlTag = HTMLTags.GetHtmlTag(tagName);
					widget._setOption('htmlTag', htmlTag);	// will rebuild attributes section, preserving current values
				}

				let promise = widget._super(value);
				promise.done(function()
				{
					let attributes = widget.getVisibleAttributes();
					element.find('.tagPreview').tagPreview('option', 'attributes', attributes);
				});

				return promise;
			},
			//#endregion
			//#region getVisibleAttributes
			getVisibleAttributes: function(): StringDictionary<any>
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				return element.find('.tagAttributesEditor').tagAttributesEditor('getVisibleProperties');
			}
			//#endregion
		}
	);

	export class TagNamePropertyItemConfig extends PropertiesEditor.DropdownPropertyItemConfig
	{
		constructor()
		{
			super('TagName', '', 'The HTML Tag name.', '', null);
			this.Required = true;
		}

		public SetValue(value: any, containerTR: JQuery, editorOptions: Options): void
		{
			let tagName = <string>value; 
			if (Object.isNullUndefinedOrWhitespace(tagName))
				tagName = editorOptions.htmlTag.TagName;
			let element = containerTR.find('[name=propertyValue]');
			let choices = [editorOptions.htmlTag.TagName].concat(editorOptions.htmlTag.AlternativeTagsList(editorOptions.parentTagName));
			element.dropdown('option', 'choices', choices);
			element.val(tagName);
		}

		protected createEditorElement(element: JQuery, editorOptions: Options)
		{
			super.createEditorElement(element, editorOptions);
			element.on('update', function()
				{
					let tagName = <string>element.val(); 
					if (Object.isNullUndefinedOrWhitespace(tagName))
						tagName = editorOptions.htmlTag.TagName;
					if (tagName !== editorOptions.htmlTag.TagName)
					{
						element.closest('.tagEditor').tagEditor('option', 'htmlTag', HTMLTags.GetHtmlTag(tagName));
					}
				});
		}

		protected PrepareOptions(options: Widget.Dropdown.Options)
		{
			super.PrepareOptions(options);
			options.limitToChoices = true;
		}

	}
	export namespace Attributes
	{
	/**
		TagAttributesEditor widget provides an editor for the attributes of a single HTML tag.
		Its configuration is determined by IHtmlTag objects while its data is a StringDictionary<any>,
		with values for the class, style, and remaining attributes.

	*/
		export interface Options extends Widget.PropertiesEditor.Options
		{
			htmlTag: HTMLTags.IHtmlTag,
			styleTagContents?: StyleUtilities.StyleTagContents,
			supportsPreview?: boolean
		}

		export interface Widget	 extends Widget.PropertiesEditor.Widget
		{
			options: Options;
		}

		$.widget
		(	'eliza.tagAttributesEditor',
			$.eliza.propertiesEditor,
			<Widget>
			{
				//#region options
				options:
				<Options>
				{
					configuration: null,
					pageState: null,
					htmlTag: null,
					styleTagContents: null,
					propertyNamePlaceholder: 'Attribute name',
					supportsPreview: false,
					focusOnSetValue: true
				},
				//#endregion
				//#region _setOption
				_setOption: function(key: string, value: any)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let currentHtmlTag = widget.options.htmlTag;
					widget._super(key, value);
					switch (key)
					{
						case 'htmlTag':
							if (value.TagName !== currentHtmlTag.TagName)
								widget.build(true);
							if (widget.options.supportsPreview)
								element.find('.tagPreview').tagPreview('option', key, value);
							break;
						case 'styleTagContents':
							if (widget.options.supportsPreview)
								element.find('.tagPreview').tagPreview('option', key, value);
							break;
					}
				},
				//#endregion

				//#region _create
				_create:							function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					if (!options.htmlTag)
						throw new Error();

					options.configuration = options.htmlTag.GetItemConfigs('');
					if (!options.saveValueTest)
						options.saveValueTest = function(name)
						{
							if (name.startsWith('cke') || name.startsWith('data-cke'))
								return true;
							return false;
						};

					widget._super();

					element.addClass('tagAttributesEditor');
					if (options.supportsPreview)
					{
						let tagPreview = $('<div>').tagPreview({
							htmlTag: options.htmlTag,
							attributes: null,
							styleTagContents : options.styleTagContents
						});

						element.append(tagPreview);
						element.on('update', function(evt)
						{
							let attributes = widget.getVisibleProperties();
							element.find('.tagPreview').tagPreview('option', 'attributes', attributes);
						});
					}
				},
				//#endregion
				//#region setValue
				/**
				Value must be a StringDictionary<any>, where names are legal property names, case sensitive.
				*/
				setValue: function(value: StringDictionary<any>)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let promise = widget._super(value);
					if (widget.options.supportsPreview)
						promise.done(function()
						{
							let attributes = widget.getVisibleProperties();
							element.find('.tagPreview').tagPreview('option', 'attributes', attributes);
						});

					return promise;
				},
				//#endregion
			}
		);

		/**
			A specialized group that collects name/value pairs where the name is not known in advance.
			It adds a row each time an existing row gets a name, and no empty rows exist.
			It is built around propertiesEditorCustomPropertiesGroup.
		*/
		export class AttributesCustomPropertyGroupConfig extends PropertiesEditor.CustomPropertyGroupConfig
		{
			constructor (namesToIgnore: Array<string> = [])
			{
				super('Additional attributes', 'https://www.google.com/search?q=[[name]]&as_sitesearch=https://www.w3schools.com/tags/', namesToIgnore);
				this.NamesToIgnore.push('style');
			}
		}

		const numberOfClassNamesPermitted = 3;

		export class CssClassNamePropertyItemConfig extends PropertiesEditor.BaseSingleValuePropertyItemConfig
		{
			constructor()
			{
				super('class', '', 'Specifies one or more class names for an element.', 
					'https://www.w3schools.com/tags/att_global_class.asp');
			}


			/**
			 * Creates the editor used by this style type.
			 */
			public CreateEditor(containingTR: JQuery, editorOptions: Options)
			{
				let self = this;
				let valueContainer = $('<td>').addClass('propertyValueContainer').addClass('classNameAttribute');
				for (let i = 0; i < numberOfClassNamesPermitted; i++)
				{
					let choices = null;
					if (editorOptions.styleTagContents)
						choices = editorOptions.styleTagContents.GetUniqueNormalClassNames(editorOptions.htmlTag.TagName);
					let valueHost = $('<div>').addClass('singleClassName')
						.combobox({
							choices: choices,
							label : 'class',
							placeholder : 'Class name ' + (i + 1).toString(),
							trim : true,
							showMatchesOnly : false,
							required : false
						});
					valueContainer.append(valueHost);
					valueHost.on('focus', function()
						{
							valueHost.trigger('updateDocumentation', self);
						});

				}
				containingTR.append(valueContainer);
			}

			protected createEditorElement(element: JQuery, editorOptions: Options)
			{
				// not used
			}

			/**
				Gets the value from the editor hosted by element.
			*/
			public GetValue(containingTR: JQuery, editorOptions: Options): any
			{
				let combined = '';
				containingTR.find('.singleClassName').each((i, elem)=>
				{
					let value = $(elem).val();
					if (!Object.isNullUndefinedOrWhitespace(value))
						combined += value + ' ';
				});
				return combined.trim();
			}

			/**
				Sets the value into the editor hosted by element.
			*/
			public SetValue(value: any, containingTR: JQuery, editorOptions: Options): void
			{
				let combined = <string>value;
				let names = combined.compressWhitespace().split(' ');
				containingTR.find('.singleClassName').each((i, elem)=>
				{
					let item = _.defaultTo(names[i], '');
					$(elem).val(item);
				});
			}
		}
		
		export class SrcFromImageLibraryPropertyItemConfig extends PropertiesEditor.TextPropertyItemConfig
		{
			constructor()
			{
				super('src', 'URL into the Image Library', 'Specifies the URL to the image from the Image Library.', 
					'', '');
				this.Required = true;
				this._legalImageDomain = Images.ValidImageDomain();
			}

			private _legalImageDomain: string;
			private _imageLibraryToken = '[Image Library]';

			protected createEditorElement(element: JQuery, editorOptions: Options)
			{
				function changeImage(url: string, mgr: ImageLibraryUtilities.ImageUrlManager)
				{
					mgr.ChangeImage(url)
					.done(updateWithValidUrl);
				}
				function updateWithValidUrl(newUrl: string)
				{
					newUrl = newUrl.replace(self._legalImageDomain, self._imageLibraryToken);
					element.val(newUrl);
					button.removeClass('error');
					errorMessage.empty();
					Errors.clear(element);
					element.trigger('update');
				}
				let self = this;
				super.createEditorElement(element, editorOptions);
				element.paragraph('option', 'required', false);
				element.paragraph('disable', 'true');	// never directly editable
				let button = $('<button>').addClass('imageUrl').text('Change image');
				button.on('click', function()
				{
					let mgr = new ImageLibraryUtilities.ImageUrlManager(editorOptions.pageState().applicationId);
					let url = element.val();
					url = url.replace(self._imageLibraryToken, self._legalImageDomain);
					mgr.ValidateUrl(url)
					.done(function()
						{
							changeImage(url, mgr);
						})
					.fail(function(errorCode)
						{
							switch (errorCode)
							{
								case 3:	// required
									changeImage(url, mgr);
									break;
								case 1:	// outside of the library. Attempt to resolve it
									mgr.ResolveExternalUrl(url)
									.done(updateWithValidUrl)
									.fail(function()
										{
											changeImage(url, mgr);
										});
									break;
								case 2: // inside the library, but could not load. User should supply another
									changeImage(url, mgr);
									break;
							}
						});

				});
				element.after(button);
				let errorMessage = $('<div>').addClass('errorMessage');
				button.after(errorMessage);
			}
			protected PrepareOptions(options: Widget.Paragraph.Options)
			{
				super.PrepareOptions(options);
				options.required = false;
				options.readonly = true;
			}

			public GetValue(containingTR: JQuery, editorOptions: Options): any
			{
				let value = <string>super.GetValue(containingTR, editorOptions);
				value = value.replace(this._imageLibraryToken, this._legalImageDomain);
				return value;
			}

			public SetValue(value: any, containingTR: JQuery, editorOptions: Options): void
			{
				let self = this;
				super.SetValue(value, containingTR, editorOptions);
				let element = containingTR.find('[name=propertyValue]');
				let button = containingTR.find('.imageUrl');
				let errorMessage = containingTR.find('.errorMessage');
				let url = <string> value;
				let mgr = new ImageLibraryUtilities.ImageUrlManager(editorOptions.pageState().applicationId);
				mgr.ValidateUrl(url)
				.done(function()
					{
						url = url.replace(self._legalImageDomain, self._imageLibraryToken);
						element.val(url);
						button.removeClass('error');
						Errors.clear(element);
						errorMessage.empty();
					})
				.fail(function(errorCode: number)
					{
						button.addClass('error');
						let message = '';
						switch (errorCode)
						{
							case 1:
								message = 'The current URL points to an image is outside of the Image Library. Please choose an image from the Image Library.';
								break;
							case 2:
								message = 'The current URL does not load an image. Please choose another image from our Image Library.';
								break;
							case 3:
								message = 'This field requires a value.';
								break;
						}
						Errors.set(element, message, 'error');
						errorMessage.text(message);
					});
			}
		}

		export class HrefFromLinkLibraryPropertyItemConfig extends PropertiesEditor.BaseSingleValuePropertyItemConfig
		{
			constructor()
			{
				super('href', 'URL', 'Specifies the URL of the page the link goes to.',
					'https://www.w3schools.com/tags/att_a_href.asp');
				this.Required = true;
			}

			protected createEditorElement(element: JQuery, editorOptions: Options)
			{
				let self = this;
				let options = <Widget.PromptList.Options>{};
				this.PrepareOptions(options);
				options.pageState = editorOptions.pageState;
				element.promptList(options);
				element.on('focus', function()
					{
						element.trigger('updateDocumentation', self);
					});

			}
			protected PrepareOptions(options: Widget.PromptList.Options)
			{
				options.label = this.Name;
				options.placeholder = !_.isNil(this.Watermark) ? this.Watermark : 'Value';
				options.trim = true;
				options.required = this.Required;
				options.alternation= true;
				options.constant= false;
				options.parameter= true;
				options.promptBuilder= false;
				options.schedule= false;
				options.synthesized= false;
				options.variable= true;
				options.tabAfterClickToClose=	false;
				options.markable=	false;
				options.multiline=	false;
				options.dynamicContent=	true;
			}

			public GetValue(containingTR: JQuery, editorOptions: Options): any
			{
				let promptList: PromptLists.PromptList = containingTR.find('[name=propertyValue]').val();
				let url = HTMLEditor.promptListToText(promptList);
				return url;
			}

			public SetValue(value: any, containingTR: JQuery, editorOptions: Options): void
			{
				let self = this;
				let url = <string>value;
				let promptList = HTMLEditor.textToPromptList(_.defaultTo(url, ''));
				containingTR.find('[name=propertyValue]').val(<any>promptList);
			}
		}
	} // end namespace Attributes

	/**
	 * Widget based on PropertyHost designed to contain a TagAttributesEditor
	 */
	export namespace TagAttributesPropertyHost
	{
		export interface Options extends Widget.PropertiesEditor.PropertyHost.Options
		{
			config: TagAttributesPropertyItemConfig,
			editorOptions: PropertiesEditor.Options,
		}

		export interface Widget	extends Widget.PropertiesEditor.PropertyHost.Widget
		{
			options: Options;
		}

		$.widget
		(	'eliza.propertiesEditorTagAttributesPropertyHost',
			$.eliza.propertiesEditorPropertyHost,
			<Widget>
			{
				//#region options
				options:
				<Options>
				{
					config: null,
					editorOptions: null
				},
				//#endregion
				//#region _create
				_create:							function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;

					widget._super();

					element
					.addClass('propertiesEditorTagAttributesPropertyHost');
					element.append($('<div>').tagAttributesEditor({
						editorOptions: options.editorOptions,
						pageState: options.editorOptions.pageState,
						htmlTag: (<TagEditor.Options>options.editorOptions).htmlTag,
						styleTagContents: (<TagEditor.Options>options.editorOptions).styleTagContents,
						supportsPreview: false,
						showCommandHeader: false,
						showDocumentation: false,
						showProtection: false,
					}));

				},
				//#endregion
				//#region getValue
				/**
				The name and value can be an empty string or null. Either indicates
				the value is not being used.
				*/
				getValue: function() : Widget.PropertiesEditor.INameValue
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					return {
						name: widget.options.config.Name,
						value: element.find('>.tagAttributesEditor').val()
					};
				},
				//#endregion
				//#region setValue
				/**
				Value must be INameValue. It cannot be null.
				*/
				setValue:function(value: Widget.PropertiesEditor.INameValue): JQueryPromise<void>
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					return element.find('>.tagAttributesEditor').tagAttributesEditor('setValue', value.value);
				},
				//#endregion
				//#region clear
				clear: function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					element.find('>.tagAttributesEditor').tagAttributesEditor('clear');
				}
				//#endregion

			}
		);

		/**
		 * A PropertyItem that holds a full attributes property, whose value is a StringDictionary<any>.
		 */
		export class TagAttributesPropertyItemConfig extends Widget.PropertiesEditor.BasePropertyItemConfig
		{
			constructor()
			{
				super('Attributes',	'The HTML tag attributes.', '');
			}

			public CreateWidget(containingTR: JQuery, editorOptions: PropertiesEditor.Options)
			{
				containingTR.propertiesEditorTagAttributesPropertyHost({
					config: this,
					editorOptions: editorOptions,
				});
			}

/*
			constructor(attributesItemConfigs: Array<Widget.PropertiesEditor.IPropertyItemConfig>)
			{
				super('attributes',
					'The HTML tag attributes.',
					'');
				this.AttributesItemConfigs = _.defaultTo(attributesItemConfigs, []);
			}

			public CreateWidget(containingTR: JQuery, editorOptions: PropertiesEditor.Options)
			{
				containingTR.propertiesEditorTagAttributesPropertyHost({
					config: this,
					editorOptions: editorOptions
				});
			}

			public AttributesItemConfigs: Array<Widget.PropertiesEditor.IPropertyItemConfig>;
*/
		}

	}

	export namespace Preview
	{
/**
		TagEditor widget provides a preview for the attributes of a single HTML tag.
		Its configuration is determined by IHtmlTag objects while its data is a StringDictionary<any>,
		with values for the class, style, and remaining attributes.

		Options:
		* attributes - A StringDictionary<any> that contains the attribute name value pairs to apply to the HTML.
	*/
		export interface Options
		{
			htmlTag: HTMLTags.IHtmlTag,
			attributes: StringDictionary<any>,
			styleTagContents?: StyleUtilities.StyleTagContents
		}

		export interface Widget	 extends JQueryUI.WidgetInstance
		{
			options: Options;
			refresh(): void;

			_refreshPreview(): void;
			_refreshVisualHtml(): void;
			_styleTagSource: string;
		}

		$.widget
		(	'eliza.tagPreview',
			<Widget>
			{
				_styleTagSource: null,
				//#region options
				options:
				<Options>
				{
					htmlTag: null,
					attributes: null,
					styleTagContents: null
				},
				//#endregion
				//#region _setOption
				_setOption: function(key: string, value: any)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					widget._super(key, value);
					switch (key)
					{
						case 'attributes':
						case 'htmlTag':
							widget.refresh();
							break;
						case 'styleTagContents':
							widget._styleTagSource = null;
							widget.refresh();
							break;
					}
				},
				//#endregion

				//#region _create
				_create:							function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;

					widget._super();

					element.addClass('tagPreview');
					let visual = $('<div>').addClass('visualHtml');
					element.append(visual);
					let preview = $('<div>').addClass('preview');
					element.append(preview);

					widget.refresh();

				},
				//#endregion
				//#region refresh
				refresh: function()
				{
					let widget	= <Widget>this;
					widget._refreshPreview();
					widget._refreshVisualHtml();
				},

				//#endregion
				//#region refresh
				_refreshPreview: function()
				{
					const lorem = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';
					const smalllorem = 'Lorem ipsum dolor sit amet.';
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;

					let preview = element.children('.preview');
					preview.empty();
					if (!options.htmlTag)
						return;

					let previewHtml = options.htmlTag.GetTagPreview(options.attributes);
					previewHtml = previewHtml.replace('[[text]]', lorem).replace('[[smalltext]]', smalllorem);

					if (options.styleTagContents && !widget._styleTagSource)
						widget._styleTagSource = options.styleTagContents.Source(false);

					let html = "<!DOCTYPE HTML PUBLIC '-//W3C//DTD HTML 4.01 Transitional//EN' 'http://www.w3.org/TR/html4/loose.dtd'>"; // not !DOCTYPE for HTML 5 due to email requiremenst
					html += '<head><title></title><style>';
					//!!!PENDING: Insert style sheet classes
					if (widget._styleTagSource)
						html += widget._styleTagSource;
					html += '</style></head><body style="margin:0;font-family: san-serif;font-size:10pt; background-color: white; border-style: none;padding:0;">';
					html += previewHtml + '</body></html>';

					let container = $('<iframe>').addClass('contentToShowIFrame');
					container.attr('srcdoc', html);	// attr applies html encoding for single and double quotes

					preview.append(container);
				},
				//#endregion
				//#region refresh
				_refreshVisualHtml: function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					let visualHtml = element.children('.visualHtml');
					visualHtml.empty();
					if (!options.htmlTag)
						return;
					let html = options.htmlTag.GetFormattedElement(options.attributes, false);
					visualHtml.html(html);
				},
				//#endregion

			}
		);
	}

}



interface JQueryElizaNamespace
{
	tagEditor(options?: Widget.TagEditor.Options, element?: JQuery): Widget.TagEditor.Widget;
}

interface JQuery
{
	tagEditor(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	tagAttributesEditor(options?: Widget.TagEditor.Attributes.Options, element?: JQuery): Widget.TagEditor.Attributes.Widget;
}

interface JQuery
{
	tagAttributesEditor(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	propertiesEditorTagAttributesPropertyHost(options?: Widget.TagEditor.TagAttributesPropertyHost.Options, element?: JQuery): Widget.TagEditor.TagAttributesPropertyHost.Widget;
}

interface JQuery
{
	propertiesEditorTagAttributesPropertyHost(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	tagPreview(options?: Widget.TagEditor.Preview.Options, element?: JQuery): Widget.TagEditor.Preview.Widget;
}

interface JQuery
{
	tagPreview(...args: any[]):		any;
}

