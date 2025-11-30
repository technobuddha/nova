using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Support
{
	public class PromptListCreator
	{

		/// <summary>
		/// For MarkedStaticPrompt. Always trims 2 or more space sequence down to one space.
		/// </summary>
		/// <param name="text"></param>
		/// <returns></returns>
		static public MarkedStaticPrompt		MarkedStatic(string text)
		{
			MarkedStaticPrompt	msp	= new MarkedStaticPrompt();
			msp.Fragments.Add(new TextFragment(text));
			Regex re = new Regex(@"[ ]{2,}");
			Match match = re.Match(text);
			if (match.Success)	// has two or more spaces in sequence. Replace with a single space
				text = re.Replace(text.Trim(), @" ");
			msp.Bindings.Add("", new PromptBinding(text));

			return msp;
		}

		/// <summary>
		/// For MarkedSpokenPrompt. Anything within square brackets must be a definition name.
		/// The rest is static text. For example: "Hello [User FirstName]."
		/// </summary>
		/// <param name="texts"></param>
		/// <returns></returns>
		static public Prompt		MarkedSpoken(params string[] texts)
		{
			MarkedSpokenPrompt	msp	= new MarkedSpokenPrompt();
			for(int i = 0; i < texts.Length; ++i)
			{
				string	text	= texts[i];

				if(text.StartsWith("[") && text.EndsWith("]"))
				{
					text = text.Substring(1, text.Length-2);

					msp.Fragments.Add(new DefinitionFragment(text));
				}
				else
					msp.Fragments.Add(new TextFragment(text));
			}

			return msp;
		}

		/// <summary>
		/// For MarkedNonSpokenPrompt
		/// </summary>
		/// <param name="text"></param>
		/// <returns></returns>
		static public Prompt MarkedNonSpoken(string text)
		{
			return new MarkedNonSpokenPrompt(text);
		}

		/// <summary>
		/// For MarkedVariablePrompt. Anything within square brackets must be a definition name.
		/// The rest is static text. For example: "Hello [User FirstName]."
		/// </summary>
		/// <param name="texts"></param>
		/// <returns></returns>
		static public MarkedVariablePrompt	MarkedVariable(params string[] texts)
		{
			MarkedVariablePrompt	mvp = new MarkedVariablePrompt();

			for(int i = 0; i < texts.Length; ++i)
			{
				string	text	= texts[i];

				if(text.StartsWith("[") && text.EndsWith("]"))
				{
					text = text.Substring(1, text.Length-2);

					if(text.Contains("="))
					{
						var	d	= text.Split('=')[0];
						var v	= text.Split('=')[1];

						mvp.Fragments.Add(new DefinitionFragment(d));
						if(!mvp.Variables.Contains(v))
							mvp.Variables.Add(v);
					}
					else
					{
						mvp.Fragments.Add(new DefinitionFragment(text));
						if(!mvp.Variables.Contains(text))
							mvp.Variables.Add(text);
					}
				}
				else
					mvp.Fragments.Add(new TextFragment(text));
			}

			return mvp;
		}

		/// <summary>
		/// For MarkedLineBreak.
		/// </summary>
		/// <returns></returns>
		static public Prompt			MarkedLineBreak()
		{
			return new MarkedLineBreak();
		}


	}
}
