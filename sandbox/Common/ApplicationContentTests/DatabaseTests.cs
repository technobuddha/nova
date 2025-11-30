#if JC // must be fixed after JC's refactoring 
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Genders;
using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{

	[TestClass]
	public class DatabaseTests
	{
		AppCreator _appCreator = null;

		[TestInitialize]
		public void TestInitialize()
		{
			_appCreator = new UnitTests.AppCreator();
		}

		[TestCleanup]
		public void TestCleanup()
		{
			_appCreator.Dispose();
		}

		#region Applications
		[TestMethod]
		[TestMethod TestCategory("Database")]
		public void Database_Applications_SpeechApplication()
		{
			SpeechApplication	speech0	= Builder.PopulateSpeechApplication(Builder.RandomSpeechApplication());
			_appCreator.AssignToProgram(speech0);
			speech0.Save();
			_appCreator.MarkForDeletion(speech0);
			speech0.SaveModules();

			SpeechApplication	speech1		= ApplicationFactory.Load(speech0.ApplicationId.Value) as SpeechApplication;
			Assert.IsTrue(speech0.Equals(speech1),						"Application not equal");

			Module				module;

			Assert.IsTrue(ModuleFactory.Test(speech0.Flow.Reference, out module),		"Flow Module does not exist");
			Assert.IsTrue(speech0.Flow.Module.Equals(module as FlowModule),				"Flow Module not equal");
			module.Delete();
			Assert.IsFalse(ModuleFactory.Test(speech0.Flow.Reference, out module),		"Flow Module didn't delete");

			Assert.IsTrue(ModuleFactory.Test(speech0.Inbound.Reference, out module),	"Inbound Module does not exist");
			Assert.IsTrue(speech0.Inbound.Module.Equals(module as InboundModule),		"Inbound Module not equal");
			module.Delete();
			Assert.IsFalse(ModuleFactory.Test(speech0.Inbound.Reference, out module),	"Inbound Module didn't delete");

			Assert.IsTrue(ModuleFactory.Test(speech0.Outbound.Reference, out module),	"Outbound Module does not exist");
			Assert.IsTrue(speech0.Outbound.Module.Equals(module as OutboundModule),		"Outbound Module not equal");
			module.Delete();
			Assert.IsFalse(ModuleFactory.Test(speech0.Outbound.Reference, out module),	"Outbound Module didn't delete");

			foreach(ModuleReference<SpeechModule> reference in speech0.Modules)
			{
				Assert.IsTrue(ModuleFactory.Test(reference.Reference, out module),		"Speech Module does not exist");
				Assert.IsTrue(reference.Module.Equals(module as SpeechModule),			"Speech Module not equal");
				module.Delete();
				Assert.IsFalse(ModuleFactory.Test(reference.Reference, out module),		"Speech Module didn't delete");
			}

			speech0.Delete();
			Assert.IsNull(ApplicationFactory.Load(speech0.ApplicationId.Value));

		}

		[TestMethod TestCategory("Database")]
		public void Database_Applications_SmsApplication()
		{
			SmsApplication	sms0	= Builder.PopulateSmsApplication(Builder.RandomSmsApplication());
			_appCreator.AssignToProgram(sms0);

			sms0.Save();
			_appCreator.MarkForDeletion(sms0);
			sms0.SaveModules();

			Module				module;

			Assert.IsTrue(ModuleFactory.Test(sms0.Flow.Reference, out module),			"Flow Module does not exist");
			Assert.IsTrue(sms0.Flow.Module.Equals(module as FlowModule),				"Flow Module not equal");
			module.Delete();
			Assert.IsFalse(ModuleFactory.Test(sms0.Flow.Reference, out module),			"Flow Module didn't delete");

			foreach(ModuleReference<SmsModule> reference in sms0.Modules)
			{
				Assert.IsTrue(ModuleFactory.Test(reference.Reference, out module),		"Sms Module does not exist");
				Assert.IsTrue(reference.Module.Equals(module as SmsModule),				"Sms Module not equal");
				module.Delete();
				Assert.IsFalse(ModuleFactory.Test(reference.Reference, out module),		"Sms Module didn't delete");
			}


			sms0.Delete();
			Assert.IsNull(ApplicationFactory.Load(sms0.ApplicationId.Value));
		}

		[TestMethod TestCategory("Database")]
		public void Database_Applications_EmailApplication()
		{
			EmailApplication	email0	= Builder.PopulateEmailApplication(Builder.RandomEmailApplication());
			_appCreator.AssignToProgram(email0);

			email0.Save();
			_appCreator.MarkForDeletion(email0);
			email0.SaveModules();

			EmailApplication	email1		= ApplicationFactory.Load(email0.ApplicationId.Value) as EmailApplication;
			Assert.IsTrue(email0.Equals(email1),						"Application not equal");

			email0.Delete();
			Assert.IsNull(ApplicationFactory.Load(email0.ApplicationId.Value));
		}

		[TestMethod TestCategory("Database")]
		public void Database_Applications_MultimodalApplication()
		{
			MultimodalApplication	multi0	= Builder.PopulateMultimodalApplication(Builder.RandomMultimodalApplication());
			_appCreator.AssignToProgram(multi0);

			multi0.Save();
			_appCreator.MarkForDeletion(multi0);
			multi0.SaveModules();

			MultimodalApplication	multi1		= ApplicationFactory.Load(multi0.ApplicationId.Value) as MultimodalApplication;
			Assert.IsTrue(multi0.Equals(multi1),						"Application not equal");

			multi0.Delete();
			Assert.IsNull(ApplicationFactory.Load(multi0.ApplicationId.Value));
		}
		#endregion

		//#region Modules
		//[TestMethod TestCategory("Database")]
		//public void Database_Modules_FlowModule()
		//{
		//	FlowModule		flow0	= Builder.RandomFlowModule();

		//	flow0.Save();

		//	FlowModule		flow1	= ModuleFactory.Load(flow0.ModuleId.Value) as FlowModule;
		//	Assert.IsTrue(flow0.Equals(flow1),						"Module not equal");

		//	flow0.Delete();
		//	Assert.IsNull(ModuleFactory.Load(flow0.ModuleId.Value));
		//}

		//[TestMethod TestCategory("Database")]
		//public void Database_Modules_InboundModule()
		//{
		//	InboundModule		inbound0	= Builder.RandomInboundModule();

		//	inbound0.Save();

		//	InboundModule		inbound1	= ModuleFactory.Load(inbound0.ModuleId.Value) as InboundModule;
		//	Assert.IsTrue(inbound0.Equals(inbound1),						"Module not equal");

		//	inbound0.Delete();
		//	Assert.IsNull(ModuleFactory.Load(inbound0.ModuleId.Value));
		//}

		//[TestMethod TestCategory("Database")]
		//public void Database_Modules_OutboundModule()
		//{
		//	OutboundModule		outbound0	= Builder.RandomOutboundModule();

		//	outbound0.Save();

		//	OutboundModule		outbound1	= ModuleFactory.Load(outbound0.ModuleId.Value) as OutboundModule;
		//	Assert.IsTrue(outbound0.Equals(outbound1),						"Module not equal");

		//	outbound0.Delete();
		//	Assert.IsNull(ModuleFactory.Load(outbound0.ModuleId.Value));
		//}

		//[TestMethod TestCategory("Database")]
		//public void Database_Modules_SmsModule()
		//{
		//	SmsModule		sms0	= Builder.RandomSmsModule();

		//	sms0.Save();

		//	SmsModule		sms1	= ModuleFactory.Load(sms0.ModuleId.Value) as SmsModule;
		//	Assert.IsTrue(sms0.Equals(sms1),						"Module not equal");

		//	sms0.Delete();
		//	Assert.IsNull(ModuleFactory.Load(sms0.ModuleId.Value));
		//}

		//[TestMethod TestCategory("Database")]
		//public void Database_Modules_SpeechModule()
		//{
		//	SpeechModule		speech0	= Builder.RandomSpeechModule();

		//	speech0.Save();

		//	SpeechModule		speech1	= ModuleFactory.Load(speech0.ModuleId.Value) as SpeechModule;
		//	Assert.IsTrue(speech0.Equals(speech1),						"Module not equal");

		//	speech0.Delete();
		//	Assert.IsNull(ModuleFactory.Load(speech0.ModuleId.Value));
		//}
		//#endregion

		#region Genders
		[TestMethod TestCategory("Database")]
		public void Database_Genders_Gender()
		{
			Gender			gender0		= Builder.RandomGender();

			gender0.Save();
			Assert.IsTrue(GenderFactory.Cache.ContainsKey(gender0.Name),	"Gender not in cache");

			Gender			gender1		= GenderFactory.Load(gender0.Name);
			Assert.IsTrue(gender0.Equals(gender1),							"Gender not equal");

			gender0.Delete();
			Assert.IsNull(GenderFactory.Load(gender0.Name));
			Assert.IsFalse(GenderFactory.Cache.ContainsKey(gender0.Name),	"Gender in cache");
		}
		#endregion

		#region Languages
		[TestMethod TestCategory("Database")]
		public void Database_Languages_Language()
		{
			Language			language0		= Builder.RandomLanguage();

			language0.Save();
			Assert.IsTrue(LanguageFactory.Cache.ContainsKey(language0.Code),	"Language not in cache");

			Language			language1		= LanguageFactory.Load(language0.Code);
			Assert.IsTrue(language0.Equals(language1),							"Language not equal");

			language0.Delete();
			Assert.IsNull(LanguageFactory.Load(language0.Code));
			Assert.IsFalse(LanguageFactory.Cache.ContainsKey(language0.Code),	"Language in cache");
		}
		#endregion

		#region VoiceTalents
		[TestMethod TestCategory("Database")]
		public void Database_VoiceTalents_VoiceTalent()
		{
			VoiceTalent			voiceTalent0		= Builder.RandomVoiceTalent();

			voiceTalent0.Save();
			Assert.IsTrue(VoiceTalentFactory.Cache.ContainsKey(voiceTalent0.Name),	"VoiceTalent not in cache");

			VoiceTalent			voiceTalent1		= VoiceTalentFactory.Load(voiceTalent0.Name);
			Assert.IsTrue(voiceTalent0.Equals(voiceTalent1),							"VoiceTalent not equal");

			voiceTalent0.Delete();
			Assert.IsNull(VoiceTalentFactory.Load(voiceTalent0.Name));
			Assert.IsFalse(VoiceTalentFactory.Cache.ContainsKey(voiceTalent0.Name),	"VoiceTalent in cache");
		}
		#endregion

		//#region Grammars
		//[TestMethod TestCategory("Database")]
		//public void Database_GrammarDefinitions_GrammarDefinition()
		//{
		//	GrammarDefinition			gd0		= Builder.RandomGrammarDefinition();

		//	gd0.Save();
		//	Assert.IsTrue(GrammarDefinitionFactory.Cache.ContainsKey(gd0.Name),	"GrammarDefinition not in cache");

		//	GrammarDefinition			gd1		= GrammarDefinitionFactory.Load(gd0.Name);
		//	Assert.IsTrue(gd0.Equals(gd1),							"GrammarDefinition not equal");

		//	gd0.Delete();
		//	Assert.IsNull(GrammarDefinitionFactory.Load(gd0.Name));
		//	Assert.IsFalse(GrammarDefinitionFactory.Cache.ContainsKey(gd0.Name),	"GrammarDefinition in cache");
		//}
		//#endregion

	}
}
#endif