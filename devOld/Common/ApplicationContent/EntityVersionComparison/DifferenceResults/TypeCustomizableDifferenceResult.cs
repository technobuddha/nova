using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// DifferenceResult where you can customize its Type name.
	/// </summary>
	public class TypeCustomizableDifferenceResult<T> : BaseValueHoldingDifferenceResult<T>
	{
		public TypeCustomizableDifferenceResult(T original, 
			T revision, DifferenceType differenceType, string typeName) : 
			base(original, revision, differenceType)
		{
			if (String.IsNullOrWhiteSpace(typeName))
				throw new ArgumentNullException(nameof(typeName));
			_type = typeName;
		}

		public override string Type
		{
			get
			{
				return _type;
			}
		}

		private string _type;
	}
}
