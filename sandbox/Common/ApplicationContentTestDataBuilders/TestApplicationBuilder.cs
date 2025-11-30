using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Applications;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Conditions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Definitions;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.ModuleComponents;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Modules;
using Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.Objects.Prompts;
using System.Collections.Generic;

namespace Eliza.CloudX.InteractionDesignerCommon.ApplicationContentTestDataBuilders
{
	public static class TestApplicationBuilder
	{
		public static SpeechApplication CreateSpeechApplication()
		{
			SpeechApplication sa = new SpeechApplication();

			sa.ApplicationId				= ApplicationFactory.NextId();
			sa.Name				= "TestSpeechApplication";
			sa.Description		= "Test Application created by SpeechApplication Tests";
			sa.PopulationType				= ApplicationPopulationType.Adult;
			sa.VoiceTalents.Add("Phaedra");

			sa.Definitions["user lineobusiness"]	= new Constant("User LineOfBusiness", "AMERIGROUP Community Care");
			sa.Definitions.Add("question isthis", new Variable("Question ISTHIS", new List<string> { "YES", "NO", "AMD", "MSG" }));
			sa.Inbound.Module				= CreateInboundModule(sa);
			sa.Outbound.Module				= CreateOutboundModule(sa);
			sa.Flow.Module					= CreateFlowModule(sa);
			sa.IsRandom						= true;
			sa.Save();
			sa.SaveModules();
			sa.Save();

			return sa;
		}

		private static FlowModule CreateFlowModule(SpeechApplication sa)
		{
			FlowModule fm			 = new FlowModule();
			fm.ModuleId				= ModuleFactory.NextId();
			fm.Name					= "Call Flow";
			fm.ApplicationId		= sa.ApplicationId;
			fm.Components			= new List<ModuleComponent>
			{
				new ConditionBlock
				{
					Condition			= new ConditionExpression("System CallType", ConditionOperator.IS, "outgoing"),
					ConditionContents	= new List<ModuleComponent>
					{
						new GoTo(sa.Outbound.Module)
					}
				},
				new ConditionBlock
				{
					Condition			= new ConditionExpression("System CallType", ConditionOperator.IS, "incoming"),
					ConditionContents	= new List<ModuleComponent>
					{
						new GoTo(sa.Inbound.Module)
					}
				}
			};
			fm.IsRandom	= true;

			return fm;
		}

		private static OutboundModule CreateOutboundModule(SpeechApplication sa)
		{
			OutboundModule om = new OutboundModule();
			om.ModuleId			= ModuleFactory.NextId();
			om.Name		= "Outbound";
			om.ApplicationId	= sa.ApplicationId;
			om.VoiceTalents		= new Dictionary<string, string> { { "en", "Phaedra" } };
			om.Components	= new Dictionary<string, List<ModuleComponent>>
			{
				{	"en",
					new List<ModuleComponent>
					{
						new Statement
						{ 
							Prompts= new PromptList
							{
								new StaticPrompt("Hello, this is"),
								new DynamicPrompt("User LineOfBusiness"),
								new StaticPrompt("calling for"),
								new DynamicPrompt("User FirstName"),
								new DynamicPrompt("User LastName"),
								new StaticPrompt(".")
							}
						},
						new Question
						(	questionLabel:			"ISTHIS",
							questionPrompt:			new PromptList
							{
								new StaticPrompt("Yes or no, is this"),
								new DynamicPrompt("he/she"),
								new StaticPrompt("?")
							},
							semantics:				new List<string> { "YES", "NO", "AMD", "MSG" },
							pardonMePromptList:		new List<PromptList>
							{	new PromptList
								{
									new StaticPrompt("Pardon me? Please say yes or no. Is"),
									new DynamicPrompt("he/she"),
									new StaticPrompt("available to take this call?")
								}
							}
						),
						new ConditionBlock
						{
							Condition			= new ConditionExpression("Question ISTHIS", ConditionOperator.IS, "NO"),
							ConditionContents	= new List<ModuleComponent>
							{
								new Statement
								(	prompts:	new PromptList
									{
										new StaticPrompt("Please ask"),
										new DynamicPrompt("him/her"),
										new StaticPrompt("to call us back toll-free at 1"),
										new DynamicPrompt("System InboundNumber")
									}
								),
								new ModuleAction(ModuleActionType.EndCall)
							}
						}
					}
				}
			};
			om.IsRandom	= true;

			return om;
		}

		private static InboundModule CreateInboundModule(SpeechApplication sa)
		{
			InboundModule	im = new InboundModule();
			im.ApplicationId	= sa.ApplicationId;
			im.ModuleId			= ModuleFactory.NextId();
			im.VoiceTalents		= new Dictionary<string, string> { { "en", "Phaedra" } };
			im.IsRandom			= true;

			return im;
		}
	}
}
