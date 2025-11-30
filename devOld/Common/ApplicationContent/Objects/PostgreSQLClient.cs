#if JC
using System;
using System.Configuration;
using System.Linq;
using System.ServiceProcess;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Applications;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.AudioPrompts;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.ModuleComponents;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Prompts;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Versioning;
using Npgsql;
using NpgsqlTypes;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.ReleaseStates;
using System.Collections.Generic;

namespace Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects
{
	public static class PostgreSQLClient
	{
		/// <summary>
		/// Exposed for unit testing.
		/// </summary>
		public static string ConnectionString
		{
			get { return connectionString; }
		}
		private static string	connectionString	= null;

		static PostgreSQLClient()
		{
			string				server;
			ServiceController	service = ServiceController.GetServices().FirstOrDefault(s => s.ServiceName == "postgresql-x64-9.4");

			if(service != null && service.Status == ServiceControllerStatus.Running)
				server	= "localhost";
			else
				server	= ConfigurationManager.AppSettings["DatabaseServer"];

			ConnectionStringSettings	connect = ConfigurationManager.ConnectionStrings["PostgreSQL"];
			connectionString					= connect.ConnectionString.Replace("{server}", server);
#if JC
            UpgradeDatabase();
#endif
		}

		public static	NpgsqlConnection		Connect()
		{
			NpgsqlConnection conn = new NpgsqlConnection(connectionString);
			conn.Open();

			return conn;
		}
#if JC
        private static	void					UpgradeDatabase()
		{
			using(NpgsqlConnection	conn		= new NpgsqlConnection(connectionString))
			{
				conn.Open();

				double	version	= 0.0;

#region Lock the database
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT pg_advisory_lock(0)", conn))
				{
					command.ExecuteNonQuery();
				}
#endregion
#region Get current version number
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT value FROM settings WHERE name = 'version'", conn))
				{
					try
					{
						version = (double)command.ExecuteScalar();
					}
					catch(InvalidCastException)
					{
						version = (double)(int)command.ExecuteScalar();
					}
					catch(NpgsqlException)
					{
						command.CommandText = "CREATE TABLE settings(name text PRIMARY KEY, value FLOAT)";
						command.ExecuteNonQuery();

						command.CommandText	= "INSERT INTO settings(name, value) VALUES('version', 0)";
						command.ExecuteNonQuery();
					}
				}
#endregion
#region Upgrade to 13.0
				if(version < 13.0)
				{
					using(NpgsqlCommand command = new NpgsqlCommand("ALTER TABLE settings ALTER COLUMN value TYPE DOUBLE PRECISION;", conn))
						command.ExecuteNonQuery();
					version = 13.0;
				}
#endregion
#region Upgrade to 13.1
				if(version < 13.1)
				{
					using(NpgsqlCommand command = new NpgsqlCommand("ALTER TABLE programs ALTER COLUMN name TYPE TEXT;", conn))
						command.ExecuteNonQuery();
					version = 13.1;
				}
#endregion
#region Upgrade to 16.1
				if(version < 16.1)
				{
					AudioPromptFactory.LoadCache(conn);
					AudioPromptFactory.Visit
					(	audioPrompt:	(AudioPrompt prompt) =>
						{
							string	text	= prompt.PromptText.CorrectMSWord().Trim();
							if(text != prompt.PromptText)
							{
								prompt.PromptText	= text;
								prompt.Save();
							}
						}
					);

					ApplicationFactory.Visit
					(	(int programID, Application application) =>
						{
							application.Labels.Clear();

							application.Visit
							(	reference: (IModuleReference mr)=>
								{	if(ModuleFactory.Load(mr.Reference)  == null)
									{
										Module	module;

										switch(mr.Type)
										{
											case "flowModule":			module = new FlowModule();		break;
											case "inboundModule":		module = new InboundModule();	break;
											case "outboundModule":		module = new OutboundModule();	break;
											case "smsModule":			module = new SmsModule();		break;
											case "emailModule":			module = new EmailModule();		break;
											case "speechModule":
											default:					module = new SpeechModule();	break;
										}

										module.Name				= mr.Name ?? "Unknown Module";
										module.ModuleId			= mr.Reference;
										module.ApplicationId	= application.ApplicationId;
										mr.SetReference(module.ModuleId, module.Name, module.Type);
										module.Save();
									}
								},
								definition:	(Definition definition) =>
								{	if(definition is Variable && (definition as Variable).RetrieveFrom == RetrieveFrom.Question)
									{
										if(application.Definitions.ContainsKey(definition.Name.ToLower()))
											application.Definitions.Remove(definition.Name.ToLower());
									}
									else
									if(definition.Name.StartsWith("Question "))
										application.Definitions.Remove(definition.Name.ToLower());
								},
								module:		(Module module) =>
								{	if(module != null)
									{	 module.Visit
										(	component:	(string language, ModuleComponent component) =>
											{
												component.ID	= Guid.NewGuid();
												component.Visit
												(	promptList:	(PromptList promptList) =>
													{	promptList.Visit
														(	prompt:	(Prompt prompt) =>
															{
																if(prompt is StaticPrompt)
																	(prompt as StaticPrompt).Text	= (prompt as StaticPrompt).Text.CorrectMSWord();
																else
																if(prompt is MarkedStaticPrompt)
																{
																	MarkedStaticPrompt msp	= prompt as MarkedStaticPrompt;

																	foreach(Fragment f in msp.Fragments)
																	{
																		if(f is TextFragment)
																			(f as TextFragment).Text	= (f as TextFragment).Text.CorrectMSWord();
																	}
																}
																else
																if(prompt is MarkedVariablePrompt)
																{
																	MarkedVariablePrompt mvp	= prompt as MarkedVariablePrompt;

																	foreach(Fragment f in mvp.Fragments)
																	{
																		if(f is TextFragment)
																			(f as TextFragment).Text	= (f as TextFragment).Text.CorrectMSWord();
																	}
																}
															}
														);
													}
												);
											}
										);
									}
								}
							);

							application.RebuildLabelsAndDefinitions();

							application.Save();
							application.SaveModules();
						}
					);
					version = 16.1;
				}
#endregion
#region Upgrade to 16.2
				// Create appcheckout table
				if(version < 16.2)
				{
					AppCheckoutFactory.CreateTable(conn);
					version = 16.2;
				}
#endregion
#region Upgrade to 17.0
				// Establish default language on Application
				if(version < 17.0)
				{
					ApplicationFactory.Visit
					(	(int programID, Application application) =>
						{
							if(application.DefaultLanguage == null && application.Languages.Count > 0)
							{
								application.DefaultLanguage = application.Languages[0];
								application.Save();
							}
						}
					);
					version = 17.0;
				}
#endregion
#region Upgrade to 17.1
				if(version < 17.1)
				{
					ReleaseStateFactory.CreateTable(conn);
					version = 17.1;
				}
#endregion
#region Upgrade to 18.0
				if(version < 18.0)
				{
					ModuleFactory.UpgradeTableWithDeleteColumn(conn);
					version = 18.0;
				}
#endregion
#region Upgrade to 18.1
				if(version < 18.1)
				{
					AppVersionFactory.CreateTable(conn);
					version = 18.1;
				}
#endregion
				//NOTE:18.2 was temporary.
#region Upgrade to 18.3
				if(version < 18.3)
				{
					ReleaseStateFactory.AddDeletedColumnToTable(conn);
					ReleaseStateFactory.AddIndexNameDeletedToTable(conn);
					version = 18.3;
				}
#endregion
#region Upgrade to 19.0
				//Removing 'User Gender' value 'U'...
				if(version < 19.0)
				{
					ApplicationFactory.Visit
					(	(int programID, Application application) =>
						{
							List<string>	affected	= new List<string>();

							application.Visit
							(	definition:	(Definition definition) =>
								{
									if(definition is Variable && definition.Name == "User Gender")
									{
										affected.Add(definition.Name.ToLower());

										(definition as Variable).ValueOptions.Remove("U");
									}
									else
									if(definition is Alternation && (definition as Alternation).VariableName == "User Gender")
									{
										affected.Add(definition.Name.ToLower());

										(definition as Alternation).Mappings.Remove("U");
									}
								}
							);

							application.Visit
							(	module:		(Module module) =>
								{	if(module != null)
									{	 module.Visit
										(	component:	(string language, ModuleComponent component) =>
											{	component.Visit
												(	promptList:	(PromptList promptList) =>
													{
														if(promptList.IsMarked)
														{
															bool	needsUnmarking	= false;

															promptList.Visit
															(	prompt:	(Prompt prompt) =>
																{
																	if(prompt is MarkedVariablePrompt)
																	{
																		MarkedVariablePrompt mvp	= prompt as MarkedVariablePrompt;

																		foreach(Fragment f in mvp.Fragments)
																		{
																			if(f is DefinitionFragment)
																			{
																				if(affected.Contains((f as DefinitionFragment).Definition.ToLower()))
																					needsUnmarking	= true;
																			}
																		}
																	}
																}
															);

															if(needsUnmarking)
																promptList.Unmark();
														}
													}
												);
											}
										);
									}
								}
							);

							application.Save();
							application.SaveModules();
						}
					);
					version = 19.0;
				}
#endregion
#region Upgrade to 20.0
				if(version < 20.0)
				{
					AppVersionFactory.AlterTableAddVersionNumberColumn(conn);
					version = 20.0;
				}
#endregion
#region Upgrade to 24.0
				if(version < 24.0)
				{
					AudioPromptFactory.CorrectDuration(conn);
					version = 24.0;
				}
#endregion
#region Upgrade to 27.0
				if(version < 27.0)
				{
					using
					(	NpgsqlCommand command = new NpgsqlCommand
						(
							@"
							CREATE TABLE images
							(
								id			text	NOT NULL,
								customerid	integer	NULL,
								extension	text	NOT NULL,
								filename	text	NOT NULL,
								color		int		NOT NULL,
								description text	NOT NULL,
								tags		text[]	NULL,
								deprecated	boolean	NOT NULL DEFAULT(false),
								width		int		NOT NULL,
								height		int		NOT NULL,
								CONSTRAINT	images_pkey PRIMARY KEY (id, customerid),
								CONSTRAINT	images_customerid_fkey FOREIGN KEY (customerid)
											REFERENCES customers (id) MATCH SIMPLE
											ON UPDATE NO ACTION ON DELETE SET NULL
							);

							CREATE INDEX idx_images_filename
							ON images
							USING btree (filename);

							CREATE INDEX idx_images_color
							ON images
							USING btree (color);

							CREATE INDEX idx_images_customer
							ON images
							USING btree (color);

							DROP INDEX IF EXISTS idx_customers_directoryid_name;

							CREATE UNIQUE INDEX idx_customers_name
							ON customers
							USING btree(lower(name));
							",
							conn
						)
					)
					{
						command.ExecuteNonQuery();
					}

					version = 27.0;
				}
#endregion
#region Upgrade to 27.1
				if(version < 27.1)
				{
					using
					(	NpgsqlCommand command = new NpgsqlCommand
						(
							@"
							CREATE TABLE testsessions
							(
								applicationid	integer						NOT NULL,
								name			text						NOT NULL,
								json			json						NOT NULL,
								created			timestamp with time zone	NOT NULL DEFAULT NOW(),
								updated			timestamp with time zone	NOT NULL DEFAULT NOW(),
								CONSTRAINT		testsessions_pkey PRIMARY KEY (applicationid, name),
								CONSTRAINT		textsessions_applicationid_fkey FOREIGN KEY (applicationid)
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

					version = 27.1;
				}
#endregion
#region Upgrade to 29.0
				if(version < 29.0)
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
				if(version < 30.0)
				{
					ApplicationFactory.Visit
					(	(int programID, Application application) =>
						{
							if(application.Definitions.ContainsKey("user language"))
							{
								application.Definitions.Remove("user language");
								application.Save();
							}
						}
					);

					version = 30.0;
				}
#endregion
#region Upgrade to 30.1
				if(version < 30.1)
				{
					using
					(	NpgsqlCommand command = new NpgsqlCommand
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
#region Upgrade to 32.0
				if(version < 32.0)
				{
					var std = Application.GetStandardDefinitions("speechApplication");

					ApplicationFactory.Visit
					(	(int programID, Application application) =>
						{
							application.Visit
							(	definition:	(Definition definition) =>
								{
									if(definition is Parameter)
									{
										var key	= definition.Name.ToLower();

										if(std.ContainsKey(key))
											definition.DataType	= std[key].DataType;
										else
											definition.DataType = DefinitionDataType.String;
									}
								}
							);

							application.Save();
						}
					);
					version = 32.0;
				}
#endregion

#region Update the version number
				using(NpgsqlCommand command = new NpgsqlCommand("UPDATE settings SET value = :version WHERE name = 'version'", conn))
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("version", NpgsqlDbType.Double, version			));
					command.ExecuteNonQuery();
				}
#endregion
#region Unlock the database
				using(NpgsqlCommand command = new NpgsqlCommand("SELECT pg_advisory_unlock(0)", conn))
				{
					command.ExecuteNonQuery();
				}
#endregion

				conn.Close();
			}
		}
#endif
		public static NpgsqlParameter Parameter(string parameterName, NpgsqlDbType parameterType, object value)
		{
			if(value == null)
				return new NpgsqlParameter { ParameterName=parameterName, NpgsqlDbType=parameterType, Value=DBNull.Value	};
			else
				return new NpgsqlParameter { ParameterName=parameterName, NpgsqlDbType=parameterType, Value=value			};
		}
	}
}
#endif
