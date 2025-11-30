using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaDataAccess.Versioning
{
	/// <summary>
	/// Data Access for PostgreSQL on the appversions table.
	/// </summary>
	/// <remarks>
	/// <para>Associates the 'appversions' table with the AppVersions class.</para>
	/// <para>Mapping table to class:</para>
	/// <para>* id -> ID</para>
	/// <para>* applicationid => ApplicationID</para>
	/// <para>* created -> Created</para>
	/// <para>* releasestateid -> ReleaseStateID</para>
	/// <para>* userdisplayname -> UserDisplayName</para>
	/// <para>* applicationjson -> ApplicationJson and Deserialized into Application</para>
	/// </remarks>
	public static class AppVersionDataAccess
	{
		#region Constructor
		static AppVersionDataAccess()
		{
		}
		#endregion

		#region Properties
		#endregion

		#region ColumnNames
		const string tableName = "appversions";
		const string colId = "id";
		const string colApplicationId = "applicationid";
		const string colVersionNumber = "versionnumber";
		const string colReleaseStateId = "releasestateid";
		const string colCreated = "created";
		const string colUserDisplayName = "userdisplayname";
		const string colDescription = "description";
		const string colRestored = "Restored";
		const string colApplicationJson = "applicationjson";
		#endregion

		#region Methods
		/// <summary>
		/// Generates the value for the AppVersion.VersionNumber property.
		/// Version Numbers are unique per application id, starting at 1 and
		/// incrementing.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns></returns>
		public static int NextVersionNumber(int applicationId)
		{
			int	nextID;
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				nextID = NextVersionNumber(applicationId, conn);
				conn.Close();
			}
			return nextID;
		}

		/// <summary>
		/// Generates the value for the AppVersion.VersionNumber property.
		/// Version Numbers are unique per application id, starting at 1 and
		/// incrementing.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns></returns>
		private static int NextVersionNumber(int applicationId, NpgsqlConnection conn)
		{
			EnsureSequenceExists(applicationId, conn);

			int	nextID = 0;
			while (nextID == 0)	// when sequence is new, it will return 0. We need to start at 1.
				using(NpgsqlCommand c = new NpgsqlCommand(
					String.Format("SELECT nextval('versionnumber_seq_{0}')", applicationId), conn))
				{
					nextID = (int)(long)c.ExecuteScalar();
				}

			return nextID;
		}

		/// <summary>
		/// Each application has its own SEQUENCE in postgres for
		/// tracking version numbers. This creates the sequence if missing.
		/// </summary>
		/// <param name="applicationId"></param>
		private static void EnsureSequenceExists(int applicationId, NpgsqlConnection conn)
		{
			string sequenceName = $"versionnumber_seq_{applicationId}";
		//NOTE: Sequences start at 0, even though the first version we want is 1.
		// This allows us to peek into the current version and always increment
		// that value for the peek version.
			string sql = $@"DO $$ DECLARE
BEGIN
IF NOT EXISTS (SELECT 0 FROM pg_class where relname = '{sequenceName}' )
THEN
	CREATE SEQUENCE {sequenceName}
	  INCREMENT 1
	  MINVALUE 0
	  MAXVALUE 9223372036854775807
	  START 0
	  CACHE 1;
--	ALTER TABLE {sequenceName}
--	  OWNER TO postgres;
END IF;
END $$";

			using(NpgsqlCommand c = new NpgsqlCommand(sql, conn))
			{
				c.ExecuteScalar();
			}
		}
		/// <summary>
		/// Loads AppVersions for the given Application, creating the record if missing.
		/// </summary>
		/// <param name="id"></param>
		/// <returns></returns>
		public static IList<AppVersion> List(int applicationId, bool ascending)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				IList<AppVersion> appVersions = List(applicationId, ascending, conn);
				conn.Close();
				return appVersions;
			}
		}

		/// <summary>
		/// Loads for the given Application, creating the record if missing.
		/// </summary>
		/// <param name="applicationId">Primary key to desired record</param>
		/// <param name="ascending">When true, created dates in ascending order.
		/// When false, created dates in descending order.</param>
		/// <param name="conn"></param>
		/// <returns></returns>
		private static IList<AppVersion> List(int applicationId, bool ascending, NpgsqlConnection conn)
		{
			string commandText = $"SELECT * FROM {tableName} WHERE {colApplicationId} = :{colApplicationId}" +
				$" ORDER BY {colCreated} " + (ascending ? "ASC" : "DESC");

			using (NpgsqlCommand command = new NpgsqlCommand { CommandText = commandText, Connection = conn })
			{
				List<AppVersion> appVersions = new List<AppVersion>();
				command.Parameters.Add(PostgreSQLClient.Parameter(colApplicationId, NpgsqlDbType.Integer, applicationId ));

				using (NpgsqlDataReader reader = command.ExecuteReader())
				{
					while (reader.Read())
					{
						appVersions.Add(ReaderToAppVersion(reader, true));
					}
				}
				return appVersions;
			}
		}

		/// <summary>
		/// Loads AppVersions for the given Application, creating the record if missing.
		/// </summary>
		/// <param name="id"></param>
		/// <param name="lightweight">When true, limit the fields retrieved to everything
		/// except those with Json.</param>
		/// <returns></returns>
		public static AppVersion Load(int id, bool lightweight)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				AppVersion appVersion = Load(id, lightweight, conn);
				conn.Close();
				return appVersion;
			}
		}


		/// <summary>
		/// Loads for the given Application, creating the record if missing.
		/// </summary>
		/// <param name="id">Primary key to desired record</param>
		/// <param name="lightweight">When true, limit the fields retrieved to everything
		/// except those with Json.</param>
		/// <param name="conn"></param>
		/// <returns></returns>
		private static AppVersion Load(int id, bool lightweight, NpgsqlConnection conn)
		{
			using (NpgsqlCommand command = new NpgsqlCommand {
				CommandText = $"SELECT * FROM {tableName} WHERE {colId} = :{colId}",
				Connection = conn
			})
			{
				command.Parameters.Add(PostgreSQLClient.Parameter(colId, NpgsqlDbType.Integer, id ));

				using (NpgsqlDataReader reader = command.ExecuteReader())
				{
					while (reader.Read())
					{
						return ReaderToAppVersion(reader, lightweight);
					}
				}
				return null;
			}
		}

		/// <summary>
		/// Returns the latest AppVersion or null if there are none.
		/// </summary>
		/// <param name="id"></param>
		/// <returns></returns>
		public static AppVersion Latest(int applicationId)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				AppVersion appVersion = Latest(applicationId, conn);
				conn.Close();
				return appVersion;
			}
		}

		/// <summary>
		/// Returns the latest AppVersion or null if there are none.
		/// </summary>
		/// <param name="applicationId">Primary key to desired record</param>
		/// <param name="conn"></param>
		/// <returns></returns>
		private static AppVersion Latest(int applicationId, NpgsqlConnection conn)
		{
			string commandText = $"SELECT * FROM {tableName} WHERE {colApplicationId} = :{colApplicationId}" +
				$" ORDER BY {colCreated} DESC LIMIT 1";

			using (NpgsqlCommand command = new NpgsqlCommand { CommandText = commandText, Connection = conn })
			{
				command.Parameters.Add(PostgreSQLClient.Parameter(colApplicationId, NpgsqlDbType.Integer, applicationId ));

				using (NpgsqlDataReader reader = command.ExecuteReader())
				{
					while (reader.Read())
					{
						return ReaderToAppVersion(reader, true);
					}
				}
				return null;
			}
		}
		/// <summary>
		/// Converts the content of a row from the database into an AppVersion object.
		/// </summary>
		/// <param name="reader"></param>
		/// <param name="lightweight">When true, limit the fields retrieved to everything
		/// except those with Json.</param>
		/// <returns></returns>
		private static AppVersion ReaderToAppVersion(NpgsqlDataReader reader, bool lightweight)
		{
			AppVersion appVersion = new AppVersion();

			appVersion.ID = Convert.ToInt32(reader[colId]);
			appVersion.ApplicationID = Convert.ToInt32(reader[colApplicationId]);
			appVersion.VersionNumber = Convert.ToInt32(reader[colVersionNumber]);
			if (reader[colCreated] != System.DBNull.Value)
			{
				DateTime temp = (DateTime)reader[colCreated];
				appVersion.Created = new DateTime(temp.Year, temp.Month, temp.Day, temp.Hour, temp.Minute, temp.Second, DateTimeKind.Utc);
			}
			appVersion.ReleaseStateID = Convert.ToInt32(reader[colReleaseStateId]);
			if (reader[colUserDisplayName] != System.DBNull.Value)
				appVersion.UserDisplayName = (string)reader[colUserDisplayName];
			if (reader[colDescription] != System.DBNull.Value)
				appVersion.Description = (string)reader[colDescription];
			if (reader[colRestored] != System.DBNull.Value)
				appVersion.Restored = (DateTime)reader[colRestored];
			if (!lightweight)
			{
				if (reader[colApplicationJson] != System.DBNull.Value)
					appVersion.Application = BasicSerializer.DeserializeFromJson<CompleteApplication>((string)reader[colApplicationJson]);
			}

			return appVersion;
		}

		/// <summary>
		/// Creates the record, unless it already exists.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns></returns>
		/// <exception cref="Npgsql.NpgsqlException">The record already exists for the ID.</exception>
		public static int New(AppVersion appVersion)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				int id = New(appVersion, conn);
				conn.Close();
				return id;
			}

		}

		/// <summary>
		/// Creates the record, unless it already exists.
		/// </summary>
		/// <param name="appVersion">The fields to write in the new record.
		/// If Applications or Modules are null, values of "" are written as their json equivalents. </param>
		/// <param name="conn"></param>
		/// <returns></returns>
		/// <exception cref="Npgsql.NpgsqlException">The record already exists for the ID.</exception>
		private static int New(AppVersion appVersion, NpgsqlConnection conn)
		{
			bool includeJson = appVersion.ApplicationJson != null;

			using(NpgsqlCommand c = new NpgsqlCommand("SELECT nextval('appversions_id_seq')", conn))
			{
				appVersion.ID = (int)(long)c.ExecuteScalar();
			}

			appVersion.VersionNumber = NextVersionNumber(appVersion.ApplicationID, conn);

			string addName = includeJson ? $", {colApplicationJson}" : "";
			string addValue = includeJson ? $", :{colApplicationJson}" : "";
			using(NpgsqlCommand command = new NpgsqlCommand
			{
				CommandText = $"INSERT INTO {tableName}" +
					$"({colId}, {colApplicationId}, {colVersionNumber}, {colUserDisplayName}, {colCreated}, {colReleaseStateId}, {colRestored}, {colDescription}{addName}) " +
			   $"VALUES(:{colId}, :{colApplicationId}, :{colVersionNumber}, :{colUserDisplayName}, :{colCreated}, :{colReleaseStateId}, :{colRestored}, :{colDescription}{addValue})", Connection=conn
			})
			{
				command.Parameters.Add(PostgreSQLClient.Parameter(colId, NpgsqlDbType.Integer, appVersion.ID ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colApplicationId, NpgsqlDbType.Integer, appVersion.ApplicationID ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colVersionNumber, NpgsqlDbType.Integer, appVersion.VersionNumber ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colCreated, NpgsqlDbType.Timestamp, appVersion.Created ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colReleaseStateId, NpgsqlDbType.Integer, appVersion.ReleaseStateID ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colUserDisplayName, NpgsqlDbType.Text, appVersion.UserDisplayName ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colRestored, NpgsqlDbType.Timestamp, appVersion.Restored ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colDescription, NpgsqlDbType.Text, appVersion.Description));
				if (includeJson)
					command.Parameters.Add(PostgreSQLClient.Parameter(colApplicationJson, NpgsqlDbType.Json, appVersion.ApplicationJson ));

				command.ExecuteNonQuery();
			}
			return appVersion.ID;
		}

		/// <summary>
		/// Saves the appversions record, without regard to existing data.
		/// </summary>
		/// <remarks>
		/// <para>If either Application or Modules is null, neither will be updated.
		/// All other properties will always be written.</para>
		/// </remarks>
		/// <param name="AppVersions"></param>
		public static void Save(AppVersion AppVersions)
		{
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				Save(AppVersions, conn);
				conn.Close();
			}
		}

		/// <summary>
		/// Saves the appversions record, without regard to existing data.
		/// </summary>
		/// <remarks>
		/// <para>If either Application or Modules is null, neither will be updated.
		/// All other properties will always be written.</para>
		/// </remarks>
		/// <param name="appVersion"></param>
		/// <param name="conn"></param>
		private static void Save(AppVersion appVersion, NpgsqlConnection conn)
		{
			bool includeJson = appVersion.Application != null;
			string commandString =
				$"UPDATE {tableName} SET {colApplicationId} = :{colApplicationId}, {colVersionNumber} = :{colVersionNumber}, {colCreated} = :{colCreated}, {colReleaseStateId} = :{colReleaseStateId}, {colUserDisplayName} = :{colUserDisplayName}, {colRestored} = :{colRestored}, {colDescription} = :{colDescription}" +
				(includeJson  ? $", {colApplicationJson} = :{colApplicationJson} " : "") +
				$" WHERE {colId} = :{colId}";

			using (NpgsqlCommand command = new NpgsqlCommand { CommandText = commandString, Connection = conn })
			{
				command.Parameters.Add(PostgreSQLClient.Parameter(colId, NpgsqlDbType.Integer, appVersion.ID ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colApplicationId, NpgsqlDbType.Integer, appVersion.ApplicationID ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colVersionNumber, NpgsqlDbType.Integer, appVersion.VersionNumber ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colCreated, NpgsqlDbType.Timestamp, appVersion.Created ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colReleaseStateId, NpgsqlDbType.Integer, appVersion.ReleaseStateID ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colUserDisplayName, NpgsqlDbType.Text, appVersion.UserDisplayName ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colRestored, NpgsqlDbType.Timestamp, appVersion.Restored ));
				command.Parameters.Add(PostgreSQLClient.Parameter(colDescription, NpgsqlDbType.Text, appVersion.Description ));
				if (includeJson)
				{
					command.Parameters.Add(PostgreSQLClient.Parameter(colApplicationJson, NpgsqlDbType.Json, appVersion.ApplicationJson ));
				}

				command.ExecuteNonQuery();
			}

		}

		/// <summary>
		/// Changes the value of the 'restored' column in an existing record.
		/// </summary>
		/// <param name="id"></param>
		/// <param name="restored"></param>
		public static void UpdateRestored(int id, DateTime restored)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using (NpgsqlCommand command = new NpgsqlCommand
				{ CommandText = $"UPDATE {tableName} SET {colRestored} = :{colRestored} WHERE {colId} = :{colId}", Connection = conn })
			{
					command.Parameters.Add(PostgreSQLClient.Parameter(colId, NpgsqlDbType.Integer, id ));
					command.Parameters.Add(PostgreSQLClient.Parameter(colRestored, NpgsqlDbType.Timestamp, restored ));

					command.ExecuteNonQuery();
				}
				conn.Close();
			}

		}

		/// <summary>
		/// Deletes the record. Does nothing if it does not exist
		/// </summary>
		/// <param name="id"></param>
		public static void Delete(int id)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				Delete(id, conn);
				conn.Close();
			}

		}

		/// <summary>
		/// Deletes the record. Does nothing if it does not exist
		/// </summary>
		/// <param name="id"></param>
		/// <param name="conn"></param>
		private static void Delete(int id, NpgsqlConnection conn)
		{
			using(NpgsqlCommand command = new NpgsqlCommand
			{
				CommandText = $"DELETE FROM {tableName} WHERE {colId} = :{colId}",
				Connection =conn
			})
			{
				command.Parameters.Add(PostgreSQLClient.Parameter(colId, NpgsqlDbType.Integer, id ));

				command.ExecuteNonQuery();
			}
		}

		/// <summary>
		/// Deletes all records for the app.
		/// </summary>
		/// <param name="applicationId"></param>
		public static void DeleteApplication(int applicationId)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				DeleteApplication(applicationId, conn);
				conn.Close();
			}

		}

		/// <summary>
		/// Deletes all records for the application. Does nothing if it does not exist
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="conn"></param>
		private static void DeleteApplication(int applicationId, NpgsqlConnection conn)
		{
			using(NpgsqlCommand command = new NpgsqlCommand
			{
				CommandText = $"DELETE FROM {tableName} WHERE {colApplicationId} = :{colApplicationId}",
				Connection =conn
			})
			{
				command.Parameters.Add(PostgreSQLClient.Parameter(colApplicationId, NpgsqlDbType.Integer, applicationId ));

				command.ExecuteNonQuery();
			}
		}
		#endregion
		/// <summary>
		/// Returns the next version number that will be assigned
		/// to a new version.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>Version number.</returns>
		public static int PeekNextVersionNumber(int applicationId)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				EnsureSequenceExists(applicationId, conn);

			// Using nextval and setVal backward to the original is chosen
			// over currval because currval depends on having called nextVal in the same session.
				int	seq;
				using(NpgsqlCommand c = new NpgsqlCommand(
					String.Format("SELECT nextval('versionnumber_seq_{0}')", applicationId), conn))
				{
					seq = (int)(long)c.ExecuteScalar();
				}
				int nextVersion = seq - 1;
				if (nextVersion >= 0)
				{
					using (NpgsqlCommand c = new NpgsqlCommand(
						String.Format("SELECT setval('versionnumber_seq_{0}', {1})", applicationId, nextVersion), conn))
					{
						c.ExecuteScalar();
					}
				}
				if (seq == 0)
					seq = 1;

				conn.Close();
				return seq;
			}

		}

		public static int GetCurrentVersionNumber(int applicationId)
		{
			int	version	= 0;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand c = new NpgsqlCommand("SELECT MAX(versionnumber) FROM appversions WHERE applicationid = :applicationid", conn))
				{
					c.Parameters.Add(PostgreSQLClient.Parameter("applicationid", NpgsqlDbType.Integer, applicationId));

					object	o	= c.ExecuteScalar();
					if (o != null)
						if (o == DBNull.Value)
							version = 1;
						else
							version	= (int)o+1;
				}

				conn.Close();
				return version;
			}
		}
	}



}
