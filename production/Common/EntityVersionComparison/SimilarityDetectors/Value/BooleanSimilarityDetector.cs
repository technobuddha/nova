using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Compares booleans. For a 100 rating, but values must be identical.
	/// </summary>
	public class BooleanSimilarityDetector : BaseTypedValueSimilarityDetector<Boolean>
	{
		public override int SimilarityRatingWithCorrectTypes(bool value1, bool value2)
		{
			return value1 == value2 ? EntitySimilarityAlgorithm.ExactMatch : EntitySimilarityAlgorithm.NoMatch;
		}

		protected override bool CleanupValue(object value)
		{
			return Convert.ToBoolean(value);
		}

		protected override bool DefaultValue()
		{
			return false;
		}
	}
}
