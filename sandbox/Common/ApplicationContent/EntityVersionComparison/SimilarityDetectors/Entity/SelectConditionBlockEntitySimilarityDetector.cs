using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// EntitySimilarityDetector for SelectConditionBlock class.
	/// </summary>
	public class SelectConditionBlockEntitySimilarityDetector : EntitySimilarityDetector
	{

		protected override IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return new SelectConditionBlockIncludesProperty();
		}
	}
}
