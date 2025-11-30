using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[EntitySourceMaker(typeof(ModuleCaseEntitySourceMaker))]
	[DifferenceDetector]
	[SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class ModuleCase: ModuleComponent
	{
		#region Constructors
		public ModuleCase()
			:this(new List<ConditionBlock>(), null)
		{
		}

		public ModuleCase(ConditionBlock when, List<ModuleComponent> otherwise=null)
			:this(new List<ConditionBlock>{ when }, otherwise)
		{
		}

		public ModuleCase(List<ConditionBlock> whens, List<ModuleComponent> otherwise=null)
			:base()
		{
			this.When				= whens;
			this.Otherwise			= otherwise;
		}
		#endregion
		#region Properties
		//NOTE: Differences in WHEN and OTHERWISE are handled in
		// the ModuleCaseEntitySourceMaker. They are combined into one collection.

		[JsonProperty]
		public	List<ConditionBlock>			When							{ get; set; }

		[JsonProperty]
		public	List<ModuleComponent>			Otherwise						{ get; set; }
		#endregion
		#region Methods

		public override void		Mark(Application application)
		{
			foreach(ConditionBlock when in this.When)
				when.Mark(application);

			if(this.Otherwise != null)
			{
				foreach(ModuleComponent component in this.Otherwise)
					component.Mark(application);
			}
		}

		public override void		Unmark(Application application)
		{
			foreach(ConditionBlock when in this.When)
				when.Unmark(application);

			if(this.Otherwise != null)
			{
				foreach(ModuleComponent component in this.Otherwise)
					component.Unmark(application);
			}
		}

		public override void		Unbind(Application application)
		{
			foreach(ConditionBlock when in this.When)
				when.Unbind(application);

			if(this.Otherwise != null)
			{
				foreach(ModuleComponent component in this.Otherwise)
					component.Unbind(application);
			}
		}

		public override			void		Visit(Action<ModuleComponent> component)
		{
			foreach(ModuleComponent mc in this.When)
			{
				component?.Invoke(mc);
				mc.Visit(component);
			}

			if(this.Otherwise != null)
			{
				foreach(ModuleComponent mc in this.Otherwise)
				{
					component?.Invoke(mc);
					mc.Visit(component);
				}
			}
		}
		public override			void		Visit(Action<PromptList> promptList)
		{
		}
#endregion

		/// <summary>
		/// For subclasses to be notified when to auto prepare conditions of its child elements.
		/// </summary>
		public virtual void InitConditions()
		{
			
		}

		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children.
		/// Here "children" are defined as children of WHEN condition blocks and all Otherwise children.
		/// WHEN conditions themselves are returned when includeChildren = false.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
			if (this.When != null)
				foreach (var component in When)
					component.ScanDefinitions(foundNames, includeChildren);
			if (includeChildren)
			{
				if (this.Otherwise != null)
					foreach (var component in Otherwise)
						component.ScanDefinitions(foundNames, includeChildren);
			}
		}
		#region IEquatable
		public bool Equals(ModuleCase other)
		{
			return other != null && base.Equals(other) &&
				(this.When					== null ? other.When				== null : this.When.EqualsList(other.When)				) &&
				(this.Otherwise				== null ? other.Otherwise			== null : this.Otherwise.EqualsList(other.Otherwise)	);
		}
		#endregion
	}
}
