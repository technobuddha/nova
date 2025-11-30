using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
    public class ScriptSnippetVisitorComponent : VisitorComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public ScriptSnippetVisitorComponent(ScriptSnippet moduleComponent, ModuleComponent previousComponent) : base(moduleComponent, previousComponent)
        {
        }
    }
}
