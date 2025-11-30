using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ActionOperator
	{
		[Description("UNKNOWN")]				UNKNOWN,
		[Description("To")]						TO,
		[Description("Append With")]			APPEND_WITH,
		[Description("Prepend With")]			PREPEND_WITH,
	}
}
