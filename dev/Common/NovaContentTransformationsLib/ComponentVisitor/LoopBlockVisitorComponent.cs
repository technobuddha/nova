using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
    public class LoopBlockVisitorComponent : VisitorComposite
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public LoopBlockVisitorComponent(LoopBlock moduleComponent, ModuleComponent previousComponent) : base(moduleComponent, previousComponent)
        {
            if (moduleComponent != null)
            {
                ModuleComponent previous = null;

                foreach (ModuleComponent component in moduleComponent.LoopContents)
                {
                    Add(VisitorComponentFactory.Create(component, previous));
                    previous = component;
                }
            }
        }
        public override void Accept(ComponentVisitor visitor)
        {
            foreach (VisitorComponent component in Components)
                component.Accept(visitor);
        }
    }
}
