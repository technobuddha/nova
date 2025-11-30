//using Eliza.Nova.Common.ApplicationContent.CodeGenerators;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Designer.NovaContentTransformationsLibTests.Mocks;
using Eliza.Nova.Designer.NovaContentTransformationsLibTests.Support;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Designer.NovaContentTransformationsLibTests.CodeGenerator
{
	[TestClass]
	public class CodeGeneratorTests
	{
#if false // the PromptListToJsComment function no longer exists. This is designed to test the new
		// Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions.Extensions.ToJSComment
		// but that has been implemented as an internal class and method, hiding it from unit testing.
		[TestMethod]
		[TestCategory("CodeGenerator")]
		public void CodeGenerator_PromptListToJsComment()
		{
			SpeechApplication	sa	= new SpeechApplication();
			CodeGenerator_Public		cg	= new CodeGenerator_Public(sa);
			PromptList			pl  = new PromptList();

			pl.Add
			(	new MarkedStaticPrompt
				{
					Fragments	=	new List<Fragment>
					{
						new TextFragment("This is a test "),
						new TextFragment("of the emergency "),
						new TextFragment("broadcast system")
					},
					Bindings	=	new Dictionary<string,PromptBinding>
					{
						{	"",
							new PromptBinding
							{	BoundAudioPrompt	= HashPool.Next(),
								PromptText			= "This is a test of the emergency broadcast system"
							}
						}
					}
				}
			);

			pl.Add
			(	new MarkedVariablePrompt
				{
					Variables	=	new List<string> { "User Gender" },
					Fragments	=	new List<Fragment>
					{
						new TextFragment("Your little "),
						new DefinitionFragment("boy/girl"),
						new TextFragment(" should use the restroom with "),
						new DefinitionFragment("User Gender"),
						new TextFragment(" on the door.")
					},
					Bindings	=	new Dictionary<string,PromptBinding>
					{
						{	"M",
							new PromptBinding
							{	BoundAudioPrompt	= HashPool.Next(),
								PromptText			= "Your little boy should use the restroom with M on the door"
							}
						},
						{	"F",
							new PromptBinding
							{
								BoundAudioPrompt	= HashPool.Next(),
								PromptText			= "Your little girl should use the restroom with F on the door"
							}
						}
					}
				}
			);

			pl.Add
			(	new MarkedSpokenPrompt
				{
					Fragments	=	new List<Fragment>
					{
						new DefinitionFragment("User StreetAddress1"),
						new DefinitionFragment("User StreetAddress2"),
						new DefinitionFragment("User City"),
						new DefinitionFragment("User State"),
						new DefinitionFragment("User Country"),
						new DefinitionFragment("User ZipCode"),
					},
				}
			);

			pl.Add
			(	new MarkedLineBreak
				{
				}
			);
#if true // PromptListToJsComment is internal.
			Assert.AreEqual
			(	"//This is a test of the emergency broadcast systemYour little [boy/girl] should use the restroom with [User Gender] on the door.[User StreetAddress1][User StreetAddress2][User City][User State][User Country][User ZipCode]¶",
				cg.PromptListToJsComment_Public(pl, false).ToString()
			);
#endif
		}
#endif
	}
}
