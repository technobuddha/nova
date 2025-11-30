using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		private static Regex	nonJavascript	= new Regex(@"[^0-9A-Za-z_$]");

		public static string ToJSVariable(this string text)
		{
			return nonJavascript.Replace(text, String.Empty).Trim();
		}
	}
}
