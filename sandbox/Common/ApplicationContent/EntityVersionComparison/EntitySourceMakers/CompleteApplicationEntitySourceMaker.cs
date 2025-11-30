using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
	public class CompleteApplicationEntitySourceMaker : BaseTreeNodePropertiesAttributeSuppliedEntitySourceMaker
	{
		protected override IEntityDifferenceDetector GetEntityDifferenceDetector(Type entityType, object entity)
		{
			return new EntityDifferenceDetector();
		}

		protected override IEnumerable EnumerateThroughTreeNodes(EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory)
		{
			CompleteApplication application = entity as CompleteApplication;
			if (entity != null)
			{
				yield return application.Application;
				foreach (var item in application.Modules)
				{
					yield return item.Value;
				}
				yield return new ListOfDefinitionsTreeNodeContainer(application.Application.Definitions.Values.ToList<Definition>());

				//!! PENDING: Application Properties
				//!! PENDING: Module Properties
				//!! PENDING: Audio bindings
			}
			else
				yield return new List<object>();
		}

	}
}
