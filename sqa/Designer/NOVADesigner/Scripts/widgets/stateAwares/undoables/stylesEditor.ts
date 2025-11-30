namespace Widget.StylesEditor
{
/**
	This file contains numerous Typescript Classes that support the StylesEditor Widget.
	See below the widget itself.
*/


/**
	StylesEditor widget knows how to edit a StringDictionary<string> hosting style names and their values. 
	It has predefined fields for the style names used by HED. It allows adding custom style names and values too. 
	Its design groups related fields. Those groups will be collapsable, and will be collapsed automatically if the group has no data yet.
	There is a preview of the current styles which offers several presentations, because styles vary in how they work
	depending on the context. Examples: Text in a <span> tag, text in a <div> tag, <div> containing a <span> tag.

	Data:
	* The StringDictionary<string> contains style names, in their native name (case sensitive) as the keys.
	  Since many style names have dashes, like 'font-style', use the syntax dictionary[name] instead of dictionary.name
	  to reference them.
	* The values of the StringDictionary are the values associated with the styles. If the value is 
	  the empty string, null or undefined, it means the style name is not in use.
	* Use getValue and setValues functions to communicate the data with the caller.

	Configuration:
	There are classes used to describe the groups and style names to be shown by this style editor.
	These are supplied in the Options.configuration property.
	* BaseStyleItemConfig - Base class for any style name configuration. Subclasses define how the value is edited.
	* TextStyleItemConfig - Defines a style that allows free-form text entry for its value.
	* BaseListStyleItemConfig - Base class for styles that offer picklists. It hosts the choices and has a way to 
		allow user customization of the list through the Options.customizedStyleValues property.
	* DropdownStyleItemConfig - Defines a style that requires a value from a picklist. The choices are assigned in this configuration.
	* ComboboxStyleItemConfig - Defines a style that allows text entry and is supported by a picklist. The choices are assigned
							in this configuration.
	* MeasurementStyleItemConfig - Defines a style that handles a single measurement, with number followed by 'px', 'pt', 'em', etc. 
							Examples: 100%, 2px.
	* RectangleStyleItemConfig - Defines a style that handles 4 measurements to apply to the sides of a rectangle.
							Each is a number followed by 'px', 'pt', 'em', etc. It also permits 1 measurement for all the sides
							the same, 2 measurements for top/bottom, left/right.
	* ColorStyleItemConfig - Defines a style that handles a single color value.
	* CustomStyleItemConfig - Not used as part of configuration. Instead, this is used to add style names that are not in the configuration.
							These styles still have name and values, but don't have any special editors or validation.
	* StyleGroupConfig - Defines a group name that contains a list of StyleItemConfigs. Any array of StyleGroupConfigs
							is used in the Options.configuration as the template for how this editor is configured.

	Supporting Widgets:
	* stylesEditorRow - Widget that handles a single name/value pair with an associated StyleItemConfig.
		It establishes the HTML and data handling that includes showing the name, supplying the editor for the value,
		and getting and setting the name/value. 
		It's value is an object of {name: name, value: value}. When value is null, it means the style is not used.
 		It can handle making the name editable.
	* stylesEditorGroup - Widget that supplies a group title and a list of stylesEditorRows associated with the group.
		It has an associated StyleGroupConfig.
		It's value is a StringDictionary<string> of all available styles; it extracts those specific to its group.

*/
	export interface Options extends Widget.Undoable.Options
	{
		/**
		Required. Configures the editor with the desired style groups and style items.
		It does not include a group for any CustomStyleItemConfigs. That is added by the editor.
		*/
		configuration:			Array<StyleGroupConfig>;
		/**
		Supplies overrides for the choices offered by individual BaseListStyleItemConfig items.
		Names of this StringDictionary are the style names, exactly as defined in CSS, case sensitive.
		Values are arrays of choices to be used INSTEAD of those in the BaseListStyleItemConfig.
		*/
		customizedStyleValues?:	StringDictionary<Array<string>>;

		/**
		Name for the title to the group of CustomStyleItemConfig styles.
		*/
		customStylesGroupTitle?: string;

		// these options are used by the editorPreview widget
		defaultTag?: string;
		blends?: StringDictionary<StyleUtilities.CssClassDefinition>;
		tagPatterns?: StringDictionary<string>;
		recent?: Array<string>;

	}

	export interface Widget		extends Widget.Undoable.Widget
	{
		options:								Options;

		updateDocumentation(config: BaseStyleItemConfig):	void;
		build(keepValues: boolean): void;
	}

	$.widget
	(	'eliza.stylesEditor',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				configuration:			null,
				customizedStyleValues:	null,
				customStylesGroupTitle: 'Custom',
				defaultTag: null,
				blends: null,
				tagPatterns: null,
				recent: null
			},
			//#endregion
			//#region _setOption
			_setOption: function(key: string, value: any)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				switch (key)
				{
					case 'defaultTag':
					case 'tagPatterns':
					case 'blends':
					case 'recent':
						element.find('.stylesPreview').stylesPreview('option', key, value);
						break;
				}
				widget._super(key, value);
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
				.addClass('stylesEditor')
				;
				let editorContainer = $('<div>').addClass('editorContainer');
				element.append(editorContainer);
				let scrollingRegion = $('<div>').addClass('scrollingRegion');
				editorContainer.append(scrollingRegion);
				widget.build(false);
				editorContainer.append($('<div>').addClass('documentation'));
				editorContainer.on('updateDocumentation', function(evt, config: BaseStyleItemConfig)
					{
						widget.updateDocumentation(config);
					});
				let stylesPreview = $('<div>').stylesPreview({
					defaultTag: options.defaultTag,
					blends: options.blends,
					recent: options.recent
				});
				if (options.tagPatterns)
					stylesPreview.stylesPreview('options', 'tagPatterns', options.tagPatterns);

				element.append(stylesPreview);
				editorContainer.on('update', function()
				{
					var styles = widget.getValue();
					element.find('.stylesPreview').stylesPreview('option', 'styles', styles);
				});
			},
			//#endregion
			//#region build
			/**
				Populates the editor with the options.configuration.
				@param keepValues - when true, keep the existing values.
			*/
			build:	function(keepValues: boolean)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;

				let saved: any;

				let scrollingRegion = element.find('.scrollingRegion');
				if (keepValues)
					saved = widget.getValue();
				scrollingRegion.empty();

				for (var i = 0; i < options.configuration.length; i++)
				{
					let group = $('<div>');
					group.stylesEditorGroup({
						config: options.configuration[i],
						editorOptions: options,
						startCollapsed: Cookies.get('stylesEditor_' + options.configuration[i].Name + '_startCollapsed') === 'true'
					});
					scrollingRegion.append(group);
				}
				let group = $('<div>');
				group.stylesEditorCustomGroup({
					config: new StyleGroupConfig('Custom', []),
					editorOptions: options,
					startCollapsed: Cookies.get('stylesEditor_Custom_startCollapsed') === 'true'
				});
				scrollingRegion.append(group);

				if (keepValues)
					widget.setValue(saved);

			},
			//#endregion
			//#region getValue
			/**
			Value will be a StringDictionary<string> with only properties of styles that have values.
			*/
			getValue:									function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let allStyles = <StringDictionary<string>>{ };
				element.find('.stylesEditorGroup').each((index: number, element: Element)=> {
					var groupStyles = <StringDictionary<string>>$(element).val();
					allStyles = $.extend(allStyles, groupStyles);
				});
				return allStyles;
			},
			//#endregion
			//#region setValue
			/**
			Value must be a StringDictionary<string>, where names are legal style names.
			*/
			setValue:									function(value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				if (typeof value !== 'object')
					throw new Error('Value must be an object');

				let allStyles = <StringDictionary<string>>value;
				return $.Deferred<void>(function(defer)
				{
					element.find('.stylesEditorGroup').each((index: number, element: Element)=> {
						$(element).val(<any>allStyles);
					});
					defer.resolve();
				}).promise();
			},
			//#endregion
			//#region updateDocumentation
			updateDocumentation:	function(config: BaseStyleItemConfig)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let doc = element.find('.documentation');
				doc.empty();
				if (config)
				{
					let header = $('<div>');
					doc.append(header);
					header.append($('<span>').addClass('styleName').text(config.Name));
					let helpUrl = config.GetHelpUrl();
					if (helpUrl)
						header.append($('<span>').addClass('more').append($('<a>').attr('href', helpUrl).attr('target', '_blank').text('Learn more')));
					if (config.Description)
						doc.append($('<p>').addClass('content').html(config.Description));
				}
			}
			//#endregion
		}
	);

// ---- SUPPORTING WIDGETS ----------------------------------------------------
	/**
	 * Widget that handles a single name/value pair with an associated StyleItemConfig.
		It establishes the HTML and data handling that includes showing the name, supplying the editor for the value,
		and getting and setting the name/value. 
		It's value is an object of {name: name, value: value}. When value is null, it means the style is not used.
 		It can handle making the name editable.

		This widget expects to be a <tr> child of a <table> tag. The table has these columns:
		* error icon 
	    * style name
		* style value
		* style preview
	    * important marker
	 */
	export namespace Row
	{
		// Describes the data supported by getValue and setValue.
		export interface INameValue
		{
			name: string,
			value: string
		}

		export interface Options extends Widget.Undoable.Options
		{
			config: BaseStyleItemConfig,

		/**
			When true, the name field is editable. Defaults to false.
		*/
			editableName?: boolean,

			editorOptions: Widget.StylesEditor.Options
		}

		export interface Widget		extends Widget.Undoable.Widget
		{
			options:								Options;
			preview():								void;
		}

		$.widget
		(	'eliza.stylesEditorRow',
			$.eliza.undoable,
			<Widget>
			{
				//#region options
				options:
				<Options>
				{
					config: null,
					editableName: false,
					editorOptions: null
				},
				//#endregion
				//#region _create
				_create:							function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					if (element[0].tagName !== 'TR')
						throw new Error('Element must be a TR');

					widget._super();
					if (!options.config)
						throw new Error('Requires config option');
					if (!options.editorOptions)
						throw new Error('Requires editorOptions option');

					element
					.addClass('stylesEditorRow');

					element.append($('<td>').addClass('errorContainer').append($('<img>').attr('src', '../../Images/Errors/warning.png')));

					// style name's value is maintained in two ways. For editable, its in the paragraph widget.
					// For non-editable, it is the inner text of the hyperlink.
					let nameContainer = $('<td>').addClass('styleNameContainer');
					if (options.editableName)
					{
						let editableContainer = $('<div>').addClass('stylename');
						editableContainer.paragraph({
							placeholder: 'Style name',
							trim: true
						});
						editableContainer.val(options.config.Name);
						nameContainer.append(editableContainer);
						editableContainer.on('focus', function()
							{
								element.trigger('updateDocumentation', options.config);
							});
						editableContainer.on('update', function()
							{
								options.config.Name = editableContainer.val();
								element.trigger('updateDocumentation', options.config);

								let customRows = element.closest('.scrollingRegion').find('.stylesEditorRow:not([name])');
								let haveNames = 0;
								customRows.each(function(index, elem)
								{
									if (!Object.isNullUndefinedOrWhitespace($(elem).val().name))
										haveNames++;
								});
								if (haveNames === customRows.length)
								{
									element.trigger('addRow');
								}
							});
					}
					else
/*
						nameContainer.append($('<a>').addClass('stylename')
							.attr('href', options.config.HelpUrl)
							.attr('target', '_blank')
							.attr('tabindex', '-1')
							.text(options.config.Name));
*/
						nameContainer.append($('<span>').addClass('stylename')
							.text(options.config.Name));
					element.append(nameContainer);

					let valueContainer = $('<td>').addClass('styleValueContainer');
					let valueHost = $('<div name="styleValue">');
					valueContainer.append(valueHost);
					options.config.CreateEditor(valueHost, options.editorOptions);
					element.append(valueContainer);

					let previewContainer = $('<td>').addClass('previewContainer');
					options.config.CreatePreview(previewContainer, options.editorOptions);
					element.append(previewContainer);

				// !important parameter. Control's value is determined by the class on the inner div.
					let impContainer = $('<td>').addClass('importantContainer');
					let impNode =$('<div>').addClass('importantValue inactive')
						.attr('title', 'Adds or removes the !important rule. When added, this style overrides any others.')
						.html('&nbsp;')
						.on('click', function()
							{
								if (!impNode.hasClass('inactive'))
									impNode.toggleClass('important');
								element.trigger('update');
							});
					impContainer.append(impNode);
					element.append(impContainer);

					element.on('errorChange', function()
					{
						let errorHost = $(element).find('[errorID]');
						if (errorHost.length > 0)
							element.find('.errorContainer').addClass('error').attr('title', errorHost.attr('errorMessage'));
						else
							element.find('.errorContainer').removeClass('error').removeAttr('title');

					});
					element.on('update', function(evt)
					{
						let hasContent = !Object.isNullUndefinedOrWhitespace(element.find('[name=styleValue]').val());
						element.find('.importantValue').toggleClass('inactive', !hasContent);
						widget.preview();
					});
					element.on('click', function()
					{
						element.trigger('updateDocumentation', options.config);
					});

				},
				//#endregion
				//#region getValue
				/**
				Value implements INameValue.
				The name and value can be an empty string or null. Either indicates
				the value is not being used.
				*/
				getValue:									function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;

					let styleValue = <INameValue>{
						name: options.editableName ? element.find('.stylename').val() : options.config.Name,
						value: element.find('[name=styleValue]').val()
					};
					if (!Object.isNullUndefinedOrWhitespace(styleValue.value))
					{
						if (styleValue.value.endsWith(';'))
							styleValue.value = styleValue.value.substr(0, styleValue.value.length - 1);
						if (element.find('.important').length > 0)
							styleValue.value = styleValue.value + ' !important';
					}
					return styleValue;
				},
				//#endregion
				//#region setValue
				/**
				Value must be INameValue. It cannot be null.
				*/
				setValue:									function(value)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					if (!value || !value.name || !value.value)
						throw new Error('Value must implement INameValue');

					let typedValue = <INameValue>value;
					return $.Deferred<void>(function(defer)
					{
						element.find('.stylename').val(_.defaultTo(typedValue.name, String.empty));
						let styleValue = _.defaultTo(typedValue.value, String.empty);
						let important = styleValue.trim().endsWith('!important');
						styleValue = styleValue.replace('!important', '');

						element.find('[name=styleValue]').val(styleValue);

						let impCont = element.find('.importantValue');
						if (Object.isNullUndefinedOrWhitespace(styleValue))
							impCont.removeClass('important').addClass('inactive');
						else
							impCont.removeClass('inactive').toggleClass('important', important);
						widget.preview();
						defer.resolve();
					}).promise();
				},
				//#endregion

				//#region preview
				preview:	function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					let previewContainer = element.find('.previewContainer');
					let styleValue = element.find('[name=styleValue]').val();
					options.config.RefreshPreview(previewContainer, styleValue);
				}
				//#endregion
			}
		);

	}
	/**
	 * Widget that supplies a group title and a list of stylesEditorRows associated with the group.
		It has an associated StyleGroupConfig.
		It's value is a StringDictionary<string> of all available styles; it extracts those specific to its group.

		This structure has two general areas:
		* header, a <div> with the group name
		* rows, a <div> that hosts a table of StylesEditorRows.
	 */
	export namespace Group
	{
		export interface Options extends Widget.Undoable.Options
		{
			config: StyleGroupConfig;
			editorOptions: Widget.StylesEditor.Options;
			startCollapsed: boolean;
		}

		export interface Widget		 extends Widget.Undoable.Widget
		{
			options:								Options;

			_refresh(items: Array<BaseStyleItemConfig>):	void;
		}

		$.widget
		(	'eliza.stylesEditorGroup',
			$.eliza.undoable,
			<Widget>
			{
				//#region options
				options:
				<Options>
				{
					config: null,
					editorOptions: null,
					startCollapsed: false,
				},
				//#endregion
				//#region _create
				_create:							function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;

					widget._super();

					if (!options.config)
						throw new Error('Requires config option');
					if (!options.editorOptions)
						throw new Error('Requires editorOptions option');

					element
					.addClass('stylesEditorGroup')
					;

					let header = $('<div>').addClass('header');
					header.append($('<div>').addClass('title').text(options.config.Name));
					let toggle = $('<div>').addClass('toggle')
						.attr('title', options.startCollapsed ? 'Expand' : 'Collapse')
						.html(options.startCollapsed ? '6' : '5');	// 5 and 6 are triangles in webdings
					header.append(toggle);
					element.append(header);
					let tableContainer = $('<div>').addClass('tableContainer');
					element.append(tableContainer);
					let table = $('<table>').addClass('stylesEditorRows');
					tableContainer.append(table);
					widget._refresh(options.config.Items);
					header.on('click', function()
					{
						tableContainer.slideToggle(750, function(){
							let collapsed = toggle.text() === '6';
							toggle.attr('title', collapsed ? 'Collapse' : 'Expand').text(collapsed ? '5' : '6');
							Cookies.add('stylesEditor_' + options.config.Name + '_startCollapsed', (!collapsed).toString());
						});
					});
					if (options.startCollapsed)
						tableContainer.hide();
				},
				//#endregion
				_refresh: function(items: Array<BaseStyleItemConfig>)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					let table = element.find('.stylesEditorRows');
					table.empty();
					for (var i = 0; i < items.length; i++)
					{
						var item = items[i];
						let tr = $('<tr>').attr('name', item.Name);
						table.append(tr);
						tr.stylesEditorRow({
							config: item,
							editorOptions: options.editorOptions
						});
					}
				},

				//#region getValue
				/**
				Value will be a StringDictionary<string> with only properties of styles that have values.
				*/
				getValue:									function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;

					let value = <StringDictionary<string>>{ };
					element.find('.stylesEditorRow').each((index: number, element: Element)=> {
						var nameValue = <Widget.StylesEditor.Row.INameValue>$(element).val();
						if (nameValue && nameValue.name && !Object.isNullUndefinedOrEmpty(nameValue.value))
							value[nameValue.name] = nameValue.value;
					});
					return value;
				},
				//#endregion
				//#region setValue
				/**
				Value must be a StringDictionary<string>, where names are legal style names,
				but don't have to be style names of this group.
				*/
				setValue:									function(value)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					if (typeof value !== 'object')
						throw new Error('Value must be an object');

					let typedValue = <StringDictionary<string>>value;
					return $.Deferred<void>(function(defer)
					{
						for (var name in typedValue)
						{
							let tr = element.find(`.stylesEditorRow[name=${name}]`);
							if (tr.length)
								tr.val(<any>{name: name, value: typedValue[name]});
						}
						defer.resolve();
					}).promise();
				},
				//#endregion
			}
		);
	}

	/**
	 * Widget based for the Custom Group. 
	   It does not have a StyleGroupConfig passed in. Style names are editable.
	 */
	export namespace CustomGroup
	{
		export interface Options extends Widget.StylesEditor.Group.Options
		{
		}

		export interface Widget		 extends Widget.StylesEditor.Group.Widget
		{
			options:								Options;
			addRow(initialName:string):								JQuery;
		}

		$.widget
		(	'eliza.stylesEditorCustomGroup',
			$.eliza.stylesEditorGroup,
			<Widget>
			{
				//#region options
				options:
				<Options>
				{
				},
				//#endregion
				//#region _create
				_create:							function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;

					widget._super();

					element.on('addRow', function()
					{
						widget.addRow('');
					});
				},
				//#endregion
				_refresh: function(items: Array<BaseStyleItemConfig>)
				{
					// data does not come from items. It comes from setValue.
				},

				//#region getValue
				/**
				Value will be a StringDictionary<string> with only properties of styles that have values.
				*/
				getValue:									function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;

					let value = <StringDictionary<string>>{ };
					element.find('.stylesEditorRow').each((index: number, element: Element)=> {
						var nameValue = <Widget.StylesEditor.Row.INameValue>$(element).val();
						if (nameValue && nameValue.name && !Object.isNullUndefinedOrEmpty(nameValue.value))
							value[nameValue.name] = nameValue.value;
					});
					return value;
				},
				//#endregion
				//#region setValue
				/**
				Creates StylesEditorRows for any style name not already defined elsewhere.
				*/
				setValue:									function(value)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					if (typeof value !== 'object')
						throw new Error('Value must be an object');

					let typedValue = <StringDictionary<string>>value;
					return $.Deferred<void>(function(defer)
					{
						let stylesEditor = element.closest('.scrollingRegion');
						let table = element.find('.stylesEditorRows');
						table.empty();

						for (var name in typedValue)
						{
							let existing = stylesEditor.find(`.stylesEditorRow[name=${name}]`);
							if (existing.length === 0)
							{
								let tr = widget.addRow(name);

								tr.val(<any>{name: name, value: typedValue[name]});
							}
						}
						// additional row
						widget.addRow('');

						defer.resolve();
					}).promise();
				},
				//#endregion
				//#region addRow
				addRow:	function(initialName:string)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					let tr = $('<tr>');	// custom rows will not use the name attribute.
					element.find('.stylesEditorRows').append(tr);
					tr.stylesEditorRow({
						config: new CustomStyleItemConfig(initialName),
						editorOptions: options.editorOptions,
						editableName: true
					});
					return tr;
				}
				//#endregion

			}
		);
	}

// ---- SUPPORTING CLASSES ----------------------------------------------------
	/**
		Base class for any style name configuration. Subclasses define how the value is edited.
	*/
	export abstract class BaseStyleItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, previewHTML?: string, previewStyleName?: string)
		{
			this.Name = name;
			this.Watermark = watermark;
			this.Description = description;
			this.HelpUrl = helpUrl;
			this.PreviewHTML = previewHTML;
			this.PreviewStyleName = previewStyleName;
		}

		/**
		Style name in its CSS name syntax, case sensitive.
		Required.
		*/
		public Name: string;

		/**
		Shown in an empty textbox as a guide.
		*/
		public Watermark: string;

		/**
		Show in the description field to help the user understand this style.
		Supports HTML.
		*/
		public Description: string;

		/**
		URL to a public facing description, usually in W3Schools.
		*/
		public HelpUrl: string;

		/**
		If supplied, the row will include a div to preview the value.
		This HTML must be wrapped in an HTML tag and that tag will
		get its style attribute modified to reflect the current value.
		For example:
		'<div style='width:15px;'>&nbsp;</div>

		*/
		public PreviewHTML: string;

		/**
		Works together with PreviewHTML. It helps determine the name
		of the style added to the preview HTML's style attribute to show the style value.
		If not assigned, Name is used for that style name.
		*/
		public PreviewStyleName: string;

		/**
		 * Creates the editor used by this style type.
		 */
		public abstract CreateEditor(element: JQuery, editorOptions: Options);

		/**
		 * Creates the preview content on the element supplied.
		   Defaults to using PreviewHTML.
		 * @param element
		 * @param editorOptions
		 */
		public CreatePreview(element: JQuery, editorOptions: Options)
		{
			if (this.PreviewHTML)
				element.append(this.PreviewHTML);
			else
				element.html('&nbsp;');

		}

		/**
		 * Updates the preview based on the style.
		 * @param previewContainer
		 * @param styleValue - If null or empty string, the style is off.
		 */
		public RefreshPreview(previewContainer: JQuery, styleValue: string)
		{
			if (this.PreviewHTML)
			{
				let preview = previewContainer.children().first();
				let styleName = _.defaultTo(this.PreviewStyleName, this.Name);
				if (Object.isNullUndefinedOrWhitespace(styleValue))
					preview.css(styleName, "");
				else
					preview.css(styleName, styleValue);
			}

		}

		public GetHelpUrl(): string
		{
			return this.HelpUrl;
		}
	}

	/** 
	Defines a style that allows free-form text entry for its value.
	Uses the paragraph widget as the editor.
	*/
	export abstract class BaseTextStyleItemConfig extends BaseStyleItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, validationPattern: string, previewHTML?: string, previewStyleName?: string)
		{
			super(name, watermark, description, helpUrl, previewHTML, previewStyleName);
			this.ValidationPattern = validationPattern;
		}

		/**
		Regular expression for validating the text.
		*/
		public ValidationPattern: string;

		/**
		Error message shown when validationPattern fails.
		It is always preceded by the style name: "{Name} {this property value}"
		*/
		public ValidationPatternMessage: string;

		public CreateEditor(element: JQuery, editorOptions: Options)
		{
			let options = {};
			this.PrepareOptions(options);
			element.paragraph(options);
			let self = this;
			element.on('focus', function()
				{
					element.trigger('updateDocumentation', self);
				});
		}

		/**
		 * Supplies the options passed into the create function of the widget
		   created by CreateEditor.
		 * @param options
		 */
		protected PrepareOptions(options: Widget.Paragraph.Options)
		{
			options.label = this.Name;
			options.placeholder = !_.isNil(this.Watermark) ? this.Watermark : 'Value';
			options.title = `Supply a value for the style ${this.Name}.`;
			options.trim = true;
			options.pattern = this.ValidationPattern;
			options.patternMessage = this.ValidationPatternMessage;

		}
	}

	/** 
	Defines a style that allows free-form text entry for its value.
	*/
	export class TextStyleItemConfig extends BaseTextStyleItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, validationPattern: string, previewHTML?: string, previewStyleName?: string)
		{
			super(name, watermark, description, helpUrl, validationPattern, previewHTML, previewStyleName);
		}

	}

	/** 
		Base class for styles that offer picklists. It hosts the choices and has a way to 
	 	allow user customization of the list through the Options.customizedStyleValues property.
	*/
	export abstract class BaseListStyleItemConfig extends BaseStyleItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, choices: Array<string>, previewHTML?: string, previewStyleName?: string)
		{
			super(name, watermark, description, helpUrl, previewHTML, previewStyleName);
			this.Choices = choices;
		}

		/**
		The values to show in a dropdown list.
		*/
		public Choices: Array<string>;

		public CreateEditor(element: JQuery, editorOptions: Options)
		{
			let options = <Widget.Dropdown.Options>{};
			this.PrepareOptions(options);
			options.choices = this.GetChoices(editorOptions);
			if (this.useCombobox)
				element.combobox(options);
			else
				element.dropdown(options);
			let self = this;
			element.on('focus', function()
				{
					element.trigger('updateDocumentation', self);
				});
		}

		protected PrepareOptions(options: Widget.Dropdown.Options)
		{
			options.label = this.Name;
			options.placeholder = !_.isNil(this.Watermark) ? this.Watermark : 'Value';
			options.title = `Supply a value for the style ${this.Name}.`;
			options.trim = true;
//			options.nullChoice = String.empty;
			options.showMatchesOnly = false;
		}

		/**
		 * Returns the final list of choices to show.
		   Uses this.Choices unless the editorOptions.customizedStyleValues offers alternatives.
		 * @param editorOptions
		 */
		protected GetChoices(editorOptions: Options) : Array<string>
		{
			if (editorOptions.customizedStyleValues && !_.isNil(editorOptions.customizedStyleValues[this.Name]))
				return editorOptions.customizedStyleValues[this.Name];
			return this.Choices;
		}

		protected useCombobox: boolean = true;

	}

	/** 
	Defines a style that requires a value from a picklist. The choices are assigned in this configuration.
	*/
	export class DropdownStyleItemConfig extends BaseListStyleItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, choices: Array<string>, previewHTML?: string, previewStyleName?: string)
		{
			super(name, watermark, description, helpUrl, choices, previewHTML, previewStyleName);
			this.useCombobox = false;
		}
		protected PrepareOptions(options: Widget.Dropdown.Options)
		{
			super.PrepareOptions(options);
			options.limitToChoices = true;
		}
	}

	/** 
		Defines a style that allows text entry and is supported by a picklist. The choices are assigned
		in this configuration.
	*/
	export class ComboboxStyleItemConfig extends BaseListStyleItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, choices: Array<string>, previewHTML?: string, previewStyleName?: string)
		{
			super(name, watermark, description, helpUrl, choices, previewHTML, previewStyleName);
		}

		protected PrepareOptions(options: Widget.Dropdown.Options)
		{
			super.PrepareOptions(options);
			options.limitToChoices = false;
		}

	}

	export const MeasurementStyleRegexPattern = "(\\d+(%|px|pt|em)|auto|inherit)";	// currently keeping this list limited to items used by HED for email...

	/** 
		Defines a style that handles a single measurement, with number followed by 'px', 'pt', 'em', etc. 
		Examples: 100%, 2px.
	*/
	export class MeasurementStyleItemConfig extends BaseTextStyleItemConfig
	{
		constructor(name: string, description: string, helpUrl: string, previewHTML?: string, previewStyleName?: string)
		{
			super(name, null, description, helpUrl, null, previewHTML, previewStyleName);
			this.Watermark = 'Measurement';
			this.ValidationPattern = MeasurementStyleRegexPattern;
			this.Description += '<br />Enter a number followed by <em>px</em> <em>pt</em> <em>em</em> or <em>%</em>.<br />Examples: 1px, 10pt, 1.5em, 50%';
		}

	}

	/**
		Defines a style that handles 4 measurements to apply to the sides of a rectangle.
		Each is a number followed by 'px', 'pt', 'em', etc. It also permits 1 measurement for all the sides
		the same, 2 measurements for top/bottom, left/right.
	*/
	export class RectangleStyleItemConfig extends BaseTextStyleItemConfig
	{
		constructor(name: string, description: string, helpUrl: string, previewHTML?: string, previewStyleName?: string)
		{
			super(name, null, description, helpUrl, null, previewHTML, previewStyleName);
			this.Watermark = 'top right bottom left';
			this.ValidationPattern = MeasurementStyleRegexPattern + "(\\s" + MeasurementStyleRegexPattern + "(\\s" + MeasurementStyleRegexPattern + "\\s" + MeasurementStyleRegexPattern + ")?)?";
			this.Description += '<br />For all sides using the same value, enter one value.<br />When using separate sides, values are in this order:<br /><em>top right bottom left</em> or <em>top/bottom left/right</em>.' + 
				'<br />Each value is a number followed by <em>px</em> <em>pt</em> <em>em</em> or <em>%</em>.<br />Examples: 1px, 10pt, 1.5em, 50%';
		}

	}

	/**
		Defines a style that handles a single color value.
	*/
	export class ColorStyleItemConfig extends ComboboxStyleItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string)
		{
			super(name, watermark, description, helpUrl, null, 
				'<div style="width:15px;height:15px;border: 1px solid black;">&nbsp;</div>',
				'background-color');
			this.Choices = ["white", "lightgray", "gray", "darkgray", "black", 
            "aliceblue",
            "antiquewhite",
            "aqua",
            "aquamarine",
            "azure",
            "beige",
            "bisque",
 //           "black",
            "blanchedalmond",
            "blue",
            "blueviolet",
            "brown",
            "burlywood",
            "cadetblue",
            "chartreuse",
            "chocolate",
            "coral",
            "cornflowerblue",
            "cornsilk",
            "crimson",
            "cyan",
            "darkblue",
            "darkcyan",
            "darkgoldenrod",
//            "darkgray",
            "darkgreen",
            "darkkhaki",
            "darkmagenta",
            "darkolivegreen",
            "darkorange",
            "darkorchid",
            "darkred",
            "darksalmon",
            "darkseagreen",
            "darkslateblue",
            "darkslategray",
            "darkturquoise",
            "darkviolet",
            "deeppink",
            "deepskyblue",
            "dimgray",
            "dodgerblue",
            "firebrick",
            "floralwhite",
            "forestgreen",
            "fuchsia",
            "gainsboro",
            "ghostwhite",
            "gold",
            "goldenrod",
//            "gray",
            "green",
            "greenyellow",
            "honeydew",
            "hotpink",
            "indianred",
            "indigo",
            "ivory",
            "khaki",
            "lavender",
            "lavenderblush",
            "lawngreen",
            "lemonchiffon",
            "lightblue",
            "lightcoral",
            "lightcyan",
            "lightgoldenrodyellow",
//            "lightgray",
            "lightgreen",
            "lightpink",
            "lightsalmon",
            "lightseagreen",
            "lightskyblue",
            "lightslategray",
            "lightsteelblue",
            "lightyellow",
            "lime",
            "limegreen",
            "linen",
            "magenta",
            "maroon",
            "mediumaquamarine",
            "mediumblue",
            "mediumorchid",
            "mediumpurple",
            "mediumseagreen",
            "mediumslateblue",
            "mediumspringgreen",
            "mediumturquoise",
            "mediumvioletred",
            "midnightblue",
            "mintcream",
            "mistyrose",
            "moccasin",
            "navajowhite",
            "navy",
            "oldlace",
            "olive",
            "olivedrab",
            "orange",
            "orangered",
            "orchid",
            "palegoldenrod",
            "palegreen",
            "paleturquoise",
            "palevioletred",
            "papayawhip",
            "peachpuff",
            "peru",
            "pink",
            "plum",
            "powderblue",
            "purple",
            "rebeccapurple",
            "red",
            "rosybrown",
            "royalblue",
            "saddlebrown",
            "salmon",
            "sandybrown",
            "seagreen",
            "seashell",
            "sienna",
            "silver",
            "skyblue",
            "slateblue",
            "slategray",
            "snow",
            "springgreen",
            "steelblue",
            "tan",
            "teal",
            "thistle",
            "tomato",
            "turquoise",
            "violet",
            "wheat",
//            "white",
            "whitesmoke",
            "yellow",
            "yellowgreen"
        ];
			this.Description += '<br />There are several <a href="https://www.w3schools.com/cssref/css_colors_legal.asp" target="_blank">supported patterns</a>:<ul>' +
				'<li>Name - <a href="https://www.w3schools.com/cssref/css_colors.asp" target="_blank">Click here for valid color names.</a></li>' +
				'<li>RBG - <em>rgb(<i>red</i>, <i>green</i>, <i>blue</i>)</em></li>' +
				'<li>Hexidecimal - <em>#</em> followed by pairs of Hex digits in the order: Red Green Blue. Example: #FF0000</li>' +
				'</ul>';
		}

		public CreateEditor(element: JQuery, editorOptions: Options)
		{
			super.CreateEditor(element, editorOptions);
		}

	}

	/**
		Not used as part of configuration. Instead, this is used to add style names that are not in the configuration.
		These styles still have name and values, but don't have any special editors or validation.
	*/
	export class CustomStyleItemConfig extends BaseTextStyleItemConfig
	{
		constructor(name: string)
		{
			super(name, 'Value', '', null, null, null, null);
		}
		public GetHelpUrl(): string
		{
			return `https://www.google.com/search?q=${encodeURI(this.Name)}&as_sitesearch=https://www.w3schools.com/css/`;
		}
	}
	/**
		Defines a group name that contains a list of StyleItemConfigs. Any array of StyleGroupConfigs
		is used in the Options.configuration as the template for how this editor is configured.
	*/
	export class StyleGroupConfig
	{
		constructor (name: string, items: Array<BaseStyleItemConfig>)
		{
			this.Name = name;
			this.Items = _.defaultTo(items, []);
		}
		public Name : string;

		public Items: Array<BaseStyleItemConfig>;
	}

	export var EmailStyleFontConfiguration = new StyleGroupConfig('Font', [
			new ComboboxStyleItemConfig('font', 'Value',
				'All the font properties in this order:<br /><em>font-style font-variant font-weight font-size/line-height font-family</em>', 
				'https://www.w3schools.com/cssref/pr_font_font.asp',
				null),
			new ComboboxStyleItemConfig('font-family', 'Font names',
				'One or more font names separated by commas.', 
				'https://www.w3schools.com/cssref/pr_font_font-family.asp',
				['Arial,sans-serif', 'Sans-serif']),
			new ComboboxStyleItemConfig('font-size', 'Font size',
				'The size of a font.<br />Usually a number followed by <em>pt</em> or <em>px</em>.', 
				'https://www.w3schools.com/cssref/pr_font_font-size.asp',
				['8pt', '9pt', '10pt', '12pt', '14pt', '20pt', '24pt']),
			new ComboboxStyleItemConfig('font-weight', 'Bold or normal',
				'Bold style.<br />Use <em>bold</em> or <em>normal</em> to turn off bold.', 
				'https://www.w3schools.com/cssref/pr_font_weight.asp',
				['bold', 'normal']),
			new ComboboxStyleItemConfig('font-style', 'Italic or normal',
				'Italic style.<br />Use <em>italic</em> or <em>normal</em> to turn off italic.', 
				'https://www.w3schools.com/cssref/pr_font_font-style.asp',
				['italic', 'normal']),
			new ComboboxStyleItemConfig('text-decoration', 'Underline or normal',
				'Underline style.<br />Use <em>underline</em> or <em>normal</em> to turn off underline.', 
				'https://www.w3schools.com/cssref/pr_text_text-decoration.asp',
				['underline', 'none']),
			new ColorStyleItemConfig('color', 'Color',
				'The color of the text.', 
				'https://www.w3schools.com/cssref/pr_text_color.asp'),
			new MeasurementStyleItemConfig('line-height', 
				'The line height, which is a measurement like 10px or 50%.', 
				'https://www.w3schools.com/cssref/pr_dim_line-height.asp'),
			]);

	export var EmailStyleBordersConfiguration = new StyleGroupConfig('Borders', [
			new ComboboxStyleItemConfig('border', 'size style color',
				'Applies a border to all 4 sides in this order:<br /><em>border-size border-style border-color</em>.<br />Examples: 1px solid black; 4px double #EEEEEE', 
				'https://www.w3schools.com/cssref/pr_border.asp',
				null,
				'<div style="height:5px;"&nbsp;</div>',
				'border-bottom'),
			new ColorStyleItemConfig('border-color', 'color',
				'The border color for all 4 sides.', 
				'https://www.w3schools.com/cssref/pr_border-color.asp'),
			new ComboboxStyleItemConfig('border-style', 'Border style',
				'The style of the border for all 4 sides.<br />Use <em>solid</em>, <em>dotted</em>, <em>dashed</em>, <em>double</em>, <em>groove</em>, <em>ridge</em>, <em>inset</em>, <em>outset</em>, or <em>none</em>.', 
				'https://www.w3schools.com/cssref/pr_border-style.asp',
				['solid', 'dotted', 'dashed', 'double', 'groove', 'ridge', 'inset', 'outset', 'none'],
				'<div style="margin-right:3px;">&nbsp;</div>'),
			new RectangleStyleItemConfig('border-width', 
				'The width of the border for all 4 sides.', 
				'https://www.w3schools.com/cssref/pr_border-width.asp'),
			]);

	export var EmailStyleBackgroundConfiguration = new StyleGroupConfig('Background', [
			new ComboboxStyleItemConfig('background', 'Value',
				'All the background properties in this order: <br /><em>background-color background-image background-position background-size background-repeat background-origin background-clip background-attachment</em>.', 
				'https://www.w3schools.com/cssref/css3_pr_background.asp',
				null),
			new ColorStyleItemConfig('background-color', 'Color',
				'The background color.', 
				'https://www.w3schools.com/cssref/pr_background-color.asp'),
			new ComboboxStyleItemConfig('background-image', 'URL to an image',
				'A full URL to an image used as the background, in this format:<br /><em>url(<i>put the url here</i>)</em>', 
				'https://www.w3schools.com/cssref/pr_background-image.asp',
				null),
			new ComboboxStyleItemConfig('background-repeat', 'Repeat or no-repeat',
				'If and how a background image will be repeated. <br >Use <em>repeat</em>, <em>no-repeat</em>, <em>repeat-x</em>, or <em>repeat-y</em>.', 
				'https://www.w3schools.com/cssref/pr_background-repeat.asp',
				['repeat', 'no-repeat', 'repeat-x', 'repeat-y']),
			new ComboboxStyleItemConfig('background-position', 'x-pos y-pos',
				'The starting position of a background image.<br /><em>left top</em>, <em>left center</em>, <em>left bottom</em>, <em>right top</em>, <em>right center</em>, <em>right bottom</em>, <em>center top</em>, <em>center center</em>, or <em>center bottom</em>.', 
				'https://www.w3schools.com/cssref/pr_background-position.asp',
				['left top', 'left center','left bottom','right top','right center','right bottom',
				 'center top', 'center center', 'center bottom']),
			]);

	export var EmailStyleMarginsPaddingConfiguration = new StyleGroupConfig('Margins and padding', [
			new RectangleStyleItemConfig('margin', 
				'The margin (space outside of the border) for all 4 sides.', 
				'https://www.w3schools.com/cssref/pr_margin.asp'),

			new RectangleStyleItemConfig('padding', 
				'The padding (space inside of the border) for all 4 sides.', 
				'https://www.w3schools.com/cssref/pr_padding.asp'),
			new MeasurementStyleItemConfig('padding-top', 
				'The padding (space inside of the border) for the top side.', 
				'https://www.w3schools.com/cssref/pr_padding-top.asp'),
			new MeasurementStyleItemConfig('padding-right', 
				'The padding (space inside of the border) for the right side.', 
				'https://www.w3schools.com/cssref/pr_padding-right.asp'),
			new MeasurementStyleItemConfig('padding-bottom', 
				'The padding (space inside of the border) for the bottom side.', 
				'https://www.w3schools.com/cssref/pr_padding-bottom.asp'),
			new MeasurementStyleItemConfig('padding-left', 
				'The padding (space inside of the border) for the left side.', 
				'https://www.w3schools.com/cssref/pr_padding-left.asp'),
			]);
	export var EmailStyleDimensionsConfiguration =new StyleGroupConfig('Dimensions', [
			new MeasurementStyleItemConfig('width', 
				'The width. Only applies to img and block-level tags.', 
				'https://www.w3schools.com/cssref/pr_dim_width.asp'),
			new MeasurementStyleItemConfig('height', 
				'The height. Only applies to img and block-level tags.', 
				'https://www.w3schools.com/cssref/pr_dim_height.asp'),
			new MeasurementStyleItemConfig('max-width', 
				'The maximum width; overrides the width style. Only applies to img and block-level tags.', 
				'https://www.w3schools.com/cssref/pr_dim_max-width.asp'),
			new MeasurementStyleItemConfig('max-height', 
				'The maximum height; overrides the height style. Only applies to img and block-level tags.', 
				'https://www.w3schools.com/cssref/pr_dim_max-height.asp'),
			]);

	export var EmailStylePositionConfiguration = new StyleGroupConfig('Position', [
			new ComboboxStyleItemConfig('text-align', 'Alignment',
				'The horizontal alignment of content inside of an element.<br />Use <em>left</em>, <em>center</em>, <em>right</em>, or <em>justify</em>.', 
				'https://www.w3schools.com/cssref/pr_text_text-align.asp',
				['left', 'center', 'right', 'justify']),
			new ComboboxStyleItemConfig('vertical-align', 'Alignment',
				'The vertical alignment of content inside of an element.<br /><em>top</em>, <em>middle</em>, <em>bottom</em>, <em>text-top</em>, <em>text-bottom</em>, <em>baseline</em>, <em>sub</em>, or <em>super</em>.', 
				'https://www.w3schools.com/cssref/pr_pos_vertical-align.asp',
				['top','middle','bottom','text-top','text-bottom','baseline','sub','super']),
			]);


	export var EmailStyleConfiguration = [
		EmailStyleFontConfiguration,
		EmailStyleBordersConfiguration,
		EmailStyleBackgroundConfiguration,
		EmailStyleMarginsPaddingConfiguration,		
		EmailStyleDimensionsConfiguration,
		EmailStylePositionConfiguration,
	];


}

// ---- REQUIRED FOR WIDGETS ---------------------------------------------------
interface JQueryElizaNamespace
{
	stylesEditor(options?: Widget.StylesEditor.Options, element?: JQuery): Widget.StylesEditor.Widget;
}

interface JQuery
{
	stylesEditor(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	stylesEditorRow(options?: Widget.StylesEditor.Row.Options, element?: JQuery): Widget.StylesEditor.Row.Widget;
}

interface JQuery
{
	stylesEditorRow(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	stylesEditorGroup(options?: Widget.StylesEditor.Group.Options, element?: JQuery): Widget.StylesEditor.Group.Widget;
}

interface JQuery
{
	stylesEditorGroup(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	stylesEditorCustomGroup(options?: Widget.StylesEditor.CustomGroup.Options, element?: JQuery): Widget.StylesEditor.CustomGroup.Widget;
}

interface JQuery
{
	stylesEditorCustomGroup(...args: any[]):		any;
}