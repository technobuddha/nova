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
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	[TestClass]
	public class BasicSerializerTests
	{
		#region Applications
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Applications_SpeechApplication()
		{
			for(var i = 0; i < 10; ++i)
			{
				SpeechApplication				test0				= Builder.RandomSpeechApplication();
				string							json0				= BasicSerializer.SerializeToJson<SpeechApplication>(test0);
				SpeechApplication				test1				= BasicSerializer.DeserializeFromJson<SpeechApplication>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(SpeechApplication)");

				FlowApplication					test2				= test0;
				string							json2				= BasicSerializer.SerializeToJson<FlowApplication>(test2);
				FlowApplication					test3				= BasicSerializer.DeserializeFromJson<FlowApplication>(json2);
				Assert.IsTrue((test2 as FlowApplication).Equals(test3 as FlowApplication), "XML(SpeechApplication as FlowApplication)");

				Application						test4				= test0;
				string							json4				= BasicSerializer.SerializeToJson<Application>(test4);
				Application						test5				= BasicSerializer.DeserializeFromJson<Application>(json4);
				Assert.IsTrue((test2 as SpeechApplication).Equals(test3 as SpeechApplication), "XML(SpeechApplication as Application)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Applications_SmsApplication()
		{
			for(var i = 0; i < 10; ++i)
			{
				SmsApplication					test0				= Builder.RandomSmsApplication();
				string							json0				= BasicSerializer.SerializeToJson<SmsApplication>(test0);
				SmsApplication					test1				= BasicSerializer.DeserializeFromJson<SmsApplication>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(SmsApplication)");

				FlowApplication					test2				= test0;
				string							json2				= BasicSerializer.SerializeToJson<FlowApplication>(test2);
				FlowApplication					test3				= BasicSerializer.DeserializeFromJson<FlowApplication>(json2);
				Assert.IsTrue((test2 as FlowApplication).Equals(test3 as FlowApplication), "Json(SmsApplication as Application)");

				Application						test4				= test0;
				string							json4				= BasicSerializer.SerializeToJson<Application>(test4);
				Application						test5				= BasicSerializer.DeserializeFromJson<Application>(json4);
				Assert.IsTrue((test2 as SmsApplication).Equals(test3 as SmsApplication), "XML(SpeechApplication as Application)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Applications_EmailApplication()
		{
			for(var i = 0; i < 10; ++i)
			{
				EmailApplication				test0				= Builder.RandomEmailApplication();
				string							json0				= BasicSerializer.SerializeToJson<EmailApplication>(test0);
				EmailApplication				test1				= BasicSerializer.DeserializeFromJson<EmailApplication>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(EmailApplication)");

				Application						test2				= test0;
				string							json2				= BasicSerializer.SerializeToJson<Application>(test2);
				Application						test3				= BasicSerializer.DeserializeFromJson<Application>(json2);
				Assert.IsTrue((test2 as EmailApplication).Equals(test3 as EmailApplication), "Json(EmailApplication as Application)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Applications_MultimodalApplication()
		{
			for(var i = 0; i < 10; ++i)
			{
				MultimodalApplication			test0				= Builder.RandomMultimodalApplication();
				string							json0				= BasicSerializer.SerializeToJson<MultimodalApplication>(test0);
				MultimodalApplication			test1				= BasicSerializer.DeserializeFromJson<MultimodalApplication>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(MultimodalApplication)");

				Application						test2				= test0;
				string							json2				= BasicSerializer.SerializeToJson<Application>(test2);
				Application						test3				= BasicSerializer.DeserializeFromJson<Application>(json2);
				Assert.IsTrue((test2 as MultimodalApplication).Equals(test3 as MultimodalApplication), "Json(MultimodalSmsApplication as Application)");
			}
		}
		#endregion

		#region AudioPrompts
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_AudioPrompts_AudioPrompt()
		{
			for(var i = 0; i < 10; ++i)
			{
				AudioPrompt						test0				= Builder.CreateRandomAudioPrompt();
				string							json0				= BasicSerializer.SerializeToJson<AudioPrompt>(test0);
				AudioPrompt						test1				= BasicSerializer.DeserializeFromJson<AudioPrompt>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(SmsApplication)");
			}
		}
		#endregion

		#region Conditions
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Conditions_ConditionExpression()
		{
			for(var i = 0; i < 10; ++i)
			{
				ConditionExpression				test0				= Builder.RandomConditionExpr();
				string							json0				= BasicSerializer.SerializeToJson<ConditionExpression>(test0);
				ConditionExpression				test1				= BasicSerializer.DeserializeFromJson<ConditionExpression>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(ConditionExpression)");

				Condition						test2				= test0;
				string							json2				= BasicSerializer.SerializeToJson<Condition>(test2);
				Condition						test3				= BasicSerializer.DeserializeFromJson<Condition>(json2);
				Assert.IsTrue((test2 as ConditionExpression).Equals(test3 as ConditionExpression), "JSON(ConditionExpression as Condition)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Conditions_ConditionGroup()
		{
			for(var i = 0; i < 10; ++i)
			{
				ConditionGroup					test0				= Builder.RandomConditionGroup();
				string							json0				= BasicSerializer.SerializeToJson<ConditionGroup>(test0);
				ConditionGroup					test1				= BasicSerializer.DeserializeFromJson<ConditionGroup>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(ConditionGroup)");

				Condition						test2				= test0;
				string							json2				= BasicSerializer.SerializeToJson<Condition>(test2);
				Condition						test3				= BasicSerializer.DeserializeFromJson<Condition>(json2);
				Assert.IsTrue((test2 as ConditionGroup).Equals(test3 as ConditionGroup), "JSON(ConditionGroup as Condition)");
			}
		}
		#endregion

		#region Definitions
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Definitions_Alternation()
		{
			for(var i = 0; i < 10; ++i)
			{
				Alternation				test0	= Builder.RandomAlternation();
				string					json0	= BasicSerializer.SerializeToJson<Alternation>(test0);
				Alternation				test1	= BasicSerializer.DeserializeFromJson<Alternation>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Alternation)");

				Definition				test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<Definition>(test2);
				Definition				test3	= BasicSerializer.DeserializeFromJson<Definition>(json2);
				Assert.IsTrue((test2 as Alternation).Equals(test3 as Alternation), "JSON(Definition as Alternation)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Definitions_Constant()
		{
			for(var i = 0; i < 10; ++i)
			{
				Constant				test0	= Builder.RandomConstant();
				string					json0	= BasicSerializer.SerializeToJson<Constant>(test0);
				Constant				test1	= BasicSerializer.DeserializeFromJson<Constant>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Constant)");

				Definition				test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<Definition>(test2);
				Definition				test3	= BasicSerializer.DeserializeFromJson<Definition>(json2);
				Assert.IsTrue((test2 as Constant).Equals(test3 as Constant), "JSON(Definition as Constant)");
			}
		}

		
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Definitions_Parameter()
		{
			for(var i = 0; i < 10; ++i)
			{
				Parameter				test0	= Builder.RandomParameter();
				string					json0	= BasicSerializer.SerializeToJson<Parameter>(test0);
				Parameter				test1	= BasicSerializer.DeserializeFromJson<Parameter>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Paramter)");

				Definition				test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<Definition>(test2);
				Definition				test3	= BasicSerializer.DeserializeFromJson<Definition>(json2);
				Assert.IsTrue((test2 as Parameter).Equals(test3 as Parameter), "JSON(Definition as Parameter)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Definitions_Variable()
		{
			for(var i = 0; i < 10; ++i)
			{
				Variable				test0	= Builder.RandomVariable();
				string					json0	= BasicSerializer.SerializeToJson<Variable>(test0);
				Variable				test1	= BasicSerializer.DeserializeFromJson<Variable>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Variable)");

				Definition				test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<Definition>(test2);
				Definition				test3	= BasicSerializer.DeserializeFromJson<Definition>(json2);
				Assert.IsTrue((test2 as Variable).Equals(test3 as Variable), "JSON(Definition as Variable)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Definitions_Schedule()
		{
			for(var i = 0; i < 10; ++i)
			{
				Schedule				test0	= Builder.RandomSchedule();
				string					json0	= BasicSerializer.SerializeToJson<Schedule>(test0);
				Schedule				test1	= BasicSerializer.DeserializeFromJson<Schedule>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Schedule)");

				Definition				test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<Definition>(test2);
				Definition				test3	= BasicSerializer.DeserializeFromJson<Definition>(json2);
				Assert.IsTrue((test2 as Schedule).Equals(test3 as Schedule), "JSON(Definition as Schedule)");
			}
		}
		#endregion

		#region Directorys
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Directories_DirectoryLeaf()
		{
			for(var i = 0; i < 10; ++i)
			{
				DirectoryLeaf			test0	= Builder.CreateRandomDirectoryLeaf();
				string					json0	= BasicSerializer.SerializeToJson<DirectoryLeaf>(test0);
				DirectoryLeaf			test1	= BasicSerializer.DeserializeFromJson<DirectoryLeaf>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(DirectoryLeaf)");
			}
		}
		#endregion

		#region Genders
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Genders_Gender()
		{
			for(var i = 0; i < 10; ++i)
			{
				Gender					test0	= Builder.RandomGender();
				string					json0	= BasicSerializer.SerializeToJson<Gender>(test0);
				Gender					test1	= BasicSerializer.DeserializeFromJson<Gender>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(SmsApplication)");
			}
		}
		#endregion

		#region Grammars
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_GrammarDefinitions_GrammarDefinition()
		{
			for(var i = 0; i < 10; ++i)
			{
				GrammarDefinition		test0	= Builder.RandomGrammarDefinition();
				string					json0	= BasicSerializer.SerializeToJson<GrammarDefinition>(test0);
				GrammarDefinition		test1	= BasicSerializer.DeserializeFromJson<GrammarDefinition>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(SmsApplication)");
			}
		}
		#endregion

		#region Languages
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Languages_Language()
		{
			for(var i = 0; i < 10; ++i)
			{
				Language				test0	= Builder.RandomLanguage();
				string					json0	= BasicSerializer.SerializeToJson<Language>(test0);
				Language				test1	= BasicSerializer.DeserializeFromJson<Language>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Language");
			}
		}
		#endregion

		#region ModuleComponents
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_ModuleComponents_ConditionBlock()
		{
			for(var i = 0; i < 10; ++i)
			{
				ConditionBlock			test0	= Builder.RandomConditionBlock(false, false, false, 0);
				string					json0	= BasicSerializer.SerializeToJson<ConditionBlock>(test0);
				ConditionBlock			test1	= BasicSerializer.DeserializeFromJson<ConditionBlock>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(ConditionBlock)");

				ModuleComponent			test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<ModuleComponent>(test2);
				ModuleComponent			test3	= BasicSerializer.DeserializeFromJson<ModuleComponent>(json2);
				Assert.IsTrue((test2 as ConditionBlock).Equals(test3 as ConditionBlock), "JSON(ModuleComponent as ConditionBlock)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_ModuleComponents_GoTo()
		{
			for(var i = 0; i < 10; ++i)
			{
				GoTo					test0	= Builder.RandomGoTo();
				string					json0	= BasicSerializer.SerializeToJson<GoTo>(test0);
				GoTo					test1	= BasicSerializer.DeserializeFromJson<GoTo>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(GoTo)");

				ModuleComponent			test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<ModuleComponent>(test2);
				ModuleComponent			test3	= BasicSerializer.DeserializeFromJson<ModuleComponent>(json2);
				Assert.IsTrue((test2 as GoTo).Equals(test3 as GoTo), "JSON(ModuleComponent as GoTo)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_ModuleComponents_LoopBlock()
		{
			for(var i = 0; i < 10; ++i)
			{
				LoopBlock				test0	= Builder.RandomLoopBlock(false, false, false, 0);
				string					json0	= BasicSerializer.SerializeToJson<LoopBlock>(test0);
				LoopBlock				test1	= BasicSerializer.DeserializeFromJson<LoopBlock>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(LoopBlock)");

				ModuleComponent			test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<ModuleComponent>(test2);
				ModuleComponent			test3	= BasicSerializer.DeserializeFromJson<ModuleComponent>(json2);
				Assert.IsTrue((test2 as LoopBlock).Equals(test3 as LoopBlock), "JSON(ModuleComponent as LoopBlock)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_ModuleComponents_ModuleAction()
		{
			for(var i = 0; i < 10; ++i)
			{
				ModuleAction			test0	= Builder.RandomModuleAction(true);
				string					json0	= BasicSerializer.SerializeToJson<ModuleAction>(test0);
				ModuleAction			test1	= BasicSerializer.DeserializeFromJson<ModuleAction>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(ModuleAction)");

				ModuleComponent			test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<ModuleComponent>(test2);
				ModuleComponent			test3	= BasicSerializer.DeserializeFromJson<ModuleComponent>(json2);
				Assert.IsTrue((test2 as ModuleAction).Equals(test3 as ModuleAction), "JSON(ModuleComponent as ModuleAction)");
			}
		}

		
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_ModuleComponents_Note()
		{
			for(var i = 0; i < 10; ++i)
			{
				Note					test0	= Builder.RandomNote();
				string					json0	= BasicSerializer.SerializeToJson<Note>(test0);
				Note					test1	= BasicSerializer.DeserializeFromJson<Note>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Note)");

				ModuleComponent			test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<ModuleComponent>(test2);
				ModuleComponent			test3 = BasicSerializer.DeserializeFromJson<ModuleComponent>(json2);
				Assert.IsTrue((test2 as Note).Equals(test3 as Note), "JSON(ModuleComponent as Note)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_ModuleComponents_Question()
		{
			for(var i = 0; i < 10; ++i)
			{
				Question				test0	= Builder.RandomQuestion();
				string					json0	= BasicSerializer.SerializeToJson<Question>(test0);
				Question				test1	= BasicSerializer.DeserializeFromJson<Question>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Question)");

				ModuleComponent			test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<ModuleComponent>(test2);
				ModuleComponent			test3	= BasicSerializer.DeserializeFromJson<ModuleComponent>(json2);
				Assert.IsTrue((test2 as Question).Equals(test3 as Question), "JSON(ModuleComponent as Question)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_ModuleComponents_Statement()
		{
			for(var i = 0; i < 10; ++i)
			{
				Statement				test0	= Builder.RandomStatement();
				string					json0	= BasicSerializer.SerializeToJson<Statement>(test0);
				Statement				test1	= BasicSerializer.DeserializeFromJson<Statement>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Statement)");

				ModuleComponent			test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<ModuleComponent>(test2);
				ModuleComponent			test3	= BasicSerializer.DeserializeFromJson<ModuleComponent>(json2);
				Assert.IsTrue((test2 as Statement).Equals(test3 as Statement), "JSON(ModuleComponent as Statement)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_ModuleComponents_Transfer()
		{
			for(var i = 0; i < 10; ++i)
			{
				Transfer				test0	= Builder.CreateRandomTransfer();
				string					json0	= BasicSerializer.SerializeToJson<Transfer>(test0);
				Transfer				test1	= BasicSerializer.DeserializeFromJson<Transfer>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(Transfer)");

				ModuleComponent			test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<ModuleComponent>(test2);
				ModuleComponent			test3	= BasicSerializer.DeserializeFromJson<ModuleComponent>(json2);
				Assert.IsTrue((test2 as Transfer).Equals(test3 as Transfer), "JSON(ModuleComponent as Transfer)");
			}
		}
		#endregion

		#region Modules
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Modules_SpeechModule()
		{
			for(var i = 0; i < 10; ++i)
			{
				SpeechModule			test0	= Builder.RandomSpeechModule();
				string					json0	= BasicSerializer.SerializeToJson<SpeechModule>(test0);
				SpeechModule			test1	= BasicSerializer.DeserializeFromJson<SpeechModule>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(SpeechModule)");

				VoiceModule				test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<VoiceModule>(test2);
				VoiceModule				test3	= BasicSerializer.DeserializeFromJson<VoiceModule>(json2);
				Assert.IsTrue((test2 as SpeechModule).Equals(test3 as SpeechModule), "JSON(SpeechModule as VoiceModule)");

				Module					test4	= test0;
				string					json4	= BasicSerializer.SerializeToJson<Module>(test4);
				Module					test5	= BasicSerializer.DeserializeFromJson<Module>(json4);
				Assert.IsTrue((test4 as SpeechModule).Equals(test5 as SpeechModule), "JSON(SpeechModule as Module)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Modules_InboundModule()
		{
			for(var i = 0; i < 10; ++i)
			{
				InboundModule			test0	= Builder.RandomInboundModule();
				string					json0	= BasicSerializer.SerializeToJson<InboundModule>(test0);
				InboundModule			test1	= BasicSerializer.DeserializeFromJson<InboundModule>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(InboundModule)");

				VoiceModule				test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<VoiceModule>(test2);
				VoiceModule				test3	= BasicSerializer.DeserializeFromJson<VoiceModule>(json2);
				Assert.IsTrue((test2 as InboundModule).Equals(test3 as InboundModule), "JSON(InboundModule as VoiceModule)");

				Module					test4	= test0;
				string					json4	= BasicSerializer.SerializeToJson<Module>(test4);
				Module					test5	= BasicSerializer.DeserializeFromJson<Module>(json4);
				Assert.IsTrue((test4 as InboundModule).Equals(test5 as InboundModule), "JSON(InboundModule as Module)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Modules_OutboundModule()
		{
			for(var i = 0; i < 10; ++i)
			{
				OutboundModule			test0	= Builder.RandomOutboundModule();
				string					json0	= BasicSerializer.SerializeToJson<OutboundModule>(test0);
				OutboundModule			test1	= BasicSerializer.DeserializeFromJson<OutboundModule>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(OutboundModule)");

				VoiceModule				test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<VoiceModule>(test2);
				VoiceModule				test3	= BasicSerializer.DeserializeFromJson<VoiceModule>(json2);
				Assert.IsTrue((test2 as OutboundModule).Equals(test3 as OutboundModule), "JSON(OutboundModule as VoiceModule)");

				Module					test4	= test0;
				string					json4	= BasicSerializer.SerializeToJson<Module>(test4);
				Module					test5	= BasicSerializer.DeserializeFromJson<Module>(json4);
				Assert.IsTrue((test4 as OutboundModule).Equals(test5 as OutboundModule), "JSON(OutboundModule as Module)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Modules_SmsModule()
		{
			for(var i = 0; i < 10; ++i)
			{
				SmsModule				test0	= Builder.RandomSmsModule();
				string					json0	= BasicSerializer.SerializeToJson<SmsModule>(test0);
				SmsModule				test1	= BasicSerializer.DeserializeFromJson<SmsModule>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(SmsModule)");

				Module					test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<Module>(test2);
				Module					test3	= BasicSerializer.DeserializeFromJson<Module>(json2);
				Assert.IsTrue((test2 as SmsModule).Equals(test3 as SmsModule), "JSON(SmsModule as Module)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Modules_FlowModule()
		{
			for(var i = 0; i < 10; ++i)
			{
				FlowModule				test0	= Builder.RandomFlowModule();
				string					json0	= BasicSerializer.SerializeToJson<FlowModule>(test0);
				FlowModule				test1	= BasicSerializer.DeserializeFromJson<FlowModule>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(FlowModule)");

				Module					test2	= test0;
				string					json2	= BasicSerializer.SerializeToJson<Module>(test2);
				Module					test3 = BasicSerializer.DeserializeFromJson<Module>(json2);
				Assert.IsTrue((test2 as FlowModule).Equals(test3 as FlowModule), "JSON(FlowModule as Module)");
			}
		}

		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_Modules_ModuleReference()
		{
			for(var i = 0; i < 10; ++i)
			{
				ModuleReference<FlowModule>		test0	= Builder.RandomModuleReference<FlowModule>();
				string							json0	= BasicSerializer.SerializeToJson<ModuleReference<FlowModule>>(test0);
				ModuleReference<FlowModule>		test1	= BasicSerializer.DeserializeFromJson<ModuleReference<FlowModule>>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(ModuleReference)");
			}
		}
		#endregion

		#region Prompts
		#endregion

		#region VoiceTalents
		[TestMethod TestCategory("Serialization") TestCategory("BasicSerializer")]
		public void Serializer_VoiceTalents_VoiceTalent()
		{
			for(var i = 0; i < 10; ++i)
			{
				VoiceTalent				test0	= Builder.RandomVoiceTalent();
				string					json0	= BasicSerializer.SerializeToJson<VoiceTalent>(test0);
				VoiceTalent				test1	= BasicSerializer.DeserializeFromJson<VoiceTalent>(json0);
				Assert.IsTrue(test0.Equals(test1), "JSON(VoiceTalent");
			}
		}
		#endregion
	}
}
