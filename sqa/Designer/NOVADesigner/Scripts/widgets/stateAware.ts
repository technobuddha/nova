namespace Widget.StateAware
{
	export interface Options
	{
		pageState?:						() => PageStateProxy;
		readonly?:						boolean;
	}

	export interface Widget extends JQueryUI.WidgetInstance
	{
		options:												Options;
		pageState:												PageStateProxy;
		isEditable:												boolean;

		_checkIsEditable(override?: boolean, force?: boolean):	void;
		_applyReadOnly(readonly: boolean):						void;

		/**
		Used by Error Display to indicate that the widget has been selected to be fixed by the user.
		By default, it supplies an animation moving and transforming a box from the source to widget.element.
		*/
		showError(source: JQuery, doFocus: boolean): JQueryPromise<void>;
		_showErrorCallback(): void;
	}

	const	_callError	= 'stateAware widgets must be created with a pageState that returns a PageStateProxy';

	$.widget
	(	'eliza.stateAware',
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				pageState:		null
			},
			_setOption:					function(key, value)
			{
				let widget	= <Widget>this;

				if(key === 'pageState')
					throw new Error('Changing the "pageState" option is not allowed.');

				widget._super(key, value);
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget	= <Widget>this;
				let options	= widget.options;
				let element	= widget.element;

				widget._super();
				widget.isEditable		= null;

				if(options.pageState)
				{
					if(_.isFunction(options.pageState))
					{
						widget.pageState	= options.pageState();
						if(!(widget.pageState instanceof PageStateProxy))
							throw new TypeError(_callError);

						widget.pageState
						.on
						(	'PAGE:editable PAGE:readonly',
							() => widget._checkIsEditable()
						)
					}
					else
						throw new TypeError(_callError);
				}

				element.addClass('stateAware');

				widget._checkIsEditable();
			},
			//#endregion
			//#region _destroy
			_destroy:					function()
			{
				let widget	= <Widget>this;

				if(widget.pageState)
					widget.pageState.destroy();

				widget._super();
			},
			//#endregion
			//#region _checkIsEditable
			_checkIsEditable:					function(override = false, force = false)
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let oldEditable	= widget.isEditable;
				let newEditable	= !override && !options.readonly && (!widget.pageState || widget.pageState.isEditable);

				if(oldEditable !== newEditable || force)
					widget._applyReadOnly(!newEditable)
			},
			//#endregion
			//#region _applyReadOnly
			// override to update the UI based on the readonly parameter
			// this class applies the style sheet class 'readonly' when readonly
			_applyReadOnly:				function(readonly)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				widget.isEditable	= !readonly;
				element.toggleClass('readonly', readonly);
			},
			//#endregion

			//#region showError
			/**
			Used by Error Display to indicate that the widget has been selected to be fixed by the user.
			By default, it supplies an animation moving and transforming a box from the source to widget.element.
			@param source - The element within Error Display that was selected. Used as a source for an animation.
			*/
			showError:	function(source: JQuery, doFocus: boolean)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				return $.Deferred<void>(function(defer)
					{
						Errors.animateErrorSelection(source, element, doFocus, function()
							{
								widget._showErrorCallback.call(widget);
								defer.resolve();
							});
						
					}
				).promise();

			},

			/**
			Called at the end of the animation from ShowError. Designed to be overridden.
			*/
			_showErrorCallback: function()
			{
			}
			//#endregion

		}
	);
}

interface JQueryElizaNamespace
{
	stateAware: JQueryUI.Widget;
}

interface JQuery
{
	stateAware(...args: any[]):		any;
}


