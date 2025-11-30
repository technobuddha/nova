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
    /// EntitySourceMaker for ModuleCase.
    /// It needs to return a children that is combined from its When ConditionBlock
    /// and a custom object representing the Otherwise list.
    /// </summary>
    public class ModuleCaseEntitySourceMaker : AttributeSuppliedEntitySourceMaker
	{

		protected override EntityConfiguration CreateEntityConfigurationIfSupported(Type entityType)
		{
			EntityConfiguration configuration = base.CreateEntityConfigurationIfSupported(entityType);

			configuration.EnumerateChildEntitiesHandler = EnumerateWhenAndOtherwise;
			AttachChildrenEntitySourceMakerHandler(configuration);

			return configuration;
		}

		/// <summary>
		/// Gets the list of ConditionBlocks from ModuleCase.When and
		/// ModuleComponents from ModuleCase.Otherwise.
		/// </summary>
		/// <param name="entity"></param>
		/// <returns></returns>
		private IEnumerable EnumerateWhenAndOtherwise(
			EntityConfiguration configuration, object entity, IEntitySourceMakerFactory factory)
		{

			ModuleCase moduleCase = entity as ModuleCase;
			if (moduleCase != null)
			{
				moduleCase.InitConditions();
				if (moduleCase.When != null)
					foreach (var item in moduleCase.When)
						yield return new WhenCondition(item);
				if (moduleCase.Otherwise != null)
						yield return new OtherwiseBlock(moduleCase);
			}
		}
	}

	/// <summary>
	/// Give the When version of a ConditionBlock a unique EntityName.
	/// </summary>
	[JsonObject(MemberSerialization.OptIn)]
	public class WhenCondition : ConditionBlock
	{
		public WhenCondition(ConditionBlock original)
		{
			this.ID = original.ID;
			this.Locked = original.Locked;
			this.Condition = original.Condition;
			this.ConditionContents = original.ConditionContents;
		}

		public bool EqualsConditionBlock(ConditionBlock other)
		{
		// skips some of the checks of the ancestors because they are too demanding (require identical type matches)
			bool result = other != null && (this.ID == other.ID) &&
				(this.Condition.Equals(other.Condition));
			if (result)
			{
				result = this.ConditionContents == null ? other.ConditionContents == null : this.ConditionContents.EqualsList(other.ConditionContents);
			}
			return result;
		}


	}

	/// <summary>
	/// Since the ModuleCase otherwise clause is a list of
	/// ModuleComponents, but needs to be treated as a parent to that list,
	/// this OtherwiseBlock is returned by ModuleCaseEntitySourceMaker,
	/// </summary>
	[DifferenceDetector]
	[JsonObject(MemberSerialization.OptIn)]
	class OtherwiseBlock : ModuleComponent
	{
		public OtherwiseBlock(ModuleCase moduleCase)
		{
			// same ID is not ideal, but since its a GUID and we want its value
			// to remain the same with each request, we assign it to the parent ID
			// and ask consumers to be be aware of it.
			this.ID = moduleCase.ID;
			_otherwise = moduleCase.Otherwise;
		}
		[ChildrenForDifferenceTree]
		[JsonProperty]
		public List<ModuleComponent> Otherwise
		{
			get { return _otherwise; }
		}
		private List<ModuleComponent> _otherwise;

        public override void Mark(Application application)
		{
			throw new NotImplementedException();
		}

		public override void Unmark(Application application)
		{
			throw new NotImplementedException();
		}

        public override void Unbind(Application application)
		{
			throw new NotImplementedException();
		}

		public override void Visit(Action<ModuleComponent> component)
		{
			throw new NotImplementedException();
		}

		public override void Visit(Action<PromptList> promptList)
		{
			throw new NotImplementedException();
		}
		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
			throw new NotImplementedException();
		}

	}

}
