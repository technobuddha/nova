using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[DifferenceDetector] [SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class Definition : IEquatable<Definition>
	{
		#region Constructors
		public Definition()
		:this(null)
		{
		}

		public Definition(string name)
		{
			this.ID		= Guid.NewGuid();
			this.Name	= name;
		}
		#endregion
		#region Properties
		[Key]
		[JsonProperty]
		public				Guid				ID							{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				string				Name						{ get; set; }

		[JsonProperty]
		public				bool				ReadOnly					{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public virtual		DataType			DataType					{ get; set; }

		[JsonProperty]
		public abstract		int					Length						{ get; }

		[JsonIgnore]
		public abstract		SpokenAs			SpeakAs						{ get; }
		#endregion
		#region Methods
		public abstract		Value				ResolveValue(DefinitionResolver resolver);

		public				string				Display(DefinitionResolver resolver)
		{
			return resolver.Display(this);
		}
		/// <summary>
		/// Returns a list of all Definition Names defined in properties on this Definition
		/// except the Name property itself.
		/// </summary>
		/// <returns>The list or null if there are none to return.</returns>
		public virtual List<string> GetChildDefinitionNames()
		{
			return null;
		}
		#endregion
		#region IEquatable
		public bool Equals(Definition other)
		{
			return	(other != null																				) &&
					(this.GetType() == other.GetType()															) &&
					(this.Length.Equals(other.Length)															) &&
					(this.Name			== null ? other.Name		== null :this.Name.Equals(other.Name) && 
					(this.ID == other.ID)		);
		}
		#endregion
	}
}
