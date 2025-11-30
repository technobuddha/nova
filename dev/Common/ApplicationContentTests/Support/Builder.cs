using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Directories;
using Eliza.Nova.Common.ApplicationContent.Objects.Genders;
using Eliza.Nova.Common.ApplicationContent.Objects.Grammars;
using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using System;
using System.Collections.Generic;
using System.Text;
using LanguageCode = System.String;
using VoiceTalentName = System.String;
using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	public static partial class Builder
	{
		#region Fields
		private static Random random = new Random((int)DateTime.Now.Ticks);
		#endregion

		#region Methods
		#region Applications
		public static SpeechApplication RandomSpeechApplication(int min=1, int max=5)
		{
			SpeechApplication speech			= new SpeechApplication();
			speech.IsRandom						= true;
			speech.Name							= RandomWord();
			speech.Description					= RandomParagraph();
			speech.PopulationType				= RandomPopulationType();
			speech.VoiceTalents					= GenerateList<VoiceTalentName>(() => ChooseVoiceTalent().Name, 1, Math.Min(RandomVoiceTalents.Count, 5));

			speech.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));
			speech.Definitions.Append(RandomVariables(speech));
			speech.Definitions.Append(RandomAlternations(speech));
			speech.Definitions.Append(RandomConstants(speech));

			speech.Flow.SetReference(		random.Next(1000000), FlowModule.DefaultName, FlowModule.ModuleType	);
			speech.Inbound.SetReference(	random.Next(1000000), FlowModule.DefaultName, FlowModule.ModuleType	);
			speech.Outbound.SetReference(	random.Next(1000000), FlowModule.DefaultName, FlowModule.ModuleType	);

			int	i = -0;
			speech.Modules			= GenerateList<ModuleReference<SpeechModule>>
			(	()=>
				{	ModuleReference<SpeechModule> reference = new ModuleReference<SpeechModule>();
					reference.SetReference( -random.Next(100000), string.Format("Module#{0}", ++i), SpeechModule.ModuleType);
					return reference;
				},
				min,
				max
			);

			return speech;
		}

		public static SpeechApplication PopulateSpeechApplication(SpeechApplication speech)
		{
			speech.Flow.Module					= RandomFlowModule(speech, 0, 0);
			speech.Inbound.Module				= RandomInboundModule(speech, 0, 0);
			speech.Outbound.Module				= RandomOutboundModule(speech, 0, 0);

			foreach(ModuleReference<SpeechModule> reference in speech.Modules)
				reference.Module	= RandomSpeechModule(speech, 0, 0);

			speech.Flow.Module.Components						= GenerateList<ModuleComponent>(()=> RandomModuleComponent(speech, false, false, true));
			speech.Inbound.Module.Components["en"]				= GenerateList<ModuleComponent>(()=> RandomModuleComponent(speech, false, false, false));
			speech.Inbound.Module.EndOfCampaignMessage["en"]	= GenerateList<ModuleComponent>(()=> RandomModuleComponent(speech, false, false, false));
			speech.Outbound.Module.Components["en"]				= GenerateList<ModuleComponent>(()=> RandomModuleComponent(speech, false, false, false));
			speech.Outbound.Module.AnsweringMachine["en"]		= GenerateList<ModuleComponent>(()=> RandomModuleComponent(speech, false, false, false));

			foreach(ModuleReference<SpeechModule> reference in speech.Modules)
				reference.Module.Components["en"]			= GenerateList<ModuleComponent>(()=> RandomModuleComponent(speech, false, false, false), 3, 5);

			return speech;
		}

		public static SmsApplication RandomSmsApplication(int min=1, int max=5)
		{
			SmsApplication			sms				= new SmsApplication();
			sms.IsRandom							= true;
			sms.Name								= RandomWord(5,10);
			sms.Description							= RandomParagraph(5,10,5,10, ".");
			sms.PopulationType						= RandomPopulationType();

			sms.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));
			sms.Definitions.Append(RandomVariables(sms));
			sms.Definitions.Append(RandomAlternations(sms));
			sms.Definitions.Append(RandomConstants(sms));

			sms.Flow.SetReference(	random.Next(1000000), FlowModule.DefaultName, FlowModule.ModuleType	);
			
			int	i = -0;
			sms.Modules			= GenerateList<ModuleReference<SmsModule>>
			(	()=>
				{	ModuleReference<SmsModule> reference = new ModuleReference<SmsModule>();
					reference.SetReference( -random.Next(100000), string.Format("Module#{0}", ++i), SmsModule.ModuleType);
					return reference;
				},
				min,
				max
			);

			return sms;
		}

		public static SmsApplication PopulateSmsApplication(SmsApplication sms)
		{
			sms.Flow.Module					= RandomFlowModule(sms, 0, 0);
			sms.Help						= RandomPromptList(sms);
			sms.Stop						= RandomPromptList(sms);


			foreach(ModuleReference<SmsModule> reference in sms.Modules)
				reference.Module	= RandomSmsModule(sms, 0, 0);

			sms.Flow.Module.Components			= GenerateList<ModuleComponent>(()=> RandomModuleComponent(sms, false, false, true));

			foreach(ModuleReference<SmsModule> reference in sms.Modules)
				reference.Module.Components["en"]	= GenerateList<ModuleComponent>(()=> RandomModuleComponent(sms, false, false, false));

			return sms;
		}

		public static EmailApplication RandomEmailApplication()
		{
			EmailApplication	email			= new EmailApplication();
			email.IsRandom						= true;
			email.Name							= RandomWord();
			email.Description					= RandomParagraph();
			email.PopulationType				= RandomPopulationType();

			email.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));
			email.Definitions.Append(RandomVariables(email));
			email.Definitions.Append(RandomAlternations(email));
			email.Definitions.Append(RandomConstants(email));

			return email;
		}

		public static EmailApplication PopulateEmailApplication(EmailApplication email)
		{
			email.Flow.Module					= RandomFlowModule(email, 0, 0);

			foreach(ModuleReference<EmailModule> reference in email.Modules)
				reference.Module	= RandomEmailModule(email, 0, 0);

			email.Flow.Module.Components			= GenerateList<ModuleComponent>(()=> RandomModuleComponent(email, false, false, true));

			return email;
		}

		public static MultimodalApplication RandomMultimodalApplication()
		{
			MultimodalApplication	mma		= new MultimodalApplication();
			mma.IsRandom					= true;
			mma.Name						= RandomWord();
			mma.Description					= RandomParagraph();
			mma.PopulationType				= RandomPopulationType();

			mma.Definitions.Append(Application.GetStandardDefinitions("multimodalApplication"));
			mma.Definitions.Append(RandomVariables(mma));
			mma.Definitions.Append(RandomAlternations(mma));
			mma.Definitions.Append(RandomConstants(mma));

			return mma;
		}

		public static MultimodalApplication PopulateMultimodalApplication(MultimodalApplication multi)
		{
			return multi;
		}
		#endregion

		#region Random String Generation
		public static string RandomWord(int minWordLength=5, int maxWordLength=10)
		{
			int size = random.Next(minWordLength, maxWordLength+1);

			StringBuilder builder = new StringBuilder();
			char ch;
			for (int i = 0; i < size; i++)
			{
				ch = Convert.ToChar(Convert.ToInt32(Math.Floor(26 * random.NextDouble() + 65)));
				builder.Append(ch);
			}

			return builder.ToString();
		}

		public static string RandomWords(int minWords=1, int maxWords=5, int minWordLength=5, int maxWordLength=10)
		{
			int size = random.Next(minWords, maxWords+1);

			StringBuilder builder = new StringBuilder();
			for (int i = 0; i < size; i++)
			{
				if(i > 0) builder.Append(' ');
				builder.Append(RandomWord(minWordLength, maxWordLength));
			}

			return builder.ToString();
		}

		public static string RandomSentence(int minWords=1, int maxWords=5, string punctuation="", int minWordLength=2, int maxWordLength=5)
		{
			StringBuilder sb = new StringBuilder();
			int wordCount = random.Next(minWords, maxWords+1);

			for (int i = 0; i <= wordCount; i++)
			{
				if(i > 0) sb.Append(" ");
				sb.Append(RandomWord(minWordLength, maxWordLength+1));
			}
			sb.Append(punctuation);

			return sb.ToString();
		}

		public static string RandomSentenceFragments(int minFragments=1, int maxFragments=3)
		{
			var	text	= string.Empty;
			int	size	= random.Next(minFragments, maxFragments+1);

			for(int i = 0; i < size; ++i)
			{
				if(i > 0) text += " ";

				text += RandomWords();
				if(random.Next(2) == 0) text += ".";
			}

			return text;
		}

		public static string RandomParagraph(int minSentences=1, int maxSentences=5, int minWords=1, int maxWords=5, string punctuation=".", int minWordLength=2, int maxWordLength=5)
		{
			StringBuilder	sb = new StringBuilder();
			int				sc = random.Next(minSentences, maxSentences+1);

			for(int i = 0; i < sc; i++)
			{
				if(i > 0) sb.Append("  ");
				sb.Append(RandomSentence(minWords, maxWords, punctuation, minWordLength, maxWordLength));
			}

			return sb.ToString();
		}
		#endregion

		#region Misc
		private static SpokenAs RandomSpokenAs()
		{
			switch(random.Next(18))
			{
				case  0:	return SpokenAs.FirstName;
				case  1:	return SpokenAs.LastName;
				case  2:	return SpokenAs.FullName;
				case  3:	return SpokenAs.Phone;
				case  4:	return SpokenAs.Address;
				case  5:	return SpokenAs.Text;
				case  6:	return SpokenAs.CommercialEntity;
				case  7:	return SpokenAs.DrugName;
				case  8:	return SpokenAs.NdcDrugNameOnly;
				case  9:	return SpokenAs.NdcDrugName;
				case 10:	return SpokenAs.Date;
				case 11:	return SpokenAs.Time;
				case 12:	return SpokenAs.Year;
				case 13:	return SpokenAs.DateMDY;
				case 14:	return SpokenAs.Digits;
				case 15:	return SpokenAs.AlphaDigits;
				case 16:	return SpokenAs.DTMF;
				default:	return SpokenAs.Number;
			}
		}

		private	static DirectoryType RandomDirectoryType()
		{
			switch(random.Next(3))
			{
				case 0:		return DirectoryType.Application;
				case 1:		return DirectoryType.Folder;
				default:	return DirectoryType.Root0;
			}
		}

		public static ApplicationPopulationType RandomPopulationType()
		{
			switch(random.Next(4))
			{
				case 0:		return ApplicationPopulationType.Adult;
				case 1:		return ApplicationPopulationType.Pediatric;
				case 2:		return ApplicationPopulationType.GenderNeutral;
				default:	return ApplicationPopulationType.Household;
			}
		}

		private static ConditionOperator RandomConditionOperator()
		{
			switch(random.Next(4))
			{
				case 0:		return ConditionOperator.IS;
				case 1:		return ConditionOperator.ISNOT;
				case 2:		return ConditionOperator.GREATERTHAN;
				default:	return ConditionOperator.LESSTHAN;
			}
		}

		private static ConditionConjunction RandomConditionConjunction()
		{
			switch(random.Next(2))
			{
				case 0:		return ConditionConjunction.AND;
				default:	return ConditionConjunction.OR;
			}
		}

		private static LoopType RandomLoopType()
		{
			switch(random.Next(2))
			{
				case 0:		return LoopType.CountBased;
				default:	return LoopType.TimeBased;
			}
		}

		private static int RandomLoopCount()
		{
			return random.Next(2, 11);
		}

		private static string RandomTimeSpan()
		{
			return new TimeSpan(random.Next(11) * 150000000).ToString("c");
		}

		private static ModuleActionType RandomModuleActionType(bool inLoop)
		{
			switch(random.Next(inLoop ? 10 : 9))
			{
				case 0:		return ModuleActionType.ExitModule;
				case 1:		return ModuleActionType.EndCall;
				case 2:		return ModuleActionType.GetUsersByPhone;
				case 3:		return ModuleActionType.GetUsersByMrn;
				case 4:		return ModuleActionType.SetCallResult;
				case 5:		return ModuleActionType.SetNextInboundUser;
				case 6:		return ModuleActionType.SetLanguage;
				case 7:		return ModuleActionType.SetDefinition;
				case 8:		return ModuleActionType.Delay;
				default:	return ModuleActionType.ExitLoop;
			}
		}

		private static CallResult RandomCallResult()
		{
			switch(random.Next(8))
			{
				case 0:		return CallResult.CORRECT_PERSON;
				case 1:		return CallResult.INBOUND;
				case 2:		return CallResult.MSG_DECLINED;
				case 3:		return CallResult.DONT_CALL;
				case 4:		return CallResult.MSG_HUMAN;
				case 5:		return CallResult.MSG_MACHINE;
				case 6:		return CallResult.NO_CONTINUE;
				default:	return CallResult.WRONG_NUMBER;
			}
		}
		#endregion

		#region AudioPrompts
		public static AudioPrompt CreateRandomAudioPrompt(int minSentences=1, int maxSentences=5, int minWords=1, int maxWords=5, int minWordLength=2, int maxWordLength=5)
		{
			DateTime now = DateTime.Now;

			int	year	= now.Year - random.Next(1, 15);
			int	month	= random.Next(1, 13);
			int	day		= random.Next(1, DateTime.DaysInMonth(year, month)+1);

			StorageDevice	storageDevice;
			switch(random.Next(2))
			{
				case 0:		storageDevice = StorageDevice.Memory;		break;
				default:	storageDevice = StorageDevice.S3;			break;
			}

			StringBuilder	id = new StringBuilder(40);
			for(int i = 0; i < 40; ++i)
				id.Append( "0123456789abcdef"[random.Next(0, 16)] );

			return new AudioPrompt
			(	id.ToString(),
				RandomParagraph(),
				RandomWord(),
				RandomWord(),
				RandomWord(),
				RandomSentence(),
				RandomParagraph(),
				new DateTime(year, month, day),
				new TimeSpan(random.Next(1, 450) * TimeSpan.TicksPerSecond/10),
				storageDevice,
				random.Next(2) == 0
			);
		}
		#endregion

		#region Conditions
		public static Condition	RandomCondition(Application application)
		{
			switch(random.Next(6))
			{
				case 0:		return RandomConditionGroup(application);
				default:	return RandomConditionExpr(application);
			}
		}

		public static Condition RandomCondition(int minConditions=2, int maxConditions=5)
		{
			switch(random.Next(6))
			{
				case 0:		return RandomConditionGroup(minConditions, maxConditions);
				default:	return RandomConditionExpr();
			}
		}

		public static ConditionGroup RandomConditionGroup(Application application, int minConditions=2, int maxConditions=5)
		{
			List<Condition>			conditions	= new List<Condition>();
			int						count		= random.Next(minConditions, maxConditions+1);

			for(int i = 0; i < count; ++i)
			{
				conditions.Add(RandomCondition(application));
			}

			return new ConditionGroup(RandomConditionConjunction(), conditions);
		}

		public static ConditionGroup RandomConditionGroup(int minConditions=2, int maxConditions=5)
		{
			List<Condition>			conditions	= new List<Condition>();
			int						count		= random.Next(minConditions, maxConditions+1);

			for(int i = 0; i < count; ++i)
				conditions.Add(RandomCondition());

			return new ConditionGroup(RandomConditionConjunction(), conditions);
		}

		public static ConditionExpression	RandomConditionExpr(Application application)
		{
			Definition				definition	= PickDefinition(application, false, true, true, true, true, false, false);
			string		value;

			if(definition is Variable)
			{
				Variable variable	= definition as Variable;
				if(variable.ValueOptions.Count > 0)
				{
					int	index			= random.Next(0, variable.ValueOptions.Count);
					value				= variable.ValueOptions[index];
				}
				else
					value				= RandomWord();
			}
			else
			{
				value				= RandomWord();
			}

			return new ConditionExpression(definition.Name, RandomConditionOperator(), value);
		}

		public static ConditionExpression	RandomConditionExpr()
		{
			return new ConditionExpression(RandomWord(), RandomConditionOperator(), RandomWord());
		}
		#endregion

		#region Definitions
		//----------//
		public static RetrieveFrom RandomRetrieveFrom()
		{
			switch(random.Next(0, 4))
			{
				case 0:		return RetrieveFrom.User;
				case 1:		return RetrieveFrom.System;
				case 2:		return RetrieveFrom.Question;
				default:	return RetrieveFrom.Internal;
			}
		}

		public static Definition PickDefinition(Application application, bool includeAlternations, bool includeConstants, bool includeParameters, bool includeVariables, bool includeSchedules, bool includeSynthesized, bool includeQuestions=true)
		{
			while(true)
			{
				List<Definition>	list	= new List<Definition>();
				foreach(Definition definition in application.Definitions.Values)
				{
					if(includeAlternations	&& definition is Alternation)
						list.Add(definition);
					else
					if(includeConstants		&& definition is Constant)
						list.Add(definition);
					else
					if(includeParameters	&& definition is Parameter)
						list.Add(definition);
					else
					if(includeVariables		&& definition is Variable)
					{
						if(!definition.Name.StartsWith("Question ") || includeQuestions)
							list.Add(definition);
					}
					else
					if(includeSchedules		&& definition is Schedule)
					{
						list.Add(definition);
					}
					else
					if(includeSynthesized	&& definition is Synthesized)
					{
						list.Add(definition);
					}
				}

				if(list.Count > 0)
					return list[random.Next(0, list.Count)];
				else
					return null;
			}
		}

		public static Definition RandomDefinition()
		{
			switch(random.Next(6))
			{
				case 0:		return RandomVariable();
				case 1:		return RandomParameter();
				case 2:		return RandomAlternation();
				case 3:		return RandomConstant();
				case 4:		return RandomSchedule();
				default:	return RandomSynthesized();
			}
		}

		//Alternations
		public static Alternation RandomAlternation(Application application)
		{
			while(true)
			{
				string name	= RandomWord();

				if(!application.Definitions.ContainsKey(name.ToLower()))
				{
					Variable					variable	= PickDefinition(application, false, false, false, true, false, false, false) as Variable;
					Dictionary<string, string>	mappings	= new Dictionary<string, string>();

					for(int i = 0; i < variable.ValueOptions.Count; ++i)
						mappings.Add(variable.ValueOptions[i], RandomWord());

					return new Alternation(name, variable.Name, mappings);
				}
			}
		}

		public static Dictionary<string, Definition> RandomAlternations(Application application, int minAlternations = 5, int maxAlternations = 25)
		{
			Dictionary<string, Definition>	result	= new Dictionary<string, Definition>();
			int								count	= random.Next(minAlternations, maxAlternations+1);

			for(int i = 0; i < count; ++i)
			{
				while(true)
				{
					Alternation	alternation = RandomAlternation(application);
					if(!result.ContainsKey(alternation.Name))
					{
						result.Add(alternation.Name.ToLower(), alternation);
						break;
					}
				}
			}

			return result;
		}

		public static Alternation RandomAlternation()
		{
			return new Alternation
			{	Name			= RandomWord(),
				VariableName	= RandomWord(),
				Mappings		= GenerateDictionary<string, string>(()=> RandomWord(), ()=>RandomWord())
			};
		}

		//Constants
		public static Constant RandomConstant(Application application)
		{
			while(true)
			{
				Constant	constant = new Constant(RandomWord(), RandomWords());
				if(!application.Definitions.ContainsKey(constant.Name.ToLower()))
					return constant;
			}
		}
				
		public static Dictionary<string, Definition> RandomConstants(Application application, int min=1, int max=5)
		{
			Dictionary<string, Definition>	result	= new Dictionary<string, Definition>();
			int								count	= random.Next(min, max+1);

			for (int i = 0; i <= count; i++)
			{
				while(true)
				{
					Constant	constant = RandomConstant(application);
					if(!result.ContainsKey(constant.Name))
					{
						result.Add(constant.Name.ToLower(), constant);
						break;
					}
				}
			}

			return result;
		}

		public static Constant RandomConstant()
		{
			return new Constant
			(	RandomWord(),
				RandomWords()
			);
		}

		//Parameter
		public static Parameter RandomParameter()
		{
			return new Parameter
			(	name:			RandomWord(),
				spokenAs:		RandomSpokenAs(),
				retrieveFrom:	RandomRetrieveFrom()
			);
		}

		//Variables
		public static Variable RandomVariable(Application application, int min=2, int max=5)
		{
			while(true)
			{
				Variable variable = new Variable
				{
					Name			= RandomWord(),
					ValueOptions	= GenerateList<string>(()=> RandomWord(), min, max)
				};

				if(!application.Definitions.ContainsKey(variable.Name.ToLower()))
					return variable;
			}
		}


		public static Variable RandomVariable(int min=2, int max=5)
		{
			return new Variable
			(	name:			RandomWord(),
				valueOptions:	GenerateList<string>(()=>RandomWord(), min, max),
				retrieveFrom:	RandomRetrieveFrom(),
				language:		null
			);
		}

		public static Dictionary<string, Definition> RandomVariables(Application application, int minVariables=5, int maxVariables=25)
		{
			Dictionary<string, Definition>	result	= new Dictionary<string, Definition>();
			int								count	= random.Next(minVariables, maxVariables+1);

			for(int i = 0; i < count; ++i)
			{
				while(true)
				{
					Variable	variable	= RandomVariable(application);
					if(!result.ContainsKey(variable.Name))
					{
						result.Add(variable.Name.ToLower(), variable);
						break;
					}
				}
			}

			return result;
		}

		//ScheduleRange
		public static ScheduleRange RandomScheduleRange()
		{
			StringBuilder	dow	= new StringBuilder();

			while(dow.Length == 0)
			{
				if(random.Next(2) == 0)	dow.Append("Mo");
				if(random.Next(2) == 0) dow.Append("Tu");
				if(random.Next(2) == 0) dow.Append("We");
				if(random.Next(2) == 0) dow.Append("Th");
				if(random.Next(2) == 0) dow.Append("Fr");
				if(random.Next(2) == 0) dow.Append("Sa");
				if(random.Next(2) == 0) dow.Append("Su");
			}

			int	minutes	= random.Next(23 * 60);

			TimeSpan	startTime	= new TimeSpan(0, minutes, 0);
			TimeSpan	endTime		= startTime.Add(new TimeSpan(0, random.Next(((24*60)-1) - minutes)+1, 0));

			return new ScheduleRange(dow.ToString(), startTime.ToString(@"hh\:mm"), endTime.ToString(@"hh\:mm"));
		}

		//Schedule
		public static Schedule RandomSchedule(int min=1, int max=5)
		{
			Schedule	schedule	= new Schedule(RandomWord());
			int			ranges		= random.Next(min, max+1);

			while(schedule.Ranges.Count < ranges)
			{
				ScheduleRange	range	= RandomScheduleRange();
				bool			isOK	= true;

				foreach(ScheduleRange sr in schedule.Ranges)
				{
					if(sr.OverlapsWith(range))
					{
						isOK = false;
						break;
					}
				}

				if(isOK)
					schedule.AddRange(range);
			}

			return schedule;
		}

		//Synthesized
		public static Synthesized RandomSynthesized()
		{
			Synthesized	syn		= new Synthesized(RandomWord());

			switch(random.Next(2))
			{
				case 0:
				{
					syn.SynthesisType	= SynthesisType.Tone;
					syn.Duration		= random.Next(100, 5001);
					syn.Frequency		= random.Next(20, 20001);
					break;
				}

				default:
				{
					syn.SynthesisType	= SynthesisType.Silence;
					syn.Duration		= random.Next(100, 5001);
					break;
				}
			}

			return syn;
		}
		#endregion

		#region Directories
		public static DirectoryLeaf CreateRandomDirectoryLeaf()
		{
			return new DirectoryLeaf
			(	type:		RandomDirectoryType(),
				identifier:			random.Next(100000),
				name:		RandomWord(),
				level:		random.Next(5)
			);
		}
		#endregion

		#region Genders
		public static Gender RandomGender()
		{
			return new Gender(RandomWord());
		}
		#endregion

		#region Grammars
		public static GrammarDefinition RandomGrammarDefinition(int minSentences=1, int maxSentences=5, int minWords=1, int maxWords=5, int minWordLength=2, int maxWordLength=5)
		{
			GrammarDefinitionType	gdt;
			switch(random.Next(2))
			{
				case 0:		gdt = GrammarDefinitionType.Mappings;		break;
				default:	gdt = GrammarDefinitionType.Template;		break;
			}

			OutreachType			ot;
			switch(random.Next(2))
			{
				case 0:		ot = OutreachType.Speech;	break;
				default:	ot = OutreachType.SMS;		break;
			}

			return new GrammarDefinition
			(	RandomWord(minWordLength, maxWordLength),
				ot,
				gdt,
				RandomWord(minWordLength, maxWordLength),
				RandomParagraph(minSentences, maxSentences, minWords, maxWords, "\n", minWordLength, maxWordLength)
			);
		}
		#endregion

		#region Languages
		public static Language RandomLanguage(int minWordLength=2, int maxWordLength=5)
		{
			return new Language { Name= RandomWord(2, 2), Code=RandomWord(minWordLength, maxWordLength) };
		}
		#endregion

		#region Modules
		public static FlowModule RandomFlowModule(Application application, int min=1, int max=5)
		{
			return	new FlowModule
			{
				IsRandom				= true,
				ApplicationId			= application.ApplicationId,
				Name					= "Flow Module",
				Components				= GenerateList<ModuleComponent>(() => RandomModuleComponent(application, false, false, true), min, max)
			};
		}

		public static FlowModule RandomFlowModule(int min=1, int max=5)
		{
			return new FlowModule
			{
				IsRandom			= true,
				ApplicationId		= null,
				Name				= "Flow Module",
				Components			= GenerateList<ModuleComponent>(()=> RandomModuleComponent(false, false, true), min, max)
			};
		}

		public static InboundModule RandomInboundModule(Application application, int min=1, int max=5)
		{
			return new InboundModule
			{
				IsRandom				= true,
				ApplicationId			= application.ApplicationId,
				Name					= "Inbound Module",
				Components				= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(application, false, false, false), min, max) } },
				EndOfCampaignMessage	= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(application, false, false, false), min, max) } },
				VoiceTalents			= new Dictionary<LanguageCode, VoiceTalentName> { { "en", ChooseVoiceTalent(application).Name } }
			};
		}

		public static InboundModule RandomInboundModule(int min=1, int max=5)
		{
			return new InboundModule
			{
				IsRandom				= true,
				ApplicationId			= null,
				Name					= "Inbound Module",
				Components				= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(false, false, false), min, max) } },
				EndOfCampaignMessage	= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(false, false, false), min, max) } },
				VoiceTalents			= new Dictionary<LanguageCode, VoiceTalentName> { { "en", RandomVoiceTalent().Name } }
			};
		}

		public static OutboundModule RandomOutboundModule(Application application, int min=1, int max=5)
		{
			return new OutboundModule
			{
				IsRandom				= true,
				ApplicationId			= application.ApplicationId,
				Name					= "Outbound Module",
				Components				= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(application, false, false, false), min, max) } },
				AnsweringMachine		= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(application, false, false, false), min, max) } },
				VoiceTalents			= new Dictionary<LanguageCode, VoiceTalentName> { { "en", ChooseVoiceTalent(application).Name } }
			};
		}

		public static OutboundModule RandomOutboundModule(int min=1, int max=5)
		{
			return new OutboundModule
			{
				IsRandom				= true,
				ApplicationId			= null,
				Name					= "Outbound Module",
				Components				= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(false, false, false), min, max) } },
				AnsweringMachine		= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(false, false, false), min, max) } },
				VoiceTalents			= new Dictionary<LanguageCode, VoiceTalentName> { { "en", RandomVoiceTalent().Name } }
			};
		}

		public static SpeechModule RandomSpeechModule(SpeechApplication application, int min=1, int max=5)
		{
			return	new SpeechModule
			{
				IsRandom			= true,
				ApplicationId		= application.ApplicationId,
				Name				= RandomWords(),
				ModuleTags			= GenerateDictionary<string, string>(()=> RandomWord(), ()=>RandomWord()),
				Components			= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(application, false, false, false), min, max) } },
				VoiceTalents		= new Dictionary<LanguageCode, VoiceTalentName> { { "en", ChooseVoiceTalent(application).Name } }
			};
		}

		public static SpeechModule RandomSpeechModule(int min=1, int max=5)
		{
			return	new SpeechModule
			{
				IsRandom			= true,
				ApplicationId		= null,
				Name				= RandomWords(),
				ModuleTags			= GenerateDictionary<string, string>(()=> RandomWord(), ()=>RandomWord()),
				Components			= new Dictionary<string, List<ModuleComponent>>	{ { "en", GenerateList<ModuleComponent>(()=> RandomModuleComponent(false, false, false), min, max) } },
				VoiceTalents		= new Dictionary<LanguageCode, VoiceTalentName>	{ { "en", RandomVoiceTalent().Name } }
			};
		}

		public static SmsModule RandomSmsModule(Application application, int min=1, int max=5)
		{
			return new SmsModule
			{
				IsRandom			= true,
				ApplicationId		= application.ApplicationId,
				Name				= RandomSentence(),
				ModuleTags			= GenerateDictionary<string, string>(() => RandomWord(), ()=> RandomWord()),
				Components			= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(() => RandomModuleComponent(application, false, false, false), min, max) } }
			};
		}

		public static SmsModule RandomSmsModule()
		{
			return new SmsModule
			{
				IsRandom				= true,
				ApplicationId			= null,
				Name					= RandomSentence(),
				ModuleTags				= GenerateDictionary<string, string>(() => RandomWord(), ()=> RandomWord()),
				Components				= new Dictionary<string, List<ModuleComponent>> { { "en", GenerateList<ModuleComponent>(() => RandomModuleComponent(false, false, false)) } }
			};
		}

		public static EmailModule RandomEmailModule(Application application, int min=1, int max=5)
		{
			return new EmailModule
			{
				IsRandom			= true,
				ApplicationId		= application.ApplicationId,
				Name				= RandomSentence(),
				ModuleTags			= GenerateDictionary<string, string>(() => RandomWord(), ()=> RandomWord()),
			};
		}

		public static EmailModule RandomEmailModule()
		{
			return new EmailModule
			{
				IsRandom				= true,
				ApplicationId			= null,
				Name					= RandomSentence(),
				ModuleTags				= GenerateDictionary<string, string>(() => RandomWord(), ()=> RandomWord()),
			};
		}

		public static ModuleReference<T> RandomModuleReference<T>() where T: Module, new()
		{
			ModuleReference<T>	reference = new ModuleReference<T>();
			reference.SetReference( random.Next(1000000), RandomWord(), RandomWord() );
			return reference;
		}
		#endregion

		#region ModuleComponents
		private static ModuleComponent RandomModuleComponent(Application application, bool inLoop, bool inCondition, bool isFlow, int level=0)
		{
			if(isFlow)
			{
				switch(random.Next((inLoop || inCondition) ? (random.Next(3) == 0 ? 5 : 3) : 5))
				{
					case 0:		return RandomModuleAction(application, inLoop);
					case 1:		return RandomNote();
					case 2:		return RandomGoTo(application);
					case 3:		return RandomConditionBlock(application, inLoop, inCondition, isFlow, level);
					default:	return RandomLoopBlock(application, isFlow, inLoop, inCondition, level);
				}
			}
			else
			{
				switch(random.Next((inLoop || inCondition) ? (random.Next(3) == 0 ? 7 : 5) : 7))
				{
					case 0:		return RandomModuleAction(application, inLoop);
					case 1:		return RandomNote();
					case 2:		return RandomQuestion(application);
					case 3:		return RandomStatement(application);
					case 4:		return RandomTransfer(application);
					case 5:		return RandomConditionBlock(application, inLoop, inCondition, isFlow, level);
					default:	return RandomLoopBlock(application, isFlow, inLoop, inCondition, level);
				}
			}
		}

		private static ModuleComponent RandomModuleComponent(bool inLoop, bool inCondition, bool isFlow, int level=0)
		{
			if(isFlow)
			{
				switch(random.Next((inLoop || inCondition) ? (random.Next(5) == 0 ? 5 : 3) : 5))
				{
					case 0:		return RandomModuleAction(inLoop);
					case 1:		return RandomNote();
					case 2:		return RandomGoTo();
					case 3:		return RandomConditionBlock(isFlow, inLoop, inCondition, level);
					default:	return RandomLoopBlock(isFlow, inLoop, inCondition, level);
				}
			}
			else
			{
				switch(random.Next((inLoop || inCondition) ? (random.Next(5) == 0 ? 7 : 5) : 7))
				{
					case 0:		return RandomModuleAction(inLoop);
					case 1:		return RandomNote();
					case 2:		return RandomQuestion();
					case 3:		return RandomStatement();
					case 4:		return RandomTransfer();
					case 5:		return RandomConditionBlock(isFlow, inLoop, inCondition, level);
					default:	return RandomLoopBlock(isFlow, inLoop, inCondition, level);
				}
			}
		}

		//----------//
		public static ConditionBlock RandomConditionBlock(Application application, bool inLoop, bool inCondition, bool isFlow, int level)
		{
			int	min	=	level < 3 ? 1 : 0;
			int max	=	level < 3 ? 5 : 0;
			return new ConditionBlock
			{
				Condition			= RandomCondition(application),
				ConditionContents	= GenerateList<ModuleComponent>(()=> RandomModuleComponent(application, inLoop, true, isFlow, level+1), min, max)
			};
		}

		public static ConditionBlock RandomConditionBlock(bool inLoop, bool isFlow, bool inCondition, int level)
		{
			int	min	=	level < 3 ? 1 : 0;
			int max	=	level < 3 ? 5 : 0;
			return new ConditionBlock
			{
				Condition			= RandomCondition(),
				ConditionContents	= GenerateList<ModuleComponent>(()=> RandomModuleComponent(inLoop, true, isFlow, level+1), min, max)
			};
		}



		//----------//
		public static ModuleAction RandomModuleAction(Application application, bool inLoop=false)
		{
			ModuleAction	action	= new ModuleAction(RandomModuleActionType(inLoop));

			switch(action.ActionType)
			{
				case ModuleActionType.GetUsersByMrn:
				case ModuleActionType.GetUsersByPhone:
				case ModuleActionType.SetNextInboundUser:
					action.ActionDefinition	= PickDefinition(application, includeAlternations: false, includeConstants: false, includeParameters: true, includeVariables: true, includeSchedules: false, includeSynthesized: false, includeQuestions: false).Name;
					break;

				case ModuleActionType.SetCallResult:
					action.CallResult		= RandomCallResult();
					break;

				case ModuleActionType.SetDefinition:
					action.ActionDefinition	= PickDefinition(application, false, false, true, true, false, false, false).Name;
					action.ActionValue		= RandomPromptList(application);
					break;

				case ModuleActionType.SetLanguage:
					action.Language			= RandomLanguage().Code;
					break;

				case ModuleActionType.Delay:
					action.Time				= RandomTimeSpan();
					break;
			}

			return action;
		}
	
		public static ModuleAction RandomModuleAction(bool inLoop=false)
		{
			ModuleAction	action	= new ModuleAction(RandomModuleActionType(inLoop));

			switch(action.ActionType)
			{
				case ModuleActionType.GetUsersByMrn:
				case ModuleActionType.GetUsersByPhone:
				case ModuleActionType.SetNextInboundUser:
					action.ActionDefinition	= RandomWord();
					break;

				case ModuleActionType.SetCallResult:
					action.CallResult		= RandomCallResult();
					break;

				case ModuleActionType.SetLanguage:
					action.Language			= RandomLanguage().Code;
					break;

				case ModuleActionType.SetDefinition:
					action.ActionDefinition = RandomWord();
					action.ActionValue		= RandomPromptList();
					break;

				case ModuleActionType.Delay:
					action.Time				= RandomTimeSpan();
					break;
			}

			return action;
		}

		//----------//
		public static Note RandomNote()
		{
			return new Note
			{	NoteString		= GenerateList<string>(() => RandomSentence()),
				InternalNote	= random.Next(3) == 0
			};
		}

		//----------//
		public static GoTo RandomGoTo(Application application)
		{
			if(application is SpeechApplication)
			{
				SpeechApplication	speech	= application as SpeechApplication;
				int					index	= random.Next(0, speech.Modules.Count+2);

				switch(index)
				{
					case 0:		return new GoTo(speech.Inbound.Reference);
					case 1:		return new GoTo(speech.Outbound.Reference);
					default:	return	new GoTo(speech.Modules[index-2].Reference);
				}
			}
			else
			if(application is SmsApplication)
			{
				SmsApplication		email		= application as SmsApplication;
				int					index	= random.Next(0, email.Modules.Count);

				return	new GoTo(email.Modules[index].Reference);
			}
			else
				return RandomGoTo();
		}

		public static GoTo RandomGoTo()
		{
			return new GoTo(random.Next(1000000));
		}

		//----------//
		public static Question RandomQuestion(Application application)
		{
			int	pmCount	= random.Next(1, (random.Next(4) == 0 ? 1 : 5));

			Question q = new Question
			{
				QuestionLabel			= RandomWord(),
				Semantics				= GenerateList<string>(()=> RandomWord()),
				QuestionPrompt			= RandomPromptList(application),
				PardonMes				= GenerateList<PromptList>(()=>RandomPromptList(application), 1, 3),
				QuestionTags			= GenerateDictionary<string, string>(()=> RandomWord(), ()=> RandomWord())
			};

			var	label = "Question " + q.QuestionLabel;
			application.SetDefinition(new Variable(label, q.Semantics, RetrieveFrom.Question, RandomWord(2,2)));
			return q;
		}

		public static Question RandomQuestion()
		{
			if(random.Next(4) == 0)
			{
				return new Question
				{
					QuestionLabel			= RandomWord(),
					Semantics				= GenerateList<string>(()=> RandomWord()),
					QuestionPrompt			= RandomPromptList(),
					QuestionType			= QuestionType.OpenEnded
				};
			}
			else
			{
				int	pmCount	= random.Next(1, (random.Next(4) == 0 ? 1 : 5));

				return new Question
				{
					QuestionLabel			= RandomWord(),
					Semantics				= GenerateList<string>(()=> RandomWord()),
					QuestionPrompt			= RandomPromptList(),
					QuestionType			= QuestionType.Normal,
					PardonMes				= GenerateList<PromptList>(() => RandomPromptList(), 1, 3),
					QuestionTags			= GenerateDictionary<string, string>(()=> RandomWord(), ()=> RandomWord())
				};
			}
		}

		//----------//
		public static Transfer RandomTransfer(Application application)
		{
			return new Transfer
			{
				TransferLabel		= RandomWord(5,10),
				TransferType		= RandomTransferType(),
				TransferNumber		= RandomPromptList(application, 1, 2),
				CallerID			= RandomPromptList(application, 1, 2),
				Intro				= RandomPromptList(application, 1, 5),
				Music				= RandomPromptList(application, 1, 5),
				Presence			= RandomPromptList(application, 1, 5),
				WhisperLoopCount	= random.Next(1, 10),
				Whisper				= RandomPromptList(application, 1, 5),
				IvrNavigation		= RandomPromptList(application, 0, 5),
				PostAccept			= RandomPromptList(application, 1, 5)
			};
		}

		public static Transfer RandomTransfer()
		{
			return new Transfer
			{
				TransferLabel		= RandomWord(5,10),
				TransferType		= RandomTransferType(),
				TransferNumber		= RandomPromptList(),
				CallerID			= RandomPromptList(),
				Intro				= RandomPromptList(),
				Music				= RandomPromptList(),
				Presence			= RandomPromptList(),
				WhisperLoopCount	= random.Next(1, 10),
				Whisper				= RandomPromptList(),
				IvrNavigation		= RandomPromptList(0),
				PostAccept			= RandomPromptList()
			};
		}

		public static LoopBlock RandomLoopBlock(Application application, bool isFlow, bool inLoop, bool inCondition, int level)
		{
			int	min	=	level < 3 ? 1 : 0;
			int max	=	level < 3 ? 5 : 0;
			return	new LoopBlock
			{
				LoopType		= RandomLoopType(),
				LoopCount		= RandomLoopCount(),
				LoopTime		= RandomTimeSpan(),
				LoopContents	= GenerateList<ModuleComponent>(()=> RandomModuleComponent(application, true, inCondition, isFlow, level+1), min, max)
			};
		}


		public static LoopBlock RandomLoopBlock(bool isFlow, bool inLoop, bool inCondition, int level)
		{
			int	min	=	level < 3 ? 1 : 0;
			int max	=	level < 3 ? 5 : 0;
			return	new LoopBlock
			{
				LoopType		= RandomLoopType(),
				LoopCount		= RandomLoopCount(),
				LoopTime		= RandomTimeSpan(),
				LoopContents	= GenerateList<ModuleComponent>(()=> RandomModuleComponent(true, inCondition, isFlow, level+1), min, max)
			};
		}



		public static Statement RandomStatement(Application application)
		{
			return new Statement
			{	Prompts		= RandomPromptList(application),
				Tags		= GenerateDictionary<string, string>(()=> RandomWord(), ()=>RandomWord())
			};
		}

		public static Statement RandomStatement()
		{
			return new Statement
			{
				StatementLabel	= RandomWord(),
				Prompts			= RandomPromptList(),
				Tags			= GenerateDictionary<string, string>(()=> RandomWord(), ()=>RandomWord())
			};
		}

		public static TransferType RandomTransferType()
		{
			switch(random.Next(0, 3))
			{
				case 0:		return TransferType.TRANSFER;
				case 1:		return TransferType.TRANSFER_WHISPER;
				default:	return TransferType.TRANSFER_INTERACTIVE;
			}
		}

		public static Transfer CreateRandomTransfer()
		{
			return new Transfer
			{
				TransferLabel	= RandomWord(5,10),
				TransferType	= RandomTransferType(),
				TransferNumber	= RandomPromptList(1, 2),
				CallerID		= RandomPromptList(1, 2),
				Intro			= RandomPromptList(1, 5),
				Music			= RandomPromptList(1, 5),
				Presence		= RandomPromptList(1, 5),
				Whisper			= RandomPromptList(1, 5),
				IvrNavigation	= RandomPromptList(0, 5),
				PostAccept		= RandomPromptList(1, 5)
			};
		}
		#endregion

		#region Prompts
		public static Prompt RandomPrompt(Application application)
		{
			switch(random.Next(9))
			{
				case 0:
				case 1:
				case 2:		return RandomStaticPrompt();
				case 3:
				case 4:
				case 5:		return RandomDynamicPrompt(application);
				default:	return new LineBreak();
			}
		}

		public static Prompt RandomPrompt()
		{
			switch(random.Next(9))
			{
				case 0:
				case 1:
				case 2:		return RandomStaticPrompt();
				case 3:
				case 4:
				case 5:		return RandomDynamicPrompt();
				default:	return new LineBreak();
			}
		}

		public static PromptList RandomPromptList(Application application, int min=1, int max=10)
		{
			PromptList	list = new PromptList();
			int			size = random.Next(min, max+1);

			for(int i = 0; i < size; ++i)
			{
				list.Add(RandomPrompt(application));
			}
			return list;
		}

		public static PromptList RandomPromptList(int min=1, int max=5)
		{
			PromptList	list	= new PromptList();
			int			count	= random.Next(min, max+1);

			for(int i = 0; i < count; ++i)
			{
				list.Add(RandomPrompt());
			}
			return list;
		}

		public static StaticPrompt RandomStaticPrompt()
		{
			return new StaticPrompt(RandomSentenceFragments());
		}

		public static DynamicPrompt RandomDynamicPrompt(Application application)
		{
			return new DynamicPrompt(PickDefinition(application, true, true, true, true, false, true, false).Name);
		}

		public static DynamicPrompt RandomDynamicPrompt()
		{
			return new DynamicPrompt(RandomWord());
		}
		#endregion

		#region VoiceTalents
		public static VoiceTalent ChooseVoiceTalent(Application application)
		{
			if(application is SpeechApplication)
			{
				SpeechApplication	speech = application as SpeechApplication;

				int index = random.Next(0, speech.VoiceTalents.Count);
				foreach(VoiceTalentName voiceTalent in speech.VoiceTalents)
				{
					if(index <= 0)
						return VoiceTalentDataAccess.Load(voiceTalent);
					--index;
				}
			}
			return null;
		}

		public static Dictionary<LanguageCode, VoiceTalent> RandomVoiceTalents
		{
			get
			{
				if (_randomVoiceTalents == null)
				{
					Dictionary<LanguageCode, VoiceTalent> items = new Dictionary<LanguageCode, VoiceTalent>();
					for (int i = 0; i < 5; i++)
					{
						VoiceTalent item = RandomVoiceTalent();
						items.Add(item.Language, item);
					}
					_randomVoiceTalents = items;
				}
				return _randomVoiceTalents;
			}
		}
		private static Dictionary<LanguageCode, VoiceTalent> _randomVoiceTalents = null;

		public static VoiceTalent ChooseVoiceTalent()
		{
			int index = random.Next(0, RandomVoiceTalents.Count);
			foreach(VoiceTalent voiceTalent in RandomVoiceTalents.Values)
			{
				if(index <= 0) return voiceTalent;
				--index;
			}
			return null;
		}

		public static VoiceTalent RandomVoiceTalent()
		{
			return new VoiceTalent
			(	RandomWord(),
				RandomWord(),
				RandomWord()
			);
		}
		#endregion

		#region Support
		private static List<T> GenerateList<T>(Func<T> function, int min=1, int max=5)
		{
			List<T>	result	= new List<T>();
			int		count	= random.Next(min, max+1);

			for(int i = 0; i < count; ++i)
			{
				while(true)
				{
					T	item = function();
					if(!result.Contains(item))
					{
						result.Add(item);
						break;
					}
				}
			}

			return result;
		}

		private static Dictionary<K, V> GenerateDictionary<K, V>(Func<K> keyFunction, Func<V> valueFunction, int min=1, int max=5)
		{
			Dictionary<K, V>	result = new Dictionary<K, V>();

			int		count	= random.Next(min, max+1);

			for(int i = 0; i < count; ++i)
			{
				result.Add(keyFunction(), valueFunction());
			}

			return result;
		}
		#endregion
		#endregion
	}
}
