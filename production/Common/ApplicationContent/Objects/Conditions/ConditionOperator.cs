using System.ComponentModel;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum ConditionOperator
	{
		[Description("Unknown")]					UNKNOWN,
		[Description("is")]							IS,
		[Description("is not")]						ISNOT,
		[Description("greater than")]				GREATERTHAN,
		[Description("less than")]					LESSTHAN,
		[Description("greater than or equal to")]	GREATERTHANOREQUALTO,
		[Description("less than or equal to")]		LESSTHANOREQUALTO,
		[Description("is empty")]					EMPTY,
		[Description("is not empty")]				NOTEMPTY,
		[Description("is open")]					ISOPEN,
		[Description("is closed")]					ISCLOSED,

	// For ConditionDateExpression
		[Description("on")]							DATEON = 100,
		[Description("after")]						DATEAFTER = 101,
		[Description("before")]						DATEBEFORE = 102,
		[Description("on or after")]				DATEONORAFTER = 103,
		[Description("on or before")]				DATEONORBEFORE = 104,
		[Description("not on")]						DATENOTON = 150,

	// For ConditionDateIntervalExpression
		[Description("is")]							DATEINTERVALIS = 200,
		[Description("is at least")]				DATEINTERVALISATLEAST = 201,
		[Description("is within")]					DATEINTERVALISWITHIN = 202,

	}
}
