namespace AudioPrompts
{
	//#region s3Bucket
	let	s3Bucket:	string	= null;
	//#endregion
	//#region StorageDevice
	type StorageDevice	=	'S3'
						|	'Memory'
						;
	//#endregion
	//#region AudioPrompt
	export class AudioPrompt
	{
		constructor(object?: any)
		{
			this.$type								= AudioPrompt.$type;
			this.Name								= _.defaultTo(object && object.Name,			null);
			this.PromptText							= _.defaultTo(object && object.PromptText,		null);
			this.VoiceTalent						= _.defaultTo(object && object.VoiceTalent,		null);
			this.Language							= _.defaultTo(object && object.Language,		null);
			this.Gender								= _.defaultTo(object && object.Gender,			null);
			this.DateRecorded						= _.defaultTo(object && object.DateRecorded,	'Jan, 01 1970');
			this.Duration							= _.defaultTo(object && object.Duration,		'00:00.0');
			this.Tags								= _.defaultTo(object && object.Tags,			null);
			this.Notes								= _.defaultTo(object && object.Notes,			null);
			this.StorageDevice						= _.defaultTo(object && object.StorageDevice,	<StorageDevice>'S3');
			this.Deprecated							= _.defaultTo(object && object.Deprecated,		false);
			this.Ranking							= _.defaultTo(object && object.Ranking,			0);

		}

		public		$type:							string;
		public		Name:							string;
		public		PromptText:						string;
		public		VoiceTalent:					string;
		public		Language:						string;
		public		Gender:							string;
		public		DateRecorded:					string;
		public		Duration:						string;
		public		Tags:							string;
		public		Notes:							string;
		public		StorageDevice:					StorageDevice;
		public		Deprecated:						boolean;
		public		Ranking:						number;

		public		URL():							string
		{
			return `http://${s3Bucket}.s3.amazonaws.com/${this.Name}.wav`;
		}

		static		$type:							string		= 'AudioPrompt';
	}
	//#endregion
	//#region initialize
	export function initialize(callback)
	{
		Configuration.Service.get('Audio.Bucket')
		.done
		(	function(bucket)
			{
				s3Bucket	= bucket;
				if(callback) callback();
			}
		);
	}
	//#endregion
	//#region playS3
	export function playS3(name: string): void
	{
		this.playWAV(S3URL(name));
	}
	//#endregion
	//#region S3URL
	export function S3URL(name: string): string
	{
		return `http://${s3Bucket}.s3.amazonaws.com/${name}.wav`;
	}
	//#endregion
	//#region playWAV
	export function playWAV(src: string): void
	{
		$(document.body).append
		(	$('<audio autoplay>')
			.attr('src', src)
			.on
			(	'ended error',
				function()
				{
					$(this).remove();
				}
			)
		);
	}
	//#endregion
	//#region interface AudioDuplicateCheck
	export interface AudioDuplicateCheck
	{
		ID:				string;
		Filename:		string;
		PromptText:		string;
		VoiceTalent:	string;
		Tags:			string[];
	}
	//#endregion
	//#region interface AudioDuplicateCheckResult
	export interface AudioDuplicateCheckResult
	{
		Filename:			string;
		LocalDuplicates:	string[];
		CloudDuplicate:		string;
	}
	//#endregion
	//#region Service
	export namespace Service
	{
		//#region type SearchType
		type SearchType			= 'FullText'
								| 'Contains'
								| 'BeginsWith'
								| 'EndsWith'
								;
		//#endregion
		//#region get
		export function get(name: string): JQueryPromise<AudioPrompt>
		{
			return $.Deferred<AudioPrompt>(function(defer)
			{
				Ajax('AudioPrompts', 'Get', { name: name })
				.done
				(	function(audioPrompt)
					{
						defer.resolve(new AudioPrompt(audioPrompt));
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region set
		export function set(audioPrompt: AudioPrompt): JQueryPromise<void>
		{
			return Ajax<void>
			(	'AudioPrompts',
				'Set',
				{
					name:			audioPrompt.Name,
					promptText:		audioPrompt.PromptText,
					language:		audioPrompt.Language,
					voiceTalent:	audioPrompt.VoiceTalent,
					gender:			audioPrompt.Gender,
					tags:			audioPrompt.Tags,
					notes:			audioPrompt.Notes,
					duration:		audioPrompt.Duration,
					dateRecorded:	audioPrompt.DateRecorded,
					deprecated:		audioPrompt.Deprecated,
				}
			);
		}
		//#endregion
		//#region replace
		export function replace(name: string, dataURI: string, audioUpdate: boolean): JQueryPromise<AudioPrompt>
		{
			return Ajax<AudioPrompt>('AudioPrompts', 'Replace', { name: name, dataURI: dataURI, audioUpdate });
		}
		//#endregion
		//#region exactMatch
		export function exactMatch(promptText: string, language: string, voiceTalent: string, gender: string, tags: string): JQueryPromise<string>
		{
			return Ajax<string>
			(	'AudioPrompts',
				'ExactMatch',
				{
					promptText:		promptText,
					language:		language,
					voiceTalent:	voiceTalent,
					gender:			gender,
					tags:			tags
				}
			);
		}
		//#endregion
		//#region match
		export function match
		(	searchType:			SearchType,
			promptText:			string,
			voiceTalent:		string,
			language:			string,
			gender:				string,
			tags:				string,
			notes:				string,
			fromDate:			string,
			toDate:				string,
			fromDuration:		string,
			toDuration:			string,
			deprecated:			boolean,
			limit:				number,
			skip:				number
		): JQueryPromise<Search.AudioSearchResult>
		{
			return $.Deferred<Search.AudioSearchResult>(function(defer)
			{
				Ajax<Search.AudioSearchResult>
				(	'AudioPrompts',
					'Match',
					{
						searchType:		searchType,
						promptText:		promptText,
						voiceTalent:	voiceTalent,
						gender:			gender,
						language:		language,
						tags:			tags,
						notes:			notes,
						fromDate:		fromDate,
						toDate:			toDate,
						fromDuration:	fromDuration,
						toDuration:		toDuration,
						deprecated:		deprecated,
						limit:			limit,
						skip:			skip
					}
				)
				.done
				(	function(searchResults)
					{
						if(searchResults.BoundAudioPrompt)
							searchResults.BoundAudioPrompt	= new AudioPrompt(searchResults.BoundAudioPrompt);

						searchResults.AudioPrompts	= _.mapValues(searchResults.AudioPrompts, (audioPrompt) => new AudioPrompt(audioPrompt));

						defer.resolve(searchResults);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region search
		export function search(bound: string, promptText: string, voiceTalent: string, language: string, gender: string, tags: string): JQueryPromise<Search.AudioSearchResult>
		{
			return $.Deferred<Search.AudioSearchResult>(function(defer)
			{
				Ajax<Search.AudioSearchResult>
				(	'AudioPrompts',
					'Search',
					{
						bound:			bound,
						promptText:		promptText,
						voiceTalent:	voiceTalent,
						language:		language,
						gender:			gender,
						tags:			tags
					}
				)
				.done
				(	function(searchResults)
					{
						if(searchResults.BoundAudioPrompt)
							searchResults.BoundAudioPrompt	= new AudioPrompt(searchResults.BoundAudioPrompt);

						searchResults.AudioPrompts	= _.mapValues(searchResults.AudioPrompts, (audioPrompt) => new AudioPrompt(audioPrompt));

						defer.resolve(searchResults);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region upload
		export function upload
		(	promptText:		string,
			language:		string,
			voiceTalent:	string,
			gender:			string,
			tags:			string,
			notes:			string,
			dateRecorded:	string,
			duration:		string,
			dataURI:		string
		): JQueryPromise<void>
		{
			return	Ajax<void>
			(	'AudioPrompts',
				'Upload',
				{
					promptText:		promptText,
					language:		language,
					voiceTalent:	voiceTalent,
					gender:			gender,
					tags:			tags,
					notes:			notes,
					dateRecorded:	dateRecorded,
					duration:		duration,
					dataURI:		dataURI
				}
			);
		}
		//#endregion
		//#region download
		export function download(name: string): JQueryPromise<ArrayBuffer>
		{
			return $.Deferred<ArrayBuffer>(function(defer)
			{
				Ajax<string>('AudioPrompts', 'Download', { name: name })
				.done
				(	function(dataURL)
					{
						let	byteString	= atob(dataURL.split(',')[1]);
						let ab			= new ArrayBuffer(byteString.length);
						let ia			= new Uint8Array(ab);
						for(let i = 0; i < byteString.length; ++i)
							ia[i] = byteString.charCodeAt(i);

						defer.resolve(ab);
					}
				)
				.fail(defer.reject)
				;
			}).promise();
		}
		//#endregion
		//#region checkDuplicates
		export function checkDuplicates(checks: AudioDuplicateCheck[]): JQueryPromise<AudioDuplicateCheckResult[]>
		{
			return Ajax<AudioDuplicateCheckResult[]>('AudioPrompts', 'CheckDuplicates', { checks: checks });
		}
		//#endregion
		//#region deprecate
		export function deprecate(name: string): JQueryPromise<AudioPrompt>
		{
			return Ajax<AudioPrompt>('AudioPrompts', 'Deprecate', { name: name });
		}
		//#endregion
	}
	//#endregion
}
