using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		public static JS ToJSCode(this ConditionGroup conditionGroup, CodeGenerator generator)
		{
			var js				= new JS();
			var multipleExprs	= false;

			js.Append("(");
			foreach(Condition c in conditionGroup.Conditions)
			{
				if(multipleExprs)
				{
					switch(conditionGroup.ConditionConjunction)
					{
						case ConditionConjunction.AND:	js.Append(" && "); break;
						case ConditionConjunction.OR:	js.Append(" || "); break;
					}
				}

				js.Append(c.ToJS(generator));
				multipleExprs = true;
			}
			js.Append(")");
			return js;
		}
	}
}
