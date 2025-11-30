declare namespace JQueryUI
{
	interface	WidgetInstance
	{
		defaultElement?:					string;
		document?:							Document;
		element?:							JQuery;
		namespace?:							string;
		options?:							WidgetOptions;
		uuid?:								string;
		version?:							string;
		widgetEventPrefix?:					string;
		widgetFullName?:					string;
		widgetName?:						string;
		window?:							Window;

		_create:							() => void;
		_destroy:							() => void;
		_setOption:							(key: string, value: any) => void;
		_setOptions:						(options: any)											=> JQuery;

		_delay?:							()														=> number;
		_focusable?:						(element: JQuery)										=> JQuery;
		_getCreateEventDate?:				()														=> any;
		_getCreateOptions?:					()														=> any;
		_hide?:								(element: JQuery, option: any, callback: () => void)	=> JQuery;
		_hoverable?:						(element: JQuery)										=> JQuery;
		_init?:								()														=> JQuery;
		_off?:								(element: JQuery, eventName: string)					=> JQuery;
		//_on?:								(handlers: { [key: string]: (event?: JQueryEventObject, ui?: any) => any })	=> JQuery;
		//_on?:								(element: JQuery, handlers: { [key: string]: (event?: JQueryEventObject, ui?: any) => any })	=> JQuery;
		//_on?:								(bool, element: JQuery, handlers: { [key: string]: (event?: JQueryEventObject, ui?: any) => any })	=> JQuery;
		_show?:								(element: JQuery, option: any, callback?: () => void)	=> JQuery;
		_super?:							(...args: any[])										=> any;
		_superApply?:						(arguments: IArguments)										=> JQuery;
		_trigger?:							(type: string, event?: Event, data?: any)				=> boolean;

		//destroy?:							() => JQuery();
		//disable?:							() => JQuery();
		//enable?:							() => JQuery();
		//instance?:							() => JQueryUIWidgetInstance;
		//option?:
	}
}