using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// EntitySourceMaker for FlowModule
	/// </summary>
	public class FlowModuleEntitySourceMaker : ModuleEntitySourceMaker
	{
		protected override void SupplyModuleChildContainers(Module module, List<ITreeNodeContainer> list)
		{
			base.SupplyModuleChildContainers(module, list);
			FlowModule flowModule = module as FlowModule;
			if (flowModule != null)
			{
				list.Add(new ModuleTreeNodeContainer(module, ContentViewContainerName, null, flowModule.Components));
			}
		}
	}
}
