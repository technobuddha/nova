using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.Applications
{
	[TestClass]
	public class CompleteApplicationTests
	{
//--- support functions --------------------------------------
		public CompleteApplicationTests()
		{
			_defaultVoiceTalents = new Dictionary<string, string>();
		}

		private CompleteApplication CreateDefaultCompleteApplication(string applicationName = _defaultApplicationName,
			string description = null)
		{
			SpeechApplication speechApplication = new SpeechApplication(_defaultApplicationName, description, null);
			speechApplication.ApplicationId = _defaultApplicationID;
			speechApplication.Languages.Add(_defaultLanguage);
			speechApplication.DefaultLanguage = _defaultLanguage;

			List<Module> modules = new List<Module>();
			modules.Add(new FlowModule(FlowModule.DefaultName, _defaultFlowModuleID, _defaultApplicationID));
			modules.Add(new InboundModule(InboundModule.DefaultName, _defaultInboundModuleID, _defaultApplicationID));
			modules.Add(new OutboundModule(OutboundModule.DefaultName, _defaultOutboundModuleID, _defaultApplicationID));

			CompleteApplication application = new CompleteApplication(speechApplication, modules);
			return application;
		}

		private int _defaultApplicationID = 100;
		const string _defaultApplicationName = "ApplicationName";
		private Dictionary<string, string> _defaultVoiceTalents;
		private string _defaultLanguage = "en";

		const int _defaultFlowModuleID = 200;
		const int _defaultInboundModuleID = 201;
		const int _defaultOutboundModuleID = 202;

		const int NumberOfChildrenEntitySources = 5;	// all modules offered, plus definitions.


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			CompleteApplication original = CreateDefaultCompleteApplication();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, 
				null,
				typeof(CompleteApplicationEntitySourceMaker), null, true);
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(EntityDifferenceDetector), 0);

		}	

		[TestMethod TestCategory("Object Comparison") TestCategory("ChildEntities")]
		public void ExploreChildEntitySources_DefaultChildrenOfSpeechApp()
		{
			CompleteApplication original = CreateDefaultCompleteApplication();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, null,
				typeof(CompleteApplicationEntitySourceMaker), null, true);
			IList<IEntitySource> childrenEntitySources = runner.TestForChildren(original, entitySource, NumberOfChildrenEntitySources);

			List<object> childEntities = new List<object>();
			childEntities.Add(original.Application);
			foreach (var item in original.Modules)
				childEntities.Add(item.Value);

			runner.TestChild(childEntities, childrenEntitySources, 0, _defaultApplicationID.ToString());
			runner.TestChild(childEntities, childrenEntitySources, 1, _defaultFlowModuleID.ToString());
			runner.TestChild(childEntities, childrenEntitySources, 2, _defaultInboundModuleID.ToString());
			runner.TestChild(childEntities, childrenEntitySources, 3, _defaultOutboundModuleID.ToString());

		}

	}
}
