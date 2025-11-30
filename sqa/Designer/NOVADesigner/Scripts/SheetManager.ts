namespace SheetManager
{
	//#region _add
	function _add(selector)
	{
		switch($.type(selector))
		{
			case 'array':
			{
				$.each(selector, function(i, value) { _add(value); } );
				break;
			}
			case 'object':
			{
				$('.sheetManager').append(selector);
				break;
			}
		}
	}
	//#endregion
	//#region _minimize
	function _minimize(selector)
	{
		switch($.type(selector))
		{
			case 'array':
			{
				$.each(selector, function(i, value) { _minimize(value); } );
				break;
			}
			case 'string':
			{
				_minimize($(selector));
				break;
			}
			case 'object':
			{
				if(selector.is(':visible') && (selector.hasClass('normal') || selector.hasClass('maximized')))
				{
					if(selector.hasClass('page'))
						selector.page('minimize');
					else
						selector.trigger('minimize');
				}
				break;
			}
		}
	}
	//#endregion
	//#region _restore
	function _restore(selector)
	{
		switch($.type(selector))
		{
			case 'array':
			{
				$.each(selector, function(i, value) { _restore(value); } );
				break;
			}
			case 'string':
			{
				_restore($(selector));
				break;
			}
			case 'object':
			{
				if(selector.is(':visible') && !selector.hasClass('normal'))
				{
					if(selector.hasClass('page'))
						selector.page('restore');
					else
						selector.trigger('restore');
				}
				break;
			}
		}
	}
	//#endregion
	//#region _close
	function _close(selector)
	{
		switch($.type(selector))
		{
			case 'array':		$.each(selector, function(i, value) { _close(value); } );					break;
			case 'object':		selector.remove();															break;
		}
	}
	//#endregion
	//#region _visible
	function _visible(selector)
	{
		switch($.type(selector))
		{
			case 'array':
			{
				$.each(selector, function(i, value) { _visible(value); } );
				break;
			}
			case 'string':
			{
				_visible($(selector));
				break;
			}
			case 'object':
			{
				if((!selector.is(':visible') || !selector.hasClass('normal')) && !selector.hasClass('closed'))
				{
					if(selector.hasClass('page'))
						selector.show().page('restore');
					else
						selector.show().trigger('restore');
				}
				break;
			}
		}
	}
	//#endregion
	//#region _invisible
	function _invisible(selector)
	{
		switch($.type(selector))
		{
			case 'array':
			{
				$.each(selector, function(i, value) { _invisible(value); } );
				break;
			}
			case 'string':
			{
				_invisible($(selector));
				break;
			}
			case 'object':
			{
				if(selector.is(':visible'))
					selector.hide();
				break;
			}
		}
	}
	//#endregion
	//#region execute
	export function execute(command)
	{
		if(command)
		{
			_close(command.close);
			_add(command.add);
			_minimize(command.minimize);
			_invisible(command.invisible);
			_restore(command.restore);
			_visible(command.visible);
			if(command.restoreExplorerWhenEmpty)
			{
				if($('.sheet.expanded').length === 0)
					$('#explorer').trigger('restore');
			}
		}
	}
	//#endregion
	//#region add
	export function add(sheet)
	{
		$('.sheetManager').append(sheet);
	}
	//#endregion
	//#region restore
	export function restore(selector)
	{
		_restore(selector);
	}
	//#endregion
	//#region minimize
	export function minimize(selector)
	{
		_minimize(selector);
	}
	//#endregion
	//#region close
	export function close(sheet)
	{
		if(sheet)
		{
			sheet.trigger('close').remove();
		}
	}
	//#endregion
	//#region restoreExplorerWhenEmpty
	export function restoreExplorerWhenEmpty()
	{
		if($('.sheet.expanded').length === 0)
		{
			$('#explorer').trigger('restore');
		}
	}
	//#endregion
}
