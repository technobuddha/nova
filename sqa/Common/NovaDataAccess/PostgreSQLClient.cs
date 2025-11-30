using Npgsql;
using NpgsqlTypes;
using System;
using System.Configuration;
using System.Linq;
using System.ServiceProcess;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent;
using System.Collections.Generic;
using Eliza.CloudX.AmazonWebServices.AwsDataAccess;
using System.IO;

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
					(	NpgsqlCommand command = new NpgsqlCommand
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
				#region Upgrade to 39.0
				if (version < 39.0)
				{
					ApplicationDataAccess.Visit
					((int programID, Application application) =>
					{
						if (application.Definitions.ContainsKey("user dateofbirth"))
						{
							application.Definitions["user dateofbirth"].DataType = DataType.Date;
							ApplicationDataAccess.Save(application);
						}
					}
					);

					version = 39.0;
				}
				#endregion
				#region Upgrade to 39.1
				if (version < 39.1)
				{
					using(var transaction = conn.BeginTransaction())
					{
						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	= "ALTER TABLE languages ADD column json json NULL;";
							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"UPDATE languages SET json =
							('{
								""Code"":		""en"",
								""Name"":		""English"",
								""Locale"":		""en-US"",
								""Translations"":
								{
									""dont remember"":			""don''t remember"",
									""pickup"":					""pick up"",
									""transfer requested1"":	""transfer requested"",
									""transfer requested2"":	""transfer requested"",
									""wrongnumber"":			""wrong number""
								}
							} ')::json WHERE code = 'en';".CompressWhitespace();
							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"UPDATE languages SET json =
							('{
								""Code"":		""sp"",
								""Name"":		""Spanish"",
								""Locale"":		""es-US"",
								""Translations"":
								{
									""and"":					""y"",
									""does not apply"":			""continúe"",
									""dont remember"":			""no me acuerdo"",
									""hold"":					""mantener"",
									""maybe"":					""tal vez"",
									""no"":						""no"",
									""not sure"":				""no me acuerdo"",
									""or"":						""o"",
									""pardon me"":				""perdón"",
									""pickup"":					""levantar"",
									""please say"":				""por favor dígame"",
									""repeat"":					""repetir"",
									""some"":					""algunos"",
									""sometimes"":				""algunas veces"",
									""somewhat"":				""algo"",
									""transfer requested"":		""transferencia solicitada"",
									""transfer requested1"":	""transferencia solicitada"",
									""transfer requested2"":	""transferencia solicitada"",
									""wrongnumber"":			""número equivocado"",
									""yes"":					""sí""
								}
							}')::json WHERE code = 'sp'".CompressWhitespace();

							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"UPDATE languages SET json =
							('{
								""Code"":		""mn"",
								""Name"":		""Chinese"",
								""Locale"":		""zh-CN"",
								""Translations"":
								{
									""and"":					""和"",
									""does not apply"":			""不适用"",
									""dont remember"":			""不记得了"",
									""hold"":					""保持"",
									""maybe"":					""也许"",
									""no"":						""没有"",
									""not sure"":				""不确定"",
									""or"":						""要么"",
									""pardon me"":				""对不起"",
									""pickup"":					""捡起"",
									""please say"":				""请说"",
									""repeat"":					""重复"",
									""some"":					""一些"",
									""sometimes"":				""有时"",
									""somewhat"":				""有些"",
									""transfer requested"":		""请求转移"",
									""transfer requested1"":	""请求转移"",
									""transfer requested2"":	""请求转移"",
									""wrongnumber"":			""错号码"",
									""yes"":					""是""
								}
							}')::json WHERE code = 'mn';".CompressWhitespace();
							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"UPDATE languages SET json =
							('{
								""Code"":		""gr"",
								""Name"":		""German"",
								""Locale"":		""de-DE"",
								""Translations"":
								{
									""and"":					""und"",
									""does not apply"":			""trifft nicht zu"",
									""dont remember"":			""erinnere dich nicht"",
									""hold"":					""halten"",
									""maybe"":					""könnte sein"",
									""no"":						""no"",
									""not sure"":				""nicht sicher"",
									""or"":						""oder"",
									""pardon me"":				""entschuldigung"",
									""pickup"":					""heben"",
									""please say"":				""bitte sag"",
									""repeat"":					""wiederholen"",
									""some"":					""etwas"",
									""sometimes"":				""manchmal"",
									""somewhat"":				""etwas"",
									""transfer requested"":		""übertragen angefordert"",
									""transfer requested1"":	""übertragen angefordert"",
									""transfer requested2"":	""übertragen angefordert"",
									""wrongnumber"":			""falsche nummer"",
									""yes"":					""ja""
								}
							}')::json WHERE code = 'gr';".CompressWhitespace();
							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"UPDATE languages SET json =
							('{
								""Code"":		""sv"",
								""Name"":		""Sweedish"",
								""Locale"":		""sv-SE"",
								""Translations"":
								{
									""and"":					""und"",
									""does not apply"":			""dues nut epply"",
									""dont remember"":			""dun''t remember"",
									""hold"":					""huld"",
									""maybe"":					""maybe-a"",
									""no"":						""nu"",
									""not sure"":				""nut soore-a"",
									""or"":						""oor"",
									""pardon me"":				""perdun me-a"",
									""pickup"":					""peeck up"",
									""please say"":				""pleese-a sey"",
									""repeat"":					""repeet"",
									""some"":					""suma-a"",
									""sometimes"":				""sumeteemes"",
									""somewhat"":				""sumoohet"",
									""transfer requested"":		""trunsffer reqooested"",
									""transfer requested1"":	""trunsffer reqooested"",
									""transfer requested2"":	""trunsffer reqooested"",
									""wrongnumber"":			""vrung noomber"",
									""yes"":					""yes""
								}
							}')::json WHERE code = 'sv';".CompressWhitespace();
							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"UPDATE languages SET json =
							('{
								""Code"":		""pg"",
								""Name"":		""Pig Latin"",
								""Locale"":		""en-ZW"",
								""Translations"":
								{
									""and"":					""anday"",
									""does not apply"":			""oesday otnay applyway"",
									""dont remember"":			""on''tday ememberay"",
									""hold"":					""oldhay"",
									""maybe"":					""aybemay"",
									""no"":						""onay"",
									""not sure"":				""otnay uresay"",
									""or"":						""oray"",
									""pardon me"":				""ardonpay emay"",
									""pickup"":					""ickpay upay"",
									""please say"":				""eleasepay aysay"",
									""repeat"":					""epeatray"",
									""some"":					""omesay"",
									""sometimes"":				""ometimesay"",
									""somewhat"":				""omewhatsay"",
									""transfer requested"":		""ansfertray equestedray"",
									""transfer requested1"":	""ansfertray equestedray"",
									""transfer requested2"":	""ansfertray equestedray"",
									""wrongnumber"":			""ongwray umbernay"",
									""yes"":					""esyay""
								}
							}')::json WHERE code = 'pg';".CompressWhitespace();
							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"UPDATE languages SET json = ('{ ""Code"": ""' || code || '"", ""Name"": ""' || name || '""  }')::json WHERE json is null;";
							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"ALTER TABLE languages DROP COLUMN name;";
							command.ExecuteNonQuery();
						}

						using(var command =  conn.CreateCommand())
						{
							command.Transaction	= transaction;

							command.CommandText	=
							@"ALTER TABLE languages ALTER COLUMN json SET NOT NULL;";
							command.ExecuteNonQuery();
						}

						transaction.Commit();
					}

					version = 39.1;
				}
				#endregion
				#region Upgrade to 39.2
				if (version < 39.2)
				{
					var awsEnvironment	= ConfigurationManager.AppSettings["Image.Environment"];
					var	awsBucket		= ConfigurationManager.AppSettings["Image.Bucket"];
					var	images			= new List<Tuple<string, string>>();

					using(var command =  conn.CreateCommand())
					{
						command.CommandText	= "SELECT id, extension FROM IMAGES";
						using(var reader = command.ExecuteReader())
						{
							while(reader.Read())
							{
								images.Add(new Tuple<string, string>(reader.GetString(0), reader.GetString(1)));
							}
							reader.Close();
						}
					}

					foreach(var tuple in images)
					{
						var	id	= tuple.Item1;
						var ext	= tuple.Item2;

						S3 s3 = S3.S3Cache(awsEnvironment);
						try
						{
							s3.UploadBytes(awsBucket, s3.GetStream(awsBucket, $"{id}{ext}").ToByteArray().GenerateThumbnail(), $"{id}_t{ext}");
							s3.SetAccessControlLevel(awsBucket, $"{id}_t{ext}", StandardAccessControlLevel.PublicRead);
						}
						catch
						{
							using(var command =  conn.CreateCommand())
							{
								command.CommandText	= "DELETE from images WHERE id = :id";
								command.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Text, id));
								command.ExecuteNonQuery();
							}
						}
					}

					version = 39.2;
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
