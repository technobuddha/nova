using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Use with values that are strings from a fixed list where case insensitive
	/// matching is allowed.
	/// </summary>
	/// <remarks>
	/// <para>So long as the strings are different numbers, a difference is detected.</para>
	/// </remarks>
	public class CaseInsensitiveEnumeratedStringDifferenceDetector: EnumeratedStringDifferenceDetector
	{
		protected override bool Identical(string cleanedOrig, string cleanedRev)
		{
			return cleanedOrig.Equals(cleanedRev, StringComparison.InvariantCultureIgnoreCase);
		}

	}
}
