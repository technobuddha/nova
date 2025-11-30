#if UPGRADING
using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonObject(MemberSerialization.OptIn)]
	public class UPGRADEMultimodalApplication: UPGRADEApplication
	{
		public UPGRADEMultimodalApplication(MultimodalApplication old)
		:base(old)
		{
			this.ApplicationReferences	= old.ApplicationReferences;
			this.Applications			= old.Applications;
		}

		#region Properties
		[JsonProperty]
		public Dictionary<string, int>				ApplicationReferences		{ get; set; }

		[JsonProperty]
		public Dictionary<string, Application>		Applications				{ get; set; }
		#endregion
	}
}
#endif
