/* ----------------------------------------------------------------
This class handles pausing. Code that normally executes
may be ineffecient to call more than once during a long 
running process. So you demark that long running process
with a pause at the start and resume at the end.
There can be multiple code contributers: "publishers".
There can be multiple code pausers: "pausers".

When something requests pausing, all publishers will have code
executed upon resume instead of within the paused time.
The goal is to withhold execution of all publishers until all
requests to pause have been followed by a request to resume.
Think of it as "Wait for everything to done before resuming".

Setup Publishers
-----------------
A publisher is something that needs to execute code, but may need
to defer that code while the system is paused.

A publisher has two functions that may execute:
* Immediate - Code that runs when the system is not paused
* OnResume - Code that runs when the system finishes being paused.

Each publisher as a unique ID that is used with all functions involving
publishers.

The publisher has these actions:
* publish - Call when its code may need to be paused. 
  Usually called as you create an object with that code.

* unpublish - Call when your code no longer needs to support pausing.
  Usually called when you dispose the object with that code.

* publisherTryExecute - Call where you normally would execute the immediate function.
  If not paused, it runs the immediate function. 
  If paused, it activates the onresume function for the time when
  the system finishes being paused.

If your onresume code must change after publishing, just call publish
with the new onresume code. Only the latest onresume code is run.

Setup Pausers
-------------
Pausers are systems that want to pause the publishers.

Each pauser as a unique ID that is used with all functions involving
pausers.

The pauser has these actions:
* pause - Signals a request to pause. Pausing may have already been
  started by an earlier pauser calling pause.

* resume - Signals a request to resume (finish pausing).
  However, no onresume function will be called until the last
  resume request from matched pairs of pause and resume.
  The goal is to resume everything together after all resumes have been called.


-------------------------------------------------------------------*/

namespace Pauser
{

	// Describes a publisher of a function that runs upon resumption.
	class PublisherInfo
	{
		constructor (publisherId : string, onresume : Function)
		{
			this.publisherId = publisherId;
			this.onresume = onresume;
		}
		// The unique ID for this publisher.
		public publisherId : string;

		// this function only runs if tryExecute has been called after pause started.
		// Can be updated by TryExecute to ensure that the function
		// contains the latest closer parameters for execution at the end.
		// Can be null, especially when PublisherInfo is first created.
		public onresume : Function;

		// The number of unbalanced calls between pause and resume.
		// When 0, this publisher is not paused.
		private _pauseCounter : number = 0;

		// The number of calls to TryExecute.
		// When 0, the onresume function is not called upon resumption.
		// Use ensureOnResume and cancelOnResume to override default behavior.
		private _tryCounter : number = 0;

		// When true, the resume method is safe to call.
		// Set to true when unpause reaches 0.
		// Set to false when resume finishes or _pauseCounter > 0
		private _canResume : boolean = false;

		// Indicates that a pauser has requested a pause.
		public pause()
		{
			this._pauseCounter++;
			this._canResume = false;
		}

		// Indicates that a pauser is no longer requesting a pause.
		public unpause()
		{
			if (this._pauseCounter > 0)
				this._pauseCounter--;
			this._canResume = this._pauseCounter == 0;
		}

		// Indicates that there are no lingering pausers,
		// and resume can be called safely.
		public canResume() : boolean
		{
			return this._canResume;
		}

		// Causes the onresume code to run, unless there were no calls to TryExecute.
		public resume()
		{
			if (this.onresume && (this._tryCounter > 0))
				this.onresume();
			this._tryCounter = 0;
			this._canResume = false;
		}

		// Executes the immediate callback unless 
		// this object is already paused.
		// Returns true if immediatecallback was called.
		// * immediateCallback - function it is called if not paused. Takes no parameters.
		public tryExecute(immediateCallback : Function)
		{
			if (this._canResume)
			{
				// onresume supercedes immediate, unless it doesn't exist
				// Goal is to wait until all pausers are done before
				// running any paused code.
				if (!this.onresume)
				{
					immediateCallback();
					return true;
				}
				return false;
			}
			else if (this._pauseCounter == 0)
			{
				immediateCallback();
				return true;
			}
			this._tryCounter++;
			return false;
		}

		// Tells the publisher it should run the onresume
		// function even if TryExecute was not called.
		public ensureOnResume()
		{
			this._tryCounter++;
		}

		// Tells the publisher that there is no reason to 
		// execute the onresume function upon resumption.
		// However, the next call to tryExecute will allow
		// onresume again.
		public cancelOnResume()
		{
			this._tryCounter = 0;
		}
	}

	// Describes a registered Pauser and provides tools to pause
	// and resume supported Publishers.
	class PauserInfo
	{
		constructor(pauserId : string, supportedPublisherIds : Array<string>)
		{
			if ((supportedPublisherIds != null) && (supportedPublisherIds.length == 0))
				supportedPublisherIds = null;
			this.pauserId = pauserId;
			this.supportedPublisherIds = supportedPublisherIds;
		}

		// Unique ID for a pauser.
		public pauserId : string;

		// Determines which publishers are paused/resumed
		// based on their publisherId. If null, all publishers are paused/resumed.
		public supportedPublisherIds : Array<string>;

		// Attempts to pause all publishers that meet the supportedPublisherId criteria.
		public pausePublishers()
		{
			for (let i = 0; i < _publishers.length; i++)
			{
				this.pausePublisher(_publishers[i]);
			}
		}

		// Attempts to pause one PublisherInfo if it meets the supportedPublisherIds criteria.
		public pausePublisher(publisherInfo: PublisherInfo)
		{
			if (this.supportedPublisherIds == null)
				publisherInfo.pause();
			else 
				for (let i = 0; i < this.supportedPublisherIds.length; i++)
				{
					if (this.supportedPublisherIds[i] == publisherInfo.publisherId)
					{
						publisherInfo.pause;
						break;
					}
				}
		}

		// Asks the published list to resume.
		// Resumption only happens if all publishers can resume.
		public resumePublishers()
		{
			let allowResume : boolean = true;
			for (let i = 0; i < _publishers.length; i++)
			{
				this.unpausePublisher(_publishers[i]);
				if (!_publishers[i].canResume())
					allowResume = false;
			}
			if (allowResume)
				for (let i = 0; i < _publishers.length; i++)
					_publishers[i].resume();

		}

		// Asks a single publisher to unpause.
		public unpausePublisher(publisherInfo : PublisherInfo)
		{
			if (this.supportedPublisherIds == null)
				publisherInfo.unpause();
			else 
				for (let i = 0; i < this.supportedPublisherIds.length; i++)
				{
					if (this.supportedPublisherIds[i] == publisherInfo.publisherId)
					{
						publisherInfo.unpause();
						break;
					}
				}
		}
	}
// #region Publisher support 
	let _publishers : Array<PublisherInfo> = new Array<PublisherInfo>();

	// Returns a PublisherInfo or null.
	function findPublisher(publisherId : string)
	{
		for (let i = 0; i < _publishers.length; i++)
		{
			if (_publishers[i].publisherId == publisherId)
				return _publishers[i];
		}
		return null;
	}

	// Registers a publisher and optionally the onresume function it will use.
	// If the publisher is already registered, it replaces the onresume function.
	// * publisherId - a unique ID for this publisher.
	// * onResume - optional function that takes no parameters.
	// If null, ensure that tryExecute includes the onresume function.
	export function publish(publisherId : string, onresume : Function)
	{
		let publisherInfo : PublisherInfo = findPublisher(publisherId);
		if (publisherInfo == null)
		{
			publisherInfo = new PublisherInfo(publisherId, onresume);
			_publishers.push(publisherInfo);
		}
		else
			publisherInfo.onresume = onresume;
	}

	// Function publisher removes its function.
	export function unpublish(publisherId : string)
	{
		for (let i = 0; i < _publishers.length; i++)
		{
			if (_publishers[i].publisherId == publisherId)
			{
				_publishers.splice(i, 1);
				break;
			}
		}
	}

	// Called by publishers to try to execute their normal code.
	// Their callback executes so long as the publisher is not paused.
	// When paused, the callback is never executed. Instead, upon resume,
	// the onresume function already registered by the publisher will run.
	// Returns true if immediateCallback was called.
	// * publisherId
	// * immediateCallback - callback that takes no parameters.
	//   Runs the code that happens when not paused.
	export function publisherTryExecute(publisherId : string, 
		immediateCallback : Function)
	{
		let publisherInfo : PublisherInfo = findPublisher(publisherId);
		if (publisherInfo != null)
			return publisherInfo.tryExecute(immediateCallback);
		immediateCallback();
		return true;
	}

	// Normally the onresume function does not occur
	// upon resumption if TryExecute was not called.
	// This tells the publisher it should run the onresume
	// function even if TryExecute was not called.
	export function ensureOnResume(publisherId : string)
	{
		let publisherInfo : PublisherInfo = findPublisher(publisherId);
		if (publisherInfo != null)
			return publisherInfo.ensureOnResume();
	}

	// Tells the publisher that there is no reason to 
	// execute the onresume function upon resumption.
	// However, the next call to tryExecute will allow
	// onresume again.
	export function cancelOnResume(publisherId : string)
	{
		let publisherInfo : PublisherInfo = findPublisher(publisherId);
		if (publisherInfo != null)
			return publisherInfo.cancelOnResume();
	}
//#endregion

//#region pauser support
	let _pausers : Array<PauserInfo> = new Array<PauserInfo>();

	// Returns a PauserInfo or null.
	function findPauser(pauserId : string)
	{
		for (let i = 0; i < _pausers.length; i++)
		{
			if (_pausers[i].pauserId == pauserId)
				return _pausers[i];
		}
		return null;
	}

	// Tells registered publishers to pause.
	// * PauserId - a unique name associated with the caller to be later used
	//   in calling resume.
	// * supportedPublisherIds - Determines which publishers are paused/resumed
	//   based on their publisherId. If null, all publishers are paused/resumed.
	export function pause(pauserId : string, supportedPublisherIds : Array<string>)
	{			
		let pauserInfo : PauserInfo = findPauser(pauserId);
		if (pauserInfo == null)
		{
			pauserInfo = new PauserInfo(pauserId, supportedPublisherIds);
			_pausers.push(pauserInfo);
		}

		pauserInfo.pausePublishers();
	}

	// Tell all registered publishers
	export function resume(pauserId: string)
	{
		let pauserInfo : PauserInfo = findPauser(pauserId);
		if (pauserInfo != null)
			pauserInfo.resumePublishers();
	}

// #endregion
}