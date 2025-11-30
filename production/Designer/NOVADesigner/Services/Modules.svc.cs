using System;
using System.Collections.Generic;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;
using System.Web;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaContentTransformationsLib.ScriptImport;
using Eliza.Nova.Common.NovaDataAccess;
using Eliza.Nova.Common.NovaDataAccess.Modules;
using Eliza.Nova.Common.NovaHtmlPreparation.EmailApplication;
using Eliza.Nova.Common.NovaHtmlPreparation.ErrorHandlers;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	[ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Modules
	{
		[OperationContract]
		[WebInvoke(Method="POST")]
		public Message List()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<ModuleDataAccess.ModuleListing>>(ModuleDataAccess.List()),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Load(int id)
		{
			string	json = ModuleDataAccess.LoadJSON(id);

			return WebOperationContext.Current.CreateTextResponse
			(	json ?? "null",
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message LoadMultiple(int[] ids)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Dictionary<int, string>>(ModuleDataAccess.LoadJSON(ids), false),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public int NextID()
		{
			return ModuleDataAccess.NextId();
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public int Save(string json)
		{
			Module	module = BasicSerializer.DeserializeFromJson<Module>(json);
			ModuleDataAccess.Save(module);
			return module.ModuleId;
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Delete(int id)
		{
			ModuleDataAccess.Delete(id);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Labels(int id)
		{
			Module	module	= ModuleDataAccess.Load(id);

			if(module is ComponentModule)
			{
				return WebOperationContext.Current.CreateTextResponse
				(	BasicSerializer.SerializeToJson<List<string>>((module as ComponentModule).Labels()),
					"application/json; charset=utf-8",
					Encoding.UTF8
				);
			}
			else
			{
				return WebOperationContext.Current.CreateTextResponse
				(	"[]",
					"application/json; charset=utf-8",
					Encoding.UTF8
				);
			}
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message ImportScript(string moduleName, string script, string applicationJSON)
		{
			SpeechApplication		application = BasicSerializer.DeserializeFromJson<SpeechApplication>(applicationJSON);
			ScriptImporter			import		= new ScriptImporter();

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<ScriptImporter.ModuleResults>(import.ParseModule(script, moduleName, application)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message UniqueNames()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<string>>(ModuleDataAccess.UniqueNames()),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message UniqueTags()
		{
			Dictionary<string, List<string>>	tags	= ModuleDataAccess.UniqueTags();

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Dictionary<string, List<string>>>(tags, false),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}


		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Search(string criteriaJSON)
		{
			Condition	criteria	= BasicSerializer.DeserializeFromJson<Condition>(criteriaJSON);

			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<ModuleSearchResults>>(ModuleDataAccess.Search(criteria), false),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
		public class EmailPreviewArgs
		{
			public string CompleteApplicationAsJson { get; set; }
			public int ModuleId { get; set; }
			public string LanguageCode { get; set; }
			public string DefinitionsProfileAsJson { get; set; }
		}

		/// <summary>
		/// Get an EmailMessage package for a specific Module
		/// </summary>
		/// <returns></returns>
		[OperationContract]
		[WebInvoke(Method="POST", RequestFormat = WebMessageFormat.Json, ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message EmailPreview(EmailPreviewArgs args)
		{
			CompleteApplication ca = null;
			if (!String.IsNullOrWhiteSpace(args.CompleteApplicationAsJson))
			{
				ca = BasicSerializer.DeserializeFromJson<CompleteApplication>(args.CompleteApplicationAsJson);
				ca.Application.ModuleResolver = new ApplicationModuleResolver();
			}
			else
				throw new ArgumentException("Needs CompleteApplicationAsJson.", nameof(args.CompleteApplicationAsJson));
			Module module;
			if (!ca.Modules.TryGetValue(args.ModuleId, out module))
				throw new ArgumentException("ModuleId does not map to a module.", nameof(args.ModuleId));
			string moduleName = module.Name;

			var profile = !String.IsNullOrEmpty(args.DefinitionsProfileAsJson) ?
				BasicSerializer.DeserializeFromJson<Dictionary<string, string>>(args.DefinitionsProfileAsJson) :
				null;
			var resolver = new DefinitionResolver(ca.Application, args.LanguageCode, profile);
			EmailGenerator emailGenerator = new EmailGenerator(ca, resolver, new ReplaceContentErrorHandler());

			emailGenerator.RegisterDefaultResolvers();
			emailGenerator.BodyInnerHtmlOnly = false;
			emailGenerator.IncludeDocTypeTag = true;
			emailGenerator.IncludeFrom = true;
			emailGenerator.IncludeSubject = true;

			EmailMessage emailMessage = null;
			try
			{
				emailMessage = emailGenerator.Generate(moduleName, args.LanguageCode);
			}
			catch (Exception ex)
			{
				emailMessage = new EmailMessage()
				{
					BodyAsHtml = "<div class='previewError'>The following error occurred while resolving the email:<br /><br />" +
						HttpUtility.HtmlEncode(ex.Message) +
						"<br />Exception class: " +
						ex.GetType().Name +
						"</div>",
					BodyAsPlainText = "The following error occurred while resolving the email:\n\n" +
						ex.Message +
						"\nException class: " + ex.GetType().Name
				};
			}
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<EmailMessage>(emailMessage, false),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
	}
}
