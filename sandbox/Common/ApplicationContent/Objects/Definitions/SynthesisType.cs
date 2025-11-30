using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum SynthesisType
	{
		[Description("UNKNOWN")]								UNKNOWN,
		[Description("Tone")]									Tone,
		[Description("Silence")]								Silence,
		[Description("DTMF")]									DTMF,
	}
}
