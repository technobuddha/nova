using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	/// <summary>
	/// Used by ConditionDateExpression to determine how evaluate the
	/// Condition Values. They can either hold definition names or text from the user.
	/// When the user enters text, they can choose values representing
	/// date patterns, day of week or month numbers, depending on the ConditionDateElement.
	/// </summary>
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ConditionDateValueSource
	{
		[Description("Definition")]		DEFINITION,
		[Description("Text")]				TEXT

	}
}
