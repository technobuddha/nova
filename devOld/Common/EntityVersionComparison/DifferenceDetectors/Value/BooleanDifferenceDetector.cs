using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Use with values that are booleans.
	/// </summary>
	public class BooleanDifferenceDetector : BaseValueDifferenceDetector<bool>
	{

		protected override bool CleanupValue(object value)
		{
			return Convert.ToBoolean(value);
		}

		protected override IDifferenceResult CreateDifferenceResult(bool cleanedOrig, bool cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			return new BooleanDifferenceResult(cleanedOrig, cleanedRev, differenceType);
		}

		protected override bool DefaultValue()
		{
			return false;
		}
	}
}
