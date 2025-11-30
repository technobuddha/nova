using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using System;
using System.ComponentModel.DataAnnotations;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector()]
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class ModuleComponent: IEquatable<ModuleComponent>
	{
		#region Constructors
		public ModuleComponent()
		{
			this.ID			= Guid.NewGuid();
			this.Locked		= false;
		}
		#endregion
		#region Properties
		/// <summary>
		/// Determines if the module component can be edited.
		/// </summary>
		/// <remarks>
		/// <para>Locked prevents editing, but it has limits.
		/// It does not impact child module components, such as the When cases
		/// under a Condition. It does not prevent changing its order within
		/// the list of other modules, except if trying to move children
		/// of a locked module.</para>
		/// <para>It blocks deletion of the module, including Cut commands.
		/// It does not prevent Pasting a copied locked module.
		/// When the copy is pasted, it becomes unlocked.</para>
		/// <para>This field does not generate any javascript. It is only used
		/// to limit editing actions.</para>
		/// </remarks>
		/// <value>
		/// <para>When true, the module component cannot be edited.</para>
		/// <para>When false, it can be edited.</para>
		/// <para>It defaults to false.</para>
		/// </value>
		[JsonProperty]
		public bool					Locked			{ get; set; }

		[JsonProperty]
		[Key]	// Used by Difference Algorithm
		public Guid					ID				{ get; set; }
		#endregion
		#region Methods

		public abstract	void			Mark(Application application);

		public		abstract	void			Unmark(Application application);


		public		abstract	void			Unbind(Application application);
		public		abstract	void			Visit(Action<ModuleComponent> component);

		public		abstract	void			Visit(Action<PromptList> promptList);

		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public		abstract void			ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true);
#endregion
		#region IEquatable
		public bool Equals(ModuleComponent other)
		{
			return other != null && this.GetType() == other.GetType() && (this.Locked == other.Locked) && (this.ID == other.ID);
		}
		#endregion
	}
}

