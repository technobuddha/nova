#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;
using System.Collections.Generic;

using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class UPGRADEComponentModule: UPGRADEModule
	{
		public UPGRADEComponentModule(ComponentModule old)
		:base(old)
		{
			this.Components	= old.Components;
		}

		#region Properties
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<LanguageCode, List<ModuleComponent>>	Components					{ get; set; }
		#endregion
	}
}
#endif
