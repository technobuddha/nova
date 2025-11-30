using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Implements IDifferenceResult with the DifferenceType field.
	/// </summary>
	public interface IDifferenceTypeDifferenceResult : IDifferenceResult
	{
		/// <summary>
		/// Determines the comparison.
		/// </summary>
		DifferenceType DifferenceType { get; set; }
	}
}
