using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;

using LanguageCode = System.String;
using Eliza.Nova.Common.ApplicationContent.Serialization;

namespace Eliza.Nova.Common.NovaDataAccess.Languages
{
	public static class LanguageDataAccess
	{
		#region Fields
		private		static	Dictionary<string, Language>		_cache			= new Dictionary<string, Language>();
		private		static	bool								_cacheLoaded	= false;
		#endregion

		#region Properties
		public		static IDictionary<LanguageCode, Language>	Cache			{ get { if(!_cacheLoaded) LoadCache(); return _cache;			} }
		public		static bool									CacheLoaded		{ get { return _cacheLoaded;									} }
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
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT json FROM languages", Connection=conn })
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									Language	language = BasicSerializer.DeserializeFromJson<Language>(reader.GetString(0));
									_cache.Add(language.Code, language);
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

		public static bool Contains(string name)
		{
			return Cache.ContainsKey(name);
		}

		public static Language Lookup(string name)
		{
			foreach(Language l in Cache.Values)
			{
				if(l.Name == name)
					return l;
			}
			return null;
		}

		public static Language Load(LanguageCode code)
		{
			if(Cache.ContainsKey(code))
				return Cache[code];
			return null;
		}

		public static void Save(Language language)
		{
			lock(Cache)
			{
				using(NpgsqlConnection conn = PostgreSQLClient.Connect())
				{
					if(_cache.ContainsKey(language.Name))
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="UPDATE languages SET json = :json WHERE code = :code", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("code",			NpgsqlDbType.Text, language.Code								));
							command.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json, BasicSerializer.SerializeToJson(language)	));
							command.ExecuteNonQuery();
						}

						Cache[language.Name] = language;
					}
					else
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="INSERT INTO languages(code, json) VALUES(:code, :json)", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("code",			NpgsqlDbType.Text, language.Code								));
							command.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json, BasicSerializer.SerializeToJson(language)	));
							command.ExecuteNonQuery();
						}

						Cache.Add(language.Code, language);
					}
					conn.Close();
				}
			}
		}

		public static void Delete(Language language)
		{
			lock(Cache)
			{
				if(Cache.ContainsKey(language.Code))
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="DELETE FROM languages WHERE code = :code", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("code",			NpgsqlDbType.Text, language.Code			));
							command.ExecuteNonQuery();
						}
						conn.Close();
					}

					_cache.Remove(language.Code);
				}
			}
		}
		#endregion
	}
}