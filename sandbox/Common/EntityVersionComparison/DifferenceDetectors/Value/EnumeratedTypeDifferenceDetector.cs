using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// For enumerated type values. Supports Nullable.
	/// </summary>
	public class EnumeratedTypeDifferenceDetector :IntegerDifferenceDetector
	{
		protected override int CleanupValue(object value)
		{
			if (value == null)
				return 0;
			Type t = value.GetType();
			if (Nullable.GetUnderlyingType(t) != null)
			{
				if (((Nullable<int>) value).HasValue)
					return FinalizeValue(((Nullable<int>) value).Value);
				return 0;
			}
			else
				return FinalizeValue(value);
		}

		private int FinalizeValue(object value)
		{
			if (value.GetType().IsEnum)
				return Convert.ToInt32(value);
			else
				throw new ArgumentException("Must be an enumerated type.");
			
		}

		protected override IDifferenceResult CreateDifferenceResult(int cleanedOrig, int cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			return new EnumeratedTypeDifferenceResult(cleanedOrig, cleanedRev, differenceType, originalValue, revisionValue);
		}
	}
}
