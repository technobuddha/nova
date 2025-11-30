using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Programs;
using System.Collections.Generic;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    [ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Programs
	{
		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Create(int? directoryID, int? customerID)
		{
			string	name;
            int		programID	= ProgramDataAccess.New(directoryID, customerID, out name);

			return WebOperationContext.Current.CreateTextResponse
			(	string.Format(@"{{ ""programID"": {0}, ""name"": ""{1}"" }}", programID, name),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]	[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public string Rename(int programID, string name)
		{
			return ProgramDataAccess.Rename(programID, name);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Remove(int programID)
		{
			ProgramDataAccess.Delete(programID);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message UniqueNames()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<string>>(ProgramDataAccess.UniqueNames()),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
	}
}

