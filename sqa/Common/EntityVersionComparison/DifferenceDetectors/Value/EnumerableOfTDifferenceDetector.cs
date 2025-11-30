using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Enumerable of T.
	/// </summary>
	/// <remarks>
	/// <para>Current implementation: Must be identical or its a change.</para>
	/// </remarks>
	public class EnumerableOfTDifferenceDetector<T> : BaseValueDifferenceDetector<IEnumerable<T>>
	{
		protected override bool Identical(IEnumerable<T> cleanedOrig, IEnumerable<T> cleanedRev)
		{
			ICollection<T> cleanedOrigCollection = cleanedOrig as ICollection<T>;
			ICollection<T> cleanedRevCollection = cleanedRev as ICollection<T>;
			if ((cleanedOrigCollection != null) && (cleanedRevCollection != null))
				if (cleanedOrigCollection.Count != cleanedRevCollection.Count)
					return false;

			IEnumerator<T> origEnumerator = cleanedOrig.GetEnumerator();
			IEnumerator<T> revEnumerator = cleanedRev.GetEnumerator();
			while (origEnumerator.MoveNext() && revEnumerator.MoveNext())
			{
				if ((origEnumerator.Current != null) && (revEnumerator.Current != null))
				{
					if (!origEnumerator.Current.Equals(revEnumerator.Current))
						return false;
				}
				else if ((origEnumerator.Current != null) || (revEnumerator.Current != null))
					return false;
			}

			if (origEnumerator.MoveNext() || revEnumerator.MoveNext())
				return false;
			return true;

		}
		protected override IEnumerable<T> CleanupValue(object value)
		{
			if (value == null)
				return null;
			if (value is IEnumerable<T>)
				return (IEnumerable<T>)value;
			throw new ArgumentException("Wrong type", nameof(value));
		}

		protected override IDifferenceResult CreateDifferenceResult(
			IEnumerable<T> cleanedOrig, IEnumerable<T> cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			return new ListOfTDifferenceResult<T>(cleanedOrig, cleanedRev, differenceType);
		}

		protected override IEnumerable<T> DefaultValue()
		{
			return null;
		}
	}
}
