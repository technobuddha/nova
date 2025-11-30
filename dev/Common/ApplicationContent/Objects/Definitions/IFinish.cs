namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	/// <summary>
	/// Used on Definitions whose values will require formatting changes to prepare their string output.
	/// </summary>
	public interface IFinish
	{
		/// <summary>
		/// The second of two formatting rules to prepare string output of definition values.
		/// Any data type conversion to strings are here. Anything that needs to allow what's in presentation
		/// to still happen will be here.
		/// </summary>
		Formatting?		Formatting		{ get; set; }

		/// <summary>
		/// The second of two formatting rules to prepare string output of definition values.
		/// Its values always work on an existing string, modifying it further.
		/// </summary>
		Presentation?	Presentation	{ get; set; }
	}
}
