using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// For strings that are free-form (not in a fixed list like enumerated).
	/// It uses the Levenshtein Distance algorithm to determine how similar two strings are.
	/// </summary>
	/// <remarks>
	/// <para>When using CaseInsensitive and Trim properties, they are applied
	/// before running Levenshtein. Otherwise they do not impact the rating.</para>
	/// <para>Strings have inner whitespace cleaned up and spaces added after
	/// punctuation to let the words create different issues, but not slight
	/// differences in whitespace.</para>
	/// </remarks>
	public class FreeFormStringSimilarityDetector : BaseStringSimilarityDetector
	{
		public override int SimilarityRatingWithCorrectTypes(string value1, string value2)
		{
			if (Trim)
			{
				value1 = value1.Trim();
				value2 = value2.Trim();
			}
			value1 = CleanInnerWhitespace(value1, true);
			value2 = CleanInnerWhitespace(value2, true);
			if ((value1 == String.Empty) && (value2 == String.Empty))
				return EntitySimilarityAlgorithm.ExactMatch;
			if ((value1 == String.Empty) || (value2 == String.Empty))
				return EntitySimilarityAlgorithm.NoMatch;
			int rating = Convert.ToInt32(LevenshteinDistance(value1, value2, !CaseInsensitive) * 100);

			return rating >= 0 ? rating : 0;
		}

		/// <summary>
		/// Compute the Levenshtein distance between two strings
		/// </summary>
		/// <param name="input">The input.</param>
		/// <param name="comparedTo">The compared to.</param>
		/// <param name="caseSensitive">if set to <c>true</c> [case sensitive].</param>
		/// <returns>System.Double.</returns>
		double LevenshteinDistance(string input, string comparedTo, bool caseSensitive = false)
		{
			if (string.IsNullOrWhiteSpace(input) || string.IsNullOrWhiteSpace(comparedTo)) return -1;
			if (!caseSensitive)
			{
				input		= input.ToLower();
				comparedTo	= comparedTo.ToLower();
			}
			int		inputLen		= input.Length;
			int		comparedToLen	= comparedTo.Length;
			int[,]	matrix			= new int[inputLen, comparedToLen];

			//initialize
			for(int i = 0; i < inputLen;		i++) matrix[i, 0] = i;
			for(int i = 0; i < comparedToLen;	i++) matrix[0, i] = i;

			//analyze
			for(int i = 1; i < inputLen; i++)
			{
				var si = input[i - 1];
				for(int j = 1; j < comparedToLen; j++)
				{
					char	tj		= comparedTo[j - 1];
					int		cost	= (si == tj) ? 0 : 1;

					var above	= matrix[i - 1, j];
					var left	= matrix[i, j - 1];
					var diag	= matrix[i - 1, j - 1];
					var cell	= FindMinimum(above + 1, left + 1, diag + cost);

					//transposition
					if (i > 1 && j > 1)
					{
						var trans = matrix[i - 2, j - 2] + 1;
						if (input[i - 2] != comparedTo[j - 1]) trans++;
						if (input[i - 1] != comparedTo[j - 2]) trans++;
						if (cell > trans) cell = trans;
					}
					matrix[i, j] = cell;
				}
			}
			return 1.0 - (double)matrix[inputLen - 1, comparedToLen - 1]  / Math.Max(inputLen, comparedToLen);
		}

		private int FindMinimum(params int[] p)
		{
			if (null == p) return int.MinValue;
			int min = int.MaxValue;
			for (int i = 0; i < p.Length; i++)
			{
				if (min > p[i]) min = p[i];
			}
			return min;
		}
	}
}
