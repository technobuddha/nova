using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this LoopBlock loopBlock, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js		= new JS();
			var tabs	= new string('\t', indent);

			switch(loopBlock.LoopType)
			{
				case LoopType.CountBased:
				{
					js.Append(tabs).AppendFormat("for(var {0} = 0; {0} < {1}; ++{0})", new string('i', indent), loopBlock.LoopCount).AppendLine();
					break;
				}

				case LoopType.TimeBased:
				{
					//TODO implement time based loops
					break;//throw new NotImplementedException();
				}
			}
			js.Append(tabs).AppendLine("{");
			foreach(ModuleComponent mc in loopBlock.LoopContents)
				js.Append(mc.ToJS(generator, module, language, indent + 1, ignorePromptWarnings));
			js.Append(tabs).AppendLine("}");

			return js;
		}
	}
}
