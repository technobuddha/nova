using System.Configuration;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	[ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Configuration
	{
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message Get(string key)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	@"""" + ConfigurationManager.AppSettings[key] + @"""",
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message Version()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	@"""" + System.Reflection.Assembly.GetExecutingAssembly().GetName().Version.ToString() + @"""",
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
	}
}
