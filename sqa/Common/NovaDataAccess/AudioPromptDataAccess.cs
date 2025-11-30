using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaDataAccess.AudioPrompts
{
	/// <summary>
	/// Class AudioPromptFactory.
	/// </summary>
	public static class AudioPromptDataAccess
	{
		#region Constructor
		static AudioPromptDataAccess()
		{
			Cache		= new Dictionary<string, AudioPrompt>();
			CacheLoaded	= false;
		}
		#endregion

		#region Properties
		internal	static IDictionary<string, AudioPrompt>	Cache		{ get; set; }
		public	static ICollection<AudioPrompt>				Values		{ get { if (!CacheLoaded) LoadCache(); return Cache.Values; } }
		public	static bool									CacheLoaded { get; private set; }
		#endregion

		#region Methods
		public static	void	LoadCache(Action callback = null)
		{
			if(!CacheLoaded)
			{
				using(NpgsqlConnection conn = PostgreSQLClient.Connect())
				{
					LoadCache(conn, callback);
					conn.Close();
				}
			}
		}

		public static	void	LoadCache(NpgsqlConnection conn, Action callback = null)
		{
			lock(Cache)
			{
				if(!CacheLoaded)
				{
					using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT name, prompttext, voicetalent, language, gender, daterecorded, duration, tags, notes, deprecated FROM audioprompts", Connection=conn })
					{
						using(NpgsqlDataReader reader = command.ExecuteReader())
						{
							while(reader.Read())
							{
								AudioPrompt audioPrompt	= new AudioPrompt
								(												(string)		reader["name"],
																				(string)		reader["prompttext"],
																				(string)		reader["voicetalent"],
																				(string)		reader["language"],
																				(string)		reader["gender"],
									reader["tags"]			is DBNull ? null :	(string)		reader["tags"],
									reader["notes"]			is DBNull ? null :	(string)		reader["notes"],
																				(DateTime)		reader["daterecorded"],
																				(TimeSpan)		reader["duration"],
																				StorageDevice.S3,
																				(bool)			reader["deprecated"]
								);

								Cache.Add(audioPrompt.Name, audioPrompt);
							}
						}
					}

					CacheLoaded	= true;
				}
			}

			callback?.Invoke();
		}

		public static bool Contains(string name)
		{
			if(!CacheLoaded) LoadCache();

			return Cache.ContainsKey(name);
		}

		public static AudioPrompt Load(string name)
		{
			if(!CacheLoaded) LoadCache();

			if (Cache.ContainsKey(name))
				return Cache[name];
			else
				return null;
		}

		public static void Save(AudioPrompt audioPrompt)
		{
			if(!CacheLoaded)	LoadCache();

			lock(Cache)
			{
				using(NpgsqlConnection conn = PostgreSQLClient.Connect())
				{
					if(Cache.ContainsKey(audioPrompt.Name))
					{
						Update(audioPrompt, conn);
						Cache[audioPrompt.Name] = audioPrompt;
					}
					else
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="INSERT INTO audioPrompts(name, prompttext, voicetalent, language, gender, daterecorded, duration, tags, notes, deprecated) VALUES(:name, :prompttext, :voicetalent, :language, :gender, :daterecorded, :duration, :tags, :notes, :deprecated)", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,			audioPrompt.Name				));
							command.Parameters.Add(PostgreSQLClient.Parameter("prompttext",		NpgsqlDbType.Text,			audioPrompt.PromptText			));
							command.Parameters.Add(PostgreSQLClient.Parameter("voicetalent",	NpgsqlDbType.Text,			audioPrompt.VoiceTalent			));
							command.Parameters.Add(PostgreSQLClient.Parameter("language",		NpgsqlDbType.Text,			audioPrompt.Language			));
							command.Parameters.Add(PostgreSQLClient.Parameter("gender",			NpgsqlDbType.Text,			audioPrompt.Gender				));
							command.Parameters.Add(PostgreSQLClient.Parameter("daterecorded",	NpgsqlDbType.Timestamp,		audioPrompt.DateRecorded		));
							command.Parameters.Add(PostgreSQLClient.Parameter("duration",		NpgsqlDbType.Interval,		audioPrompt.Duration			));
							command.Parameters.Add(PostgreSQLClient.Parameter("tags",			NpgsqlDbType.Text,			audioPrompt.Tags				));
							command.Parameters.Add(PostgreSQLClient.Parameter("notes",			NpgsqlDbType.Text,			audioPrompt.Notes				));
							command.Parameters.Add(PostgreSQLClient.Parameter("deprecated",		NpgsqlDbType.Boolean,		audioPrompt.Deprecated			));

							command.ExecuteNonQuery();
						}

						Cache.Add(audioPrompt.Name, audioPrompt);
					}
					conn.Close();
				}
			}
		}

		/// <summary>
		/// Core Update operation on all fields in AudioPrompt.
		/// </summary>
		/// <param name="audioPrompt"></param>
		/// <param name="conn"></param>
		private static void Update(AudioPrompt audioPrompt, NpgsqlConnection conn)
		{
			using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="UPDATE audioPrompts SET prompttext = :prompttext, voicetalent = :voicetalent, language = :language, gender = :gender, daterecorded = :daterecorded, duration = :duration, tags = :tags, notes = :notes, deprecated = :deprecated WHERE name = :name", Connection=conn })
			{
				command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,			audioPrompt.Name				));
				command.Parameters.Add(PostgreSQLClient.Parameter("prompttext",		NpgsqlDbType.Text,			audioPrompt.PromptText				));
				command.Parameters.Add(PostgreSQLClient.Parameter("voicetalent",	NpgsqlDbType.Text,			audioPrompt.VoiceTalent			));
				command.Parameters.Add(PostgreSQLClient.Parameter("language",		NpgsqlDbType.Text,			audioPrompt.Language			));
				command.Parameters.Add(PostgreSQLClient.Parameter("gender",			NpgsqlDbType.Text,			audioPrompt.Gender					));
				command.Parameters.Add(PostgreSQLClient.Parameter("daterecorded",	NpgsqlDbType.Timestamp,	audioPrompt.DateRecorded			));
				command.Parameters.Add(PostgreSQLClient.Parameter("duration",		NpgsqlDbType.Interval,		audioPrompt.Duration			));
				command.Parameters.Add(PostgreSQLClient.Parameter("tags",			NpgsqlDbType.Text,			audioPrompt.Tags				));
				command.Parameters.Add(PostgreSQLClient.Parameter("notes",			NpgsqlDbType.Text,			audioPrompt.Notes				));
				command.Parameters.Add(PostgreSQLClient.Parameter("deprecated",		NpgsqlDbType.Boolean,		audioPrompt.Deprecated				));

				command.ExecuteNonQuery();
			}
		}

		public static void Delete(AudioPrompt audioPrompt)
		{
			if(!CacheLoaded) LoadCache();

			lock(Cache)
			{
				if(Cache.ContainsKey(audioPrompt.Name))
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="DELETE FROM audioPrompts WHERE name = :name)", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,	audioPrompt.Name			));
							command.ExecuteNonQuery();
						}
						conn.Close();
					}

					Cache.Remove(audioPrompt.Name);
				}
			}
		}

		/// <summary>
		/// Changes the Deprecated flag to true for the given AudioPrompt.
		/// </summary>
		/// <param name="name"></param>
		/// <returns>When not null, the AudioPrompt has been changed.</returns>
		public static AudioPrompt Deprecate(string name)
		{
			AudioPrompt audioPrompt = Load(name);
			if ((audioPrompt != null) && !audioPrompt.Deprecated)
			{
				audioPrompt.Deprecated = true;
				Save(audioPrompt);
			}
			return audioPrompt;
		}

		/// <summary>
		/// If the wav file is edited, its replacement should be assigned to a new
		/// AudioPrompt record that is used instead of the current one.
		/// The current one gets deprecated.
		/// </summary>
		/// <param name="name">Matches the Name field. Should match the computed hash
		/// of the old file content.</param>
		/// <param name="newFileContent"></param>
		/// <param name="audioUpdate">Indicates if the audio contant has changed.</param>
		/// <returns>Representation of the new AudioPrompt record or null if there was no change.</returns>
		public static AudioPrompt ReplaceFileContent(string name, byte[] newFileContent, bool audioUpdate)
		{
			AudioPrompt existingAudioPrompt = Load(name);
			if (existingAudioPrompt == null)
				throw new ArgumentException($"Audio Prompt name {name} not found.");

			if(audioUpdate)
			{
				if (existingAudioPrompt.Deprecated)	// already deprecated
					return null;
				AudioPrompt newAudioPrompt = new AudioPrompt(existingAudioPrompt, newFileContent);
				if (newAudioPrompt.Name.Equals(name))
					return null;   // same file no update needed
				existingAudioPrompt.Deprecated = true;
				Save(existingAudioPrompt);

				Save(newAudioPrompt);
				return newAudioPrompt;
			}
			else
			{
				existingAudioPrompt.WavFile = newFileContent;
				Save(existingAudioPrompt);
				return null;
			}
		}

		public static void Visit(Action<AudioPrompt> audioPrompt)
		{
			if(!CacheLoaded) LoadCache();

			foreach(AudioPrompt ap in new List<AudioPrompt>(Cache.Values))
				audioPrompt?.Invoke(ap);
		}
		#endregion

		/// <summary>
		/// Prior to this fix, Durations where incorrectly assigned as
		/// Hours = Minutes
		/// Minutes = Seconds
		/// Seconds = (Milliseconds / 100) * 100
		/// This shifts everything down. Hours->Minutes, Minutes->Seconds, Seconds->Milliseconds
		/// </summary>
		/// <param name="conn"></param>
		public static void CorrectDuration(NpgsqlConnection conn)
		{
			LoadCache(conn);
			foreach (var item in Cache)
			{
				TimeSpan oldValue = item.Value.Duration;
				TimeSpan newValue = new TimeSpan(days: 0, hours: 0,
					minutes: oldValue.Hours, seconds: oldValue.Minutes, milliseconds: oldValue.Seconds);
				item.Value.Duration = newValue;
				Update(item.Value, conn);
			}
			CacheLoaded = false;
			Cache.Clear();
		}

		public static IDictionary<string, AudioPrompt> GetAll()
		{
			return Cache;
		}
	}
}