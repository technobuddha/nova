using System;
using System.ComponentModel;
using System.Globalization;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	/// <summary>
	/// The second of two formatting rules to prepare string output of definition values.
	/// Its values always work on an existing string, modifying it further.
	/// </summary>
	[JsonConverter(typeof(ElizaEnumConverter))]
	public enum Presentation
	{
		[Description("UNKNOWN")]								UNKNOWN,
		[Description("None")]									None,
		[Description("Upper Case")]								UpperCase,
		[Description("Lower Case")]								LowerCase,
		[Description("Capitalize First Letter")]				CapitalCase,
		[Description("Captialize First Letter of Each Word")]	TitleCase,
	}

	public static class Presentation_Extentions
	{
		public static string Present(this Presentation presentation, string text, CultureInfo culture = null)
		{
			if(culture == null)		culture = CultureInfo.InvariantCulture;

			switch(presentation)
			{
				case Presentation.UNKNOWN:
				case Presentation.None:			return text;
				case Presentation.UpperCase:	return text.ToUpper(culture);
				case Presentation.LowerCase:	return text.ToLower(culture);
				case Presentation.CapitalCase:	return text.ToCapital();				//TODO ToCapital should be globalized
				case Presentation.TitleCase:	return text.ToTitle();					//TODO ToTitle should be globalized
				default:						throw new InvalidOperationException($"Unknown presentation value '{presentation.ToString()}'");
			}
		}
	}
}
