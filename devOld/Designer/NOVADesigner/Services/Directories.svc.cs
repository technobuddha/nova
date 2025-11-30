using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Directories;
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
	public class Directories
	{
		[OperationContract]	[WebInvoke(Method="POST")]
		public Message List()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	DirectoryDataAccess.List(),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Create(int parentID)
		{
			string	name;
			int		directoryID	= DirectoryDataAccess.New(parentID, out name);

			return WebOperationContext.Current.CreateTextResponse
			(	string.Format(@"{{ ""directoryID"": {0}, ""name"": ""{1}"" }}", directoryID, name),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]	[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public string Rename(int directoryID, string name)
		{
			return DirectoryDataAccess.Rename(directoryID, name);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Remove(int directoryID)
		{
			DirectoryDataAccess.Delete(directoryID);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Paths()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<string>>(DirectoryDataAccess.Paths()),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}
	}
}
