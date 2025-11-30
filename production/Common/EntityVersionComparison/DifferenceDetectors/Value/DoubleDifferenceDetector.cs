using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Use with values that are double.
	/// </summary>
	/// <remarks>
	/// <para>So long as the values are different numbers, a difference is detected.</para>
	/// </remarks>
	public class DoubleDifferenceDetector : BaseValueDifferenceDetector<double>
	{
		protected override double CleanupValue(object value)
		{
			return Convert.ToDouble(value);
		}

		protected override IDifferenceResult CreateDifferenceResult(double cleanedOrig, double cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			return new DoubleDifferenceResult(cleanedOrig, cleanedRev, differenceType);
		}

		protected override double DefaultValue()
		{
			return 0.0;
		}
	}
}
