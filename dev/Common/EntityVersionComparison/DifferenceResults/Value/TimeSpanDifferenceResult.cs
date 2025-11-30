using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Differences in a TimeSpan field.
	/// Includes original and the revision data.
	/// </summary>
	public class TimeSpanDifferenceResult : BaseValueHoldingDifferenceResult<TimeSpan>
	{

		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="original">The original number value.</param>
		/// <param name="revision">The revision number value.</param>
		public TimeSpanDifferenceResult(TimeSpan original, TimeSpan revision, DifferenceType differenceType)
			: base(original, revision, differenceType)
		{
		}

		public override string Type
		{
			get
			{
				return "Value.TimeSpan";
			}
		}

	}

}
