using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Differences in an enumerated type value.
	/// Includes string representations of the original and the revision data.
	/// </summary>
	public class EnumeratedTypeDifferenceResult : BaseValueHoldingDifferenceResult<int>
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="original">The original enumerated value as an integer.</param>
		/// <param name="revision">The revision enumerated value as an integer.</param>
		public EnumeratedTypeDifferenceResult(int original, int revision, DifferenceType differenceType, object originalValue, object revisionValue) : 
			base(original, revision, differenceType)
		{
			if (originalValue != null)
				this.EnumeratedTypeName = originalValue.GetType().FullName;
			else if (revisionValue != null)
				this.EnumeratedTypeName = revisionValue.GetType().FullName;
		}

		public override string Type
		{
			get
			{
				return "Value.Enumerated.Type";
			}
		}

		/// <summary>
		/// The name of the enumerated type, potentially with namespaces if there are conflicts.
		/// </summary>
		[JsonProperty]
		public string EnumeratedTypeName { get; set; }

	}

}
