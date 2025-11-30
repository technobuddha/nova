using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaContentTransformationsLib.ScriptImport;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    [ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Import
	{
		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Application(int programID, string script, bool inbound, bool outbound)
		{
			ScriptImporter						import		= new ScriptImporter();
			
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<ScriptImporter.ApplicationResults>(import.ParseApplication(script, programID, inbound, outbound)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
	}
}
