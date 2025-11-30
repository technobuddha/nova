namespace Tools
{
	//#region Item
	interface				IItem
	{
		visible?:							boolean | (() => boolean);
		enabled?:							boolean | (() => boolean);
	}

	export abstract class	Item			implements IItem
	{
		constructor(options?: IItem)
		{
			this.visible					= _.defaultTo(options && options.visible,		true);
			this.enabled					= _.defaultTo(options && options.enabled,		false);
			this.id							= null;
		}

		public			visible:			boolean | (() => boolean);
		public			enabled:			boolean | (() => boolean);
		protected		id:					string;

		public abstract	render(pane, state: StringDictionary<string>):		JQuery;
		public abstract	update(pane, state: StringDictionary<string>):		void;
	}
	//#endregion
	//#region RibbonItem
	interface				IRibbonItem		extends IItem
	{
	}

	export abstract class	RibbonItem		extends Item	implements IRibbonItem
	{
	}
	//#endregion
	//#region Button
	interface				IButton			extends IRibbonItem
	{
		icon?:								string | (() => string);
		label?:								string | (() => string);
		title?:								string;
		className?:							string;
		onClick?:							(anchor?: JQuery) => void;
	}

	export class			Button			extends RibbonItem
	{
		constructor(options?: IButton)
		{
			super(options);

			this.icon						= _.defaultTo(options && options.icon,		null);
			this.label						= _.defaultTo(options && options.label,		String.empty);
			this.title						= _.defaultTo(options && options.title,		String.empty);
			this.className					= _.defaultTo(options && options.className,	null);
			this.onClick					= _.defaultTo(options && options.onClick,	$.noop);
		}

		icon:								string | (() => string);
		label:								string | (() => string);
		title:								string;
		className:							string;
		onClick:							() => void;

		private		prevIcon:				string;

		public			render(pane, state: StringDictionary<string>)
		{
			let self		= this;
			let o			= { text: true } as JQueryUI.ButtonOptions;

			this.prevIcon	= $.resolveOption(this.icon, pane, null);

			if(this.icon)		o.icons			= { primary: this.prevIcon };
			if(this.enabled)	o.disabled		= !$.resolveOption(this.enabled, pane, false);

			this.id	= $.uniqueId();

	return	$('<button tabindex="0">')
			.prop('id', this.id)
			.text($.resolveOption(this.label, pane, String.empty))
			.addClass(this.className)
			.toggle($.resolveOption(this.visible, pane, true))
			.attr('title', this.title)
			.on
			(	'click',
				function(event)
				{
					event.stopPropagation();
					event.preventDefault();

					$(this).focus();
					self.onClick.call(pane, $(this));
				}
			)
			.button(o)
			;
		}

		public			update(pane)
		{
			let	icon = $.resolveOption(this.icon, pane, String.empty);

			$('#' + this.id)
			.toggle($.resolveOption(this.visible, pane, false))
			.button('option', 'disabled', !$.resolveOption(this.enabled, pane, true))
			.children('.ui-icon').removeClass(this.prevIcon).addClass(icon).end()
			.children('.ui-button-text').text($.resolveOption(this.label, pane, String.empty));

			this.prevIcon	= icon;
		}
	}
	//#endregion
	//#region Label
	interface				ILabel			extends IItem
	{
		label:								string | (() => string);
	}

	export class			Label			extends Item	implements ILabel
	{
		constructor(options?: ILabel)
		{
			super(options);

			this.label						= _.defaultTo(options && options.label,		String.empty);
		}

		label:								string | (() => string);

		public			render(pane, state: StringDictionary<string>)
		{
			this.id	= $.uniqueId();

	return	$('<span>')
			.prop('id', this.id)
			.text($.resolveOption(this.label, pane, String.empty))
			.toggle($.resolveOption(this.visible, pane, true))
			;
		}

		public			update(pane)
		{
			$('#' + this.id)
			.text($.resolveOption(this.label, pane, String.empty))
			;
		}
	}
	//#endregion
	//#region Seperator
	interface				ISeperator		extends IRibbonItem
	{
	}

	export class			Seperator		extends RibbonItem	implements ISeperator
	{
		constructor(options?: ISeperator)
		{
			super(options);
		}

		public				render(pane, state: StringDictionary<string>)
		{
			this.id	= $.uniqueId();

	return	$('<span class="separator">')
			.prop('id',	this.id)
			.toggle($.resolveOption(this.visible, pane, true))
			;
		}

		public				update(pane)
		{
			$(`#${this.id}`).toggle($.resolveOption(this.visible, pane, true));
		}
	}
	//#endregion
	//#region RibbonSection
	interface				IRibbonSection	extends IItem
	{
		label:									string;
		tools:									Array<IRibbonItem>;
	}

	export class			RibbonSection	extends Item	implements IRibbonSection
	{
		constructor(options?: IRibbonSection)
		{
			super(options);

			this.label							= _.defaultTo(options && options.label,		String.empty);
			this.tools							= _.defaultTo(options && options.tools,		new Array<RibbonItem>());
			this.barID							= null;
			this.active							= false;
		}

		public			label:					string;
		public			tools:					Array<RibbonItem>;
		public			barID:					string;

		public			active:					boolean;

		public			render(pane, state: StringDictionary<string>):			JQuery
		{
			this.id	= $.uniqueId();

	return	$('<div class="ribbon-section">')
			.prop('id', this.id)
			.toggle(this.active && $.resolveOption(this.visible, pane, true))
			.append(_.map(this.tools, (tool) => tool.render(pane, state)))
			;
		}

		public			renderBar(pane: any, ribbonID: string, onClick: (event: JQueryEventObject) => void):		JQuery
		{
			this.barID	= $.uniqueId();

	return	$('<input type="radio">')
			.prop('id', this.barID)
			.prop('checked',		this.active)
			.attr('name',			ribbonID)
			.attr('value',			this.label)
			.css('display', $.resolveOption(this.visible, pane, true)?  '': 'none')
			.on('click',			onClick)
			.add
			(	$('<label>')
				.attr('for', this.barID)
				.css('display', $.resolveOption(this.visible, pane, true)?  '': 'none')
				.text(this.label)
			);
		}

		public			update(pane, state: StringDictionary<string>)
		{
			let isActive = this.active && $.resolveOption(this.visible, pane, true);
			$(`#${this.id}`)
			.toggle(isActive)
			;

			if(isActive)
				_.each(this.tools, (tool) => tool.update(pane, state));
		}

		/**
		 * Call before updating toolbars with ribbons in case a ribbon section that 
		 * is marked active is now invisible. Select the first that is not invisible.
		 * @param tools
		 */
		public static fixActive(pane, tools: Array<Item>, state: StringDictionary<string>): void
		{
			for (let i = 0; i < tools.length; i++)
			{
				if (tools[i] instanceof Ribbon)
				{
					Tools.RibbonSection.fixActiveRibbonSection(pane, (<Ribbon>tools[i]).sections, state);
				}
			}
		}
		public static fixActiveRibbonSection(pane, tools: Array<IRibbonSection>, state: StringDictionary<string>): void
		{
			let makeActive: RibbonSection = null;
			for (let i = 0; i < tools.length; i++)
			{
				let rs = <RibbonSection> tools[i];
				let visible = $.resolveOption(rs.visible, pane, true);
				if (rs.active && !visible)
				{
					if (makeActive)
					{
						rs.active = false;
						makeActive.active = true;
						makeActive.update(pane, state);
						return;
					}
				}
				else if (!rs.active && visible)
					makeActive = rs;
				else if (rs.active && visible)
				{
					return;
				}

			}
			if (makeActive)
			{
				makeActive.active = true;
				makeActive.update(pane, state);
			}

		}

	}
	//#endregion
	//#region Ribbon
	interface				IRibbon			extends IItem
	{
		sections:								Array<IRibbonSection>;
		name:									string;
	}

	export class			Ribbon			extends Item
	{
		constructor(options?: IRibbon)
		{
			super(options);

			this.sections						= _.defaultTo(options && options.sections,	new Array<RibbonSection>());
			this.name							= _.defaultTo(options && options.name,		'ribbon');
		}

		public			sections:				Array<RibbonSection>;
		private			name:					string;

		public					render(pane, state: StringDictionary<string>)
		{
			if(this.sections.length > 0)
			{
				if(_.every(this.sections, (section) => !section.active))
				{
					if(this.name in state)
						_.each(this.sections, (section) => { section.active = (section.label === state[this.name]); });

					if(_.every(this.sections, (section) => !section.active))
					{
						this.sections[0].active	= true;
						state[this.name]		= this.sections[0].label;
					}
				}
			}

			this.id	= $.uniqueId();

	return	$('<div class="ribbon">')
			.prop('id', this.id)
			.css('display',	$.resolveOption(this.visible, pane, true) ? 'flex' : 'none')
			.append
			(	$('<div class="ribbon-bar">')
				.append
				(	_.map
					(	this.sections,
						(section) =>
						{
					return	section.renderBar
							(	pane,
								this.id,
								(event) =>
								{
									event.stopPropagation();

									_.each
									(	this.sections,
										(section) =>
										{
											if(section.active = $(`#${this.id}>.ribbon-bar>[value="${section.label}"]`).prop('checked'))
												state[this.name]	= section.label;

											section.update(pane, state);
										}
									);
								}
							);
						}
					)
				)
				.buttonset()
			)
			.append( _.map(this.sections, (section) => section.render(pane, state) ) )
			;
		}

		public update(pane, state: StringDictionary<string>)
		{
			let	visible	= $.resolveOption(this.visible, pane, true);

			$(`#${this.id}`).css('display',	visible ? 'flex' : 'none');

			if(visible)
				_.each(this.sections, (section) => section.update(pane, state));

			//		$('label[section=' + widget.state[i].sections[j].id + ']').toggle(visible).toggleClass('ui-state-active', widget.state[i].sections[j].active);
			_.each(this.sections, (section) => section.update(pane, state));
		}
	}
	//#endregion
	//#region OnOffSwitch
	interface				IOnOffSwitch	extends IItem
	{
		className?:							string;
		onOffClass?:						string;
		value?:								boolean | (() => boolean);
		label?:								string;
		onClick?:							(value: boolean) => void;
	}

	export class			OnOffSwitch		extends Item		implements IOnOffSwitch
	{
		constructor(options?: IOnOffSwitch)
		{
			super(options);

			this.className					= _.defaultTo(options && options.className,		null);
			this.onOffClass					= _.defaultTo(options && options.onOffClass,	null);
			this.value						= _.defaultTo(options && options.value,			false);
			this.onClick					= _.defaultTo(options && options.onClick,		$.noop);
			this.label						= _.defaultTo(options && options.label,			String.empty);
		}

		public			className:			string;
		public			onOffClass:			string;
		public			value:				boolean | (() => boolean);
		public			onClick:			(value: boolean) => void;
		public			label:				string;

		public			render(pane)
		{
			let	value	= this.value;
			let enabled	= this.enabled;

			this.id	= $.uniqueId();

	return	$('<div class="onOffSwitch">')
			.addClass(this.className)
			.toggle($.resolveOption(this.visible, pane, true))
			.append
			(	$('<div>')
				.addClass('label')
				.text(this.label || 'switch')
			)
			.append
			(	$('<div>')
				.prop('id', this.id)
				.addClass('switchcontainer')
				.addClass(this.onOffClass)
				.onoffSwitch( { disabled: !(_.isFunction(enabled) ? enabled() : enabled) } )
				.val(_.isFunction(value) ? value() : value)
				.on('change', () => { this.onClick($('#' + this.id).val()); })
			)
			;
		}

		public update(pane)
		{
			let	value	= this.value;
			let enabled	= this.enabled;

			$('#' + this.id)
			.onoffSwitch( { disabled: !(_.isFunction(enabled) ? enabled() : enabled) } )
			.toggle($.resolveOption(this.visible, pane, true))
			.val(_.isFunction(value) ? value() : value)
			;
		}
	}
	//#endregion
	//#region Menu
	interface				IMenu			extends IItem
	{
		onClick?:							() => void;
	}

	export class			Menu			extends Item
	{
		constructor(options?: IMenu)
		{
			super(options);

			this.onClick					= _.defaultTo(options && options.onClick,	$.noop);
		}

		onClick:							(anchor?: JQuery) => void;

		public			render(pane, state: StringDictionary<string>)
		{
			let self	= this;
			this.id		= $.uniqueId();

	return	$('<div class="menu" tabindex="0">')
			.prop('id', this.id)
			.toggle($.resolveOption(this.visible, pane, true))
			.toggleClass('ui-state-disabled', !$.resolveOption(this.enabled, pane, true))
			.on
			(	'click',
				function(event)
				{
					event.stopPropagation();
					event.preventDefault();

					if($.resolveOption(self.enabled, pane, true))
						 self.onClick.call(pane, $(`#${self.id}`));
				}
			)
			;
		}

		public			update(pane)
		{
			$('#' + this.id)
			.toggle($.resolveOption(this.visible, pane, false))
			.toggleClass('ui-state-disabled', !$.resolveOption(this.enabled, pane, true))
			;
		}
	}
}
