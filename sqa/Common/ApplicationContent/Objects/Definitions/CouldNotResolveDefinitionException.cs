using System;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	/// <summary>
	/// Definition resolver errors.
	/// </summary>
	public class CouldNotResolveDefinitionException : Exception
	{
		#region Constructors
		/// <summary>
		/// Initializes a new instance of type CouldNotResolveDefinitionException
		/// </summary>
		/// <param name="variableName">The variable name used to search for the condition</param>
		public CouldNotResolveDefinitionException(string variableName, string message) : base(message)
		{
			VariableName = variableName;
		}
		/// <summary>
		/// Initializes a new instance of type CouldNotResolveDefinitionException
		/// </summary>
		/// <param name="variableName">The variable name used to search for the condition</param>
		public CouldNotResolveDefinitionException(string variableName, string message, Exception innerException) : base(message, innerException)
		{
			VariableName = variableName;
		}
		#endregion
		#region Properties
		/// <summary>
		/// Gets the variable name used to search for the definition
		/// </summary>
		public string VariableName					{ get; private set; }
		#endregion
	}
}
