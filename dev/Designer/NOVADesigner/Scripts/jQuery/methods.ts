interface JQueryStatic
{
	uniqueId():																				string;
	whenAll<T>(deferreds: Array<T|JQueryPromise<T>>):										JQueryPromise<T>;
	resolveOption<T>(value: T | ((...args: any[]) => T), context: any, defaultVal: T):		T;
	jsonToDate(original: string):															Date;
}

interface JQuery
{
	_text():																				string;
	_text(text: string|number|boolean):														JQuery;
	_text(func: (index: number, text: string) => string):									JQuery;
	_val():																					any;
	_val(value: string|string[]|number):													JQuery;
	_val(func: (index: number, value: string) => string):									JQuery;
	focusNext(step?: number):																JQuery;
	focusPrev(step?: number):																JQuery;
	getPath(relativeTo?: JQuery):															string;
	nextRemove():																			JQuery;
	prevRemove():																			JQuery;
	getText():																				string;
	getLength():																			number;
	scrollIntoView():																		JQuery;
	farthest(selector: string):																JQuery;
	findPrev(selector: string):																JQuery;
	findNext(selector: string):																JQuery;
	setSelectionRange(start: number, end: number, direction?: string):						JQuery;
}

namespace JQueryExtensions
{
	const	_val		= $.fn.val;
	const	_text		= $.fn.text;
	let		uuid		= 0;

	//#region static methods
	$.extend
	(	$,
		{
			uniqueId:	function()		{ return 'ui-id-' + (++uuid); },
			whenAll:	function(array)	{ return $.when.apply($, array); },
			// When the options has an attribute, it may be a function or value.
			// This calls the function to get the value, when a function is supplied.
			// You can pass in the option attribute even if its undefined, and it will use the default value.
			// * value - The actual value to return. If it is a function, it will be called
			//   to get the final value.
			// * context - If value is a function, context is used as 'this' by the function.
			// * defaultVal - When value is null or undefined, return this value.
			resolveOption: function(value, context, defaultVal)
			{
				if (_.isNil(value))
					return defaultVal;
				return _.isFunction(value) ? value.call(context) : value;
			},

			// Takes a string in the .net date format of
			// /Date(digits)/ and returns a javascript Date object.
			// The digits are ticks that are supported by new Date(here).
			jsonToDate: function(original)
			{
				if (typeof original === 'string')
				{
					let digits = /\/Date\((\d*)(?:([\-\+])(\d{4}))?\)\//.exec(original);
					// digits[1] - datetime
					// digits[2] - '+', '-', or undefined for timezone
					// digits[3] - timezone shift or undefined
					if (digits)
					{
						let msSinceStart = parseInt(digits[1]);
						if (digits[3] !== undefined)
						{
							let utcOffset = parseInt(digits[3]) * 3600 * 10;
							if (digits[2] === '-')
								msSinceStart -= utcOffset;
							else
								msSinceStart += utcOffset;
						}
						return new Date(msSinceStart);
					}
				}
				return original;
			},

		}
	);
	//#endregion

	//#region instance methods
	$.fn.extend
	(
		{
			_val:			_val,
			_text:			_text,
			//#region val
			val:			function()
			{
				let elizaVal = this.data('elizaVal');

				if(elizaVal)
					return elizaVal.apply(this, arguments);
				else
					return _val.apply(this, arguments);
			},
			//#endregion
			//#region text
			text:			function()
			{
				if(arguments.length > 0)
				{
					let text	= arguments[0];

					if(text === String.empty)
						$(this).empty().append(document.createTextNode(''));
					else
						$(this)._text(text);
					return this;
				}
				else
					return $(this)._text();
			},
			//#endregion
			//#region focusNext
			focusNext:	function(step)
			{
				let isTabStop	= $(this).is('[tabindex]');

				if(!isTabStop)	$(this).attr('tabindex', '0');

				let tabs		= $(this).closest('.pane,.sheet,.display,.ui-dialog,.cke_dialog').find('[tabindex=0]:visible');
				let index		= tabs.index($(this)) + (step || 1);

				if(index >= tabs.length) index -= tabs.length;
				if(!isTabStop)	$(this).removeAttr('tabindex');

				let target	= $(tabs[index]);

				target.focus();
				return this;
			},
			//#endregion
			//#region focusPrev
			focusPrev:	function(step)
			{
				let isTabStop	= $(this).is('[tabindex]');

				if(!isTabStop)	$(this).attr('tabindex', '0');

				let tabs		= $(this).closest('.pane,.sheet,.display,.ui-dialog,.cke_dialog').find('[tabindex=0]:visible');
				let index		= tabs.index($(this)) - (step || 1);

				if(index < 0) index += tabs.length;
				if(!isTabStop)	$(this).removeAttr('tabindex');

				$(tabs[index]).focus();
				return this;
			},
			//#endregion
			//#region getPath
			getPath:		function(relativeTo)
			{
				let paths = [];

				this.each
				(	function(index, element)
					{
						let path;
						let node = $(element);

						while(node.length)
						{
							let domNode				= node.get(0);
							let name				= domNode.localName;

							if(!name) break;
							if(node.is(relativeTo))	break;
							if((node.hasClass('moduleComponent') || node.hasClass('inserter') || node.hasClass('pane') || node.hasClass('assembly')) && node.prop('id'))
							{
								path = '#' + node.prop('id') + (path ? '>' + path: '');
								break;
							}
							name = name.toLowerCase();
							let parent				= node.parent();
							let sameTagSiblings		= parent.children(name);

							if(sameTagSiblings.length > 1)
							{
								let allSiblings = parent.children();
								let sindex = allSiblings.index(domNode) + 1;

								if (sindex > 0)
								{
									name += ':nth-child(' + sindex + ')';
								}
							}
							path = name + (path ? '>' + path : '');
							node = parent;
						}
						paths.push(path);
					}
				);
				return paths.join(',');
			},
			//#endregion
			//#region nextRemove
			nextRemove:		function()
			{
				let kill = $(this);
				let next = $(this).next();

				kill.remove();
				return next;
			},
			//#endregion
			//#region prevRemove
			prevRemove:		function()
			{
				let kill = $(this);
				let prev = $(this).prev();

				kill.remove();
				return prev;
			},
			//#endregion
			//#region getText
			getText:		function()
			{
				let text = $(this).text().replace(RegExp.nbsp, ' ').replace(RegExp.zwsp, '');

				return text;
			},
			//#endregion
			//#region getLength
			getLength:		function()
			{
				return $(this).text().length;
			},
			//#endregion
			//#region scrollIntoView
			scrollIntoView:	function()
			{
				$(this).each( function() { $(this).get(0).scrollIntoView(); } );

				return this;
			},
			//#endregion
			//#region uniqueId
			uniqueId:		function()
			{
				return this.each(function() { if(!this.id) { this.id = $.uniqueId(); } });
			},
			//#endregion
			//#region farthest
			farthest:		function(selector)
			{
				return $(this).parents(selector).last();
			},
			//#endregion
			//#region findPrev
			findPrev:		function(selector)
			{
				let node	= $(this).first().prev();

				while(node.length && !node.is(selector))
					node = node.prev();
				return node;
			},
			//#endregion
			//#region findPrev
			findNext:		function(selector)
			{
				let node	= $(this).first().next();

				while(node.length && !node.is(selector))
					node = node.next();
				return node;
			},
			//#endregion
			//#region setSelectionRange
			setSelectionRange:	function(start: number, end: number, direction: string = 'forward')
			{
				($(this).get(0) as HTMLInputElement).setSelectionRange(start, end, direction);
				return $(this).first();
			}
			//#endregion
		}
	);
	//#endregion
}
