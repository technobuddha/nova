using System;
using System.ComponentModel;
using System.Globalization;
using System.Runtime.Serialization;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	/// <summary>
	/// The second of two formatting rules to prepare string output of definition values.
	/// Any data type conversion to strings are here. Anything that needs to allow what's in presentation
	/// to still happen will be here.
	/// </summary>
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum Formatting
	{
		[Description("UNKNOWN")]								UNKNOWN,
		[Description("Short Date")]								ShortDate,
		[Description("Abbreviated Date")]						AbbreviatedDate,
		[Description("Long Date")]								LongDate,
		[Description("Abbreviated day of week")]				AbbreviatedDayOfWeek,
		[Description("Full day of week")]						FullDayOfWeek,
		[Description("Year")]									Year,
		[Description("Month as digits")]						ShortMonth,
		[Description("Abbreviated month name")]					AbbreviatedMonth,
		[Description("Full month name")]						FullMonth,
		[Description("Day of month")]							DayOfMonth,
		[Description("Time of day")]							TimeOfDay12h,
		[Description("Time of day 24 hour")]					TimeOfDay24h,
		[Description("Number")]									Number,
		[Description("Scientific")]								Scientific,
		[Description("Currency")]								Currency,	// includes currency symbol
		[Description("Percent")]								Percent,	// Always multiplies the value by 100, so 1.0 = 100%.
		[Description("Phone Number ddd-ddd-dddd")]				PhoneStyle1,
		[Description("Phone Number (ddd) ddd-dddd")]			PhoneStyle2,

		[Obsolete("Use null or Formatting.UNKNOWN")]
		[EnumMember(Value="UNKNOWN")]							None			= UNKNOWN

	}

	public static class Formatting_Extensions
	{
		public static bool Accepts(this Formatting formatting, DataType dataType)
		{
			switch(formatting)
			{
				case Formatting.UNKNOWN:				return true;
				case Formatting.ShortDate:				return dataType == DataType.Date;
				case Formatting.AbbreviatedDate:		return dataType == DataType.Date;
				case Formatting.LongDate:				return dataType == DataType.Date;
				case Formatting.AbbreviatedDayOfWeek:	return dataType == DataType.Date;
				case Formatting.FullDayOfWeek:			return dataType == DataType.Date;
				case Formatting.Year:					return dataType == DataType.Date;
				case Formatting.ShortMonth:				return dataType == DataType.Date;
				case Formatting.AbbreviatedMonth:		return dataType == DataType.Date;
				case Formatting.FullMonth:				return dataType == DataType.Date;
				case Formatting.DayOfMonth:				return dataType == DataType.Date;
				case Formatting.TimeOfDay12h:			return dataType == DataType.Date;
				case Formatting.TimeOfDay24h:			return dataType == DataType.Date;
				case Formatting.Number:					return dataType == DataType.Number;
				case Formatting.Scientific:				return dataType == DataType.Number;
				case Formatting.Currency:				return dataType == DataType.Number;
				case Formatting.Percent:				return dataType == DataType.Number;
				case Formatting.PhoneStyle1:			return dataType == DataType.String;
				case Formatting.PhoneStyle2:			return dataType == DataType.String;
				default:								return false;
			}
		}

		public static string Format(this Formatting formatting, Value value, CultureInfo culture = null)
		{
			if(culture == null)		culture = CultureInfo.InvariantCulture;

			if(formatting.Accepts(value.DataType))
			{
				switch (formatting)
				{
					case Formatting.UNKNOWN:				return value.AsString(culture);
					case Formatting.ShortDate:				return value.AsDateTime(culture).ToString("MM/dd/yyyy");
					case Formatting.AbbreviatedDate:		return value.AsDateTime(culture).ToString("MMM dd, yyyy");
					case Formatting.LongDate:				return value.AsDateTime(culture).ToString("MMMM dd, yyyy");
					case Formatting.AbbreviatedDayOfWeek:	return value.AsDateTime(culture).ToString("ddd");
					case Formatting.FullDayOfWeek:			return value.AsDateTime(culture).ToString("dddd");
					case Formatting.Year:					return value.AsDateTime(culture).ToString("yyyy");
					case Formatting.ShortMonth:				return value.AsDateTime(culture).ToString("%M");
					case Formatting.AbbreviatedMonth:		return value.AsDateTime(culture).ToString("MMM");
					case Formatting.FullMonth:				return value.AsDateTime(culture).ToString("MMMM");
					case Formatting.DayOfMonth:				return value.AsDateTime(culture).ToString("%d");
					case Formatting.TimeOfDay12h:			return value.AsDateTime(culture).ToString("hh:mm tt");
					case Formatting.TimeOfDay24h:			return value.AsDateTime(culture).ToString("HH:mm");
					case Formatting.Number:					return value.AsNumber(culture).ToString("n");
					case Formatting.Currency:				return value.AsNumber(culture).ToString("c");
					case Formatting.Percent:				return value.AsNumber(culture).ToString("p");
					case Formatting.Scientific:				return value.AsNumber(culture).ToString("e");
					case Formatting.PhoneStyle1:			return value.AsString(culture).RemoveNonDigits().Mask("###-###-####");
					case Formatting.PhoneStyle2:			return value.AsString(culture).RemoveNonDigits().Mask("(###) ###-####");
					default:								throw new InvalidOperationException($"Unknown Formatting Value {formatting.ToString()}");
				}
			}
			else
				throw new InvalidOperationException($"Can not format a {value.DataType.ToString()} with {formatting.ToString()}");
		}
	}
}
