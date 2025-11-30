using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
	public class ComponentModuleEntitySourceMaker : ModuleEntitySourceMaker
	{
		protected override void SupplyModuleChildContainers(Module module, List<ITreeNodeContainer> list)
		{
			base.SupplyModuleChildContainers(module, list);
			ComponentModule componentModule = module as ComponentModule;
			if (componentModule != null)
			{
				LanguageComponentsToList(module, ContentViewContainerName, componentModule.Components, list);
			}
		}
	}
}
