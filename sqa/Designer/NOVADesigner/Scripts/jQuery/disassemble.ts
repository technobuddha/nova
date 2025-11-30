interface JQuery
{
	disassemble():				JQuery;
}

namespace JQueryExtensions
{
	const	_priority	= 2;
	const	_removes	= 500;

	$.fn.extend
	(
		{
			disassemble:				function()
			{
				let self	= $(this);
				let	queue	= [];

				self.removeAttr('id').removeAttr('class').removeAttr('style').removeAttr('name').removeAttr('tabindex').addClass('moribund');

				let enqueue	= function(nodes)
				{
					nodes.each
					(	function()
						{
							let brood	= $(this).children();

							if(brood.length === 0)
								queue.push($(this));
							else
								enqueue(brood);
						}
					);
				};

				let worker = function()
				{
					if(queue.length === 0)
					{
						if(self.children().length === 0)
						{
							self.remove();
							return false;
						}

						enqueue(self);
					}

					for(let i = 0; i < _removes && queue.length; ++i)
					{
						queue.pop().remove();
					}
					return true;
				};

				Dispatcher.start('disassembler', worker, _priority);
			},
		}
	);
}
