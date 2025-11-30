#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class UPGRADEFlowApplication: UPGRADEApplication
	{
		public UPGRADEFlowApplication(FlowApplication old)
		:base(old)
		{
			this.Flow		= old.Flow;
		}

		#region Properties
		[JsonProperty]
		public	ModuleReference<FlowModule>						Flow										{ get; set; }
		#endregion
	}
}
#endif
