using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.IO.Compression;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Common.ApplicationContent
{
	public static partial class Extensions
	{
		#region ...Constants
		private	static readonly char[]	endOfSentence	= { '.', '!', '?'			};
		private static readonly char[]	wordDelimiters	= { ' ', ',', ';', ':', '.', '?', '!', '"', '\'' };
		#endregion

		#region Mask
		public static string Mask(this string text, string mask)
		{
			int	i = 0;
			return Regex.Replace(mask, "#", (c) =>
			{
				var x = i < text.Length ? text.Substring(i, 1) : String.Empty;
				i++;
				return x;
			});
		}

		#endregion
		#region Possessive
		public static string Possessive(this string text)
		{
			if(text != null && text.Length > 0)
			{
				if(text.ToLower().EndsWith("s"))
					return text + "'";
				else
				if(char.IsUpper(text[text.Length - 1]))
					return text + "'S";
				else
					return text + "'s";
			}
			else
				return text;
		}
		#endregion
		#region Plural/Singular
		private	static readonly string[,] irregularPlurals =
		{
			{ "aircraft",			"aircraft"			},
			{ "alumnus",			"aalumni"			},
			{ "analysis",			"analyses"			},
			{ "antenna",			"antennae"			},	//antennas
			{ "appendix",			"appendices"		},
			{ "aquarium",			"aquaria"			},
			{ "axis",				"axes"				},
			{ "baby",				"babies"			},
			{ "bacterium",			"bacteria"			},
			{ "basis",				"bases"				},
			{ "beau",				"beaux"				},
			{ "bison",				"bison"				},
			{ "bureau",				"bureaus"			},	//bureaux
			{ "cactus",				"cacti"				},
			{ "calf",				"calves"			},
			{ "chateau",			"chateaux"			},
			{ "child",				"children"			},
			{ "cod",				"cod"				},
			{ "corpus",				"corpora"			},
			{ "cirriculm",			"curricula"			},
			{ "criterion",			"ceiteria"			},
			{ "crisis",				"crises"			},
			{ "curriculum",			"curricula"			},
			{ "datum",				"data"				},
			{ "daughter-in-law",	"daughters-in-law"	},
			{ "deer",				"deer"				},
			{ "diagnosis",			"diagnoses"			},
			{ "die",				"dice"				},
			{ "domino",				"dominoes"			},
			{ "dwarf",				"dwarves"			},
			{ "echo",				"echoes"			},
			{ "elf",				"elves"				},
			{ "elk",				"elk"				},
			{ "ellpsis",			"ellipses"			},
			{ "emphasis",			"emphases"			},
			{ "fireman",			"firemen"			},
			{ "fish",				"fish"				},
			{ "focus",				"focui"				},	//focuses
			{ "foot",				"feet"				},
			{ "formula",			"formulae"			},	//formulas
			{ "fungus",				"fungi"				},	//funguses
			{ "genus",				"genera"			},
			{ "goose",				"geese"				},
			{ "hair",				"hair"				},
			{ "half",				"halves"			},
			{ "hero",				"heroes"			},
			{ "hippopotamus",		"hippopotami"		},
			{ "hoof",				"hooves"			},
			{ "hypothesis",			"hypotheses"		},
			{ "index",				"indeces"			},	//indexes
			{ "knife",				"knives"			},
			{ "leaf",				"leaves"			},
			{ "life",				"lives"				},
			{ "loaf",				"loaves"			},
			{ "louse",				"lice"				},
			{ "man",				"men"				},
			{ "mango",				"mangoes"			},
			{ "matrix",				"matrices"			},	//matrixes
			{ "means",				"means"				},
			{ "medium",				"media"				},
			{ "memorandum",			"memoranda"			},
			{ "moose",				"moose"				},
			{ "motto",				"mottoes"			},
			{ "mouse",				"mice"				},
			{ "mud",				"mud"				},
			{ "nebula",				"nebulae"			},
			{ "neurosis",			"neuroses"			},
			{ "nucleus",			"nuculei"			},
			{ "oasis",				"oases"				},
			{ "octupus",			"octupi"			},
			{ "offspring",			"offspring"			},
			{ "ox",					"oxen"				},
			{ "paralysis",			"paralyses"			},
			{ "parenthesis",		"parentheses"		},
			{ "person",				"people"			},
			{ "phenomenon",			"phenomena"			},
			{ "plateau",			"plateaux"			},
			{ "policeman",			"policemen"			},
			{ "potato",				"potatoes"			},
			{ "quiz",				"quizzes"			},
			{ "radius",				"radii"				},
			{ "runner-up",			"runners-up"		},
			{ "salmon",				"salmon"			},
			{ "scarf",				"scarves"			},
			{ "schoolchild",		"schoolchildren"	},
			{ "series",				"series"			},
			{ "sheaf",				"sheaves"			},
			{ "sheep",				"sheep"				},
			{ "shelf",				"shelves"			},
			{ "son-in-law",			"sons-in-law"		},
			{ "species",			"species"			},
			{ "stimulus",			"stimuli"			},
			{ "stratum",			"strata"			},
			{ "syllabus",			"syllabui"			},
			{ "synopsis",			"synopses"			},
			{ "synthesis",			"syntheses"			},
			{ "tableau",			"tableaux"			},		//tableaus
			{ "thesis",				"theses"			},
			{ "thief",				"thieves"			},
			{ "tomato",				"tomatoes"			},
			{ "tooth",				"teeth"				},
			{ "tornado",			"tornadoes"			},
			{ "trout",				"trout"				},
			{ "veto",				"vetoes"			},
			{ "vertebra",			"vertebrae"			},
			{ "vita",				"vitae"				},
			{ "volcano",			"volcanoes"			},
			{ "warf",				"warves"			},
			{ "wife",				"wives"				},
			{ "woman",				"women"				},
			{ "workman",			"workmen"			},
		};
		public static string Plural(this string text)
		{
			if(text == null)					return null;
			if(string.IsNullOrWhiteSpace(text))	return string.Empty;

			string	plural	= null;
			string	lc		= text.ToLower();

			for(int i = 0; i < irregularPlurals.GetLength(0); ++i)
			{
				if(irregularPlurals[i, 0] == lc)
				{
					plural = irregularPlurals[i, 1];
					break;
				}
			}

			if(plural == null)
			{
				if(lc.EndsWith("fe"))
					plural = lc.Substring(0, lc.Length - 2)	+ "ves";
				else
				if(lc.EndsWith("f"))
					plural = lc.Substring(0, lc.Length - 1)	+ "ves";
				else
				if(lc.EndsWith("o"))
					plural = lc								+ "es";
				else
				if(lc.EndsWith("us"))
					plural = lc.Substring(0, lc.Length - 2) + "i";
				else
				if(lc.EndsWith("is"))
					plural = lc.Substring(0, lc.Length - 2) + "es";
				else
				if(lc.EndsWith("ix"))
					plural = lc.Substring(0, lc.Length - 2) + "ices";
				else
				if(lc.EndsWith("on"))
					plural = lc.Substring(0, lc.Length - 2) + "a";
				else
				if(lc.EndsWith("eau"))
					plural = lc                             + "x";

				//(oo) ==> (ee)
				//(a)  ==> ae

				else
				if(lc.EndsWith("s") || lc.EndsWith("z") || lc.EndsWith("ch") || lc.EndsWith("sh") || lc.EndsWith("x"))
					plural = lc								+ "es";
				else
				if(lc.EndsWith("ay") || lc.EndsWith("ey") || lc.EndsWith("iy") || lc.EndsWith("oy") || lc.EndsWith("uy"))
					plural = lc								+ "s";
				else
				if(lc.EndsWith("y"))
					plural = lc.Substring(0, lc.Length - 1) + "ies";
				else
					plural = lc								+ "s";
			}

			return plural.MatchCase(text);
		}

		public static string Singular(this string text)
		{
			if(text == null)				return null;
			if(text == string.Empty)		return string.Empty;

			string single	= null;
			string lc		= text.ToLower();

			for(int i = 0; i < irregularPlurals.GetLength(0); ++i)
			{
				if(irregularPlurals[i, 1] == lc)
				{
					single = irregularPlurals[i, 0];
					break;
				}
			}

			if(single == null)
			{
				if(lc.EndsWith("ies"))
					single = lc.Substring(0, lc.Length - 3) + "y";
				else
				if(lc.EndsWith("es"))
					single = lc.Substring(0, lc.Length - 2);
				else
				if(lc.EndsWith("s"))
					single = lc.Substring(0, lc.Length - 1);
				else
					single = lc;
			}

			return single.MatchCase(text);
		}
		#endregion
		#region ToCapital
		public static string ToCapital(this string text, CultureInfo culture = null)
		{
			if(culture == null)	culture	= CultureInfo.InvariantCulture;

			if(text != null && text.Length > 1)
				return text.Substring(0, 1).ToUpper(culture) + text.Substring(1);
			else
				return null;
		}
		#endregion
		#region ToCapitalWords
		public static		string		ToCapitalWords(this string text, CultureInfo culture = null)
		{
			if(culture == null)	culture	= CultureInfo.InvariantCulture;

			if(text == null || text == string.Empty)
				return text;
			else
			{
				bool	startOfWord	= true;
				var		sb			= new StringBuilder(text.Length);

				foreach(var c in text)
				{
					if(char.IsWhiteSpace(c) || char.IsPunctuation(c))
					{
						sb.Append(c);
						startOfWord	= true;
					}
					else
					{
						sb.Append(startOfWord ? char.ToUpper(c, culture) : c);
						startOfWord = false;
					}
				}

				return sb.ToString();
			}
		}
		#endregion
		#region ToSmall
		public static string ToSmall(this string text, CultureInfo culture = null)
		{
			if(culture == null) culture = CultureInfo.InvariantCulture;

			if(text != null && text.Length > 1)
				return text.Substring(0, 1).ToLower(culture) + text.Substring(1);
			else
				return null;
		}
		#endregion
		#region ToSmallWords
		public static		string		ToSmallWords(this string text, CultureInfo culture = null)
		{
			if(culture == null)	culture = CultureInfo.InvariantCulture;

			if(text == null || text == string.Empty)
				return text;
			else
			{
				bool	startOfWord	= true;
				var		sb			= new StringBuilder(text.Length);

				foreach(var c in text)
				{
					if(char.IsWhiteSpace(c) || char.IsPunctuation(c))
					{
						sb.Append(c);
						startOfWord	= true;
					}
					else
					{
						sb.Append(startOfWord ? char.ToLower(c, culture) : c);
						startOfWord = false;
					}
				}

				return sb.ToString();
			}
		}
		#endregion
		#region ToTitle
		private static		Regex		smallWords	= new Regex(@"^(a|an|and|as|at|but|by|en|for|if|in|nor|of|on|or|per|the|to|v\.|vs\.?|via|du|de|del|et|la|los|el|da|der|des|auf)$", RegexOptions.IgnoreCase);
		private static		Regex		letters		= new Regex(@"[A-Za-z0-9\u00C0-\u00FF]+[^\s-]*");
		private static		Regex		separators1	= new Regex(@"[\s-]");
		private static		Regex		separators2	= new Regex(@"[A-Z]|\..");
		private static		Regex		separators3	= new Regex(@"[-:·]");

		public static		string		ToTitle(this string text)
		{
			return letters.Replace
			(	text,
				delegate(Match m)
				{
					if
					(	m.Index > 0
					&&	m.Index + m.Value.Length != text.Length
					&&	smallWords.IsMatch(m.Value)
					&&	(m.Index < 2 || !separators3.IsMatch(text.Substring(m.Index - 2, 1)))
					&&	(	text[m.Index + m.Value.Length] != '-'
						||	text[m.Index - 1] == '-'
						)
					&&	separators1.IsMatch(text.Substring(m.Index - 1, 1))
					)
					{
						return m.Value.ToLower();
					}

					if(separators2.IsMatch(m.Value.Substring(1)))
						return m.Value;

					return m.Value.Substring(0, 1).ToUpper() + m.Value.Substring(1);
				}
			);
		}
		#endregion
		#region MatchCase
		public static string MatchCase(this string text, string match)
		{
			if(text == null)					return null;
			if(text == string.Empty)			return string.Empty;

			if(match == null || match.Length == 0)
				return text;
			else
			if(match.Length == 1)
			{
				if(Char.IsUpper(match[0]))
					return text.ToUpper();
				else
					return text.ToLower();
			}
			else
			{
				if(Char.IsUpper(match[0]) && Char.IsUpper(match[1]))
					return text.ToUpper();
				else
				if(Char.IsUpper(match[0]))
					return text.Substring(0, 1).ToUpper() + text.Substring(1).ToLower();
				else
					return text.ToLower();
			}
		}
		#endregion
		#region IndexOfEndOfSentance
		public static int IndexOfEndOfSentence(this string text)
		{
			int		eosPosition	= -1;

			// Check if we find a period
			while((eosPosition = text.IndexOfAny(endOfSentence, eosPosition + 1)) >= 0)
			{
				if(eosPosition == text.Length-1 || text[eosPosition+1] == ' ' || text[eosPosition+1] == '"' || text[eosPosition+1] == '\'') 	// if we are at the end of the string, or we find a space or a quote after the punctuation: it is the end of sentence
				{
					if(eosPosition < text.Length-1)
					{
						++eosPosition;
						while(eosPosition < text.Length - 1 && text[eosPosition+1] == ' ')
							++eosPosition;
					}
					return eosPosition;
				}
			}

			return -1;
		}
		#endregion
		#region SplitSentences
		public static IList<string>	SplitSentences(this string text)
		{
			List<string>	result	= new List<string>();

			int		eop		= -1;
			for(int i = 0; i < text.Length; ++i)
			{
				if(text[i].IsPunctuation() || text[i] == ' ')
					eop = i+1;
				else
					break;
			}
			if(eop > 0)
			{
				result.Add(text.Substring(0, eop));
				text = text.Substring(eop);
			}

			int		eosPos	= -1;
			while((eosPos = text.IndexOfEndOfSentence()) >= 0)
			{
				result.Add(text.Substring(0, eosPos+1));
				if(eosPos >= text.Length-2)
					text = string.Empty;
				else
					text = text.Substring(eosPos+1);
			}

			if(text.Length > 0)
				result.Add(text);

			return result;
		}
		#endregion
		#region IsSentence
		public static bool IsSentence(this string text)
		{
			if(String.IsNullOrWhiteSpace(text))
				return false;
			else
			{
				int	end	= text.Length-1;
				while(end > 0 && (text[end] == ' ' || text[end] == '"' || text[end] == '\'')) --end;
				return endOfSentence.Contains(text[end]);
			}
		}
		#endregion
		#region IsEndOfSentence
		public static bool IsEndOfSentence(this string text)
		{
			if(String.IsNullOrWhiteSpace(text))
				return true;
			else
			{
				text = text.Trim();
				while(text[text.Length-1] == '"' || text[text.Length-1] == '\'') text = text.Substring(0, text.Length-1);
				return text.Length == 1 && (endOfSentence.Contains(text[0]));
			}
		}
		#endregion
		#region IsPunctuation
		public static bool IsPunctuation(this string text)
		{
			for(int i = 0; i < text.Length; ++i)
			{
				if(!wordDelimiters.Contains(text[i])) return false;
			}

			return true;
		}
		#endregion
		#region LeadingPuncuation
		public static int LeadingPunctuation(this string text)
		{
			for(int i = 0; i < text.Length; ++i)
			{
				if(!wordDelimiters.Contains(text[i])) return i;
			}
			return text.Length;
		}
		#endregion
		#region TrailingWhiteSpace
		public static int TrailingWhiteSpace(this string text)
		{
			for(int i = text.Length-1; i >= 0; --i)
			{
				if(text[i] != ' ') return i+1;
			}
			return 0;
		}
		#endregion
		#region WordCont
		public static int WordCount(this string text)
		{
			return text.Split(wordDelimiters, StringSplitOptions.RemoveEmptyEntries).Length;
		}
		#endregion
		#region SuperTrim
		public static string SuperTrim(this string input)
		{
			if(input == null) return null;

			StringBuilder sb	= new StringBuilder();
			input				= input.Replace("\t", " ").ToLower();

			bool space = false;
			foreach(char c in input)
			{
				if(c == ' ')
				{
					if (!space) sb.Append(c);
					space = true;
				}
				else
				if(c == '\'' || c == '-' || c == '"')
				{
					space = false;
				}
				else
				{
					if(!char.IsPunctuation(c))
					{
						sb.Append(c);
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
		#endregion
		#region RemoveWhiteSpace
		public static string RemoveWhiteSpace(this string text)
		{
			return Regex.Replace(text, @"\s+", string.Empty);
		}
		#endregion

		#region ToFileName
		public static string ToFileName(this string text)
		{
			return Regex.Replace(text, @"[/\\:*?""<>|_]+", "_");       //Other possibilities: #$+%!`&'={}@[]	OneDrive: "#%*:<>?/\|   ~"#%&*:<>?/\{|}
		}
		#endregion
		#region CompareTags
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
		#endregion
		#region ReplaceNonAlphaCharacters
		private static Regex	_nonAlphaCharactersRegex	= new Regex(@"[\W]");

		public static string ReplaceNonAlphaCharacters(this string str, string replaceWith = "")
		{
			return _nonAlphaCharactersRegex.Replace(str, replaceWith).Trim();
		}
		#endregion
		#region LevenshteinDistance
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
					var cell = Minimum(above + 1, left + 1, diag + cost);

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
		#endregion
		#region TrimWithEndOfSentence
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
		#endregion
		#region RemoveSpecialCharacters
		public static string RemoveSpecialCharacters(this string value)
		{
			return Regex.Replace(value, "[^0-9a-zA-Z]+", "");
		}
		#endregion
		#region RemoveSpecialChatacters2
		public static string RemoveSpecialCharacters2(this string value)
		{
			return Regex.Replace(value, "[^A-Za-z\\s]+", "");
		}
		#endregion
		#region RemoveNonDigits
		public static string RemoveNonDigits(this string text)
		{
			return Regex.Replace(text, @"\D+", string.Empty);
		}
		#endregion
		#region Compress
		public static string Compress(this string value)
		{
			{
				byte[]			buffer	= Encoding.UTF8.GetBytes(value);
				MemoryStream	ms		= new MemoryStream();
				using(GZipStream zip = new GZipStream(ms, CompressionMode.Compress, true))
				{
					zip.Write(buffer, 0, buffer.Length);
					zip.Close();
				}

				ms.Position = 0;
				MemoryStream outStream	= new MemoryStream();
				byte[] compressed		= new byte[ms.Length];
				ms.Read(compressed, 0, compressed.Length);

				byte[] gzBuffer = new byte[compressed.Length + 4];
				System.Buffer.BlockCopy(compressed, 0, gzBuffer, 4, compressed.Length);
				System.Buffer.BlockCopy(BitConverter.GetBytes(buffer.Length), 0, gzBuffer, 0, 4);
				return Convert.ToBase64String(gzBuffer);
			}
		}
		#endregion
		#region Decompress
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
		#endregion
		#region ToJSSttring
		public	static	string ToJSString(this string text)
		{
			if(text == null)
				return "null";
			else
				return $"'{text.Replace("'", "\\'")}'";
		}
		#endregion
		#region FirstLine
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
		#endregion
		#region FirstLineWithIndicator
		public static string FirstLineWithIndicator(this string value)
		{
			int index = value.IndexOf(Environment.NewLine);
			if (index == -1)
				return value;
			else
				return value.Substring(0, index) + "*";
		}
		#endregion
		#region UnAccent
		/// <summary>
		/// Convert string with accents into un accented string
		/// </summary>
		/// <param name="value">The value.</param>
		/// <returns></returns>
		public static string UnAccent(this string value)
		{
			byte[] stringBytes = Encoding.GetEncoding(1251).GetBytes(value);	// 8 bit characters
			string noAccentsString = Encoding.ASCII.GetString(stringBytes);		// 7 bit characters
			return noAccentsString;
		}
		#endregion
		#region UppercaseWords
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
		#region CorrectMSWord
		public static string CorrectMSWord(this string text)
		{
			return text
					.Replace('\u0091', '\'')         //private use one						=> quote
					.Replace('\u0092', '\'')         //private use two						=> quote
					.Replace('\u0096', '-')			//long dash								=> Dash
					.Replace('\u00A0', ' ')			//No-Break Space						=> Space
					.Replace("\u00A9", "(C)")		//Copyright Sign						=> (C)
					.Replace('\u00AB', '"')         //french quote		                    => Quote
					.Replace('\u00AC', '-')         //word optional hyphen					=> Dash
					.Replace('\u00AD', '-')         //soft hyphen   						=> Dash
					.Replace("\u00AE", "(R)")		//Registered Sign						=> (R)
					.Replace('\u00BB', '"')         //alternative primary level quote		=> Quote
					.Replace("\u00BC", "1/4")		//Vulgar Fraction One Quarter			=> 1/4
					.Replace("\u00BD", "1/2")		//Vulgar Fraction One Half				=> 1/2
					.Replace("\u00BE", "3/4")       //Vulgar Fraction Three Quarters		=> 3/4
					.Replace('\u1680', ' ')         //ogham space							=> Space
					.Replace('\u180E', ' ')         //mongolian vowel separator				=> Space
					.Replace('\u2000', ' ')         //EN QUAD								=> Space
					.Replace('\u2001', ' ')         //EM QUAD								=> Space
					.Replace('\u2002', ' ')         //En Space								=> Space
					.Replace('\u2003', ' ')			//Em space								=> Space
					.Replace('\u2004', ' ')			//3 per Em space						=> Space
					.Replace('\u2005', ' ')			//4 per Em space    					=> Space
					.Replace('\u2006', ' ')			//6 per Em space						=> Space
					.Replace('\u2007', ' ')			//figure space							=> Space
					.Replace('\u2008', ' ')			//punctuation   						=> Space
					.Replace('\u2009', ' ')			//thin space							=> Space
					.Replace('\u200A', ' ')			//hair space							=> Space
					.Replace('\u200B', ' ')			//zero width space						=> Space
					.Replace('\u2010', '-')			//Hyphen								=> Dash
					.Replace('\u2011', '-')			//Non-Breaking Hyphen					=> Dash
					.Replace('\u2012', '-')			//Figure Dash							=> Dash
					.Replace('\u2013', '-')			//En Dash								=> Dash
					.Replace('\u2014', '-')			//Em Dash								=> Dash
					.Replace('\u2015', '-')			//Horizontal Bar						=> Dash
					.Replace('\u2017', '_')			//Double Low Line						=> Underscore
					.Replace('\u2018', '\'')		//Left Single Quotation Mark			=> Apostrophe
					.Replace('\u2019', '\'')		//Right Single Quotation Mark			=> Apostrophe
					.Replace('\u201A', '\'')		//Single Low-8 Quotation Mark			=> Apostrophe
					.Replace('\u201B', '\'')		//Single High-9 Reverse Quotation Mark	=> Apostrophe
					.Replace('\u201C', '"')			//Left Double Quotation Mark			=> Quote
					.Replace('\u201D', '"')			//Right Double Quotation Mark			=> Quote
					.Replace('\u201E', '"')			//Double Low-9 Quotation Mark				=> Quote
					.Replace('\u201F', '"')			//Double High Reveresed Quotation Mark	=> Quote
					.Replace("\u2026", "...")		//Horizontal Ellipsis					=> ...
					.Replace('\u202F', ' ')         //narrow non-breaking space				=> Space
					.Replace('\u2039', '"')         //french Quotation Mark  				=> Quote
					.Replace('\u203A', '"')			//french Quotation Mark			    	=> Quote
					.Replace('\u2053', '-')         //Swung dash						    => Dash
					.Replace('\u205F', ' ')         // medium mathematical space			=> Space
					.Replace('\u2060', ' ')         //another non-breaking space			=> Space
					.Replace("\u20AC", "(E)")		//Euro Sign								=> (E)
					.Replace("\u2122", "(TM)")		//Trade Mark Sign						=> (TM)
					.Replace("\u2190", "<--")		//Leftwards Arrow						=> <--
					.Replace("\u2192", "-->")		//Rightwards Arrow						=> -->
					.Replace("\u21D0", "<==")		//Leftwards Double Arrow				=> <==
					.Replace("\u21D2", "==>")		//Rightwards Double Arrow				=> ==>
					.Replace("\u21D4", "<=>")		//Left Right Double Arrow				=> <=>
					.Replace("\u2639", ":(")		//White Frowning Face					=> :(
					.Replace("\u263A", ":)")        //White Smiling Face					=> :)
					.Replace('\u3000', ' ')			//ideographic space						=> Space
					.Replace('\uFEFF', ' ')			//Zero width, no break space			=> Space
					;
		}
		#endregion
		#region ToDateTime
		private static	string					pre			= "^\\s*";
		private static	string					post		= "\\s*$";
		private static	string					sep			= "(?:\\s+|\\s*[/.-]\\s*)";
		private static	string					m			= "([1-9]|[0][1-9]|[1][012])";
		private static	string					month		= "(jan|january|feb|february|mar|march|apr|april|may|jun|june|jul|july|aug|august|sep|sept|september|oct|october|nov|november|dec|december)";
		private static	string					d			= "([1-9]|[0][1-9]|[12][0-9]|[3][01])";
		private static	string					y			= "(\\d{4})";
		private static	string					time		= "(?:(?:\\s+|\\s*t\\s*)(?:(\\d{1,2}):(\\d{2})(?:[:](\\d{1,2})(?:[.,](\\d+))?)?(?:\\s*(a|p)(?:m)?)?)?)?";
		private static	string					zone		= "(?:\\s*(?:(Z)|(?:gmt)?(?:([+-]\\d{1,2})(?:[:](\\d{2}))?)))?";
		private static	Regex					mdyNumeric	= new Regex(pre + m + sep + d + sep + y + time + zone + post);
		private static	Regex					ymdNumeric	= new Regex(pre + y + sep + m + sep + d + time + zone + post);
		private static	Regex					mdyString	= new Regex(pre + month + sep + d + sep + y + time + zone + post);
		private static	Regex					dmyString	= new Regex(pre + d + sep + month + sep + y + time + zone + post);
		private static	Regex					ymdString	= new Regex(pre + y + sep + month + sep + d + time + zone + post);
		private static	Regex					ydmString	= new Regex(pre + y + sep + d + sep + month + time + zone + post);
		private static	Regex					mNumeric	= new Regex(pre + m + post);
		private static	Regex					mString		= new Regex(pre + month + post);
		private static	Regex					myNumeric	= new Regex(pre + m + sep + y + post);
		private static	Regex					ymNumeric	= new Regex(pre + y + sep + m + post);
		private static	Regex					myString	= new Regex(pre + month + sep + y + post);
		private static	Regex					ymString	= new Regex(pre + y + sep + month + post);
		private static	Regex					yNumeric	= new Regex(pre + y + post);
		private static	Regex					mdNumeric	= new Regex(pre + m + sep + d + post);				//PHH TODO add md processing
		private static	Regex					mdString	= new Regex(pre + month + sep + d + post);
		private static	Regex					dmString	= new Regex(pre + d + sep + month + post);

		private static	Dictionary<string, int>	month2num	= new Dictionary<string, int>
		{
			{ "jan",	 1 }, { "january",	 1 },
			{ "feb",	 2 }, { "february",	 2 },
			{ "mar",	 3 }, { "march",	 3 },
			{ "apr",	 4 }, { "april",	 4 },
			{ "may",	 5 },
			{ "jun",	 6 }, { "june",		 6 },
			{ "jul",	 7 }, { "july",		 7 },
			{ "aug",	 8 }, { "august",	 8 },
			{ "sep",	 9 }, { "sept",		 9 }, { "september",	9 },
			{ "oct",	10 }, { "october",	10 },
			{ "nov",	11 }, { "november",	11 },
			{ "dec",	12 }, { "december",	12 }
		};

		private static Dictionary<string, DayOfWeek>	dow2num		= new Dictionary<string, DayOfWeek>
		{
			{ "sunday",		DayOfWeek.Sunday },		{ "su",	DayOfWeek.Sunday },		{ "sun",	DayOfWeek.Sunday },
			{ "monday",		DayOfWeek.Monday },		{ "mo",	DayOfWeek.Monday },		{ "mon",	DayOfWeek.Monday },
			{ "tuesday",	DayOfWeek.Tuesday },	{ "tu",	DayOfWeek.Tuesday },	{ "tue",	DayOfWeek.Tuesday },	{ "tues", DayOfWeek.Tuesday },
			{ "wednesday",	DayOfWeek.Wednesday },	{ "we",	DayOfWeek.Wednesday },	{ "wed",	DayOfWeek.Wednesday },
			{ "thursday",	DayOfWeek.Thursday },	{ "th",	DayOfWeek.Thursday },	{ "thu",	DayOfWeek.Thursday },	{ "thur", DayOfWeek.Thursday }, { "thurs", DayOfWeek.Thursday },
			{ "friday",		DayOfWeek.Friday },		{ "fr",	DayOfWeek.Friday },		{ "fri",	DayOfWeek.Friday },
			{ "saturday",	DayOfWeek.Saturday },	{ "sa",	DayOfWeek.Saturday },	{ "sat",	DayOfWeek.Saturday },
		};


		public static DateTime ToDateTime(this string text)
		{
			var	dto	= DateTimeOffset.Now;
			var gmt	= dto.Offset;
			var d	= dto.LocalDateTime;
			var dY	= 0;
			var dM	= 0;
			var dD	= 0;
			var tH	= 0;
			var tM	= 0;
			var tS	= 0;
			var tF	= 0;
			var xH	= gmt.Hours;	//-gmt / 60;
			var xM	= Math.Abs(gmt.Minutes);
			var zH	= xH;
			var zM	= xM;

			text = text.ToLower();

			Match	match;

			if((match = mdyNumeric.Match(text)).Success)
			{
				dM	= int.Parse(match.Groups[1].Value);
				dD	= int.Parse(match.Groups[2].Value);
				dY	= int.Parse(match.Groups[3].Value);
			}
			else
			if((match = ymdNumeric.Match(text)).Success)
			{
				dM	= int.Parse(match.Groups[2].Value);
				dD	= int.Parse(match.Groups[3].Value);
				dY	= int.Parse(match.Groups[1].Value);
			}
			else
			if((match = mdyString.Match(text)).Success)
			{
				dM	= month2num[match.Groups[1].Value];
				dD	= int.Parse(match.Groups[2].Value);
				dY	= int.Parse(match.Groups[3].Value);
			}
			else
			if((match = dmyString.Match(text)).Success)
			{
				dM	= month2num[match.Groups[2].Value];
				dD	= int.Parse(match.Groups[1].Value);
				dY	= int.Parse(match.Groups[3].Value);
			}
			else
			if((match = ymdString.Match(text)).Success)
			{
				dM	= month2num[match.Groups[2].Value];
				dD	= int.Parse(match.Groups[3].Value);
				dY	= int.Parse(match.Groups[1].Value);
			}
			else
			if((match = ydmString.Match(text)).Success)
			{
				dM	= month2num[match.Groups[3].Value];
				dD	= int.Parse(match.Groups[2].Value);
				dY	= int.Parse(match.Groups[1].Value);
			}

			if(!match.Success)
			{
				if((match = mNumeric.Match(text)).Success)
				{
					dM	= int.Parse(match.Groups[1].Value);
					dY	= 1000;
					dD	= 1;
				}
				else
				if((match = mString.Match(text)).Success)
				{
					dM	= month2num[match.Groups[1].Value];
					dY	= 1000;
					dD	= 1;
				}
				else
				if((match = myNumeric.Match(text)).Success)
				{
					dM	= int.Parse(match.Groups[1].Value);
					dY	= int.Parse(match.Groups[2].Value);
					dD	= 1;
				}
				else
				if((match = ymNumeric.Match(text)).Success)
				{
					dM	= int.Parse(match.Groups[2].Value);
					dY	= int.Parse(match.Groups[1].Value);
					dD	= 1;
				}

				else
				if((match = myString.Match(text)).Success)
				{
					dM	= month2num[match.Groups[1].Value];
					dY	= int.Parse(match.Groups[2].Value);
					dD	= 1;
				}
				else
				if((match = ymString.Match(text)).Success)
				{
					dM	= month2num[match.Groups[2].Value];
					dY	= int.Parse(match.Groups[1].Value);
					dD	= 1;
				}
				else
				if((match = yNumeric.Match(text)).Success)
				{
					dM	= 1;
					dY	= int.Parse(match.Groups[1].Value);
					dD	= 1;
				}
				else
				{
					return DateTime.Parse(text);
				}
			}
			else
			{
				tH	= string.IsNullOrWhiteSpace(match.Groups[4].Value) ? 0 : int.Parse(match.Groups[4].Value);
				tM	= string.IsNullOrWhiteSpace(match.Groups[5].Value) ? 0 : int.Parse(match.Groups[5].Value);
				tS	= string.IsNullOrWhiteSpace(match.Groups[6].Value) ? 0 : int.Parse(match.Groups[6].Value);
				tF	= string.IsNullOrWhiteSpace(match.Groups[7].Value) ? 0 : (int)(double.Parse("0." + match.Groups[7].Value) * 1000);

				if(match.Groups[8].Value == "p" && tH != 12)
					tH += 12;
				else
				if(match.Groups[8].Value == "a" && tH == 12)
					tH -= 12;

				if(match.Groups[9].Value != "z")
				{
					zH = string.IsNullOrWhiteSpace(match.Groups[10].Value) ? xH: int.Parse(match.Groups[10].Value);
					zM = string.IsNullOrWhiteSpace(match.Groups[11].Value) ? xM : int.Parse(match.Groups[11].Value);
				}
			}

			d	= new DateTime(dY, dM, dD, tH, tM, tS, tF);
			d	= d.AddMinutes((xH < 0 ? (xH * 60 - xM) : (xH * 60 + xM)) - (zH < 0 ? (zH * 60 - zM) : (zH * 60 + zM)));
			return d;
		}

		public static bool IsDateTime(this string text, bool ambiguous = true)
		{
			DateTime	dummy;

			return	mdyNumeric.IsMatch(text)
				||	ymdNumeric.IsMatch(text)
				||	mdyString.IsMatch(text)
				||	dmyString.IsMatch(text)
				||	ymdString.IsMatch(text)
				||	ydmString.IsMatch(text)
				||	myNumeric.IsMatch(text)
				||	ymNumeric.IsMatch(text)
				||	mString.IsMatch(text)
				||	myString.IsMatch(text)
				||	ymString.IsMatch(text)
				||	yNumeric.IsMatch(text)
				||	(	ambiguous
					&&	(	mNumeric.IsMatch(text)
						||	DateTime.TryParse(text, out dummy)
						)
					)
				;
		}

		public static DayOfWeek ToDayOfWeek(this string text)
		{
			if(text.IsNumber())
			{
				double	n = double.Parse(text);
				if(n.IsInteger() && n >= 0 && n <= 6)
					return (DayOfWeek)n;
			}
			else
			{
				DayOfWeek	dow;
				if(dow2num.TryGetValue(text.ToLowerInvariant(), out dow))
					return dow;
			}

			throw new FormatException($"The string '{text}' can not be converted into a day of the week");
		}

		public static int ToMonth(this string text)
		{
			if(text.IsNumber())
			{
				double	n = double.Parse(text);
				if(n.IsInteger() && n >= 1 && n <= 12)
					return (int)n;
			}
			else
			{
				int month;
				if(month2num.TryGetValue(text.ToLowerInvariant(), out month))
					return month;
			}

			throw new FormatException($"The string '{text}' can not be converted into a month");
		}

		public static int ToMonthDate(this string text)
		{
			Match	match;
			var		dD	= 0;
			var		dM	= 0;

			if((match = mdNumeric.Match(text)).Success)
			{
				dM	= int.Parse(match.Groups[1].Value);
				dD	= int.Parse(match.Groups[2].Value);
			}
			else
			if((match = mdString.Match(text)).Success)
			{
				dM	= month2num[match.Groups[1].Value];
				dD	= int.Parse(match.Groups[2].Value);
			}
			else
			if((match = dmString.Match(text)).Success)
			{
				dM	= month2num[match.Groups[2].Value];
				dD	= int.Parse(match.Groups[1].Value);
			}
			else
				throw new FormatException($"The string '{text}' can not be converted into a month/date");

			return dM * 100 + dD;
		}

		public static int ToMonthYear(this string text)
		{
			Match match;
			var		dM	= 0;
			var		dY	= 0;

			if((match = myNumeric.Match(text)).Success)
			{
				dM	= int.Parse(match.Groups[1].Value);
				dY	= int.Parse(match.Groups[2].Value);
			}
			else
			if((match = ymNumeric.Match(text)).Success)
			{
				dM	= int.Parse(match.Groups[2].Value);
				dY	= int.Parse(match.Groups[1].Value);
			}
			else
			if((match = myString.Match(text)).Success)
			{
				dM	= month2num[match.Groups[1].Value];
				dY	= int.Parse(match.Groups[2].Value);
			}
			else
			if((match = ymString.Match(text)).Success)
			{
				dM	= month2num[match.Groups[2].Value];
				dY	= int.Parse(match.Groups[1].Value);
			}
			else
				throw new FormatException($"The string '{text}' can not be converted into a month/year");

			return dY * 12 + dM;
		}

		public static int ToDayOfMonth(this string text)
		{
			double	n;
			if(double.TryParse(text, out n))
			{
				if(n.IsInteger() && n >= 1 && n <= 31)
					return (int)n;
			}

			throw new FormatException($"The string '{text}' can not be converted into a day of the month");
		}
		#endregion
		#region isNumber
		public static bool IsNumber(this string text)
		{
			double dummy;
			return double.TryParse(text, out dummy);
		}
		#endregion
		#region ToJsonNetCamelCase
		public static string ToJsonNetCamelCase(this string s)
		{
			if (string.IsNullOrEmpty(s) || !char.IsUpper(s[0]))
				return s;

			char[] chars = s.ToCharArray();

			for(int i = 0; i < chars.Length; i++)
			{
				if (i == 1 && !char.IsUpper(chars[i]))
					break;

				bool hasNext = (i + 1 < chars.Length);
				if (i > 0 && hasNext && !char.IsUpper(chars[i + 1]))
					break;

				char c = char.ToLowerInvariant(chars[i]);
				chars[i] = c;
			}

			return new string(chars);
		}
		#endregion
		#region CompressWhitespace
		private static Regex reCompressWhitespace	= new Regex(@"\s\s+");
		public static string CompressWhitespace(this string text)
		{
			return reCompressWhitespace.Replace(text, " ");
		}
		#endregion
	}
}
