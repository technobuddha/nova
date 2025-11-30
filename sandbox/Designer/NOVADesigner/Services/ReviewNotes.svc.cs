using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.ReviewNotes;
using System;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    [ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class ReviewNotes
	{
		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json, BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message GetApplicationNotes(int applicationID)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson(ReviewNoteDataAccess.GetApplicationNotes(applicationID)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Create(int applicationID, Guid componentID, string summary, string description, string creator, string created)
		{
			ReviewNoteDataAccess.Create(applicationID, componentID, summary, description, creator, created);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Resolve(int applicationID, Guid componentID, int sequence, string resolution, string resolver, string resolved)
		{
			ReviewNoteDataAccess.Resolve(applicationID, componentID, sequence, resolution, resolver, resolved);
		}
	}
}
