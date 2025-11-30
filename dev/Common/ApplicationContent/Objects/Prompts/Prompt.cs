using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	public abstract class Prompt: IEquatable<Prompt>
	{
		#region Constructors
		public	Prompt()
		{
		}
		#endregion
		#region Properties
		public	abstract string	PromptText	{ get; }
		#endregion
		#region Methods
		public abstract string Display(DefinitionResolver resolver);

		/// <summary>
		/// Builds a list of all Definition Names found in this Prompt
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		/// <param name="source">The object that hosts this PromptList and is identified as the source for
		/// UniqueDefinitionNames.Filter</param>
		public virtual void ScanDefinitions(UniqueDefinitionNames foundNames, object source)
		{

		}
		#endregion
		#region IEquatable
		public bool Equals(Prompt other)
		{
			return other != null && this.GetType() == other.GetType();
		}
		#endregion
	}
}
