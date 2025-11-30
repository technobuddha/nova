declare namespace Timepicker
{
	interface OptionsBag
	{
		timeFormat?:													string;
		defaultTime?:													Date | 'now' | string;
		minTime?:														Date | string;
		minHour?:														number;
		minMinutes?:													number;
		maxTime?:														Date | string;
		maxHour?:														number;
		maxMinutes?:													number;
		startTime?:														Date | string;
		startHour?:														number;
		startMinutes?:													number;
		interval?:														number;
		dropdown?:														boolean;
		dynamic?:														boolean;
		scrollbar?:														boolean;
		change?:														(Date) => void;
	}
}

interface JQuery
{
	timepicker():																	JQuery;
	timepicker(options: Timepicker.OptionsBag):										JQuery;
	timepicker(methodName: string, ...args: any[]):									any;
	timepicker(methodName: 'instance'):												JQueryUI.Widget;
	timepicker(methodName: 'option', optionName: string):							any;
	timepicker(methodName: 'option', optionName: string, optionValue: any):			JQuery;
	timepicker(methodName: 'option', options: Timepicker.OptionsBag):				JQuery;
}
