
interface JQueryDeferred<T>
{
	uniqueDone(doneCallback1?: JQueryPromiseCallback<T>|JQueryPromiseCallback<T>[], ...doneCallbackN: Array<JQueryPromiseCallback<T>|JQueryPromiseCallback<T>[]>): JQueryDeferred<T>;
	uniqueFail(failCallback1?: JQueryPromiseCallback<any>|JQueryPromiseCallback<any>[], ...failCallbacksN: Array<JQueryPromiseCallback<any>|JQueryPromiseCallback<any>[]>): JQueryDeferred<T>;
}


namespace JQueryExtensions
{
//TODO:
//	logging filter
//	then
//	when

	/*
		*	@description		A copy of the original jQuery $.Deferred function
		*
		*/
	const	_deferred	= $.Deferred;

	$.extend
	(	$,
		{
			/*
				*	@description		An extended version of the jQuery $.Deferred object
				*						see https://api.jquery.com/category/deferred-object/
				*/
			Deferred:
			(	function()
				{
					/*
						*	@description		control the logging to the console to show specific actions.
						*						create		constructor and promise
						*						register	includes done, fail
						*						completion -includes resolve and reject
						*
						*						You can turn on can turn on and off the logging by executing (from the debugger console):
						*						on:		$.Deferred.loggingOn(options)		options is an array of action types
						*						off:	$.Deferred.loggingOff();
						*
						*						logging will remain on or off until you change the setting, the value is stored in localStorage
						*/
					let	_loggingMode	= Stash.local.getItem('deferLogging') || [/*'register', 'completion', 'create'*/ ];

					/*
						* @description			Internal couunter to idenfity each Deferred object for logging
						*/
					let	_count			= 0;

					/*
						* @description			The number of logging message to suppress
						*						Many jQuery methods on the Deferred object call other jQuery methods, this is used to suppress
						*						the redundant messages
						*/
					let _suppress		= 0;

					/*
						*	@description		return the top three levels of the call stack
						*	@returns {array}	[0]	The file & line of the function calling (includes jQuery calls)
						*						[1] The file & line of the function calling the top level (does NOT include jQuery calls)
						*						[2] The file & file of the function calling the second level (does NOT include jQuery calls)
						*/
					function	_callStack()
					{
						let stack		= [];

						_.each
						(	new Error().stack.split('\n'),
							function(line)
							{
								let source	= null;
								let match	= /\s*at\s+(.*)\(https?:([^)]+)\)/.exec(line);
								if(match)
								{
									let f	= match[2].slice(match[2].lastIndexOf('/')+1).split(':');
									let f0	= f[0].split('?')[0].trim();
									let f1	= f[1].trim();
									let f2	= f[2].trim();
									let f3	= match[1].trim();

									source	= { file: f0, line: f1, column: f2, name: f3 };
								}
								else
								{
									match	= /\s*at\s+(.*)/.exec(line);
									if(match)
									{
										let f	= match[1].slice(match[1].lastIndexOf('/')+1).split(':');
										let f0	= f[0].split('?')[0].trim();
										let f1	= f[1].trim();
										let f2	= f[2].trim();

										source	= { file: f0, line: f1, column: f2, name: null };
									}
								}

								if(source && !source.file.startsWith('extendedDeferred.js'))
								{
									if(stack.length === 0)
										stack.push(source);
									else
									if(!source.file.startsWith('jquery'))
									{
										stack.push(source);
									}
								}
							}
						);

						return stack;
					}

					/*
						*	@description		Log a Deferred action to the console
						*	@param {string}		name	the internal "name" of the Deferred object
						*	@param {string}		state	the state ('pending', 'resolved' or 'rejected') of the Deferred object
						*	@param {string}		comment	the description of the event being logged
						*/
					function _log(promise, name, comment)
					{
						let call		= _callStack();

						if(call[0].file.startsWith('jquery') && call.length > 1)
							call.shift();

						let primary		 = call.length > 0 ? call[0].file + ':' + call[0].line : String.empty;
						let secondary	 = call.length > 1 ? call[1].file + ':' + call[1].line : String.empty;
						let state		 = promise.state();

						name			+= ' '.repeat(Math.max(0, 9  - name.length));
						primary			+= ' '.repeat(Math.max(0, 36 - primary.length));
						secondary		+= ' '.repeat(Math.max(0, 36 - secondary.length));
						state			+= ' '.repeat(Math.max(0, 8  - state.length));


						console.log('DEFER: ' + name + ' ' + primary + ' ' + secondary + ' ' + state + ' ' + comment);		//eslint-disable-line no-console
					}

					/*
						*	@description		Upgrade a promise object to include the additional functionality
						*	@param {promise}	promose: the promise object to upgrade
						*	@returns {promise}	the upgraded promise object
						*/
					function _upgrade(promise)
					{
						if(!promise.doneKeys)
						{
							_.extend
							(	promise,
								{
									log:			String.empty,
									doneKeys:		[],
									failKeys:		[],
									uniqueDone:
									(	function()
										{
											function _addDone(func)
											{
												if(_.isArray(func))
													_.each(func, _addDone);
												else
												{
													let crc	= func.toString().crc32();

													if(!promise.doneKeys.includes(crc))
													{
														promise.doneKeys.push(crc);
														_suppress	+= 1;							//Suppress logging since we have already logged the event
														promise.done(func);
													}
												}
											}

									return	function()
											{
												if(_loggingMode.includes('register'))
													_log(promise, name, 'uniqueDone');

												_.each(arguments, _addDone);
											};
										}
									)(),
									uniqueFail:
									(	function()
										{
											function _addFail(func)
											{
												if(_.isArray(func))
													_.each(func, _addFail);
												else
												{
													let crc	= func.toString().crc32();

													if(!promise.failKeys.includes(crc))
													{
														promise.failKeys.push(crc);
														_suppress	+= 1;							//Suppress logging since we have already logged the event
														promise.fail(func);
													}
												}
											}

									return	function()
											{
												if(_loggingMode.includes('register'))
													_log(promise, name, 'uniqueFail');

												_.each(arguments, _addFail);
											};
										}
									)(),
									bubbleUp:		function(otherPromise)
									{
										if(_loggingMode.includes('register'))
										{
											_log(promise, name, 'bubbleUp');
											_suppress += 2;
										}

										promise.done(otherPromise.resolve);
										promise.fail(otherPromise.reject);
									}
								}
							);
						}

						return promise;
					}

					function _trap(defer, name)
					{
						if(defer.done)
						{
							let	done		= defer.done;
							defer.done		= function()
							{
								if(_suppress === 0)
								{
									if(_loggingMode.includes('register'))
										_log(defer, name,  'done');
								}
								else
									_suppress--;

								return done.apply(defer, arguments);
							};
						}

						if(defer.fail)
						{
							let fail			= defer.fail;
							defer.fail			= function()
							{
								if(_suppress === 0)
								{
									if(_loggingMode.includes('register'))
										_log(defer, name,  'fail');
								}
								else
									_suppress--;

								return fail.apply(defer, arguments);
							};
						}

						if(defer.always)
						{
							let always			= defer.always;
							defer.always		= function()
							{
								if(_suppress === 0)
								{
									if(_loggingMode.includes('register'))
										_log(defer, name,  'always');
								}
								else
									_suppress--;

								_suppress += 2;			//jQuery calls done and fail internally
								return always.apply(defer, arguments);
							};
						}

						//* then *//

						if(defer.resolve)
						{
							let resolve			= defer.resolve;
							defer.resolve		= function()
							{
								if(_suppress === 0)
								{
									if(_loggingMode.includes('completion'))
										_log(defer, name,  'resolve');
								}
								else
									_suppress--;

								_suppress	+= 1;		//jQuery calls resolveWith from resolve
								return resolve.apply(defer, arguments);
							};
						}

						if(defer.resolveWith)
						{
							let resolveWith		= defer.resolveWith;
							defer.resolveWith	= function()
							{
								if(_suppress === 0)
								{
									if(_loggingMode.includes('completion'))
										_log(defer, name,  'resolveWith');
								}
								else
									_suppress--;
								return resolveWith.apply(defer, arguments);
							};
						}

						if(defer.reject)
						{
							let reject		= defer.reject;
							defer.reject	= function()
							{
								if(_suppress === 0)
								{
									if(_loggingMode.includes('completion'))
										_log(defer, name,  'reject');
								}
								else
									_suppress--;

								_suppress	+= 1;		//jQuery calls rejectWith from reject
								return reject.apply(defer, arguments);
							};
						}

						if(defer.rejectWith)
						{
							let rejectWith		= defer.rejectWith;
							defer.rejectWith	= function()
							{
								if(_suppress === 0)
								{
									if(_loggingMode.includes('completion'))
										_log(defer, name,  'rejectWith');
								}
								else
									_suppress--;
								return rejectWith.apply(defer, arguments);
							};
						}

						if(defer.promise)
						{
							let promise			= defer.promise;
							defer.promise = function()
							{
								if(_callStack()[0].file.startsWith('jquery'))
									return promise.apply(defer, arguments);
								else
								{
									let p = promise.apply(defer, arguments);

									if(_loggingMode.includes('create'))
										_log(defer, name,  'promise');

									_trap(p, name + 'P');
									return p;
								}
							};
						}
					}

			return	$.extend
					(	/*
							*	@description	This overrides the $.Deferred jQuery function
							*/
						function Deferred(func)
						{
							if(_loggingMode.length)
							{
								if(_callStack()[0].file.startsWith('jquery'))			//Don't extend or log any Deferred object created within jQuery
									return _upgrade(_deferred(func));
								else
								{
									let	defer		= _upgrade(_deferred());
									let name		= (_count++).pad(5);

									if(_loggingMode.includes('completion'))
										_log(defer, name,  'constructor');

									_trap(defer, name);

									if(func)
										func.call(defer, defer);

									return defer;
								}
							}
							else
								return _upgrade(_deferred(func));
						},
						//Static methods of $.Deferred
						{
							/*
								*	@description		Turn the Deferred logging on
								*	@param {array}		Array of the different types of operations to log, if omitted it turns on all options
								*						create		constructor and promise
								*						register	includes done, fail
								*						completion -includes resolve and reject
								*/
							loggingOn:		function(options)
							{
								Stash.local.setItem('deferLogging', _loggingMode = options || ['register', 'completion', 'create' ]);
								_suppress	= 0;
							},

							/*
								* @description			Turn the Deferred logging off
								*/
							loggingOff:		function()
							{
								Stash.local.removeItem('deferLogging');
								_loggingMode = [];
							},
						}
					);
				}
			)()
		}
	);
}
