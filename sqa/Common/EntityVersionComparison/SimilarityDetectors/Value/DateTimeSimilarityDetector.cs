using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Compares DateTimes. For a 100 rating, but values must be identical.
	/// For 50 rating, the dates must be identical.
	/// For 70 rating, the dates + hour must be identical
	/// For 80 rating, the dates + hour + minute must be identical.
	/// For 90 rating, the dates + hour + minute + second must be identical.
	/// </summary>
	public class DateTimeSimilarityDetector : BaseTypedValueSimilarityDetector<DateTime>
	{
		public const int RatingDateMatch = 50;
		public const int RatingDateHourMatch = 70;
		public const int RatingDateHourMinuteMatch = 80;
		public const int RatingDateHourMinuteSecondMatch = 90;

		public override int SimilarityRatingWithCorrectTypes(DateTime value1, DateTime value2)
		{
			if (value1 == value2)
				return EntitySimilarityAlgorithm.ExactMatch;
			if (value1.Date == value2.Date)
			{
				if (value1.Hour == value2.Hour)
					if (value1.Minute == value2.Minute)
						if (value1.Second == value2.Second)
							return RatingDateHourMinuteSecondMatch;
						else
							return RatingDateHourMinuteMatch;
					else
						return RatingDateHourMatch;
				else
					return RatingDateMatch;
			}
			else
				return EntitySimilarityAlgorithm.NoMatch;
		}

		protected override DateTime CleanupValue(object value)
		{
			return Convert.ToDateTime(value);
		}

		protected override DateTime DefaultValue()
		{
			return DateTime.MinValue;
		}

	}
}
