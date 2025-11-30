using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Programs;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
#if false // must be fixed after JC's refactoring 
	/// <summary>
	/// Use this to create and delete apps used by unit tests.
	/// Requires a Program name called "Unit Tests Root Program"
	/// anywhere in the library tree.
	/// </summary>
	public class AppCreator : IDisposable
	{
		public AppCreator()
		{
			// Always have an existing program named somewhere.
			const string ProgramNameToFind = "Unit Tests Root Program";
			int? programId = ProgramFactory.FindFirstByName(ProgramNameToFind);
			Assert.IsNotNull(programId);
			_programId = programId.Value; 
		}

		/// <summary>
		/// Program Id to hold any apps created.
		/// Set by TestInitialize.
		/// </summary>
		int _programId;


		List<int> applicationsToDelete = new List<int>();

		public void MarkForDeletion(int applicationId)
		{
			applicationsToDelete.Add(applicationId);
		}
		public void MarkForDeletion(Application application)
		{
			if (application.ApplicationId.HasValue)
				MarkForDeletion(application.ApplicationId.Value);
		}

		public void AssignToProgram(Application application)
		{
			application.ProgramId = _programId;
		}

		/// <summary>
		/// Attach to be called with the application before it is saved.
		/// </summary>
		public PrepareApplicationHandler PrepareApplication { get; set; }

		/// <summary>
		/// Attach to be called with a Module before it is saved.
		/// Use the Module.Name or its type to better understand which module it is.
		/// </summary>
		public PrepareModuleHandler PrepareModule { get; set; }

		/// <summary>
		/// Utility to create records for an App and modules
		/// </summary>
		/// <param name="appName">The name of the app</param>
		/// <param name="moduleNames">A list of names for 0 or modules
		/// that are NOT the flow, inbound and outbound.
		/// It always creates flow, inbound and outbound.</param>
		/// <returns>The ApplicationID for the app created.</returns>
		public int CreateSpeechApp(string appName, string[] moduleNames, bool autoDelete = true)
		{
			if (String.IsNullOrEmpty(appName))
				appName = Guid.NewGuid().ToString();

		//NOTE: This code is modeled after Applications.svc Save
			SpeechApplication application = new SpeechApplication(appName, "", null);
			application.ProgramId = _programId;
			application.Description = "Created for unit test on " + DateTime.Now.ToString();
			PrepareApplication?.Invoke(application);

			List<Module> modules	= new List<Module>();
			application.Flow.Module = new FlowModule();
			modules.Add(application.Flow.Module);
			PrepareModule?.Invoke(application.Flow.Module);

			application.Inbound.Module = new InboundModule();
			modules.Add(application.Inbound.Module);
			PrepareModule?.Invoke(application.Inbound.Module);
			application.Outbound.Module = new OutboundModule();
			modules.Add(application.Outbound.Module);
			PrepareModule?.Invoke(application.Outbound.Module);
			if (moduleNames != null)
				foreach (string moduleName in moduleNames)
				{
					SpeechModule module = new SpeechModule(moduleName);
					application.Modules.Add(new ModuleReference<SpeechModule>(module));
					modules.Add(module);
					PrepareModule?.Invoke(module);
				}

			ApplicationFactory.Save(application);
			int applicationId = application.ApplicationId.Value;

			foreach(Module module in modules)
			{
				module.ApplicationId = applicationId;
				module.Save();
			}

			if (autoDelete)
				MarkForDeletion(applicationId);

			return applicationId;
		}


		public void Dispose()
		{
			Dispose(true);
			GC.SuppressFinalize(this);
		}

		protected void Dispose(bool disposing)
		{
			foreach (int appId in applicationsToDelete)
			{
				ApplicationFactory.Delete(appId);
			}
		}
	}

	public delegate void PrepareApplicationHandler(Application application);

	public delegate void PrepareModuleHandler(Module module);
#endif
}
