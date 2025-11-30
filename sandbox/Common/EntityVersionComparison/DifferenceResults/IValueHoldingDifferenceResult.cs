namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{
	public interface IValueHoldingDifferenceResult : IDifferenceResult
	{
		/// <summary>
		/// The original value, not strongly typed.
		/// </summary>
		/// <returns></returns>
		object GetOriginal();

		/// <summary>
		/// The revision value, not strongly typed.
		/// </summary>
		/// <returns></returns>
		object GetRevision();
	}

	/// <summary>
	/// Holds the values from original and revision that were used in the comparison.
	/// </summary>
	/// <typeparam name="T"></typeparam>
	public interface IValueHoldingDifferenceResult<T> : IValueHoldingDifferenceResult
	{
		/// <summary>
		/// The original value.
		/// </summary>
		T Original { get; }
		/// <summary>
		/// The revision value.
		/// </summary>
		T Revision { get; }
	}
}