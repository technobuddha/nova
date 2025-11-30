using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Generic list of strings.
	/// </summary>
	public class ListOfTDifferenceResult<T> :  BaseValueHoldingDifferenceResult<IEnumerable<T>>
	{
		public ListOfTDifferenceResult(IEnumerable<T> original, IEnumerable<T> revision, 
			DifferenceType differenceType) : base(original, revision, differenceType)
		{
		}

		public override string Type
		{
			get
			{
				return "Value.ListOf(" + typeof(T).Name + ")";
			}
		}

	}
}
