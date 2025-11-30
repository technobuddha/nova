using Eliza.Nova.Common.ApplicationContent.Objects.ReleaseStates;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaContentTransformationsLib;
using Eliza.Nova.Common.NovaDataAccess.ReleaseStates;
using System.Collections.Generic;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    [ServiceContract(Namespace = "")]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class ReleaseStates
	{
		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json)]
		public Message Get()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<ReleaseState>>(new List<ReleaseState>(ReleaseStateDataAccess.Cache.Values)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		/// <summary>
		/// Handles Create, Update and Delete from a list of releasestates records.
		/// Create - When ReleaseStateId is 0
		/// Update - When ReleaseStateId is assigned
		/// Delete - When Deleted = true. These will be removed from visibility of the Get command.
		/// </summary>
		/// <param name="releaseStates"></param>
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public void Save(IList<ReleaseState> releaseStates)
		{
			foreach(ReleaseState releaseState in releaseStates)
			{
                ReleaseStateDataAccess.Save(releaseState);
			}
		}
	}
}
