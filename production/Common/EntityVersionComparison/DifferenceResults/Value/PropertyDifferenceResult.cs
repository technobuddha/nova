using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Describes the differences between two versions of a property.
	/// </summary>
	public class PropertyDifferenceResult : BaseDifferenceResult, IPropertyDifferenceResult
	{
		public PropertyDifferenceResult(string property, List<IDifferenceResult> differences)
		{
			Property = property;
			Differences = differences;
		}

		public override string Type
		{
			get
			{
				return "Property";
			}
		}

		/// <summary>
		/// The property name.
		/// </summary>
		[JsonProperty]
		public string Property { get; private set; }

		/// <summary>
		/// Describes the original value and the changes it takes
		/// to get to the revision.
		/// </summary>
		[JsonProperty]
		public List<IDifferenceResult> Differences { get; private set; }

		protected override bool HasPropertyChangesToItself()
		{
			return false;
		}

		/// <summary>
		/// Finds changes in the Differences list.
		/// </summary>
		/// <returns></returns>
		protected override bool CheckForChildrenWithPropertyChanges()
		{
			if (Differences != null)
				foreach (IDifferenceResult differenceResult in Differences)
					if (differenceResult.HasPropertyChanges)
						return true;
			return false;
		}


		public override string ToString()
		{
			StringBuilder sb = new StringBuilder();
			sb.Append(!String.IsNullOrEmpty(Property) ? Property : "[Property]");
			sb.Append(" ");
			if ((Differences.Count > 1) || !(Differences[0] is IDifferenceTypeDifferenceResult))
				sb.AppendFormat("Difference: {0}", Differences.Count);
			else
				sb.AppendFormat("Difference: {0}", ((IDifferenceTypeDifferenceResult)Differences[0]).DifferenceType);
			return sb.ToString();
		}
	}

}
