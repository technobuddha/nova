using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// For IDifferenceDetectors to use with DifferenceResults like BaseWholeValueTypeDifferenceResult.
	/// </summary>
	public enum DifferenceType
	{
		Unchanged,
		Changed,
		/// <summary>
		/// Use when original is null and revision has a value.
		/// </summary>
		Added,
		/// <summary>
		/// Use when revision is null and original has a value.
		/// </summary>
		Removed,
		/// <summary>
		/// Use when both original and revision have null values.
		/// </summary>
		Null
	}
}
