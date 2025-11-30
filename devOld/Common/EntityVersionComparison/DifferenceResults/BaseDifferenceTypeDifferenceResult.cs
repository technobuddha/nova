using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Difference result for type comparisons on primitive types and
	/// other single value types (DateTime for example)
	/// </summary>
	public abstract class BaseDifferenceTypeDifferenceResult : BaseDifferenceResult, IDifferenceTypeDifferenceResult
	{
		/// <summary>
		/// Constructor
		/// </summary>
		public BaseDifferenceTypeDifferenceResult(DifferenceType differenceType)
		{
			DifferenceType = differenceType;
		}

		/// <summary>
		/// Determines the comparison.
		/// </summary>
		/// <remarks>
		/// <para>When Added, it means that Original should be ignored.</para>
		/// <para>When Removed, it means that Revision should be ignored.</para>
		/// </remarks>
		[JsonProperty]
		public DifferenceType DifferenceType { get; set; }

		/// <summary>
		/// True unless DifferenceType is Unchanged or Null.
		/// </summary>
		protected override bool HasPropertyChangesToItself()
		{
			return DifferenceType != DifferenceType.Unchanged && DifferenceType != DifferenceType.Null;
		}

		public override string ToString()
		{
			return String.Format("Type: " + DifferenceType);
		}
	}
}
