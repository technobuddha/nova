using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
    public class VisitorComposite : VisitorComponent
    {
        protected List<VisitorComponent> Components = new List<VisitorComponent>();
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public VisitorComposite(ModuleComponent moduleComponent, ModuleComponent previousComponent) : base(moduleComponent, previousComponent)
        {
        }
        protected override void Add(VisitorComponent moduleComponent)
        {
            Components.Add(moduleComponent);
        }
        protected override void Remove(VisitorComponent moduleComponent)
        {
            Components.Remove(moduleComponent);
        }
        public override void Accept(ComponentVisitor visitor)
        {
            foreach (VisitorComponent component in Components)
                component.Accept(visitor);
        }
    }
}
