
using System;
namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	public abstract class UnmarkedPrompt: Prompt, IEquatable<UnmarkedPrompt>
	{
		#region Constructors
		public UnmarkedPrompt()
		:base()
		{
		}
		#endregion

		#region IEquatable
		public bool Equals(UnmarkedPrompt other)
		{
			return other != null && base.Equals(other);
		}
		#endregion
	}
}
