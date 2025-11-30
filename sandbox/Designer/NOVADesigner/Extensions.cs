using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Security.Cryptography;
using System.Text;

namespace Eliza.CloudX.InteractionDesignerUI
{
	/// <summary>
	/// Class Extensions
	/// </summary>
	public static class Extensions
	{
		#region Windows
		//public static IWin32Window GetIWin32Window(this Visual visual)
		//{
		//	return new OldWindow((PresentationSource.FromVisual(visual) as System.Windows.Interop.HwndSource).Handle);
		//}
		
		//private class OldWindow : System.Windows.Forms.IWin32Window
		//{
		//	private readonly System.IntPtr _handle;
		//	public OldWindow(System.IntPtr handle)
		//	{
		//		_handle = handle;
		//	}
		//
		//	#region IWin32Window Members
		//	System.IntPtr System.Windows.Forms.IWin32Window.Handle
		//	{
		//		get { return _handle; }
		//	}
		//	#endregion
		//}
		#endregion

		#region string
		public static string MixedCase(this string format)
		{
			return format.Substring(0,1).ToUpper() + format.Substring(1).ToLower();
		}
		/// <summary>
		/// Generate a temporary file name
		/// </summary>
		/// <param name="extension">The extension.</param>
		/// <returns>System.String.</returns>
		public static string GetTempFileName(string extension)
		{
			string	fileName;
			
			do
			{
				fileName = Path.Combine(Path.GetTempPath(), Path.ChangeExtension(Path.GetRandomFileName(), extension));
			}
			while(File.Exists(fileName));

			return fileName;
		}

		/// <summary>
		/// Super the trim a string (convert tabs to spaces, remove leading/trailing spaces, convert multiple spaces to single space, convert to lower case)
		/// </summary>
		/// <param name="input">The input.</param>
		/// <returns>System.String.</returns>
		public static string SuperTrim(this string input)
		{
			if(input == null) return null;
			StringBuilder	sb	= new StringBuilder();
			input = input.Replace("\t", " ").ToLower();

			bool	space	= false;
			foreach(char c in input)
			{
				if(c == ' ')
				{
					if(!space)	sb.Append(c);
					space = true;
				}
				else
				{
					if(!char.IsPunctuation(c))
					{	sb.Append(c);
						space = false;
					}
					else
					if(!space)
					{	
						sb.Append(' ');
						space = true;
					}
				}
			}
			return sb.ToString().Trim();
		}

		/// <summary>
		/// Compare two sets of tags.
		/// </summary>
		/// <param name="tags1">First tags to compare.</param>
		/// <param name="tags2">Second tags to compare</param>
		/// <returns><c>true</c> if equal, <c>false</c> otherwise</returns>
		public static bool CompareTags(this string tags1, string tags2)
		{
			if(string.IsNullOrWhiteSpace(tags1) && string.IsNullOrWhiteSpace(tags2))	return true;
			if(!string.IsNullOrWhiteSpace(tags1) && !string.IsNullOrWhiteSpace(tags2))	return false;

			List<string>	tl1 = new List<string>(tags1.SuperTrim().Split(' '));
			List<string>	tl2 = new List<string>(tags2.SuperTrim().Split(' '));

			if(tl1.Count != tl2.Count) return false;

			foreach(string tag in tl1)
				if(!tl2.Contains(tag)) return false;

			return true;
		}

		/// <summary>
		/// Generate a the MD5 hash.
		/// </summary>
		/// <param name="input">The input.</param>
		/// <returns>System.String.</returns>
		public static string MD5Hash(this string input)
		{
			MD5		md5			= MD5.Create();
			byte[]	inputBytes	= Encoding.ASCII.GetBytes(input);
			byte[]	hash		= md5.ComputeHash(inputBytes);
 
			StringBuilder sb = new StringBuilder();
			for (int i = 0; i < hash.Length; i++)
			{
				sb.Append(hash[i].ToString("X2"));
			}
			return sb.ToString();
		}

		/// <summary>
		/// Compute the Levenshtein distance between two strings
		/// </summary>
		/// <param name="input">The input.</param>
		/// <param name="comparedTo">The compared to.</param>
		/// <param name="caseSensitive">if set to <c>true</c> [case sensitive].</param>
		/// <returns>System.Double.</returns>
		public static double LevenshteinDistance(this string input, string comparedTo, bool caseSensitive = false)
		{
			if (string.IsNullOrWhiteSpace(input) || string.IsNullOrWhiteSpace(comparedTo)) return -1;
			if (!caseSensitive)
			{
				input		= input.ToLower();
				comparedTo	= comparedTo.ToLower();
			}
			int		inputLen		= input.Length;
			int		comparedToLen	= comparedTo.Length;
			int[,]	matrix			= new int[inputLen, comparedToLen];

			//initialize
			for(int i = 0; i < inputLen;		i++) matrix[i, 0] = i;
			for(int i = 0; i < comparedToLen;	i++) matrix[0, i] = i;

			//analyze
			for(int i = 1; i < inputLen; i++)
			{
				var si = input[i - 1];
				for(int j = 1; j < comparedToLen; j++)
				{
					char	tj		= comparedTo[j - 1];
					int		cost	= (si == tj) ? 0 : 1;

					var above	= matrix[i - 1, j];
					var left	= matrix[i, j - 1];
					var diag	= matrix[i - 1, j - 1];
					var cell	= FindMinimum(above + 1, left + 1, diag + cost);

					//transposition
					if (i > 1 && j > 1)
					{
						var trans = matrix[i - 2, j - 2] + 1;
						if (input[i - 2] != comparedTo[j - 1]) trans++;
						if (input[i - 1] != comparedTo[j - 2]) trans++;
						if (cell > trans) cell = trans;
					}
					matrix[i, j] = cell;
				}
			}
			return 1.0 - (double)matrix[inputLen - 1, comparedToLen - 1]  / Math.Max(inputLen, comparedToLen);
		}

		private static int FindMinimum(params int[] p)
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

		#region Dictionary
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

		public static void Append<TKey, TValue>(this IDictionary<TKey, TValue> first, IDictionary<TKey, TValue> second)
		{
			foreach (TKey key in second.Keys)
			{
				if (!first.ContainsKey(key)) first.Add(key, second[key]);
			}

		}
		#endregion
	
#if XML
		#region XMLElement
		/// <summary>
		/// Gets the element.
		/// </summary>
		/// <param name="doc">The document.</param>
		/// <param name="name">The name.</param>
		/// <returns>XmlElement.</returns>
		/// <exception cref="System.Exception"></exception>
		public static XmlElement	GetElement(this XmlElement doc, string name)
		{
			foreach(XmlElement node in doc.ChildNodes)
			{
				if(node.Name == name)
					return node;
			}
			throw new Exception(string.Format("No '{0}' element found.", name));
		}

		/// <summary>
		/// Gets the string.
		/// </summary>
		/// <param name="element">The element.</param>
		/// <param name="name">The name.</param>
		/// <returns>System.String.</returns>
		public static string		GetString(this XmlElement element, string name)
		{
			return element.GetElement(name).InnerText;
		}

		/// <summary>
		/// Gets the number.
		/// </summary>
		/// <param name="element">The element.</param>
		/// <param name="name">The name.</param>
		/// <returns>System.Double.</returns>
		public static double		GetNumber(this XmlElement element, string name)
		{
			return double.Parse(element.GetElement(name).InnerText);
		}

		/// <summary>
		/// Gets the integer.
		/// </summary>
		/// <param name="element">The element.</param>
		/// <param name="name">The name.</param>
		/// <returns>System.Int32.</returns>
		public static int			GetInteger(this XmlElement element, string name)
		{
			return int.Parse(element.GetElement(name).InnerText);
		}

		/// <summary>
		/// Gets the color.
		/// </summary>
		/// <param name="element">The element.</param>
		/// <param name="name">The name.</param>
		/// <returns>Color.</returns>
		public static Color			GetColor(this XmlElement element, string name)
		{	
			int color = int.Parse(element.GetElement(name).InnerText);

			//return Color.FromArgb(0, 255, 0, 128);
			return Color.FromArgb(255, (byte)((color >> 0) & 0xff), (byte)((color >> 8) & 0xff), (byte)((color >> 16) & 0xff));
		}

		/// <summary>
		/// Gets the bool.
		/// </summary>
		/// <param name="element">The element.</param>
		/// <param name="name">The name.</param>
		/// <returns><c>true</c> if XXXX, <c>false</c> otherwise</returns>
		public static bool			GetBool(this XmlElement element, string name)
		{
			bool b;
			if(bool.TryParse(element.GetElement(name).InnerText, out b))
				return b;
			else
				return false;
		}
		#endregion
#endif

		#region IList
		//  Sorts an IList<T> in place.
		/// <summary>
		/// Sorts the specified list.
		/// </summary>
		/// <typeparam name="T"></typeparam>
		/// <param name="list">The list.</param>
		/// <param name="comparison">The comparison.</param>
		public static void Sort<T>(this IList<T> list, Comparison<T> comparison)
		{
			ArrayList.Adapter((IList)list).Sort(new ComparisonComparer<T>(comparison));
		}

		// Convenience method on IEnumerable<T> to allow passing of a
		// Comparison<T> delegate to the OrderBy method.
		//public static IEnumerable<T> OrderBy<T>(this IEnumerable<T> list, Comparison<T> comparison)
		//{
		//	return list.OrderBy(t => t, new ComparisonComparer<T>(comparison));
		//}
		#endregion
		#region IEnumerable
		public static IEnumerable<T> FastReverse<T>(this IList<T> items)
		{
			for (int i = items.Count-1; i >= 0; i--)
			{
				yield return items[i];
			}
		}
		#endregion
	}

	// Wraps a generic Comparison<T> delegate in an IComparer to make it easy
	// to use a lambda expression for methods that take an IComparer or IComparer<T>
	/// <summary>
	/// Class ComparisonComparer
	/// </summary>
	/// <typeparam name="T"></typeparam>
	internal class ComparisonComparer<T> : IComparer<T>, IComparer
	{
		private readonly Comparison<T> _comparison;

		public ComparisonComparer(Comparison<T> comparison)
		{
			_comparison = comparison;
		}

		public int Compare(T x, T y)
		{
			return _comparison(x, y);
		}

		public int Compare(object o1, object o2)
		{
			return _comparison((T)o1, (T)o2);
		}
	}
}
