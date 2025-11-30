using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Compares TimeSpans. For a 100 rating, but values must be identical.
	/// For 70 rating, the hour must be identical
	/// For 80 rating, the hour + minute must be identical.
	/// </summary>
	public class TimeSpanSimilarityDetector : BaseTypedValueSimilarityDetector<TimeSpan>
	{
		public const int RatingHourMatch = 70;
		public const int RatingHourMinuteMatch = 80;

		public override int SimilarityRatingWithCorrectTypes(TimeSpan value1, TimeSpan value2)
		{
			if (value1 == value2)
				return EntitySimilarityAlgorithm.ExactMatch;

			if (value1.Hours == value2.Hours)
				if (value1.Minutes == value2.Minutes)
						return RatingHourMinuteMatch;
				else
					return RatingHourMatch;
			else
				return EntitySimilarityAlgorithm.NoMatch;
		}

		protected override TimeSpan CleanupValue(object value)
		{
			if (value is TimeSpan)
				return (TimeSpan)value;
			if (value is string)
				return TimeSpan.Parse((string) value);
			return TimeSpan.Zero;
		}

		protected override TimeSpan DefaultValue()
		{
			return TimeSpan.Zero;
		}

	}
}
