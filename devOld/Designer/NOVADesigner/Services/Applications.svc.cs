using Eliza.CloudX.Auth.AccessProvider;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators;
using Eliza.Nova.Common.NovaContentTransformationsLib.Reports;
using Eliza.Nova.Common.NovaContentTransformationsLib.Visitors;
using Eliza.Nova.Common.NovaDataAccess;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.AudioPrompts;
using Eliza.Nova.Common.NovaDataAccess.Languages;
using Eliza.Nova.Common.NovaDataAccess.Modules;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
using Eliza.Nova.Common.Publishing;
using Eliza.Nova.Common.SalesforceIntegration;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;
using Eliza.Nova.Common.NovaContentTransformationsLib.Prompts;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	[ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Applications
	{
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message Load(int id)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	ApplicationDataAccess.LoadJSON(id),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public int NextID()
		{
			return ApplicationDataAccess.NextId();
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Save(string applicationJSON, List<string> moduleJSON)
		{
			IModuleResolver moduleResolver = new ApplicationModuleResolver();

			Application	newApplication = BasicSerializer.DeserializeFromJson<Application>(applicationJSON);
			IAccessProvider accessProvider = AccessProviderManager.Provider;
			newApplication.LastModified = DateTime.UtcNow;
			newApplication.LastModifiedUser = accessProvider.GetDisplayName(accessProvider.ActiveMembershipProviderKey());
			List<Module> modules = new List<Module>();
			foreach(string json in moduleJSON)
			{
				Module	module		= BasicSerializer.DeserializeFromJson<Module>(json);

				if(newApplication is SpeechApplication)
				{
					SpeechApplication	speechApplication	= newApplication as SpeechApplication;
					if(module is FlowModule)
						speechApplication.Flow.Module					= module as FlowModule;
					else
					if(module is InboundModule)
						speechApplication.Inbound.Module				= module as InboundModule;
					else
					if(module is OutboundModule)
						speechApplication.Outbound.Module				= module as OutboundModule;
					else
					if(module is SpeechModule)
					{
						for(int i = 0; i < speechApplication.Modules.Count; ++i)
						{
							if(speechApplication.Modules[i].Reference == module.ModuleId)
							{
								speechApplication.Modules.RemoveAt(i);
								break;
							}
						}
						speechApplication.Modules.Add(new ModuleReference<SpeechModule>(module as SpeechModule, moduleResolver));
					}
				}
				else
				if(newApplication is SmsApplication)
				{
					SmsApplication	speechApplication	= newApplication as SmsApplication;
					if(module is FlowModule)
						speechApplication.Flow.Module					= module as FlowModule;
					else
					if(module is SmsModule)
					{
						for(int i = 0; i < speechApplication.Modules.Count; ++i)
						{
							if(speechApplication.Modules[i].Reference == module.ModuleId)
							{
								speechApplication.Modules.RemoveAt(i);
								break;
							}
						}
						speechApplication.Modules.Add(new ModuleReference<SmsModule>(module as SmsModule, moduleResolver));
					}
				}
				else
				if (newApplication is EmailApplication)
				{
					EmailApplication emailApplication = newApplication as EmailApplication;
					if (module is FlowModule)
						emailApplication.Flow.Module = module as FlowModule;
					else
					if (module is EmailModule)
					{
						for(int i = 0; i < emailApplication.Modules.Count; ++i)
						{
							if(emailApplication.Modules[i].Reference == module.ModuleId)
							{
								emailApplication.Modules.RemoveAt(i);
								break;
							}
						}
						emailApplication.Modules.Add(new ModuleReference<EmailModule>(module as EmailModule, moduleResolver));
					}
				}

				modules.Add(module);
			}

			ApplicationDataAccess.Save(newApplication);

			foreach(Module module in modules)
			{
				module.ApplicationId = newApplication.ApplicationId;
				module.LastModified = newApplication.LastModified;
				module.LastModifiedUser = newApplication.LastModifiedUser;
				// if a module is added, its created and createduser are null. Fix them
				if (module.Created == DateTime.MinValue)
				{
					module.Created = module.LastModified;
					module.CreatedUser = module.LastModifiedUser;
				}
				ModuleDataAccess.Save(module);
			}

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Application>(newApplication),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message New(string applicationType, int programID)
		{
			Application	application;

			switch(applicationType)
			{
				case		"speechApplication":	application	= new SpeechApplication(new ApplicationModuleResolver());	break;
				case		"smsApplication":		application	= new SmsApplication(new ApplicationModuleResolver());		break;
				case		"emailApplication":		application = new EmailApplication(new ApplicationModuleResolver());	break;
				default:	throw new Exception("Invalid application type");
			}

			IAccessProvider accessProvider = AccessProviderManager.Provider;
			application.Created = DateTime.UtcNow;
			application.CreatedUser = accessProvider.GetDisplayName(accessProvider.ActiveMembershipProviderKey());
			application.LastModified = application.Created;
			application.LastModifiedUser = application.CreatedUser;

			application.ProgramId		= programID;
			application.ApplicationId	= ApplicationDataAccess.NextId();
			application.Definitions.Append(Application.GetStandardDefinitions(applicationType));

			switch(applicationType)
			{
				case "speechApplication":
				{
					SpeechApplication	speech	= application as SpeechApplication;
					speech.Flow.Module			= new FlowModule( ModuleDataAccess.NextId(), speech.ApplicationId);
					speech.Outbound.Module		= new OutboundModule(ModuleDataAccess.NextId(), speech.ApplicationId);
					speech.Inbound.Module		= new InboundModule(ModuleDataAccess.NextId(), speech.ApplicationId);
					break;
				}

				case "smsApplication":
				{
					SmsApplication		sms		= application as SmsApplication;
					sms.Flow.Module				= new FlowModule(ModuleDataAccess.NextId(), sms.ApplicationId);
					break;
				}

				case "emailApplication":
				{
					EmailApplication email		= application as EmailApplication;
					email.Flow.Module			= new FlowModule(ModuleDataAccess.NextId(), email.ApplicationId);
					break;
				}
			}

			switch(applicationType)
			{
				case "speechApplication":	application.Name	= ApplicationDataAccess.UniqueName("New Speech Application",	programID);	break;
				case "smsApplication":		application.Name	= ApplicationDataAccess.UniqueName("New SMS Application",		programID);	break;
				case "emailApplication":	application.Name	= ApplicationDataAccess.UniqueName("New Email Application",	programID);	break;
			}

			foreach (var item in application.AllModules)
			{
				item.Module.Created = application.Created;
				item.Module.CreatedUser = application.CreatedUser;
				item.Module.LastModified = application.Created;
				item.Module.LastModifiedUser = application.CreatedUser;
			}

			ApplicationDataAccess.Save(application, true);
#if JC
			ApplicationSaveModulesFactory.Create(application).SaveModules();
#endif
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Application>(application),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Remove(int applicationID)
		{
			ApplicationDataAccess.Delete(applicationID);
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public bool CheckName(int programID, string applicationName, int applicationID)
		{
			return ApplicationDataAccess.CheckName(programID, applicationName, applicationID);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message Complete(int id)
		{

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<CompleteApplication>(new CompleteApplication(ApplicationDataAccess.Load(id, true))),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message GenerateRecordingList(int id, bool markAndAutoBind, string voiceTalentOverrides = "")
		{
			Application	application	= ApplicationDataAccess.Load(id, true);
			if(application == null)
				throw new KeyNotFoundException(string.Format("Application ID {0} not found.", id));
			else
			if(!(application is SpeechApplication))
				throw new InvalidOperationException("Recording list can only be generated for speech applications.");
			else
			{
				SpeechApplication	speech	= application as SpeechApplication;

				if(markAndAutoBind)
				{
					speech.Mark();
					PromptAutoBinder.AutoBind(speech);
					ApplicationDataAccess.Save(speech, true);
#if JC
					ApplicationSaveModulesFactory.Create(speech).SaveModules();
#endif
				}

				return WebOperationContext.Current.CreateTextResponse(BasicSerializer.SerializeToJson<RecordingList>(RecordingListGenerator.GenerateRecordingList(speech, markAndAutoBind, voiceTalentOverrides)), "application/json; charset=utf-8", Encoding.UTF8);
			}
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message ComponentRecordingList(string applicationJSON, string componentJSON, int moduleID, string moduleName, string voiceTalentName)
		{
			SpeechApplication	application	= BasicSerializer.DeserializeFromJson<SpeechApplication>(applicationJSON);
			ModuleComponent		component	= BasicSerializer.DeserializeFromJson<ModuleComponent>(componentJSON);
			RecordingList		rl			= new RecordingList();
			string				prefix;
			string				suffix;
			RecordingList.GeneratePrefixSuffix(application.Name, out prefix, out suffix);

			rl.Component(application, component, moduleID, moduleName, voiceTalentName, prefix, suffix);

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<RecordingList>(rl),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void PublishRecordingList(int id, string voiceTalentName, string report)
		{
			string	applicationName	= ApplicationDataAccess.Name(id);
			if(string.IsNullOrWhiteSpace(applicationName))
				throw new KeyNotFoundException(string.Format("Application ID {0} not found.", id));
			else
			{
				RecordingList.UploadReportToS3(applicationName, voiceTalentName, report);
			}
		}

		[OperationContract]
		[WebInvoke(Method = "POST", BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public Message GenerateSpeechAppOutput(int id, string outputDirectory, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			SpeechApplication application = ApplicationDataAccess.Load(id, true) as SpeechApplication;
			if (application == null)
				throw new KeyNotFoundException(string.Format("Application ID {0} not found.", id));

			CodeGenerator cg = new CodeGenerator(application);
			List<string> errors = cg.GenerateSpeechApplication(Path.Combine(outputDirectory, application.Name), continueIfMissingPrompts, continueIfMissingGrammars);

			return WebOperationContext.Current.CreateTextResponse(BasicSerializer.SerializeToJson<List<string>>(errors), "application/json; charset=utf-8", Encoding.UTF8 );
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void PropertiesChanged(int applicationID)
		{
			Application	application	= ApplicationDataAccess.Load(applicationID, true);

			if(application is SpeechApplication)
			{
				SpeechApplication	speech	= application as SpeechApplication;

				ApplicationPropertiesChanged(speech, speech.Inbound.Module);
				ApplicationPropertiesChanged(speech, speech.Outbound.Module);

				foreach(ModuleReference<SpeechModule> mrsm in speech.Modules)
					ApplicationPropertiesChanged(speech, mrsm.Module);
			}
			else
			if(application is SmsApplication)
			{
				SmsApplication		sms		= application as SmsApplication;

				foreach(ModuleReference<SmsModule> mrsm in sms.Modules)
					ApplicationPropertiesChanged(sms, mrsm.Module);
			}
			else
			if(application is EmailApplication)
			{
				EmailApplication	email	= application as EmailApplication;

				foreach(ModuleReference<EmailModule> mrem in email.Modules)
					ApplicationPropertiesChanged(email, mrem.Module);
			}
		}

		[OperationContract]
		[WebInvoke(Method = "POST", BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public Message ValidateSpeechAppForPackageGeneration(int id, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			SpeechApplication application = ApplicationDataAccess.Load(id, true) as SpeechApplication;
			if (application == null)
				throw new KeyNotFoundException(string.Format("Application ID {0} not found.", id));

			ReferencedModuleVisitor v = new ReferencedModuleVisitor(application);
			List<GoTo> gotos = v.GetReferencedModules();
			List<string> errors = CodeGeneratorValidator.ValidateApplication(application, continueIfMissingPrompts, continueIfMissingGrammars);

			return WebOperationContext.Current.CreateTextResponse(BasicSerializer.SerializeToJson<List<string>>(errors), "application/json; charset=utf-8", Encoding.UTF8);
		}

		[OperationContract]
		[WebInvoke(Method = "POST", BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public Message ValidateApplication(int applicationId, int versionId, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			SpeechApplication application = null;
			if (versionId == 0)
				application = ApplicationDataAccess.Load(applicationId, true) as SpeechApplication;
			else
			{
				AppVersion appVersion = AppVersionDataAccess.Load(versionId, false);
				application = appVersion.Application.Application as SpeechApplication;
			}

			if (application == null)
				throw new KeyNotFoundException(string.Format("Unable to get application with Version Id = {0} and  Application ID = {1}.", versionId, applicationId));

			ReferencedModuleVisitor v = new ReferencedModuleVisitor(application);
			List<GoTo> gotos = v.GetReferencedModules();
			List<string> errors = CodeGeneratorValidator.ValidateApplication(application, continueIfMissingPrompts, continueIfMissingGrammars);

			return WebOperationContext.Current.CreateTextResponse(BasicSerializer.SerializeToJson<List<string>>(errors), "application/json; charset=utf-8", Encoding.UTF8);
		}

		[OperationContract]
		[WebInvoke(Method = "POST", BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public Message Paste(int programID, string clipboard, bool unbind)
		{
			CompleteApplication ca			= BasicSerializer.DeserializeFromJson<CompleteApplication>(clipboard);
			Application			application	= ca.Application;
			application.ModuleResolver = new ApplicationModuleResolver();

			application.ProgramId		= programID;
			application.ApplicationId	= ApplicationDataAccess.NextId();
			application.Name			= ApplicationDataAccess.UniqueName(application.Name, programID);

			foreach(string language in application.Languages.ToArray())
			{
				if(LanguageDataAccess.Load(language) == null)
				{
					if(application.DefaultLanguage == language)
						application.DefaultLanguage	= null;

					application.Languages.Remove(language);

					foreach(Module module in ca.Modules.Values)
					{
						module.RemoveLanguage(language);
					}
				}
			}

			if(application is SpeechApplication)
			{
				SpeechApplication	sa	= application as SpeechApplication;

				foreach(string voiceTalent in sa.VoiceTalents.ToArray())
				{
					if(VoiceTalentDataAccess.Load(voiceTalent) == null)
					{
						sa.VoiceTalents.Remove(voiceTalent);
					}
				}
			}

			foreach(Module module in ca.Modules.Values)
			{
				module.ApplicationId	= application.ApplicationId;
				module.ModuleId			= ModuleDataAccess.NextId();
			}

			application.Visit
			(	reference:	(IModuleReference reference)=>
				{
					reference.Reference	= ca.Modules[reference.Reference].ModuleId;
				},
				module:		(Module module) =>
				{	module.Visit
					(	component:	(string language, ModuleComponent component) =>
						{
							component.ID	= Guid.NewGuid();

							if(component is GoTo)
							{
								GoTo	g = component as GoTo;

								if(g.Target != null)
									g.Target.Reference	= ca.Modules[g.Target.Reference].ModuleId;
							}
							else if(component is ModuleAction)
							{
								ModuleAction	g = component as ModuleAction;

								if(g.Target != null)
									g.Target.Reference	= ca.Modules[g.Target.Reference].ModuleId;
							}

							component.Visit
							(	promptList:	(PromptList promptList) =>
								{	if(unbind)
										promptList.Unbind();
								}
							);
						}
					);
				}
			);

			application.RebuildLabelsAndDefinitions();

			ApplicationDataAccess.Save(application, true);
#if JC
			ApplicationSaveModulesFactory.Create(application).SaveModules();
#endif
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson(new { id= application.ApplicationId, name= application.Name } ),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}


		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public string UniqueName(string baseName, int programID)
		{
			return ApplicationDataAccess.UniqueName(baseName, programID);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message UniqueNames()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<string>>(ApplicationDataAccess.UniqueNames()),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method = "POST", ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public string OutreachExistsInSalesforce(int outreachId, int programId)
		{
			return Outreaches.OutreachExistsInSalesforce(outreachId, programId);
		}

		[OperationContract]
		[WebInvoke(Method = "POST", ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public bool ApplicationContainsComponent(int applicationId, string componentId)
		{
			bool containsComponent = false;

			SpeechApplication application = null;
				application = ApplicationDataAccess.Load(applicationId, true) as SpeechApplication;

			if (application == null)
				throw new KeyNotFoundException(string.Format("Unable to get application with ID = {1}.", applicationId));

			ReferencedModuleVisitor v = new ReferencedModuleVisitor(application);
			List<GoTo> gotos = v.GetReferencedModules();
			for ( int i = 0; (i < gotos.Count) && (containsComponent == false); i++)
			{
				Dictionary<string, List<ModuleComponent>> componentsByLanguages = gotos[i].Target.Module.AllComponents;
				foreach(List<ModuleComponent> components in componentsByLanguages.Values)
				{
					foreach(ModuleComponent component in components)
					{
						if (String.Compare(component.ID.ToString(), componentId, true) == 0)
						{
							containsComponent = true;
							break;
						}
					}
					if (containsComponent == true)
						break;
				}
			}
			return containsComponent;
		}

		[OperationContract]
		[WebInvoke(Method = "POST", ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public Message PublishApplication(int applicationId, int versionId)
		{
			//  ApplicationPublisher publisher = PublisherFactory.Create(applicationId, versionId);
			//  publisher.Publish();
			string username = AccessProviderManager.Provider.GetDomainName(AccessProviderManager.Provider.ActiveMembershipProviderKey());

			EmailApplicationPublisher emailappPublisher = new EmailApplicationPublisher();
			string error = emailappPublisher.Publish(username, applicationId, versionId);
			return WebOperationContext.Current.CreateTextResponse(BasicSerializer.SerializeToJson<string>(error), "application/json; charset=utf-8", Encoding.UTF8);
		}

		protected static void ApplicationPropertiesChanged(Application application, Module module)
		{
			if ((application is SmsApplication) && (module is SmsModule))
			{
				SmsModule smsModule = module as SmsModule;
				foreach (string lang in new List<string>(smsModule.Components.Keys))
				{
					if (!application.Languages.Contains(lang))
						smsModule.Components.Remove(lang);
				}
				ModuleDataAccess.Save(module);
			}
			else if (application is EmailApplication)
			{
				ModuleDataAccess.Save(module);
			}
			else if ((application is SpeechApplication) && (module is VoiceModule))
			{
				VoiceModule voiceModule = module as VoiceModule;
				SpeechApplication speechApplication = application as SpeechApplication;
				foreach (string lang in new List<string>(voiceModule.Components.Keys))
				{
					if (!speechApplication.Languages.Contains(lang))
						voiceModule.Components.Remove(lang);
				}

				foreach (string vt in new List<string>(voiceModule.VoiceTalents.Values))
				{
					if (!speechApplication.VoiceTalents.Contains(vt))
						voiceModule.VoiceTalents.Remove(vt);
				}

				foreach (string lang in speechApplication.Languages)
				{
					if (!voiceModule.VoiceTalents.ContainsKey(lang) || string.IsNullOrWhiteSpace(voiceModule.VoiceTalents[lang]))
					{
						IEnumerable<string> avts = speechApplication.VoiceTalents.Where(name => { VoiceTalent vt = VoiceTalentDataAccess.Load(name); return vt != null && vt.Language == lang; });

						if (avts.Count() == 1)
							voiceModule.VoiceTalents[lang] = avts.Single();
					}
				}

				speechApplication.Visit
				(module: (Module visitedModule) =>
				{
					visitedModule.Visit
				(component: (string language, ModuleComponent component) =>
				{
					component.Visit
				(promptList: (PromptList promptList) =>
				{
					promptList.Visit
						(prompt: (Prompt p) =>
						{
							if (p is MarkedPromptBindable)
							{
								MarkedPromptBindable mpb = p as MarkedPromptBindable;

								foreach (PromptBinding pb in mpb.Bindings.Values)
								{
									if (pb.BoundAudioPrompt != null)
									{
										AudioPrompt ap = AudioPromptDataAccess.Load(pb.BoundAudioPrompt);

										if (ap != null)
										{
											if (!speechApplication.VoiceTalents.Contains(AudioPromptDataAccess.Load(pb.BoundAudioPrompt).VoiceTalent))
												pb.BoundAudioPrompt = null;
										}
									}
								}
							}
						}
						);
				}
				);
				}
				);
				}
				);

				ModuleDataAccess.Save(module);
			}
		}
	}
}
