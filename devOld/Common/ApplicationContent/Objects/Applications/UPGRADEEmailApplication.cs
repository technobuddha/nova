#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonObject(MemberSerialization.OptIn)]
	public class UPGRADEEmailApplication: UPGRADEFlowApplication
	{
		public UPGRADEEmailApplication(EmailApplication old)
		:base(old)
		{
			this.Modules			= old.Modules;
		}

		#region Properties
		[JsonProperty]
		public List<ModuleReference<EmailModule>>					Modules					{ get; set; }
		#endregion
	}
}
#endif
