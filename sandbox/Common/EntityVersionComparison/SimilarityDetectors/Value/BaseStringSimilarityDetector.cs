using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// For developing string typed property similarity detectors.
	/// </summary>
	abstract public class BaseStringSimilarityDetector : BaseTypedValueSimilarityDetector<string>
	{
		/// <summary>
		/// When true, to non-identical strings are given a rating of 80 if they are
		/// a case insensitive match.
		/// </summary>
		/// <value>It defaults to false.</value>
		public bool CaseInsensitive { get; set; }

		/// <summary>
		/// When true, values have their white space trimmed before matching.
		/// When false, white space differences mean no match.
		/// </summary>
		/// <value>
		/// <para>It defaults to true.</para>
		/// </value>
		public bool Trim { get; set; } = true;

		protected override string CleanupValue(object value)
		{
			return value.ToString();
		}

		protected override string DefaultValue()
		{
			return String.Empty;
		}

		/// <summary>
		/// Cleans up white space within text, so that it has less impact on the 
		/// comparison.
		/// </summary>
		/// <remarks>
		/// <para>Tabs are replaced by a space.</para>
		/// <para>Sequences of spaces are replaced be one space.</para>
		/// <para>Punctionation is always followed by one space.</para>
		/// <para>It does NOT trim outer whitespace other than to convert
		/// sequences into a single space.</para>
		/// </remarks>
		/// <param name="input"></param>
		/// <param name="applyPunctionationRule">When true, punctionation
		/// is always considered the end of a sentence and deserves to
		/// be followed by a space character.</param>
		/// <returns></returns>
		public static string CleanInnerWhitespace(string input, bool applyPunctionationRule)
		{
			if(input == null) return null;

			StringBuilder sb	= new StringBuilder();
			input				= input.Replace("\t", " ");

			bool space = false;
			foreach(char c in input)
			{
				if(c == ' ')
				{
					if (!space) sb.Append(c);
					space = true;
				}
				else
				{
					if(!char.IsPunctuation(c) || !applyPunctionationRule)
					{
						sb.Append(c);
						space = false;
					}
					else
					if(!space)
					{
						sb.Append(' ');
						space = true;
					}
				}
			}
			return sb.ToString();
		}

	}
}
