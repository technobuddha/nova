namespace Widget.Satellite
{
	import Menu = Widget.PopupMenu.Menu;

	//#region SatelliteState
	interface SatelliteState
	{
		profile:												Widget.ProfileSheet.Profile;
		on(event: string, callback: (...args: any[]) => void):	void;
		off(event: string, callback: (...args: any[]) => void):	void;
		fire(event: string):									void;
	}

	namespace SatelliteState
	{
		let _callbacks		= <StringDictionary<JQueryCallback>>{};
		let _profile		= {};

		//#region profile
		export declare let profile:	any;
		Object.defineProperty
		(	SatelliteState,
			'profile',
			{
				enumerable:		true,
				configurable:	false,
				get:			() =>		_profile,
				set:			(value) =>	{ _profile = value;	SatelliteState.fire('PROFILE:updated', _profile); }
			}
		);
		//#endregion
		//#region on
		export function on(events: string, callback: () => void): void
		{
			_.each
			(	events.replace(/\s+/g, ' ').trim().split(' '),
				function(event)
				{
					if(!(event in _callbacks))
						_callbacks[event] = $.Callbacks();

					_callbacks[event].add(callback);
				}
			);

			return this;
		}
		//#endregion
		//#region off
		export function off(events: string, callback: () => void): void
		{
			_.each
			(	events.replace(/\s+/g, ' ').trim().split(' '),
				function(event)
				{
					if(event in _callbacks)
					{
						if(callback)
							_callbacks[event].remove(callback);
						else
							_callbacks[event].empty();
					}
				}
			);

			return this;
		}
		//#endregion
		//#region fire
		export function fire(event: string, ...args: any[]): void
		{
			if(event in _callbacks)
			{
				let name = event;

				Array.prototype.shift.call(arguments);
				_callbacks[name].fire.apply(this, arguments);
			}
		}
		//#endregion
	};
	//#endregion

	export interface Options
	{
		supportsPageTheme?:								boolean;
	}

	export interface Widget		extends JQueryUI.WidgetInstance
	{
		options:																Options;

		satelliteState?:														SatelliteState;
		theme?:																	string;

		_onMenuClick(event: JQueryEventObject, ui: any, target: JQuery):		void;
		_onCloseClick(event: JQueryEventObject, ui: any):						void;
		_userMenu():															Array<Menu>;
		_systemMenu():															Array<Menu>;

		close():																void;
		pageCreated(pageState: PageStateProxy):									void;
	}


	$.widget
	(	'eliza.satellite',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				supportsPageTheme:	false
			},
			//#endregion
			//#region _create
			_create:											function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget.satelliteState	= SatelliteState;
				widget.theme			= UI.theme;

				element
				.addClass('satellite')
				.addClass(widget.theme);
			},
			//#endregion
			//#region _onCloseClick
			_onCloseClick:										function(event, ui)
			{
				let widget	= <Widget>this;

				widget.close();
			},
			//#endregion
			//#region _onMenuClick
			_onMenuClick:										function(event, ui, target)
			{
				let widget	= <Widget>this;
				let element	= widget.element;
				let popup	= $('<ul>').popupMenu( { my: 'left top', at: 'left top', anchor: target, collision: 'flip' });
				let um		= widget._userMenu();
				let sm		= widget._systemMenu();

				event.stopPropagation();
				event.preventDefault();

				if(um && um.length)
				{
					_.each
					(	um,
						function(menu)
						{
							popup.popupMenu('addMenu', menu);
						}
					);
				}

				if(sm && sm.length)
				{
					if(um && um.length)
						sm[0].separator	= true;

					_.each
					(	sm,
						function(menu)
						{
							popup.popupMenu('addMenu', menu);
						}
					);
				}

				popup.focus();
			},
			//#endregion
			//#region _userMenu
			_userMenu:											$.noop,
			//#endregion
			//#region _systemMenu
			_systemMenu:										$.noop,
			//#endregion
			//#region close
			close:												$.noop,
			//#endregion
			//#region pageCreated
			pageCreated:										function(pageState)
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;
				let theme	= UI.theme;
				let active	= true;

				pageState
				//#region on PAGE:activated
				.on
				(	'PAGE:activated',
					function()
					{
						if(options.supportsPageTheme)
						{
							element.removeClass(widget.theme).addClass(theme);
							widget.theme	= theme;
						}

						active	= true;
					}
				)
				//#endregion
				//#region on PAGE:deactivated
				.on
				(	'PAGE:deactivated',
					function()
					{
						if(active && options.supportsPageTheme)
							element.removeClass(theme).addClass(UI.theme);

						active	= false;
					}
				)
				//#endregion
				//#region on PAGE:theme
				.on
				(	'PAGE:theme',
					function(pageTheme)
					{
						if(options.supportsPageTheme)
						{
							if(active)
							{
								element.removeClass(theme).addClass(pageTheme);
								widget.theme	= pageTheme;
							}

							theme	= pageTheme;
						}
					}
				)
				//#endregion
				//#region on PAGE:closed
				.on
				(	'PAGE:closed',
					function()
					{
						if(options.supportsPageTheme)
						{
							element.removeClass(theme).addClass(UI.theme);
						}
					}
				);
				//#endregion
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	satellite: JQueryUI.Widget;
}

interface JQuery
{
	satellite(...args: any[]):		any;
}
