using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Objects.ReviewNotes;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Eliza.Nova.Common.NovaDataAccess;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Languages;
using Eliza.Nova.Common.NovaDataAccess.Modules;
using Eliza.Nova.Common.NovaDataAccess.ReviewNotes;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Text;
using VoiceTalentName = System.String;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.ScriptImport
{
	public class ScriptImporter
	{
		#region Constructor
		public ScriptImporter()
		{
			this.line		= 0;
			this.position	= 0;
			this.pointer	= 0;

			this.questionLabel		= null;
			this.questionPrompt		= null;
			this.questionSemantics	= new List<string>();
			this.questionPardonMe	= null;
			this.displayText		= null;
			this.tags				= new Dictionary<string, string>();
			this.enableAMD			= false;
			this.enableDTMF			= false;
			this.isModuleImport		= false;
			this.language			= "en";

			this.conditionLabel		= null;
			this.conditionValue		= null;
			this.warnings			= new List<string>();
		}
		#endregion

		#region Properties
		private string							script				{ get; set; }
		private	int								line				{ get; set; }
		private int								position			{ get; set; }
		private int								pointer				{ get; set; }
		private List<Definition>				newDefinitions		{ get; set; }
		private Dictionary<string, Guid>		newLabels			{ get; set; }
		private SpeechApplication				App					{ get; set; }
		private VoiceModule						module				{ get; set; }
		private VoiceTalent						voiceTalent			{ get; set; }
		private string							language			{ get; set; }
		private bool							isModuleImport		{ get; set; }
		private	string							questionLabel		{ get; set; }
		private string							questionPrompt		{ get; set; }
		private List<string>					questionSemantics	{ get; set; }
		private string							questionPardonMe	{ get; set; }
		private QuestionType					questionType		{ get; set; }
		private Dictionary<string, string>		tags				{ get; set; }
		private string							displayText			{ get; set; }

		private bool							enableAMD			{ get; set; }
		private bool							enableDTMF			{ get; set; }
		private string							conditionLabel		{ get; set; }
		private string							conditionValue		{ get; set; }
		private List<string>					warnings			{ get; set; }
		private	Dictionary<string, string>		definitionUpdates	{ get; set; } = new Dictionary<string, string>(StringComparer.InvariantCultureIgnoreCase);
		private	Dictionary<string, string>		labelUpdates		{ get; set; } = new Dictionary<string, string>(StringComparer.InvariantCultureIgnoreCase);

		private VoiceModule		englishModule	= null;

		private const char EOF = '\x7f';
		private const char EOL = '\n';
		private const char TAB = '\t';

		private static readonly Dictionary<string, string>	definitionConversion = new Dictionary<string, string>
		{
			{	"euserid",					"User EUserId"					},
			{	"userid",					"User EUserId"					},
			{	"id",						"User EUserId"					},
			{	"membernumber",				"User MemberNumber"				},
			{	"firstname",				"User FirstName"				},
			{	"first",					"User FirstName"				},
			{	"lastname",					"User LastName"					},
			{	"last",						"User LastName"					},
			{	"dateofbirth",				"User DateOfBirth"				},
			{	"dob",						"User DateOfBirth"				},
			{	"age",						"User Age"						},
			{	"phonenumber",				"User PhoneNumber"				},
			{	"phone",					"User PhoneNumber"				},
			{	"streetaddress",			"User StreetAddress1"			},
			{	"streetaddress1",			"User StreetAddress1"			},
			{	"streetaddress2",			"User StreetAddress2"			},
			{	"address",					"User StreetAddress1"			},
			{	"address1",					"User StreetAddress1"			},
			{	"address2",					"User StreetAddres2"			},
			{	"city",						"User City"						},
			{	"state",					"User State"					},
			{	"st",						"User State"					},
			{	"zipcode",					"User ZipCode"					},
			{	"zip",						"User ZipCode"					},
			{	"country",					"User Country"					},
			{	"timeshift",				"User TimeShift"				},
			{	"timezone",					"User TimeShift"				},
			{	"lineofbusiness",			"User LineOfBusiness"			},
			{	"lob",						"User LineOfBusiness"			},
			{	"phonetype",				"User PhoneType"				},
			{	"isproxy",					"User IsProxy"					},
			{	"proxy",					"User IsProxy"					},
			{	"isidentified",				"User IsIdentified"				},
			{	"identified",				"User IsIdentified"				},
			{	"populationtype",			"User PopulationType"			},
			{	"populationsubtype",		"User PopulationSubType"		},
			{	"calltype",					"System CallType"				},
			{	"matchingrecordsfound",		"System MatchingRecordsFound"	},
			{	"timeofday",				"System TimeOfDay"				},
			{	"tod",						"System TimeOfDay"				},
			{	"date",						"System Date"					},
			{	"messagecount",				"User MessageCount"				},
			{	"messages",					"User MessageCount"				},
			{	"inboundnumber",			"System InboundNumber"			},
			{	"elizainboundnumber",		"System InboundNumber"			},
			{	"callcenternumber",			"System InboundNumber"			},
			{	"he’s/she’s",				"he's/she's"					},	//Note that those are word's version of apostrophe
		};
		#endregion

		#region Classes
		#region Review
		private class Review
		{
			public Review(Guid componentID, string summary, string description)
			{
				this.ComponentID	= componentID;
				this.Summary		= summary;
				this.Description	= description;
			}

			public			Guid		ComponentID		{ get; private set; }
			public			string		Summary			{ get; private set; }
			public			string		Description		{ get; private set; }
		}
		#endregion

		#region Support
		[JsonObject(MemberSerialization.OptIn)]
		public class ModuleResults
		{
			#region Constructor
			public	ModuleResults()
			{
				this.OK				= true;
				this.Error			= null;
				this.Module			= null;
				this.NewDefinitions	= null;
				this.NewLabels		= null;
				this.Warnings		= null;
			}
			#endregion

			#region Properties
			[JsonProperty]
			public	bool								OK					{ get; set; }

			[JsonProperty]
			public	string								Error				{ get; set; }

			[JsonProperty]
			public	string								Line				{ get; set; }

			[JsonProperty]
			public	List<string>						Warnings			{ get; set; }

			[JsonProperty]
			public	int									Position			{ get; set; }

			[JsonProperty]
			public	ComponentModule						Module				{ get; set; }

			[JsonProperty(TypeNameHandling = TypeNameHandling.None)]
			public	List<Definition>					NewDefinitions		{ get; set; }

			[JsonProperty(TypeNameHandling = TypeNameHandling.None)]
			public	Dictionary<string, Guid>			NewLabels			{ get; set; }
			#endregion
		}

		[JsonObject(MemberSerialization.OptIn)]
		public class ApplicationResults
		{
			#region Constructor
			public	ApplicationResults()
			{
				this.OK				= true;
				this.Error			= null;
				this.Warnings		= null;
			}
			#endregion

			#region Properties
			[JsonProperty]
			public	bool								OK					{ get; set; }

			[JsonProperty]
			public	List<string>						Warnings			{ get; set; }

			[JsonProperty]
			public	string								Error				{ get; set; }

			[JsonProperty]
			public	string								Line				{ get; set; }

			[JsonProperty]
			public	int									Position			{ get; set; }

			[JsonProperty]
			public	int									ApplicationId		{ get; set; }

			[JsonProperty]
			public	string								Name				{ get; set; }
			#endregion
		}

		private class ComponentList
		{
			public ComponentList(List<ModuleComponent> list)
			:this(list, null, null)
			{
			}

			public ComponentList(List<ModuleComponent> list, ModuleComponent component, ComponentList within)
			{
				this.List		= list;
				this.Component	= component;
				this.Within		= within;
			}

			public	List<ModuleComponent>	List				{ get; private set; }
			public	ModuleComponent			Component			{ get; private set; }
			public	ComponentList			Within				{ get; private set; }
		}

		private class Jump: ModuleComponent
		{
			public	Jump(string destination)
			{
				this.Destination		= destination;
				this.Within				= null;
			}

			public					string				Destination			{ get; set; }
			public					ComponentList		Within				{ get; set; }

			public override	void	Mark(Application application)													{}
			public 		override	void	Unmark(Application application)													{}

			public 		override	void	Unbind(Application application)													{}
			public		override	void	Visit(Action<ModuleComponent> component)										{}
			public		override	void	Visit(Action<PromptList> promptList)											{}

			public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true) { }

		}
#endregion

#region Repair
		private class Repair
		{
			public Repair(VoiceModule module, SpeechApplication application, List<Definition> newDefinitions, Dictionary<string, Guid> newLabels, Dictionary<string, string> definitionUpdates, Dictionary<string, string> labelUpdates)
			{
				this.Module					= module;
				this.Definitions			= application.Definitions;
				this.NewDefinitions			= newDefinitions;
				this.NewLabels				= newLabels;
				this.definitionUpdates		= definitionUpdates;
				this.labelUpdates			= labelUpdates;

				this.ModuleReferences		= new Dictionary<string, IModuleReference>();

				this.ModuleReferences[application.Inbound.Name.ToLower()]	= application.Inbound;
				this.ModuleReferences[application.Outbound.Name.ToLower()]	= application.Outbound;
				foreach(IModuleReference mr in application.Modules)
					this.ModuleReferences[mr.Name.ToLower()]	= mr;
			}

			public List<Review>									Reviews				{ get; private set; }		= new List<Review>();

			private	VoiceModule									Module				{ get; set; }
			private	Dictionary<string, Definition>				Definitions			{ get; set; }
			private List<Definition>							NewDefinitions		{ get; set; }
			private Dictionary<string, Guid>					NewLabels			{ get; set; }
			private Dictionary<string, IModuleReference>		ModuleReferences	{ get; set; }
			private Dictionary<string, string>					definitionUpdates	{ get; set; }
			private Dictionary<string, string>					labelUpdates		{ get; set; }

			private	List<Jump>							jumps;
			private	List<string>						destinations;

			public void Run()
			{
				foreach(string language in Module.Components.Keys)
				{
					List<ModuleComponent>	components = Module.Components[language];

					jumps			= new List<Jump>();
					destinations	= new List<string>();

					FixComponents(new ComponentList(components));

					int	length = jumps.Count;
					for(int i = 0; i < length; ++i)
					{
						Jump					jump	= jumps[i];
						List<ModuleComponent>	jList	= jump.Within.List;
						int						jIndex	= jList.IndexOf(jump);

						if(jIndex != jump.Within.List.Count - 1)
						{
							jList.Insert(jIndex+1, new Note("Components after a GoTo will not be executed.", true, true));
						}

						ComponentList		cList		= jump.Within.Within;
						ModuleComponent		cComponent	= jump.Within.Component;

						while(cList != null)
						{
							int	cIndex	= 0;
							for(; cIndex < cList.List.Count; ++cIndex)
							{
								if(Object.ReferenceEquals(cList.List[cIndex], cComponent))
									break;
							}
							if(cIndex >= cList.List.Count)
								throw new Exception("Jump not found.");

							while(cIndex < cList.List.Count-1 && cList.List[cIndex+1] is Note)
								++cIndex;

							if(cIndex == cList.List.Count-1)
							{
								cComponent	= cList.Component;
								cList		= cList.Within;
							}
							else
							{
								ModuleComponent	next = cList.List[cIndex+1];

								if(next is Question && jump.Destination.ToUpper() == (next as Question).QuestionLabel.ToUpper())
								{
									//jList[jIndex] = new Note(string.Format("GoTo Question: {0} (The next question)", jump.Destination.ToUpper()), true);
									jList.RemoveAt(jIndex);

									jumps.RemoveAt(i);
									--i; --length;
								}
								break;
							}
						}
					}

					for(int i = 0; i < length; ++i)
					{
						Jump					jump	= jumps[i];
						List<ModuleComponent>	jList	= jump.Within.List;
						int						jIndex	= jList.IndexOf(jump);

						if(destinations.Contains(jump.Destination.ToUpper()))
						{
							Note	note	= new Note(string.Format("GoTo Question: {0} (Not the next question)", jump.Destination), true, true);

							Review
							(	note,
								string.Format("GoTo {0} is not the next question.", jump.Destination),
								string.Format("ScriptMaster contains a GoTo with the destination of {0} which is a question label.  {1} is not the next element in the flow of this"
												+" module.  You will have to adjust the flow of this module.", jump.Destination, jump.Destination)
							);

							jList[jIndex] = note;
							jumps.RemoveAt(i);
							--i; --length;
						}
					}

					if(length > 0)
					{
						string	destination	= jumps[0].Destination.CorrectMSWord();
						bool	all			= true;

						for(int i = 1; i < length; ++i)
						{
							Jump					jump	= jumps[i];
							if(jump.Destination.CorrectMSWord() != destination)
							{
								all = false;
								break;
							}
						}

						if(all)
						{
							Note note = new Note(string.Format("All GoTos within this module refer to {0}", destination), true, false);
							Review
							(	note,
								string.Format("Add {0} to the flow module", destination),
								string.Format("Add {0} to the flow module immediately after this module.", destination)
							);

							components.Insert(0, note);
						}
						else
						{
							Note note = new Note(string.Format("GoTos within this module refer to different modules", destination), true, false);
							Review
							(	note,
								"Add conditions to the flow module.",
								"You should add conditions to the flow module that goto the different modules within the branches of this module."
							);

							components.Insert(0, note);
						}

						for(int i = 0; i < length; ++i)
						{
							Jump					jump	= jumps[i];
							List<ModuleComponent>	jList	= jump.Within.List;
							int						jIndex	= jList.IndexOf(jump);
							string					name	= jump.Destination.CorrectMSWord().ToLower();

							if(this.ModuleReferences.ContainsKey(name))
							{
								IModuleReference	mr		= this.ModuleReferences[name];
								jList[jIndex]	= new GoTo(mr, new ApplicationModuleResolver());
							}
							else
							{
								Note note = new Note(string.Format("GoTo {0} (unknown destination)", jump.Destination, true, false));
								Review
								(	note,
									string.Format("GoTo {0} could not be resolved.", jump.Destination),
									string.Format
									(	"ScriptMaster contained a GoTo with a destination of \"{0}\".  No matching module name, or question label could be found.",
										jump.Destination
									)
								);
								jList[jIndex] = note;
							}

							jList.Insert(jIndex+1, new ModuleAction(ModuleActionType.ExitModule));
						}
					}
				}
			}

			private void FixComponents(ComponentList list)
			{
				foreach(ModuleComponent component in list.List)
					FixComponent(component, list);
			}

			private void FixComponent(ModuleComponent component, ComponentList list)
			{
				if(component is Jump)
				{
					Jump	jump	= component as Jump;
					jump.Within		= list;

					if(this.labelUpdates.ContainsKey(jump.Destination))
						jump.Destination = this.labelUpdates[jump.Destination];

					jumps.Add(jump);
				}
				else
				if(component is Question)
				{
					destinations.Add((component as Question).QuestionLabel.ToUpper());

					FixPrompts((component as Question).QuestionPrompt);

					if((component as Question).PardonMe != null)
						FixPrompts((component as Question).PardonMe);
				}
				else
				if(component is Statement)
				{
					FixPrompts((component as Statement).Prompts);
				}
				else
				if(component is Transfer)
				{
					FixPrompts((component as Transfer).Intro);
					FixPrompts((component as Transfer).IvrNavigation);
					FixPrompts((component as Transfer).Music);
					FixPrompts((component as Transfer).PostAccept);
					FixPrompts((component as Transfer).Presence);
					FixPrompts((component as Transfer).Whisper);
				}
				else
				if(component is ConditionBlock)
				{
					FixCondition((component as ConditionBlock).Condition);
					FixComponents(new ComponentList((component as ConditionBlock).ConditionContents, component, list));
				}
				else
				if(component is LoopBlock)
				{
					FixComponents(new ComponentList((component as LoopBlock).LoopContents, component, list));
				}
				else
				if(component is ModuleCase)
				{
					ModuleCase	moduleCase = component as ModuleCase;

					if(moduleCase.When != null)
					{
						foreach(ConditionBlock when in moduleCase.When)
						{
							FixCondition(when.Condition);
							FixComponents(new ComponentList(when.ConditionContents, component, list));
						}
					}

					if(moduleCase.Otherwise != null)
					{
						FixComponents(new ComponentList(moduleCase.Otherwise, component, list));
					}
				}
			}

			private void FixPrompts(PromptList pl)
			{
				foreach(Prompt p in pl)
				{
					if(p is DynamicPrompt)
					{
						DynamicPrompt	dp = p as DynamicPrompt;

						if(!this.Definitions.ContainsKey(dp.Definition.ToLower()))
						{
							if(definitionConversion.ContainsKey(dp.Definition.ToLower().Replace(" ", string.Empty)))
								dp.Definition = definitionConversion[dp.Definition.ToLower().Replace(" ", string.Empty)];

							if(!this.Definitions.ContainsKey(dp.Definition.ToLower()))
							{
								if(dp.Definition.Contains("/"))
								{
									Alternation	alternation	= new Alternation();
									alternation.Name		= dp.Definition;

									if(this.NewDefinitions != null)
										this.NewDefinitions.Add(alternation);
									this.Definitions[alternation.Name.ToLower()] = alternation;
								}
								else
								{
									Parameter	parameter = new Parameter(dp.Definition, SpokenAs.UNKNOWN, RetrieveFrom.Internal);

									if(this.NewDefinitions != null)
										this.NewDefinitions.Add(parameter);
									this.Definitions[parameter.Name.ToLower()] = parameter;
								}
							}
						}
					}
				}
			}

			private void FixCondition(Condition condition)
			{
				if(condition is ConditionExpression)
				{
					var expr	= condition as ConditionExpression;

					if(this.definitionUpdates.ContainsKey(expr.ConditionVariable))
						expr.ConditionVariable = this.definitionUpdates[expr.ConditionVariable];
				}
				else
				if(condition is ConditionGroup)
				{
					foreach(var c in (condition as ConditionGroup).Conditions)
					{
						FixCondition(c);
					}
				}
			}

			private void Review(ModuleComponent component, string summary, string description)
			{
				this.Reviews.Add(new Review(component.ID, summary, description));
			}
		}
#endregion
#endregion

		#region Public Methods
		public	ModuleResults	ParseModule(string script, string moduleName, SpeechApplication application)
		{
			ModuleResults	result	= new ModuleResults();
			List<Review>	reviews	= new List<Review>();

			this.script				= script;
			this.App				= application;
			this.newDefinitions		= new List<Definition>();
			this.newLabels			= new Dictionary<string, Guid>();
			this.isModuleImport		= true;

			try
			{
				result.Module						= new SpeechModule();
				result.Module.Name					= moduleName;
				result.Module.ApplicationId			= this.App.ApplicationId;
				result.Module.Components[language]	= ScriptMasterParse();
				result.NewDefinitions				= newDefinitions;
				result.NewLabels					= newLabels;

				reviews.AddRange(Fix(new Repair(result.Module as VoiceModule, application, newDefinitions, newLabels, definitionUpdates, labelUpdates)));

				foreach(var review in reviews)
				{
					ReviewNoteDataAccess.Create(this.App.ApplicationId.Value, review.ComponentID, review.Summary, review.Description, "ScriptImporter", DateTime.Now.ToString(ReviewNote.format));
				}
			}
			catch(Exception e)
			{
				var	context						= script.Split(EOL)[this.line];
				var position					= this.position;
				if(position > 25)
				{
					context		= "…" + context.Substring(position - 25);
					position	= 26;
				}

				if(context.Length > 50)
					context		= context.Substring(0, 49) + "…";

				result.OK						= false;
				result.Module					= null;
				result.NewDefinitions			= null;
				result.Error					= e.Message;
				result.Line						= context;
				result.Position					= this.position;
			}

			if(this.warnings != null && this.warnings.Count > 0)
				result.Warnings	= this.warnings;

			return result;
		}

		public ApplicationResults ParseApplication(string script, int programID, bool importInbound, bool importOutbound)
		{
			ApplicationResults	result	= new ApplicationResults();
			List<Review>		reviews	= new List<Review>();

			try
			{
				this.script						= script;
				this.newDefinitions				= null;
				this.newLabels					= null;
				this.App						= new SpeechApplication(new ApplicationModuleResolver());
				this.App.ApplicationId			= ApplicationDataAccess.NextId();
				this.App.ProgramId				= programID;
				this.App.DefaultLanguage		= "en";
				this.isModuleImport				= false;

				this.App.Languages.Add("en");
				this.App.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

				List<ModuleComponent>	components		= ScriptMasterParse(0, importInbound, importOutbound);
				if(this.module != null)
				{
					this.module.Components[language]	= components;
					this.module.VoiceTalents[language]	= voiceTalent.Name;
				}

				bool	vtFound = false;

				foreach(VoiceTalentName vt in this.App.VoiceTalents)
				{
					if(voiceTalent.Name == vt)
					{
						vtFound = true;
						break;
					}
				}

				if(!vtFound && voiceTalent != null)
					this.App.VoiceTalents.Add(voiceTalent.Name);

				if(this.App.Flow.Reference == 0)
					this.App.Flow.Module				= new FlowModule(ModuleDataAccess.NextId());

				if(this.App.Inbound.Reference == 0)
					this.App.Inbound.Module				= new InboundModule(ModuleDataAccess.NextId());

				if(this.App.Outbound.Reference == 0)
					this.App.Outbound.Module			= new OutboundModule(ModuleDataAccess.NextId());

				reviews.AddRange(Fix(new Repair(this.App.Inbound.Module, this.App, newDefinitions, newLabels, definitionUpdates, labelUpdates)));
				reviews.AddRange(Fix(new Repair(this.App.Outbound.Module, this.App, newDefinitions, newLabels, definitionUpdates, labelUpdates)));
				foreach(ModuleReference<SpeechModule> mr in this.App.Modules)
					reviews.AddRange(Fix(new Repair(mr.Module, this.App, newDefinitions, newLabels, definitionUpdates, labelUpdates)));

				if(this.App.Name == null)
					throw new FormatException("Script does not contain an [Application_Name] tag");

				int		check = 1;
				while(true)
				{
					string	name = check == 1 ? this.App.Name : string.Format("{0} ({1})", this.App.Name, check);

					if(ApplicationDataAccess.CheckName(programID, name))
					{
						this.App.Name	= name;
						break;
					}
					++check;
				}

				ApplicationDataAccess.Save(this.App, true);

				foreach (var review in reviews)
				{
					ReviewNoteDataAccess.Create(this.App.ApplicationId.Value, review.ComponentID, review.Summary, review.Description, "ScriptImporter", DateTime.Now.ToString(ReviewNote.format));
				}

				result.OK					= true;
				result.ApplicationId		= this.App.ApplicationId.Value;
				result.Name					= this.App.Name;
			}
			catch(Exception e)
			{
				var	context						= script.Split(EOL)[this.line];
				var position					= this.position;
				if(position > 25)
				{
					context		= "…" + context.Substring(position - 25);
					position	= 26;
				}

				if(context.Length > 50)
					context		= context.Substring(0, 49) + "…";

				result.OK				= false;
				result.Error			= e.Message;
				result.Line				= context;
				result.Position			= position;
			}


			if(this.warnings != null && this.warnings.Count > 0)
				result.Warnings	= this.warnings;

			return result;
		}
		#endregion
		#region Private Methods
		#region Support
		private List<Review> Fix(Repair repair)
		{
			repair.Run();
			return repair.Reviews;
		}

		private PromptList ParsePrompts(string text)
		{
			PromptList	pl = new PromptList();

			if(text != null)
			{
				while(true)
				{
					int pos0	= text.IndexOf(EOL);
					int	pos1	= text.IndexOf('<');
					int pos2	= text.IndexOf('>');

					if(pos0 >=  0 && (pos1 == -1 || pos1 > pos0) && (pos2 == -1 || pos2 > pos0))
					{
						string	btext		= text.Substring(0, pos0);
						text				= text.Substring(pos0+1);

						if(!string.IsNullOrWhiteSpace(btext))
							pl.Add(new StaticPrompt(btext));
						pl.Add( new LineBreak() );
					}
					else
					if(pos1 == -1 && pos2 == -1)
						break;
					else
					if(pos1 != -1 && (pos2 == -1 || pos2 < pos1))							//< without >
					{
						text		= text.Substring(0, pos1) + text.Substring(pos1+1);
						continue;
					}
					else
					if(pos2 != -1 && (pos1 == -1 || pos2 < pos1))							//> without <
					{
						text		= text.Substring(0, pos2) + text.Substring(pos2+1);
						continue;
					}
					else
					{
						int pos3 = text.IndexOf('<', pos1+1);
						if(pos3 != -1 && pos3 < pos2)
						{
							text		= text.Substring(0, pos1) + text.Substring(pos1+1);
							continue;
						}

						string	btext		= text.Substring(0, pos1);
						string	definition	= text.Substring(pos1+1, pos2-pos1-1).Trim();
						text				= text.Substring(pos2+1);

						if(!string.IsNullOrWhiteSpace(btext))
							pl.Add( new StaticPrompt(btext) );

						pl.Add( new DynamicPrompt(definition) );
					}
				}

				if(!string.IsNullOrWhiteSpace(text))
					pl.Add(new StaticPrompt(text));

				while(pl.Count > 0 && pl[pl.Count - 1] is LineBreak)
					pl.RemoveAt(pl.Count - 1);
			}

			return pl;
		}
		#endregion

		#region Parser
		private const string		unknownTag	= "Not valid within the top-level block.";
		private const string		unknownQTag = "Not valid within a [Q] block.";
		private const string		syntaxError	= "Syntax Error";

		private List<ModuleComponent> ScriptMasterParse(int recursionLevel = 0, bool importInbound=false, bool importOutbound=false, bool suppress = false)
		{
			int						state 				= 0;
			char					c					= EOF;
			StringBuilder			capture				= new StringBuilder();
			string					moduleInterface		= "APPLICATION";

			List<ModuleComponent>	components			= new List<ModuleComponent>();
			string					errorMessage		= null;

			int						bracketCount		= 0;
			int						stack				= 0;

			Action					eat					= () =>
			{
				if(pointer < script.Length)
				{
					if(script[pointer++] == EOL)
					{
						++line;
						position	= 0;
					}
					else
						++position;
				}
			};

			Action<string>			error				= (string text) =>
			{
				errorMessage	= text;
				state			= -1;
			};

			while(true)
			{
				c	=	pointer < script.Length ? script[pointer] : EOF;

				//string	t = c == EOF ? "EOF" : c == EOL ? "EOL" : c == '\r' ? "CR " : c == '\t' ? "TAB" : "'" + c.ToString() + "'";
				//Debug.WriteLine(string.Format("{0} @ ({1},{2})[{3},{4}] : state = {5}", t, line, position, stack, bracketCount, state));
				if(c == '\r') c = ' ';

				switch(state)
				{
					#region 0xxxxx: Main
					case 0:
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();	break;

							case EOF:
							case ']':	eat();	if(stack > 0) --stack; else return components;																			break;
							case '[':	eat();	state = 1;																												break;
							default:	eat();	state = 10000;	capture.Clear();	capture.Append(c);																	break;
						}
						break;
					}

					case 1:	//[
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();	break;

							case 'Q':	eat();	state = 100000;																											break;
							case 'R':	eat();	state = 110000;																											break;
							case 'D':	eat();	state = 120000;																											break;
							case 'N':	eat();	state = 130000;																											break;
							case 'I':	eat();	state = 140000;																											break;
							case 'G':	eat();	state = 150000;																											break;
							case 'E':	eat();	state = 160000;																											break;
							case 'S':	eat();	state = 170000;																											break;
							case 'C':	eat();	state = 180000;																											break;
							case 'A':	eat();	state = 190000;																											break;
							case 'L':	eat();	state = 200000;																											break;
							case 'v':	eat();	state = 210000;																											break;
							case 'T':	eat();	state = 220000;																											break;
							case 'l':	eat();	state = 230000;																											break;
							case 'M':	eat();	state = 240000;																											break;
							case 'W':	eat();	state = 1;																												break;
							default:	error(unknownTag);																												break;
						}
						break;
					}
					#endregion

					#region 10000: Statement
					case 10000:	//.
					{
						switch(c)
						{
							case EOF:
							case ']':
							case '[':			state = 19999;																											break;
							case TAB:	eat();	capture.Append(' ');																									break;
							default:	eat();	capture.Append(c);																										break;
						}
						break;
					}

					case 19999:	//...
					{
						Statement	statement	= new Statement( ParsePrompts( capture.ToString() ) );
						statement.Tags			= tags;

						components.Add(	new Statement( ParsePrompts(capture.ToString()) ) );

						tags	= new Dictionary<string, string>();

						ValidateVoiceTalentLanguageCombo();

						state = 0;
						break;
					}
					#endregion

					#region 10xxxx: Q
					#region 100xxx:
					#region 1000xx:
					case 100000:	//Q
					{
						bracketCount	= 0;

						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();																										break;
							case '(':	eat();	state = 101000;																						break;
							default:	error(syntaxError);																						break;
						}
						break;
					}
					#endregion

					#region 1001xx: Question Parameters
					#region 10010x:
					case 100100:
					{
						switch(c)
						{
							case EOF:
							{
								error(syntaxError);
								break;
							}
							case EOL:
							case TAB:
							case ' ':	eat();	break;
							case '[':	eat();	state = 100101;																						break;
							case ']':	eat();	if(bracketCount <= 0) state = 109999; else --bracketCount;											break;
							default:	state = 100110;	capture.Clear();																			break;
						}
						break;
					}

					case 100101:	//[
					{
						switch(c)
						{
							case 'P':	eat();	state = 100200;																						break;
							case 'D':	eat();	state = 100300;																						break;
							case 'S':	eat();	state = 100400;																						break;
							case 'G':	eat();	state = 100500;																						break;
							case 'R':	eat();	state = 100600;																						break;
							case 'N':	eat();	state = 100700;																						break;
							case 'M':	eat();	state = 100800;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion

					#region 10011x:
					case 100110:
					{
						switch(c)
						{
							case EOF:
							{
								error(syntaxError);
								break;
							}
							case '[':
							case ']':	state = 100111;																								break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}

					case 100111:
					{
						components.Add( new Note( capture.ToString().Trim() ) );
						state = 100100;
						break;
					}
					#endregion
					#endregion

					#region 1002xx:
					#region 10020x:
					case 100200:	//[P
					{
						switch(c)
						{
							case 'M':	eat();	state = 100201;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100201:	//[PM
					{
						switch(c)
						{
							case '_':	eat();	state = 100202;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100202: //PM_
					{
						switch(c)
						{
							case 'I':	eat();	state = 100210;																						break;
							case 'G':	eat();	state = 100220;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion

					#region 10021x:
					case 100210:	//[PM_I
					{
						switch(c)
						{
							case 'n':	eat();	state = 100211;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100211:	//[PM_In
					{
						switch(c)
						{
							case 't':	eat();	state = 100212;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100212:	//[PM_Int
					{
						switch(c)
						{
							case 'e':	eat();	state = 100213;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100213:	//[PM_Inte
					{
						switch(c)
						{
							case 'r':	eat();	state = 100214;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100214:	//[PM_Inter
					{
						switch(c)
						{
							case 'n':	eat();	state = 100215;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100215:	//[PM_Intern
					{
						switch(c)
						{
							case 'a':	eat();	state = 100216;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100216:	//[PM_Interna
					{
						switch(c)
						{
							case 'l':	eat();	state = 102000;	capture.Clear();																	break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion

					#region 10022x:
					case 100220:	//[PM_G
					{
						switch(c)
						{
							case 'r':	eat();	state = 100221;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100221:	//[PM_Gr
					{
						switch(c)
						{
							case 'a':	eat();	state = 100222;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100222:	//[PM_Gra
					{
						switch(c)
						{
							case 'm':	eat();	state = 100223;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100223:	//[PM_Gram
					{
						switch(c)
						{
							case 'm':	eat();	state = 100224;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100224:	//[PM_Gramm
					{
						switch(c)
						{
							case 'a':	eat();	state = 100225;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100225:	//[PM_Gramma
					{
						switch(c)
						{
							case 'r':	eat();	state = 102100;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion
					#endregion

					#region 1003xx: DisplayText
					case 100300:	//[D
					{
						switch(c)
						{
							case 'i':	eat();	state = 100301;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100301:	//[Di
					{
						switch(c)
						{
							case 's':	eat();	state = 100302;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100302:	//[Dis
					{
						switch(c)
						{
							case 'p':	eat();	state = 100303;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100303:	//[Disp
					{
						switch(c)
						{
							case 'l':	eat();	state = 100304;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100304:	//[Displ
					{
						switch(c)
						{
							case 'a':	eat();	state = 100305;																						break;
							default:	error("Expected 'Display_Text");																			break;
						}
						break;
					}

					case 100305:	//[Displa
					{
						switch(c)
						{
							case 'y':	eat();	state = 100306;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100306:	//[Display
					{
						switch(c)
						{
							case '_':	eat();	state = 100307;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100307:	//[Display_
					{
						switch(c)
						{
							case 'T':	eat();	state = 100308;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100308:	//[Display_T
					{
						switch(c)
						{
							case 'e':	eat();	state = 100309;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100309:	//[Display_Te
					{
						switch(c)
						{
							case 'x':	eat();	state = 100310;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100310:	//[Display_Tex
					{
						switch(c)
						{
							case 't':	eat();	state = 103000;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion

					#region 1004xx:	Sem
					case 100400:	//[S
					{
						switch(c)
						{
							case 'e':	eat();	state = 100401;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100401:	//[Se
					{
						switch(c)
						{
							case 'm':	eat();	state = 104000;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion

					#region 1005xx: Grammar
					case 100500:	//[G
					{
						switch(c)
						{
							case 'r':	eat();	state = 100501;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100501:	//[Gr
					{
						switch(c)
						{
							case 'a':	eat();	state = 100502;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100502:	//[Gra
					{
						switch(c)
						{
							case 'm':	eat();	state = 100503;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100503:	//[Gram
					{
						switch(c)
						{
							case 'm':	eat();	state = 100504;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100504:	//[Gramm
					{
						switch(c)
						{
							case 'a':	eat();	state = 100505;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100505:	//[Gramma
					{
						switch(c)
						{
							case 'r':	eat();	state = 105000;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion

					#region 1006xx: Record
					case 100600:
					{
						switch(c)
						{
							case 'e':	eat();	state = 100601;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100601:	//[Re
					{
						switch(c)
						{
							case 'c':	eat();	state = 100602;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100602:	//[Rec
					{
						switch(c)
						{
							case 'o':	eat();	state = 100603;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100603:	//[Reco
					{
						switch(c)
						{
							case 'r':	eat();	state = 100604;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100604:	//[Recor
					{
						switch(c)
						{
							case 'd':	eat();	state = 106000;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion

					#region 1007xx: Note
					case 100700:	//[N
					{
						switch(c)
						{
							case 'o':	eat();	state = 100701;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100701:	//[No
					{
						switch(c)
						{
							case 't':	eat();	state = 100702;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100702:	//[Not
					{
						switch(c)
						{
							case 'e':	eat();	state = 107000;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion

					#region 1008xx: MetadataTags
					case 100800:	//[M
					{
						switch(c)
						{
							case 'e':	eat();	state = 100801;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100801:	//[Me
					{
						switch(c)
						{
							case 't':	eat();	state = 100802;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100802:	//[Met
					{
						switch(c)
						{
							case 'a':	eat();	state = 100803;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100803:	//[Meta
					{
						switch(c)
						{
							case 'd':	eat();	state = 100804;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100804:	//[Metad
					{
						switch(c)
						{
							case 'a':	eat();	state = 100805;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100805:	//[Metada
					{
						switch(c)
						{
							case 't':	eat();	state = 100806;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100806:	//[Metadat
					{
						switch(c)
						{
							case 'a':	eat();	state = 100807;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100807:	//[Metadata
					{
						switch(c)
						{
							case 'T':	eat();	state = 100808;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100808:	//[MetadataT
					{
						switch(c)
						{
							case 'a':	eat();	state = 100809;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100809:	//[MetadataTa
					{
						switch(c)
						{
							case 'g':	eat();	state = 100810;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 100810:	//[MetadataTag
					{
						switch(c)
						{
							case 's':	eat();	state = 108000;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}
					#endregion
					#endregion

					#region 101xxx:	Q
					#region 10100x:
					case 101000:	//Q(
					{
						capture.Clear();
						questionLabel		= null;
						questionPrompt		= null;
						questionSemantics	= new List<string>();
						questionPardonMe	= null;
						questionType		= QuestionType.Normal;
						enableAMD			= false;
						enableDTMF			= false;

						state = 101001;
						break;
					}

					case 101001:
					{
						switch(c)
						{
							case EOF:
							case '(':
							case '[':
							case ']':	error("Syntax Error");																						break;

							case ')':
								eat();
								state = 101010;
								questionLabel = capture.ToString().ToUpper();
								if (questionLabel.ToUpper().IndexOf("DTMF") >= 0)
									enableDTMF = true;
								capture.Clear();
								break;
							case TAB:	eat();	capture.Append(' ');																				break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}
					#endregion

					#region 10101x:
					case 101010:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																										break;
							default:	eat();	state = 101011;	capture.Append(c);																	break;
						}
						break;
					}

					case 101011:
					{
						switch(c)
						{
							case EOF:
							{
								error(syntaxError);
								break;
							}
							case '[':			state = 100100;	questionPrompt = capture.ToString();												break;
							case ']':	eat();	state = 109999;	questionPrompt = capture.ToString();												break;
							case TAB:	eat();	capture.Append(' ');																				break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}
					#endregion
					#endregion

					#region 102xxx: PM_Internal, PM_Grammar
					#region 1020xx: PM_Internal
					case 102000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case '[':			state = 102099;	++bracketCount;																		break;
							case ']':	eat();	state = 102099;																						break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}

					case 102099:
					{
						questionPardonMe	= capture.ToString().Trim();
						state = 100100;
						break;
					}
					#endregion

					#region 1021xx: PM_Grammar
					case 102100:	//[PM_Grammar
					{
						switch(c)
						{
						case EOF:
							{
								error(syntaxError);
								break;
							}
						case ']':	eat();	state = 100100;																						break;
						default:	eat();																										break;
						}
						break;
					}
					#endregion
					#endregion

					#region 103xxx: Display_Text
					#region 10300x:
					case 103000:
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();																										break;
							case '(':	eat();	state = 103001;																						break;
							default:	error(unknownQTag);																							break;
						}
						break;
					}

					case 103001:	//(
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ')':	eat();	state = 103010;	capture.Clear();																	break;
							default:	eat();																										break;
						}
						break;
					}
					#endregion

					#region 10301x:
					case 103010:	//[Display_Text(...)
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 103999;																						break;
							case EOL:
							case TAB:	eat();	capture.Append(' ');																				break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}

					case 103999:
					{
						displayText = capture.ToString().Trim();
						state = 100100;
						break;
					}
					#endregion
					#endregion

					#region 104xxx: Sem
					#region 10400x:
					case 104000:	//[Sem
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();																										break;
							case '(':	eat();	state = 104010;																						break;
							default:	error("Syntax Error");																						break;
						}
						break;
					}
					#endregion

					#region 10401x:
					case 104010:	//[Sem(
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ')':	eat();	state = 104020;																						break;
							default:	eat();																										break;
						}
						break;
					}
					#endregion

					#region 10402x:
					case 104020:	//[Sem(...)
					{
						capture.Clear();
						state = 104021;
						break;
					}

					case 104021:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}

							case EOL:
							case TAB:
							case ' ':
							case '|':	eat();																										break;
							default:	eat();	state = 104022;		capture.Append(c);																break;
						}
						break;
					}

					case 104022:	//[Sem(...)_.
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':
							case '|':
								eat();
								state = 104030;
								ApplySemantic(capture);
								break;
							case ']':
								eat();
								state = 100100;
								ApplySemantic(capture);
								break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}
					#endregion

					#region 10403x:
					case 104030:	//[Sem(...)_...._
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':																												break;
							case '|':	eat();																										break;
							case ']':	eat();	state = 100100;																						break;
							default:			state = 104020;																						break;
						}
						break;
					}
					#endregion
					#endregion

					#region 105xxx: Grammar
					#region 10500x:
					case 105000:	//[Grammar
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();	state = 105001;																						break;
							default:	error(syntaxError);																							break;
						}
						break;
					}

					case 105001:	//[Grammar
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																										break;
							default:	eat();	state = 105010;																						break;
						}
						break;
					}
					#endregion

					#region 10501x:
					case 105010:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 100100;																						break;
							default:	eat();																										break;
						}
						break;
					}
					#endregion
					#endregion

					#region 106xxx: Record
					case 106000:	//[Record
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();																										break;
							case ']':	eat();	state = 100100;	questionType = QuestionType.OpenEnded;												break;
							default:	error(syntaxError);																							break;
						}
						break;
					}
					#endregion

					#region 107xxx: Note
					#region 10700x:
					case 107000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																										break;
							default:			state = 107010;																						break;
						}
						break;
					}
					#endregion

					#region 10701x:
					case 107010:
					{
						capture.Clear();
						state = 107011;
						break;
					}

					case 107011:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 107999;																						break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}
					#endregion

					#region 107999:
					case 107999:
					{
						components.Add(	new Note(capture.ToString().Trim()) );
						state = 100100;
						break;
					}
					#endregion
					#endregion

					#region 108xxx: MetadataTags
					#region 10800x:
					case 108000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																													break;
							case ']':	eat();	state = 100100;																									break;
							default:			state = 108010;																									break;
						}
						break;
					}
					#endregion

					#region 10801x:
					case 108010:
					{
						capture.Clear();
						state = 108011;
						break;
					}

					case 108011:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 108999;																									break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}
					#endregion

					#region 108999:
					case 108999:
					{
						foreach(string l in capture.ToString().Split(EOL))
						{
							int	pos	= l.IndexOf(" Tag: ");
							if(pos >= 0)
							{
								string	key		= l.Substring(0, pos).Trim();
								string	value	= l.Substring(pos+6).Trim();

								tags[key] = value;
							}
						}

						state = 100100;
						break;
					}
					#endregion
					#endregion

					#region 109999: Build Question
					case 109999:
					{
						string			label			= questionLabel.ToUpper();
						string			prefix			= label.StartsWith("Q_") ? String.Empty : "Q_";
						string			suffix			= this.language == "en" ? String.Empty : $"_{this.language.ToUpper()}";
						string			disambuiguator	= String.Empty;
						string			definition		= null;

						//Strip off any language suffix
						if(label.Length > 3 && label[label.Length - 3] == '_' && LanguageDataAccess.Contains(label.Substring(label.Length - 2).ToLower()))
							label	= label.Substring(0, label.Length - 3);

						for(int i = 2;; ++i)
						{
							definition = $"Question {prefix}{label}{disambuiguator}{suffix}";

							if(this.App.Definitions.ContainsKey(definition.ToLower()))
								disambuiguator = i.ToString();
							else
								break;
						}

						if(disambuiguator != String.Empty)
							components.Add( new Note($"The question label '{prefix}{label}{suffix}' is being used elsewhere in this application", true, true) );

						label = $"{prefix}{label}{disambuiguator}{suffix}";
						if(label != questionLabel)
						{
							string	incorrectDefinition	= $"Question {questionLabel}";

							if(!this.definitionUpdates.ContainsKey(incorrectDefinition))
								this.definitionUpdates.Add(incorrectDefinition, definition);
							if(!this.definitionUpdates.ContainsKey(questionLabel))
								this.definitionUpdates.Add(questionLabel, definition);
							if(!this.labelUpdates.ContainsKey(questionLabel))
								this.labelUpdates.Add(questionLabel, label);
						}

						questionLabel	= label;

						List<string>	semantics;
						Question question;
						if(questionType == QuestionType.Normal)
						{
							question					= new Question();
							question.QuestionLabel		= questionLabel;
							question.QuestionPrompt		= ParsePrompts(questionPrompt);
							question.Semantics			= questionSemantics;
							question.PardonMe			= ParsePrompts(questionPardonMe);
							question.QuestionTags		= tags;
							question.DisplayText		= displayText;
							question.EnableAMD			= enableAMD;
							question.EnableDTMF			= enableDTMF;

							components.Add(question);

							semantics = question.OperativeSemantics();

							if(!suppress)
							{
								if(this.newDefinitions != null)
									this.newDefinitions.Add( new Variable(definition, semantics, RetrieveFrom.Question, language) );
								if(this.newLabels != null)
									this.newLabels.Add(questionLabel.ToUpper(), question.ID);

								if(this.App.Definitions.ContainsKey(definition.ToLower()))
									this.App.Definitions[definition.ToLower()] = new Variable(definition, semantics, RetrieveFrom.Question, language, true);
								else
									this.App.Definitions.Add(definition.ToLower(), new Variable(definition, semantics, RetrieveFrom.Question, language, true) );

								if(this.App.Labels.ContainsKey(questionLabel.ToUpper()))
									this.App.Labels[questionLabel.ToUpper()] = question.ID;
								else
									this.App.Labels.Add(questionLabel.ToUpper(), question.ID);
							}
						}
						else
						{
							question				= new Question(questionLabel.ToUpper(), ParsePrompts(questionPrompt));
							question.DisplayText	= displayText;

							components.Add(question);

							if(!suppress)
							{
								if(this.newLabels != null)
									this.newLabels.Add(questionLabel.ToUpper(), question.ID);

								if(this.App.Labels.ContainsKey(questionLabel.ToUpper()))
									this.App.Labels[questionLabel.ToUpper()] = question.ID;
								else
									this.App.Labels.Add(questionLabel.ToUpper(), question.ID);
							}

							semantics				= null;
						}

						tags		= new Dictionary<string, string>();
						displayText	= null;
						state		= 0;

						break;
					}
					#endregion
					#endregion

					#region 11xxxx: R
					case 110000:	//R
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																										break;

							case '(':	eat();	state = 110001;	capture.Clear();																	break;
							default:	eat();	state = -1;																							break;
						}
						break;
					}

					case 110001:	//R
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ':':	eat();	state = 110010; conditionLabel = capture.ToString();	capture.Clear();							break;
							case ')':	eat();	state = 119999;	conditionLabel = questionLabel; conditionValue = capture.ToString().ToUpper();		break;
							case ']':	eat();	state = -1;																							break;
							case TAB:	eat();	capture.Append(' ');																				break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}

					case 110010:	//R
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();	state = 110010;																						break;
							case ')':	eat();	state = -1;																							break;
							case ']':	eat();	state = -1;																							break;
							default:	eat();	state = 110011;	capture.Append(c);																	break;
						}
						break;
					}

					case 110011:	//R
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();	state = 110012;	conditionValue = capture.ToString().ToUpper();										break;
							case ')':	eat();	state = 119999;	conditionValue = capture.ToString().ToUpper();										break;
							case ']':	eat();	state = -1;																							break;
							default:	eat();	capture.Append(c);																					break;
						}
						break;
					}

					case 110012:	//R
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();	state = 110012;																						break;
							case ')':	eat();	state = 119999;																						break;
							default:	eat();	state = -1;																							break;
						}
						break;
					}

					case 119999:	//R
					{
						string			definition	= "Question " + conditionLabel.ToUpper();
						ConditionBlock	block		= new ConditionBlock
						(	new ConditionExpression(definition, ConditionOperator.IS, conditionValue),
							ScriptMasterParse(recursionLevel + 1, importInbound, importOutbound, suppress)
						);

						if(components.Count > 0)
						{
							ModuleComponent	last = components[components.Count - 1];

							if(last is ConditionBlock)
								components[components.Count - 1] = new ModuleCase(new List<ConditionBlock> { (last as ConditionBlock), block });
							else
							if(last is ModuleCase)
								(last as ModuleCase).When.Add(block);
							else
								components.Add(block);
						}
						else
							components.Add(block);

						state = 0;
						break;
					}
					#endregion

					#region 12xxxx: D
					case 120000:	//D
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case 'R':	eat();	state = 120001;																						break;
							default:	eat();	state = -1;																							break;
						}
						break;
					}

					case 120001:	//DR
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																										break;

							case '(':	eat();	state = 120010;	capture.Clear();																	break;
							default:	eat();	state = -1;																							break;
						}
						break;
					}

					case 120010:	//DR(
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																										break;

							case ':':
							case '(':
							case ')':
							case '[':
							case ']':	eat();	state = -1;																							break;
							default:	eat();	state = 120011;	capture.Append(c);																	break;
						}
						break;
					}

					case 120011:	//DR(.
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ':':	eat();	state = 120020; conditionLabel = capture.ToString();	capture.Clear();									break;
							case ')':	eat();	state = 129999; conditionLabel = questionLabel;			conditionValue = capture.ToString().ToUpper();		break;

							case '(':
							case '[':
							case ']':	eat();	state = -1;																							break;
							default:	eat();	state = 120011;	capture.Append(c);																	break;
						}
						break;
					}

					case 120020:	//DR(.:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																										break;

							case '(':
							case ')':
							case '[':
							case ']':	eat();	state = -1;																							break;
							default:	eat();	state = 120021;	capture.Append(c);																	break;
						}
						break;
					}

					case 120021:	//DR(.:.
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ')':	eat();	state = 129999;	conditionValue = capture.ToString().ToUpper();										break;
							case ':':
							case '(':
							case '[':
							case ']':	eat();	state = -1;																							break;
							default:	eat();	state = 120021;	capture.Append(c);																	break;
						}
						break;
					}

					case 129999:	//DR(.:.)
					{
						string			definition	= "Question " + conditionLabel.ToUpper();
						ConditionBlock	block		= null;

						if(conditionValue.ToUpper() == "DEFAULT")
							block = new ConditionBlock
							(	new ConditionExpression(definition, ConditionOperator.IS, "DEFAULT"),
								ScriptMasterParse(recursionLevel + 1, importInbound, importOutbound, suppress)
							);
						else
							block = new ConditionBlock
							(	new ConditionExpression(definition, ConditionOperator.IS, new List<string>{ conditionValue.ToUpper(), "DEFAULT" }),
								ScriptMasterParse(recursionLevel + 1, importInbound, importOutbound, suppress)
							);

						if(components.Count > 0)
						{
							ModuleComponent	last = components[components.Count - 1];

							if(last is ConditionBlock)
								components[components.Count - 1] = new ModuleCase(new List<ConditionBlock> { (last as ConditionBlock), block });
							else
							if(last is ModuleCase)
								(last as ModuleCase).When.Add(block);
							else
								components.Add(block);
						}
						else
							components.Add(block);

						state = 0;
						break;
					}
					#endregion

					#region 13xxxx: N
					#region 130xxx:
					case 130000:	//[N
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case 'o':	eat();	state = 130001;	break;
							default:	eat();	state = -1;	break;
						}
						break;
					}

					case 130001:	//No
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case 't':	eat();	state = 130002;	break;
							default:	eat();	state = -1;	break;
						}
						break;
					}

					case 130002:	//Not
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case 'e':	eat();	state = 131000;	capture.Clear(); bracketCount = 0;																break;
							default:	eat();	state = -1;	break;
						}
						break;
					}
					#endregion

					#region 131xxx:
					case 131000: //Note
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case '[':	eat();	++bracketCount;	capture.Append(c);																				break;
							case ']':	eat();	if(bracketCount-- <= 0) state = 131999; else capture.Append(c);													break;
							case TAB:	eat();	capture.Append(' ');																							break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 131999:
					{
						string[]		lines	= capture.ToString().Trim().Split(EOL);
						List<string>	list	= new List<string>();

						for(int i = 0; i < lines.Length; ++i)
							list.Add(lines[i].Trim());

						components.Add( new Note(list) );

						state = 0;
						break;
					}
					#endregion
					#endregion

					#region 14xxxx: I
					#region 140xxx: I
					#region 1400xx: I
					case 140000:	//[I
					{
						switch(c)
						{
							case 'f':	eat();	state = 141000;																									break;
							case 'n':	eat();	state = 140100;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 1401xx: In
					case 140100:	//[In
					{
						switch(c)
						{
							case 't':	eat();	state = 140101;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140101:	//[Int
					{
						switch(c)
						{
							case 'e':	eat();	state = 140102;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140102:	//[Inte
					{
						switch(c)
						{
							case 'r':	eat();	state = 140103;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140103:	//[Inter
					{
						switch(c)
						{
							case 'n':	eat();	state = 140110;																									break;
							case 'f':	eat();	state = 140120;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 14001x: Intern
					case 140110:	//[Intern
					{
						switch(c)
						{
							case 'a':	eat();	state = 140111;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140111:	//[Interna
					{
						switch(c)
						{
							case 'l':	eat();	state = 142000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 1401⅔x: Interf
					case 140120:	//[Interf
					{
						switch(c)
						{
							case 'a':	eat();	state = 140121;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140121:	//[Interfa
					{
						switch(c)
						{
							case 'c':	eat();	state = 140122;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140122:	//[Interfac
					{
						switch(c)
						{
							case 'e':	eat();	state = 140123;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140123:	//[Interface
					{
						switch(c)
						{
							case '_':	eat();	state = 140124;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140124:	//[Interface_
					{
						switch(c)
						{
							case 'I':	eat();	state = 140125;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140125:	//[Interface_I
					{
						switch(c)
						{
							case 'n':	eat();	state = 140126;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140126:	//[Interface_In
					{
						switch(c)
						{
							case 't':	eat();	state = 140127;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140127:	//[Interface_Int
					{
						switch(c)
						{
							case 'e':	eat();	state = 140128;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140128:	//[Interface_Inte
					{
						switch(c)
						{
							case 'r':	eat();	state = 140129;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140129:	//[Interface_Inter
					{
						switch(c)
						{
							case 'n':	eat();	state = 140130;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140130:	//[Interface_Intern
					{
						switch(c)
						{
							case 'a':	eat();	state = 140131;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 140131:	//[Interface_Internal
					{
						switch(c)
						{
							case 'l':	eat();	state = 143000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion
					#endregion

					#region 141xxx: If
					case 141000:	//[If
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();																													break;

							case '(':	eat();	state = 141010;	capture.Clear();																				break;
							default:	error(syntaxError);																										break;
						}
						break;
					}

					case 141010:	//[If(
					{
						switch(c)
						{
							case EOF:
							case '(':
							case '[':
							case ']':	error(syntaxError);																										break;

							case ')':	eat();	state = 141999;	conditionLabel = capture.ToString();															break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 141999:	//[If(...)
					{

						Condition	condition	= null;

						if(conditionLabel.ToUpper() == "OTHERWISE")
						{
							if(components.Count == 0)
								error("If(Otherwise) must follow another component");
							else
							{
								ModuleComponent	last	= components[components.Count - 1];

								if(last is ConditionBlock)
									components[components.Count - 1] = new ModuleCase( (last as ConditionBlock), ScriptMasterParse(recursionLevel+1, importInbound, importOutbound, suppress) );
								else
								if(last is ModuleCase)
									(last as ModuleCase).Otherwise = ScriptMasterParse(recursionLevel+1, importInbound, importOutbound, suppress);
								else
									error("If(Otherwise) must follow an If()");
							}
						}
						else
						{
							int	pos	= conditionLabel.IndexOf('=');
							if(pos >= 0)
							{
								string					lhs		= conditionLabel.Substring(0, pos).Trim();
								string					rhs		= conditionLabel.Substring(pos +1).Trim();

								if(lhs.IndexOf(" AND ") >= 0)
								{
									string[]	variables	= lhs.Split(new string[] { " AND " },	StringSplitOptions.RemoveEmptyEntries);
									condition				= new ConditionGroup(ConditionConjunction.AND);

									if(rhs.IndexOf(" OR ") >= 0)
									{
										List<string>	values	= new List<string>(rhs.Split(new string[] { " OR " },	StringSplitOptions.RemoveEmptyEntries));

										for(var i = 0; i < variables.Length; ++i)
										{
											(condition as ConditionGroup).Conditions.Add( new ConditionExpression(variables[i], ConditionOperator.IS, values) );
										}
									}
									else
									{
										for(var i = 0; i < variables.Length; ++i)
										{
											(condition as ConditionGroup).Conditions.Add( new ConditionExpression(variables[i], ConditionOperator.IS, rhs) );
										}
									}
								}
								else
								if(lhs.IndexOf(" OR ") >= 0)
								{
									string[]	variables	= lhs.Split(new string[] { " OR " },	StringSplitOptions.RemoveEmptyEntries);
									condition				= new ConditionGroup(ConditionConjunction.OR);

									if(rhs.IndexOf(" OR ") >= 0)
									{
										List<string>	values	= new List<string>(rhs.Split(new string[] { " OR " },	StringSplitOptions.RemoveEmptyEntries));

										for(var i = 0; i < variables.Length; ++i)
										{
											(condition as ConditionGroup).Conditions.Add(new ConditionExpression(variables[i], ConditionOperator.IS, values));
										}
									}
									else
									{
										for(var i = 0; i < variables.Length; ++i)
										{
											(condition as ConditionGroup).Conditions.Add( new ConditionExpression(variables[i], ConditionOperator.IS, rhs) );
										}
									}
								}
								else
								{
									if(rhs.IndexOf(" OR ") >= 0)
									{
										List<string>	values	= new List<string>(rhs.Split(new string[] { " OR " },	StringSplitOptions.RemoveEmptyEntries));
										condition				= new ConditionExpression(lhs, ConditionOperator.IS, values);
									}
									else
									{
										condition				= new ConditionExpression(lhs, ConditionOperator.IS, rhs);
									}
								}
							}
							else
							{
								int	pos1	= conditionLabel.IndexOf(" less than ");
								int pos2	= conditionLabel.IndexOf(" greater than ");

								if(pos1 >=0 || pos2 >= 0)
								{
									ConditionOperator	co	= ConditionOperator.UNKNOWN;
									string				lhs;
									string				rhs;

									if(pos1 >= 0)
									{
										co	= ConditionOperator.LESSTHAN;
										lhs	= conditionLabel.Substring(0, pos1).Trim();
										rhs = conditionLabel.Substring(pos1+11).Trim();
									}
									else
									{
										co	= ConditionOperator.GREATERTHAN;
										lhs	= conditionLabel.Substring(0, pos2).Trim();
										rhs = conditionLabel.Substring(pos2+14).Trim();
									}

									if(lhs.IndexOf(" AND ") >= 0)
									{
										string[]	variables	= lhs.Split(new string[] { " AND " },	StringSplitOptions.RemoveEmptyEntries);
										condition				= new ConditionGroup(ConditionConjunction.AND);

										for(var i = 0; i < variables.Length; ++i)
										{
											(condition as ConditionGroup).Conditions.Add( new ConditionExpression(variables[i], co, rhs) );
										}
									}
									else
									if(lhs.IndexOf(" OR ") >= 0)
									{
										string[]	variables	= lhs.Split(new string[] { " OR " },	StringSplitOptions.RemoveEmptyEntries);
										condition				= new ConditionGroup(ConditionConjunction.OR);

										for(var i = 0; i < variables.Length; ++i)
										{
											(condition as ConditionGroup).Conditions.Add( new ConditionExpression(variables[i], co, rhs) );
										}
									}
									else
									{
										condition	= new ConditionExpression(lhs, co, rhs);
									}
								}
								else
									condition = new ConditionExpression(conditionLabel, ConditionOperator.NOTEMPTY);
							}

							components.Add
							(	new ConditionBlock
								(	condition,
									ScriptMasterParse(recursionLevel + 1, importInbound, importOutbound, suppress)
								)
							);
						}

						state = 0;
						break;
					}
					#endregion

					#region 142xxx: Internal
					case 142000:	//[Internal
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case EOL:
							case TAB:
							case ' ':	eat();																													break;
							case '[':			state = 142100;																									break;
							case ']':	eat();	state = 0;																										break;
							default:	eat();	state = 142200;	capture.Clear();	capture.Append(c);	bracketCount = 0;										break;
						}
						break;
					}

					case 142100:	//Internal with components
					{
						++stack;
						state = 0;
						break;
					}

					case 142200:	//Internal with comments
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case '[':	eat();	capture.Append(c);		++bracketCount;																			break;
							case ']':	eat();	if(bracketCount-- <= 0) state = 142299; else { --bracketCount; capture.Append(c); }								break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 142299:
					{
						string[]		lines	= capture.ToString().Trim().Split(EOL);
						List<string>	list	= new List<string>();

						if(lines.Length == 1)
						{
							string[]	words	= lines[0].Split(TAB);

							if(words.Length >= 5 && words[0] == "Variable" && words[1] == "Text" && words[2] == "Value" && words[3] == "Substitution Text")
							{
								for(int i = 5; i < words.Length; i+=5)
								{
									string		variable		= words[i+0];
									string		text			= words[i+1];;
									string		value			= words[i+2];;
									string		substitution	= words[i+3];

									if(variable.StartsWith(">") && variable.EndsWith(">"))
										variable = variable.Substring(1, variable.Length-2);

									if(definitionConversion.ContainsKey(variable.ToLower().Replace(" ", "")))
										variable = definitionConversion[variable.ToLower().Replace(" ", "")];

									Alternation	alternation;
									if(!this.App.Definitions.ContainsKey(text.ToLower()))
									{
										alternation					= new Alternation();
										alternation.Name			= text;
										alternation.VariableName	= variable;

										this.App.Definitions.Add(text.ToLower(), alternation);
									}
									else
									{
										Definition	definition		= this.App.Definitions[text.ToLower()];
										if(definition is Alternation)
											alternation				= definition as Alternation;
										else
											continue;
									}

									alternation.Mappings[value] = substitution;
								}
							}
						}
						else
						{
							for(int i = 0; i < lines.Length; ++i)
								lines[i] = lines[i].Trim();

							components.Add( new Note( new List<string>(lines), true) );
						}

						state = 0;
						break;
					}
					#endregion

					#region 143xxx: Interface_Internal
					case 143000:
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':		eat();																													break;
							case '(':		eat();	state = 143001;																									break;
							default:		error(syntaxError);																										break;
						}
						break;
					}

					case 143001:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
								case ')':		eat();	state = 143100;	capture.Clear();																				break;
							default:		eat();																													break;
						}
						break;
					}

					case 143100:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':		eat();	state = 143199;																									break;
							default:		eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 143199:
					{
						moduleInterface = capture.ToString().Trim().ToUpper();
						state = 0;
						break;
					}
					#endregion
					#endregion

					#region 15xxxx: G
					#region 150xxx:
					case 150000:	//[G
					{
						switch(c)
						{
							case 'o':	eat();	state = 710000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 71xxx: Go_To
					case 710000:	//Go
					{
						switch(c)
						{
							case '_':	eat();	state = 710001;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 710001:	//Go_
					{
						switch(c)
						{
							case 'T':	eat();	state = 710002;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 710002:	//Go_T
					{
						switch(c)
						{
							case 'o':	eat();	state = 710003;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 710003: //Go_To
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();	state = 710010;	capture.Clear();																				break;
							default:	error(syntaxError);																										break;
						}
						break;
					}

					case 710010: //Go_To_
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case '(':
							case ')':
							case '[':
							case ']':	error(syntaxError);																										break;

							case EOL:
							case TAB:
							case ' ':	eat();																													break;
							default:	eat();	state = 710011;	capture.Append(c);																				break;
						}
						break;
					}

					case 710011:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case '[':
							case '(':
							case '}':	error(syntaxError);																										break;

							case ']':	eat();	state = 719999;																									break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 719999:
					{
						string	moduleName	= capture.ToString().Trim().CorrectMSWord();
						if(moduleName.StartsWith("SP "))
							moduleName = moduleName.Substring(3);

						components.Add(new Jump(moduleName));

						state = 0;
						break;
					}
					#endregion
					#endregion

					#region 16xxxx: E
					#region 160xxx:
					#region 16000x:
					case 160000:	//[E
					{
						switch(c)
						{
							case 'x':	eat();	state = 160010;																									break;
							case 'n':	eat();	state = 160020;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 16001x:
					case 160010:	//[Ex
					{
						switch(c)
						{
							case 't':	eat();	state = 160011;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160011:	//[Ext
					{
						switch(c)
						{
							case 'e':	eat();	state = 160012;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160012:	//[Exte
					{
						switch(c)
						{
							case 'r':	eat();	state = 160013;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160013:	//[Exter
					{
						switch(c)
						{
							case 'n':	eat();	state = 160014;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160014:	//[Extern
					{
						switch(c)
						{
							case 'a':	eat();	state = 160015;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160015:	//[Externa
					{
						switch(c)
						{
							case 'l':	eat();	state = 161000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 16102x:
					case 160020:	//[En
					{
						switch(c)
						{
							case 'd':	eat();	state = 160021;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160021:	//[End
					{
						switch(c)
						{
							case 'C':	eat();	state = 160022;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160022:	//[EndC
					{
						switch(c)
						{
							case 'a':	eat();	state = 160023;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160023:	//[EndCa
					{
						switch(c)
						{
							case 'l':	eat();	state = 160024;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 160024:	//[EndCal
					{
						switch(c)
						{
							case 'l':	eat();	state = 162000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion
					#endregion

					#region 161xxx: External
					case 161000:	//[External
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();	state = 161999;	bracketCount = 0;																				break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 161999:	//[External...
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case '[':	eat();	++bracketCount;																									break;
							case ']':	eat();	if(bracketCount-- <= 0) state = 0;																				break;
							default:	eat();																													break;
						}
						break;
					}
					#endregion

					#region 162xxx: EndCall
					case 162000:	//[EndCall
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();																													break;
							case ']':	eat();	state = 162999;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 162999:	//[EndCall]
					{
						components.Add( new ModuleAction(ModuleActionType.EndCall) );
						state = 0;
						break;
					}
					#endregion
					#endregion

#region 17xxxx: S
#region 170xxx:
					case 170000:	//[S
					{
						switch(c)
						{
							case 'c':	eat();	state = 170001;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 170001:	//[Sc
					{
						switch(c)
						{
							case 'r':	eat();	state = 170002;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 170002:	//[Scr
					{
						switch(c)
						{
							case 'i':	eat();	state = 170003;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 170003:	//[Scri
					{
						switch(c)
						{
							case 'p':	eat();	state = 170004;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 170004:	//[Scrip
					{
						switch(c)
						{
							case 't':	eat();	state = 171000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 171xxx: Script
					case 171000:	//[Script
					{
						++stack;
						state = 0;
						break;
					}
					#endregion
					#endregion

					#region 18xxxx: C
					#region 180xxx:
					case 180000:	//[C
					{
						switch(c)
						{
							case 'o':	eat();	state = 180010;																									break;
							case 'u':	eat();	state = 180100;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180010:	//[Co
					{
						switch(c)
						{
							case 'm':	eat();	state = 180011;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180011:	//[Co
					{
						switch(c)
						{
							case 'p':	eat();	state = 180012;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180012:	//[Comp
					{
						switch(c)
						{
							case 'a':	eat();	state = 180013;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180013:	//[Compa
					{
						switch(c)
						{
							case 'n':	eat();	state = 180014;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180014:	//[Compan
					{
						switch(c)
						{
							case 'y':	eat();	state = 180015;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180015:	//[Company
					{
						switch(c)
						{
							case '_':	eat();	state = 180016;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180016:	//[Company_
					{
						switch(c)
						{
							case 'N':	eat();	state = 180020;																									break;
							case 'A':	eat();	state = 180030;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180020:	//[Company_N
					{
						switch(c)
						{
							case 'a':	eat();	state = 180021;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180021:	//[Company_Na
					{
						switch(c)
						{
							case 'm':	eat();	state = 180022;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180022:	//[Company_Nam
					{
						switch(c)
						{
							case 'e':	eat();	state = 181000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180030:	//[Company_A
					{
						switch(c)
						{
							case 'd':	eat();	state = 180031;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180031:	//[Company_Ad
					{
						switch(c)
						{
							case 'd':	eat();	state = 180032;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180032:	//[Company_Add
					{
						switch(c)
						{
							case 'r':	eat();	state = 180033;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180033:	//[Company_Adr
					{
						switch(c)
						{
							case 'e':	eat();	state = 180034;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180034:	//[Company_Addre
					{
						switch(c)
						{
							case 's':	eat();	state = 180035;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180035:	//[Company_Addres
					{
						switch(c)
						{
							case 's':	eat();	state = 180036;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180036:	//[Company_Address
					{
						switch(c)
						{
							case '1':	eat();	state = 182000;																									break;
							case '2':	eat();	state = 182000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180100:	//[Cu
					{
						switch(c)
						{
							case 's':	eat();	state = 180101;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180101:	//[Cus
					{
						switch(c)
						{
							case 't':	eat();	state = 180102;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180102:	//[Cust
					{
						switch(c)
						{
							case 'o':	eat();	state = 180103;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180103:	//[Custo
					{
						switch(c)
						{
							case 'm':	eat();	state = 180104;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180104:	//[Custom
					{
						switch(c)
						{
							case 'e':	eat();	state = 180105;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180105:	//[Custome
					{
						switch(c)
						{
							case 'r':	eat();	state = 180106;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180106:	//[Customer
					{
						switch(c)
						{
							case '_':	eat();	state = 180107;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180107:	//[Customer_
					{
						switch(c)
						{
							case 'N':	eat();	state = 180108;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180108:	//[Customer_N
					{
						switch(c)
						{
							case 'a':	eat();	state = 180109;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180109:	//[Customer_Na
					{
						switch(c)
						{
							case 'm':	eat();	state = 180110;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 180110:	//[Customer_Nam
					{
						switch(c)
						{
							case 'e':	eat();	state = 183000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 181xxx:	Company_Name
					case 181000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
								case ']':	eat();	state	= 0;																									break;
							default:	eat();																													break;
						}
						break;
					}
					#endregion

					#region 182xxx: Company_Address
					case 182000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 0;																										break;
							default:	eat();																													break;
						}
						break;
					}
					#endregion

					#region 183xxx: Customer_Name
					case 183000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 0;																										break;
							default:	eat();																													break;
						}
						break;
					}
					#endregion
					#endregion

					#region 19xxxx: A
					#region 190xxx:
					#region 1900xx:
					case 190000:	//[A
					{
						switch(c)
						{
							case 'p':	eat();	state = 190100;																									break;
							case 'l':	eat();	state = 190200;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 1901xx: Ap
					#region 19010x:
					case 190100:	//[Ap
					{
						switch(c)
						{
							case 'p':	eat();	state = 190101;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190101:	//[App
					{
						switch(c)
						{
							case 'l':	eat();	state = 190102;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190102:	//[Appl
					{
						switch(c)
						{
							case 'i':	eat();	state = 190103;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190103:	//[Appli
					{
						switch(c)
						{
							case 'c':	eat();	state = 190104;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190104:	//[Applic
					{
						switch(c)
						{
							case 'a':	eat();	state = 190105;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190105:	//[Applica
					{
						switch(c)
						{
							case 't':	eat();	state = 190106;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190106:	//[Applicat
					{
						switch(c)
						{
							case 'i':	eat();	state = 190107;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190107:	//[Applicati
					{
						switch(c)
						{
							case 'o':	eat();	state = 190108;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190108:	//[Applicatio
					{
						switch(c)
						{
							case 'n':	eat();	state = 190109;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190109:	//[Application
					{
						switch(c)
						{
							case '_':	eat();	state = 190110;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 19011x:
					case 190110:	//[Application_
					{
						switch(c)
						{
							case 'D':	eat();	state = 190120;																									break;
							case 'N':	eat();	state = 190130;																								break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 19012x:
					case 190120:	//[Application_D
					{
						switch(c)
						{
							case 'e':	eat();	state = 190121;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190121:	//[Application_De
					{
						switch(c)
						{
							case 's':	eat();	state = 190122;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190122:	//[Application_Des
					{
						switch(c)
						{
							case 'c':	eat();	state = 190123;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190123:	//[Application_Desc
					{
						switch(c)
						{
							case 'r':	eat();	state = 190124;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190124:	//[Application_Descr
					{
						switch(c)
						{
							case 'i':	eat();	state = 190125;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190125:	//[Application_Descri
					{
						switch(c)
						{
							case 'p':	eat();	state = 190126;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190126:	//[Application_Descrip
					{
						switch(c)
						{
							case 't':	eat();	state = 190127;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190127:	//[Application_Descript
					{
						switch(c)
						{
							case 'i':	eat();	state = 190128;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190128:	//[Application_Descripti
					{
						switch(c)
						{
							case 'o':	eat();	state = 190129;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190129:	//[Application_Descriptio
					{
						switch(c)
						{
							case 'n':	eat();	state = 191000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 19013x:
					case 190130:	//[Application_N
					{
						switch(c)
						{
							case 'a':	eat();	state = 190131;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190131:	//[Application_Na
					{
						switch(c)
						{
							case 'm':	eat();	state = 190132;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190132:	//[Application_Name
					{
						switch(c)
						{
							case 'e':	eat();	state = 192000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion
					#endregion

					#region 1902xx
					case 190200:	//[Al
					{
						switch(c)
						{
							case 'e':	eat();	state = 190201;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190201:	//[Ale
					{
						switch(c)
						{
							case 'r':	eat();	state = 190202;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 190202:	//[Aler
					{
						switch(c)
						{
							case 't':	eat();	state = 193000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion
					#endregion

					#region 191xxx:	Application_Description
					case 191000:
					{
						capture.Clear();
						state = 191001;
						break;
					}

					case 191001:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 191999;																									break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 191999:
					{
						this.App.Description	= capture.ToString().Trim();
						state	= 0;
						break;
					}
					#endregion

					#region 192xxx: Application_Name
					case 192000:
					{
						capture.Clear();
						state = 192001;
						break;
					}

					case 192001:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 192999;																									break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 192999:
					{
						this.App.Name		= capture.ToString().Trim().CorrectMSWord();
						state = 0;
						break;
					}
					#endregion

					#region 193xxx: Alert
					case 193000:
					{
						switch(c)
						{
							case EOL:
							case TAB:
							case ' ':	eat();																													break;
							case ']':	eat();	state = 193999;																									break;
							default:	error(syntaxError);																										break;
						}
						break;
					}

					case 193999:
					{
						state = 0;
						break;
					}
					#endregion
					#endregion

					#region 20xxxx: L
					#region 200xxx:
					case 200000:	//[L
					{
						switch(c)
						{
							case 'a':	eat();	state = 200001;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200001:	//[La
					{
						switch(c)
						{
							case 's':	eat();	state = 200002;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200002:	//[Las
					{
						switch(c)
						{
							case 't':	eat();	state = 200003;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200003:	//[Last
					{
						switch(c)
						{
							case '_':	eat();	state = 200004;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200004:	//[Last_
					{
						switch(c)
						{
							case 'M':	eat();	state = 200005;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200005:	//[Last_M
					{
						switch(c)
						{
							case 'o':	eat();	state = 200006;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200006:	//[Last_Mo
					{
						switch(c)
						{
							case 'd':	eat();	state = 200007;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200007:	//[Last_Mod
					{
						switch(c)
						{
							case 'i':	eat();	state = 200008;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200008:	//[Last_Modi
					{
						switch(c)
						{
							case 'f':	eat();	state = 200009;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200009:	//[Last_Modif
					{
						switch(c)
						{
							case 'i':	eat();	state = 200010;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200010:	//[Last_Modifi
					{
						switch(c)
						{
							case 'e':	eat();	state = 200011;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 200011:	//[Last_Modifie
					{
						switch(c)
						{
							case 'd':	eat();	state = 201000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 201xxx:	Last_Modified
					case 201000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 0;																										break;
							default:	eat();																													break;
						}
						break;
					}
					#endregion
					#endregion

					#region 21xxxx: v
					#region 210xxx:
					case 210000:	//[v
					{
						switch(c)
						{
							case 'o':	eat();	state = 210001;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 210001:	//[vo
					{
						switch(c)
						{
							case 'i':	eat();	state = 210002;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 210002:	//[voi
					{
						switch(c)
						{
							case 'c':	eat();	state = 210003;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 210003:	//[voic
					{
						switch(c)
						{
							case 'e':	eat();	state = 211000;	capture.Clear();																				break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 211xxx:	voice
					case 211000:
					{
						switch(c)
					{
							case EOF:
								{
									error(syntaxError);
									break;
								}
								case ']':	eat();	state = 211999;																									break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 211999:
					{
						string	voice	= capture.ToString().Trim().ToUpper();
						bool	found	= false;

						foreach(VoiceTalent voiceTalent in VoiceTalentDataAccess.Cache.Values)
						{
							if(voiceTalent.Name.ToUpper() == voice)
							{
								this.voiceTalent	= voiceTalent;

								found	= true;
								break;
							}
						}

						if(!found)
						{
							string message = string.IsNullOrWhiteSpace(voice) ? "This script references an unknown voice talent" : string.Format("This script references voice talent '{0}' which is not configured.", voice);

							if(!this.warnings.Contains(message))
								this.warnings.Add(message);

							this.voiceTalent	= null;
						}

						state = 0;
						break;
					}
					#endregion
					#endregion

					#region 22xxxx: T
					#region 220xxx:
					case 220000:	//[T
					{
						switch(c)
						{
							case 'a':	eat();	state = 220001;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 220001:	//[Ta
					{
						switch(c)
						{
							case 'r':	eat();	state = 220002;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 220002:	//[Tar
					{
						switch(c)
						{
							case 'g':	eat();	state = 220003;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 220003:	//[Targ
					{
						switch(c)
						{
							case 'e':	eat();	state = 220004;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 220004:	//[Targe
					{
						switch(c)
						{
							case 't':	eat();	state = 221000;	capture.Clear();																				break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 221xxx:	Target
					case 221000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
								case ']':	eat();	state = 221999;																									break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 221999:
					{
						state = 0;

						if(this.isModuleImport && components.Count > 0)
						{
							error("You can not import more than one Module.");
							break;
						}

						if(this.module != null)
						{
							if(components.Count == 0)
								this.App.Modules.RemoveAt(this.App.Modules.Count - 1);
							else
							{
								this.module.Components[language]	= components;
								if(this.module is InboundModule)
									this.App.Inbound			= new ModuleReference<InboundModule>(this.module as InboundModule, new ApplicationModuleResolver());
								else
								if(this.module is OutboundModule)
									this.App.Outbound			= new ModuleReference<OutboundModule>(this.module as OutboundModule, new ApplicationModuleResolver());
								else
									this.App.Modules.Add(new ModuleReference<SpeechModule>(this.module as SpeechModule, new ApplicationModuleResolver()));

								if(this.voiceTalent != null)
									this.module.VoiceTalents[language] = voiceTalent.Name;
							}
						}

						language	= "en";

						if(voiceTalent != null)
						{
							bool	vtFound = false;
							foreach(VoiceTalentName vt in this.App.VoiceTalents)
							{
								if(voiceTalent.Name == vt)
								{
									vtFound = true;
									break;
								}
							}
							if(!vtFound)
								this.App.VoiceTalents.Add(voiceTalent.Name);
						}

						string	moduleName	= capture.ToString().Trim().CorrectMSWord();
						if(moduleName.StartsWith("SP "))
						{
							string			englishName		= moduleName.Substring(3);
								//VoiceModule		englishModule	= null;
							englishModule = null;
							if (this.App.Inbound.Name == englishName)
								englishModule	= this.App.Inbound.Module;
							else
							if(this.App.Outbound.Name == englishName)
								englishModule	= this.App.Outbound.Module;
							else
							{
								foreach(ModuleReference<SpeechModule> smr in this.App.Modules)
								{
									if(smr.Name == englishName)
									{
										englishModule	= smr.Module;
										break;
									}
								}
							}

							if(englishModule != null)
							{
								language	= "sp";

								if(englishModule.Components.ContainsKey(language))
									components = englishModule.Components[language];
								else
									englishModule.Components.Add(language, components = new List<ModuleComponent>());

								this.module	= null;
								break;
							}
						}

						components						= new List<ModuleComponent>();
						suppress						= false;

						switch(moduleInterface)
						{
							case "INBOUND":
							{
								if(importInbound && this.App != null)
								{
									if(this.App.Inbound.Reference == 0)
										this.module = new InboundModule(ModuleDataAccess.NextId());
									else
										this.module	= new SpeechModule(ModuleDataAccess.NextId());
								}
								else
								{
									suppress	= true;
									this.module	= null;
								}
								break;
							}
							case "OUTBOUND":
							{
								if(importOutbound && this.App != null)
								{
									if(this.App.Outbound.Reference == 0)
										this.module = new OutboundModule(ModuleDataAccess.NextId());
									else
										this.module	= new SpeechModule(ModuleDataAccess.NextId());
								}
								else
								{
									suppress	= true;
									this.module	= null;
								}
								break;
							}
							default:
							{
								this.module = new SpeechModule(ModuleDataAccess.NextId());
								break;
							}
						}

						if(this.module != null)
						{
							this.module.Name					= moduleName;
							this.module.ApplicationId			= this.App.ApplicationId;

							if(this.voiceTalent != null && language != null)
							{
								Language	l = LanguageDataAccess.Load(language);

								if(language == this.voiceTalent.Language)
									this.module.VoiceTalents[language] = this.voiceTalent.Name;
							}
						}
						break;
					}
					#endregion
					#endregion

					#region 23xxxx: l
					#region 230xxx:
					case 230000:	//[l
					{
						switch(c)
						{
							case 'a':	eat();	state = 230001;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 230001:	//[la
					{
						switch(c)
						{
							case 'n':	eat();	state = 230002;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 230002:	//[lan
					{
						switch(c)
						{
							case 'g':	eat();	state = 230003;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 230003:	//[lang
					{
						switch(c)
						{
							case 'u':	eat();	state = 230004;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 230004:	//[langu
					{
						switch(c)
						{
							case 'a':	eat();	state = 230005;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 230005:	//[langua
					{
						switch(c)
						{
							case 'g':	eat();	state = 230006;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 230006:	//[languag
					{
						switch(c)
						{
							case 'e':	eat();	state = 231000;	capture.Clear();																				break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 231xxx:	language
					case 231000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
							case ']':	eat();	state = 231999;																									break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 231999:
					{
						language		= capture.ToString().Trim();

						if(language == string.Empty)
							error("No language code supplied, please add a Language code and try again.");
						else
						{
							if(!LanguageDataAccess.Contains(language))
							{
								Language	l	= LanguageDataAccess.Lookup(language);

								if(l == null)
								{
									error("Language name is not recognized");
									break;
								}
								else
									language	= l.Code;
							}

							if(!this.App.Languages.Contains(language))
								this.App.Languages.Add(language);

							state = 0;
						}
						break;
					}
					#endregion
					#endregion

					#region 24xxxx: M
					#region 240xxx:
					case 240000:	//[M
					{
						switch(c)
						{
							case 'e':	eat();	state = 240001;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240001:	//[Me
					{
						switch(c)
						{
							case 't':	eat();	state = 240002;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240002:	//[Met
					{
						switch(c)
						{
							case 'a':	eat();	state = 240003;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240003:	//[Meta
					{
						switch(c)
						{
							case 'd':	eat();	state = 240004;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240004:	//[Metad
					{
						switch(c)
						{
							case 'a':	eat();	state = 240005;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240005:	//[Metada
					{
						switch(c)
						{
							case 't':	eat();	state = 240006;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240006:	//[Metadat
					{
						switch(c)
						{
							case 'a':	eat();	state = 240007;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240007:	//[Metadata
					{
						switch(c)
						{
							case 'T':	eat();	state = 240008;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240008:	//[MetadataT
					{
						switch(c)
						{
							case 'a':	eat();	state = 240009;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240009:	//[MetadataTa
					{
						switch(c)
						{
							case 'g':	eat();	state = 240010;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}

					case 240010:	//[MetadataTag
					{
						switch(c)
						{
							case 's':	eat();	state = 241000;																									break;
							default:	error(unknownTag);																										break;
						}
						break;
					}
					#endregion

					#region 241xxx:	MetadataTags
					case 241000:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
								case EOL:
							case TAB:
							case ' ':	eat();																													break;
							case ']':	eat();	state = 0;																										break;
							default:	eat();	state = 241001; capture.Clear(); capture.Append(c);																break;
						}
						break;
					}

					case 241001:
					{
						switch(c)
						{
							case EOF:
								{
									error(syntaxError);
									break;
								}
								case ']':	eat();	state = 241999;																									break;
							default:	eat();	capture.Append(c);																								break;
						}
						break;
					}

					case 241999:
					{
						foreach(string l in capture.ToString().Split(EOL))
						{
							int	pos	= l.IndexOf(" Tag: ");
							if(pos >= 0)
							{
								string	key		= l.Substring(0, pos).Trim();
								string	value	= l.Substring(pos+6).Trim();

								tags[key] = value;
							}
						}

						state = 0;
						break;
					}
					#endregion
					#endregion

					case -1:
						throw new Exception(string.Format("Line {0}: {1}", line, errorMessage));

					default:
						throw new Exception(string.Format("Unhandled state {0}", state));
				}
			}
		}
		void ApplySemantic(StringBuilder capture)
		{
			var semantic = capture.ToString();
			if (semantic.Equals("AMD", StringComparison.InvariantCultureIgnoreCase) ||
				semantic.Equals("MSG", StringComparison.InvariantCultureIgnoreCase))
				this.enableAMD = true;
			else
				questionSemantics.Add(semantic);
		}

		private void ValidateVoiceTalentLanguageCombo()
		{
			if ((this.voiceTalent != null) && (language != null))
			{
				Language l = LanguageDataAccess.Load(language);
				if ((module != null) || (englishModule != null))
				{
					VoiceModule voiceModule = null;
					if (this.module != null)
						voiceModule = this.module;
					else if (englishModule != null)
						voiceModule = englishModule;

					if (voiceModule != null)
					{
						if (language != this.voiceTalent.Language)
						{
							string warningMessage = string.Format
								("Module '{0}' uses voice talent '{1}' which does not match language '{2}.'",
									voiceModule.Name,
									this.voiceTalent.Name,
									l.Name
								);
							if (this.warnings.Contains(warningMessage) == false)
								this.warnings.Add(warningMessage);
						}
					}
				}
			}
		}
		#endregion
		#endregion
	}
}
