namespace JQueryExtensions
{
	let	_init	= $.Widget.prototype._init;

	$.Widget.prototype._init	= function()
	{
		if(_init()) _init.call(this);
		let widget	= this;
		let element	= widget.element;
		let data	= element.data(widget.widgetFullName);

		while(Object.getPrototypeOf(Object.getPrototypeOf(widget)).widgetFullName)
		{
			element.data(Object.getPrototypeOf(Object.getPrototypeOf(widget)).widgetFullName, data);
			widget = Object.getPrototypeOf(widget);
		}
	};
}
