using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ConditionConjunction
	{
		[Description("Unknown")]	UNKNOWN,
		[Description("and")]		AND,
		[Description("is not")]		OR
	}
}
