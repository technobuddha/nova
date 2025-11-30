using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	/// <summary>
	/// Used by ConditionDateIntervalExpression to determine how the two
	/// dates relate to each other.
	/// </summary>
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ConditionDateRelationOperator
	{
		[Description("UNKNOWN")]			UNKNOWN,
		[Description("BEFORE")]				BEFORE,
		[Description("AFTER")]				AFTER,
		[Description("BEFOREORAFTER")]	BEFOREORAFTER

	}
}
