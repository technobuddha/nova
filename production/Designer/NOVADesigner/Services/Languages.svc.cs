using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaContentTransformationsLib;
using Eliza.Nova.Common.NovaDataAccess.Languages;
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
	public class Languages
	{
		[OperationContract]
		[WebInvoke(Method="POST")]
		public Message Get()
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<ICollection<Language>>(LanguageDataAccess.Cache.Values),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest )]
		public void Save(IList<Language> languages)
		{
			foreach(Language oldLanguage in new List<Language>(LanguageDataAccess.Cache.Values))
			{
                LanguageDataAccess.Delete(oldLanguage);         
            }

			foreach(Language language in languages)
			{
                LanguageDataAccess.Save(language);
			}
		}
	}
}
