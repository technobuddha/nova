using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	internal static class Utility
	{
		internal static string ConvertDayOfWeekToString(DayOfWeek day)
		{
			switch(day)
			{
				case DayOfWeek.Monday:		return "Mo";
				case DayOfWeek.Tuesday:		return "Tu";
				case DayOfWeek.Wednesday:	return "We";
				case DayOfWeek.Thursday:	return "Th";
				case DayOfWeek.Friday:		return "Fr";
				case DayOfWeek.Saturday:	return "Sa";
				case DayOfWeek.Sunday:		return "Su";
				default:					return string.Empty;
			}
		}
	}
}
