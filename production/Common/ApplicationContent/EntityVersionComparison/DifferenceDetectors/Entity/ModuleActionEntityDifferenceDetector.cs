using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// EntityDifferenceDetector for ModuleAction class.
	/// </summary>
	public class ModuleActionEntityDifferenceDetector : EntityDifferenceDetector
	{
		protected override IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return new ModuleActionIncludeProperty();
		}


	}
}
