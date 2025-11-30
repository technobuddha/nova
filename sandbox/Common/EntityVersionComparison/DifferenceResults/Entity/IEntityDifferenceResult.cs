using System.Collections.Generic;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Describes the differences between two versions of an entity.
	/// </summary>
	public interface IEntityDifferenceResult : IDifferenceResult
	{
		/// <summary>
		/// Entity name, used in the Type field output.
		/// </summary>
		string EntityName { get; }
		/// <summary>
		/// The unique key for the entity, in the form of a string.
		/// </summary>
		string Key { get; }

		/// <summary>
		/// The difference results on individual properties of the Entity.
		/// </summary>
		List<IDifferenceResult> PropertyDifferenceResults { get; }

		///// <summary>
		///// Adds a property Difference Result.
		///// </summary>
		//void Add(IDifferenceResult diffResult);
	}
}