using Eliza.Nova.Common.ApplicationContent.Objects.Genders;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaContentTransformationsLib;
using Eliza.Nova.Common.NovaDataAccess.Genders;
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
	public class Genders
	{
		[OperationContract]
		[WebInvoke(Method="POST")]
		public Message Get()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<ICollection<Gender>>(GenderDataAccess.Values),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Save(IList<Gender> Genders)
		{
			foreach(Gender oldGender in new List<Gender>(GenderDataAccess.Values))
			{
                GenderDataAccess.Delete(oldGender);
			}

			foreach(Gender gender in Genders)
			{
                GenderDataAccess.Save(gender);
            }
        }

	}
}
