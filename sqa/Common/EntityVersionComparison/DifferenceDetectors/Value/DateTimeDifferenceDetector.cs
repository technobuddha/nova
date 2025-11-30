using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Use with values that are DateTime.
	/// </summary>
	/// <remarks>
	/// <para>So long as the values are different numbers, a difference is detected.</para>
	/// </remarks>
	public class DateTimeDifferenceDetector : BaseValueDifferenceDetector<DateTime>
	{
		protected override DateTime CleanupValue(object value)
		{
			return Convert.ToDateTime(value);
		}

		protected override IDifferenceResult CreateDifferenceResult(DateTime cleanedOrig, DateTime cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			return new DateTimeDifferenceResult(cleanedOrig, cleanedRev, differenceType);
		}

		protected override DateTime DefaultValue()
		{
			return DateTime.MinValue;
		}
	}
}
