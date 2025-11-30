using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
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
	public class Statement : ModuleComponent
	{
		#region Constructors
		public	Statement()
			:this(new PromptList())
		{

		}

		public Statement(PromptList prompts)
			:base()
		{
			this.Prompts	= prompts;
			this.Tags		= new Dictionary<string, string>();
		}
		#endregion
		#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public		string								StatementLabel	{ get; set; }


		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector), ValueReaderType =typeof(PromptListValueReader))]
		[SimilarityDetector(typeof(FreeFormStringSimilarityDetector),ValueReaderType =typeof(PromptListValueReader))]
		[JsonProperty]
		public	PromptList								Prompts			{ get; set; }

		[DifferenceDetector(typeof(TagsDifferenceDetector))]
		[SimilarityDetector(typeof(TagsSimilarityDetector))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, string>				Tags			{ get; set; }
		#endregion
		#region Methods
		public override void Mark(Application application)
		{
			this.Prompts.Mark(application);
		}

		public	override void Unmark(Application application)
		{
			this.Prompts.Unmark();
		}

		public	override void Unbind(Application application)
		{
			this.Prompts.Unbind();
		}

		public override			void		Visit(Action<ModuleComponent> component)
		{
		}
		public override			void		Visit(Action<PromptList> promptList)
		{
			promptList?.Invoke(this.Prompts);
		}

		/// <summary>
		/// Builds a list of all Definition Names found amongst this component and its children
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="includeChildren">When true, a component with children must call ScanDefinitions on its children.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
			this.Prompts.ScanDefinitions(foundNames, this);
		}

#endregion
		#region IEquatable
		public bool Equals(Statement other)
		{
			return other != null && base.Equals(other) &&
				(this.Prompts				== null ? other.Prompts				== null :this.Prompts.Equals(other.Prompts));
		}
		#endregion
	}
}
