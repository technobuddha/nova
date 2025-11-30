using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.TestSessions;
using System.Collections.Generic;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;
using static Eliza.Nova.Common.NovaDataAccess.TestSessions.TestSessionDataAccess;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	[ServiceContract(Namespace = "")]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class TestSessions
	{
		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message List(int applicationID)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<TestSessionInfo>>(TestSessionDataAccess.List(applicationID)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Create(int applicationID, string name, string creator)
		{
			TestSessionDataAccess.Create(applicationID, name, creator);
		}

		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Get(int applicationID, string name)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	TestSessionDataAccess.Get(applicationID, name),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Set(int applicationID, string name, string json)
		{
			TestSessionDataAccess.Set(applicationID, name, json);
		}
	}
}
