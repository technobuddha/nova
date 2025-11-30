using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Differences in an enumerated string value.
	/// Includes string representations of the original and the revision data.
	/// </summary>
	public class EnumeratedStringDifferenceResult : BaseValueHoldingDifferenceResult<string>
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="original">The original enumerated value as a string.</param>
		/// <param name="revision">The revision enumerated value as a string.</param>
		public EnumeratedStringDifferenceResult(string original, string revision, DifferenceType differenceType) : 
			base(original, revision, differenceType)
		{
		}

		public override string Type
		{
			get
			{
				return "Value.Enumerated.String";
			}
		}

	}

}
