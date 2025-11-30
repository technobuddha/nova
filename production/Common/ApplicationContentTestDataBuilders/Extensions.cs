using System;
using System.Collections.Generic;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Web;

namespace Eliza.CloudX.InteractionDesignerCommon.ApplicationContent
{
	internal static class Extensions
	{
		#region LoopType
		public static Type[] GetDerivedTypes(this Type baseType, Assembly assembly)
		{
			return (from t in assembly.GetTypes()
					where t.IsSubclassOf(baseType)
					select t
					).ToArray();
		}
		#endregion

		#region string
		private	static readonly char[]	endOfSentence	= { '.', '!', '?'			};
		private static readonly char[]	wordDelimiters	= { ' ', ',', '.', '?', '!' };

		public static int IndexOfEndOfSentence(this string text)
		{
			int		eosPosition	= -1;

			// Check if we find a period
			while((eosPosition = text.IndexOfAny(endOfSentence, eosPosition + 1)) >= 0)
			{
				if(eosPosition == text.Length-1 || text[eosPosition+1] == ' ') 	// if we are at the end of the string, or we find a space after the punctuation: it is the end of sentence
					break;
			}

			return eosPosition;
		}

		public static IList<string>	SplitSentences(this string text)
		{
			List<string>	result	= new List<string>();
			text					= text.Trim();

			int		eosPos	= -1;
			while((eosPos = text.IndexOfEndOfSentence()) >= 0)
			{
				result.Add(text.Substring(0, eosPos+1));
				if(eosPos+2 >= text.Length)
					text = string.Empty;
				else
					text = text.Substring(eosPos+2).TrimStart();
			}

			if(text.Length > 0)
				result.Add(text);

			return result;
		}

		public static bool EndsWithEndOfSentence(this string text)
		{
			if(String.IsNullOrWhiteSpace(text))
				return false;
			else
				return endOfSentence.Contains(text[text.Length - 1]);
		}

		public static bool IsEndOfSentence(this string text)
		{
			if(String.IsNullOrWhiteSpace(text))
				return true;
			else
				return text.Length == 1 && endOfSentence.Contains(text[0]);
		}

		public static int WordCount(this string text)
		{
			return text.Split(wordDelimiters, StringSplitOptions.RemoveEmptyEntries).Length;
		}

		/// <summary>
		/// Super the trim a string (convert tabs to spaces, remove leading/trailing spaces, convert multiple spaces to single space, convert to lower case)
		/// </summary>
		/// <param name="input">The input.</param>
		/// <returns>System.String.</returns>
		public static string SuperTrim(this string input)
		{
			if (input == null) return null;
			StringBuilder sb = new StringBuilder();
			input = input.Replace("\t", " ").ToLower();

			bool space = false;
			foreach (char c in input)
			{
				if (c == ' ')
				{
					if (!space) sb.Append(c);
					space = true;
				}
				else
				{
					if (!char.IsPunctuation(c))
					{
						sb.Append(c);
						space = false;
					}
					else
						if (!space)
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
			if (string.IsNullOrWhiteSpace(tags1) && string.IsNullOrWhiteSpace(tags2)) return true;
			if (!string.IsNullOrWhiteSpace(tags1) && !string.IsNullOrWhiteSpace(tags2)) return false;

			List<string> tl1 = new List<string>(tags1.SuperTrim().Split(' '));
			List<string> tl2 = new List<string>(tags2.SuperTrim().Split(' '));

			if (tl1.Count != tl2.Count) return false;

			foreach (string tag in tl1)
				if (!tl2.Contains(tag)) return false;

			return true;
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
				input = input.ToLower();
				comparedTo = comparedTo.ToLower();
			}
			int inputLen = input.Length;
			int comparedToLen = comparedTo.Length;
			int[,] matrix = new int[inputLen, comparedToLen];

			//initialize
			for (int i = 0; i < inputLen; i++) matrix[i, 0] = i;
			for (int i = 0; i < comparedToLen; i++) matrix[0, i] = i;

			//analyze
			for (int i = 1; i < inputLen; i++)
			{
				var si = input[i - 1];
				for (int j = 1; j < comparedToLen; j++)
				{
					char tj = comparedTo[j - 1];
					int cost = (si == tj) ? 0 : 1;

					var above = matrix[i - 1, j];
					var left = matrix[i, j - 1];
					var diag = matrix[i - 1, j - 1];
					var cell = FindMinimum(above + 1, left + 1, diag + cost);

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
			return 1.0 - (double)matrix[inputLen - 1, comparedToLen - 1] / Math.Max(inputLen, comparedToLen);
		}


		/// <summary>
		/// Trims spaces and removes end of sentence  characters [{ ' ', ',', '.', '?', '!' }] at the end
		/// </summary>
		/// <param name="value">The value.</param>
		/// <returns></returns>
		public static string TrimWithEndOfSentence(this string value)
		{
			String str = value.Trim();
			if (!String.IsNullOrEmpty(str))
			{
				char[] endChar = new char[] { ' ', ',', '.', '?', '!' };
				if (endChar.Contains(str[str.Length - 1]))
					str = str.Substring(0, str.Length - 1);
			}
			return str;
		}

		public static string RemoveSpecialCharacters(this string value)
		{
			return Regex.Replace(value, "[^0-9a-zA-Z]+", "");
		}

		/// <summary>
		/// Removes the special characters but no spaces or numerics
		/// Used for transition words
		/// </summary>
		/// <param name="value">The value.</param>
		/// <returns></returns>
		public static string RemoveSpecialCharacters2(this string value)
		{
			return Regex.Replace(value, "[^A-Za-z\\s]+", "");
		}

		public static string Compress(this string value)
		{
			{
				byte[] buffer = Encoding.UTF8.GetBytes(value);
				MemoryStream ms = new MemoryStream();
				using (GZipStream zip = new GZipStream(ms, CompressionMode.Compress, true))
				{
					zip.Write(buffer, 0, buffer.Length);
				}

				ms.Position = 0;
				MemoryStream outStream = new MemoryStream();

				byte[] compressed = new byte[ms.Length];
				ms.Read(compressed, 0, compressed.Length);

				byte[] gzBuffer = new byte[compressed.Length + 4];
				System.Buffer.BlockCopy(compressed, 0, gzBuffer, 4, compressed.Length);
				System.Buffer.BlockCopy(BitConverter.GetBytes(buffer.Length), 0, gzBuffer, 0, 4);
				return Convert.ToBase64String(gzBuffer);
			}
		}

		public static string Decompress(this string value)
		{
			byte[] gzBuffer = Convert.FromBase64String(value);
			using (MemoryStream ms = new MemoryStream())
			{
				int msgLength = BitConverter.ToInt32(gzBuffer, 0);
				ms.Write(gzBuffer, 4, gzBuffer.Length - 4);

				byte[] buffer = new byte[msgLength];

				ms.Position = 0;
				using (GZipStream zip = new GZipStream(ms, CompressionMode.Decompress))
				{
					zip.Read(buffer, 0, buffer.Length);
				}

				return Encoding.UTF8.GetString(buffer);
			}
		}

		public static string Escape(this string value)
		{
			return HttpUtility.HtmlEncode(value);
		}

		public static string UnEscape(this string value)
		{
			return HttpUtility.HtmlDecode(value);
		}

		/// <summary>
		/// Return the first line only of a multiline string
		/// </summary>
		/// <param name="value">The value.</param>
		/// <returns></returns>
		public static string FirstLine(this string value)
		{
			int index = value.IndexOf(Environment.NewLine);
			if (index == -1)
				return value;
			else
				return value.Substring(0, index);
		}

		public static string FirstLineWithIndicator(this string value)
		{
			int index = value.IndexOf(Environment.NewLine);
			if (index == -1)
				return value;
			else
				return value.Substring(0, index) + "*";
		}

		/// <summary>
		/// Convert string with accents into un accented string
		/// </summary>
		/// <param name="value">The value.</param>
		/// <returns></returns>
		public static string UnAccent(this string value)
		{
			byte[] stringBytes = Encoding.GetEncoding(1251).GetBytes(value); // 8 bit characters
			string noAccentsString = Encoding.ASCII.GetString(stringBytes); // 7 bit characters
			return noAccentsString;
		}

		/// <summary>
		/// Convert first character of every word into uppercase.
		/// </summary>
		/// <param name="value">The value.</param>
		/// <returns></returns>
		public static string UppercaseWords(this string value)
		{
			char[] array = value.ToCharArray();
			// Handle the first letter in the string.
			if (array.Length >= 1)
			{
				if (char.IsLower(array[0]))
				{
					array[0] = char.ToUpper(array[0]);
				}
			}
			// Scan through the letters, checking for spaces.
			// ... Uppercase the lowercase letters following spaces.
			for (int i = 1; i < array.Length; i++)
			{
				if (array[i - 1] == ' ')
				{
					if (char.IsLower(array[i]))
					{
						array[i] = char.ToUpper(array[i]);
					}
				}
			}
			return new string(array);
		}
		#endregion

		#region List
		public static bool EqualsList<V>(this List<V> me, List<V> other)
		{
			if(other == null)				return false;
			if(other.Count != me.Count)		return false;

			for(var i = 0; i < me.Count; ++i)
			{
				dynamic	thisItem	= me[i];
				dynamic	thatItem	= other[i];

				if(!thisItem.Equals(thatItem))
					return false;
			}

			return true;
		}
		#endregion

		#region Dictionary
		public static bool EqualsDictionary<K, V>(this Dictionary<K, V> me, Dictionary<K, V> other)
		{
			if(other == null)				return false;
			if(other.Count != me.Count)		return false;

			foreach(KeyValuePair<K, V> item in me)
			{
				if(!other.ContainsKey(item.Key))		return false;
				
				V	thatItem	= other[item.Key];
				V	thisItem	= item.Value;

				if(!thisItem.Equals(thatItem))
					return false;
			}

			return true;
		}
		#endregion

		#region int[]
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
		public static bool DictionaryEqual<TKey, TValue>(this IDictionary<TKey, TValue> first, IDictionary<TKey, TValue> second)
		{
			if (first == second) return true;
			if ((first == null) || (second == null)) return false;
			if (first.Count != second.Count) return false;

			var comparer = EqualityComparer<TValue>.Default;

			foreach (KeyValuePair<TKey, TValue> kvp in first)
			{
				TValue secondValue;
				if (!second.TryGetValue(kvp.Key, out secondValue)) return false;
				if (!comparer.Equals(kvp.Value, secondValue)) return false;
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

		#region IEnumerable
		public static IEnumerable<T> FastReverse<T>(this IList<T> items)
		{
			for (int i = items.Count - 1; i >= 0; i--)
			{
				yield return items[i];
			}
		}
		#endregion
	}
}
