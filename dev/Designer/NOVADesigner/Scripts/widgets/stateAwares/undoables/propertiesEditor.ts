namespace Widget.PropertiesEditor
{
/**
	This file contains numerous Typescript Classes that support the PropertiesEditor Widget.
	See below the widget itself.
*/

	/**
	 Describes the data representing a single property.
	*/
	export interface INameValue
	{
		name: string,
		value: any
	}

	/**
	An editor that handles a single property.
	*/
	export interface INameValueEditor
	{
		getValue(): INameValue;
		setValue(value: INameValue): JQueryPromise<void>;
	}

	/**
	An editor that handles a dictionary representing name/value pairs.
	*/
	export interface INamesValuesEditor
	{
		getValue(): StringDictionary<any>;
		setValue(value: StringDictionary<any>): JQueryPromise<void>;
	}

/**
	PropertiesEditor widget is designed around editing name/value pairs representing property names and their values.
	Its design groups related fields. Those groups will be collapsable, and will be collapsed automatically if the group has no data yet.

	Data:
	* The StringDictionary<any> contains property names, in their native name (case sensitive) as the keys.
	* The values of the StringDictionary are the values associated with the properties. If the value is 
	  the empty string, null or undefined, it means the property name is not in use.
	* Use getValue and setValues functions to communicate the data with the caller.

	Configuration:
	There are classes used to describe the groups and properties to be shown by this property editor.
	These are supplied in the Options.configuration property.
	* BasePropertyItemConfig - Base class for any property name configuration. Subclasses define how the value is edited.
	* TextPropertyItemConfig - Defines a property that allows free-form text entry for its value.
	* BaseListPropertyItemConfig - Base class for properties that offer picklists. It hosts the choices and has a way to 
		allow user customization of the list through the Options.customizedPickLists property.
	* DropdownPropertyItemConfig - Defines a property that requires a value found in the picklist. The choices are assigned in this configuration.
	* ComboboxPropertyItemConfig - Defines a property that allows text entry and offers a picklist to set that text. The choices are assigned
							in this configuration.
	* CustomPropertyItemConfig - Not used as part of configuration. Instead, this is used to add property names that are not in the configuration.
							These properties still have name and values, but don't have any special editors or validation.
	* PropertyGroupConfig - Defines a group name that contains a list of PropertyItemConfigs. Any array of PropertyGroupConfigs
							is used in the Options.configuration as the template for how this editor is configured.

	Supporting Widgets:
	* propertiesEditorPropertyHost - Widget that handles a single name/value pair with an associated PropertyItemConfig.
		It establishes the HTML and data handling that includes showing the name, supplying the editor for the value,
		and getting and setting the name/value. 
		It's value is an object of {name: name, value: value}. When value is null, it means the property is not used.
 		It can handle making the name editable.
	* propertiesEditorGroup - Widget that supplies a group title and a list of propertiesEditorPropertyHosts associated with the group.
		It has an associated PropertyGroupConfig.
		It's value is a StringDictionary<string> of all available properties; it extracts those specific to its group.

*/
//	export interface Options 
	export interface Options extends Widget.Undoable.Options
	{
		/**
		Required. Configures the editor with the desired property groups and property items.
		It does not include a group for any CustomPropertyItemConfigs. That is added by the editor.
		*/
		configuration:			Array<IPropertyItemConfig>;
		/**
		Supplies overrides for the choices offered by individual BaseListPropertyItemConfig items.
		Names of this StringDictionary are the property names, case sensitive.
		Values are arrays of choices to be used INSTEAD of those in the BaseListPropertyItemConfig.
		*/
		customizedPickLists?:	StringDictionary<Array<string>>;

		/**
		Determines if the commands header is shown.
		*/
		showCommandHeader?: boolean;

		/**
		Determines if the documentation should appear.
		*/
		showDocumentation?: boolean;

		/**
		Label for the placeholder used by the property name row.
		*/
		propertyNamePlaceholder?: string;

		/**
		Optional function that determines if the name should be saved and restored
		automatically and never appear in the Properties Editor.
		*/
		saveValueTest?: (name: string) => boolean;

		/**
		Supplies the current pageState.
		*/
		pageState: ()=>PageStateProxy;

		/**
		When true, actions that update the entire properties editor get an overlay that indicates work is being done.
		*/
		showProtection?: boolean;

		/**
		When true, setValue will establish focus, either on the first editable field or the first with an error.
		*/
		focusOnSetValue?: boolean;
	}

//	export interface Widget		extends JQueryUI.WidgetInstance, INamesValuesEditor
	export interface Widget		extends Widget.Undoable.Widget, INamesValuesEditor
	{
		options: Options;

		updateDocumentation(config: BasePropertyItemConfig): void;
		build(keepValues: boolean): void;
		setValue(value: StringDictionary<any>): JQueryPromise<any>;
		getValue(): StringDictionary<any>;
		getVisibleProperties(): StringDictionary<any>;
		clear(): JQueryPromise<any>;
		revert(): JQueryPromise<any>;

		_saved: Array<INameValue>;
		_resolveValues(value: StringDictionary<any>): StringDictionary<any>;
		_createCommandHeader(editorContainer: JQuery): void;
		_toolItems: Array<Tools.Item>;
		_valueForRevert: StringDictionary<any>;
		_installProtection(): void;
		_removeProtection(): void;
	}
	/**
	 * JQuery selector that looks for from propertiesEditor's element to its scrolling region.
	 */
	const pathFromPropertiesEditorToScrollingRegion = '>.editorContainer>.scrollingRegion';

	/**
	 * JQuery selector that looks for from propertiesEditor's element to its first level Group.
	 */
	const pathFromPropertiesEditorToGroups = pathFromPropertiesEditorToScrollingRegion + '>.propertiesEditorGroup';
	const pathFromPropertiesEditorToTopLevelData = pathFromPropertiesEditorToScrollingRegion + '>.propertiesEditorPropertyHost';



	const pathFromGroupToRows = '>.tableContainer>.propertiesEditorPropertyHosts';
	const pathFromGroupToRow = pathFromGroupToRows + '>tbody>.propertiesEditorPropertyHost';

	/**
	 * JQuery selector that looks for from propertiesEditor's element to its first level Rows.
	 */
	const pathFromPropertiesEditorToRows = pathFromPropertiesEditorToGroups + pathFromGroupToRows;

	$.widget
	(	'eliza.propertiesEditor',
		$.eliza.undoable,
		<Widget>
		{
			_saved:  [],
			_toolItems: null,
			_valueForRevert: null,
			//#region options
			options:
			<Options>
			{
				configuration:			null,
				customizedPickLists:	null,
				showDocumentation: true,
				propertyNamePlaceholder: 'Property name',
				saveValueTest: null,
				showCommandHeader: true,
				pageState: null,
				showProtection: false,
				focusOnSetValue: false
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
					case 'showDocumentation':
						element.find('.documentation').toggle(value);
						break;
					case 'showCommandHeader':
						element.find('.commandHeader').toggle(value);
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

				element
				.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
				.addClass('propertiesEditor');

				let editorContainer = $('<div>').addClass('editorContainer');
				element.append(editorContainer);
				widget._createCommandHeader(editorContainer);
				let scrollingRegion = $('<div>').addClass('scrollingRegion');
				editorContainer.append(scrollingRegion);
				widget.build(false);
				let documentation = $('<div>').addClass('documentation');
				editorContainer.append(documentation);
				editorContainer.on('updateDocumentation', function(evt, config: BasePropertyItemConfig)
					{
						widget.updateDocumentation(config);
					});
				if (!options.showDocumentation)
					documentation.hide();
			},
			//#endregion
			//#region _createCommandHeader
			_createCommandHeader: function(editorContainer: JQuery): void
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options = widget.options;
				let commandHeader = $('<div>').addClass('commandHeader menu eliza-widget-menu');
				let commandToolbar = $('<div>');
				commandHeader.append(commandToolbar);
				editorContainer.append(commandHeader);
				commandToolbar.toolbar({});
				widget._toolItems = <Array<Tools.Item>>[

					new Tools.Button
					(
						{
							icon:		'eliza-icon-search-simple',
							className:	'wider',
							label:		'Simple',
							onClick:	() => { 
								editorContainer.removeClass('Advanced'); 
								commandToolbar.toolbar('update');
							},
							visible:	() => { return editorContainer.hasClass('Advanced'); },
							enabled:	true
						}
					),
					new Tools.Button
					(
						{
							icon:		'eliza-icon-search-complex',
							className:	'wider',
							label:		'Advanced',
							onClick:	() => { 
								editorContainer.addClass('Advanced'); 
								commandToolbar.toolbar('update');
							},
							visible:	() => { return !editorContainer.hasClass('Advanced'); },
							enabled:	true
						}
					),
					new Tools.Button
					(
						{
							icon:		'eliza-icon-rubber',
							label:		'Clear',
							onClick:	function()
							{ 
								widget.do(()=> {
									if (widget.options.showProtection)
									{
										widget._installProtection();	// this doesn't appear unless we give the browser a cycle
										Delay(()=> {
											widget.clear()
											.done(()=> widget._removeProtection());
										},0);
									}
									else
										widget.clear();

								});
							},
							visible:	true,
							enabled:	true
						}
					),
					new Tools.Button
					(
						{
							icon:		'ui-icon-refresh',
							label:		'Revert',
							onClick:	function()
							{ 
								widget.do(()=> widget.revert());
							},
							visible:	true,
							enabled:	true
						}
					),
					new Tools.Button
					(
						{
							icon:		'eliza-icon-collapse',
							label:		'Collapse All',
							onClick:	() => { 
								editorContainer.find('.propertiesEditorGroup').propertiesEditorGroup('collapse');
							},
							enabled:	true
						}
					),
					new Tools.Button
					(
						{
							icon:		'eliza-icon-expand',
							label:		'Expand All',
							onClick:	() => { 
								editorContainer.find('.propertiesEditorGroup').propertiesEditorGroup('expand');
							},
							enabled:	true
						}
					),
				];
				commandToolbar.toolbar('render', commandToolbar, widget._toolItems, null);
				if (!options.showCommandHeader)
					commandHeader.hide();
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

				let scrollingRegion = element.find(pathFromPropertiesEditorToScrollingRegion);
				if (keepValues)
					saved = widget.getValue();
				scrollingRegion.empty();

				for (var i = 0; i < options.configuration.length; i++)
				{
					let group = $('<div>');
					options.configuration[i].CreateWidget(group, options);
					scrollingRegion.append(group);
				}
				if (keepValues)
					widget.setValue(saved);

			},
			//#endregion
			//#region getValue
			/**
			Returns a StringDictionary<any> with properties that have values.
			Any property without a value is ignored.
			*/
			getValue: function(): StringDictionary<any>
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				let allProperties = <StringDictionary<any>>{ };
				element.find(pathFromPropertiesEditorToGroups).each((index: number, element: Element)=> {
					var groupProperties = <StringDictionary<any>>$(element).val();
					allProperties = $.extend(allProperties, groupProperties);
				});
				element.find(pathFromPropertiesEditorToTopLevelData).each((index: number, element: Element)=> {
					var val = <INameValue>$(element).val();
					if (!_.isNil(val.name) && !_.isNil(val.value))
						allProperties[val.name] = val.value;
				});
				for (var i = 0; i < widget._saved.length; i++)
					allProperties[widget._saved[i].name] = widget._saved[i].value;
				return allProperties;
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
				if (typeof value !== 'object')
					throw new Error('Value must be an object');

				widget._valueForRevert = value;

				let resolvedValues = widget._resolveValues(value);

				return $.Deferred<void>(function(defer)
				{
					function doWork()
					{
						widget.clear()
						.done(function()
						{
							element.find(pathFromPropertiesEditorToGroups).each((index: number, el: Element)=> {
								$(el).val(<any>resolvedValues);
							});
							element.find(pathFromPropertiesEditorToTopLevelData).each((index: number, el: Element)=> {
								let name = $(el).propertiesEditorPropertyHost('name');
								if (!_.isNil(resolvedValues[name]))
									$(el).val(<any>{
										name: name,
										value: resolvedValues[name]
										});
								});
							element.closest('.pane').pane('option', 'dirty', false);
							if (options.focusOnSetValue)
								Delay(function()
									{
										let errorElement = element.find('[errorID]').first();
										if (errorElement.length)
											errorElement.focus();
										else
											element.focusNext();
									}, 0);
							defer.resolve();
						})
						.fail(defer.reject);
					}

					if (widget.options.showProtection)
					{
						widget._installProtection();	// this doesn't appear unless we give the browser a cycle
						defer.always(() => widget._removeProtection());
						Delay(()=> {
							doWork();
						},0);
					}
					else
						doWork();
				}).promise();
			},
			//#endregion
			//#region getVisibleProperties
			getVisibleProperties: function(): StringDictionary<any>
			{
				let widget	= <Widget>this;
				let saved = widget._saved;
				try
				{
					widget._saved = [];
					return widget.getValue();
				}
				finally
				{
					widget._saved = saved;
				}
			},
			//#endregion
			//#region clear
			clear: function() : JQueryPromise<any>
			{
				let widget	= <Widget>this;
				let element = widget.element;
				return $.Deferred<void>(function(defer)
				{
					//widget._installProtection();	// this doesn't appear unless we give the browser a cycle
					//Delay(()=>{
					//	try
					//	{

							element.find(pathFromPropertiesEditorToGroups).each((index: number, el: Element)=> {
								$(el).propertiesEditorGroup('clear');
							});
							element.find(pathFromPropertiesEditorToTopLevelData).each((index: number, el: Element)=> {
								$(el).propertiesEditorPropertyHost('clear');
							});
						//}
						//finally
						//{
						//	widget._removeProtection();
							defer.resolve();
						//}
					//},0);	
				});

			},
			//#endregion
			//#region revert
			revert: function(): JQueryPromise<any>
			{
				let widget	= <Widget>this;
				if (widget._valueForRevert)
					return widget.setValue(widget._valueForRevert);
				return $.Deferred<void>(function(defer) { defer.resolve(); }).promise();
			},
			//#endregion
			//#region _resolveValues
			/**
			Takes the original name/value dictionary and returns the ones that can be distributed
			into the Properties Editor. The rest are saved for recovered during getValue.
			*/
			_resolveValues: function (value: StringDictionary<any>): StringDictionary<any>
			{
				let widget	= <Widget>this;
				let options = widget.options;
				widget._saved = [];
				let resolvedValues = value;
				if (options.saveValueTest)
				{
					resolvedValues = {};
					for (let name in value)
					{
						if (options.saveValueTest(name))
							widget._saved.push({
								name: name,
								value: value[name]
							});
						else
							resolvedValues[name] = value[name];
					}
				}
				return resolvedValues;
			},
			//#endregion

			//#region updateDocumentation
			updateDocumentation:	function(config: BasePropertyItemConfig)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let doc = element.find('.documentation');
				doc.empty();
				if (config)
				{
					let header = $('<div>');
					doc.append(header);
					header.append(
						$('<span>').addClass('propertyName').text(config.Name)
					);
					let helpUrl = config.GetHelpUrl(widget.options);
					if (helpUrl)
						header.append($('<span>').addClass('more').append(
							$('<a>').attr('href', helpUrl).attr('target', '_blank').text('Learn more'))
						);
					if (config.Description)
						doc.append(
							$('<p>').addClass('content').html(config.Description)
						);
				}
			},
			//#endregion
			//#region _setStateValue
			_setStateValue:	function(value, operation, undo)
			{
				let widget	= <Widget>this;
				let saved = widget._valueForRevert;
				try
				{
					widget._super(value, operation, undo);
					widget.element.trigger('update');
				}
				finally
				{
					widget._valueForRevert = saved;
				}
			},
			//#endregion
			//#region protection
			_installProtection: function()
			{
				let widget	= <Widget>this;
				if (widget.options.showProtection)
					widget.element.append
					(	
						$('<div class="protection">')
							.on('mousedown mouseup mouseover mousemove keydown keyup',
								function(event)
								{
									event.preventDefault();
									event.stopPropagation();
								})
					);
			},
			_removeProtection: function()
			{
				let widget	= <Widget>this;
				if (widget.options.showProtection)
					widget.element.find('.protection').remove();
			},
			//#endregion

		}
	);

// ---- SUPPORTING WIDGETS ----------------------------------------------------
	/**
	 * Widget that is a base class for hosting properties.
		It's value is an object of {name: name, value: value}. When value is null, it means the property is not used.
 		It can handle making the name editable.
	 */
	export namespace PropertyHost
	{
		export interface Options extends Widget.Undoable.Options
		{
			config: IPropertyItemConfig,

			editorOptions: Widget.PropertiesEditor.Options
		}

		export interface Widget	extends Widget.Undoable.Widget, INameValueEditor
		{
			options: Options;
			name(): string;	// Gets the name associated with this property
			clear(): void;
			getValue(): INameValue;
			setValue(value: INameValue): JQueryPromise<void>;
		}

		$.widget
		(	'eliza.propertiesEditorPropertyHost',
			$.eliza.undoable,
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
					if (!options.config)
						throw new Error('Requires config option');
					if (!options.editorOptions)
						throw new Error('Requires editorOptions option');

					element
					.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
					.addClass('propertiesEditorPropertyHost');
				},
				//#endregion
				//#region getValue
				/**
				The name and value can be an empty string or null. Either indicates
				the value is not being used.
				*/
				getValue: $.noop,

				//#endregion
				//#region setValue
				/**
				Value must be INameValue. It cannot be null.
				*/
				setValue: $.noop,
				//#endregion

				/**
				  Gets the name associated with this property
				*/
				name: function(): string
				{
					let widget	= <Widget>this;
					return widget.options.config.Name;
				},	
				clear: $.noop
			}
		);

	}

	/**
	 * Widget that handles a single name/value pair with an associated PropertyItemConfig.
		It establishes the HTML and data handling that includes showing the name, supplying the editor for the value,
		and getting and setting the name/value. 
		It's value is an object of {name: name, value: value}. When value is null, it means the property is not used.
 		It can handle making the name editable.

		This widget expects to be a <tr> child of a <table> tag. The table has these columns:
		* error icon 
	    * property name
		* property value (an editor)
	 */
	export namespace SingleValueProperty
	{
		export interface Options extends PropertyHost.Options
		{
			config: ISingleValuePropertyItemConfig,
		/**
			When true, the name field is editable. Defaults to false.
		*/
			editableName?: boolean,
		}

		export interface Widget	extends PropertyHost.Widget
		{
			options: Options;
		}

		$.widget
		(	'eliza.propertiesEditorSingleValueProperty',
			$.eliza.propertiesEditorPropertyHost,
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

					element
					.addClass('propertiesEditorSingleValueProperty');

					element.append($('<td>').addClass('errorContainer').append($('<img>').attr('src', '../Images/Errors/warning.png')));

					// property name's value is maintained in two ways. For editable, its in the paragraph widget.
					// For non-editable, it is the inner text of the hyperlink.
					let nameContainer = $('<td>').addClass('propertyNameContainer');
					if (options.editableName)
					{
						let editableContainer = $('<div>').addClass('propertyname');
						editableContainer.paragraph({
							placeholder: options.editorOptions.propertyNamePlaceholder,
							trim: true
						});
						editableContainer.val(options.config.Name);
						nameContainer.append(editableContainer);
						editableContainer.on('focus', function()
							{
								element.trigger('updateDocumentation', options.config);
							});
						element.on('update', function()
							{
								options.config.Name = editableContainer.val();
								element.trigger('updateDocumentation', options.config);

								let customRows = element.closest('.propertiesEditor').find(pathFromPropertiesEditorToRows + '>tbody>.propertiesEditorPropertyHost:not([name])');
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
						nameContainer.append($('<span>').addClass('propertyname')
							.text(options.config.Name));
					element.append(nameContainer);

					options.config.CreateEditor(element, options.editorOptions);
					//let valueContainer = $('<td>').addClass('propertyValueContainer');
					//let valueHost = $('<div name="propertyValue">');
					//valueContainer.append(valueHost);
					//options.config.CreateEditor(valueHost, options.editorOptions);
					//element.append(valueContainer);

					element.on('errorChange', function()
					{
						let errorHost = $(element).find('[errorID]');
						if (errorHost.length > 0)
							element.find('.errorContainer').addClass('error').attr('title', errorHost.attr('errorMessage'));
						else
							element.find('.errorContainer').removeClass('error').removeAttr('title');

					});
					element.on('click', function()
					{
						element.trigger('updateDocumentation', options.config);
					});

				},
				//#endregion
				//#region getValue
				/**
				The name and value can be an empty string or null. Either indicates
				the value is not being used.
				*/
				getValue: function() : INameValue
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;

					let propertyValue = <INameValue>{
						name: options.editableName ? element.find('.propertyname').val() : options.config.Name,
						value: options.config.GetValue(element, options.editorOptions)
					};
					return propertyValue;
				},
				//#endregion
				//#region setValue
				/**
				Value must be INameValue. It cannot be null.
				*/
				setValue:function(value: INameValue): JQueryPromise<void>
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					if (!value || !value.name || !value.value)
						throw new Error('Value must implement INameValue');

					let typedValue = <INameValue>value;
					return $.Deferred<void>(function(defer)
					{
						element.find('.propertyname').val(_.defaultTo(typedValue.name, String.empty));
						let propertyValue = _.defaultTo(typedValue.value, String.empty);

						options.config.SetValue(propertyValue, element, options.editorOptions);

						defer.resolve();
					}).promise();
				},
				//#endregion
				//#region clear
				clear: function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					options.config.SetValue('', element, options.editorOptions);
					if (options.editableName)
					{
						element.find('.propertyname').val('');
					}
					element.trigger('update');
				}
				//#endregion

			}
		);

	}
	/**
	 * Widget that supplies a group title and a list of propertiesEditorPropertyHosts associated with the group.
		It has an associated PropertyGroupConfig.
		It's value is a StringDictionary<any> of all available properties; it extracts those specific to its group.

		This structure has two general areas:
		* header, a <div> with the group name
		* rows, a <div> that hosts a table of PropertiesEditorPropertyHosts.
	 */
	export namespace Group
	{
		export interface Options extends Widget.Undoable.Options
		{
			config: PropertyGroupConfig;
			editorOptions: Widget.PropertiesEditor.Options;
			startCollapsed: boolean;
			collapsable?: boolean;
			clearable?: boolean;
		}

		export interface Widget	extends Widget.Undoable.Widget, INamesValuesEditor
		{
			options:								Options;

			_refresh(items: Array<IPropertyItemConfig>):	void;
			clear(): void;
			expand(): void;
			collapse(): void;
			_setToggle(collapsed: boolean) : void;
			getValue(): StringDictionary<any>;
			setValue(value: StringDictionary<any>): JQueryPromise<void>;
			_assignCollapsedInfo(): void;
		}

		$.widget
		(	'eliza.propertiesEditorGroup',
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
					collapsable: true,
					clearable: true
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
					.data('elizaVal', function() { return widget.val.apply(widget, arguments); } )
					.addClass('propertiesEditorGroup')
					;
					if (options.config.Advanced)
						element.addClass('AdvancedGroup');

					let header = $('<div>').addClass('header');
					header.append($('<div>').addClass('title').text(options.config.Name));
					header.append($('<div>').addClass('collapsedInfo'));
					let clearBtn = $('<div>').addClass('clear')
							.attr('title', 'Clear contents')
							.html('&nbsp;')
							.on('click', function(evt)
							{
								widget.do(()=> widget.clear());
								evt.stopImmediatePropagation();
								evt.preventDefault();
							});
					header.append(clearBtn);
					let toggle = $('<div>').addClass('toggle')
						.html('&nbsp;')
						.on('click', function()
						{
							if (toggle.hasClass('expanded'))
								widget.collapse();
							else
								widget.expand();
						});
					header.append(toggle);
					element.append(header);
					let tableContainer = $('<div>').addClass('tableContainer');
					element.append(tableContainer);
					let table = $('<table>').addClass('propertiesEditorPropertyHosts');
					tableContainer.append(table);
					widget._refresh(options.config.Items);

					if (options.startCollapsed)
						tableContainer.hide();
					if (!options.clearable)
						clearBtn.hide();
					if (!options.collapsable)
						toggle.hide().addClass('expanded');
					else
						widget._setToggle(options.startCollapsed);

				},
				//#endregion

				//#region _refresh
				_refresh: function(items: Array<IPropertyItemConfig>)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					let table = element.find(pathFromGroupToRows);
					table.empty();
					for (var i = 0; i < items.length; i++)
					{
						var item = items[i];
						let tr = $('<tr>').attr('name', item.Name);
						table.append(tr);
						item.CreateWidget(tr, options.editorOptions);
						if (item.Advanced)
							tr.addClass('AdvancedProperty');

					}
				},
				//#endregion

				//#region getValue
				/**
				Returns a StringDictionary<any> with only properties that have values.
				*/
				getValue: function() : StringDictionary<any>
				{
					let widget	= <Widget>this;
					let element	= widget.element;

					let value = <StringDictionary<any>>{ };
					element.find(pathFromGroupToRow).each((index: number, element: Element)=> {
						var nameValue = <INameValue>$(element).val();
						if (nameValue && nameValue.name && !Object.isNullUndefinedOrEmpty(nameValue.value))
							value[nameValue.name] = nameValue.value;
					});
					return value;
				},
				//#endregion
				//#region setValue
				/**
				The properties in this StringDictionary can be from other groups.
				They will be ignored. Only properties of this group are consumed here.
				*/
				setValue: function(value: StringDictionary<any>)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					if (typeof value !== 'object')
						throw new Error('Value must be an object');

					return $.Deferred<void>(function(defer)
					{
						for (var name in value)
						{
							let tr = element.find(`${pathFromGroupToRow}[name=${name}]`);
							if (tr.length)
								tr.val(<any>{name: name, value: value[name]});
						}
						if (element.find('.expanded').length === 0)
							widget._assignCollapsedInfo();
						defer.resolve();
					}).promise();
				},
				//#endregion
				//#region clear
				clear: function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					if (options.clearable)
					{
						element.find(pathFromGroupToRow).each((index: number, element: Element)=> {
							$(element).propertiesEditorPropertyHost('clear');
						});
						element.find('.collapsedInfo').empty();
					}
				},
				//#endregion
				//#region expand
				expand: function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					if (options.collapsable)
						element.children('.tableContainer').slideDown(750, function(){
							widget._setToggle(false);
							Cookies.add('propertiesEditor_' + options.config.Name + '_startCollapsed', (false).toString());
							element.find('.collapsedInfo').empty();
						});
				},
				//#endregion
				//#region collapse
				collapse: function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let options = widget.options;
					if (options.collapsable)
						element.children('.tableContainer').slideUp(750, function(){
							widget._setToggle(true);
							Cookies.add('propertiesEditor_' + options.config.Name + '_startCollapsed', (true).toString());
							widget._assignCollapsedInfo();
						});
				},
				//#endregion
				//#region _setToggle
				_setToggle: function (collapsed: boolean)
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let toggle = element.find('.toggle');
					toggle.attr('title', collapsed ? 'Expand' : 'Collapse')
						.toggleClass('expanded', !collapsed);
				},
				//#endregion
				//#region _assignCollapsedInfo
				_assignCollapsedInfo: function(): void
				{
					let widget	= <Widget>this;
					let element	= widget.element;
					let props = '';
					element.find(pathFromGroupToRow).each((index: number, element: Element)=> {
						var nameValue = <INameValue>$(element).val();
						if (nameValue && nameValue.name && !Object.isNullUndefinedOrEmpty(nameValue.value))
							props += `${nameValue.name}: ${nameValue.value};`;
					});

					element.find('.collapsedInfo').text(props);
				}
				//#endregion

			}
		);
	}

	/**
	 * Widget based for the Custom Group. 
	   It does not have a PropertyGroupConfig passed in. Property names are editable.
	 */
	export namespace CustomPropertiesGroup
	{
		export interface Options extends Widget.PropertiesEditor.Group.Options
		{
			config: CustomPropertyGroupConfig;
		}

		export interface Widget		 extends Widget.PropertiesEditor.Group.Widget
		{
			options:								Options;
			addRow(initialName:string):								JQuery;
		}

		$.widget
		(	'eliza.propertiesEditorCustomPropertiesGroup',
			$.eliza.propertiesEditorGroup,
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
				_refresh: function(items: Array<BasePropertyItemConfig>)
				{
					// data does not come from items. It comes from setValue.
				},

				//#region getValue
				/**
				Returns a StringDictionary<any> with only properties that have values.
				*/
				getValue:									function()
				{
					let widget	= <Widget>this;
					let element	= widget.element;

					let value = <StringDictionary<any>>{ };
					element.find(pathFromGroupToRow).each((index: number, element: Element)=> {
						var nameValue = <INameValue>$(element).val();
						if (nameValue && nameValue.name && !Object.isNullUndefinedOrEmpty(nameValue.value))
							value[nameValue.name] = nameValue.value;
					});
					return value;
				},
				//#endregion
				//#region setValue
				/**
				Creates PropertiesEditorPropertyHosts for any property name not already defined elsewhere.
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
						let propertiesEditor = element.closest('.propertiesEditor');

						for (var name in typedValue)
						{
							if (options.config.NamesToIgnore && options.config.NamesToIgnore.indexOf(name) > -1)
								continue;
							let existing = propertiesEditor.find( `${pathFromPropertiesEditorToRows}>tbody>.propertiesEditorPropertyHost[name=${name}]`);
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
					element.find(pathFromGroupToRows).append(tr);
					tr.propertiesEditorSingleValueProperty({
						config: options.config.CreateCustomConfigItem(initialName),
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

	export interface IPropertyItemConfig
	{
		/**
		Style name in its CSS name syntax, case sensitive.
		Required.
		*/
		Name: string;

		/**
		Show in the description field to help the user understand this style.
		Supports HTML.
		*/
		Description: string;

		/**
		URL to a public facing description, usually in W3Schools.
		*/
		HelpUrl: string;

		/**
		When true, this is property that should only appears when the Properties Editor is in Advanced mode.
		*/
		Advanced: boolean;

		/**
		Creates the widget that prepares the containing TR.
		*/
		CreateWidget(containingTR: JQuery, editorOptions: Options);

		GetHelpUrl(editorOptions: Options): string;

	}

	export interface ISingleValuePropertyItemConfig extends IPropertyItemConfig
	{

		/**
		Shown in an empty textbox as a guide.
		*/
		Watermark: string;

		/**
		Determines if the field requires a value.
		*/
		Required: boolean;

		/**
		Creates the widget that prepares the containing TR.
		*/
		CreateWidget(containingTR: JQuery, editorOptions: Options);
		

		/**
		 * Creates the editor used by this style type.
		 */
		CreateEditor(containingTR: JQuery, editorOptions: Options);

		/**
			Gets the value from the editor hosted by element.
		*/
		GetValue(containingTR: JQuery, editorOptions: Options): any;

		/**
			Sets the value into the editor hosted by element.
		*/
		SetValue(value: any, containingTR: JQuery, editorOptions: Options): void;

	}

	/**
		Base class for any property name configuration. Subclasses define how the value is edited.
	*/
	export abstract class BasePropertyItemConfig implements IPropertyItemConfig
	{
		constructor(name: string, description: string, helpUrl: string)
		{
			this.Name = name;
			this.Description = description;
			this.HelpUrl = helpUrl;
			this.Advanced = false;
		}

		/**
		Style name in its CSS name syntax, case sensitive.
		Required.
		*/
		public Name: string;

		/**
		Show in the description field to help the user understand this style.
		Supports HTML.
		*/
		public Description: string;

		/**
		URL to a public facing description, usually in W3Schools.
		*/
		public HelpUrl: string;

		public GetHelpUrl(editorOptions: Options): string
		{
			return this.HelpUrl;
		}

		/**
		When true, this is property that should only appears when the Properties Editor is in Advanced mode.
		*/
		public Advanced: boolean;


		/**
		Creates the widget that prepares the containing TR.
		*/
		public abstract CreateWidget(containingTR: JQuery, editorOptions: Options);

	}

	/**
		Base class for any property name configuration. Subclasses define how the value is edited.
	*/
	export abstract class BaseSingleValuePropertyItemConfig extends BasePropertyItemConfig implements ISingleValuePropertyItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string)
		{
			super(name, description, helpUrl);
			this.Watermark = watermark;
			this.Required = false;
		}

		/**
		Shown in an empty textbox as a guide.
		*/
		public Watermark: string;

		/**
		Determines if the field requires a value.
		*/
		public Required: boolean;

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

		/**
		 * Creates the editor used by this style type.
		 */
		public CreateEditor(containingTR: JQuery, editorOptions: Options)
		{
			let valueContainer = $('<td>').addClass('propertyValueContainer');
			let valueHost = $('<div name="propertyValue">');
			valueContainer.append(valueHost);
			this.createEditorElement(valueHost, editorOptions);
			containingTR.append(valueContainer);
		}

		protected abstract createEditorElement(element: JQuery, editorOptions: Options);


		/**
			Gets the value from the editor hosted by element.
		*/
		public abstract GetValue(containingTR: JQuery, editorOptions: Options): any;

		/**
			Sets the value into the editor hosted by element.
		*/
		public abstract SetValue(value: any, containingTR: JQuery, editorOptions: Options): void;

	}

	/** 
	Defines a style that allows free-form text entry for its value.
	Uses the paragraph widget as the editor.
	*/
	export abstract class BaseTextPropertyItemConfig extends BaseSingleValuePropertyItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, validationPattern: string)
		{
			super(name, watermark, description, helpUrl);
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

		protected createEditorElement(element: JQuery, editorOptions: Options)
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
			options.trim = true;
			options.pattern = this.ValidationPattern;
			options.patternMessage = this.ValidationPatternMessage;
			options.required = this.Required;
		}
		/**
			Gets the value from the editor hosted by element.
		*/
		public GetValue(containerTR: JQuery, editorOptions: Options): any
		{
			return containerTR.find('[name=propertyValue]').val();
		}

		/**
			Sets the value into the editor hosted by element.
		*/
		public SetValue(value: any, containerTR: JQuery, editorOptions: Options): void
		{
			containerTR.find('[name=propertyValue]').val(value);
		}

	}

	/** 
	Defines a style that allows free-form text entry for its value.
	*/
	export class TextPropertyItemConfig extends BaseTextPropertyItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, validationPattern: string)
		{
			super(name, watermark, description, helpUrl, validationPattern);
		}

	}

	/** 
		Base class for styles that offer picklists. It hosts the choices and has a way to 
	 	allow user customization of the list through the Options.customizedPickLists property.
	*/
	export abstract class BaseListPropertyItemConfig extends BaseSingleValuePropertyItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, choices: Array<string>)
		{
			super(name, watermark, description, helpUrl);
			this.Choices = choices;
		}

		/**
		The values to show in a dropdown list.
		*/
		public Choices: Array<string>;

		protected createEditorElement(element: JQuery, editorOptions: Options)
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
			options.required = this.Required;
		}

		/**
		 * Returns the final list of choices to show.
		   Uses this.Choices unless the editorOptions.customizedPickLists offers alternatives.
		 * @param editorOptions
		 */
		protected GetChoices(editorOptions: Options) : Array<string>
		{
			if (editorOptions.customizedPickLists && !_.isNil(editorOptions.customizedPickLists[this.Name]))
				return editorOptions.customizedPickLists[this.Name];
			return this.Choices;
		}

		protected useCombobox: boolean = true;

		/**
			Gets the value from the editor hosted by element.
		*/
		public GetValue(containerTR: JQuery, editorOptions: Options): any
		{
			return containerTR.find('[name=propertyValue]').val();
		}

		/**
			Sets the value into the editor hosted by element.
		*/
		public SetValue(value: any, containerTR: JQuery, editorOptions: Options): void
		{
			containerTR.find('[name=propertyValue]').val(value);
		}

	}

	/** 
	Defines a style that requires a value from a picklist. The choices are assigned in this configuration.
	*/
	export class DropdownPropertyItemConfig extends BaseListPropertyItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, choices: Array<string>)
		{
			super(name, watermark, description, helpUrl, choices);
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
	export class ComboboxPropertyItemConfig extends BaseListPropertyItemConfig
	{
		constructor(name: string, watermark: string, description: string, helpUrl: string, choices: Array<string>)
		{
			super(name, watermark, description, helpUrl, choices);
		}

		protected PrepareOptions(options: Widget.Dropdown.Options)
		{
			super.PrepareOptions(options);
			options.limitToChoices = false;
		}

	}

	/**
		Not used as part of configuration. Instead, this is used to add style names that are not in the configuration.
		These styles still have name and values, but don't have any special editors or validation.
		The HelpUrl is passed onto child Items. It expects a [[name]] token that will be replaced by the Name property.
	*/
	export class CustomPropertyItemConfig extends BaseTextPropertyItemConfig
	{
		constructor(name: string, helpUrl: string)
		{
			super(name, 'Value', `Enter a value or leave blank to omit this row.`, helpUrl, null);
		}
		public GetHelpUrl(editorOptions: Options): string
		{
			if (this.HelpUrl)
				return this.HelpUrl.replace('[[name]]', encodeURI(this.Name));
			return '';
		}

	}

	/**
		Defines a group name that contains a list of PropertyItemConfigs. Any array of PropertyGroupConfigs
		is used in the Options.configuration as the template for how this editor is configured.
	*/
	export class PropertyGroupConfig extends BasePropertyItemConfig
	{
		constructor (name: string, items: Array<IPropertyItemConfig>, helpUrl: string = null)
		{
			super(name, null, helpUrl);
			this.Items = _.defaultTo(items, []);
			this.Collapsable = true;
			this.Clearable = true;
		}

		public Items: Array<IPropertyItemConfig>;

		public Collapsable: boolean
		public Clearable: boolean;


		/**
		Creates the widget that prepares the containing Element.
		*/
		public CreateWidget(containingElement: JQuery, editorOptions: Options)
		{
			containingElement.propertiesEditorGroup({
				config: this,
				editorOptions: editorOptions,
				startCollapsed: Cookies.get('propertiesEditor_' + this.Name + '_startCollapsed') === 'true',
				collapsable: this.Collapsable,
				clearable: this.Clearable

			});
		}
		/**
			function that creates a config object for each custom row.
		*/
		public CreateCustomConfigItem(initialName: string): IPropertyItemConfig
		{
			return new CustomPropertyItemConfig(initialName, this.HelpUrl);
		}

	}

	/**
		A specialized group that collects name/value pairs where the name is not known in advance.
	    It adds a row each time an existing row gets a name, and no empty rows exist.
	    It is built around propertiesEditorCustomPropertiesGroup.
	*/
	export class CustomPropertyGroupConfig extends PropertyGroupConfig
	{
		constructor (name: string, helpUrl = null, namesToIgnore: Array<string> = [])
		{
			super(name, [], helpUrl);
			this.NamesToIgnore = namesToIgnore;
			this.Advanced = true;
		}

		/**
		   A list of names that when found in the source data
		   will not create a row. For example, the TagEditor will add 'style'
		   here because style is handled through another ItemConfig.
		*/
		public NamesToIgnore: Array<string> = [];

		/**
		Creates the widget that prepares the containing Element.
		*/
		public CreateWidget(containingElement: JQuery, editorOptions: Options)
		{
			containingElement.propertiesEditorCustomPropertiesGroup({
				config: this,
				editorOptions: editorOptions,
				startCollapsed: Cookies.get('propertiesEditor_' + this.Name + '_startCollapsed') === 'true'

			});
		}

	}
	/**
	 * Searches an array of IPropertyItemConfigs for a specific name
	 * @param nameToFind
	 * @param items
	 */
	export function FindByName(nameToFind: string, items: Array<IPropertyItemConfig>): IPropertyItemConfig
	{
		if (!_.isNil(items))
			for (let i = 0; i < items.length; i++)
			{
				if (items[i].Name === nameToFind)
					return items[i];
			}
		return null;
	}
}

// ---- REQUIRED FOR WIDGETS ---------------------------------------------------
interface JQueryElizaNamespace
{
	propertiesEditor(options?: Widget.PropertiesEditor.Options, element?: JQuery): Widget.PropertiesEditor.Widget;
}

interface JQuery
{
	propertiesEditor(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	propertiesEditorPropertyHost(options?: Widget.PropertiesEditor.PropertyHost.Options, element?: JQuery): Widget.PropertiesEditor.PropertyHost.Widget;
}

interface JQuery
{
	propertiesEditorPropertyHost(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	propertiesEditorSingleValueProperty(options?: Widget.PropertiesEditor.SingleValueProperty.Options, element?: JQuery): Widget.PropertiesEditor.SingleValueProperty.Widget;
}

interface JQuery
{
	propertiesEditorSingleValueProperty(...args: any[]):		any;
}


interface JQueryElizaNamespace
{
	propertiesEditorGroup(options?: Widget.PropertiesEditor.Group.Options, element?: JQuery): Widget.PropertiesEditor.Group.Widget;
}

interface JQuery
{
	propertiesEditorGroup(...args: any[]):		any;
}

interface JQueryElizaNamespace
{
	propertiesEditorCustomPropertiesGroup(options?: Widget.PropertiesEditor.CustomPropertiesGroup.Options, element?: JQuery): Widget.PropertiesEditor.CustomPropertiesGroup.Widget;
}

interface JQuery
{
	propertiesEditorCustomPropertiesGroup(...args: any[]):		any;
}