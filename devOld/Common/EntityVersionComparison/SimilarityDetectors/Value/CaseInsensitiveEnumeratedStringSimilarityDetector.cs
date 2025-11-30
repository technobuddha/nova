using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Compares strings with a fixed list of values. Allows for case insensitive matches.
	/// For a 100 rating, but values must be identical.
	/// For a 80 rating, the values must be a case insensitive match.
	/// </summary>
	public class CaseInsensitiveEnumeratedStringSimilarityDetector : EnumeratedStringSimilarityDetector
	{
		public CaseInsensitiveEnumeratedStringSimilarityDetector() : base()
		{
			CaseInsensitive = true;
		}
	}
}
