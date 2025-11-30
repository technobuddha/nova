using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
    /// <summary>
    /// Module Case document component
    /// </summary>
    public class CaseVisitorComponent : VisitorComposite
    {
        protected List<VisitorComponent> OtherwiseComponents = new List<VisitorComponent>();

        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public CaseVisitorComponent(ModuleCase moduleComponent, ModuleComponent previousComponent) : base(moduleComponent, previousComponent)
        {
	         moduleComponent.InitConditions();
            if (moduleComponent.When != null)
            {
                ModuleComponent previous = null;
                foreach (ModuleComponent component in moduleComponent.When)
                {
                    Add(VisitorComponentFactory.Create(component, previous));
                    previous = component;
                }
            }
            if (moduleComponent.Otherwise != null)
            {
                ModuleComponent previous = null;
                foreach (ModuleComponent component in moduleComponent.Otherwise)
                {
                    OtherwiseComponents.Add(VisitorComponentFactory.Create(component, previous));
                    previous = component;
                }
            }
        }
        public override void Accept(ComponentVisitor visitor)
        {
            foreach (VisitorComponent component in Components)
                component.Accept(visitor);

            foreach (VisitorComponent component in OtherwiseComponents)
                component.Accept(visitor);

        }
    }
}
