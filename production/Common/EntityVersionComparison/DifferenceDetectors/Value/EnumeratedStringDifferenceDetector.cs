using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Use with values that are strings from a fixed list.
	/// Strings must be identical (case sensitive) to match.
	/// </summary>
	public class EnumeratedStringDifferenceDetector : BaseValueDifferenceDetector<string>
	{
		protected override string CleanupValue(object value)
		{
			return value.ToString();
		}

		protected override IDifferenceResult CreateDifferenceResult(string cleanedOrig, string cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			return new EnumeratedStringDifferenceResult(cleanedOrig, cleanedRev, differenceType);
		}

		protected override string DefaultValue()
		{
			return String.Empty;
		}
	}
}
