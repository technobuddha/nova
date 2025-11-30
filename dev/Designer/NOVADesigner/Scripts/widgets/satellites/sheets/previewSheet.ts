namespace Widget.PreviewSheet
{
	const	_synthesisAvailable	= 'speechSynthesis' in window;
	const	_useVoice			= 2;
	//#region DTMF
	const DTMF_LOW	=
	{	'1':  697, '2':  697, '3':  697, 'A':  697,
		'4':  770, '5':  770, '6':  770, 'B':  770,
		'7':  852, '8':  852, '9':  852, 'C':  852,
		'*':  941, '0':  941, '#':  941, 'D':  941,
	}
	const DTMF_HIGH	=
	{	'1': 1209, '2': 1336, '3': 1477, 'A': 1633,
		'4': 1209, '5': 1336, '6': 1477, 'B': 1633,
		'7': 1209, '8': 1336, '9': 1477, 'C': 1633,
		'*': 1209, '0': 1336, '#': 1477, 'D': 1633,
	}
	//#endregion DTMF
	//#region _pronounce
	const	_pronounce					=
	{
		'System CallType':				'System Call Type',
		'System InboundNumber':			'System Inbound Number',
		'System MatchingRecordsFound':	'System Matching Records Found',
		'System MessageCount':			'System Message Count',
		'System TimeOfDay':				'System TimeOfDay',
		'User DateOfBirth':				'User Date Of Birth',
		'User EUserId':					'User Ee User Eye Dee',
		'User FirstName':				'User First Name',
		'User IsIdentified':			'User Is Identified',
		'User IsProxy':					'User Is Proxy',
		'User LastName':				'User Last Name',
		'User LineOfBusiness':			'User Line Of Business',
		'User PhoneNumber':				'User Phone Number',
		'User PhoneType':				'User Phone Type',
		'User PopulationSubType':		'User Population Sub Type',
		'User PopulationType':			'User Population Type',
		'User StreetAddress1':			'User Street Address One',
		'User StreetAddress2':			'User Street Address Two',
		'User TimeShift':				'User Time Shift',
		'User ZipCode':					'User ZipCode',
		'TimeOfDay':					'Time Of Day'
	};
	//#endregion
	//#region _resolvePrompt
	function _resolvePrompt(prompt: Prompts.Prompt, values: StringDictionary<string>, application: Applications.Application, language: string)
	{
		if(prompt instanceof Prompts.StaticPrompt)
		{
			return prompt.Text;
		}
		else
		if(prompt instanceof Prompts.DynamicPrompt)
		{
			return Definitions.resolve({ name: prompt.Definition, profile: values, definitions: application.Definitions, spokenAs: prompt.SpokenAs, functions: prompt.Functions, applySpeakAs: true, language: language }).speak;
		}
		else
		if(prompt instanceof Prompts.MarkedPromptComposite)
		{
			let result	= String.empty;

			_.each
			(	prompt.Fragments,
				function(fragment)
				{
					if(fragment instanceof Fragments.DefinitionFragment)
					{
						result += Definitions.resolve({ name: fragment.Definition, profile: values, definitions: application.Definitions, spokenAs: fragment.SpokenAs, functions: fragment.Functions, applySpeakAs: true, language: language }).speak;
					}
					else
					if(fragment instanceof Fragments.TextFragment)
					{
						result += fragment.Text;
					}
				}
			);
			return result;
		}
		else
			return String.empty;
	}
	//#endregion
	//#region _resolvePrompts
	function _resolvePrompts(prompts: PromptLists.PromptList, values: StringDictionary<string>, application: Applications.Application, language: string)
	{
		let result	= '';

		$.each
		(	prompts.List,
			function(i, prompt)
			{
				result += _resolvePrompt(prompt, values, application, language);
			}
		);
		return result;
	}
	//#endregion
	//#region _playAudio
	function _playAudio(bound)
	{
		return $.Deferred(function(defer)
		{
			$(document.body).append
			(	$('<audio autoplay>')
				.attr('src',	AudioPrompts.S3URL(bound))
				.on
				(	'ended error pause',
					function()
					{
						$(this).remove();
						defer.resolve();
					}
				)
			);
		}).promise();
	}
	//#endregion
	//#region _synthesize
	function _synthesize(text, voice)
	{
		return $.Deferred(function(defer)
		{
			text	= text.replace(/^[^\w]+/, '').trim();
			if(text === '')
				defer.resolve();
			else
			if(_synthesisAvailable)
			{
				let end			= text[text.length-1];

				if(end !== '.' && end !== '?' && end !== '.')	text += '.';
				let sentences	= text.match(/\(?[^\.\?\!\,\;]+[\.!\?\,\;]\)?/g);

				if(sentences.length)
				{
					$.each
					(	sentences,
						function(i, sentence)
						{
							let utterance	= new SpeechSynthesisUtterance(sentence);
							let voices		= speechSynthesis.getVoices();

							utterance.voice	= voices[voice];
							speechSynthesis.speak(utterance);
						}
					);

					(	function poll()
						{
							if(speechSynthesis.speaking)
								Delay(poll, 50);
							else
								defer.resolve();
						}
					)();
				}
			}
			else
			{
				//let display;
				//element.find('.speech').empty()
				//.append
				//(	display = $('<div>')
				//	.append( $('<span style="text-decoration: underline">') )
				//	.append( $('<span>').text(text) )
				//)
				//	let	syllables	= text.syllables();
				//	let speed		= (syllables / (244/*average spoken syllables per minute*/ / 60000)) / text.length;
				//	let count		= 0;
				//	let timer		= setInterval
				//	(	function()
				//		{
				//			if(count >= text.length)
				//			{
				//				clearInterval(timer);
				//				callback();
				//			}
				//			else
				//			{
				//				count++;
				//				display.children().first().text(text.substr(0, count))
				//				display.children().last().text(text.substr(count))
				//			}
				//		},
				//		speed
				//	)

				defer.resolve();
			}
		}).promise();
	}
	//#endregion
	//#region _silence
	function _silence(duration)
	{
		return $.Deferred(function(defer)
		{
			Delay(defer.resolve, duration);
		}).promise();
	}
	//#endregion
	//#region _tone
	function _tone(frequency, duration)
	{
		return $.Deferred(function(defer)
		{
			let	audioContext	= AudioContext || window['webkitAudioContext'];

			if(audioContext)
			{
				let	ac	= new audioContext();
				let o	= ac.createOscillator();
				let g	= ac.createGain();

				o.connect(g);
				g.connect(ac.destination);

				o.type				= 'sine';
				o.frequency.value	= frequency;
				o.detune.value		= 100;
				o.start();

				Delay( function() { o.stop(); ac.close(); defer.resolve(); }, duration);
			}
			else
				Delay(defer.resolve, duration);
		}).promise();
	}
	//#endregion
	//#region _DTMF
	const DTMF_DURATION	= 200;
	const DTMF_PAUSE	= 100;

	function _DTMF(tones: string)
	{
		return $.Deferred(function(defer)
		{
			let	audioContext	= AudioContext || window['webkitAudioContext'];

			if(audioContext)
			{
				let	ac	= new audioContext() as AudioContext;
				let o1	= ac.createOscillator();
				let o2	= ac.createOscillator();
				let m	= ac.createChannelMerger();

				o1.type				= 'sine';
				o1.detune.value		= 100;

				o2.type				= 'sine';
				o1.detune.value		= 100;

				o1.connect(m, 0, 0);
				o2.connect(m, 0, 1);
				m.connect(ac.destination);

				for(let i = 0; i < tones.length; ++i)
				{
					let tone	= tones[i];
					o1.frequency.setValueAtTime(DTMF_LOW[tone],		(i * (DTMF_DURATION + DTMF_PAUSE))/1000);
					o2.frequency.setValueAtTime(DTMF_HIGH[tone],	(i * (DTMF_DURATION + DTMF_PAUSE))/1000);
					o1.frequency.setValueAtTime(0,					(i * (DTMF_DURATION + DTMF_PAUSE) + DTMF_DURATION)/1000);
					o2.frequency.setValueAtTime(0,					(i * (DTMF_DURATION + DTMF_PAUSE) + DTMF_DURATION)/1000);
				}

				o1.start();
				o2.start();

				Delay
				(	function()
					{
						o1.stop();
						o2.stop();
						ac.close();
						defer.resolve();
					},
					(DTMF_DURATION + DTMF_PAUSE) * tones.length
				)
			}
			else
				Delay(defer.resolve, (DTMF_DURATION + DTMF_PAUSE) * tones.length * 2);
		}).promise();
	}
	//#endregion

	//#region ExecuteParams
	interface ExecuteParams
	{
		module:				JQuery;
		components:			Array<ModuleComponents.ModuleComponent>;
		finish:				() => void;
		index?:				number;
		state?:				string;
	}
	//#endregion
	//#region AskParams
	interface AskParams
	{
		choices?:			Array<string>;
		answer?:			string;
		componentID:		string;
		part:				string;
		callback:			(value: string) => void;
	}
	//#endregion
	//#region RecordParams
	interface RecordParams
	{
		callback:			() => void;
	}
	//#endregion
	//#region HoldParams
	interface HoldParams
	{
		componentID:		string;
		loopTimeout:		number;
		maxTimeout:			number;
		loop:				() => void;
		exit:				() => void;
		callback:			() => void;
	}
	//#endregion
	//#region PlayParams
	interface PlayParams
	{
		prompts:			PromptLists.PromptList;
		className:			string;
		componentID:		string;
		part:				string;
		callback:			() => void;
	}
	//#endregion
	//#region ActionParams
	interface ActionParams
	{
		description:		string;
		componentID:		string;
		callback:			() => void;
	}
	//#endregion
	//#region FindParams
	interface FindParams
	{
		finish?:			() => void;
		final:				(execute: ExecuteParams) => void;
	}
	//#endregion
	//#region Utterance
	interface Utterance
	{
		display:	JQuery | JQuery[],
		say?:		string,
		unmarked?:	boolean,
		unbound?:	boolean,
		audio?:		string,
		undefined?:	boolean,
		spoken?:	boolean,
		silence?:	number,
		tone?:		{ duration: number, frequency: number },
		dtmf?:		string,
	}
	//#endregion
	//#region Options
	export interface Options	extends Widget.Sheet.Options
	{
		animationSpeed:			number;
		inputDelay:				number;
		autoPardonMe:			boolean;
	}
	//#endregion
	//#region Widget
	export interface Widget		extends Widget.Sheet.Widget
	{
		options:											Options;

		profile:											Widget.ProfileSheet.Profile;
		values:												StringDictionary<string>;
		builders:											StringDictionary<(() => PromptLists.PromptList)[]>;
		callback:											() => void;
		callbackTimer:										number;
		mode:												string;
		waiting:											boolean;
		assembly:											JQuery;
		application:										Applications.SpeechApplication;
		running:											boolean;
		language:											string;
		module:												JQuery;
		callTransferred:									boolean;
		endCall:											boolean;
		exitLoop:											boolean;
		exitModule:											boolean;
		pageState:											PageStateProxy;
		components:											Array<ModuleComponents.ModuleComponent>;
		preventReset:										boolean;
		starTransferModuleID:								number;

		_powerDown():																						void;
		_clearStatus():																						void;
		_clearHighlight():																					void;
		_highlightComponent(componentID: string):															void;
		_transcript(item: JQuery):																			void;
		_clearTranscript():																					void;
		_quiet():																							void;
		_go(newMode: string):																				void;
		_wait():																							void;
		_proceed(callback: () => void):																		void;
		_stop(single: boolean):																				void;
		_execute(finish: () => void):																		void;
		__execute(params: ExecuteParams):																	void;
		_findFrom(id: string, executeParams: ExecuteParams, findParams: FindParams):						void;
		_findOne(id: string, components: Array<ModuleComponents.ModuleComponent>, index?: number):			ModuleComponents.ModuleComponent;
		_rewindTo(transcript: JQuery, params: ExecuteParams):												void;
		_loop(component: ModuleComponents.LoopBlock, module: JQuery, callback: () => void):					void;
		_ask(executeParams: ExecuteParams, params: AskParams):												void;
		_record(executeParams: ExecuteParams, params: RecordParams):										void;
		_hold(executeParams: ExecuteParams, params: HoldParams):											void;
		_utterances(prompts: PromptLists.PromptList):														Utterance[],
		_utterSynthesized(definition: Definitions.Synthesized, data: Definitions.Resolution, un: boolean):	Utterance,
		_playPrompt(executeParams: ExecuteParams, params: PlayParams):										void;
		_displayAction(executeParams: ExecuteParams, params: ActionParams):									void;
		_evalExpression(condition: Conditions.ConditionExpression, language: string):						boolean;
		_evalGroup(condition: Conditions.ConditionGroup, language: string):									boolean;
		_eval(condition: Conditions.Condition, language: string):											boolean;

		reset():																							void;
		runFrom(id: string):																				void;
		runOne(id: string):																					string;
	}
	//#endregion

	$.widget
	(	'eliza.previewSheet',
		$.eliza.sheet,
		<Widget>
		{
			//#region options
			options:
			<Options>
			{
				title:				'Preview',
				icon:				'eliza-icon-puzzle',
				animationSpeed:		_.defaultTo(Stash.local.getItem('animationSpeed'),			750),
				inputDelay:			_.defaultTo(+Stash.local.getItem('inputDelay'),				3000),
				autoPardonMe:		_.defaultTo(Stash.local.getItem('autoPardonMe') === 'true',	false),
				supportsPageTheme:	true,
			},
			//#endregion
			//#region _create
			_create:					function()
			{
				let widget		= <Widget>this;
				let element		= widget.element;

				widget._super();
				widget.satelliteState
				.on
				(	'PROFILE:updated',
					function(profile)
					{
						widget.profile	= profile;
						widget.values	= $.extend({}, profile);
					}
				);
				widget.profile	= widget.satelliteState.profile;

				element
				.addClass('previewSheet')
				.append
				(	$('<div class="contents">')
					//#region status
					.append
					(	$('<div class="status">')
						.append
						(	$('<div class="mode">')
							.append( $('<div class="ui-state-default synthesized">').text(_synthesisAvailable ? 'Synthesized' : 'Text') )
							.append( $('<div class="ui-state-default recorded">').text('Recorded') )
						)
						.append
						(	$('<div class="reason ui-state-default">')
							.append( $('<div class="ui-state-default undefined">').text('Undefined') )
							.append( $('<div class="ui-state-default unmarked">').text('Unmarked') )
							.append( $('<div class="ui-state-default unbound">').text('Unbound') )
							.append( $('<div class="ui-state-default spoken">').text('Dynamic') )
						)
						.hide()
					)
					//#endregion
					.append( $('<div class="transcript">').hide() )
					//#region control-bar
					.append
					(	$('<div class="control-bar ui-widget-header">')
						//#region power
						.append
						(	$('<div class="power" title="Shutdown Preview">')
							.on
							(	'click',
								function()
								{
									if(!$(this).hasClass('ui-state-disabled'))
									{
										widget._powerDown();
									}
								}
							)
						)
						//#endregion
						//#region rewind
						.append
						(	$('<div class="control rewind" title="Rewind">')
							.on
							(	'click',
								function()
								{
									if(!$(this).hasClass('ui-state-disabled'))
									{
										widget._quiet();
										if(widget.callbackTimer)
										{
											Delay.cancel(widget.callbackTimer);
											widget.callbackTimer	= null;
										}
										widget.callback		= null;
										widget._go('stop');
										widget._clearTranscript();
										widget._transcript( $('<div class="message">').text('Preview rewound') );
										widget._clearHighlight();
									}
								}
							)
						)
						//#endregion
						//#region step-backward
						.append
						(	$('<div class="control step-backward" title="Step Backward">')
							.on
							(	'click',
								function()
								{
									if(!$(this).hasClass('ui-state-disabled'))
									{
										widget._quiet();
										element.find('.transcript div:not(.message)').last().trigger('click');
									}
								}
							)
						)
						//#endregion
						//#region playback
						.append
						(	$('<div class="playback play">')
							.on
							(	'click',
								function()
								{
									if(!$(this).hasClass('ui-state-disabled'))
									{
										if(widget.mode === 'pause' || widget.mode === 'step' || widget.mode === 'stop')
											widget._go('play');
										else
										if(widget.mode === 'play'  || widget.mode === 'fast')
											widget._go('step');
									}
								}
							)
						)
						//#endregion
						//#region step-forward
						.append
						(	$('<div class="control step-forward" title="Step Forward">')
							.on
							(	'click',
								function()
								{
									if(!$(this).hasClass('ui-state-disabled'))
										widget._go('step');
								}
							)
						)
						//#endregion
						//#region fast-forward
						.append
						(	$('<div class="control fast-forward" title="Fast-Forward">')
							.on
							(	'click',
								function()
								{
									if(!$(this).hasClass('ui-state-disabled'))
										widget._go('fast');
								}
							)
						)
						//#endregion
						.hide()
					)
					//#endregion
				);

				widget.callback		= null;
				widget.waiting		= false;
				widget._go('stop');
			},
			//#endregion
			//#region _powerDown
			_powerDown:					function()
			{
				let widget	= <Widget>this;

				widget._go('stop');
				widget._quiet();
				widget._clearTranscript();
				widget._clearStatus();
				widget._clearHighlight();

				widget.pageState.page.applicationPage('previewStop');
			},
			//#endregion
			//#region _clearStatus
			_clearStatus:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('.speech .active').removeClass('active');
				element.find('.status .ui-state-active, .status .ui-state-error').removeClass('ui-state-active ui-state-error');
			},
			//#endregion
			//#region _clearHighlight
			_clearHighlight:			function()
			{
				$('.preview').removeClass('preview');
				$('.speaking').removeClass('speaking');
			},
			//#endregion
			//#region _highlightComponent
			_highlightComponent:		function(componentID)
			{
				let widget	= <Widget>this;

				widget._clearHighlight();
				let e			= $('#' + widget.pageState.addPrefix(componentID)).addClass('preview');
				let f;

				while((f = e.closest('.moduleComponent.filtered')).length)
					f.removeClass('filtered');

				let scroller	= e.scrollParent();
				let eHeight		= e.outerHeight(true);
				let eTop		= e.offset().top - scroller.offset().top;
				let eBottom		= eTop + eHeight;
				let sScroll		= scroller.scrollTop();
				let sHeight		= scroller.innerHeight();

				if(eHeight > sHeight)								//element is too big for the window, scroll to top
					scroller.scrollTop(sScroll + eTop);
				else
				if(eTop < 0 || eBottom > sHeight)					//element isn't completely visible
					scroller.scrollTop(sScroll + eTop - (sHeight - eHeight)/4);
			},
			//#endregion
			//#region _transcript
			_transcript:				function(item)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let transcript	= element.find('.transcript');

				transcript.find('.message').remove();
				transcript.append(item).scrollTop(100000);
			},
			//#endregion
			//#region _clearTranscript
			_clearTranscript:			function()
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				element.find('.transcript').empty();
			},
			//#endregion
			//#region _quiet
			_quiet:					function()
			{
				if(_synthesisAvailable)
					speechSynthesis.cancel();
				$('audio').each( function() { for(let i = 0; i < $(this).length; ++i) ($(this).get(i) as HTMLAudioElement).pause(); } );
			},
			//#endregion
			//#region _go
			_go:					function(newMode)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let oldMode		= widget.mode;
				widget.mode		= newMode;

				if(oldMode !== newMode)
				{
					element.find('.playback')
					.toggleClass('pause',	newMode === 'pause' || newMode === 'step' || newMode === 'stop')
					.toggleClass('play',	newMode === 'play'  || newMode === 'fast')
					.attr('title',			newMode === 'pause' || newMode === 'step' || newMode === 'stop' ? 'Play' : 'Pause');

					element.find('.control-bar .control')
					.toggleClass('ui-state-disabled', newMode === 'play' || newMode === 'step');

					if(newMode === 'play' || newMode === 'fast' || newMode === 'step')
					{
						if(oldMode === 'stop')
						{
							widget.callbackTimer	= null;
							widget.callback			= null;
							widget.exitLoop			= false;
							widget.endCall			= false;
							widget.exitModule		= false;
							widget.callTransferred	= false;
							widget.waiting			= false;
							widget.components		= widget.assembly.val();
							widget.builders			= {};

							widget._clearStatus();
							widget._clearHighlight();

							widget.values			= $.extend({}, widget.profile);
							widget._clearTranscript();
							widget._execute(widget._stop.bind(widget));
						}
						else
						if(oldMode === 'pause' || oldMode === 'step')
						{
							if(widget.callbackTimer)
							{
								Delay.cancel(widget.callbackTimer);
								widget.callbackTimer	= null;
							}

							widget._clearStatus();

							if(widget.callback)
							{
								let callback		= widget.callback;

								widget.callback		= null;
								callback();
							}
						}
						else
						if(widget.waiting)
						{
							if(widget.callbackTimer)
							{
								Delay.cancel(widget.callbackTimer);
								widget.callbackTimer	= null;
							}
						}
						else
						if(widget.callback)
						{
							let callback		= widget.callback;
							widget.callback		= null;
							callback();
						}
					}
				}
			},
			//#endregion
			//#region _wait
			_wait:					function()
			{
				let widget	= <Widget>this;

				widget.waiting	= true;
				if(widget.mode === 'step')
					widget._go('pause');
			},
			//#endregion
			//#region _proceed
			_proceed:					function(callback)
			{
				let widget	= <Widget>this;

				if(widget.waiting)
				{
					widget.waiting	= false;
					callback();
				}
				else
				if(widget.mode === 'pause')
				{
					widget.callback = callback;
				}
				else
				if(widget.mode === 'step')
				{
					widget.callback = callback;
					widget._go('pause');
				}
				else
				if(widget.mode === 'play' || widget.mode === 'fast')
				{
					widget._clearStatus();
					callback();
				}
			},
			//#endregion
			//#region _stop
			_stop:					function(single)
			{
				let widget	= <Widget>this;

				$('.speaking').removeClass('speaking');
				if(widget.callTransferred)
					widget._transcript( $('<div class="message">').text('Call Transferred') );
				else
				if(widget.endCall || widget.exitModule)
					widget._transcript( $('<div class="message">').text('Preview done') );
				else
				{
					widget._transcript( $('<div class="message">').text(single ? 'End' : widget.module.attr('type') === 'flowModule' ? 'End of Flow' : 'End of Module') );
					widget._clearHighlight();
				}
				widget._go('stop');
			},
			//#endregion
			//#region _execute
			_execute:				function(finish)
			{
				let widget		= <Widget>this;

				widget.running	= true;
				widget.language	= this.module.attr('type') === 'flowModule' ? widget.application.DefaultLanguage : this.assembly.attr('lang');

				widget.__execute
				(	{
						module:		widget.module,
						components:	widget.assembly.val(),
						finish:		finish
					}
				);
			},
			__execute:		function(params)
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let application	= widget.application;
				let module		= params.module;
				let components	= params.components;
				let index		= params.index			|| 0;
				let state		= params.state			|| null;
				let finish		= params.finish;
				let component	= components[index];
				let runMe		= function()
				{
					widget.__execute
					(
						{
							module:		module,
							components:	components,
							index:		++index,
							finish:		finish
						}
					);
				};

				Delay
				(	function()
					{
						if(component && !widget.endCall && !widget.exitModule && !widget.callTransferred)
						{
							widget._highlightComponent(component.ID);

							//#region moduleAction
							if(component instanceof ModuleComponents.ModuleAction)
							{
								switch(component.ActionType)
								{
									//#region ExitModule
									case 'ExitModule':
									{
										widget.exitModule = true;

										widget._displayAction
										(	params,
											{
												description:	'Exit module',
												componentID:	component.ID,
												callback:		finish,
											}
										);
										break;
									}
									//#endregion
									//#region EndCall
									case 'EndCall':
									{
										widget.endCall = true;

										widget._displayAction
										(	params,
											{
												description:	'End Outreach',
												componentID:	component.ID,
												callback:		finish
											}
										);
										break;
									}
									//#endregion
									//#region ExitLoop
									case 'ExitLoop':
									{
										widget.exitLoop	= true;
										widget._displayAction
										(	params,
											{
												description:	'Exit Loop',
												componentID:	component.ID,
												callback:		finish
											}
										);
										break;
									}
									//#endregion
									//#region SetLanguage
									case 'SetLanguage':
									{
										let msg		= 'Set Language To "' + component.Language + '"';
										let cb		= runMe;

										widget.language	= component.Language;

										if(module.attr('type') !== 'flowModule')
										{
											msg					+= '; Exit Module';
											widget.exitModule	 = true;
											cb					 = finish;
										}

										widget._displayAction
										(	params,
											{
												description:	msg,
												componentID:	component.ID,
												callback:		cb
											}
										);
										break;
									}
									//#endregion
									//#region GetUsersByPhone
									case 'GetUsersByPhone':
									{
										widget._displayAction
										(	params,
											{
												description:	'Get Users by Phone "'
																+ Definitions.resolve({ name: component.ActionDefinition, profile: widget.values, definitions: application.Definitions, applySpeakAs: true, language: widget.language }).speak
																+ '"',
												componentID:	component.ID,
												callback:		runMe
											}
										);
										break;
									}
									//#endregion
									//#region GetUsersByMrn
									case 'GetUsersByMrn':
									{
										widget._displayAction
										(	params,
											{
												description:	'Get Users by MRN "'
																+ Definitions.resolve({ name: component.ActionDefinition, profile: widget.values, definitions: application.Definitions, applySpeakAs: true, language: widget.language }).speak
																+ '"',
												componentID:	component.ID,
												callback:		runMe,
											}
										);
										break;
									}
									//#endregion
									//#region SetCallResult
									case 'SetCallResult':
									{
										widget._displayAction
										(	params,
											{
												description:	'Set Call Result "' + component.CallResult + '"',
												componentID:	component.ID,
												callback:		runMe,
											}
										);
										break;
									}
									//#endregion
									//#region SetNextInboundUser
									case 'SetNextInboundUser':
									{
										widget._displayAction
										(	params,
											{
												description:	'Set Next Inbound User',
												componentID:	component.ID,
												callback:		runMe,
											}
										);
										break;
									}
									//#endregion
									//#region SetDefinition
									case 'SetDefinition':
									{
										let key	= component.ActionDefinition.toLowerCase();

										if(application.Definitions[key] && application.Definitions[key] instanceof Definitions.PromptBuilder)
										{
											if(!widget.builders[key])	widget.builders[key]	= [];

											switch(component.Operator)
											{
												case 'TO':				widget.builders[key] = [ () => component.ActionValue ];		break;
												case 'APPEND_WITH':		widget.builders[key].push(() => component.ActionValue);		break;
												case 'PREPEND_WITH':	widget.builders[key].unshift(() => component.ActionValue);	break;
											}

											let fn		= () => _resolvePrompts(component.ActionValue, widget.values, application, widget.language);
											widget._displayAction
											(	params,
												{
													description:	`Set "${component.ActionDefinition}" ${component.Operator} "${_resolvePrompts(component.ActionValue, widget.values, application, widget.language )}"`,
													componentID:	component.ID,
													callback:		runMe,
												}
											);
										}
										else
										{
											widget.values[component.ActionDefinition] = _resolvePrompts(component.ActionValue, widget.values, application, widget.language);
											widget._displayAction
											(	params,
												{
													description:	`Set "${component.ActionDefinition}" TO "${widget.values[component.ActionDefinition]}"`,
													componentID:	component.ID,
													callback:		runMe,
												}
											);
										}
										break;
									}
									//#endregion
									//#region Delay
									case 'Delay':
									{
										widget._displayAction
										(	params,
											{
												description:	'Delay ' + component.Time,
												componentID:	component.ID,
												callback:		runMe,
											}
										);
										break;
									}
									//#endregion
									//#region StarTransfer
									case 'StarTransfer':
									{
										if(component.Target === null)
										{
											widget.starTransferModuleID	= null;
											widget._displayAction
											(	params,
												{
													description:	'STAR TRANSFER OFF',
													componentID:	component.ID,
													callback:		runMe,
												}
											);
										}
										else
										{
											widget.starTransferModuleID	= component.Target.Reference;
											widget._displayAction
											(	params,
												{
													description:	`STAR TRANSFER ENABLE ${component.Target.Name}`,
													componentID:	component.ID,
													callback:		runMe,
												}
											);
										}
										break;
									}
									//#endregion
									//#region default
									default:
									{
										runMe();
									}
									//#endregion
								}
							}
							//#endregion
							//#region statement
							else
							if(component instanceof ModuleComponents.Statement)
							{
								widget._playPrompt
								(	params,
									{
										prompts:		component.Prompts,
										className:		'statement',
										componentID:	component.ID,
										part:			'[name=prompts]',
										callback:		runMe,
									}
								);
							}
							//#endregion
							//#region question
							else
							if(component instanceof ModuleComponents.Question)
							{
								switch(component.QuestionType)
								{
									//#region Normal
									case 'Normal':
									{

										//#region askPardonMe
										let askPardonMe		= function(pmIndex)
										{
											widget._ask
											(	$.extend({}, params, { state: `askPardonMe-${pmIndex}` }),
												{
													choices:		component.operativeSemantics(),
													answer:			widget.values[Definitions.questionPrefix + component.QuestionLabel],
													componentID:	component.ID,
													part:			'[name=semantics]',
													callback:		function(value)
													{
														if(value === '*')
															starTransfer();
														else
														if(value === component.defaultSemantic() && component.PardonMes.length > pmIndex+1)
															playPardonMe(pmIndex+1);
														else
														{
															widget.values[Definitions.questionPrefix + component.QuestionLabel]	= value;
															runMe();
														}
													},
												}
											);
										};
										//#endregion
										//#region playPardonMe
										let playPardonMe	= function(pmIndex)
										{
											widget._playPrompt
											(	$.extend({}, params, { state: `playPardonMe-${pmIndex}` }),
												{
													prompts:		component.PardonMes[pmIndex],
													className:		'pardonMe',
													componentID:	component.ID,
													part:			'[name=pardonMe]',
													callback:		() => askPardonMe(pmIndex),
												}
											);
										};
										//#endregion
										//#region askQuestion
										let askQuestion		= function()
										{
											widget._ask
											(	$.extend({}, params, { state: 'askQuestion' }),
												{
													choices:		component.operativeSemantics(widget.starTransferModuleID !== null),
													answer:			options.autoPardonMe ? component.defaultSemantic() : widget.values[Definitions.questionPrefix + component.QuestionLabel],
													componentID:	component.ID,
													part:			'[name=semantics]',
													callback:		function(value)
													{
														if(value === '*')
															starTransfer();
														else
														if(value === component.defaultSemantic())
															playPardonMe(0);
														else
														{
															widget.values[Definitions.questionPrefix + component.QuestionLabel]	= value;
															runMe();
														}
													},
												}
											);
										};
										//#endregion
										//#region playQuestion
										let playQuestion	= function()
										{
											widget._playPrompt
											(	$.extend({}, params, { state: 'playQuestion' }),
												{
													prompts:		component.QuestionPrompt,
													className:		'question',
													componentID:	component.ID,
													part:			'[name=questionPrompt]',
													callback:		askQuestion,
												}
											);
										};
										//#endregion
										//#region starTransfer
										let starTransfer	= function()
										{
											let moduleID	= widget.starTransferModuleID;
											let page		= widget.pageState.page;

											widget.preventReset		= true;
											page.applicationPage('activateModule', moduleID, { assembly: 'main', language: widget.language });
											widget.preventReset		= false;

											widget.__execute
											(
												{
													module:		widget.module,
													components:	widget.assembly.val(),
													finish:		function()
													{
														Delay
														(	function()
															{
																if(!widget.callTransferred)
																	widget.endCall	= true;
																finish();
															},
															widget.mode === 'fast' ? 0 : options.animationSpeed
														);
													},
												}
											);
										}
										//#endregion

										if(state === 'askQuestion')
											askQuestion();
										else
										if(_.isString(state) && state.startsWith('playPardonMe'))
											playPardonMe(state.split('-')[1]);
										else
										if(_.isString(state) && state.startsWith('askPardonMe'))
											askPardonMe(state.split('-')[1]);
										else
											playQuestion();
										break;
									}
									//#endregion
									//#region OpenEnded
									case 'OpenEnded':
									{
										//#region askQuestion
										let askQuestion		= function()
										{
											widget._record
											(	$.extend({}, params, { state: 'askQuestion' }),
												{
													callback:		runMe
												}
											);
										};
										//#endregion
										//#region playQuestion
										let playQuestion	= function()
										{
											widget._playPrompt
											(	$.extend({}, params, { state: 'playQuestion' }),
												{
													prompts:		component.QuestionPrompt,
													className:		'question',
													componentID:	component.ID,
													part:			'[name=questionPrompt]',
													callback:		askQuestion,
												}
											);
										};
										//#endregion

										if(state === 'askQuestion')
											askQuestion();
										else
											playQuestion();
										break;
									}
									//#endregion
									//#region Hold
									case 'Hold':
									{
										//#region askReady
										let askReady		= function()
										{
											widget._ask
											(	$.extend({}, params, { state: 'askReady' }),
												{
													choices:		[ 'YES', 'NO' ],
													answer:			null,
													componentID:	component.ID,
													part:			'[name=readyPrompt]',
													callback:		function(value)
													{
														if(value === 'YES')
															runMe();
														else
														{
															$(this).prevRemove().prevRemove().prevRemove().remove();	// the answer, the ready, the hello, the hold
															askHold();			// eslint-disable-line no-use-before-define
														}
													},
												}
											);
										};
										//#endregion
										//#region playReady
										let playReady	= function()
										{
											if(component.ReadyPrompt && component.ReadyPrompt.List.length)
											{
												widget._playPrompt
												(	$.extend({}, params, { state: 'playReady' }),
													{
														prompts:		component.ReadyPrompt,
														className:		'question',
														componentID:	component.ID,
														part:			'[name=readyPrompt]',
														callback:		askReady,
													}
												);
											}
											else
												runMe();
										};
										//#endregion
										//#region askHold
										let askHold		= function()
										{
											widget._hold
											(	$.extend({}, params, { state: 'askHold' }),
												{
													componentID:	component.ID,
													loopTimeout:	component.LoopTimeout,
													maxTimeout:		component.MaxTimeout,
													loop:			function()
													{
														if(component.HoldPrompt && component.HoldPrompt.List.length)
														{
															widget._playPrompt
															(	$.extend({}, params, { state: 'askHold' } ),
																{
																	prompts:		component.HoldPrompt,
																	className:		'statement loop',
																	componentID:	component.ID,
																	part:			'[name=holdPrompt]',
																	callback:		$.noop,
																}
															);
														}
														else
														{
															widget._transcript
															(	$('<div class="speech statement loop">').text('[Silence]')
																.on
																(	'click',
																	function()
																	{
																		let prev	= $(this).prev();

																		while(prev.length && prev.hasClass('loop'))
																			prev = prev.prevRemove();

																		while($(this).next().length)
																			$(this).next().remove();
																		$(this).remove();
																		widget._transcript( $('<div class="message">').text('Preview rewound') );
																		widget._rewindTo($(this), $.extend({}, params, { state: 'askHold' }));
																	}
																)
															);
														}
													},
													exit:			runMe,
													callback:		playReady,
												}
											);
										};
										//#endregion
										//#region playIntro
										let playIntro	= function()
										{
											widget._playPrompt
											(	$.extend({}, params, { state: 'playIntro' }),
												{
													prompts:		component.QuestionPrompt,
													className:		'question',
													componentID:	component.ID,
													part:			'[name=questionPrompt]',
													callback:		askHold,
												}
											);
										};
										//#endregion

										if(state === 'playIntro')
											playIntro();
										else
										if(state === 'askHold')
											askHold();
										else
										if(state === 'playReady')
											playReady();
										else
										if(state === 'askReady')
											askReady();
										else
											playIntro();

										break;
									}
									//#endregion
								}
							}
							//#endregion
							//#region conditionBlock
							else
							if(component instanceof ModuleComponents.ConditionBlock)
							{
								if(widget._eval(component.Condition, widget.language))
								{
									widget.__execute
									(
										{
											module:		module,
											components:	component.ConditionContents,
											finish:		runMe
										}
									);
								}
								else
									runMe();
							}
							//#endregion
							//#region loopBlock
							else
							if(component instanceof ModuleComponents.LoopBlock)
							{
								widget.exitLoop	= false;
								if(component.LoopType === 'CountBased')
								{
									widget._loop(component, module, runMe);
								}
								else
									throw new Error('Time Based Loop is not Implemented');
							}
							//#endregion
							//#region moduleCase
							else
							if(component instanceof ModuleComponents.ModuleCase)
							{
								component.initCondition();
								let otherwise	= true;

								for(let i = 0; i < component.When.length; ++i)
								{
									let when	= component.When[i];

									if(widget._eval(when.Condition, widget.language))
									{
										widget.__execute
										(
											{
												module:		module,
												components:	when.ConditionContents,
												finish:		runMe
											}
										);
										otherwise = false;
										break;
									}
								}
								if(otherwise)
								{
									if(component.Otherwise)
									{
										widget.__execute
										(
											{
												module:		module,
												components:	component.Otherwise,
												finish:		runMe
											}
										);
									}
									else
										runMe();
								}
							}
							//#endregion
							//#region transfer
							else
							if(component instanceof ModuleComponents.Transfer)
							{
								switch(component.TransferType)
								{
									//#region TRANSFER
									case 'TRANSFER':
									{
										widget._playPrompt
										(	$.extend({}, params, { state: 'intro' }),
											{
												prompts:		component.Intro,
												className:		'statement',
												componentID:	component.ID,
												part:			'[name=intro]',
												callback:		function()
												{
													widget._playPrompt
													(	$.extend({}, params, { state: 'music' }),
														{
															prompts:		component.Music,
															className:		'statement',
															componentID:	component.ID,
															part:			'[name=music]',
															callback:		function()
															{
																widget._playPrompt
																(	$.extend({}, params, { state: 'ivrNavigation' }),
																	{
																		prompts:		component.IvrNavigation,
																		className:		'statement',
																		componentID:	component.ID,
																		part:			'[name=ivrNavigation]',
																		callback:		function()
																		{
																			widget.callTransferred	= true;
																			finish();
																		},
																	}
																);
															},
														}
													);
												},
											}
										);
										break;
									}
									//#endregion
									//#region TRANSFER_WHISPER
									case 'TRANSFER_WHISPER':
									{
										widget._playPrompt
										(	$.extend({}, params, { state: 'intro' }),
											{
												prompts:		component.Intro,
												className:		'statement',
												componentID:	component.ID,
												part:			'[name=intro]',
												callback:		function()
												{
													widget._playPrompt
													(	$.extend({}, params, { state: 'music' }),
														{
															prompts:		component.Music,
															className:		'statement',
															componentID:	component.ID,
															part:			'[name=music]',
															callback:		function()
															{
																widget._playPrompt
																(	$.extend({}, params, { state: 'ivrNavigation' }),
																	{
																		prompts:		component.IvrNavigation,
																		className:		'statement',
																		componentID:	component.ID,
																		part:			'[name=ivrNavigation]',
																		callback:		function()
																		{
																			widget._playPrompt
																			(	$.extend({}, params, { state: 'whisper' }),
																				{
																					prompts:		component.Whisper,
																					className:		'statement',
																					componentID:	component.ID,
																					part:			'[name=whisper]',
																					callback:		function()
																					{
																						widget.callTransferred	= true;
																						finish();
																					},
																				}
																			);
																		}
																	}
																);
															},
														}
													);
												},
											}
										);
										break;
									}
									//#endregion
									//#region TRANSFER_INTERACTIVE (default)
									default:
									{
										widget._playPrompt
										(	$.extend({}, params, { state: 'intro' }),
											{
												prompts:		component.Intro,
												className:		'statement',
												componentID:	component.ID,
												part:			'[name=intro]',
												callback:		function()
												{
													widget._playPrompt
													(	$.extend({}, params, { state: 'music' }),
														{
															prompts:		component.Music,
															className:		'statement',
															componentID:	component.ID,
															part:			'[name=music]',
															callback:		function()
															{
																widget._playPrompt
																(	$.extend({}, params, { state: 'ivrNavigation' }),
																	{
																		prompts:		component.IvrNavigation,
																		className:		'statement',
																		componentID:	component.ID,
																		part:			'[name=ivrNavigation]',
																		callback:		function()
																		{
																			widget._playPrompt
																			(	$.extend({}, params, { state: 'whisper' }),
																				{
																					prompts:		component.Whisper,
																					className:		'statement',
																					componentID:	component.ID,
																					part:			'[name=whisper]',
																					callback:		function()
																					{
																						widget._playPrompt
																						(	$.extend({}, params, { state: 'postAccept' }),
																							{
																								prompts:		component.Presence,
																								className:		'statement',
																								componentID:	component.ID,
																								part:			'[name=presence]',
																								callback:		function()
																								{
																									widget._playPrompt
																									(	$.extend({}, params, { state: 'postAccept' }),
																										{
																											prompts:		component.PostAccept,
																											className:		'statement',
																											componentID:	component.ID,
																											part:			'[name=postAccept]',
																											callback:		function()
																											{
																												widget.callTransferred	= true;
																												finish();
																											},
																										}
																									);
																								},
																							}
																						);
																					},
																				}
																			);
																		},
																	}
																);
															},
														}
													);
												},
											}
										);
										break;
									}
									//#endregion
								}
							}
							//#endregion
							//#region goto
							else
							if(component instanceof ModuleComponents.GoTo)
							{
								if(module.attr('type') === 'flowModule')
								{
									let	page		= widget.pageState.page;
									let flowID		= +widget.module.attr('key');
									let moduleID	= component.Target.Reference;

									Delay
									(	function()
										{
											widget.preventReset		= true;
											page.applicationPage('activateModule', moduleID, { assembly: 'main', language: widget.language });
											widget.preventReset		= false;

											widget.__execute
											(
												{
													module:		widget.module,
													components:	widget.assembly.val(),
													finish:		function()
													{
														widget.preventReset		= true;
														page.applicationPage('activateModule', flowID);
														widget.preventReset		= false;
														widget._highlightComponent(component.ID);

														Delay
														(	function()
															{
																widget.exitModule	= false;

																if(widget.callTransferred || widget.endCall)
																	finish();
																else
																	runMe();
															},
															widget.mode === 'fast' ? 0 : options.animationSpeed
														);
													},
												}
											);
										},
										widget.mode === 'fast' ? 0 : options.animationSpeed
									);
								}
								else
									runMe();
							}
							//#endregion
							//#region default
							else
							{
								runMe();
							}
							//#endregion
						}
						else
							finish();
					},
					widget.mode === 'fast' ? 0 : options.animationSpeed
				);
			},
			//#endregion
			//#region _findFrom
			_findFrom:				function(id, _executeParams, _findParams)
			{
				let widget	= <Widget>this;
				let found	= false;

				(	function find(executeParams: ExecuteParams, findParams: FindParams)
					{
						let components	= executeParams.components;
						let index		= executeParams.index		|| 0;
						let finish		= findParams.finish;
						let final		= findParams.final;
						let component	= components[index];
						let runMe		= function()
						{
							widget.__execute
							(
								{
									module:		executeParams.module,
									components:	components,
									index:		++index,
									finish:		executeParams.finish
								}
							);
						};
						let findMe		= function()
						{
							find
							(
								{
									module:		executeParams.module,
									components:	components,
									index:		++index,
									finish:		executeParams.finish
								},
								{
									finish:		finish,
									final:		final
								}
							);
						};

						if(found)
							return;
						else
						if(component)
						{
							if(widget.pageState.addPrefix(component.ID) === id)
							{
								found	= true;
								final(executeParams);
								return;
							}
							else
							{
								if(component instanceof ModuleComponents.ConditionBlock)
								{
									find
									(
										{
											module:		executeParams.module,
											components:	component.ConditionContents,
											finish:		runMe
										},
										{
											finish:		findMe,
											final:		final
										}
									);
									return;
								}
								else
								if(component instanceof ModuleComponents.LoopBlock)
								{
									find
									(
										{
											module:		executeParams.module,
											components:	component.LoopContents,
											finish:		runMe
										},
										{
											finish:		findMe,
											final:		final
										}
									);
									return;
								}
								else
								if(component instanceof ModuleComponents.ModuleCase)
								{
									for(let i = 0; i < component.When.length; ++i)
									{
										let when	= component.When[i];

										if(widget.pageState.addPrefix(when.ID) === id)
										{
											found	= true;
											final(executeParams);
											return;
										}

										find
										(
											{
												module:		executeParams.module,
												components:	when.ConditionContents,
												finish:		runMe
											},
											{
												finish:		findMe,
												final:		final
											}
										);
									}

									if(component.Otherwise)
									{
										find
										(
											{
												module:		executeParams.module,
												components:	component.Otherwise,
												finish:		runMe
											},
											{
												finish:		findMe,
												final:		final
											}
										);
									}
									return;
								}
								else
								{
									findMe();
									return;
								}
							}
						}
						else
						if(finish)
							finish();
						else
							throw new Error('component ' + id + ' not found');
					}
				)(_executeParams, _findParams);
			},
			//#endregion
			//#region _findOne
			_findOne:				function(id, components, index)
			{
				let widget		= <Widget>this;
				index			= index || 0;
				let component	= components[index];

				if(component)
				{
					if(widget.pageState.addPrefix(component.ID) === id)
						return component;
					else
					{
						if(component instanceof ModuleComponents.ConditionBlock)
						{
							let found	= widget._findOne(id, component.ConditionContents);
							if(found) return found;
						}
						else
						if(component instanceof ModuleComponents.LoopBlock)
						{
							let found	= widget._findOne(id, component.LoopContents);
							if(found) return found;
						}
						else
						if(component instanceof ModuleComponents.ModuleCase)
						{
							let found	= widget._findOne(id, component.When);
							if(found) return found;
							if(component.Otherwise)
							{
								found		= widget._findOne(id, component.Otherwise);
								if(found) return found;
							}
						}
						return widget._findOne(id, components, ++index);
					}
				}
				else
					return null;
			},
			//#endregion
			//#region _rewindTo
			_rewindTo:				function(transcript, params)
			{
				let widget	= <Widget>this;
				let element	= widget.element;

				if(transcript.hasClass('loop'))
				{
					let prev	= transcript.prev();

					while(prev.length && prev.hasClass('loop'))
						prev = prev.prevRemove();
				}

				while(transcript.next().length)
					transcript.next().remove();

				transcript.remove();
				widget._transcript( $('<div class="message">').text('Preview rewound') );

				widget._clearStatus();
				widget._clearHighlight();
				if(widget.callbackTimer)
				{
					Delay.cancel(widget.callbackTimer);
					widget.callbackTimer = null;
				}

				widget.callback			= widget.__execute.bind(widget, params);
				widget.waiting			= false;
				widget.endCall			= false;
				widget.exitModule		= false;
				widget.callTransferred	= false;
				widget.mode				= 'pause';

				element.find('.playback')
				.addClass('pause')
				.removeClass('play')
				.attr('title', 'Play');
				element.find('.control-bar .control')
				.removeClass('ui-state-disabled');
			},
			////#endregion
			//#region _loop
			_loop:					function(component, module, callback)
			{
				let widget	= <Widget>this;
				let	i		= 0;

				(	function loop()
					{
						if(widget.exitLoop || i++ >= component.LoopCount)
						{
							widget.exitLoop	= false;
							callback();
						}
						else
						{
							widget.__execute
							(
								{
									module:		module,
									components:	component.LoopContents,
									finish:		loop
								}
							);
						}
					}
				)();
			},
			//#endregion
			//#region _ask
			_ask:					function(executeParams, params)
			{
				let widget		= <Widget>this;
				let options		= widget.options;
				let choices		= params.choices;
				let answer		= params.answer;
				let componentID	= params.componentID;
				let part		= params.part;
				let callback	= params.callback;
				let bubble;
				let select		= $('<select>')
				.append
				(	$('<option>').attr('selected', answer === String.empty ? 'selected' : null),
					_.map(choices, (choice) => $('<option>').attr('selected', answer === choice ? 'selected' : null).attr('value', choice).text(choice))
				);

				widget.callback	= function ans()
				{
					if(widget.callbackTimer)
					{
						Delay.cancel(widget.callbackTimer);
						widget.callbackTimer	= null;
					}
					let val		= select.val();

					if(val)
					{
						select.replaceWith( $('<span>').text(val) );
						widget.callback	= null;
						widget._proceed(callback.bind(bubble, val));
					}
					else
					{
						widget.callback	= ans;
						widget._wait();
					}
				};

				$('.speaking').removeClass('speaking');
				$('#' + widget.pageState.addPrefix(componentID) + ' ' + part).addClass('speaking');

				widget._transcript
				(	bubble = $('<div class="reply">')
					.append
					(	select
						.on
						(	'change',
							function()
							{
								if(widget.mode === 'play' || widget.mode === 'fast')
								{
									widget.callback();
								}
							}
						)
						.on
						(	'keydown',
							function(event)
							{
								if(event.which === Keycode.tab || Keycode.enter && !(event.altKey || event.ctrlKey || event.shiftKey || event.metaKey))
									widget.callback();
							}
						)
					)
					.on
					(	'click',
						function(event)
						{
							if($(this).is(event.target))
							{
								widget._rewindTo($(this), executeParams);
							}
						}
					)
				);

				if(widget.mode === 'play' || widget.mode === 'fast')
				{
					widget.callbackTimer	= Delay( function() { widget.callback(); }, widget.mode === 'fast' ? 0 : options.inputDelay);
				}
				select.focus();
				widget._wait();
			},
			//#endregion
			//#region _record
			_record:				function(executeParams, params)
			{
				let widget		= this;
				let options		= widget.options;
				let callback	= params.callback;

				widget.callback	= function ans()
				{
					if(widget.callbackTimer)
					{
						Delay.cancel(widget.callbackTimer);
						widget.callbackTimer	= null;
					}

					widget.callback	= null;
					widget._proceed(callback);
				};

				$('.speaking').removeClass('speaking');

				widget._transcript
				(	$('<div class="reply">')
					.append( $('<span>').text('Recording') )
					.on
					(	'click',
						function(event)
						{
							if($(this).is(event.target))
							{
								widget._rewindTo($(this), executeParams);
							}
						}
					)
				);

				if(widget.mode === 'play' || widget.mode === 'fast')
				{
					widget.callbackTimer	= Delay( function() { widget.callback(); }, widget.mode === 'fast' ? 0 : options.inputDelay);
				}

				widget._wait();
			},
			//#endregion
			//#region _hold
			_hold:					function(executeParams, params)
			{
				let widget		= <Widget>this;
				let loopTimeout	= params.loopTimeout;
				let maxTimeout	= params.maxTimeout;
				let loop		= params.loop;
				let exit		= params.exit;
				let callback	= params.callback;
				let maxTimer	= null;
				let bubble;

				let holder		= function()
				{
					let button;

					if(widget.mode === 'play' || widget.mode === 'fast')
						widget.callbackTimer	= Delay( function() { widget.callback(); }, widget.mode === 'fast' ? 0 : loopTimeout * 1000);

					loop();

					widget._transcript
					(	bubble = $('<div class="reply">')
						.append
						(	button = $('<button>').text('Hello')
							.on
							(	'click',
								function()
								{
									widget._quiet();
									button.replaceWith( $('<span>').text('Hello') );

									if(widget.callbackTimer)
									{
										Delay.cancel(widget.callbackTimer);
										widget.callbackTimer	= null;
									}

									if(maxTimer)
									{
										Delay.cancel(maxTimer);
										maxTimer				= null;
									}

									widget.callback	= callback;
									widget.waiting	= false;

									if(widget.mode === 'play' || widget.mode === 'fast')
									{
										widget.callback();
									}
								}
							)
						)
						.on
						(	'click',
							function(event)
							{
								if($(this).is(event.target))
								{
									widget._rewindTo($(this), executeParams);
								}
							}
						)
					);

					button.focus();
					widget._wait();
				};

				widget.callback	= function ans()
				{
					if(widget.callbackTimer)
					{
						Delay.cancel(widget.callbackTimer);
						widget.callbackTimer	= null;
					}

					bubble.remove();
					widget._proceed(holder);
				};

				if(widget.mode === 'play')
				{
					maxTimer				= Delay
					(	function()
						{
							widget._quiet();

							bubble.remove();

							if(widget.callbackTimer)
							{
								Delay.cancel(widget.callbackTimer);
								widget.callbackTimer	= null;
							}

							widget._proceed(exit);
						},
						maxTimeout * 1000
					);
				}

				holder();
			},
			//#endregion
			//#region _utterances
			_utterances:						function(prompts)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let application	= widget.application;

				//#region compile prompts
				let utter		= [] as Utterance[];

				_.each
				(	prompts.List,
					function(prompt: Prompts.Prompt)
					{
						//#region StaticPrompt
						if(prompt instanceof Prompts.StaticPrompt)
						{
							if(/^[^\w]+$/.test(prompt.Text))
								utter.push( { display: $('<span>').text(prompt.Text), say: null } );
							else
								utter.push( { display: $('<span>').text(prompt.Text), say: prompt.Text, unmarked: true, unbound: true } );
						}
						//#endregion
						//#region DynamicPrompt
						else
						if(prompt instanceof Prompts.DynamicPrompt)
						{
							let data		= Definitions.resolve({ name: prompt.Definition, profile: widget.values, definitions: application.Definitions, spokenAs: prompt.SpokenAs, functions: prompt.Functions, applySpeakAs: true, language: widget.language });
							let definition	= data.definition;

							if(data.defined && definition instanceof Definitions.Synthesized && definition.SynthesisType !== 'UNKNOWN')
							{
								utter.push(widget._utterSynthesized(definition, data, true));
							}
							else
							if(definition instanceof Definitions.PromptBuilder)
							{
								_.each(widget.builders[definition.Name.toLowerCase()], (fn) => utter = utter.concat(widget._utterances(fn())));
							}
							else
							{
								utter.push
								(
									{
										display:	$('<span>').attr('type', data.definitionType).text(data.speak),
										say:		_pronounce[data.speak] || data.speak, unmarked: true,
										unbound:	true,
										undefined:	!data.defined,
										spoken:		data.definitionType === 'parameter'
									}
								);
							}
						}
						//#endregion
						//#region MarkedStaticPrompt
						else
						if(prompt instanceof Prompts.MarkedStaticPrompt)
						{
							let binding	= prompt.Bindings[''];

							if(binding.BoundAudioPrompt)
								utter.push( { display: $('<span>').text(binding.PromptText), audio: binding.BoundAudioPrompt } );
							else
								utter.push( { display: $('<span>').text(binding.PromptText), say: binding.PromptText, unbound: true } );
						}
						//#endregion
						//#region MarkedSpokenPrompt
						else
						if(prompt instanceof Prompts.MarkedSpokenPrompt)
						{
							let marked	= null;

							_.each
							(	prompt.Fragments,
								function(fragment)
								{
									if(fragment instanceof Fragments.DefinitionFragment)
									{
										let data		= Definitions.resolve({ name: fragment.Definition, profile: widget.values, definitions: application.Definitions, spokenAs: fragment.SpokenAs, functions: fragment.Functions, applySpeakAs: true, language: widget.language });
										let definition	= data.definition;

										if(data.defined && definition instanceof Definitions.Synthesized && definition.SynthesisType !== 'UNKNOWN')
										{
											if(marked !== null)
											{
												utter.push(marked);
												marked = null;
											}

											utter.push(widget._utterSynthesized(definition, data, false));
										}
										if(definition instanceof Definitions.PromptBuilder)
										{
											if(marked !== null)
											{
												utter.push(marked);
												marked = null;
											}

											_.each(widget.builders[definition.Name.toLowerCase()], (fn) => utter = utter.concat(widget._utterances(fn())));
										}
										else
										{
											if(marked === null)
												marked = { display: [], say: '', spoken: true };

											marked.display.push( $('<span>').attr('type', data.definitionType).text(data.speak) );
											marked.say	+= ' ' + (_pronounce[data.speak] || data.speak);
											if(!data.defined) marked.undefined = true;
										}
									}
									else
									if(fragment instanceof Fragments.TextFragment)
									{
											if(marked === null)
												marked = { display: [], say: '', spoken: true };

											marked.display.push( $('<span>').text(fragment.Text) );
											marked.say	+= ' ' + fragment.Text;
									}
								}
							);

							if(marked !== null)
								utter.push(marked);
						}
						//#endregion
						//#region MarkedVariablePrompt
						else
						if(prompt instanceof Prompts.MarkedVariablePrompt)
						{
							let key		= '';

							_.each
							(	prompt.Variables,
								function(variable)
								{
									if(variable in widget.values)
										key		= key + (key.length ? '♦' : '') + Definitions.resolve({ name: variable, profile: widget.values, definitions: application.Definitions, applySpeakAs: true, language: widget.language }).speak;
								}
							);

							let defined	= prompt.Bindings[key];
							let bound	= defined ? prompt.Bindings[key].BoundAudioPrompt : null;

							if(bound)
								utter.push( { display: $('<span>').text(defined.PromptText), audio: bound } );
							else
							{
								let marked	= { display: [], say: '', unbound: !defined, undefined: !defined };

								utter.push(marked);
								_.each
								(	prompt.Fragments,
									function(fragment)
									{
										if(fragment instanceof Fragments.DefinitionFragment)
										{
											let data	= Definitions.resolve({ name: fragment.Definition, profile: widget.values, definitions: application.Definitions, spokenAs: fragment.SpokenAs, functions: fragment.Functions, applySpeakAs: true, language: widget.language });

											marked.display.push( $('<span>').attr('type', data.definitionType).text(data.speak) );
											marked.say	+= ' ' + (_pronounce[data.speak] || data.speak);
										}
										else
										if(fragment instanceof Fragments.TextFragment)
										{
											marked.display.push( $('<span>').text(fragment.Text) );
											marked.say	+= ' ' + fragment.Text;
										}
									}
								);
							}
						}
						//#endregion
						//#region MarkedNonSpokenPrompt
						else
						if(prompt instanceof Prompts.MarkedNonSpokenPrompt)
						{
							utter.push( { display: $('<span>').text(prompt.Text), say: null } );
						}
						//#endregion
					}
				);
				//#endregion
				return utter;
			},
			//#endregion
			//#region _utterSynthesized
			_utterSynthesized:				function(definition, data, un)
			{
				if(definition.SynthesisType === 'Tone')
				{
			return	{
						display:	$('<span>').attr('type', data.definitionType).text(data.speak),
						tone:		{ duration: definition.Duration, frequency: definition.Frequency },
						unmarked:	un,
						unbound:	false,
						undefined:	false,
						spoken:		false,
					} as Utterance;
				}
				else
				if(definition.SynthesisType === 'Silence')
				{
			return	{
						display:	$('<span>').attr('type', data.definitionType).text(data.speak),
						silence:	definition.Duration,
						unmarked:	un,
						unbound:	false,
						undefined:	false,
						spoken:		false,
					} as Utterance;
				}
				else
				{
			return	{
						display:	$('<span>').attr('type', data.definitionType).text(definition.Tones),
						dtmf:		definition.Tones,
						unmarked:	un,
						unbound:	false,
						undefined:	false,
						spoken:		false,
					} as Utterance;
				}

			},
			//#endregion
			//#region _playPrompt
			_playPrompt:					function(executeParams, params)
			{
				let widget		= <Widget>this;
				let element		= widget.element;
				let className	= params.className;
				let componentID	= params.componentID;
				let part		= params.part;
				let callback	= params.callback;
				let utter		= widget._utterances(params.prompts);

				if(utter.length)
				{
					//#region build speech bubble
					let speech = $('<div class="speech">')
					.addClass(className)
					.on
					(	'click',
						function(event)
						{
							if($(this).is(event.target))
							{
								widget._rewindTo($(this), executeParams);
							}
						}
					);

					$.each(utter, function(i, prompt) { speech.append(prompt.display); } );
					widget._transcript(speech);
					$('.speaking').removeClass('speaking');
					$('#' + widget.pageState.addPrefix(componentID) + ' ' + part).addClass('speaking');
					//#endregion
					let index		= 0;

					(	function play()
						{
							//#region controlCallback
							let controlCallback	= function()
							{
								widget._proceed(play);
							};
							//#endregion

							//#region play prompt
							if(index >= utter.length)
								callback();
							else
							{
								let speak	= utter[index++];

								if(speak.say || speak.audio || speak.tone || speak.silence || speak.dtmf)
								{
									if(widget.mode === 'fast')
										controlCallback();
									else
									{
										if(_.isArray(speak.display))
											$.each(speak.display, function(i, s) { $(s).addClass('active'); });
										else
											$(speak.display).addClass('active');
										//#region update status
										element.find('.reason .unmarked').toggleClass('ui-state-error', _.isNil(speak.unmarked) ? false : speak.unmarked);
										element.find('.reason .undefined').toggleClass('ui-state-error', _.isNil(speak.undefined) ? false : speak.undefined);
										element.find('.reason .unbound').toggleClass('ui-state-error', _.isNil(speak.unbound) ? false : speak.unbound);
										element.find('.reason .spoken').toggleClass('ui-state-error', _.isNil(speak.spoken) ? false : speak.spoken);
										//#endregion
										if(speak.audio)
										{
											element.find('.status .synthesized').removeClass('ui-state-active');
											element.find('.status .recorded').addClass('ui-state-active');
											_playAudio(speak.audio).done(controlCallback);
										}
										else
										if(speak.silence)
										{
											element.find('.status .synthesized').removeClass('ui-state-active');
											element.find('.status .recorded').removeClass('ui-state-active');
											_silence(speak.silence).done(controlCallback);
										}
										else
										if(speak.tone)
										{
											element.find('.status .synthesized').removeClass('ui-state-active');
											element.find('.status .recorded').removeClass('ui-state-active');
											_tone(speak.tone.frequency, speak.tone.duration).done(controlCallback);
										}
										else
										if(speak.dtmf)
										{
											element.find('.status .synthesized').removeClass('ui-state-active');
											element.find('.status .recorded').removeClass('ui-state-active');
											_DTMF(speak.dtmf).done(controlCallback);
										}
										else
										{
											element.find('.status .synthesized').addClass('ui-state-active');
											element.find('.status .recorded').removeClass('ui-state-active');
											_synthesize(speak.say, _useVoice).done(controlCallback);
										}
									}
								}
								else
									play();
							}
							//#endregion
						}
					)();
				}
				else
					//TODO this used to test widget.abort and call _shutdown
					callback();
			},
			//#endregion
			//#region _displayAction
			_displayAction:				function(executeParams, params)
			{
				let widget		= <Widget>this;
				let description	= params.description;
				let componentID	= params.componentID;
				let callback	= params.callback;

				widget._transcript
				(	$('<div class="action">')
					.text(description)
					.on
					(	'click',
						function()
						{
							if(componentID)
							{
								widget._rewindTo($(this), executeParams);
							}
						}
					)
				);

				if(callback)
				{
					if(widget.mode === 'pause')
					{
						widget.callback = callback;
					}
					else
					if(widget.mode === 'step')
					{
						widget.callback = callback;
						widget._go('pause');
					}
					else
					if(widget.mode === 'play' || widget.mode === 'fast')
						callback();
				}
			},
			//#endregion
			//#region _evalExpression
			_evalExpression:			function(condition, language)
			{
				let widget						= <Widget>this;
				let application					= widget.application;
				let data						= Definitions.resolve({ name: condition.ConditionVariable, profile: widget.values, definitions: application.Definitions, asCondition: true, language: widget.language });
				let test:		string|number	= data.defined ? data.speak : null;
				let operator					= condition.ConditionOperator;
				let values						= condition.ConditionValues;
				let firstValue: string|number	= values.length ? values[0] : null;

				try
				{
					if(test && ((condition instanceof Conditions.ConditionDateExpression) || (condition instanceof Conditions.ConditionDateIntervalExpression)))
					{
						test = Conditions.ConditionExpressionUtilities.resolveForFilter
						(	<string>test,
							true,
							condition,
							application.Definitions, widget.values,
							language
						);

						if(firstValue !== null)
						{
							firstValue = Conditions.ConditionExpressionUtilities.resolveForFilter
							(	<string>firstValue,
								false,
								condition,
								application.Definitions,
								widget.values,
								language
							);
						}
					}

					switch(operator)
					{
						case 'IS':
						case 'DATEON':
						{
							if(data.defined)
							{
								for(let i = 0; i < values.length; ++i)
								{
									if(condition instanceof Conditions.ConditionDateExpression)
									{
										if
										(	test == Conditions.ConditionExpressionUtilities.resolveForFilter
											(	values[i],
												false,
												condition,
												application.Definitions,
												widget.values,
												language
											)
										)				// eslint-disable-line eqeqeq
										return true;
									}
									else
									if(test == values[i])				// eslint-disable-line eqeqeq
										return true;
								}
							}
							return false;
						}
						case 'ISNOT':
						case 'DATENOTON':
						{
							return data.defined && firstValue != test;	// eslint-disable-line eqeqeq
						}
						case 'GREATERTHAN':
						case 'DATEAFTER':
						{
							return data.defined && firstValue < test;
						}
						case 'LESSTHAN':
						case 'DATEBEFORE':
						{
							return data.defined && firstValue > test;
						}
						case 'GREATERTHANOREQUALTO':
						case 'DATEONORAFTER':
						{
							return data.defined && firstValue <= test;
						}
						case 'LESSTHANOREQUALTO':
						case 'DATEONORBEFORE':
						{
							return data.defined && firstValue >= test;
						}
						case 'EMPTY':
						{
							let definition	= data.definition;
							if(definition instanceof Definitions.PromptBuilder)
							{
								let key	= definition.Name.toLowerCase();
								return (_.isNil(widget.builders[key]) || _.every(widget.builders[key], (b) => b().isEmpty()));
							}
							else
								return !data.defined;
						}
						case 'NOTEMPTY':
						{
							let definition	= data.definition;
							if(definition instanceof Definitions.PromptBuilder)
							{
								let key	= definition.Name.toLowerCase();
								return (!_.isNil(widget.builders[key]) && _.some(widget.builders[key], (b) => !b().isEmpty()));
							}
							else
								return data.defined;
						}
						case 'ISOPEN':
						{
							return data.defined && test === 'true';
						}
						case 'ISCLOSED':
						{
							return data.defined && test === 'false';
						}

						case 'DATEINTERVALIS':
						case 'DATEINTERVALISATLEAST':
						case 'DATEINTERVALISWITHIN':
							if (!data.defined)
								return false;
							if (condition instanceof Conditions.ConditionDateIntervalExpression)
								switch (condition.DateElements)
								{
									case 'DATE':
										return Conditions.ConditionExpressionUtilities.isDatesDifferenceMatch(
											<number>test, <number>firstValue, condition.ConditionOperator,
											condition.NumberOfDays, condition.RelationOperator);
									case 'DATEWITHOUTYEAR':
										return Conditions.ConditionExpressionUtilities.isDatesWithoutYearDifferenceMatch(
											<number>test, <number>firstValue, condition.ConditionOperator,
											condition.NumberOfDays, condition.RelationOperator);
									default:
										throw new Error('Not supported DateElement');
								}
							break;

					}
				}
				catch (ex)
				{
					return true;	// as a rule, we don't assume something is filtered when an exception occurred due to bad data.
				}
				return false;
			},
			//#endregion
			//#region _evalGroup
			_evalGroup:					function(condition, language)
			{
				let widget	= <Widget>this;
				let result	= null;

				$.each
				(	condition.Conditions,
					function(i, c)
					{
						if(result === null)
							result	= widget._eval(c, language);
						else
						if(condition.ConditionConjunction === 'OR')
							result	= result || widget._eval(c, language);
						else
							result	= result && widget._eval(c, language);
					}
				);
				return result === null ? false : result;
			},
			//#endregion
			//#region _eval
			_eval:					function(condition, language)
			{
				let widget = <Widget>this;

				if(condition instanceof Conditions.ConditionExpression)
					return widget._evalExpression(condition, language);
				else
				if(condition instanceof Conditions.ConditionGroup)
					return widget._evalGroup(condition, language);
				else
					throw new Error('unidentified Condition type');
			},
			//#endregion
			//#region override(satellite) pageCreated
			pageCreated:				function(pageState)
			{
				let widget		= this;

				widget._super(pageState);

				if(pageState.widgetName === 'applicationPage')
				{
					let	moduleState: any	= {};
					let pageIsActive		= false;

					pageState
					//#region on PAGE:activated
					.on
					(	'PAGE:activated',
						function()
						{
							pageIsActive		= true;
							widget.pageState	= pageState;
							widget.application	= pageState.application;
							widget.module		= _.get(_.find(moduleState, { active: true }), 'pane');
							widget.assembly		= _.get(_.find(moduleState, { active: true }), 'assembly');

							widget.reset();
						}
					)
					//#endregion
					//#region on PAGE:setApplication
					.on
					(	'PAGE:setApplication',
						function()
						{
							if(pageIsActive)
								widget.application	= pageState.application;
						}
					)
					//#endregion
					//#region on PAGE:deactivated
					.on
					(	'PAGE:deactivated',
						function()
						{
							if(pageIsActive)
							{
								widget.pageState	= null;
								widget.application	= null;
								widget.module		= null;
								widget.assembly		= null;

								widget.reset();
							}

							pageIsActive	= false;
						}
					)
					//#endregion
					//#region on MODULE:loading
					.on
					(	'MODULE:loading',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(moduleID in moduleState)
							{
								moduleState[moduleID].loading	= true;
								moduleState[moduleID].assembly	= null;
							}
							else
								moduleState[moduleID]			= { loading: true, active: false, assembly: null, pane: pane };

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget.module	= null;
								widget.assembly	= null;

								widget.reset();
							}
						}
					)
					//#endregion
					//#region on MODULE:loaded
					.on
					(	'MODULE:loaded',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(moduleID in moduleState)
								moduleState[moduleID].loading	= false;
							else
								moduleState[moduleID]			= { loading: false, active: false, assembly: null };

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget.module	= pane;
								widget.assembly	= moduleState[moduleID].assembly;

								widget.reset();
							}
						}
					)
					//#endregion
					//#region on MODULE:activated
					.on
					(	'MODULE:activated',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(moduleID in moduleState)
								moduleState[moduleID].active	= true;
							else
								moduleState[moduleID]			= { loading: true, active: true, assembly: null };

							if(pageIsActive && !moduleState[moduleID].loading)
							{
								widget.module	= pane;
								widget.assembly	= moduleState[moduleID].assembly;

								widget.reset();
							}
						}
					)
					//#endregion
					//#region on MODULE:deactivated
					.on
					(	'MODULE:deactivated',
						function(pane)
						{
							let moduleID	= +(pane.attr('key'));

							if(!(moduleID in moduleState))
								moduleState[moduleID]			= { loading: true, active: false, assembly: null };

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget.module	= null;
								widget.assembly	= null;

								widget.reset();
							}

							moduleState[moduleID].active	= false;
						}
					)
					//#endregion
					//#region on MODULE:edited
					.on
					(	'MODULE:edited',
						function(pane)
						{
							if(pageIsActive && pageState.mode === 'preview')
							{
								let moduleID	= pane.attr('key');

								if(moduleState[moduleID] && moduleState[moduleID].active)
									widget.reset();
							}
						}
					)
					//#endregion
					//#region on ASSEMBLY:activated
					.on
					(	'ASSEMBLY:activated',
						function(pane)
						{
							let module		= pane.closest('.modulePane');
							let moduleID	= +(module.attr('key'));

							moduleState[moduleID].assembly	= pane.hasClass('componentAssembly') ? pane: null;

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget.assembly	= moduleState[moduleID].assembly;
								widget.reset();
							}
						}
					)
					//#endregion
					//#region on ASSEMBLY:deactivated
					.on
					(	'ASSEMBLY:deactivated',
						function(pane)
						{
							let module		= pane.closest('.modulePane');
							let moduleID	= +(module.attr('key'));

							moduleState[moduleID].assembly	= null;

							if(pageIsActive && moduleState[moduleID].active)
							{
								widget.assembly	= null;
								widget.reset();
							}
						}
					)
					//#endregion
					//#region on PAGE:closed
					.on
					(	'PAGE:closed',
						function()
						{
							if(pageIsActive)
							{
								widget.application	= null;
								widget.module		= null;
								widget.assembly		= null;

								widget.reset();
							}

							pageState.destroy();
						}
					);
					//#endregion
				}
			},
			//#endregion
			//#region override(sheet) close
			close:					function()
			{
				let widget	= <Widget>this;

				widget._powerDown();
				widget._super();
			},
			//#endregion
			//#region reset
			reset:					function()
			{
				let	widget	= <Widget>this;
				let element	= widget.element;

				if(!widget.preventReset)
				{
					widget._quiet();

					if(widget.callbackTimer)
						Delay.cancel(widget.callbackTimer);

					widget.callbackTimer		= null;
					widget.callback				= null;
					widget.exitLoop				= false;
					widget.endCall				= false;
					widget.exitModule			= false;
					widget.callTransferred		= false;
					widget.waiting				= false;
					widget.builders				= {};
					widget.starTransferModuleID	= null;

					if(widget.assembly)
					{
						widget.components	= widget.assembly.val();
						element.find('.status,.transcript,.control-bar').show();
						widget._clearTranscript();
					}
					else
						element.find('.status,.transcript,.control-bar').hide();

					widget._go('stop');
					widget._clearStatus();
					widget._clearHighlight();
					widget._clearTranscript();
					widget._transcript( $('<div class="message">').text('Preview ready') );
					widget.callback		= null;
				}
			},
			//#endregion
			//#region runFrom
			runFrom:				function(id)
			{
				let widget	= <Widget>this;

				if(widget.callbackTimer)
					Delay.cancel(widget.callbackTimer);

				widget.callbackTimer		= null;
				widget.callback				= null;
				widget.exitLoop				= false;
				widget.endCall				= false;
				widget.exitModule			= false;
				widget.callTransferred		= false;
				widget.waiting				= false;
				widget.mode					= 'pause';
				widget.values				= $.extend({}, widget.satelliteState.profile);
				widget.builders				= {};
				widget.starTransferModuleID	= null;
				widget._go('pause');

				widget._clearStatus();
				widget._clearHighlight();
				widget._clearTranscript();
				widget._transcript( $('<div class="message">').text('Preview one element') );

				widget._findFrom
				(	id,
					{
						module:		widget.module,
						components:	widget.assembly.val(),
						finish:		widget._stop.bind(widget)
					},
					{
						final:		function(executeParams)
						{
							widget.callback	=	widget.__execute.bind(widget, executeParams);
						}
					}
				);
			},
			//#endregion
			//#region runOne
			runOne:					function(id)
			{
				let widget	= <Widget>this;

				if(widget.callbackTimer)
					Delay.cancel(widget.callbackTimer);

				widget.callbackTimer		= null;
				widget.callback				= null;
				widget.exitLoop				= false;
				widget.endCall				= false;
				widget.exitModule			= false;
				widget.callTransferred		= false;
				widget.waiting				= false;
				widget.mode					= 'pause';
				widget.values				= $.extend({}, widget.satelliteState.profile);
				widget.builders				= {};
				widget.starTransferModuleID	= null;
				widget._go('pause');

				widget._clearStatus();
				widget._clearHighlight();
				widget._clearTranscript();
				widget._transcript( $('<div class="message">').text('Preview one element') );

				widget.callback			= widget.__execute.bind
				(	widget,
					{
						module:		widget.module,
						components:	[ widget._findOne(id, widget.assembly.val()) ],
						finish:		widget._stop.bind(widget, true)
					}
				);
			},
			//#endregion
		}
	);
}

interface JQueryElizaNamespace
{
	previewSheet: JQueryUI.Widget;
}

interface JQuery
{
	previewSheet(...args: any[]):		any;
}

