namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// BaseEntityNodes use these to identify which BaseTreeDifferenceResult
	/// it will become.
	/// </summary>
	public enum NodeAction
	{
		Unknown,
		NoChange,
		Addition,
		Deletion,
		MoveFrom,
		MoveTo
	}
}
