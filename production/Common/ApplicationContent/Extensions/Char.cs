using System.Linq;

namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{
		#region IsPuncuation
		public static bool IsPunctuation(this char text)
		{
			return wordDelimiters.Contains(text);
		}
		#endregion
	}
}
