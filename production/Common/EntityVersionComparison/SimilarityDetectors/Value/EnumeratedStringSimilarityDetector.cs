using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Compares strings with a fixed list of values. 
	/// For a 100 rating, but values must be identical.
	/// </summary>
	public class EnumeratedStringSimilarityDetector : BaseStringSimilarityDetector
	{
		public const int CaseInsensitiveMatch = 80;
		public const int WhitespaceMatch = 20;
		public const int WhitespaceCaseInsensitiveMatch = 10;

		public override int SimilarityRatingWithCorrectTypes(string value1, string value2)
		{
			string originalValue1 = value1;
			string originalValue2 = value2;
			if (Trim)
			{
				value1 = value1.Trim();
				value2 = value2.Trim();
			}
			if (value1 == value2)
				return EntitySimilarityAlgorithm.ExactMatch;
			if (CaseInsensitive && value1.Equals(value2, StringComparison.InvariantCultureIgnoreCase))
				return CaseInsensitiveMatch;
			if (!Trim)
			{
				value1 = value1.Trim();
				value2 = value2.Trim();
				if ((originalValue1 != value1) || (originalValue2 != value2))
					if (value1 == value2)
						return WhitespaceMatch;
					else if (CaseInsensitive && value1.Equals(value2, StringComparison.InvariantCultureIgnoreCase))
						return WhitespaceCaseInsensitiveMatch;
			}
			return EntitySimilarityAlgorithm.NoMatch;
		}
	}
}
