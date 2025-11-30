using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
    /// <summary>
    /// EntitySourceMaker for Application.
    /// Application can have multiple lists of children, including Definitions.
    /// However, it does not have a list of Applications because Applications are managed
    /// by getting the CompleteApplication object.
    /// </summary>
    public class ApplicationEntitySourceMaker : BaseContainerTreeNodePropertiesAttributeSuppliedEntitySourceMaker
	{

		protected override void SupplyTreeNodeContainers(object entity, List<ITreeNodeContainer> list)
		{
			Application application = entity as Application;
			if (application != null)
			{
				SupplyTreeNodeContainers(application, list);
			}
		}

		/// <summary>
		/// Subclass to add TreeNodeContainer of Application objects.
		/// </summary>
		/// <param name="application"></param>
		/// <param name="list"></param>
		protected virtual void SupplyTreeNodeContainers(Application application, List<ITreeNodeContainer> list)
		{
			// list.Add(new TreeNodeContainer("id", application.property));
		}

	}


}
