using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Use with values that are number types both integer and float.
	/// </summary>
	/// <remarks>
	/// <para>So long as the values are different numbers, a difference is detected.</para>
	/// </remarks>
	public class IntegerDifferenceDetector : BaseValueDifferenceDetector<int>
	{
		protected override int CleanupValue(object value)
		{
			return Convert.ToInt32(value);
		}

		protected override IDifferenceResult CreateDifferenceResult(int cleanedOrig, int cleanedRev, 
			DifferenceType differenceType, object originalValue, object revisionValue)
		{
			return new IntegerDifferenceResult(cleanedOrig, cleanedRev, differenceType);
		}

		protected override int DefaultValue()
		{
			return 0;
		}
	}
}
