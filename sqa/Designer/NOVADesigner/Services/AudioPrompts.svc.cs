using System;
using System.Collections.Generic;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;
using System.Text.RegularExpressions;
using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Eliza.Nova.Common.ApplicationContent.Objects.Search;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaContentTransformationsLib.Prompts;
using Eliza.Nova.Common.NovaDataAccess.AudioPrompts;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	[ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class AudioPrompts
	{
		#region Get
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public Message		Get(string name)
		{
			AudioPrompt	prompt	= AudioPromptDataAccess.Load(name);

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<AudioPrompt>(prompt),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
		#endregion
		#region Set
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void			Set
		(	string	name,
			string	promptText,
			string	language,
			string	voiceTalent,
			string	gender,
			string	tags,
			string	notes,
			string	duration,
			string	dateRecorded,
			bool	deprecated
		)
		{
			DateTime	dt;
			TimeSpan	ts;

			if(!DateTime.TryParse(dateRecorded, out dt))
				dt = new DateTime(1970, 1, 1);

			if(!TimeSpan.TryParse("00:" + duration, out ts))
				ts = new TimeSpan(0, 0, 3);

			AudioPrompt	prompt	= new AudioPrompt(name, promptText, voiceTalent, language, gender, tags, notes, dt, ts, StorageDevice.S3, deprecated);
			AudioPromptS3Storage.Save(prompt);
		}
		#endregion
		#region Replace
		/// <summary>
		/// Replaces the AudioPrompt record and S3 file data if the file data has changed.
		/// The original AudioPrompt record remains as deprecated for continued use by
		/// attached consumers.
		/// </summary>
		/// <param name="name"></param>
		/// <param name="dataURI"></param>
		/// <returns>The new AudioPrompt record or null if there was no change.</returns>
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message			Replace(string name, string dataURI, bool audioUpdate)
		{
			Match	match	= Regex.Match(dataURI, @"data:(?<type>.+?);base64,(?<data>.+)");
			byte[]	wav		= Convert.FromBase64String(match.Groups["data"].Value);
			AudioPrompt newAudioPrompt = AudioPromptDataAccess.ReplaceFileContent(name, wav, audioUpdate);
			if (newAudioPrompt != null)
			{
				AudioPromptS3Storage.UploadToS3(wav, newAudioPrompt.Name + ".wav");
			}

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<AudioPrompt>(newAudioPrompt, false),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
		#endregion
		#region Upload
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public void			Upload
		(
			string	promptText,
			string	language,
			string	voiceTalent,
			string	gender,
			string	tags,
			string	notes,
			string	dateRecorded,
			string	duration,
			string	dataURI
		)
		{
			DateTime	dt;
			TimeSpan	ts;

			if(!DateTime.TryParse(dateRecorded, out dt))
				dt = new DateTime(1970, 1, 1);

			if(!TimeSpan.TryParse("00:" + duration, out ts))
				ts = new TimeSpan(0, 0, 3);

			Match		match	= Regex.Match(dataURI, @"data:(?<type>.+?);base64,(?<data>.+)");
			byte[]		wav		= Convert.FromBase64String(match.Groups["data"].Value);

			if(string.IsNullOrWhiteSpace(tags))		tags	= null;
			if(string.IsNullOrWhiteSpace(notes))	notes	= null;

			AudioPrompt audioPrompt	= new AudioPrompt(promptText, voiceTalent, language, gender, tags, notes, dt, ts, wav);
			AudioPromptS3Storage.Save(audioPrompt);
		}
		#endregion
		#region ExactMatch
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest, ResponseFormat=WebMessageFormat.Json)]
		public string	ExactMatch
		(	string			promptText		= null,
			string			language		= null,
			string			gender			= null,
			string			voiceTalent		= null,
			string			tags			= null
		)
		{
			AudioPrompt	match	= AudioPromptSearch.ExactMatch
			(	String.IsNullOrWhiteSpace(promptText)	? null : promptText,
				String.IsNullOrWhiteSpace(language)		? null : language,
				String.IsNullOrWhiteSpace(gender)		? null : gender,
				String.IsNullOrWhiteSpace(voiceTalent)	? null : voiceTalent,
				String.IsNullOrWhiteSpace(tags)			? null : tags
			);

			if(match == null) return null; else return match.Name.ToString();
		}
		#endregion
		#region Match
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message Match
		(
			SearchType	searchType				= SearchType.FullText,
			string		promptText				= null,
			string		voiceTalent				= null,
			string		language				= null,
			string		gender					= null,
			string		tags					= null,
			string		notes					= null,
			string		fromDate				= null,
			string		toDate					= null,
			string		fromDuration			= null,
			string		toDuration				= null,
			string		deprecated				= null,
			int			limit					= 10,
			int			skip					= 0
		)
		{
			DateRange	searchDateRecorded	= new DateRange();
			if(!string.IsNullOrWhiteSpace(fromDate))
			{
				DateTime	startDate;
				if(DateTime.TryParse(fromDate, out startDate))					searchDateRecorded.Start	= startDate;
			}

			if(!string.IsNullOrWhiteSpace(toDate))
			{
				DateTime	endDate;
				if(DateTime.TryParse(toDate, out endDate))						searchDateRecorded.End		= endDate.AddMilliseconds(86399999);
			}

			TimeRange	searchDuration	= new TimeRange();
			if(!string.IsNullOrWhiteSpace(fromDuration))
			{
				TimeSpan	startDuration;
				if(TimeSpan.TryParse("00:" + fromDuration, out startDuration))	searchDuration.Start	= startDuration;
			}

			if(!string.IsNullOrWhiteSpace(toDuration))
			{
				TimeSpan	endDuration;
				if(TimeSpan.TryParse("00:" + toDuration, out endDuration))		searchDuration.End	= endDuration;
			}

			bool?	searchDeprecated		= null;
			if(!string.IsNullOrWhiteSpace(deprecated))
			{
				bool		tryDeprecated;
				if(bool.TryParse(deprecated, out tryDeprecated))	searchDeprecated			= tryDeprecated;
			}

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<AudioSearchResult>
				(
					AudioPromptSearch.Match
					(
						null, //TODO string.IsNullOrWhiteSpace(bound)		? null : (Guid?)Guid.Parse(bound),
						string.IsNullOrWhiteSpace(promptText)	? null : promptText,
						searchType,
						string.IsNullOrWhiteSpace(language)		? null : language,
						string.IsNullOrWhiteSpace(gender)		? null : gender,
						string.IsNullOrWhiteSpace(voiceTalent)	? null : voiceTalent,
						string.IsNullOrWhiteSpace(tags)			? null : tags,
						string.IsNullOrWhiteSpace(notes)		? null : notes,
						searchDateRecorded,
						searchDuration,
						searchDeprecated,
						limit,
						skip
					)
				),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
		#endregion
		#region Search
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message Search
		(
			string		bound					= null,
			string		promptText				= null,
			string		voiceTalent				= null,
			string		language				= null,
			string		gender					= null,
			string		tags					= null
		)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<AudioSearchResult>
				(
					AudioPromptSearch.Search
					(
						string.IsNullOrWhiteSpace(bound)		? null					: bound,
						string.IsNullOrWhiteSpace(promptText)	? null					: promptText,
						string.IsNullOrWhiteSpace(voiceTalent)	? null					: voiceTalent,
						string.IsNullOrWhiteSpace(language)		? null					: language,
						string.IsNullOrWhiteSpace(gender)		? null					: gender,
						string.IsNullOrWhiteSpace(tags)			? new List<string>()	: new List<string>(tags.Split(' ')),
						10,
						0
					)
				),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
		#endregion
		#region Download
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message Download(string name)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<string>
				(	string.Format
					(	"data:audio/wav;base64,{0}",
						Convert.ToBase64String(AudioPromptS3Storage.DownloadFromS3(name + ".wav"))
					)
				),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
		#endregion
		#region CheckDuplicated
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message CheckDuplicates(List<AudioDuplicateCheck> checks)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Dictionary<string, AudioDuplicateCheckResult>>(AudioPromptSearch.DuplicateCheck(checks), false),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
		#endregion
		#region Deprecate
		/// <summary>
		/// Marks the name as deprecated if not already there.
		/// </summary>
		/// <param name="name"></param>
		/// <returns>When not null, the AudioPrompt has been changed.</returns>
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public Message		Deprecate(string name)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<AudioPrompt>(AudioPromptDataAccess.Deprecate(name), false),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
		#endregion
	}
}
