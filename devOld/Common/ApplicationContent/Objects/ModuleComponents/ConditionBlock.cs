using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector]
	[SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class ConditionBlock: ModuleComponent
	{
		#region Constructors
		public ConditionBlock()
			:this(new ConditionGroup(), new List<ModuleComponent>())
		{
		}

		public ConditionBlock(Condition condition, List<ModuleComponent> conditionContents)
			:base()
		{
			this.Condition			= condition;
			this.ConditionContents	= conditionContents;
		}
		#endregion
		#region Properties
		[DifferenceDetector(typeof(EntityPropertyValueDifferenceDetector))]
		[SimilarityDetector(typeof(EntityPropertyValueSimilarityDetector))]
		[JsonProperty]
		public	Condition						Condition						{ get; set; }

		[ChildrenForDifferenceTree]
		[JsonProperty]
		public	List<ModuleComponent>			ConditionContents				{ get; set; }
		#endregion
		#region Methods

		public		override	void		Mark(Application application)
		{
			foreach(ModuleComponent component in this.ConditionContents)
			{
				component.Mark(application);
			}
		}

		public		override	void		Unmark(Application application)
		{
			foreach(ModuleComponent component in this.ConditionContents)
			{
				component.Unmark(application);
			}
		}

		public		override	void		Unbind(Application application)
		{
			foreach(ModuleComponent component in this.ConditionContents)
			{
				component.Unbind(application);
			}
		}

		public override			void		Visit(Action<ModuleComponent> component)
		{
			foreach(ModuleComponent mc in this.ConditionContents)
			{
				component?.Invoke(mc);
				mc.Visit(component);
			}
		}

		public override			void		Visit(Action<PromptList> promptList)
		{
		}

		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
			this.Condition?.ScanDefinitions(foundNames);
			if (includeChildren && this.ConditionContents != null)
				foreach (var component in ConditionContents)
					component.ScanDefinitions(foundNames, includeChildren);

		}
		#endregion
		#region IEquatable
		public bool Equals(ConditionBlock other)
		{
			bool result = other != null && base.Equals(other) &&
				(this.Condition.Equals(other.Condition));
			if (result)
			{
				result = this.ConditionContents == null ? other.ConditionContents == null : this.ConditionContents.EqualsList(other.ConditionContents);
/*
				if ((this.ConditionContents != null) && (other.ConditionContents != null))
				{
					if (this.ConditionContents.Count == other.ConditionContents.Count)
					{
						for (int i = 0; i < this.ConditionContents.Count; i++)
							if (!this.ConditionContents[i].Equals(other.ConditionContents[i]))
							{
								result = false;
								break;
							}
					}
					else
						result = false;
				}
				else if (!(this.ConditionContents == null && other.ConditionContents == null))
					result = false;
*/
			}
			return result;
		}
		#endregion
	}
}
