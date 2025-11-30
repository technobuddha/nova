using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Compares doubles. For a 100 rating, but values must be identical.
	/// </summary>
	public class DoubleSimilarityDetector : BaseTypedValueSimilarityDetector<double>
	{
		public override int SimilarityRatingWithCorrectTypes(double value1, double value2)
		{
			return value1 == value2 ? EntitySimilarityAlgorithm.ExactMatch : EntitySimilarityAlgorithm.NoMatch;
		}

		protected override double CleanupValue(object value)
		{
			return Convert.ToDouble(value);
		}

		protected override double DefaultValue()
		{
			return 0.0;
		}
	}
}
