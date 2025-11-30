using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this Note note, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js		= new JS();
			var tabs	= new string('\t', indent);

			js.Append(tabs).AppendLine("/*");
			foreach(string text in note.NoteString)
				js.Append(tabs).Append(" *\t").AppendLine(text);
			js.Append(tabs).AppendLine(" */");

			return js;
		}
	}
}
