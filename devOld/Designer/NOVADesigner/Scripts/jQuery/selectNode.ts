interface JQuery
{
	selectNode():			JQuery;
}


namespace JQueryExtensions
{
	$.fn.selectNode		= function()
	{
		var selection	= document.getSelection();
		var range		= document.createRange();
		var node		= <Node>$(this).get(0);

		if(node.nodeType !== Node.TEXT_NODE)
			node = node.firstChild;
		$(this).data('ignoreFocus', true);
		range.selectNodeContents(node);
		selection.removeAllRanges();
		selection.addRange(range);
		$(this).focus();
		$(this).data('ignoreFocus', false);
	};
}
