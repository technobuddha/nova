using Amazon;
using Amazon.DynamoDBv2;
using Amazon.DynamoDBv2.DataModel;
using Amazon.S3;
using Amazon.S3.Model;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators;
using Eliza.Nova.Common.NovaDataAccess;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Modules;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.IO;

namespace Eliza.Nova.Designer.NovaUtility
{
	class Program
	{
		#region Constants
		private readonly static string AWSEnvironmentName	= "engineering";
		private readonly static string AWSBucketName		= string.Format("promptmanager.{0}.elizacorp.com", AWSEnvironmentName);
		#endregion

		#region AWS
		public static	IAmazonS3		s3Client	= AWSClientFactory.CreateAmazonS3Client(ConfigurationManager.AppSettings["AWSAccessKey"], ConfigurationManager.AppSettings["AWSSecretKey"], Amazon.RegionEndpoint.USEast1);
		public static	IAmazonDynamoDB	dbClient	= AWSClientFactory.CreateAmazonDynamoDBClient(ConfigurationManager.AppSettings["AWSAccessKey"], ConfigurationManager.AppSettings["AWSSecretKey"], Amazon.RegionEndpoint.USEast1);
		public static	DynamoDBContext dbContext	= new DynamoDBContext(dbClient);
		#endregion

		class Choices
		{
			public const string CLEAR_RANDOM		= "CLEAR RANDOM";
			public const string CLEAR_ALL			= "CLEAR ALL";
			public const string RANDOM_APPLICATION	= "RANDOM APPLICATION";
			public const string TEST_APPLICATION	= "TEST APPLICATION";
			public const string BLANK_APPLICATION	= "BLANK APPLICATION";
			public const string REPAIR				= "REPAIR";
			public const string GENERATE			= "GENERATE";
            public const string DIFF                = "DIFF";
            public const string DEFINITIONS			= "DEFINITIONS";

		}

		#region Main
		static void Main(string[] argv)
		{
			for(;;)
			{
				Console.WriteLine("Please choose from the following options:"
									+ Environment.NewLine + Choices.CLEAR_RANDOM
									+ Environment.NewLine + Choices.CLEAR_ALL
									+ Environment.NewLine + Choices.RANDOM_APPLICATION
									+ Environment.NewLine + Choices.TEST_APPLICATION
									+ Environment.NewLine + Choices.BLANK_APPLICATION
									+ Environment.NewLine + Choices.GENERATE
                                    + Environment.NewLine + Choices.DIFF
                                    + Environment.NewLine
									);

				Console.WriteLine();
				Console.Write(string.Format("[{0}] : ", AWSEnvironmentName));

				string	input	= Console.ReadLine();
				string	choice	= input.ToUpper();
				if(choice == "")
				{
					return;
				}

				#region CLEAR
				else
				if (choice == Choices.CLEAR_RANDOM)
				{
					using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM applications WHERE israndom = true", conn))
						{
							c.ExecuteNonQuery();
						}
						using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM modules WHERE israndom = true", conn))
						{
							c.ExecuteNonQuery();
						}
						conn.Close();
					}
				}
				else
				if (choice == Choices.CLEAR_ALL)
				{
					using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM applications", conn))
						{
							c.ExecuteNonQuery();
						}
						using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM modules", conn))
						{
							c.ExecuteNonQuery();
						}
						using(NpgsqlCommand c = new NpgsqlCommand("DELETE FROM directory WHERE id > 1", conn))
						{
							c.ExecuteNonQuery();
						}

						using(NpgsqlCommand c = new NpgsqlCommand("SELECT setval('applications_id_seq', 1, false)", conn))
						{
							c.ExecuteNonQuery();
						}

						using(NpgsqlCommand c = new NpgsqlCommand("SELECT setval('modules_id_seq', 1, false)", conn))
						{
							c.ExecuteNonQuery();
						}
						using(NpgsqlCommand c = new NpgsqlCommand("SELECT setval('directory_id_seq', 1, true)", conn))
						{
							c.ExecuteNonQuery();
						}
						conn.Close();
					}
				}
				else
				#endregion

				#region APPLICATIONS

				//if(choice.StartsWith(Choices.RANDOM_APPLICATION))
				//{
				//	SpeechApplication	speech	 = Builder.PopulateSpeechApplication(Builder.RandomSpeechApplication());

				//	speech.Save();
				//	speech.SaveModules();
				//}
				//else
				//if(choice.StartsWith(Choices.TEST_APPLICATION))
				//{
				//	SpeechApplication			app					= TestApplicationBuilder.CreateSpeechApplication();

				//	app.Save();
				//	app.SaveModules();
				//}
				//else
				if(choice.StartsWith("BLANK APPLICATION"))
				{
					SpeechApplication app	= new SpeechApplication(new ApplicationModuleResolver());
					app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

					app.ApplicationId		= ApplicationDataAccess.NextId();
					app.Name		= "Blank";
					app.IsRandom			= true;
					ApplicationDataAccess.Save(app);

					FlowModule fm			= new FlowModule(ModuleDataAccess.NextId());
					fm.ApplicationId		= app.ApplicationId;
					fm.Name			= "Flow Module";
					fm.IsRandom				= true;
					ModuleDataAccess.Save(fm);

					app.Flow.Module			= fm;

					InboundModule im		= new InboundModule(ModuleDataAccess.NextId());
					im.ApplicationId		= app.ApplicationId;
					im.Name			= "Inbound Module";
					im.IsRandom				= true;
					ModuleDataAccess.Save(im);

					app.Inbound.Module		= im;

					OutboundModule om		= new OutboundModule(ModuleDataAccess.NextId());
					om.ApplicationId		= app.ApplicationId;
					om.Name			= "Outbound Module";
					om.IsRandom				= true;
					ModuleDataAccess.Save(om);

					app.Outbound.Module		= om;

					ApplicationDataAccess.Save(app);

				}
#endregion

#region Upgrade / REPAIR
#if UPGRADING
				else
				if(choice.Equals("UPGRADE"))
				{
					using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand("SELECT json, id, directoryid FROM applications", conn))
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									Application		application	= BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0));
									application.ApplicationId	= reader.GetInt32(1);
									application.DirectoryId		= reader.GetInt32(2);

									if(application is EmailApplication)
										new UPGRADEEmailApplication(application as EmailApplication).Save();
									else
									if(application is MultimodalApplication)
										new UPGRADEMultimodalApplication(application as MultimodalApplication).Save();
									else
									if(application is SmsApplication)
										new UPGRADESmsApplication(application as SmsApplication).Save();
									else
									if(application is SpeechApplication)
										new UPGRADESpeechApplication(application as SpeechApplication).Save();
									else
										throw new Exception(string.Format("Application '{0}' ({1}) type not recognized", application.Name, application.ApplicationId));
								}
								reader.Close();
							}
						}

						using(NpgsqlCommand command = new NpgsqlCommand("SELECT json FROM modules", conn))
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									Module	module	= BasicSerializer.DeserializeFromJson<Module>(reader.GetString(0));

									if(module is FlowModule)
										new UPGRADEFlowModule(module as FlowModule).Save();
									else
									if(module is InboundModule)
										new UPGRADEInboundModule(module as InboundModule).Save();
									else
									if(module is OutboundModule)
										new UPGRADEOutboundModule(module as OutboundModule).Save();
									else
									if(module is SpeechModule)
										new UPGRADESpeechModule(module as SpeechModule).Save();
									else
									if(module is SmsModule)
										new UPGRADESmsModule(module as SmsModule).Save();
									else
									if(module is EmailModule)
										new UPGRADEEmailModule(module as EmailModule).Save();
									else
										throw new Exception(string.Format("Module '{0}' ({1}) is of an unknown type", module.Name, module.ModuleId));
								}
								reader.Close();
							}
						}
						conn.Close();
					}
				}
#else
				else
				if(choice.Equals(Choices.REPAIR))
				{
					ApplicationDataAccess.Visit
					(	(int programID, Application application) =>
						{
							application.Visit
							(	reference: (IModuleReference mr)=>
								{	if(ModuleDataAccess.Load(mr.Reference)  == null)
									{
										Module	module;

										switch(mr.Type)
										{
											case "flowModule":			module = new FlowModule(mr.Reference);		break;
											case "inboundModule":		module = new InboundModule(mr.Reference);	break;
											case "outboundModule":		module = new OutboundModule(mr.Reference);	break;
											case "smsModule":			module = new SmsModule(mr.Reference);		break;
											case "emailModule":			module = new EmailModule(mr.Reference);		break;
											case "speechModule":
											default:					module = new SpeechModule(mr.Reference);	break;
										}

										module.Name				= mr.Name ?? "Unknown Module";

										module.ApplicationId	= application.ApplicationId;
										mr.SetReference(module.ModuleId, module.Name, module.Type);
										ModuleDataAccess.Save(module);

										Console.WriteLine(string.Format("{0} {1} was null", application.Name, module.Name));
									}
								}
							);

							application.RebuildLabelsAndDefinitions();
							ApplicationDataAccess.Save(application, true);
#if JC
							ApplicationSaveModulesFactory.Create(application).SaveModules();
#endif

						}
					);
				}
#endif
#endregion
#region DEFINITIONS
				else
				if (choice.Equals(Choices.DEFINITIONS))
				{
					List<string> dead	= new List<string>
					{
						"boy/girl",
						"de él/de ella",
						"él/ella",
						"él/su",
						"hombre/mujer",
						"male/female",
						"man/woman",
						"masculino/femenino",
						"mr./ms.",
						"niño/chica",
						"sr./sra.",
						"un buen día/una buena tarde",
						"user populationsubtype",
						"user populationtype",
						"system messagecount",
					};

					using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand("SELECT json FROM applications", conn))
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									Application						application	= BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0));
									Dictionary<string, Definition>	definitions	= Application.GetStandardDefinitions(application.ApplicationType);

									foreach(string key in definitions.Keys)
									{
										if(key != "user lineofbusiness" && key != "greeting")
										{
											if(application.Definitions.ContainsKey(key))
												application.Definitions[key] = definitions[key];
											else
												application.Definitions.Add(key, definitions[key]);
										}
									}

									foreach(string key in dead)
										application.Definitions.Remove(key);

									ApplicationDataAccess.Save(application);

								}
								reader.Close();
							}
						}
					}
				}
#endregion
#region UNBIND
				else
				if(choice.Equals("UNBIND"))
				{
					using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand("SELECT json FROM applications", conn))
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									Application						application	= BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0));

									if(application is FlowApplication)
									{
										FlowApplication fa = application as FlowApplication;

										fa.Unbind();

										ApplicationDataAccess.Save(fa, true);
#if JC
										ApplicationSaveModulesFactory.Create(fa).SaveModules();
#endif

									}
								}
								reader.Close();
							}
						}
					}
				}
#endregion
#region GENERATE
				else
				if(choice.Equals(Choices.GENERATE))
				{

					Console.WriteLine("Program Name?");
					string folder = Console.ReadLine();

					Console.WriteLine("App Name?");
					String app = Console.ReadLine();

					Console.WriteLine("Where to save?");
					String dir = Console.ReadLine();

					string sql = String.Format(@"select json from applications where upper(name) like upper('{0}') and programid in (select id from programs where upper(name) like upper('{1}'))", app, folder);

					using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
					{
						using (NpgsqlCommand command = new NpgsqlCommand(sql, conn))
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									SpeechApplication		application	= BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0)) as SpeechApplication;

									CodeGenerator			cg			= new CodeGenerator(application);

									try
									{
										cg.GenerateSpeechApplication(Path.Combine(dir, application.Name), true, true);
									}
									catch(Exception e)
									{
										Console.WriteLine("Exception generating code:");
										Console.WriteLine(e.ToString());
									}
								}
								reader.Close();
							}
						}
						conn.Close();
					}
				}
				else
				if(choice.Equals("PHIL"))
				{
					using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
					{
						using (NpgsqlCommand command = new NpgsqlCommand("select json from applications where id = 159", conn))//164
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									SpeechApplication		application	= BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0)) as SpeechApplication;

									CodeGenerator			cg			= new CodeGenerator(application);

									try
									{
										cg.GenerateSpeechApplication(@"C:\Users\Phill\Desktop\Export", true, true);
									}
									catch(Exception e)
									{
										Console.WriteLine("Exception generating code:");
										Console.WriteLine(e.ToString());
									}
								}
								reader.Close();
							}
						}
						conn.Close();
					}
				}
                #endregion

                #region DIFF
                else
                if (choice.Equals(Choices.DIFF))
                {

                    Application application1 = null;
                    Application application2 = null;

                    Console.WriteLine("First Program's Name?");
                    string folderName1 = Console.ReadLine();

                    Console.WriteLine("First App's Name?");
                    String appName1 = Console.ReadLine();

                    Console.WriteLine("Second Program's Name?");
                    string folderName2 = Console.ReadLine();

                    Console.WriteLine("Second App's Name?");
                    String appName2 = Console.ReadLine();

                    string sql1 = String.Format(@"select json from applications where upper(name) like upper('{0}') and programid in (select id from programs where upper(name) like upper('{1}'))", appName1, folderName1);
                    string sql2 = String.Format(@"select json from applications where upper(name) like upper('{0}') and programid in (select id from programs where upper(name) like upper('{1}'))", appName2, folderName2);

                    using (NpgsqlConnection conn = PostgreSQLClient.Connect())
                    {
                        using (NpgsqlCommand command = new NpgsqlCommand(sql1, conn))
                        {
                            using (NpgsqlDataReader reader = command.ExecuteReader())
                            {
                                while (reader.Read())
                                {
                                    application1 = BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0));
                                }
                                reader.Close();
                            }
                        }

                        using (NpgsqlCommand command = new NpgsqlCommand(sql2, conn))
                        {
                            using (NpgsqlDataReader reader = command.ExecuteReader())
                            {
                                while (reader.Read())
                                {
                                    application2 = BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0));
                                }
                                reader.Close();
                            }
                        }

                        conn.Close();
                    }

                    if(application1!=null && application2!=null)
                    {
                        application1.Resolve(new ApplicationModuleResolver());
                        application2.Resolve(new ApplicationModuleResolver());
                        ComparePOC comp = new ComparePOC();
                        comp.Comapre(application1, application2);
                    }
                }
                #endregion

                #region ORPHANS
                else
                if (choice.Equals("ORPHANS"))
				{
					List<int>	moduleIDs	= new List<int>();
					List<int>	orphans		= new List<int>();

					using(NpgsqlConnection	conn		= PostgreSQLClient.Connect())
					{
						using(NpgsqlCommand command = new NpgsqlCommand("SELECT json, id, programid FROM applications", conn))
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									Application		application	= BasicSerializer.DeserializeFromJson<Application>(reader.GetString(0));

									foreach(IModuleReference reference in application.AllModules)
										moduleIDs.Add(reference.Reference);
								}
								reader.Close();
							}
						}

						using(NpgsqlCommand command = new NpgsqlCommand("SELECT id, name FROM modules", conn))
						{
							using(NpgsqlDataReader reader = command.ExecuteReader())
							{
								while(reader.Read())
								{
									int	id	= reader.GetInt32(0);

									if(!moduleIDs.Contains(id))
									{
										orphans.Add(id);
										Console.WriteLine(string.Format("{0}: {1}", id, reader.GetString(1)));
									}
								}
								reader.Close();
							}
						}

						foreach(int id in orphans)
						{
							using(NpgsqlCommand command = new NpgsqlCommand("DELETE FROM modules WHERE id = :id", conn))
							{
								command.Parameters.Add(new NpgsqlParameter { ParameterName="id",		NpgsqlDbType=NpgsqlDbType.Integer,	Value=id				});

								command.ExecuteNonQuery();
							}
						}
					}
				}
#endregion
#region S3 Buckets
				else
				if(choice == "CREATE BUCKET")
				{
					PutBucketRequest pbr = new PutBucketRequest();
					pbr.BucketName	= "prompts.engineering.elizacorp.com";
					//pbr.BucketName		= "sputnik.elizacorp.com";
					pbr.BucketRegion = S3Region.US;
					pbr.BucketRegionName = "us-east-1";
					pbr.CannedACL = S3CannedACL.PublicRead;
					s3Client.PutBucket(pbr);
				}
				else
				if(choice == "DELETE BUCKET")
				{
					DeleteBucketRequest dbr = new DeleteBucketRequest();
					dbr.BucketName	= "prompts.engineering.elizacorp.com";
					s3Client.DeleteBucket(dbr);
				}
#endregion

#if DynamoDB
				//#region AUDIOPROMPTS
				else
				if (choice == "CREATE AUDIOPROMPTS")
				{
					List<KeySchemaElement> keys = new List<KeySchemaElement>();
					keys.Add(new KeySchemaElement{ AttributeName = "Name", KeyType="HASH" });

					List<AttributeDefinition> attributeDefinitions= new List<AttributeDefinition>();
					attributeDefinitions.Add(new AttributeDefinition{ AttributeName = "Name", AttributeType="S" });

					var response = dbClient.CreateTable
					(	new CreateTableRequest
						{
							TableName				= "AudioPrompts",
							KeySchema				= keys,
							AttributeDefinitions	= attributeDefinitions,
							ProvisionedThroughput	= new ProvisionedThroughput
							{
								ReadCapacityUnits	= 5000,
								WriteCapacityUnits	= 5,
							}
						}
					);

					WaitUntilTableReady("AudioPrompts");
				}
				else
				if(choice == "DROP AUDIOPROMPTS")
				{
					var response = dbClient.DeleteTable
					(	new DeleteTableRequest
						{
							TableName				= "AudioPrompts"
						}
					);

					WaitUntilTableNotFound("AudioPrompts");
				}
				else
				if(choice == "UPDATE AUDIOPROMPTS")
				{
					var response = dbClient.UpdateTable
					(	new UpdateTableRequest
						{
							TableName				= "AudioPrompts",

							ProvisionedThroughput	= new ProvisionedThroughput
							{
								ReadCapacityUnits	= 5000,
								WriteCapacityUnits	= 5,

							}
						}
					);

					WaitUntilTableReady("AudioPrompts");
				}
				else
				if(choice == "CLEAR AUDIOPROMPTS")
				{
					foreach(AudioPrompt prompt in dbContext.Scan<AudioPrompt>())
					{
						Console.WriteLine(prompt.Name);
						dbContext.Delete<AudioPrompt>(prompt.Name);
					}
				}
				//#endregion

				//#region GENDERS
				else
				if (choice == "CREATE GENDERS")
				{
					List<KeySchemaElement> keys = new List<KeySchemaElement>();
					keys.Add(new KeySchemaElement{ AttributeName = "Name", KeyType="HASH" });

					List<AttributeDefinition> attributeDefinitions= new List<AttributeDefinition>();
					attributeDefinitions.Add(new AttributeDefinition{ AttributeName = "Name", AttributeType="S" });

					var response = dbClient.CreateTable
					(	new CreateTableRequest
						{
							TableName				= "Genders",
							KeySchema				= keys,
							AttributeDefinitions	= attributeDefinitions,
							ProvisionedThroughput	= new ProvisionedThroughput
							{
								ReadCapacityUnits	= 1,
								WriteCapacityUnits	= 1,
							}
						}
					);

					WaitUntilTableReady("Genders");
				}
				else
				if(choice == "CLEAR GENDERS")
				{
					foreach(Gender gender in dbContext.Scan<Gender>())
					{
						Console.WriteLine(gender.Name);
						dbContext.Delete<Gender>(gender.Name);
					}
				}
				else
				if(choice == "DROP GENDERS")
				{
					var response = dbClient.DeleteTable
					(	new DeleteTableRequest
						{
							TableName				= "Genders"
						}
					);

					WaitUntilTableNotFound("Genders");
				}
				//#endregion

				//#region LANGUAGES
				else
				if(choice == "CREATE LANGUAGES")
				{
					List<KeySchemaElement> keys = new List<KeySchemaElement>();
					keys.Add(new KeySchemaElement{ AttributeName = "Name", KeyType="HASH" });

					List<AttributeDefinition> attributeDefinitions= new List<AttributeDefinition>();
					attributeDefinitions.Add(new AttributeDefinition{ AttributeName = "Name", AttributeType="S" });

					var response = dbClient.CreateTable
					(	new CreateTableRequest
						{
							TableName				= "Languages",
							KeySchema				= keys,
							AttributeDefinitions	= attributeDefinitions,
							ProvisionedThroughput	= new ProvisionedThroughput
							{
								ReadCapacityUnits	= 1,
								WriteCapacityUnits	= 1,
							}
						}
					);

					WaitUntilTableReady("Languages");
				}
				else
				if(choice == "CLEAR LANGUAGES")
				{
					foreach(Language language in dbContext.Scan<Language>())
					{
						Console.WriteLine(language.Name);
						dbContext.Delete<Language>(language.Name);
					}
				}
				else
				if(choice == "DROP LANGUAGES")
				{
					var response = dbClient.DeleteTable
					(	new DeleteTableRequest
						{
							TableName				= "Languages"
						}
					);

					WaitUntilTableNotFound("Languages");
				}
				//#endregion

				//#region VOICETALENTS
				else
				if(choice == "CREATE VOICETALENTS")
				{
					List<KeySchemaElement> keys = new List<KeySchemaElement>();
					keys.Add(new KeySchemaElement{ AttributeName = "Name", KeyType="HASH" });

					List<AttributeDefinition> attributeDefinitions= new List<AttributeDefinition>();
					attributeDefinitions.Add(new AttributeDefinition{ AttributeName = "Name", AttributeType="S" });

					var response = dbClient.CreateTable
					(	new CreateTableRequest
						{
							TableName				= "VoiceTalents",
							KeySchema				= keys,
							AttributeDefinitions	= attributeDefinitions,
							ProvisionedThroughput	= new ProvisionedThroughput
							{
								ReadCapacityUnits	= 1,
								WriteCapacityUnits	= 1,
							}
						}
					);

					WaitUntilTableReady("VoiceTalents");
				}
				else
				if(choice == "CLEAR VOICETALENTS")
				{
					var	error = true;
					while(error)
					{
						try
						{
							foreach(VoiceTalent voiceTalent in dbContext.Scan<VoiceTalent>())
							{
								Console.WriteLine(voiceTalent.Name);
								dbContext.Delete<Gender>(voiceTalent.Name);
							}
							error = false;
						}
						catch(Exception ex)
						{
							Console.WriteLine(ex.Message);
							error = true;
						}
					}
				}
				else
				if(choice == "DROP VOICETALENTS")
				{
					var response = dbClient.DeleteTable
					(	new DeleteTableRequest
						{
							TableName				= "VoiceTalents"
						}
					);

					WaitUntilTableNotFound("VoiceTalents");
				}
				//#endregion

				//#region GRAMMARDEFINITIONS
				else
				if(choice == "CREATE GRAMMARDEFINITIONS")
				{
					List<KeySchemaElement> keys = new List<KeySchemaElement>();
					keys.Add(new KeySchemaElement{ AttributeName = "Name", KeyType="HASH" });

					List<AttributeDefinition> attributeDefinitions= new List<AttributeDefinition>();
					attributeDefinitions.Add(new AttributeDefinition{ AttributeName = "Name", AttributeType="S" });

					var response = dbClient.CreateTable
					(	new CreateTableRequest
						{
							TableName				= "GrammarDefinitions",
							KeySchema				= keys,
							AttributeDefinitions	= attributeDefinitions,
							ProvisionedThroughput	= new ProvisionedThroughput
							{
								ReadCapacityUnits	= 1,
								WriteCapacityUnits	= 1,

							}
						}
					);

					WaitUntilTableReady("GrammarDefinitions");
				}
				else
				if(choice == "DROP GRAMMARDEFINITIONS")
				{
					var response = dbClient.DeleteTable
					(	new DeleteTableRequest
						{
							TableName				= "GrammarDefinitions"
						}
					);

					WaitUntilTableNotFound("GrammarDefinitions");
				}
				//#endregion
#endif

				else
					Console.WriteLine("\r\nPlease enter a valid command\r\n");
			}
		}
#endregion

		//-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------//

#if DynamoDB
#region DynamicDB Methods
		private static void WaitUntilTableReady(string tableName)
		{
			WaitUntil(tableName, "ACTIVE");
		}

		private static void WaitUntilTableNotFound(string tableName)
		{
			WaitUntil(tableName, "NOT FOUND");
		}

		private static void WaitUntil(string tableName, string desiredState)
		{
			string status = null;
			// Let us wait until table is created. Call DescribeTable.
			do
			{
				Thread.Sleep(5000); // Wait 5 seconds.
				try
				{
					DescribeTableResponse res = dbClient.DescribeTable
					(	new DescribeTableRequest
						{
							TableName = tableName
						}
					);

					Console.WriteLine("Table name: {0}, status: {1}", res.Table.TableName, res.Table.TableStatus);
					status = res.Table.TableStatus;
				}
				catch (ResourceNotFoundException)
				{
					Console.WriteLine("Table name: {0}, status: NOT FOUND", tableName);
					status = "NOT FOUND";
				}
			}while (status != desiredState);
		}
#endregion
#endif
	}
}

