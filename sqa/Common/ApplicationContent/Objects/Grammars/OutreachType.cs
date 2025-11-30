using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Grammars
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum OutreachType
	{
		[Description("Speech")]		Speech,
		[Description("SMS")]		SMS,
	}
}
