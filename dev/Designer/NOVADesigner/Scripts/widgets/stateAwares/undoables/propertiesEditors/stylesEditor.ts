namespace Widget.StylesEditor
{
/**
	This file contains numerous Typescript Classes that support the StylesEditor Widget.
	See below the widget itself.
*/


/**
	StylesEditor widget knows how to edit a StringDictionary<string> hosting style names and their values. 
	It is based upon the PropertiesEditor widget.

	It has predefined fields for the style names used by HED. It allows adding custom style names and values too. 
	Its design groups related fields. Those groups will be collapsable, and will be collapsed automatically if the group has no data yet.
	There is a preview of the current styles which offers several presentations, because styles vary in how they work
	depending on the context. Examples: Text in a <span> tag, text in a <div> tag, <div> containing a <span> tag.

*/
	export interface Options extends Widget.PropertiesEditor.Options
	{
		/**
		Provides an editor for the !important rule.
		*/
		supportsImportant?: boolean;
		supportsPreview?: boolean;

		// these options are used by the editorPreview widget
		defaultTag?: string;
		blends?: StringDictionary<StyleUtilities.CssClassDefinition>;
		tagPatterns?: StringDictionary<string>;
		recent?: Array<string>;
	}

	export interface Widget	 extends Widget.PropertiesEditor.Widget
	{
		options:								Options;
	}

	$.widget
	(	'eliza.stylesEditor',
		$.eliza.propertiesEditor,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				configuration: null,
				propertyNamePlaceholder: 'Style name',
				supportsImportant: false,
				supportsPreview: false,
				defaultTag: null,
				blends: null,
				tagPatterns: null,
				recent: null,
				pageState: null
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
						if (widget.options.supportsPreview)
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

				element.addClass('stylesEditor');

				if (options.supportsPreview)
				{
					let stylesPreview = $('<div>').stylesPreview({
						defaultTag: options.defaultTag,
						blends: options.blends,
						recent: options.recent
					});
					if (options.tagPatterns)
						stylesPreview.stylesPreview('options', 'tagPatterns', options.tagPatterns);

					element.append(stylesPreview);
					element.on('update', function(evt)
					{
						let styles = widget.getValue();
						element.find('.stylesPreview').stylesPreview('option', 'styles', styles);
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
						element.find('.stylesPreview').stylesPreview('option', 'styles', value);
					});
				return promise;
			},
			//#endregion

		}
	);

// ---- SUPPORTING WIDGETS ----------------------------------------------------
	/**
	 * Widget based on PropertyHost designed to contain a StyleEditor
	 */
	export namespace StylesPropertyHost
	{
		export interface Options extends Widget.PropertiesEditor.PropertyHost.Options
		{
			config: StylesPropertyItemConfig
		}

		export interface Widget	extends Widget.PropertiesEditor.PropertyHost.Widget
		{
			options: Options;
			editorOptions: PropertiesEditor.Options;
		}

		$.widget
		(	'eliza.propertiesEditorStylesPropertyHost',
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
					.addClass('propertiesEditorStylesPropertyHost');
					element.append($('<div>') .stylesEditor({
						configuration: _.defaultTo(options.config.StylesItemConfigs, []),
						pageState: options.editorOptions.pageState,
						supportsImportant: false,
						supportsPreview: false,
						showCommandHeader: false,
						showDocumentation: false,
						showProtection: false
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
						value: element.find('>.stylesEditor').val()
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
					return element.find('>.stylesEditor').stylesEditor('setValue', value.value);
				},
				//#endregion
				//#region clear
				clear: function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					element.find('>.stylesEditor').stylesEditor('clear');
				}
				//#endregion

			}
		);

	}
// ---- SUPPORTING CLASSES ----------------------------------------------------

	/**
	 * A variation of the IPropertyItemConfig interface that allows
	   reuse of existing implementations, like TextPropertyItemConfig and DropDownPropertyItemConfig,
	   while adding new columns to the interface and supporting the ability
	   to add or remove the !important rule on each value.
	   Adds two more columns to the containing TR:
	   * Preview of the style
	   * Toggle for Important flag
	 */
	export class StyleItemConfigWrapper implements Widget.PropertiesEditor.ISingleValuePropertyItemConfig
	{
		constructor(owner: Widget.PropertiesEditor.ISingleValuePropertyItemConfig, previewHTML?: string, previewStyleName?: string)
		{
			this.Owner = owner;
			this.PreviewHTML = previewHTML;
			this.PreviewStyleName = previewStyleName;
		}

		public Owner : Widget.PropertiesEditor.ISingleValuePropertyItemConfig;

		/**
		Style name in its CSS name syntax, case sensitive.
		Required.
		*/
		public get Name() : string { return this.Owner.Name; }


		/**
		Shown in an empty textbox as a guide.
		*/
		public get Watermark() : string { return this.Owner.Watermark; }

		/**
		Show in the description field to help the user understand this style.
		Supports HTML.
		*/
		public get Description() : string { return this.Owner.Description; }

		/**
		URL to a public facing description, usually in W3Schools.
		*/
		public get HelpUrl() : string { return this.Owner.HelpUrl; }

		/**
		Determines if the field requires a value.
		*/
		public get Required() : boolean { return this.Owner.Required; }

		/**
		When true, this is property that should only appears when the Properties Editor is in Advanced mode.
		*/
		public get Advanced(): boolean { return this.Owner.Advanced; }
		public set Advanced(value : boolean) { this.Owner.Advanced = value; }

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
		Creates the widget that prepares the containing TR.
		*/
		public CreateWidget(containingTR: JQuery, editorOptions: Options)
		{
			containingTR.propertiesEditorSingleValueProperty({
				config: this,
				editorOptions: editorOptions
			});
		}

		public CreateEditor(containerTR: JQuery, editorOptions: Options)
		{
			let self = this;
			this.Owner.CreateEditor(containerTR, editorOptions);
			let editor = containerTR.find('[name=propertyValue]');
			editor.on('update', function()
				{
					let styleValue = editor.val();
					if (editorOptions.supportsImportant)
					{
						let impCont = containerTR.find('.importantValue');
						if (Object.isNullUndefinedOrWhitespace(styleValue))
							impCont.addClass('inactive');
						else
							impCont.removeClass('inactive');
					}
					self.RefreshPreview(containerTR, styleValue);

				});

			let previewContainer = $('<td>').addClass('previewContainer');
			this.CreatePreview(previewContainer, editorOptions);
			containerTR.append(previewContainer);

		// !important parameter. Control's value is determined by the class on the inner div.
			if (editorOptions.supportsImportant)
			{
				let impContainer = $('<td>').addClass('importantContainer');
				let impNode =$('<div>').addClass('importantValue inactive')
					.attr('title', 'Adds or removes the !important rule. When added, this style overrides any others.')
					.html('&nbsp;')
					.on('click', function()
						{
							if (!impNode.hasClass('inactive'))
								impNode.toggleClass('important');
							containerTR.trigger('update');
						});
				impContainer.append(impNode);
				containerTR.append(impContainer);
			}
		}

		public GetHelpUrl(editorOptions: Options): string
		{
			return this.Owner.GetHelpUrl(editorOptions);
		}

		/**
			Gets the value from the editor hosted by element.
		*/
		public GetValue(containingTR: JQuery, editorOptions: Options): any
		{
			let value = this.Owner.GetValue(containingTR, editorOptions);
			if (!Object.isNullUndefinedOrWhitespace(value))
			{
				if (value.endsWith(';'))
					value = value.substr(0, value.length - 1);
				if (containingTR.find('.important').length > 0)
					value = value + ' !important';
			}
			return value;
		}

		/**
			Sets the value into the editor hosted by element.
		*/
		public SetValue(value: any, containingTR: JQuery, editorOptions: Options): void
		{
			let styleValue = _.defaultTo(value, String.empty);
			let important = styleValue.trim().endsWith('!important');
			styleValue = styleValue.replace('!important', '');

			this.Owner.SetValue(styleValue, containingTR, editorOptions);

			let impCont = containingTR.find('.importantValue');
			if (Object.isNullUndefinedOrWhitespace(styleValue))
				impCont.removeClass('important').addClass('inactive');
			else
				impCont.removeClass('inactive').toggleClass('important', important);
			this.RefreshPreview(containingTR, styleValue);
		}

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
		 * @param containingTR
		 * @param styleValue - If null or empty string, the style is off.
		 */
		public RefreshPreview(containingTR: JQuery, styleValue: string)
		{
			if (this.PreviewHTML)
			{
				let preview = containingTR.find('.previewContainer').children().first();
				let styleName = _.defaultTo(this.PreviewStyleName, this.Owner.Name);
				if (Object.isNullUndefinedOrWhitespace(styleValue))
					preview.css(styleName, "");
				else
					preview.css(styleName, styleValue);
			}

		}
	}

	export const MeasurementStyleRegexPattern = "((\\d+(%|px|pt|em))|0|auto|inherit)";	// currently keeping this list limited to items used by HED for email...

	/** 
		Defines a style that handles a single measurement, with number followed by 'px', 'pt', 'em', etc. 
		Examples: 100%, 2px.
	*/
	export class MeasurementStyleItemConfig extends Widget.PropertiesEditor.BaseTextPropertyItemConfig
	{
		constructor(name: string, description: string, helpUrl: string)
		{
			super(name, null, description, helpUrl, null);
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
	export class RectangleStyleItemConfig extends Widget.PropertiesEditor.BaseTextPropertyItemConfig
	{
		constructor(name: string, description: string, helpUrl: string)
		{
			super(name, null, description, helpUrl, null);
			this.Watermark = 'top right bottom left';
			this.ValidationPattern = MeasurementStyleRegexPattern + 
				"(\\s" + MeasurementStyleRegexPattern + 
					"(\\s" + MeasurementStyleRegexPattern + "\\s" + MeasurementStyleRegexPattern + ")?)?";
			this.Description += '<br />For all sides using the same value, enter one value.<br />When using separate sides, values are in this order:<br /><em>top right bottom left</em> or <em>top/bottom left/right</em>.' + 
				'<br />Each value is a number followed by <em>px</em> <em>pt</em> <em>em</em> or <em>%</em>.<br />Examples: 1px, 10pt, 1.5em, 50%';
		}

	}

		const colorPalette = ["white", "lightgray", "gray", "darkgray", "black", 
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
	/**
		Defines a style that handles a single color value.
	*/
	export class ColorStyleItemConfig extends StyleItemConfigWrapper
	{

		constructor(name: string, watermark: string, description: string, helpUrl: string)
		{
			super(new Widget.PropertiesEditor.ComboboxPropertyItemConfig(name, watermark, description, helpUrl, colorPalette), 
				'<div style="width:15px;height:15px;border: 1px solid black;">&nbsp;</div>',
				'background-color');

			this.Owner.Description += '<br />There are several <a href="https://www.w3schools.com/cssref/css_colors_legal.asp" target="_blank">supported patterns</a>:<ul>' +
				'<li>Name - <a href="https://www.w3schools.com/cssref/css_colors.asp" target="_blank">Click here for valid color names.</a></li>' +
				'<li>RBG - <em>rgb(<i>red</i>, <i>green</i>, <i>blue</i>)</em></li>' +
				'<li>Hexidecimal - <em>#</em> followed by pairs of Hex digits in the order: Red Green Blue. Example: #FF0000</li>' +
				'</ul>';
		}

	}

	/**
	 * A PropertyItem that holds a full styles property, whose value is a StringDictionary<string>.
	 */
	export class StylesPropertyItemConfig extends Widget.PropertiesEditor.BasePropertyItemConfig
	{
		constructor(stylesItemConfigs: Array<Widget.PropertiesEditor.IPropertyItemConfig>)
		{
			super('style',
				'Style values that override any applied by the style sheets in this document.',
				'');
			this.StylesItemConfigs = _.defaultTo(stylesItemConfigs, []);
		}

		public CreateWidget(containingTR: JQuery, editorOptions: PropertiesEditor.Options)
		{
			containingTR.propertiesEditorStylesPropertyHost({
				config: this,
				editorOptions: editorOptions
			});
		}

		public StylesItemConfigs: Array<Widget.PropertiesEditor.IPropertyItemConfig>;

	}

	/**
		A specialized group that collects name/value pairs where the name is not known in advance.
	    It adds a row each time an existing row gets a name, and no empty rows exist.
	    It is built around propertiesEditorCustomPropertiesGroup.
	*/
	export class StylesCustomPropertyGroupConfig extends PropertiesEditor.CustomPropertyGroupConfig
	{
		constructor (namesToIgnore: Array<string> = [])
		{
			super('Additional styles', 'https://www.google.com/search?q=[[name]]&as_sitesearch=https://www.w3schools.com/css/', namesToIgnore);
		}
		/**
			function that creates a config object for each custom row.
		*/
		public CreateCustomConfigItem(initialName: string): PropertiesEditor.IPropertyItemConfig
		{
			return new StyleItemConfigWrapper(new Widget.PropertiesEditor.CustomPropertyItemConfig(initialName, this.HelpUrl));
		}

	}
// ---- PREDEFINED CONFIGITEMS -------------------------------------------

	/**
	 * Creates the default StyleItemConfig for the given style name.
	 * @param styleName
	 */
	export function CreateEmailStyleItemConfig(styleName: string) : PropertiesEditor.IPropertyItemConfig
	{
		switch (styleName)
		{
			case 'font':
				return new Widget.PropertiesEditor.ComboboxPropertyItemConfig('font', 'Value',
						'All the font properties in this order:<br /><em>font-style font-variant font-weight font-size/line-height font-family</em>', 
						'https://www.w3schools.com/cssref/pr_font_font.asp',
						null);
			case 'font-family':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('font-family', 'Font names',
						'One or more font names separated by commas.', 
						'https://www.w3schools.com/cssref/pr_font_font-family.asp',
						['Arial,sans-serif', 'Sans-serif']));
			case 'font-size':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('font-size', 'Font size',
						'The size of a font.<br />Usually a number followed by <em>pt</em> or <em>px</em>.', 
						'https://www.w3schools.com/cssref/pr_font_font-size.asp',
						['8pt', '9pt', '10pt', '12pt', '14pt', '20pt', '24pt']));
			case 'font-weight':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('font-weight', 'Bold or normal',
						'Bold style.<br />Use <em>bold</em> or <em>normal</em> to turn off bold.', 
						'https://www.w3schools.com/cssref/pr_font_weight.asp',
						['bold', 'normal']));
			case 'font-style':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('font-style', 'Italic or normal',
						'Italic style.<br />Use <em>italic</em> or <em>normal</em> to turn off italic.', 
						'https://www.w3schools.com/cssref/pr_font_font-style.asp',
						['italic', 'normal']));
			case 'text-decoration':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('text-decoration', 'Underline or none',
						'Underline style.<br />Use <em>underline</em> or <em>none</em> to turn off underline.', 
						'https://www.w3schools.com/cssref/pr_text_text-decoration.asp',
						['underline', 'none']));
			case 'color':
				return new ColorStyleItemConfig('color', 'Color',
					'The color of the text.', 
					'https://www.w3schools.com/cssref/pr_text_color.asp');
			case 'line-height':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('line-height', 
						'The line height, which is a measurement like 10px or 50%.', 
						'https://www.w3schools.com/cssref/pr_dim_line-height.asp'));
			case 'white-space':
				return new Widget.PropertiesEditor.ComboboxPropertyItemConfig('white-space', 'White space', 
					'Specifies how white-space inside an element is handled.',
					'https://www.w3schools.com/cssref/pr_text_white-space.asp',
					['normal', 'nowrap', 'pre']);
			case 'border':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('border', 'size style color',
						'Applies a border to all 4 sides in this order:<br /><em>border-size border-style border-color</em>.<br />Examples: 1px solid black; 4px double #EEEEEE', 
						'https://www.w3schools.com/cssref/pr_border.asp',
						null),
						'<div style="height:5px;"&nbsp;</div>',
						'border-bottom');
			case 'border-color':
				return new ColorStyleItemConfig('border-color', 'color',
					'The border color for all 4 sides.', 
					'https://www.w3schools.com/cssref/pr_border-color.asp');
			case 'border-style':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('border-style', 'Border style',
						'The style of the border for all 4 sides.<br />Use <em>solid</em>, <em>dotted</em>, <em>dashed</em>, <em>double</em>, <em>groove</em>, <em>ridge</em>, <em>inset</em>, <em>outset</em>, or <em>none</em>.', 
						'https://www.w3schools.com/cssref/pr_border-style.asp',
						['solid', 'dotted', 'dashed', 'double', 'groove', 'ridge', 'inset', 'outset', 'none']),
						'<div style="margin-right:3px;">&nbsp;</div>');
			case 'border-width':
				return new StyleItemConfigWrapper(
					new RectangleStyleItemConfig('border-width', 
						'The width of the border for all 4 sides.', 
						'https://www.w3schools.com/cssref/pr_border-width.asp'));
			case 'border-collapse':
				return new Widget.StylesEditor.StyleItemConfigWrapper(
							new Widget.PropertiesEditor.ComboboxPropertyItemConfig('border-collapse', 'Border-collapse', 
								'Sets whether the table borders are collapsed into a single border or detached as in standard HTML.',
								'https://www.w3schools.com/cssref/pr_border-collapse.asp',
								['separate', 'collapse']));
			case 'border-spacing':
				return new Widget.StylesEditor.StyleItemConfigWrapper(
							new Widget.StylesEditor.MeasurementStyleItemConfig('border-spacing', 
								'Sets the distance between the borders of adjacent cells (only for the "separated borders" model).',
								'https://www.w3schools.com/cssref/pr_border-spacing.asp'));
			case 'background':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('background', 'Value',
						'All the background properties in this order: <br /><em>background-color background-image background-position background-size background-repeat background-origin background-clip background-attachment</em>.', 
						'https://www.w3schools.com/cssref/css3_pr_background.asp',
						null));
			case 'background-color':
				return new ColorStyleItemConfig('background-color', 'Color',
					'The background color.', 
					'https://www.w3schools.com/cssref/pr_background-color.asp');
			case 'background-image':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('background-image', 'URL to an image',
						'A full URL to an image used as the background, in this format:<br /><em>url(<i>put the url here</i>)</em>', 
						'https://www.w3schools.com/cssref/pr_background-image.asp',
						null));
			case 'background-repeat':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('background-repeat', 'Repeat or no-repeat',
						'If and how a background image will be repeated. <br >Use <em>repeat</em>, <em>no-repeat</em>, <em>repeat-x</em>, or <em>repeat-y</em>.', 
						'https://www.w3schools.com/cssref/pr_background-repeat.asp',
						['repeat', 'no-repeat', 'repeat-x', 'repeat-y']));
			case 'background-position':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('background-position', 'x-pos y-pos',
						'The starting position of a background image.<br /><em>left top</em>, <em>left center</em>, <em>left bottom</em>, <em>right top</em>, <em>right center</em>, <em>right bottom</em>, <em>center top</em>, <em>center center</em>, or <em>center bottom</em>.', 
						'https://www.w3schools.com/cssref/pr_background-position.asp',
						['left top', 'left center','left bottom','right top','right center','right bottom',
						 'center top', 'center center', 'center bottom']));
			case 'margin':
				return new StyleItemConfigWrapper(
					new RectangleStyleItemConfig('margin', 
						'The margin (space outside of the border) for all 4 sides.', 
						'https://www.w3schools.com/cssref/pr_margin.asp'));
			case 'padding':
				return new StyleItemConfigWrapper(
					new RectangleStyleItemConfig('padding', 
						'The padding (space inside of the border) for all 4 sides.', 
						'https://www.w3schools.com/cssref/pr_padding.asp'));
			case 'padding-top':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('padding-top', 
						'The padding (space inside of the border) for the top side.', 
						'https://www.w3schools.com/cssref/pr_padding-top.asp'));
			case 'padding-right':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('padding-right', 
						'The padding (space inside of the border) for the right side.', 
						'https://www.w3schools.com/cssref/pr_padding-right.asp'));
			case 'padding-bottom':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('padding-bottom', 
						'The padding (space inside of the border) for the bottom side.', 
						'https://www.w3schools.com/cssref/pr_padding-bottom.asp'));
			case 'padding-left':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('padding-left', 
						'The padding (space inside of the border) for the left side.', 
						'https://www.w3schools.com/cssref/pr_padding-left.asp'));
			case 'width':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('width', 
						'The width. Only applies to img and block-level tags.', 
						'https://www.w3schools.com/cssref/pr_dim_width.asp'));
			case 'height':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('height', 
						'The height. Only applies to img and block-level tags.', 
						'https://www.w3schools.com/cssref/pr_dim_height.asp'));
			case 'max-width':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('max-width', 
						'The maximum width; overrides the width style. Only applies to img and block-level tags.', 
						'https://www.w3schools.com/cssref/pr_dim_max-width.asp'));
			case 'max-height':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('max-height', 
						'The maximum height; overrides the height style. Only applies to img and block-level tags.', 
						'https://www.w3schools.com/cssref/pr_dim_max-height.asp'));
			case 'min-width':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('min-width', 
						'The minimum width; overrides the width style. Only applies to img and block-level tags.', 
						'https://www.w3schools.com/cssref/pr_dim_min-width.asp'));
			case 'min-height':
				return new StyleItemConfigWrapper(
					new MeasurementStyleItemConfig('min-height', 
						'The minimum height; overrides the height style. Only applies to img and block-level tags.', 
						'https://www.w3schools.com/cssref/pr_dim_min-height.asp'));
			case 'text-align':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('text-align', 'Alignment',
						'The horizontal alignment of content inside of an element.<br />Use <em>left</em>, <em>center</em>, <em>right</em>, or <em>justify</em>.', 
						'https://www.w3schools.com/cssref/pr_text_text-align.asp',
						['left', 'center', 'right', 'justify']));
			case 'vertical-align':
				return new StyleItemConfigWrapper(
					new Widget.PropertiesEditor.ComboboxPropertyItemConfig('vertical-align', 'Alignment',
						'The vertical alignment of content inside of an element.<br /><em>top</em>, <em>middle</em>, <em>bottom</em>, <em>text-top</em>, <em>text-bottom</em>, <em>baseline</em>, <em>sub</em>, or <em>super</em>.', 
						'https://www.w3schools.com/cssref/pr_pos_vertical-align.asp',
						['top','middle','bottom','text-top','text-bottom','baseline','sub','super']));

		}
	}

	/**
	 * Creates the default StyleItemConfig for the given style name.
	 * @param styleNames
	 * @param advancedStyleNames - Any style name also found here will be marked as Advanced
	 */
	export function CreateEmailStyleGroupConfig(groupName: string, styleNames: Array<string>, advancedStyleNames: Array<string> = []) : PropertiesEditor.IPropertyItemConfig
	{
		let itemConfigs : Array<PropertiesEditor.IPropertyItemConfig> = [];
		for (let i = 0; i < styleNames.length; i++)
		{
			let item = CreateEmailStyleItemConfig(styleNames[i]);
			item.Advanced = advancedStyleNames.indexOf(item.Name) > -1;
			itemConfigs.push(item);
		}
		return new Widget.PropertiesEditor.PropertyGroupConfig(groupName, itemConfigs);
	}

	/**
	 * Creates the default StyleItemConfig for the given style name.
	 * @param groupName - Use 'Custom' for the custom group.
	 */
	export function CreateDefaultEmailStyleGroupConfig(groupName: string) : PropertiesEditor.IPropertyItemConfig
	{
		switch (groupName)
		{
			case EmailStyleFontConfigurationName:
				return CreateEmailStyleGroupConfig(EmailStyleFontConfigurationName,
					['font',
						'font-family',
						'font-size',
						'font-weight',
						'font-style',
						'text-decoration',
						'color',
						'line-height'],
					['font',
						'line-height']);
			case EmailStyleBordersConfigurationName:
				return CreateEmailStyleGroupConfig(EmailStyleBordersConfigurationName,
					['border',
						'border-color',
						'border-style',
						'border-width'],
					['border']);
			case EmailStyleBackgroundConfigurationName:
				return CreateEmailStyleGroupConfig(EmailStyleBackgroundConfigurationName,
					['background',
						'background-color',
						'background-image',
						'background-repeat',
						'background-position'],
					['background',
						'background-image',
						'background-repeat',
						'background-position']);
			case EmailStyleMarginsPaddingConfigurationName:
				return CreateEmailStyleGroupConfig(EmailStyleMarginsPaddingConfigurationName,
					['margin',
						'padding',
						'padding-top',
						'padding-right',
						'padding-bottom',
						'padding-left']);
			case EmailStyleDimensionsConfigurationName:
				return CreateEmailStyleGroupConfig(EmailStyleDimensionsConfigurationName,
					['width',
						'height',
						'max-width',
						'max-height'],
					['max-width',
						'max-height']);
			case EmailStylePositionConfigurationName:
				return CreateEmailStyleGroupConfig(EmailStylePositionConfigurationName,
					['text-align',
						'vertical-align'],
					['vertical-align']);
			case EmailStyleCustomConfigurationName:
				return new StylesCustomPropertyGroupConfig();
		}
	}

	export const EmailStyleFontConfigurationName = 'Font';
	export const EmailStyleBordersConfigurationName = 'Borders';
	export const EmailStyleBackgroundConfigurationName = 'Background';
	export const EmailStyleMarginsPaddingConfigurationName = 'Margins and padding';
	export const EmailStyleDimensionsConfigurationName = 'Dimensions';
	export const EmailStylePositionConfigurationName = 'Position';
	export const EmailStyleCustomConfigurationName = 'Custom';

	/**
	 * Creates a list of Configuration Groups using their default styles.
	 * @param groupNames
	 */
	export function CreateEmailStyleConfigurationGroups(groupNames: Array<string>) : Array<PropertiesEditor.IPropertyItemConfig>
	{
		let groups: Array<PropertiesEditor.IPropertyItemConfig> = [];
		for (let i = 0; i < groupNames.length; i++)
			groups.push(CreateDefaultEmailStyleGroupConfig(groupNames[i]));
		return groups;
	}

	/**
	 * Creates the default Configuration Group for styles.
	 */
	export function CreateDefaultEmailStyleConfigurationGroups() : Array<PropertiesEditor.IPropertyItemConfig>
	{
		return CreateEmailStyleConfigurationGroups([
			EmailStyleFontConfigurationName,
			EmailStyleBordersConfigurationName,
			EmailStyleBackgroundConfigurationName,
			EmailStyleMarginsPaddingConfigurationName,		
			EmailStyleDimensionsConfigurationName,
			EmailStylePositionConfigurationName,
			EmailStyleCustomConfigurationName
		]);
	}


	export function StyleGroupInHtmlAttributes(groupName: string, items: Array<PropertiesEditor.IPropertyItemConfig>) : Widget.PropertiesEditor.PropertyGroupConfig
	{
		let x = PropertiesEditor.FindByName('style', items);
		if (x)
		{
			let y = PropertiesEditor.FindByName(groupName, (<StylesPropertyItemConfig>x).StylesItemConfigs);
			return <PropertiesEditor.PropertyGroupConfig>y;
		}
		return null;
	}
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
	propertiesEditorStylesPropertyHost(options?: Widget.StylesEditor.StylesPropertyHost.Options, element?: JQuery): Widget.StylesEditor.StylesPropertyHost.Widget;
}

interface JQuery
{
	propertiesEditorStylesPropertyHost(...args: any[]):		any;
}
