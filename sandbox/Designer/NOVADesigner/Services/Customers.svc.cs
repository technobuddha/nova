using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Customers;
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
	public class Customers
	{
		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Get()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Dictionary<int, string>>(CustomerDataAccess.Get()),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Create(int directoryID)
		{
			string	name;
			int		customerID	= CustomerDataAccess.New(directoryID, out name);

			return WebOperationContext.Current.CreateTextResponse
			(	string.Format(@"{{ ""customerID"": {0}, ""name"": ""{1}"" }}", customerID, name),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]	[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public string Rename(int customerID, string name)
		{
			return CustomerDataAccess.Rename(customerID, name);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Remove(int customerID)
		{
			CustomerDataAccess.Delete(customerID);
		}

		[OperationContract]	[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message UniqueNames()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<string>>(CustomerDataAccess.UniqueNames()),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		/// <summary>
		/// 
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>Either the ID of the customer or 0 if app is not associated with a customer.</returns>
		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public int GetCustomerIdForApplication(int applicationId)
		{
			return CustomerDataAccess.GetCustomerIdForApplication(applicationId);
		}

	}
}

