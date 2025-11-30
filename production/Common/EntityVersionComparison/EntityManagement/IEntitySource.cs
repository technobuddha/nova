using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{

	/// <summary>
	/// Represents a container for an entity
	/// </summary>
	public interface IEntitySource : IEntityName, ICloneable
	{

		/// <summary>
		/// The Entity itself.
		/// </summary>
		object Entity { get; }

		/// <summary>
		/// An optional string that can be displayed to the user to recognize this specific record,
		/// such as in a list.
		/// </summary>
		string FriendlyName { get; set;  }

		/// <summary>
		/// The EntityDifferenceDetector that does the actual work.
		/// </summary>
		IEntityDifferenceDetector EntityDifferenceDetector { get; }

		/// <summary>
		/// EntitySimilarityDetector. Can be null.
		/// </summary>
		IEntitySimilarityDetector EntitySimilarityDetector { get; }

	}
}