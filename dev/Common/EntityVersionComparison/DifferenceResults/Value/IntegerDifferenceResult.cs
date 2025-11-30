using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Differences in an integer field.
	/// Includes original and the revision data.
	/// </summary>
	public class IntegerDifferenceResult : BaseValueHoldingDifferenceResult<int>
	{

		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="original">The original number value.</param>
		/// <param name="revision">The revision number value.</param>
		public IntegerDifferenceResult(int original, int revision, DifferenceType differenceType)
			: base(original, revision, differenceType)
		{
		}

		public override string Type
		{
			get
			{
				return "Value.Integer";
			}
		}

	}

}
