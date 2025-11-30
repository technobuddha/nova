//using Eliza.Nova.Common.ApplicationContent.CodeGenerators;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators;

namespace Eliza.Nova.Designer.NovaContentTransformationsLibTests.Mocks
{
	/// <summary>
	/// Exposes otherwise protected members to unit tests.
	/// </summary>
	public class CodeGenerator_Public : Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.CodeGenerator
	{
		public CodeGenerator_Public(SpeechApplication app, AppVersion appVersion = null) : base(app, appVersion)
		{
		}
#if false // obsolete
		public JS PromptListToJsCode_Public(PromptList prompts)
		{
			return base.PromptListToJsCode(prompts);
		}

		public JS PromptListToJsComment_Public(PromptList prompts, bool ignorePromptWarnings)
		{
			return base.PromptListToJsComment(prompts, ignorePromptWarnings);
		}
#endif
	}
}
