using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.CloudX.InteractionDesignerCommon.ApplicationContent.FrameworkExtenstions
{
	public class CultureUtilities
	{
		/// <summary>
		/// The ISO standard language codes used to get CultureInfo objects don't always match the codes our users use.
		/// This ensures the correct ISO code when given a Nova language code.
		/// </summary>
		/// <param name="ourLanguageCode"></param>
		/// <returns></returns>
		public static string ToISOLanguageCode(string ourLanguageCode)
		{
			switch (ourLanguageCode.ToLowerInvariant())
			{
				case "en":
					return "en-US";
				case "sp":
					return "es";
				default:
					return ourLanguageCode;
			}
		}

		/// <summary>
		/// Gets the CultureInfo for the given language code.
		/// If the code is not supported, it returns the en-US culture.
		/// As Nova targets a US audience, the culture is always based on US.
		/// Only language elements are changed.
		/// </summary>
		/// <param name="ourLanguageCode"></param>
		/// <returns></returns>
		public static CultureInfo GetCultureInfo(string ourLanguageCode)
		{
			try
			{
				CultureInfo cultureInfo  = CultureInfo.GetCultureInfo(ToISOLanguageCode(ourLanguageCode));
				if (ourLanguageCode == "en")
					return cultureInfo;

				CultureInfo usCultureWithLanguageChanges = CultureInfo.CreateSpecificCulture("en-US");
				usCultureWithLanguageChanges.DateTimeFormat.AbbreviatedDayNames = cultureInfo.DateTimeFormat.AbbreviatedDayNames;
				usCultureWithLanguageChanges.DateTimeFormat.AbbreviatedMonthGenitiveNames = cultureInfo.DateTimeFormat.AbbreviatedMonthGenitiveNames;
				usCultureWithLanguageChanges.DateTimeFormat.AbbreviatedMonthNames = cultureInfo.DateTimeFormat.AbbreviatedMonthNames;
				usCultureWithLanguageChanges.DateTimeFormat.DayNames = cultureInfo.DateTimeFormat.DayNames;
				usCultureWithLanguageChanges.DateTimeFormat.MonthGenitiveNames = cultureInfo.DateTimeFormat.MonthGenitiveNames;
				usCultureWithLanguageChanges.DateTimeFormat.MonthNames = cultureInfo.DateTimeFormat.MonthNames;
				usCultureWithLanguageChanges.DateTimeFormat.ShortestDayNames = cultureInfo.DateTimeFormat.ShortestDayNames;
	// omits AMDesignator and PMDesignator.
				return usCultureWithLanguageChanges;
			}
			catch (Exception)
			{
				return CultureInfo.GetCultureInfo("en-US");
			}
		}
	}
}
