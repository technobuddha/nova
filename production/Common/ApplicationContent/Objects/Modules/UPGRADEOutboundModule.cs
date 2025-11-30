#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class UPGRADEOutboundModule: UPGRADESpeechModule
	{
		public UPGRADEOutboundModule(OutboundModule old)
		:base(old)
		{
			this.AnsweringMachine	= old.AnsweringMachine;
		}

		#region Properties
		[JsonProperty]
		public	Dictionary<string, List<ModuleComponent>>			AnsweringMachine	{ get; set; }
		#endregion

	}
}
#endif