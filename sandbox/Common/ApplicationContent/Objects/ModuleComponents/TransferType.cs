using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum TransferType
	{
		[Description("UNKNOWN")]				UNKNOWN,
		[Description("Transfer")]				TRANSFER,
		[Description("Transfer with Whisper")]	TRANSFER_WHISPER,
		[Description("Interactive Transfer")]	TRANSFER_INTERACTIVE,
		[Description("Live Agent Transfer")]	TRANSFER_LIVEAGENT,
	}
}
