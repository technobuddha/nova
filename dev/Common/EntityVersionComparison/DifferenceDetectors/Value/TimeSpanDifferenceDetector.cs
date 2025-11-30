using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Use with values that are TimeSpan.
	/// </summary>
	/// <remarks>
	/// <para>So long as the values are different numbers, a difference is detected.</para>
	/// </remarks>
	public class TimeSpanDifferenceDetector : BaseValueDifferenceDetector<TimeSpan>
	{
		protected override TimeSpan CleanupValue(object value)
		{
			if (value is TimeSpan)
				return (TimeSpan)value;
			if (value is string)
				return TimeSpan.Parse((string) value);
			return TimeSpan.Zero;
		}

		protected override IDifferenceResult CreateDifferenceResult(TimeSpan cleanedOrig, TimeSpan cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			return new TimeSpanDifferenceResult(cleanedOrig, cleanedRev, differenceType);
		}

		protected override TimeSpan DefaultValue()
		{
			return TimeSpan.Zero;
		}
	}
}
