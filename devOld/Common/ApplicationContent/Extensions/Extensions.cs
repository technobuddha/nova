namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{
		#region Minimum
		private static int Minimum(params int[] p)
		{
			if (null == p) return int.MinValue;
			int min = int.MaxValue;
			for (int i = 0; i < p.Length; i++)
			{
				if (min > p[i]) min = p[i];
			}
			return min;
		}
		#endregion
	}
}
