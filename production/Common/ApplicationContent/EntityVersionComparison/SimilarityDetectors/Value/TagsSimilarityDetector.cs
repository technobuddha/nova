using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value
{
	/// <summary>
	/// SimilarityDetector for Dictionary of String, string
	/// which represents Tags.
	/// If not identical, it can return a rating as high as KeyMatchRating
	/// when there are tag names that are identical.
	/// </summary>
	public class TagsSimilarityDetector : EnumerableOfTSimilarityDetector<KeyValuePair<string, string>>
	{
		/// <summary>
		/// Rating for when keys in a row are identical.
		/// </summary>
		public const int KeysMatchRating = 20;

		protected override bool ValuesAreIdentical(KeyValuePair<string, string> value1, KeyValuePair<string, string> value2)
		{
			if (value1.Key.Equals(value2.Key))
			{
				if ((value1.Value != null) && (value2.Value != null))
					return value1.Value.Equals(value2.Value);
				if ((value1.Value == null) && (value2.Value == null))
					return true;
			}
			return false;

		}

		protected override int ValuesAreNotIdenticalRating(KeyValuePair<string, string> value1, KeyValuePair<string, string> value2)
		{
			return value1.Key.Equals(value2.Key) ? KeysMatchRating : EntitySimilarityAlgorithm.NoMatch;
		}
	}
}
