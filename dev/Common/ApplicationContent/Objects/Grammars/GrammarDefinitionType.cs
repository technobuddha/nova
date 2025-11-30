using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;
using System.ComponentModel;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Grammars
{
	[JsonConverter(typeof(ElizaEnumConverter))]

	public enum GrammarDefinitionType
	{
		[Description("Template")]		Template			= 0,
		[Description("Mappings")]		Mappings			= 1,
	}
}
