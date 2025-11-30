using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{
		#region EqualsList
		public static bool EqualsList<V>(this IList<V> me, IList<V> other)
		{
			if(other == null)				return false;
			if(other.Count != me.Count)		return false;

			for(var i = 0; i < me.Count; ++i)
			{
				dynamic	thisItem	= me[i];

				bool found = false;
				for(int j = 0; j < other.Count; ++j)
				{
					dynamic thatItem	= other[j];

					if(thisItem.Equals(thatItem))
					{
						found = true;
						break;
					}
				}

				if(!found)
					return false;
			}

			return true;
		}
		#endregion
		#region FastReverse
		public static IEnumerable<TValue> FastReverse<TValue>(this IList<TValue> items)
		{
			for (int i = items.Count - 1; i >= 0; i--)
			{
				yield return items[i];
			}
		}
		#endregion
		#region MaxLength
		public static int MaxLength(this IList<string> list)
		{
			int	max = 0;
			foreach(string l in list)
			{
				if(l != null && l.Length > max)
					max = l.Length;
			}
			return max;
		}
		#endregion
	}
}
