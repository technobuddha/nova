using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector]
	[SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class GoTo : ModuleComponent
	{
		#region Constructors
		public GoTo()
			: base()
		{
			this.Target = new ModuleReference<Module>(null);
		}
		[JsonConstructor]
		public GoTo(IModuleResolver moduleResolver)
			:base()
		{
			this.Target	= new ModuleReference<Module>(moduleResolver);
		}

		public GoTo(int moduleId)
		:this()
		{
			this.Target.Reference	= moduleId;
		}

		public GoTo(int moduleId, IModuleResolver moduleResolver)
			:this(moduleResolver)
		{
			this.Target.Reference	= moduleId;
		}



		public GoTo(Module module, IModuleResolver moduleResolver)
			:this(moduleResolver)
		{
			this.Target.Module	= module;
		}

		public GoTo(IModuleReference reference, IModuleResolver moduleResolver)
		{
			this.Target	= new ModuleReference<Module>(reference.Reference, reference.Name, reference.Type, moduleResolver);
		}
		#endregion
		#region Properties
		[DifferenceDetector(typeof(CaseInsensitiveEnumeratedStringDifferenceDetector),
			ValueReaderType = typeof(NameFromModuleReferenceValueReader))]
		[SimilarityDetector(typeof(CaseInsensitiveEnumeratedStringSimilarityDetector),
			ValueReaderType = typeof(NameFromModuleReferenceValueReader))]
		[JsonProperty]
		public		ModuleReference<Module>	Target							{ get; set; }
		#endregion
		#region Methods

		public		override	void	Mark(Application application)
		{
		}

		public		override	void	Unmark(Application application)
		{
		}

		public		override	void	Unbind(Application application)
		{
		}

		public override			void	Visit(Action<ModuleComponent> component)
		{
		}

		public override			void	Visit(Action<PromptList> promptList)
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
		}
		#endregion
		#region IEquatable
		public bool Equals(GoTo other)
		{
			return other != null && base.Equals(other) &&
				(this.Target.Equals(other.Target));
		}
		#endregion
	}
}
