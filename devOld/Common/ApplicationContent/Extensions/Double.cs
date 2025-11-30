using System;

namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{
		public static bool IsInteger(this double value)
		{
			return Math.Floor(value) == value;
		}
	}
}
