
using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum CallResult
	{
		[Description("UNKNOWN")]			UNKNOWN,
		[Description("Correct Person")]		CORRECT_PERSON,
		[Description("Inbound")]			INBOUND,
		[Description("Message: Human")]		MSG_HUMAN,
		[Description("Message: Machine")]	MSG_MACHINE,
		[Description("Message: Declined")]	MSG_DECLINED,
		[Description("Wrong Number")]		WRONG_NUMBER,
		[Description("No Continute")]		NO_CONTINUE,
		[Description("Don't Call")]			DONT_CALL,
	}
}
