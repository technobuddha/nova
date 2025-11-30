#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Newtonsoft.Json;
using System.Collections.Generic;

using VoiceTalentName = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonObject(MemberSerialization.OptIn)]
	public class UPGRADESpeechApplication: UPGRADEFlowApplication
	{
		public UPGRADESpeechApplication(SpeechApplication old)
		:base(old)
		{
			this.Outbound		= old.Outbound;
			this.Inbound		= old.Inbound;
			this.Modules		= old.Modules;
			this.VoiceTalents	= old.VoiceTalents;
		}

		#region Properties
		[JsonProperty]
		public	ModuleReference<OutboundModule>					Outbound					{ get; set; }

		[JsonProperty]
		public	ModuleReference<InboundModule>					Inbound						{ get; set; }

		[JsonProperty]
		public	List<ModuleReference<SpeechModule>>				Modules						{ get; set; }

		[JsonProperty(ItemTypeNameHandling=TypeNameHandling.None)]
		public List<VoiceTalentName>							VoiceTalents				{ get; set; }
		#endregion
		
	}
}
#endif
