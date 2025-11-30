using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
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
	public class VoiceTalents
	{
		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json)]
		public Message Get()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<List<VoiceTalent>>(new List<VoiceTalent>(VoiceTalentDataAccess.Cache.Values)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public void Save(IList<VoiceTalent> VoiceTalents)
		{
			foreach(VoiceTalent oldVoiceTalent in new List<VoiceTalent>(VoiceTalentDataAccess.Cache.Values))
			{
                VoiceTalentDataAccess.Delete(oldVoiceTalent);
			}

			foreach(VoiceTalent voiceTalent in VoiceTalents)
			{
                VoiceTalentDataAccess.Save(voiceTalent);
            }
        }
	}
}
