using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Newtonsoft.Json;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaDataAccess.Modules
{
    public static class ModuleDataAccess
	{
		public static Module Load(int moduleID)
		{
			Module				module	= null;
			using(NpgsqlConnection	conn	= PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT m.json FROM Modules m WHERE m.id = :id", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	moduleID			));
					using(NpgsqlDataReader r = command.ExecuteReader())
					{
						if(r.Read())
						{
							module = BasicSerializer.DeserializeFromJson<Module>((string)r["json"], new ApplicationModuleResolver());
						}
						r.Close();
					}
				}
				conn.Close();
			}

			return module;
		}

		public static bool Test(int moduleID, out Module module)
		{
			module	= null;
			using(NpgsqlConnection	conn	= PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT m.json, m.deleted FROM Modules m WHERE m.id = :id", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	moduleID			));
					using(NpgsqlDataReader r = command.ExecuteReader())
					{
						if(r.Read())
						{
							module = BasicSerializer.DeserializeFromJson<Module>((string)r["json"]);
							module.Deleted = (bool)r["deleted"];
							if (module.Deleted)
								module = null;
						}
						r.Close();
					}
				}
				conn.Close();
			}

			return module != null;
		}

		public static string LoadJSON(int moduleID)
		{
			string				result	= null;
			using(NpgsqlConnection	conn	= PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT m.json FROM Modules m WHERE m.id = :id", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	moduleID			));
					using(NpgsqlDataReader r = command.ExecuteReader())
					{
						if(r.Read())
						{
							result = (string)r["json"];
						}
						r.Close();
					}
				}
				conn.Close();
			}

			return result;
		}

		public static Dictionary<int, string> LoadJSON(int[] moduleIDs)
		{
			Dictionary<int, string>	result	= new Dictionary<int, string>();

			using(NpgsqlConnection	conn	= PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT m.id, m.json FROM Modules m WHERE m.id = ANY(:id)", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Array | NpgsqlDbType.Integer,	moduleIDs	));
					using(NpgsqlDataReader r = command.ExecuteReader())
					{
						while(r.Read())
						{
							int		id		= (int)		r["id"];
							string	json	= (string)	r["json"];
							result[id]		= json;
						}
						r.Close();
					}
				}
				conn.Close();
			}

			foreach(int id in moduleIDs)
			{
				if(!result.ContainsKey(id))
					result[id]	= null;
			}

			return result;
		}

		private static Module CreateModule(int moduleID, string moduleType)
		{
			switch(moduleType)
			{
				case "flowModule":
				{
					FlowModule	flow			= new FlowModule(moduleID);
					return flow;
				}

				case "inboundModule":
				{
					InboundModule	inbound		= new InboundModule(moduleID);
                        return inbound;
				}

				case "outboundModule":
				{
					OutboundModule	outbound	= new OutboundModule(moduleID);
                        return outbound;
				}

				case "speechModule":
				{
					SpeechModule	speech		= new SpeechModule(moduleID);

                        return speech;
				}

				case "smsModule":
				{
					SmsModule		sms			= new SmsModule(moduleID);

                    return sms;
				}

				case "emailModule":
				{
					EmailModule		email		= new EmailModule(moduleID);

					return email;
				}

				default:
					throw new Exception(string.Format("Module type '{0}' is unknown.", moduleType));
			}
		}

		public static int NextId()
		{
			int nextID;
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand c = new NpgsqlCommand("SELECT nextval('modules_id_seq')", conn))
				{
					nextID = (int)(long)c.ExecuteScalar();
				}
				conn.Close();
			}
			return nextID;
		}

		public static string Name(int id)
		{
			string	name	= null;
			using(NpgsqlConnection	conn	= PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT m.name FROM Modules m WHERE m.id = :id", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	id			));
					name	= (string)command.ExecuteScalar();
				}
				conn.Close();
			}
			return name;
		}

		public static void Save(Module module)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand c1 = new NpgsqlCommand("SELECT 0 FROM modules WHERE id = :id", conn))
				{
					c1.Parameters.Add(PostgreSQLClient.Parameter("id",				NpgsqlDbType.Integer,	module.ModuleId											));
					if(c1.ExecuteScalar() == null)
					{
						using(NpgsqlCommand c2 = new NpgsqlCommand("INSERT INTO modules(id, name, json, israndom, applicationid, deleted) VALUES(:id, :name, :json, :israndom, :applicationid, :deleted)", conn))
						{
							c2.Parameters.Add(PostgreSQLClient.Parameter("id",				NpgsqlDbType.Integer,	module.ModuleId									));
							c2.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		module.Name									));
							c2.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json,		BasicSerializer.SerializeToJson<Module>(module)	));
							c2.Parameters.Add(PostgreSQLClient.Parameter("israndom",		NpgsqlDbType.Boolean,	module.IsRandom									));
							c2.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	module.ApplicationId								));
							c2.Parameters.Add(PostgreSQLClient.Parameter("deleted",		NpgsqlDbType.Boolean,	module.Deleted									));
							c2.ExecuteNonQuery();
						}
					}
					else
					{
						UpdateCommand(module, conn);
					}
				}

				conn.Close();
			}
		}

		/// <summary>
		/// Updates the record with the supplied connection.
		/// </summary>
		/// <param name="application"></param>
		/// <param name="conn"></param>
		public static void UpdateCommand(Module module, NpgsqlConnection conn)
		{
			using(NpgsqlCommand c2 = new NpgsqlCommand("UPDATE modules SET name = :name, json = :json, israndom = :israndom, applicationid = :applicationid, deleted = :deleted WHERE id = :id", conn))
			{
				c2.Parameters.Add(PostgreSQLClient.Parameter("name",			NpgsqlDbType.Text,		module.Name									));
				c2.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json,		BasicSerializer.SerializeToJson<Module>(module)	));
				c2.Parameters.Add(PostgreSQLClient.Parameter("id",				NpgsqlDbType.Integer,	module.ModuleId									));
				c2.Parameters.Add(PostgreSQLClient.Parameter("israndom",		NpgsqlDbType.Boolean,	module.IsRandom									));
				c2.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	module.ApplicationId								));
				c2.Parameters.Add(PostgreSQLClient.Parameter("deleted",		NpgsqlDbType.Boolean,	module.Deleted									));
				c2.ExecuteNonQuery();
			}
		}
		/// <summary>
		/// Modules are not deleted. They are hidden from the user.
		/// They get deleted by deleting the containing application.
		/// Hidden modules should not appear in the Application.Modules list.
		/// This cleans up the Application.Modules list too.
		/// </summary>
		/// <param name="id"></param>
		public static void Delete(int id)
		{
				Module actual = Load(id);
				if ((actual == null) || !actual.ApplicationId.HasValue)
					return;
				Application container = ApplicationDataAccess.Load(actual.ApplicationId.Value);
				if (container == null)
					return;
				container.ModuleDeleted(id);
				actual.Deleted = true;
				Save(actual);
/*
			using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM Modules WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id",		NpgsqlDbType.Integer,	id		));
					c.ExecuteNonQuery();
				}
				conn.Close();
			}
*/
		}

		[JsonObject(MemberSerialization.OptIn)]
		public class ModuleListing
		{
			internal ModuleListing(int id, string name, bool isRandom)
			{
				this.Id			= id;
				this.Name		= name;
				this.IsRandom	= isRandom;
			}

			[JsonProperty]
			public	int									Id			{ get; set; }

			[JsonProperty]
			public	string								Name		{ get; set; }

			[JsonProperty]
			public	bool								IsRandom	{ get; set; }
		}

		public static List<ModuleListing> List()
		{
			List<ModuleListing>	list		= new List<ModuleListing>();
			using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand c = new NpgsqlCommand("SELECT id, name, israndom FROM modules WHERE Deleted = False ORDER BY name", conn))
				{
					using(NpgsqlDataReader r = c.ExecuteReader())
					{
						while(r.Read())
						{
							list.Add(new ModuleListing((int)r["id"], (string)r["name"], (bool)r["israndom"]));
						}
						r.Close();
					}
				}
				conn.Close();
			}
			return list;
		}

		public static void Visit(Action<Module> module)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT json, FROM modules WHERE deleted = False", conn))
				{
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							Module	m	= BasicSerializer.DeserializeFromJson<Module>(reader.GetString(0));

							module?.Invoke(m);
						}
						reader.Close();
					}
				}

				conn.Close();
			}
		}

		public static List<string> UniqueNames()
		{
			List<string>	names	= new List<string>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT DISTINCT LOWER(name) AS name FROM modules WHERE deleted = False ORDER BY LOWER(name)", conn))
				{
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							names.Add((string)(reader["name"]));
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return names;
		}

		public static Dictionary<string, List<string>> UniqueTags()
		{
			Dictionary<string, List<string>>	tags	= new Dictionary<string, List<string>>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT DISTINCT LOWER(json_data.key) AS key, LOWER(json_data.value) AS value FROM modules, JSON_EACH_TEXT(modules.json->'ModuleTags') AS json_data WHERE deleted = False;", conn))
				{
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							string	key		= (string)reader["key"];
							string	value	= (string)reader["value"];

							if(tags.ContainsKey(key))
							{
								if(!tags[key].Contains(value))
									tags[key].Add(value);
							}
							else
								tags.Add(key, new List<string> { value });
						}
						reader.Close();
					}
				}
			}

			return tags;
		}

		public static List<ModuleSearchResults> Search(Condition criteria)
		{
			List<ModuleSearchResults> results = new List<ModuleSearchResults>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using
				(	NpgsqlCommand command = new NpgsqlCommand
					(	"SELECT d.path AS directory,"
						+ " c.id AS customerid, c.name AS customername,"
						+ " p.id AS programid, p.name AS programname,"
						+ " a.id AS applicationid, a.name AS applicationname,"
						+ " m.id AS moduleid, m.name AS modulename,"
						+ " m.json as modulejson, a.json as applicationjson"
						+ " FROM modules m"
						+ " INNER JOIN applications a ON m.applicationid = a.id"
						+ " INNER JOIN programs p ON p.id = a.programid"
						+ " LEFT JOIN customers c ON p.customerid = c.id"
						+ " INNER JOIN directory d ON (c.directoryid = d.id OR p.directoryid = d.id)"
						+ " WHERE m.deleted = False"
						+ " ORDER BY d.path, c.name, p.name, a.name, m.name",
						conn
					)
				)
				{
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							ModuleSearchResults		sr	= new ModuleSearchResults();
							try // captures all of the ModuleSearchResults setup because if any have a conversion error
							{
								sr.Directory = (string) reader["directory"];
								sr.CustomerID = reader["customerid"] is DBNull ? null : (int?) reader["customerid"];
								sr.CustomerName = reader["customername"] is DBNull ? null : (string) reader["customername"];
								sr.ProgramID = (int) reader["programid"];
								sr.ProgramName = (string) reader["programname"];
								sr.ApplicationID = (int) reader["applicationid"];
								sr.ApplicationName = (string) reader["applicationname"];
								sr.ModuleID = (int) reader["moduleid"];
								sr.ModuleName = (string) reader["modulename"];
								sr.SetModuleJSON((string) reader["modulejson"]);
								sr.SetApplicationJSON((string) reader["applicationjson"]);

								if (sr.Test(criteria))
									results.Add(sr);
							}
							catch (JsonException )
							{
								// may want to support other exceptions
								//!! SHOULD SEND THIS ERROR + ModuleSearchResults info to a log or email
							}
							catch (ArgumentException )
							{
								//!! SHOULD SEND THIS ERROR + ModuleSearchResults info to a log or email

							}

						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return results;
		}

		/// <summary>
		/// Used by UpgradeDatabase to install Deleted column and default all to false.
		/// </summary>
		/// <param name="conn"></param>
		public static void UpgradeTableWithDeleteColumn(NpgsqlConnection conn)
		{
			using(NpgsqlCommand command = new NpgsqlCommand("ALTER TABLE modules ADD COLUMN deleted boolean NOT NULL DEFAULT false;", conn))
				command.ExecuteNonQuery();
//			using(NpgsqlCommand command = new NpgsqlCommand("UPDATE modules SET deleted = False", conn))
//				command.ExecuteNonQuery();

		}
	}
}
