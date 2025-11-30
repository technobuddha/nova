using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class Condition: IEquatable<Condition>
	{
		#region Constructor
		public Condition()
		{
		}
		#endregion

		#region Methods
		/// <summary>
		/// Builds a list of all Definition Names found in this condition.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public virtual void	ScanDefinitions(UniqueDefinitionNames foundNames )
		{
		}

		/// <summary>
		/// Determines if the condition evaluates as true or false using data supplied by
		/// definitions found in the Resolver.
		/// </summary>
		/// <param name="resolver"></param>
		/// <returns></returns>
		public abstract bool Evaluate(DefinitionResolver resolver);
		#endregion
		#region IEquatable
		public virtual bool		Equals(Condition other)
		{
			return	other != null && this.GetType() == other.GetType();
		}
		#endregion
	}
}
