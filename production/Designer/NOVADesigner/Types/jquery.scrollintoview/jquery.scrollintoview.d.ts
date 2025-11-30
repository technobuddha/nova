declare namespace ScrollIntoView
{
	interface OptionsBag
	{
		duration?:														number;
		direction?:														"both" | "x" | "y" | "vertical" | "horizontal";
		complete?:														() => void;
	}
}

interface JQuery
{
	scrollintoview(options?: ScrollIntoView.OptionsBag):			JQuery;
}
