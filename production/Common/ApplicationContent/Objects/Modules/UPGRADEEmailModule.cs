#if UPGRADING
using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class UPGRADEEmailModule : UPGRADEModule
	{
		#region Constructors
		public UPGRADEEmailModule(EmailModule old)
		:base(old)
		{
			this.HtmlContent	= old.HtmlContent;
		}
		#endregion

		#region Properties
		[JsonProperty]
		public	Dictionary<string, string>	HtmlContent						{ get; set; }
		#endregion
	}
}
#endif
