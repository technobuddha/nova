interface JQueryElizaNamespace
{
	dispatcher: JQueryUI.Widget;
}

interface JQuery
{
	dispatcher(...args: any[]):		any;
}

namespace Widgets
{
	const _timing	= 50;

	$.widget
	(	'eliza.dispatcher',
		{
			//#region _create
			_create:		function()
			{
				let widget		= this;
				let element		= widget.element;

				widget._super();

				widget.running		= false;
				widget.queue		= [[], [], []];
				widget.index		= [0, 0, 0];
				widget.Dispatch		=
				$.extend
				(	true,
					function(name, worker, priority)
					{
						this.name		= name;
						this.worker		= worker;
						this.done		= false;
						this.abort		= false;
						this.priority	= priority;

						widget.queue[priority].push(this);
					},
					{
						prototype:
						{
							setPriority:	function(p)
							{
								for(let i = 0; i < widget.queue.length; ++i)
								{
									if(i === p && !this.done && !this.abort)
									{
										if(!widget.queue[i].includes(this))
											widget.queue[i].push(this);
									}
									else
									if(widget.queue[i].includes(this))
										widget.queue[i].removeValue(this);
								}

								this.priority	= p;
							},
							stop:			function()
							{
								this.abort		= true;
							},
						}
					}
				);

				element
				.addClass('dispatcher')
				.append( $('<img src="/Images/loading.gif">') );
			},
			//#endregion
			//#region _run
			_run:				function()
			{
				let widget	= this;
				let element	= widget.element;

				for(let i = 0; i < widget.queue.length; ++i)
				{
					if(widget.queue[i].length)
					{
						if(widget.index[i] >= widget.queue[i].length)
							widget.index[i]	= 0;

						let dispatch	= widget.queue[i][widget.index[i]];

						if(dispatch.abort)
						{
							widget.queue[i].remove(widget.index[i]);
						}
						else
						{
							try
							{
								if(dispatch.worker())
									widget.index[i]++;
								else
								{
									dispatch.done	= true;
									widget.queue[i].remove(widget.index[i]);
								}
							}
							catch(e)
							{
								widget.queue[i].remove(widget.index[i]);
								throw e;
							}
						}

						break;
					}
				}

				for(let i = 0; i < widget.queue.length; ++i)
				{
					if(widget.queue[i].length === 0)
						element.removeClass('priority' + i);
				}

				if(_.every(widget.queue, function(q: any[]) { return q.length === 0; }))
					widget.running	= false;
				else
					setTimeout(widget._run.bind(widget), _timing);
			},
			//#endregion
			//#region start
			start:				function(name, worker, parameters)
			{
				let widget		= this;
				let element		= widget.element;
				let dispatch	= new widget.Dispatch(name, worker, (parameters && 'priority' in parameters && !_.isNil(parameters.priority)) ? parameters.priority : 1);

				if(!widget.running)
				{
					$.each(widget.queue, function(i) { widget.index[i] = 0; });
					widget.running		= true;

					setTimeout(widget._run.bind(widget), _timing);
				}

				element.addClass('priority' + dispatch.priority);

				return dispatch;
			},
			//#endregion
		}
	);
}
