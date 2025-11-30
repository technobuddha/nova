using Eliza.CloudX.AmazonWebServices.AwsDataAccess;
using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications.Reports;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Languages;
using Eliza.Nova.Common.NovaDataAccess.Modules;
using Eliza.Nova.Common.NovaDataAccess.Programs;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Reports
{
	[JsonObject(MemberSerialization.OptIn)]
	public class RecordingList
	{
		#region Constructors
		public	RecordingList(bool refresh = false, string voiceTalentOverrides = "")
		{
			this.Summary	= new Dictionary<int, RecordingListSummary>();
			this.Output		= new Dictionary<string, StringBuilder>();
			this.Reports	= new Dictionary<string, string>();
			this.Errors		= new List<string>();
			this.Refresh	= refresh;
			this.Files		= new List<string>();
			VoiceTalentOverrides = voiceTalentOverrides;
		}
		#endregion

		#region Properties
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<int, RecordingListSummary>			Summary			{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, string>						Reports			{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	List<string>									Errors			{ get; set; }

		[JsonProperty]
		public	bool											Refresh			{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	string											Severity		{ get; set; }

		[JsonIgnore]
		private  Dictionary<string, StringBuilder>				Output			{ get; set; }

		[JsonIgnore]
		private  List<string>									Files			{ get; set; }

		[JsonIgnore]
		private string VoiceTalentOverrides { get; set; }
		#endregion

		#region Methods
		public	void	Process(SpeechApplication speech)
		{
			#region validate all definitions
			foreach(Definition definition in speech.Definitions.Values)
			{
				if(definition is Alternation)
				{
					Alternation	alternation	= definition as Alternation;

					if(string.IsNullOrWhiteSpace(alternation.VariableName))
						this.Errors.Add(string.Format("Definition '{0}': Variable Name is required.", definition.Name));
					else
					{
						if(speech.Definitions.ContainsKey(alternation.VariableName.ToLower()))
						{
							Definition	lookup	= speech.Definitions[alternation.VariableName.ToLower()];
							if(lookup is Variable)
							{
								Variable	variable	= lookup as Variable;

								if(variable.ValueOptions != null)
								{
									foreach(string option in variable.ValueOptions)
									{
										if(!alternation.Mappings.ContainsKey(option) || string.IsNullOrWhiteSpace(alternation.Mappings[option]))
										{
											this.Errors.Add(string.Format("Definition '{0}': Mappings are incomplete", definition.Name));
											break;
										}
									}
								}
							}
							else
								this.Errors.Add(string.Format("Definition '{0}': variable Name {1} is not of type Variable.", definition.Name, alternation.VariableName));
						}
						else
							this.Errors.Add(string.Format("Definition '{0}': '{1}' does not exist.", definition.Name, alternation.VariableName));
					}
				}
				else
				if(definition is Constant)
				{
					Constant	constant	= definition as Constant;

					if(string.IsNullOrWhiteSpace(constant.Value))
						this.Errors.Add(string.Format("Definition '{0}': Value is required.", definition.Name));
				}
				else
				if(definition is Parameter)
				{
					Parameter	parameter	= definition as Parameter;

					if(parameter.SpokenAs == SpokenAs.UNKNOWN)
						this.Errors.Add(string.Format("Definition '{0}': Spoken As is required.", definition.Name));
				}
				else
				if(definition is Variable)
				{
					Variable	variable	= definition as Variable;

					if(variable.ValueOptions == null || variable.ValueOptions.Count == 0)
						this.Errors.Add(string.Format("Definition '{0}': Must have at least one option.", definition.Name));
				}
			}
			#endregion
			#region Insure application voice talents are valid
			foreach(string voiceTalentName in speech.VoiceTalents.ToArray())
			{
				if(VoiceTalentDataAccess.Load(voiceTalentName) == null)
				{
					speech.VoiceTalents.Remove(voiceTalentName);
					this.Refresh	= true;
				}
			}

			#endregion
			#region Insure all languages are valid, and a voice talent is assigned to each one.
			foreach(string languageCode in speech.Languages.ToArray())
			{
				Language	language	= LanguageDataAccess.Load(languageCode);

				if(language != null)
				{
					bool	voiceTalentFound	= false;
					foreach(string voiceTalentName in speech.VoiceTalents)
					{
						VoiceTalent	voiceTalent	= VoiceTalentDataAccess.Load(voiceTalentName);
						if(voiceTalent != null && voiceTalent.Language == languageCode)
						{
							voiceTalentFound = true;
							break;
						}
					}

					if(!voiceTalentFound)
						this.Errors.Add(string.Format("No Voice Talent Assigned to Language '{0}'.", language.Name));
				}
				else
				{
					speech.Languages.Remove(languageCode);
					this.Refresh	= true;
				}
			}
			#endregion
			#region Insure that all module references exist
			if(speech.Flow.Module == null)
			{
				speech.Flow.Module						= new FlowModule(ModuleDataAccess.NextId());
				speech.Flow.Module.ApplicationId		= speech.ApplicationId;
				this.Refresh								= true;
			}
			if(speech.Inbound.Module == null)
			{
				speech.Inbound.Module					= new InboundModule(ModuleDataAccess.NextId());
				speech.Inbound.Module.ApplicationId	= speech.ApplicationId;
				this.Refresh								= true;
			}
			if(speech.Outbound.Module == null)
			{
				speech.Outbound.Module					= new OutboundModule(ModuleDataAccess.NextId());
				speech.Outbound.Module.ApplicationId	= speech.ApplicationId;
				this.Refresh								= true;
			}
			foreach(ModuleReference<SpeechModule> reference in speech.Modules.ToArray())
			{
				if(reference.Module == null)
				{
					speech.Modules.Remove(reference);
					this.Refresh	= true;
				}
			}
#endregion
#region Insure that all modules have prefix IDs
			List<int>	moduleIDs	= new List<int>();
			moduleIDs.Add(speech.Flow.Reference);
			if(moduleIDs.Contains(speech.Inbound.Reference))
			{
				speech.Inbound.Module					= new InboundModule(ModuleDataAccess.NextId());
				speech.Inbound.Module.ApplicationId	= speech.ApplicationId;
				this.Refresh								= true;
			}
			moduleIDs.Add(speech.Inbound.Reference);

			if(moduleIDs.Contains(speech.Outbound.Reference))
			{
				speech.Outbound.Module					= new OutboundModule(ModuleDataAccess.NextId());
				speech.Outbound.Module.ApplicationId	= speech.ApplicationId;
				this.Refresh								= true;
			}
			moduleIDs.Add(speech.Outbound.Reference);

			foreach(ModuleReference<SpeechModule> reference in speech.Modules)
			{
				if(moduleIDs.Contains(reference.Reference))
				{
					speech.Modules.Remove(reference);
					this.Refresh	= true;
				}
				else
					moduleIDs.Add(reference.Reference);
			}
#endregion
#region Check each module for errors
			List<string> moduleNames = new List<string>();
			CheckModule(speech, speech.Flow.Module,		ref moduleNames);
			CheckModule(speech, speech.Inbound.Module,		ref moduleNames);
			CheckModule(speech, speech.Outbound.Module,	ref moduleNames);
			foreach(ModuleReference<SpeechModule> reference in speech.Modules)
				CheckModule(speech, reference.Module,	ref moduleNames);
#endregion
#region Generate Reports
			this.Severity	= this.Errors.Count == 0 ? "OK" : "Error";
			foreach(RecordingListSummary rls in this.Summary.Values)
			{
				if(rls.Errors.Count > 0)
					this.Severity = "Error";
			}

			if(this.Severity == "OK")
			{
				string	prefix;
				string	suffix;
				GeneratePrefixSuffix(speech.Name, out prefix, out suffix);
				RecordingList	self	= this;

				speech.Visit
				(	module:		(Module module)=>
					{	if(module is VoiceModule)
						{
							module.Visit
							(	component:	(string language, ModuleComponent component) => self.ProcessComponent(speech, component, module.ModuleId, module.Name, (module as VoiceModule).VoiceTalents[language], prefix, suffix) );
						}
					}
				);

				foreach(RecordingListSummary rls in this.Summary.Values)
				{
					if(rls.Unmarked > 0)
					{
						this.Severity = "Warning";
						rls.Errors.Add("Module has Unmarked Prompts");
					}
				}

				foreach(KeyValuePair<string, StringBuilder> kvp in this.Output)
				{
					string	voiceTalent	= kvp.Key;
					string	report		= kvp.Value.ToString();

					this.Reports.Add(voiceTalent, report);
				}

				if(this.Reports.Count == 0 && this.Severity == "OK")
					this.Severity = "Empty";
			}
#endregion
#region Save Application if any changes were made
			if(this.Refresh)
			{
				ApplicationDataAccess.Save(speech, true);
#if JC
				SpeechApplicationSaveModules speechAppSaveModules = new SpeechApplicationSaveModules(speech);
				speechAppSaveModules.SaveModules();
#endif
			}
#endregion
		}

		public void Component(SpeechApplication speech, ModuleComponent component, int moduleID, string moduleName, string voiceTalentName, string prefix, string suffix)
		{
			this.ProcessComponent(speech, component, moduleID, moduleName, voiceTalentName, prefix, suffix);

			this.Severity	= "OK";

			foreach(RecordingListSummary rls in this.Summary.Values)
			{
				if(rls.Unmarked > 0)
				{
					this.Severity = "Warning";
					rls.Errors.Add("Module has Unmarked Prompts");
				}
			}

			foreach(KeyValuePair<string, StringBuilder> kvp in this.Output)
			{
				string	voiceTalent	= kvp.Key;
				string	report		= kvp.Value.ToString();

				this.Reports.Add(voiceTalent, report);
			}

			if(this.Reports.Count == 0 && this.Severity == "OK")
				this.Severity = "Empty";
	}

		private void ProcessComponent(SpeechApplication application, ModuleComponent component, int moduleID, string moduleName, string voiceTalentName, string prefix, string suffix)
		{
			Guid	componentId		= component.ID;

			if(!this.Summary.ContainsKey(moduleID))
				this.Summary.Add(moduleID, new RecordingListSummary(moduleName));

			component.Visit
			(	promptList: (PromptList pl) =>
				{
					if(component is ModuleAction)
					{
						string	key = (component as ModuleAction).ActionDefinition.ToLower();
						if(!application.Definitions.ContainsKey(key) || !(application.Definitions[key] is PromptBuilder))
							return;
					}

					if(pl.IsMarked || pl.Count == 0)
					{
						foreach(Prompt p in pl)
						{
							string voiceToOverride =   (VoiceTalentOverrides.Length > 0) ? VoiceTalentOverrides.Substring(0, VoiceTalentOverrides.IndexOf(":")) : String.Empty;
							string voiceToSubstitute = (VoiceTalentOverrides.Length > 0) ? VoiceTalentOverrides.Substring(VoiceTalentOverrides.IndexOf(":") + 1) : String.Empty;

							if (p is MarkedPromptBindable)
							{
								MarkedPromptBindable	mpb			= p as MarkedPromptBindable;
								string 					vt = mpb.VoiceTalent ?? voiceTalentName;    //VoiceTalentOverrides != "" ? VoiceTalentOverrides :   mpb.VoiceTalent ?? voiceTalentName;
								string voice = vt;

								if ((voiceToSubstitute != String.Empty) && (voiceToOverride != String.Empty) && (String.Compare(vt, voiceToOverride) == 0))
									voice = voiceToSubstitute;

								VoiceTalent originalOrOverrideVoiceTalent = VoiceTalentDataAccess.Load(voice);
								VoiceTalent originalVoiceTalent	= VoiceTalentDataAccess.Load(vt);
								string					tags		= mpb.Tags == null ? string.Empty : string.Join(",", mpb.Tags.Select(x => x.ToLower().Trim()).Where(x => !string.IsNullOrEmpty(x)).OrderBy(x => x).ToArray());
								StringBuilder			sb			= null;

								foreach(PromptBinding pb in mpb.Bindings.Values)
								{
									if(pb.BoundAudioPrompt == null)
									{
										if(sb == null)
										{
											if(!this.Output.ContainsKey(vt))
											{
												//this.Output.Add(this.VoiceTalentOverrides != "" ? VoiceTalentOverrides : voiceTalentName, sb = new StringBuilder());
												this.Output.Add(vt, sb = new StringBuilder());
												sb.Append("#voice ").AppendLine(voice);
												sb.Append("#language ").AppendLine(LanguageDataAccess.Load(originalVoiceTalent.Language).Name);
												sb.Append("#path ").Append(prefix).Append(voice.RemoveWhiteSpace().ToUpper().ToFileName()).AppendLine(suffix);
												if(application.ProgramId.HasValue)
												{
													sb.Append("#customer ").AppendLine(ProgramDataAccess.GetCustomerName(application.ProgramId));
													sb.Append("#program ").AppendLine(ProgramDataAccess.GetProgramName(application.ProgramId));
												}
												sb.Append("#appname ").AppendLine(application.Name);
											}
											else
												sb = this.Output[vt];
										}

										if(!string.IsNullOrWhiteSpace(tags))
											sb.Append("#tags ").AppendLine(tags);

										StringBuilder data = new StringBuilder();
										StringBuilder file = new StringBuilder();

										data
										.Append(originalOrOverrideVoiceTalent.Name.ToLower())
										.Append('♦')
										.Append(originalOrOverrideVoiceTalent.Gender.ToLower())
										.Append('♦')
										.Append(originalOrOverrideVoiceTalent.Language.ToLower())
										.Append('♦')
										.Append(Regex.Replace(Regex.Replace(pb.PromptText.ToLower(), @"(\p{P})", " "), @"\s+", " ").Trim())
										.Append('♦')
										.Append(tags.ToLower());

										file
										.Append(string.Join("", ((new SHA1Managed()).ComputeHash(Encoding.UTF8.GetBytes(data.ToString()))).Select(x => x.ToString("x2")).ToArray()));

										if(!this.Files.Contains(file.ToString()))
										{
											this.Files.Add(file.ToString());

											sb
											.Append("#compid ")
											.AppendLine((componentId != null) ? componentId.ToString() : String.Empty)
											.AppendLine(file.ToString())
											.AppendLine(pb.PromptText)
											.AppendLine();
										}

										this.Summary[moduleID].Unbound++;
									}
									else
										this.Summary[moduleID].Bound++;
								}
							}
						}

						this.Summary[moduleID].Marked++;
					}
					else
						this.Summary[moduleID].Unmarked++;
				}
			);
		}

		private void CheckModule(SpeechApplication speech, FlowModule fm, ref List<string> moduleNames)
		{
			moduleNames.Add(fm.Name.ToLower().Trim());
			this.Summary.Add(fm.ModuleId, new RecordingListSummary(fm.Name));
		}

		private void CheckModule(SpeechApplication speech, VoiceModule vm, ref List<string> moduleNames)
		{
			this.Summary.Add(vm.ModuleId, new RecordingListSummary(vm.Name));
			if(moduleNames.Contains(vm.Name.ToLower().Trim()))
				this.Summary[vm.ModuleId].Errors.Add(string.Format("Two or more Modules are Named '{0}'", vm.Name));
			else
			{
				moduleNames.Add(vm.Name.ToLower().Trim());
				if(vm is InboundModule)		CheckLanguagesAndVoiceTalents(speech, vm, (vm as InboundModule).EndOfCampaignMessage);
				if(vm is OutboundModule)	CheckLanguagesAndVoiceTalents(speech, vm, (vm as OutboundModule).AnsweringMachine);
				CheckLanguagesAndVoiceTalents(speech, vm, vm.Components);
			}
		}

		private void CheckLanguagesAndVoiceTalents(SpeechApplication speech, VoiceModule vm, Dictionary<string, List<ModuleComponent>> components)
		{
			foreach(string languageCode in speech.Languages)
			{
				if(!components.ContainsKey(languageCode))
				{
					components.Add(languageCode, new List<ModuleComponent>());
					this.Refresh	= true;
				}
			}

			foreach(string languageCode in components.Keys.ToArray())
			{
				Language	language		= LanguageDataAccess.Load(languageCode);
				string		voiceTalentName;

				if(language != null)
				{
					if(vm.VoiceTalents.ContainsKey(languageCode) && !string.IsNullOrWhiteSpace(voiceTalentName = vm.VoiceTalents[languageCode]))
					{
						if(VoiceTalentDataAccess.Load(voiceTalentName) == null)
							this.Summary[vm.ModuleId].Errors.Add(string.Format("Invalid Voice Talent '{0}' Assigned to {1}.", voiceTalentName, language.Name));
						else
						if(!speech.VoiceTalents.Contains(voiceTalentName))
							this.Summary[vm.ModuleId].Errors.Add(string.Format("Voice Talent '{0}' Assigned to {1}, but is not assigned to the application", voiceTalentName, language.Name));
					}
					else
					{
						int		vtMatches	= 0;
						string	vtn			= null;
						foreach(string vt in speech.VoiceTalents)
						{
							if(VoiceTalentDataAccess.Load(vt).Language == languageCode)
							{
								vtMatches++;
								vtn	= vt;
							}
						}

						if(vtMatches != 1)
							this.Summary[vm.ModuleId].Errors.Add("No Voice Talent Assigned to " + language.Name);
						else
						{
							vm.VoiceTalents[languageCode] = vtn;
							this.Refresh	= true;
						}
					}
				}
				else
				{
					components.Remove(languageCode);
					this.Refresh	= true;
				}
			}
		}
#endregion

#region Static Methods
		public static void UploadReportToS3(string applicationName, string voiceTalentName, string report)
		{
			string	awsEnvironment	= ConfigurationManager.AppSettings["RecordingList.Environment"];
			string	awsBucket		= ConfigurationManager.AppSettings["RecordingList.Bucket"];
			string	awsPath			= ConfigurationManager.AppSettings["RecordingList.Path"];
			S3		s3				= S3.S3Cache(awsEnvironment);
			string	filename		= awsPath
									+ "/"
									+ applicationName.RemoveSpecialCharacters().ToUpper()
									+ "/"
									+ voiceTalentName.RemoveSpecialCharacters().ToUpper()
									+ "/"
									+ applicationName.RemoveSpecialCharacters()
									+ "_"
									+ voiceTalentName.RemoveSpecialCharacters()
									+ "_"
									+ DateTime.Now.ToString("yyyyMMddHHmmss")
									+ ".txt";

			report	= report.Replace("\r\n", "\n").Replace("\r", "\r\n").Replace("\n", "\r\n");
			s3.UploadBytes(awsBucket, Encoding.UTF8.GetBytes(report), filename);
		}

		public static void GeneratePrefixSuffix(string name, out string prefix, out string suffix)
		{
			prefix	= "s3://sputnik.elizacorp.com/fs1/Sputnik.Temp/" + name.RemoveWhiteSpace().ToFileName().ToUpper() + "/";
			suffix	= "/" + DateTime.Now.ToString("yyyy_MM_dd_hh_mm") + "/";
		}
#endregion
	}
}
