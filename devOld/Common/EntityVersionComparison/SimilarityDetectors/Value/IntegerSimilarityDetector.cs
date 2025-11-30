using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Compares integers. For a 100 rating, but values must be identical.
	/// </summary>
	public class IntegerSimilarityDetector : BaseTypedValueSimilarityDetector<int>
	{
		public override int SimilarityRatingWithCorrectTypes(int value1, int value2)
		{
			return value1 == value2 ? EntitySimilarityAlgorithm.ExactMatch : EntitySimilarityAlgorithm.NoMatch;
		}
		protected override int CleanupValue(object value)
		{
			return Convert.ToInt32(value);
		}

		protected override int DefaultValue()
		{
			return 0;
		}
	}


}
