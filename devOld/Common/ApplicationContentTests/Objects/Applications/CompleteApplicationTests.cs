#if JC // must be fixed after JC's refactoring 
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Npgsql;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Programs;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests.Objects
{
	[TestClass]
	public class CompleteApplicationTests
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

		[TestMethod TestCategory("Object") TestCategory("CompleteApplication")]
		public void ConstructorWithLoading()
		{
			string appName = Guid.NewGuid().ToString();
			int appId = _appCreator.CreateSpeechApp(appName, new string[] { "Extra1" });
			CompleteApplication completeApplication = new CompleteApplication(appId);
			Assert.IsNotNull(completeApplication);
			Assert.AreEqual(appName, completeApplication.Application.Name);
			Assert.AreEqual(appId, completeApplication.Application.ApplicationId);
			Assert.AreEqual(4, completeApplication.Modules.Count);
			foreach (var item in completeApplication.Modules)
			{
				Assert.IsTrue(item.Value is FlowModule ||
					item.Value is InboundModule ||
					item.Value is OutboundModule ||
					item.Value is SpeechModule);
				Assert.AreEqual(appId, item.Value.ApplicationId);
			}
		}

		[TestMethod TestCategory("Object") TestCategory("CompleteApplication")]
		public void ReplaceCurrentVersion()
		{
			string appName = Guid.NewGuid().ToString();
			int appId = _appCreator.CreateSpeechApp(appName, new string[] { "Extra1" });

			string newAppName = "CHANGED" + appName;
			CompleteApplication completeApplication = new CompleteApplication(appId);
			completeApplication.Application.Name = newAppName;
			foreach (var item in completeApplication.Modules)
			{
				item.Value.Name = "CHANGED" + item.Value.Name;
			}

			completeApplication.ReplaceCurrentVersion();

			CompleteApplication updatedCompleteApp = new CompleteApplication(appId);
			Assert.AreEqual(newAppName, updatedCompleteApp.Application.Name);
			foreach (var item in updatedCompleteApp.Modules)
			{
				Assert.IsTrue(item.Value.Name.StartsWith("CHANGED"));
			}

		}

	}
}
#endif