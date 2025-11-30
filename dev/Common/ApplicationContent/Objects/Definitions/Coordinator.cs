using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum Coordinator
	{
		[Description("None")]				None,
		[Description("And")]				And,
		[Description("Or")]					Or,
		[Description("Count")]				Count,
	}
}
