using System;
using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class DynamicPrompt : UnmarkedPrompt, IEquatable<DynamicPrompt>
	{
		#region Constructors
		private DynamicPrompt()
			:this(string.Empty, null, null)
		{
		}

		public DynamicPrompt(string variableName)
			:this(variableName, null, null)
		{
		}

		public DynamicPrompt(string variableName, SpokenAs? spokenAs, List<Function> functions)
		{
			this.Definition = variableName;
			this.SpokenAs	= spokenAs;
			this.Functions	= functions;
		}
		#endregion
		#region Properties
		[JsonProperty]
		public	string					Definition							{ get; set; }

		[JsonProperty]
		public	SpokenAs?				SpokenAs							{ get; set; }

		[JsonProperty]
		public	List<Function>			Functions							{ get; set; }

		[JsonIgnore]
		public	override string	PromptText							{ get { return PromptList.StartOfDefinitionSymbol + this.Definition + PromptList.EndOfDefinitionSymbol; } }

		#endregion
		#region Methods
		public override string Display(DefinitionResolver resolver)
		{
			return resolver.Display(this.Definition, this.Functions);
		}
		/// <summary>
		/// Builds a list of all Definition Names found in this Prompt
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public override void ScanDefinitions(UniqueDefinitionNames foundNames, object source)
		{
			foundNames.Add(this.Definition, source);
		}
		#endregion

		#region IEquatable
		public bool Equals(DynamicPrompt other)
		{
			return other != null &&
				(this.Definition	== null ? other.Definition	== null :this.Definition.Equals(other.Definition));
		}
		#endregion
	}
}
