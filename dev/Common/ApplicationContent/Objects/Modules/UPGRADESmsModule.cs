#if UPGRADING
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class UPGRADESmsModule : UPGRADEComponentModule
	{
		public UPGRADESmsModule(SmsModule old)
		:base(old)
		{
		}
	}
}
#endif