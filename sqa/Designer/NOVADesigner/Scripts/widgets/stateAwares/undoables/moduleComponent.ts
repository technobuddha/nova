namespace Widget.ModuleComponent
{
	import Value	= ModuleComponents.ModuleComponent;

	export interface Options extends Widget.Undoable.Options
	{
		module?:			() => Modules.Module;
		inLoop?:			boolean;
		language?:			string;

		'select'?:			boolean;
		'edit'?:			boolean;
		'copy'?:			boolean;
		'delete'?:			boolean;
		'paste'?:			boolean;
		'lock'?:			boolean;
		'move'?:			boolean;
		'transform'?:		boolean;
		'prompts'?:			boolean;
		'preview'?:			boolean;
		'options'?:			boolean;
		'review'?:			boolean;
	}

	export interface Widget  extends Widget.Undoable.Widget
	{
		options:																Options;

		_onFocusin(event: JQueryEventObject):									void;
		_onFocusout(event: JQueryEventObject):									void;
		_onMouseover(event: JQueryEventObject):									void;
		_onMouseout(event: JQueryEventObject):									void;
		_passthroughOptions(extend?: any):										Widget.ModuleComponent.Options;
		_content():																JQuery;
		_lane():																JQuery;
		_onChildAdded():														void;
		_onChildRemoved():														void;

		lock(locked: boolean):													void;
		transformMenu():														any[];	//TODO NOVA_1345 should be typed
		optionsDialog():														void;
		test(profile: Widget.ProfileSheet.Profile, override?: boolean):			boolean;
		filter(filtered: boolean):												void;
		remove():																void;
		inserted():																void;
		startTestSession():														void;
		setValue(value: Value):													JQueryPromise<void>;
		getValue():																Value;
		components():															JQuery;
		renameDefinition(originalName: string, newName: string):				boolean;
		demandCheckIsEditable(override: boolean, force: boolean):					void;
	}

	$.widget
	(	'eliza.moduleComponent',
		$.eliza.undoable,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				module:				null,
				inLoop:				false,

				'select':			true,
				'edit':				true,
				'copy':				true,
				'delete':			true,
				'paste':			true,
				'move':				true,
				'lock':				true,
				'transform':		false,
				'prompts':			false,
				'preview':			true,
				'options':			false,
				'review':			true,
			},
			_setOption:				function(key, value)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super(key, value);

				if(key === 'transform')
					element.toggleClass('canTransform', value);
				else
				if(key === 'options')
					element.toggleClass('hasOptions', value);
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let options	= widget.options;

				widget._super();

				element
				.addClass('moduleComponent')
				.toggleClass('canTransform',	options.transform)
				.toggleClass('hasOptions',		options.options)
				.append
				(	$('<div>')
					.moduleComponentMenu(widget._passthroughOptions())
				)
				.append
				(	$('<div>')
					.reviewMenu(widget._passthroughOptions())
				)
				.append
				(	$('<div class="filter">')
					.text('■ ■ ■')
					.on
					(	'click',
						function()
						{
							element.removeClass('filtered');
						}
					)
				)
				.on('focusin',		(event) => widget._onFocusin(event))
				.on('focusout',		(event) => widget._onFocusout(event))
				.on('mouseover',	(event) => widget._onMouseover(event))
				.on('mouseout',		(event) => widget._onMouseout(event))
				.on('childAdded',	()=> widget._onChildAdded())
				.on('childRemoved',	()=> widget._onChildRemoved())
				;
			},
			//#endregion
			//#region override(undoable) _checkIsEditable
			_checkIsEditable:					function(override = false, force = false)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				if (element.hasClass('locked'))
					override = true;
				else if (widget.pageState.lockedToLanguageCode && element.closest('.languageLocked').length > 0)
					override = true;

				widget._super(override, force);
			},
			//#endregion
			//#region _onFocusin
			_onFocusin:							function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(element.is($(event.target).closest('.moduleComponent')))
				{
					$('.editor-open').removeClass('editor-open');
					element.addClass('editor-open');
				}
			},
			//#endregion
			//#region _onFocusout
			_onFocusout:						function(event)
			{
				$('.editor-open').removeClass('editor-open');
			},
			//#endregion
			//#region _onMouseover
			_onMouseover:						function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.stopPropagation();
				element.addClass('hover');
			},
			//#endregion
			//#region _onMouseout
			_onMouseout:						function(event)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				event.stopPropagation();
				element.removeClass('hover');
			},
			//#endregion
			/**
			 * Supports the 'childAdded' event.
			 * Called when there is a strong parent child relationship, such as with Case/When
			 * and Select/SelectConditionBlock, to indicate a child was added.
			 */
			_onChildAdded:	function()
			{
			
			},
			/**
			 * Supports the 'childAdded' event.
			 * Called when there is a strong parent child relationship, such as with Case/When
			 * and Select/SelectConditionBlock, to indicate a child was removed.
			 */
			_onChildRemoved: function()
			{
			
			},

			//#region _passThroughOptions
			_passthroughOptions:				function(extend?)
			{
				let widget	= <Widget>this;
				let options	= widget.options;

				return $.extend({ pageState: widget.pageState.proxy, module: options.module, inLoop: options.inLoop, language: options.language }, extend) as Widget.ModuleComponent.Options;
			},
			//#endregion
			//#region _content
			_content:						function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return element.children('.border').children('.content');
			},
			//#endregion
			//#region _lane
			_lane:							$.noop,
			//#endregion
			//#region override(undoable) validate
			validate:							function(errorMessage?)
			{
				let	widget		= <Widget>this;
				let element		= widget.element;
				let options		= widget.options;
				let component	= widget.getValue();
				let module		= options.module();

				if(!errorMessage)
				{
					let	parentElement	= element.parent().closest('.moduleComponent');
					let parentComponent	= parentElement.length > 0 ? parentElement.moduleComponent('getValue') : null;

					if(!component.allowedIn(module, parentComponent))
					{
						errorMessage = '"' + component.legend() + '" is not allowed within a ' + module.legend().toLowerCase() + 'module';
					}
				}

				widget._super(errorMessage);
			},
			//#endregion
			//#region override(undoable) setValue
			setValue:							function(component)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let content	= widget._content();

				return $.Deferred<void>(function(defer)
				{
					if(component instanceof ModuleComponents.ModuleComponent)
					{
						Errors.clear(element);

						element
						.prop('id',					widget.pageState.addPrefix(component.ID))
						.toggleClass('locked',		component.Locked)
						;

						defer.resolve();
					}
					else
						throw new TypeError('setValue must be called with a ModuleComponent object');
				}).promise();
			},
			//#endregion
			//#region override(undoable) getValue
			getValue:							function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let content		= widget._content();

		return	{
					ID:				widget.pageState.stripPrefix(element.prop('id')),
					Locked:			element.hasClass('locked'),
				} as Value;
			},
			//#endregion
			//#region lock
			lock:						function(locked)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.do(() => element.toggleClass('locked', locked));
				widget._checkIsEditable();
			},
			//#endregion
			//#region transformMenu
			transformMenu:				function()
			{
				return [];
			},
			//#endregion
			//#region test
			test:						function(profile, override)
			{
				return _.defaultTo(override, null);
			},
			//#endregion
			//#region filter
			filter:						function(filtered)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.toggleClass('filtered', filtered === false);
			},
			//#endregion
			//#region remove
			remove:								function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				if (widget.isEditable)
					element.next('.inserter').inserter('removeBefore');
			},
			//#endregion
			//#region inserted
			inserted:							$.noop,
			//#endregion
			//#region components
			components:			function()
			{
				let widget	= <Widget>this;
				let lane	= widget._lane();

				if(lane)
					return lane.find('.moduleComponent');
				else
					return $();
			},
			//#endregion
			//#region renameDefinition
			/**
			Subclasses that hold Definition names will rename if they match to OriginalName.
			*/
			renameDefinition: function (originalName: string, newName: string):	boolean
			{
				let widget = <Widget>this;
				let component = widget.getValue();
				if (component && component.renameDefinition(originalName, newName))
				{
					widget.setValue(component);
					return true;
				}

				return false;

			},
			//#endregion
			/**
			 * _checkIsEditable is a private function. Sometimes - such as in locking languages,
			 * we need module components to change their readonly state on demand.
			 * @param override 
			 * @param force 
			 * @returns {} 
			 */
			demandCheckIsEditable: function(override=false, force=false): void
			{
				(<Widget>this)._checkIsEditable(override, force);
			}

		}
	);
}

interface JQueryElizaNamespace
{
	moduleComponent(options?: Widget.ModuleComponent.Options, element?: JQuery): Widget.ModuleComponent.Widget;
}

interface JQuery
{
	moduleComponent:
	{
		():																	JQuery;
		(options: Widget.ModuleComponent.Options):							JQuery;
		(method: 'transformMenu'):											any;			//NOVA-1345 TODO
		(method: 'optionsDialog'):											JQuery;
		(method: 'lock',			locked: boolean):						JQuery;
		(...args: any[]):													any;
	}
}


