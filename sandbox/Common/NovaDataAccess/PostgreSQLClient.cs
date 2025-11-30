using Npgsql;
using NpgsqlTypes;
using System;
using System.Configuration;
using System.Linq;
using System.ServiceProcess;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;

namespace Eliza.Nova.Common.NovaDataAccess
{
	public static class PostgreSQLClient
	{
		static PostgreSQLClient()
		{
			string server;

			ServiceController service = ServiceController.GetServices().FirstOrDefault(s => s.ServiceName == "postgresql-x64-9.4");

			if (service != null && service.Status == ServiceControllerStatus.Running)
				server = "localhost";
			else
				server = ConfigurationManager.AppSettings["DatabaseServer"];

			ConnectionStringSettings connect = ConfigurationManager.ConnectionStrings["PostgreSQL"];
			connectionString = connect.ConnectionString.Replace("{server}", server);
			UpgradeDatabase();
		}

		/// <summary>
		/// Exposed for unit testing.
		/// </summary>
		public static string ConnectionString
		{
			get { return connectionString; }
		}
		private static string	connectionString	= null;

		public static	NpgsqlConnection		Connect()
		{
			NpgsqlConnection conn = new NpgsqlConnection(connectionString);
			conn.Open();

			return conn;
		}

		public static NpgsqlParameter Parameter(string parameterName, NpgsqlDbType parameterType, object value)
		{
			if(value == null)
				return new NpgsqlParameter { ParameterName=parameterName, NpgsqlDbType=parameterType, Value=DBNull.Value	};
			else
				return new NpgsqlParameter { ParameterName=parameterName, NpgsqlDbType=parameterType, Value=value			};
		}

		private static void UpgradeDatabase()
		{
			using (NpgsqlConnection conn = new NpgsqlConnection(connectionString))
			{
				conn.Open();

				double version = 0.0;

				#region Lock the database
				using (NpgsqlCommand command = new NpgsqlCommand("SELECT pg_advisory_lock(0)", conn))
				{
					command.ExecuteNonQuery();
				}
				#endregion
				#region Get current version number
				using (NpgsqlCommand command = new NpgsqlCommand("SELECT value FROM settings WHERE name = 'version'", conn))
				{
					try
					{
						version = (double)command.ExecuteScalar();
					}
					catch (InvalidCastException)
					{
						version = (double)(int)command.ExecuteScalar();
					}
					catch (NpgsqlException)
					{
						command.CommandText = "CREATE TABLE settings(name text PRIMARY KEY, value FLOAT)";
						command.ExecuteNonQuery();

						command.CommandText = "INSERT INTO settings(name, value) VALUES('version', 0)";
						command.ExecuteNonQuery();
					}
				}
				#endregion
				#region Upgrade to 29.0
				if (version < 29.0)
				{
					using
					(NpgsqlCommand command = new NpgsqlCommand
						(
							@"
							CREATE TABLE reviewnotes
							(
								applicationid	integer						NOT NULL,
								json			json						NOT NULL,
								created			timestamp with time zone	NOT NULL DEFAULT NOW(),
								updated			timestamp with time zone	NOT NULL DEFAULT NOW(),
								CONSTRAINT		reviewnotes_pkey PRIMARY KEY (applicationid),
								CONSTRAINT		reviewnotes_applicationid_fkey FOREIGN KEY (applicationid)
											REFERENCES applications (id) MATCH SIMPLE
											ON UPDATE NO ACTION ON DELETE CASCADE
							);
							",
							conn
						)
					)
					{
						command.ExecuteNonQuery();
					}

					version = 29.0;
				}
				#endregion
				#region Upgrade to 30.0
				if (version < 30.0)
				{
					ApplicationDataAccess.Visit
					((int programID, Application application) =>
					{
						if (application.Definitions.ContainsKey("user language"))
						{
							application.Definitions.Remove("user language");
							ApplicationDataAccess.Save(application);
						}
					}
					);

					version = 30.0;
				}
				#endregion
				#region Upgrade to 30.1
				if (version < 30.1)
				{
					using(NpgsqlCommand command = new NpgsqlCommand("DROP TABLE IF EXISTS reviewnotes", conn))
						command.ExecuteNonQuery();

					using
					(NpgsqlCommand command = new NpgsqlCommand
						(
							@"
							CREATE TABLE reviewnotes
							(
								applicationid	INTEGER						NOT NULL,
								componentid		UUID						NOT NULL,
								sequence		INTEGER						NOT NULL,
								active			BOOLEAN						NOT NULL DEFAULT(TRUE),
								json			JSON						NOT NULL,
								created			timestamp with time zone	NOT NULL DEFAULT NOW(),
								updated			timestamp with time zone	NOT NULL DEFAULT NOW(),
								CONSTRAINT		reviewnotes_pkey PRIMARY KEY (applicationid, componentid, sequence),
								CONSTRAINT		reviewnotes_applicationid_fkey FOREIGN KEY (applicationid)
											REFERENCES applications (id) MATCH SIMPLE
											ON UPDATE NO ACTION ON DELETE CASCADE
							);
							",
							conn
						)
					)
					{
						command.ExecuteNonQuery();
					}

					version = 30.1;
				}
				#endregion
				#region Upgrade to 34.0
				if (version < 34.0)
				{
					using(NpgsqlCommand command = new NpgsqlCommand(@"ALTER TABLE testsessions ADD COLUMN creator TEXT NULL", conn))
						command.ExecuteNonQuery();

					using(NpgsqlCommand command = new NpgsqlCommand(@"UPDATE testsessions SET json = ('{ ""passed"": ' || json::text || '}')::json;", conn))
						command.ExecuteNonQuery();

					version = 34.0;
				}
				#endregion
				#region Update the version number
				using (NpgsqlCommand command = new NpgsqlCommand("UPDATE settings SET value = :version WHERE name = 'version'", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("version", NpgsqlDbType.Double, version));
					command.ExecuteNonQuery();
				}
				#endregion
				#region Unlock the database
				using (NpgsqlCommand command = new NpgsqlCommand("SELECT pg_advisory_unlock(0)", conn))
				{
					command.ExecuteNonQuery();
				}
				#endregion

				conn.Close();
			}
		}
	}
}
