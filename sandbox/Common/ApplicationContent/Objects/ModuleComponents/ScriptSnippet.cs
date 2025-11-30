using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Newtonsoft.Json;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	[DifferenceDetector]
	[SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class ScriptSnippet : ModuleComponent
	{
		#region Constructors
		public ScriptSnippet()
			:this(string.Empty, string.Empty, string.Empty)
		{
		}
		public ScriptSnippet(string functionName, string description, string scriptContent)
			:base()
		{
			this.FunctionName		= functionName;
			this.Description		= description;
			this.ScriptContent		= scriptContent;
		}
		#endregion
		#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	string			FunctionName								{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	string			Description									{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	string			ScriptContent								{ get; set; }
		#endregion
		#region Methods
		public override	void			Mark(Application application)
		{
		}

		public	override	void			Unmark(Application application)
		{
		}

		public	override	void			Unbind(Application application)
		{
		}

		public override			void		Visit(Action<ModuleComponent> component)
		{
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
		}
		#endregion
		#region IEquatable
		public bool Equals(ScriptSnippet other)
		{
			return other != null && base.Equals(other) &&
				(this.FunctionName == null ? other.FunctionName == null : this.FunctionName.Equals(other.FunctionName)) &&
				(this.Description == null ? other.Description == null : this.FunctionName.Equals(other.Description)) &&
				(this.ScriptContent == null ? other.ScriptContent == null : this.FunctionName.Equals(other.ScriptContent));
		}
		#endregion
	}
}
