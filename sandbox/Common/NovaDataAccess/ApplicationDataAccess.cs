using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Modules;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Common.NovaDataAccess.Applications
{
    public static class ApplicationDataAccess
	{
		public static Application Load(int id, bool resolveModules = false)
		{
			Application application = null;
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand command = new NpgsqlCommand("SELECT a.json, a.programid FROM applications a WHERE a.id = :id", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, id));

					using (NpgsqlDataReader r = command.ExecuteReader())
					{
						if (r.Read())
						{
							string json = (string)r["json"];
							json = PrepareDefinitionsIDProperty(id, json);
                            if (resolveModules)
							    application = BasicSerializer.DeserializeFromJson<Application>(json, new ApplicationModuleResolver());
                            else
                                application = BasicSerializer.DeserializeFromJson<Application>(json);

                            application.ApplicationId = id;
							application.ProgramId = (int)r["programid"];                           
                        }
						r.Close();
					}
				}
				conn.Close();
			}
			return application;
		}

		public static string LoadJSON(int id)
		{
			string result = null;
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand command = new NpgsqlCommand("SELECT json FROM applications WHERE id = :id", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, id));

					using (NpgsqlDataReader r = command.ExecuteReader())
					{
						if (r.Read())
						{
							result = (string)r["json"];
							result = PrepareDefinitionsIDProperty(id, result);
						}
						r.Close();
					}
				}
				conn.Close();
			}
			return result;
		}

		public static int NextId()
		{
			int nextID;
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand c = new NpgsqlCommand("SELECT nextval('applications_id_seq')", conn))
				{
					nextID = (int)(long)c.ExecuteScalar();
				}
				conn.Close();
			}
			return nextID;
		}

		public static void Save(Application application, bool saveModules = false)
		{
			if (!application.ApplicationId.HasValue)
				application.ApplicationId = NextId();

			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				if (application.ApplicationId == 0)
				{
					using (NpgsqlCommand c = new NpgsqlCommand("SELECT nextval('applications_id_seq')", conn))
					{
						application.ApplicationId = (int)c.ExecuteScalar();
					}
				}

				using (NpgsqlCommand c1 = new NpgsqlCommand("SELECT 0 FROM applications WHERE id = :id", conn))
				{
					c1.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, application.ApplicationId));
					if (c1.ExecuteScalar() == null)
					{
						using (NpgsqlCommand c2 = new NpgsqlCommand("INSERT INTO applications(id, name, programid, json, israndom) VALUES(:id, :name, :programID, :json, :israndom)", conn))
						{
							c2.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Integer,	application.ApplicationId));
							c2.Parameters.Add(PostgreSQLClient.Parameter("name",		NpgsqlDbType.Text,		application.Name));
							c2.Parameters.Add(PostgreSQLClient.Parameter("programID",	NpgsqlDbType.Integer,	application.ProgramId.Value));
							c2.Parameters.Add(PostgreSQLClient.Parameter("json",		NpgsqlDbType.Json,		BasicSerializer.SerializeToJson<Application>(application)));
							c2.Parameters.Add(PostgreSQLClient.Parameter("israndom",	NpgsqlDbType.Boolean,	application.IsRandom));
							c2.ExecuteNonQuery();
						}
					}
					else
					{
						UpdateCommand(application, conn);
					}
				}
				conn.Close();
			}
            if ( saveModules )
            {
                foreach (IModuleReference moduleReference in application.AllModules)
                {
                    Module module = moduleReference.Module;
                    if (module != null)
                    {
#if JC
                        // NOT SURE WHY THE NEXT LINE IS HERE
#endif
                        module.ApplicationId = application.ApplicationId;   // I guess... ensure that the app id matches app we're saving
                        ModuleDataAccess.Save(module);
                    }
                }
            }
		}

		/// <summary>
		/// Updates the record with the supplied connection.
		/// </summary>
		/// <param name="application"></param>
		/// <param name="conn"></param>
		public static void UpdateCommand(Application application, NpgsqlConnection conn)
		{
			using (NpgsqlCommand c2 = new NpgsqlCommand("UPDATE applications SET name = :name, json = :json, israndom = :israndom, programid = :programid WHERE id = :id", conn))
			{
				c2.Parameters.Add(PostgreSQLClient.Parameter("name", NpgsqlDbType.Text, application.Name));
				c2.Parameters.Add(PostgreSQLClient.Parameter("json", NpgsqlDbType.Json, BasicSerializer.SerializeToJson<Application>(application)));
				c2.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, application.ApplicationId));
				c2.Parameters.Add(PostgreSQLClient.Parameter("israndom", NpgsqlDbType.Boolean, application.IsRandom));
				c2.Parameters.Add(PostgreSQLClient.Parameter("programid", NpgsqlDbType.Integer, application.ProgramId));
				c2.ExecuteNonQuery();
			}
		}

		public static void Delete(Application application)
		{
			if (application.ApplicationId != 0)
			{
				using (NpgsqlConnection conn = PostgreSQLClient.Connect())
				{
					using (NpgsqlCommand c = new NpgsqlCommand("DELETE FROM applications WHERE id = :id", conn))
					{
						c.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, application.ApplicationId));
						c.ExecuteNonQuery();
					}
					conn.Close();
				}
			}
			application.ApplicationId = 0;
		}

		public static void Delete(int applicationID)
		{
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand c = new NpgsqlCommand("DELETE FROM applications WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, applicationID));
					c.ExecuteNonQuery();
				}
				conn.Close();
			}
		}

		public static string Name(int id)
		{
			string result = string.Empty;

			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand c = new NpgsqlCommand("SELECT name FROM applications WHERE id = :id", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, id));
					result = c.ExecuteScalar().ToString();
				}
				conn.Close();
			}
			return result;
		}

		public static bool CheckName(int programID, string applicationName)
		{
			bool result = false;

			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand c = new NpgsqlCommand("SELECT 0 FROM applications WHERE programid = :programID AND name = :applicationName", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("programID", NpgsqlDbType.Integer, programID));
					c.Parameters.Add(PostgreSQLClient.Parameter("applicationName", NpgsqlDbType.Text, applicationName));
					result = (c.ExecuteScalar() == null);
				}
				conn.Close();
			}
			return result;
		}

		public static bool CheckName(int programID, string applicationName, int applicationID)
		{
			bool result = false;

			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand c = new NpgsqlCommand("SELECT 0 FROM applications WHERE programid = :programID AND name = :applicationName AND id != :applicationID", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("programID", NpgsqlDbType.Integer, programID));
					c.Parameters.Add(PostgreSQLClient.Parameter("applicationName", NpgsqlDbType.Text, applicationName));
					c.Parameters.Add(PostgreSQLClient.Parameter("applicationID", NpgsqlDbType.Integer, applicationID));
					result = (c.ExecuteScalar() == null);
				}
				conn.Close();
			}
			return result;
		}

		public static string UniqueName(string baseName, int programID)
		{
			string name = baseName;
			int count = 1;

			while (!CheckName(programID, name))
				name = string.Format("{0} ({1})", baseName, ++count);
			return name;
		}

		public static void Visit(Action<int, Application> application)
		{
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand command = new NpgsqlCommand("SELECT json, id, programid FROM applications", conn))
				{
					using (NpgsqlDataReader reader = command.ExecuteReader())
					{
						while (reader.Read())
						{
							Application app		= BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0));
							int id				= reader.GetInt32(1);
							int programID		= reader.GetInt32(2);

							application?.Invoke(programID, app);
						}
						reader.Close();
					}
				}

				conn.Close();
			}
		}

		public static void VisitVersions(Action<int, int, CompleteApplication> application)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT id, releasestateid, applicationjson FROM appversions", conn))
				{
					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							int	id									= reader.GetInt32(0);
							int releaseStateID						= reader.GetInt32(1);
							CompleteApplication	completeApplication	= BasicSerializer.DeserializeFromJson<CompleteApplication>(reader.GetString(2));

							application?.Invoke(id, releaseStateID, completeApplication);
						}

						reader.Close();
					}
				}

				conn.Close();
			}
		}

		public static void UpdateVersion(int versionID, CompleteApplication application)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand("UPDATE appversions set applicationjson = :json WHERE id = :id", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",   NpgsqlDbType.Integer, versionID));
					command.Parameters.Add(PostgreSQLClient.Parameter("json", NpgsqlDbType.Json,	BasicSerializer.SerializeToJson(application)));
					command.ExecuteNonQuery();
				}

				conn.Close();
			}
		}


		public static List<string> UniqueNames()
		{
			List<string> names = new List<string>();

			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand command = new NpgsqlCommand("SELECT DISTINCT LOWER(name) AS name FROM applications ORDER BY LOWER(name)", conn))
				{
					using (NpgsqlDataReader reader = command.ExecuteReader())
					{
						while (reader.Read())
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

		/// <summary>
		/// Overwrites the existing "current version" data records for the Application and Modules
		/// associated with this CompleteApplication.
		/// </summary>
		/// <remarks>
		/// <para>Assumes that the data in the CompleteApplication can fully replace
		/// the current, including primary key IDs.</para>
		/// <para>It validates before updating, by checking for the presence of
		/// the Application and Module records. If any are missing, an exception is thrown.</para>
		/// </remarks>
		/// <exception cref="InvalidOperationException">ApplicationID is not set.</exception>
		/// <exception cref="ArgumentException">Could not find a record to overwrite.</exception>
		public static void ReplaceCurrentVersion(CompleteApplication completeApplication)
		{
			// Verify that all needed records exist
			if (!completeApplication.Application.ApplicationId.HasValue)
				throw new InvalidOperationException("Unknown ApplicationId");
			int applicationId = completeApplication.Application.ApplicationId.Value;
			if (!completeApplication.Application.ApplicationId.HasValue || ApplicationDataAccess.Load(completeApplication.Application.ApplicationId.Value) == null)
				throw new ArgumentException($"The Application record with id [{applicationId}] is not found.");
			foreach (var item in completeApplication.Modules)
			{
				if (item.Value == null)
					throw new InvalidOperationException("Unknown ModuleId");
				Module module = ModuleDataAccess.Load(item.Value.ModuleId);
				if (module == null)
					throw new ArgumentException($"The Module record with id [{item.Value.ModuleId}] is not found.");
			}

			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{

				using (NpgsqlTransaction transaction =
					conn.BeginTransaction(System.Data.IsolationLevel.Serializable))
				{
					ApplicationDataAccess.UpdateCommand(completeApplication.Application, conn);
					foreach (var item in completeApplication.Modules)
					{
						ModuleDataAccess.UpdateCommand(item.Value, conn);
					}
					transaction.Commit();
				}
			}
		}

		/// <summary>
		/// Converts Definitions that lack the ID property to have that property.
		/// When conversion occurs:
		/// 1) All AppVersions are updated, using the same IDs assigned to later versions, so long
		/// as the Definition.Name matches.
		/// 2) The json is returned with the addition of IDs.
		/// </summary>
		/// <param name="applicationID"></param>
		/// <param name="json"></param>
		/// <returns></returns>
		public static string PrepareDefinitionsIDProperty(int applicationID, string json, bool force = false)
		{
			bool allowSave = true;	// for debugging
			// look for the presence of an ID property in any one definition.
			// When not found, conversion is needed.
			// The search is performed on the json string, not on a deserialized Definition,
			// because that creates an instance of Definition that already has the ID assigned.
			// A regex looks for this pattern:
			// "$type":"Parameter",[any text except }] "ID"
			if (force || !_detectDefinitionWithID.IsMatch(json))
			{
				// As it deserializes, all Definitions will get the IDs we need
				Application		app			= BasicSerializer.DeserializeFromJson<Application>(json);
				Dictionary<string, Guid> map = new Dictionary<string, Guid>();
				foreach (var definition in app.Definitions)
				{
					map.Add(definition.Value.Name, definition.Value.ID);
				}
				json = BasicSerializer.SerializeToJson<Application>(app);
				if (allowSave)
					Save(app);

				IList<AppVersion> appVersions = AppVersionDataAccess.List(applicationID, false);
				foreach (var lightLoad in appVersions)
				{
					AppVersion appVersion = AppVersionDataAccess.Load(lightLoad.ID, false);
					Application versionApp = appVersion.Application.Application;
					foreach (var definition in versionApp.Definitions)
					{
						Guid id;
						if (!map.TryGetValue(definition.Value.Name, out id))
							map.Add(definition.Value.Name, definition.Value.ID);  // the definition already has an existing ID
						else
							definition.Value.ID = id;
					}

					appVersion.Application = appVersion.Application;   // forces it to reserialized the JSON
					if (allowSave)
						AppVersionDataAccess.Save(appVersion);
				}

			}
			return json;
		}
		private static Regex _detectDefinitionWithID = new Regex(Regex.Escape("\"$type\":\"Parameter\",") + @"[^\}]*" + Regex.Escape("\"ID\""));
	}
}
