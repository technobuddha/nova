using System;
using System.ComponentModel;
using System.Runtime.Serialization;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum  DataType
	{
		[Description("UNKNOWN")]								UNKNOWN,
		[Description("Empty")]									Empty,
		[Description("String")]									String,
		[Description("Number")]									Number,
		[Description("Date")]									Date,
		[Description("Boolean")]								Boolean,
		[Description("Prompt")]									Prompt,
		[Description("Definition List")]						DefinitionList,

		[Obsolete("Use 'DataType.Boolean'", true)]
		[EnumMember(Value="Boolean")]							Schedule			= Boolean,
		[Obsolete("Use 'DataType.Prompt'", true)]
		[EnumMember(Value="Prompt")]							PromptBuilder		= Prompt,
		[Obsolete("Use 'DataType.Prompt'", true)]
		[EnumMember(Value="Prompt")]							Synthesized			= Prompt,
	}

	public static class DataType_Extensions
	{
		public static bool ObjectIsCorrectType(this DataType ddt, object obj)
		{
			switch(ddt)
			{
				case DataType.UNKNOWN:			return obj == null;
				case DataType.Empty:			return obj == null;
				case DataType.String:			return obj is String;
				case DataType.Number:			return (obj is Double) || (obj is Int32);
				case DataType.Date:				return obj is DateTime;
				case DataType.Boolean:			return obj is Boolean;
				case DataType.Prompt:			return false;
				case DataType.DefinitionList:	return obj is ListValue;
				default:
					throw new ArgumentOutOfRangeException(nameof(ddt));
			}
		}

		public static bool IsObject(this DataType ddt)
		{
			return ddt == DataType.Prompt || ddt == DataType.DefinitionList;
		}
	}
}
