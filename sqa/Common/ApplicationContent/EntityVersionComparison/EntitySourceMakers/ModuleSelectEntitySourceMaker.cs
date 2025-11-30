using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
    /// <summary>
    /// EntitySourceMaker for ModuleSelect.
    /// It needs to return a children that is combined from its When SelectConditionBlock
    /// and a custom object representing the Otherwise list.
    /// </summary>
    public class ModuleSelectEntitySourceMaker : AttributeSuppliedEntitySourceMaker
	{

		protected override EntityConfiguration CreateEntityConfigurationIfSupported(Type entityType)
		{
			EntityConfiguration configuration = base.CreateEntityConfigurationIfSupported(entityType);

			configuration.EnumerateChildEntitiesHandler = EnumerateWhenAndOtherwise;
			AttachChildrenEntitySourceMakerHandler(configuration);

			return configuration;
		}

		/// <summary>
		/// Gets the list of SelectConditionBlocks from ModuleSelect.When and
		/// ModuleComponents from ModuleSelect.Otherwise.
		/// </summary>
		/// <param name="configuration"></param>
		/// <param name="entity"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		private IEnumerable EnumerateWhenAndOtherwise(
			EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory)
		{

			ModuleSelect moduleCase = entity as ModuleSelect;
			if (moduleCase != null)
			{
				moduleCase.InitConditions();
				if (moduleCase.When != null)
					foreach (var item in moduleCase.When)
						yield return item;
	//					yield return new WhenSelectConditionBlock((SelectConditionBlock)item);
			}
		}
	}

	/// <summary>
	/// Give the When version of a SelectConditionBlock a unique EntityName.
	/// </summary>
	[JsonObject(MemberSerialization.OptIn)]
	public class WhenSelectConditionBlock : SelectConditionBlock
	{
		public WhenSelectConditionBlock(SelectConditionBlock original)
		{
			this.ID = original.ID;
			this.Locked = original.Locked;
			this.Condition = null;
			this.ConditionContents = original.ConditionContents;
		}

		public bool EqualsSelectConditionBlock(SelectConditionBlock other)
		{
		// skips some of the checks of the ancestors because they are too demanding (require identical type matches)
			bool result = other != null && (this.ID == other.ID);
			if (result)
			{
				result = this.ConditionContents == null ? other.ConditionContents == null : this.ConditionContents.EqualsList(other.ConditionContents);
			}
			return result;
		}


	}

}
