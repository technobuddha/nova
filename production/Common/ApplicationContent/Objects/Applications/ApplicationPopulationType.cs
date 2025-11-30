using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ApplicationPopulationType
	{
		[Description("Unknown")]		UNKNOWN,
		[Description("Adult")]			Adult,
		[Description("Pediatric")]		Pediatric,
		[Description("Gender Neutral")]	GenderNeutral,
		[Description("Household")]		Household
	}
}
