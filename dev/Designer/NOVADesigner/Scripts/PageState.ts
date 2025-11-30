class PageState
{
	constructor(widget: any)
	{
		this._widget			= widget;
		this._callbacks			= {};
		this._isEditable		= false;
		this._isTesting			= false;
		this._isLoading			= true;
		this._isDirty			= false;
		this._sinceCheckout		= 0;
		this._checkedOutTo		= null;
		this._appVersion		= null;
		this._theme				= UI.theme;
		this._mode				= 'normal';
		this._application		= null;
		this._applicationFn		= null;
		this._applicationType	= null;
		this._items				= new Object();
		this._testingSession	= null;
		this._lockedToLanguageCode = null;
	}

	private		_widget:						any;
	private		_callbacks:						{ [event: string]: JQueryCallback };
	private		_isEditable:					boolean;
	private		_isTesting:						boolean;
	private		_isLoading:						boolean;
	private		_isDirty:						boolean;
	private		_sinceCheckout:					number;
	private		_checkedOutTo:					string;
	private		_appVersion:					Versioning.AppVersion;
	private		_theme:							string;
	private		_mode:							string;
	private		_application:					Applications.Application;
	private		_applicationFn:					() => Applications.Application;
	private		_applicationType:				string;
	// Holds key value pairs associated with the GetItem, SetItem, RemoveItem functions.
	// The property names are the keys. The property values are the values.
	private		_items:							Object;
	private		_testingSession:				string;
	// Set to a language code. Establishes a mode in module editors that will display
	// two languages. One is not editable (locked) and is always English ('en')
	// The other is this language, and is editable.
	// Mode is off when null.
	private		_lockedToLanguageCode:			string;

	public		get proxy():					() => PageStateProxy			{ return ( function() { return new PageStateProxy(this); }).bind(this);  	};
	public		get widgetName():				string							{ return this._widget.widgetName;											};
	public		get widgetFullName():			string							{ return this._widget.widgetFullName;										};
	public		get page():						JQuery							{ return this._widget && this._widget.element;								};
	public		get sinceCheckout():			number							{ return this._sinceCheckout;												};
	public		get id():						string							{ return this._widget.element.uniqueId().prop('id');						};
	public		get application():				Applications.Application		{ return this._application;													};
	public		set application					(app: Applications.Application)
	{
		this._application		= app;
		this._applicationFn		= _.constant(app);
		this._applicationType	= app.$type.toSmallCase();
		this.fire('PAGE:setApplication');
	}
	public		get applicationFn():			() => any						{ return this._applicationFn;												}
	public		get applicationType():			string							{ return this._applicationType;												}
	public		get applicationId():			number							{ return (<any>this._application).ApplicationId;							}
	public		get isEditable():				boolean							{ return this._isEditable;													}
	public		get isTesting():				boolean							{ return this._isTesting;													}
	public		get isLoading():				boolean							{ return this._isLoading;													}
	public		get isDirty():					boolean							{ return this._isDirty;														}
	public		get appVersion():				Versioning.AppVersion			{ return this._appVersion;													}
	public		set appVersion(version: Versioning.AppVersion)					{ this._appVersion = version;												}
	public		get testingSession():			string							{ return this._testingSession;												}
	public		get isAppVersion():				boolean							{ return this._appVersion != null;											}
	public		get theme():					string							{ return this._theme;														}
	public		set theme						(name: string)
	{
		if(this._theme !== name)
		{
			this._theme	= name;
			this.fire('PAGE:theme', name);
		}
	}
	public		get mode():						string							{ return this._mode;														}
	public		set mode						(mode: string)
	{
		if(this._mode !== mode)
		{
			this._mode	= mode;
			this.fire('PAGE:mode', mode);
		}
	}
	public get lockedToLanguageCode(): string
	{
		return this._lockedToLanguageCode;
	}

	/**
	 * In addition to setting the flag, it fires events to establish or remove a lock.
	 * The events are "MODULE:setLanguageLock" and "MODULE:clearLanguageLock".
	 * "MODULE:setLanguageLock" event passes the language code.
	 * "MODULE:clearLanguageLock" event passes no parameters.
	 * @param code - A langauge code to set the lock and null to clear the lock.
	 */
	public set lockedToLanguageCode(code: string)
	{
		if (this._lockedToLanguageCode !== code)
		{
			this._lockedToLanguageCode = code;
			this.fire('PAGE:preLanguageLock');
			try
			{
				if (code)
					this.fire('MODULE:setLanguageLock', code);
				else
					this.fire('MODULE:clearLanguageLock');
			}
			finally
			{
				this.fire('PAGE:postLanguageLock');
			}
		}
	}

	public		on(events: string, callback: (...args: any[]) => void): PageState
	{
		_.each
		(	events.compressWhitespace().trim().split(String.space),
			(event: string) =>
			{
				if(!(event in this._callbacks))
					this._callbacks[event]	= $.Callbacks();

				this._callbacks[event].add(callback);
			}
		)

		return this;
	}
	public		off(events: string, callback?: (...args: any[]) => void): PageState
	{
		_.each
		(	events.compressWhitespace().trim().split(String.space),
			(event: string) =>
			{
				if(event in this._callbacks)
				{
					if(callback)
						this._callbacks[event].remove(callback);
					else
						this._callbacks[event].empty();
				}
			}
		);

		return this;
	}
	public		fire(event, ...args: any[]): PageState
	{
		if(event in this._callbacks)
			this._callbacks[event].fire.apply(this, args);

		return this;
	}
	public		editable(value: boolean): PageState
	{
		if(this._isEditable !== value)
		{
			this._isEditable	= value;
			this.fire(value ? 'PAGE:editable' : 'PAGE:readonly');
		}
		return this;
	}
	public		testing(value: boolean, name?: string): PageState
	{
		if(this._isTesting !== value)
		{
			this._isTesting			= value;
			this._testingSession	= _.defaultTo(name, null);
			this.fire('PAGE:testing', value);
		}
		return this;
	}
	public		preventCheckInPrompt(): PageState
	{
		this._isEditable	= false;

		return this;
	}
	public		loading(value: boolean): PageState
	{
		if(this._isLoading !== value)
		{
			this._isLoading	= value;
			this.fire(value ? 'PAGE:loading' : 'PAGE:loaded');
		}

		return this;
	}
	public		changed(): PageState
	{
		if(!this._isDirty)
		{
			this._isDirty	= true;

			switch(this._sinceCheckout)
			{
				case 0:	// not changed
				{
					this._sinceCheckout	= 1;
					break;
				}

				case 1:	// changed
					break;

				case 2:	// saved
				{
					this._sinceCheckout	= 3;
					break;
				}

				case 3: // saved and then changed
					break;
			}
		}

		return this;
	}
	public		saved(): PageState
	{
		this._isDirty	= false;

		if(_.isNil(this._checkedOutTo))
		{
		//	console.trace('Attempting to save when not checked out.');		//eslint-disable-line no-console
		}
		else
		{
			switch(this._sinceCheckout)
			{
				case 0: // not changed
				case 1: // changed
				{
					this._sinceCheckout	= 2;
					break;
				}

				case 2: // saved
					break;

				case 3:	// saved and then changed
				{
					this._sinceCheckout = 2;
					break;
				}
			}
		}

		return this;
	}
	public		revertChanged(): PageState
	{
		this._isDirty	= false;

		switch(this._sinceCheckout)
		{
			case 0:
				break;

			case 1:
			{
				this._sinceCheckout	= 0;
				break;
			}

			case 2:
				break;

			case 3:
			{
				this._sinceCheckout = 2;
				break;
			}
		}

		return this;
	}
	public		checkedOut(userName: string): PageState
	{
		this._checkedOutTo	= userName;
		this.initTrackingCheckout();

		return this;
	}
	public		checkedIn(): PageState
	{
		this._checkedOutTo	= null;
		this.initTrackingCheckout();

		return this;
	}
	public		initTrackingCheckout(): PageState
	{
		this._isDirty		= false;
		this._sinceCheckout	= 0;

		return this;
	}

	// Retrieves a value based on the key.
	// If not found, it returns undefined.
	public		getItem(key: string): any
	{
		return this._items[key];
	}

	// Assigns a value to the items collection.
	// If the key already exists, it is overwritten
	public		setItem(key: string, value: any): void
	{
		this._items[key] = value;
	}

	// Removes a key value pair, returning the value
	// or undefined.
	public		removeItem(key:string): any
	{
		let val = this._items[key];
		delete this._items[key];
		return val;
	}

	public		addPrefix(ID: string): string
	{
		return this.appVersion ? 'Version' + this.appVersion.ID + '_' + ID : ID;
	}

	public		stripPrefix(ID: string): string
	{
		if(this.appVersion)
		{
			let	prefix	= 'Version' + this.appVersion.ID + '_';
			if(ID.startsWith(prefix))
				return ID.substr(prefix.length);
		}
		return ID;
	}

	public		static resolve(pagePageStateProxy: any/*pageState || () => pageState*/): PageStateProxy
	{
		if(_.isNil(pagePageStateProxy))
			return null;
		else
		if(_.isFunction(pagePageStateProxy))
			return pagePageStateProxy();
		else
			return pagePageStateProxy.proxy();
	}
}

class PageStateProxy
{
	constructor(state: PageState)
	{
		this._state		= state;
		this._callbacks	= {};
	}

	private		_state:							PageState;
	private		_callbacks:						{ [event: string]: Array<(...args: any[]) => void> };

	public		get proxy():					() => PageStateProxy			{ return this._state.proxy;													}
	public		get widgetName():				string							{ return this._state.widgetName;											}
	public		get widgetFullName():			string							{ return this._state.widgetFullName;										}
	public		get page():						JQuery							{ return this._state.page;													}
	public		get id():						string							{ return this._state.id;													}
	public		get isEditable():				boolean							{ return this._state.isEditable;											}
	public		get isTesting():				boolean							{ return this._state.isTesting;												}
	public		get isDirty():					boolean							{ return this._state.isDirty;												}
	public		get isLoading():				boolean							{ return this._state.isLoading;												}
	public		get application():				Applications.Application		{ return this._state.application;											}
	public		get applicationFn():			() => Applications.Application	{ return this._state.applicationFn;											}
	public		get applicationType():			string							{ return this._state.applicationType;										}
	public		get applicationId():			number							{ return this._state.applicationId;											}
	public		get sinceCheckout():			number							{ return this._state.sinceCheckout;											}
	public		get appVersion():				Versioning.AppVersion			{ return this._state.appVersion;											}
	public		set appVersion(version: Versioning.AppVersion)					{ this._state.appVersion = version;											}
	public		get isAppVersion():				boolean							{ return this._state.isAppVersion;											}
	public		get theme():					string							{ return this._state.theme;													}
	public		get testingSession():			string							{ return this._state.testingSession;										}
	public		get mode():						string							{ return this._state.mode;													}
	public		get lockedToLanguageCode(): 	string							{ return this._state.lockedToLanguageCode;}
	public		set lockedToLanguageCode(code: string)							{ this._state.lockedToLanguageCode = code;}
	public		changed():						PageStateProxy					{ this._state.changed(); return this;										}
	public		fire(event: string, ...args: any[]): PageStateProxy
	{
		if(_.isArray(args))
			args.unshift(event);
		else
			args	= [ event ];

		this._state.fire.apply(this._state, args);

		return this;
	}
	public		on(events: string, callback: (...args: any[]) => void): PageStateProxy
	{
		_.each
		(	events.compressWhitespace().trim().split(String.space),
			(event: string) =>
			{
				if(!(event in this._callbacks))
					this._callbacks[event]	= [];
				this._callbacks[event].push(callback);
			}
		);

		this._state.on(events, callback);

		return this;
	}
	public		off(events: string, callback: (...args: any[]) => void): PageStateProxy
	{
		_.each
		(	events.compressWhitespace().trim().split(String.space),
			(event: string) =>
			{
				if(event in this._callbacks)
				{
					if(callback)
					{
						this._state.off(event, callback);

						this._callbacks[event].removeValue(callback);
						if(this._callbacks[event].length === 0)
							delete this._callbacks[event];
					}
					else
					{
						_.each
						(	this._callbacks[event],
							(cb: (...args: any[]) => void) =>
							{
								this._state.off(event, cb);
							}
						);
						delete this._callbacks[event];
					}
				}
			}
		);

		return this;
	}

	// Retrieves a value based on the key.
	// If not found, it returns undefined.
	public		getItem(key: string): any
	{
		return this._state.getItem(key);
	}

	// Assigns a value to the items collection.
	// If the key already exists, it is overwritten
	public		setItem(key: string, value: any): void
	{
		return this._state.setItem(key, value);
	}

	// Removes a key value pair, returning the value
	// or undefined.
	public		removeItem(key:string): any
	{
		return this._state.removeItem(key);
	}

	public		addPrefix(ID: string): string
	{
		return this._state.addPrefix(ID);
	}

	public		stripPrefix(ID: string): string
	{
		return this._state.stripPrefix(ID);
	}

	public		destroy(): void
	{
		_.each
		(	this._callbacks,
			(list: Array<(...args: any[]) =>void>, event: string) =>
			{
				_.each
				(	list,
					(cb: (...args: any[]) => void) =>
					{
						this._state.off(event, cb);
					}
				);
			}
		);

		this._callbacks.clear();
	}
}
