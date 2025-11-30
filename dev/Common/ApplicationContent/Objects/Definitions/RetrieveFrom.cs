using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum RetrieveFrom
	{
		[Description("Unknown")]					UNKNOWN,
		[Description("User")]						User,
		[Description("System")]						System,
		[Description("Question")]					Question,
		[Description("Internal")]					Internal,
	}
}
