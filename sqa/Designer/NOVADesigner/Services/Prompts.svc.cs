using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;
using Eliza.Nova.Common.NovaContentTransformationsLib.Prompts;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	[ServiceContract(Namespace = "")]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Prompts
	{
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public Message MarkPrompt(string promptListJSON, string applicationJSON)
		{
			PromptList	promptList	= BasicSerializer.DeserializeFromJson<PromptList>(promptListJSON);
			Application	application	= BasicSerializer.DeserializeFromJson<Application>(applicationJSON);
			promptList.Mark(application);
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<PromptList>(promptList),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public Message UnmarkPrompt(string promptListJSON)
		{
			PromptList	promptList	= BasicSerializer.DeserializeFromJson<PromptList>(promptListJSON);
			promptList.Unmark();
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<PromptList>(promptList),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped )]
		public Message MarkComponent(string componentJSON, string applicationJSON)
		{
			ModuleComponent	component	= BasicSerializer.DeserializeFromJson<ModuleComponent>(componentJSON);
			Application		application	= BasicSerializer.DeserializeFromJson<Application>(applicationJSON);

			component.Mark(application);
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<ModuleComponent>(component),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped )]
		public Message UnmarkComponent(string componentJSON, string applicationJSON)
		{
			ModuleComponent	component	= BasicSerializer.DeserializeFromJson<ModuleComponent>(componentJSON);
			Application		application	= BasicSerializer.DeserializeFromJson<Application>(applicationJSON);

			component.Unmark(application);
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<ModuleComponent>(component),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped )]
		public Message AutoBind(string markedPromptJSON, string voiceTalent)
		{
			MarkedPrompt	markedPrompt	= BasicSerializer.DeserializeFromJson<MarkedPrompt>(markedPromptJSON);
			if(markedPrompt is MarkedPromptBindable)
			{
				BindingResults result = PromptAutoBinder.AutoBind((markedPrompt as MarkedPromptBindable), voiceTalent);

				return WebOperationContext.Current.CreateTextResponse
				(	BasicSerializer.SerializeToJson<BindingResults>(result),
					"application/json; charset=utf-8",
					Encoding.UTF8
				);
			}
			else
			{
				return WebOperationContext.Current.CreateTextResponse
				(	markedPromptJSON,
					"application/json; charset=utf-8",
					Encoding.UTF8
				);
			}
		}
	}
}
