using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Differences in an boolean field.
	/// Includes original and the revision data.
	/// </summary>
	public class BooleanDifferenceResult : BaseValueHoldingDifferenceResult<bool>
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="original">The original boolean value.</param>
		/// <param name="revision">The revision boolean value.</param>
		public BooleanDifferenceResult(bool original, bool revision, DifferenceType differenceType)
			: base(original, revision, differenceType)
		{
		}

		public override string Type
		{
			get
			{
				return "Value.Boolean";
			}
		}

	}

}
