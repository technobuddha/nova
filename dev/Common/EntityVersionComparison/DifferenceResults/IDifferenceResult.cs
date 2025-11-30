namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	/// <summary>
	/// Base container for a difference result.
	/// </summary>
	public interface IDifferenceResult
	{
		string Type { get; }

		/// <summary>
		/// When true, this difference result reflects changes
		/// to properties on the entity.
		/// </summary>
		bool HasPropertyChanges { get; }

		/// <summary>
		/// When true, it has child results with changes
		/// to properties on the entity.
		/// </summary>
		bool  HasChildrenWithPropertyChanges { get; }
	}
}