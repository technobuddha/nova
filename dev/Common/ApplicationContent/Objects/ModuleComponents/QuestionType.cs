using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum QuestionType
	{
		[Description("Normal")]				Normal,
		[Description("Open Ended")]			OpenEnded,
		[Description("Hold")]				Hold,
	}
}
