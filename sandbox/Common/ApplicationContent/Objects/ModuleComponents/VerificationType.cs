using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum VerificationType
	{
		[Description("UNKNOWN")]				UNKNOWN,
		[Description("Date of Birth")]			DATEOFBIRTH,
		[Description("Year")]					YEAR,
		[Description("Zip Code")]				ZIPCODE,
		[Description("Number")]					NUMBER,
	}
}
