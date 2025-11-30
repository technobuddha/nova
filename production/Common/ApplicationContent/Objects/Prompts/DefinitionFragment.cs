using System;
using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class DefinitionFragment: Fragment, IEquatable<DefinitionFragment>
	{
		#region Constructors
		private	DefinitionFragment()
			:this(null, null, null)
		{
		}

		public DefinitionFragment(string variableName)
			:this(variableName, null, null)
		{
		}

		public DefinitionFragment(string variableName, SpokenAs? spokenAs, List<Function> functions)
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
		public	override string			PromptText							{ get { return "[" + this.Definition + "]"; } }
		#endregion
		#region Methods
		public override string Display(DefinitionResolver resolver)
		{
			return resolver.Display(this.Definition, this.Functions);
		}
		/// <summary>
		/// Builds a list of all Definition Names found in this Fragment
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public override void ScanDefinitions(UniqueDefinitionNames foundNames, object source)
		{
			foundNames.Add(this.Definition, source);
		}
		#endregion
		#region IEquatable
		public bool Equals(DefinitionFragment other)
		{
			return other != null && base.Equals(other) &&
				(this.Definition	== null ? other.Definition	== null :this.Definition.Equals(other.Definition));
		}
		#endregion
	}
}
