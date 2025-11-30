using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// For enumerated type values. Exact match is required.
	/// </summary>
	public class EnumeratedTypeSimilarityDetector : IntegerSimilarityDetector
	{
		public override int SimilarityRating(object value1, object value2, IEntitySourceMakerFactory factory)
		{
			if ((value1 != null) && value1.GetType().IsEnum)
				value1 = Convert.ToInt32(value1);
			if ((value2 != null) && value2.GetType().IsEnum)
				value2 = Convert.ToInt32(value2);
			return base.SimilarityRating(value1, value2, factory);
		}
	}
}
