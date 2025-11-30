using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Designer.NovaUtility
{
	internal static class Extensions
	{
		internal	static	string JSString(this string text)
		{
			if(text == null)
				return "null";
			else
				return "'" + text.Replace("'", "\\'") + "'";
		}

		public static void Append<TKey, TValue>(this IDictionary<TKey, TValue> first, IDictionary<TKey, TValue> second)
		{
			foreach (TKey key in second.Keys)
			{
				if (!first.ContainsKey(key)) first.Add(key, second[key]);
			}
		}
	}
}
