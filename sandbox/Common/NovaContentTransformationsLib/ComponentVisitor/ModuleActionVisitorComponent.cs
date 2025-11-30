using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
    public class ModuleActionVisitorComponent : VisitorComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public ModuleActionVisitorComponent(ModuleAction moduleComponent, ModuleComponent previousComponent) : base(moduleComponent, previousComponent)
        {
        }
    }
}
