using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;
using Npgsql;
using NpgsqlTypes;

namespace Eliza.Nova.Common.NovaDataAccess.TestSessions
{
	public static class TestSessionDataAccess
	{
		[JsonObject(MemberSerialization=MemberSerialization.OptIn)]
		public class TestSessionInfo
		{
			public TestSessionInfo(string name, List<int> versions, string created, string updated, string creator)
			{
				this.Name		= name;
				this.Versions	= versions;
				this.Created	= created;
				this.Updated	= updated;
				this.Creator	= creator;
			}

			[JsonProperty]
			public		string		Name				{ get; set; }
			[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
			public		List<int>	Versions			{ get; set; }
			[JsonProperty]
			public		string		Created				{ get; set; }
			[JsonProperty]
			public		string		Updated				{ get; set; }
			[JsonProperty]
			public		string		Creator				{ get; set; }
		}

		public static List<TestSessionInfo> List(int applicationID)
		{
			var result	= new List<TestSessionInfo>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand { CommandText = "SELECT name, json -> 'versions' AS versions, created, updated, creator FROM testsessions WHERE applicationid = :applicationid ORDER BY LOWER(name)", Connection = conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID ));

					using (NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							var name		= reader.Get<string>("name");
							var json		= reader.Get<string>("versions");
							var versions	= json == null ? null : BasicSerializer.DeserializeFromJson<List<int>>(json);
							var created		= reader.Get<DateTime>("created").ToString("MMM dd yyyy hh:mm tt");
							var updated		= reader.Get<DateTime>("updated").ToString("MMM dd yyyy hh:mm tt");
							var creator		= reader.Get<string>("creator");

							result.Add(new TestSessionInfo(name, versions, created, updated, creator));
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return result;
		}

		public static void		Create(int applicationID, string name, string creator)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand { CommandText = "INSERT INTO testsessions(applicationid, name, json, creator) VALUES(:applicationid, :name, '{}', :creator)", Connection = conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID));
					command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		name));
					command.Parameters.Add(PostgreSQLClient.Parameter("creator",		NpgsqlDbType.Text,		creator));

					command.ExecuteNonQuery();
				}

				conn.Close();
			}
		}

		public static string		Get(int applicationID, string name)
		{
			string	result	= null;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand { CommandText = "SELECT json FROM testsessions WHERE applicationid = :applicationid AND LOWER(name) = LOWER(:name)", Connection = conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID));
					command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		name));

					using (NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							result	= reader.Get<string>("json");
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return result;
		}

		public static void		Set(int applicationID, string name, string json)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand { CommandText = "UPDATE testsessions SET json = :json, updated = NOW() WHERE applicationid = :applicationid AND LOWER(name) = LOWER(:name)", Connection = conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID));
					command.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		name));
					command.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json,		json));

					command.ExecuteNonQuery();
				}

				conn.Close();
			}
		}

	}
}
