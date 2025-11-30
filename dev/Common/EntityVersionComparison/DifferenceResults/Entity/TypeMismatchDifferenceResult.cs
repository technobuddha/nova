using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// The original and revision entities are different types.
	/// </summary>
	public class TypeMismatchDifferenceResult : BaseValueHoldingDifferenceResult<object>
	{
		public TypeMismatchDifferenceResult(object original, object revision) : base(original, revision, DifferenceType.Changed)
		{
			OriginalType = original.GetType().Name;
			RevisionType = revision.GetType().Name;
		}

		public override string Type
		{
			get
			{
				return "Entity.DifferentTypes";
			}
		}

		/// <summary>
		/// The type name (not full path) for the original entity.
		/// </summary>
		[JsonProperty]
		public string OriginalType { get; private set; }

		/// <summary>
		/// The type name (not full path) for the revision entity.
		/// </summary>
		[JsonProperty]
		public string RevisionType { get; private set; }
	}
}
