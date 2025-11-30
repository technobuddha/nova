namespace Dispatcher
{
	export interface Dispatch
	{
		setPriority(priority: number):						void;
		stop():												void;
	}

	class Job implements Dispatch
	{
		constructor(name: string, worker: () => boolean, priority: number)
		{
			if(priority < 0 || priority > 2)
				throw new TypeError('priority must be between 0 and 2');

			this.name		= name;
			this.worker		= worker;
			this.done		= false;
			this.abort		= false;
			this.priority	= priority;

			Job.queue[priority].push(this);

			if(!Job.running)
			{
				Job.running		= true;

				for(let i = 0; i < Job.queue.length; ++i)
					Job.index[i]	= 0;

				setTimeout(Job.run, Job.timing);
			}
		}

		public			name:									string;
		public			worker:									() => boolean;
		public			done:									boolean;
		public			abort:									boolean;
		public			priority:								number;

		public			setPriority(priority: number):			void
		{
			for(let i = 0; i < Job.queue.length; ++i)
			{
				if(i === priority && !this.done && !this.abort)
				{
					if(!Job.queue[i].includes(this))
						Job.queue[i].push(this);
				}
				else
				{
					if(Job.queue[i].includes(this))
						Job.queue[i].removeValue(this);
				}
			}

			this.priority	= priority;
		}

		public			stop():									void
		{
			this.abort	= true;
		}

		private static	timing:									number					= 50;
		private static	running:								boolean					= false;
		private static	queue:									Job[][]					= [ [], [], [] ];
		private static	index:									number[]				= [ 0,  0,  0  ];

		private	static	run():									void
		{
			for(let i = 0; i < Job.queue.length; ++i)
			{
				if(Job.queue[i].length)
				{
					if(Job.index[i] >= Job.queue[i].length)
						Job.index[i]	= 0;

					let dispatch	= Job.queue[i][Job.index[i]];

					if(dispatch.abort)
					{
						Job.queue[i].remove(Job.index[i]);
					}
					else
					{
						try
						{
							if(dispatch.worker())
								Job.index[i]++;
							else
							{
								dispatch.done	= true;
								Job.queue[i].remove(Job.index[i]);
							}
						}
						catch(e)
						{
							Job.queue[i].remove(Job.index[i]);
							Job.reschedule();
							throw e;
						}
					}

					break;
				}
			}

			Job.reschedule();
		}

		private static	reschedule():							void
		{
			for(let i = 0; i < Job.queue.length; ++i)
			{
				if(Job.queue[i].length === 0)
				{
					$('.dispatchIndicator').removeClass('priority' + i);
				}
			}

			if(_.every(Job.queue, function(q) { return q.length === 0; }))
				Job.running	= false;
			else
				setTimeout( Job.run, Job.timing);
		}
	}

	export function start(name: string, worker: () => boolean, priority?: number): Dispatch
	{
		let widget		= this;
		let element		= widget.element;
		let p			= _.defaultTo(priority, 1);
		let job			= new Job(name, worker, p);

		$('.dispatchIndicator').addClass('priority' + p);

		return job;
	}
}


