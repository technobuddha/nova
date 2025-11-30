using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;
using VoiceTalentName = System.String;

namespace Eliza.Nova.Common.NovaDataAccess.VoiceTalents
{
	public static class VoiceTalentDataAccess
	{
		#region Fields
		private		static	Dictionary<VoiceTalentName, VoiceTalent>	_cache			= new Dictionary<VoiceTalentName, VoiceTalent>();
		private		static	bool										_cacheLoaded	= false;
		#endregion

		#region Properties
		public		static IDictionary<VoiceTalentName, VoiceTalent>	Cache			{ get { if(!_cacheLoaded) LoadCache(); return _cache;			} }
		public		static bool											CacheLoaded		{ get { return _cacheLoaded;									} }
		#endregion

		#region Methods
		public static	void	LoadCache(Action callback = null)
		{
			if(!_cacheLoaded)
			{
				lock(_cache)
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT name, gender, language FROM voicetalents", Connection=conn })
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									VoiceTalent	voiceTalent = new VoiceTalent(reader.GetString(0) as string, reader.GetString(1) as string, reader.GetString(2) as string);
									_cache.Add(voiceTalent.Name, voiceTalent);
								}
							}
						}
						conn.Close();
					}

					_cacheLoaded	= true;
				}
			}

			if(callback != null)	callback();
		}

		public static bool Contains(VoiceTalentName name)
		{
			return Cache.ContainsKey(name);
		}

		public static VoiceTalent Load(VoiceTalentName name)
		{
			if(Cache.ContainsKey(name))
				return Cache[name];
			else
				return null;
		}

		public static void Save(VoiceTalent voiceTalent)
		{
			lock(Cache)
			{
				using(NpgsqlConnection conn = PostgreSQLClient.Connect())
				{
					if(Cache.ContainsKey(voiceTalent.Name))
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="UPDATE voiceTalents SET gender = :gender, language = :language WHERE name = :name", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text, voiceTalent.Name			));
							command.Parameters.Add(PostgreSQLClient.Parameter("gender",		NpgsqlDbType.Text, voiceTalent.Gender		));
							command.Parameters.Add(PostgreSQLClient.Parameter("language",		NpgsqlDbType.Text, voiceTalent.Language		));
							command.ExecuteNonQuery();
						}

						Cache[voiceTalent.Name] = voiceTalent;
					}
					else
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="INSERT INTO voiceTalents(name, gender, language) VALUES(:name, :gender, :language)", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text, voiceTalent.Name			));
							command.Parameters.Add(PostgreSQLClient.Parameter("gender",		NpgsqlDbType.Text, voiceTalent.Gender		));
							command.Parameters.Add(PostgreSQLClient.Parameter("language",		NpgsqlDbType.Text, voiceTalent.Language		));
							command.ExecuteNonQuery();
						}

						Cache.Add(voiceTalent.Name, voiceTalent);
					}
					conn.Close();
				}
			}
		}

		public static void Delete(VoiceTalent voiceTalent)
		{
			lock(Cache)
			{
				if(Cache.ContainsKey(voiceTalent.Name))
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="DELETE FROM voiceTalents WHERE name = :name", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text, voiceTalent.Name			));
							command.ExecuteNonQuery();
						}
						conn.Close();
					}

					Cache.Remove(voiceTalent.Name);
				}
			}
		}
		#endregion
	}
}