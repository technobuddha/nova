using Eliza.Nova.Common.ApplicationContent.Objects.Genders;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaDataAccess.Genders
{
	public static class GenderDataAccess
	{
		#region Fields
		private		static	Dictionary<string, Gender>	_cache			= new Dictionary<string, Gender>();
		private		static	bool						_cacheLoaded	= false;
		#endregion

		#region Properties
		public		static ICollection<Gender>			Values			{ get { if(!_cacheLoaded) LoadCache(); return _cache.Values;	} }
		public		static IDictionary<string, Gender>	Cache			{ get { if(!_cacheLoaded) LoadCache(); return _cache;			} }
		public		static bool							CacheLoaded		{ get { return _cacheLoaded;									} }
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
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT name FROM genders", Connection=conn })
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									Gender	gender = new Gender(reader["name"] as string);
									_cache.Add(gender.Name, gender);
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

		public static Gender Load(string name)
		{
			if(Cache.ContainsKey(name))
				return Cache[name];
			else
				return null;
		}

		public static void Save(Gender gender)
		{
			lock(Cache)
			{
				using(NpgsqlConnection conn = PostgreSQLClient.Connect())
				{
					if(Cache.ContainsKey(gender.Name))
					{
					}
					else
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="INSERT INTO genders(name) VALUES(:name)", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text, gender.Name			));
							command.ExecuteNonQuery();
						}

						Cache.Add(gender.Name, gender);
					}
					conn.Close();
				}
			}
		}

		public static void Delete(Gender gender)
		{
			lock(Cache)
			{
				if(Cache.ContainsKey(gender.Name))
				{
					using(NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="DELETE FROM genders WHERE name = :name", Connection=conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text, gender.Name			));
							command.ExecuteNonQuery();
						}
						conn.Close();
					}

					Cache.Remove(gender.Name);
				}
			}
		}
		#endregion
	}
}