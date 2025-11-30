using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	/// <summary>
	/// Used by ConditionDateExpression to determine how evaluate the date
	/// from its many representations.
	/// </summary>
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ConditionDateElements
	{
		[Description("UNKNOWN")]			UNKNOWN,
		[Description("Date")]				DATE,
		[Description("Month Day")]			MONTHDAY,
		[Description("Month Year")]			MONTHYEAR,
		[Description("Month")]				MONTH,
		[Description("Day of Week")]		DAYOFWEEK,
		[Description("Day in Month")]		DAYINMONTH,

	}

	/// <summary>
	/// Used by ConditionDateIntervalExpression to determine how to evaluate the 
	/// date from its many representations.
	/// </summary>
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ConditionIntervalDateElements
	{
		[Description("UNKNOWN")]					UNKNOWN,
		[Description("Date")]						DATE,
		[Description("Date Without Year")]			DATEWITHOUTYEAR
	}
}
