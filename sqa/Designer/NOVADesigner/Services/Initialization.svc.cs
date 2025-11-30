using Eliza.Nova.Common.NovaDataAccess.AudioPrompts;
using Eliza.Nova.Common.NovaDataAccess.Genders;
using Eliza.Nova.Common.NovaDataAccess.Grammars;
using Eliza.Nova.Common.NovaDataAccess.Languages;
using Eliza.Nova.Common.NovaDataAccess.ReleaseStates;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Web;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
    [ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Initialization
	{
		[OperationContract]
		[WebInvoke(Method="POST", ResponseFormat=WebMessageFormat.Json)]
		public bool Available()
		{
			return AudioPromptDataAccess.CacheLoaded && VoiceTalentDataAccess.CacheLoaded && LanguageDataAccess.CacheLoaded && GenderDataAccess.CacheLoaded && GrammarDataAccess.CacheLoaded && ReleaseStateDataAccess.CacheLoaded;
		}
	}
}
