#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	public class UPGRADEFlowModule: UPGRADEModule
	{
		public	UPGRADEFlowModule(FlowModule old)
		:base(old)
		{
			this.Components	= old.Components;
		}

		#region Properties
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	List<ModuleComponent>						Components					{ get; set; }
		#endregion
	}
}
#endif