using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults.Entity
{
	/// <summary>
	/// Indicates that one or both entities are null.
	/// </summary>
	/// <remarks>
	/// <para>Returns DifferenceType=Null when both are null,
	/// DifferenceType=Add when original is null, 
	/// DifferenceType=Removed when revision is null</para>
	/// </remarks>
	public class NullEntitiesDifferenceResult : BaseValueHoldingDifferenceResult<object>
	{
		public NullEntitiesDifferenceResult(object original, object revision) : 
			base(original, revision, DifferenceType.Null)
		{
			if ((original == null) && (revision == null))
				DifferenceType = DifferenceType.Null;
			else if (original == null)
				DifferenceType = DifferenceType.Added;
			else
				DifferenceType = DifferenceType.Removed;
		}

		public override string Type
		{
			get
			{
				return "Entity.Null";
			}
		}
	}
}
