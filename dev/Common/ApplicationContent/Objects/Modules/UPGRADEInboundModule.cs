#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public	class UPGRADEInboundModule: UPGRADESpeechModule
	{
		public	UPGRADEInboundModule(InboundModule old)
		:base(old)
		{
			this.EndOfCampaignMessage	= old.EndOfCampaignMessage;
		}
		
		#region Properties
		[JsonProperty]
		public	Dictionary<string, List<ModuleComponent>>		EndOfCampaignMessage	{ get; set; }
		#endregion
	}
}
#endif
