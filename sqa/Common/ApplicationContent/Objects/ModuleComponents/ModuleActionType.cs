using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ModuleActionType
	{
		[Description("UNKNOWN")]				UNKNOWN,
		[Description("Exit Module")]			ExitModule,
		[Description("Exit Loop")]				ExitLoop,
		[Description("End Call")]				EndCall,
		[Description("Get Users by Phone")]		GetUsersByPhone,
		[Description("Get Users by MRN")]		GetUsersByMrn,
		[Description("Set Call Result")]		SetCallResult,
		[Description("Set Next Inbound User")]	SetNextInboundUser,
		[Description("Set Language")]			SetLanguage,
		[Description("Set")]					SetDefinition,
		[Description("Delay")]					Delay,
		[Description("Hold")]					Hold,
		[Description("Reset User")]				ResetUser,
		[Description("Star Transfer")]			StarTransfer,
	}
}
