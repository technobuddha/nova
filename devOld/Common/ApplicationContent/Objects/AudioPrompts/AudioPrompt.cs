using System;
using System.Linq;
using System.Security.Cryptography;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class AudioPrompt: IEquatable<AudioPrompt>
	{
		#region Constructor
		public AudioPrompt()
		{
			this.Selected	= false;
		}

		public AudioPrompt(string promptText, string voiceTalent, string language, string gender, string tags, string notes, DateTime dateRecorded, TimeSpan duration, byte[] wavFile)
			:this(null, promptText, voiceTalent, language, gender, tags, notes, dateRecorded, duration, StorageDevice.Memory, false)
		{
			this.Selected		= false;
			this.WavFile		= wavFile;
			this.Name = this.GenerateName(wavFile);
		}

		/// <summary>
		/// Make a new entry with the original details, but different file.
		/// </summary>
		/// <param name="original"></param>
		/// <param name="wavFile"></param>
		public AudioPrompt(AudioPrompt original, byte[] wavFile)
			:this(original.PromptText, original.VoiceTalent, original.Language, original.Gender, original.Tags, original.Notes, original.DateRecorded, original.Duration, wavFile)
		{
		}

		public AudioPrompt(string name, string promptText, string voiceTalent, string language, string gender, string tags, string notes, DateTime dateRecorded, TimeSpan duration, StorageDevice storageDevice, bool deprecated)
		{
			this.Name			= name;
			this.PromptText		= promptText;
			this.VoiceTalent	= voiceTalent;
			this.Language		= language;
			this.Gender			= gender;
			this.DateRecorded	= dateRecorded;
			this.Duration		= duration;
			this.Tags			= tags;
			this.Notes			= notes;
			this.StorageDevice	= storageDevice;
			this.Deprecated		= deprecated;
		}
#endregion

#region Fields
		private	DateTime	_DateRecorded;
		private TimeSpan	_Duration;
#endregion

#region Properties
		[JsonProperty]
		public	string			Name			{ get; set; }

		[JsonProperty]
		public	string			PromptText		{ get; set; }

		[JsonProperty]
		public	string			VoiceTalent		{ get; set; }

		[JsonProperty]
		public	string			Language		{ get; set; }

		[JsonProperty]
		public	string			Gender			{ get; set; }

		[JsonProperty(PropertyName="DateRecorded")]
		private	string			DateRecorded_String
		{
			get { return _DateRecorded.ToString("MMM, dd yyyy"); }
			set { this.DateRecorded = DateTime.Parse(value); }
		}

		[JsonIgnore]
		public	DateTime		DateRecorded
		{
			get { return _DateRecorded; }
			set { _DateRecorded = new DateTime(value.Year, value.Month, value.Day); }
		}

		[JsonProperty(PropertyName="Duration")]
		private	string			Duration_String
		{
			get { return _Duration.ToString(@"mm\:ss\.f"); }
			set { _Duration = TimeSpan.Parse("00:" + value); }
		}

		[JsonIgnore]
		public	TimeSpan		Duration
		{
			get { return _Duration; }
			set { _Duration = new TimeSpan(0, value.Hours, value.Minutes, value.Seconds, (value.Milliseconds / 100) * 100); }
		}

		[JsonProperty]
		public	string			Tags			{ get; set; }

		[JsonProperty]
		public	string			Notes			{ get; set; }

		[JsonProperty]
		public	StorageDevice	StorageDevice	{ get; set; }

		[JsonProperty]
		public	bool			Deprecated		{ get; set; }

		[JsonProperty]
		public	double			Ranking			{ get; set; }

		[JsonIgnore]
		public	bool			Selected		{ get; set; }

		[JsonIgnore]
		public	byte[]			WavFile			{ get; set; }
		#endregion

#region GenerateName

		/// <summary>
		/// The Name is an actual path and file name on S3, excluding the '.wav' extension.
		/// We are hashing files by creating two levels of folders from the first 3 characters,
		/// and the 2nd 3 characters:  abcdefghijkl ->  abc/def/ghijkl
		/// </summary>
		/// <param name="wavFile"></param>
		/// <returns></returns>
		public string GenerateName(byte[] wavFile)
		{
			MD5		md5			= MD5.Create();
			string fullName = string.Join("", (md5.ComputeHash(wavFile)).Select(x => x.ToString("x2")).ToArray());
			string nameWithPath = fullName.Substring(0, 3) + "/" + fullName.Substring(3, 3) + "/" + fullName.Substring(6);
			return nameWithPath;
		}

#endregion

#region IEquatable
		public virtual bool Equals(AudioPrompt other)
		{
			return	(other != null && this.GetType() == other.GetType()																) &&
					(this.Name.Equals(other.Name)																					) &&
					(this.PromptText	== null ? other.PromptText		== null :this.PromptText.Equals(other.PromptText)			) &&
					(this.VoiceTalent	== null ? other.VoiceTalent		== null :this.VoiceTalent.Equals(other.VoiceTalent)			) &&
					(this.Language		== null ? other.Language		== null :this.Language.Equals(other.Language)				) &&
					(this.Gender		== null ? other.Gender			== null :this.Gender.Equals(other.Gender)					) &&
					(this._DateRecorded.Equals(other._DateRecorded)																	) &&
					(this._Duration.Equals(other._Duration)																			) &&
					(this.Tags			== null ? other.Tags			== null :this.Tags.Equals(other.Tags)						) &&
					(this.Notes			== null ? other.Notes			== null :this.Notes.Equals(other.Notes)						) &&
					(this.StorageDevice.Equals(other.StorageDevice)																	) &&
					(this.Deprecated.Equals(other.Deprecated)																		) &&
					(this.Ranking.Equals(other.Ranking)																				);
		}
#endregion
	}
}
