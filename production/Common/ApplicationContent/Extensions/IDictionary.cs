using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{
		#region EqualsDictonary
		public static bool EqualsDictionary<K, V>(this Dictionary<K, V> me, Dictionary<K, V> other)
		{
			if(other == null)
				return false;
			if(other.Count != me.Count)
				return false;

			foreach(KeyValuePair<K, V> item in me)
			{
				if(!other.ContainsKey(item.Key))
					return false;

				dynamic	thatItem	= other[item.Key];
				dynamic	thisItem	= item.Value;

				if(!thisItem.Equals(thatItem))
					return false;
			}

			return true;
		}
		#endregion
		#region Append
		public static void Append<TKey, TValue>(this IDictionary<TKey, TValue> first, IDictionary<TKey, TValue> second)
		{
			foreach (TKey key in second.Keys)
			{
				if (!first.ContainsKey(key)) first.Add(key, second[key]);
			}
		}
		#endregion
		#region MaxLength
		public static int MaxLength<TKey>(this IDictionary<TKey, string> dict)
		{
			int	max	= 0;
			foreach(string v in dict.Values)
			{
				if(v != null && v.Length > max)
					max = v.Length;
			}
			return max;
		}
		#endregion
		#region Equal
		public static bool Equal(this Dictionary<string, List<ModuleComponent>> me, Dictionary<string, List<ModuleComponent>> other)
		{
			if(other == null)
				return false;
			if(other.Count != me.Count)
				return false;

			foreach(KeyValuePair<string, List<ModuleComponent>> item in me)
			{
				if(!other.ContainsKey(item.Key))
					return false;

				List<ModuleComponent>	thatItem	= other[item.Key];
				List<ModuleComponent>	thisItem	= item.Value;

				if(!thisItem.EqualsList(thatItem))
					return false;
			}

			return true;
		}
		#endregion
	}
}
