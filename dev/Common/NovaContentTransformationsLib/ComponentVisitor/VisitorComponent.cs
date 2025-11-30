using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{

    /// <summary>
    /// Document component
    /// </summary>
    public abstract class VisitorComponent
    {
        protected ModuleComponent ModuleComponent;
        protected ModuleComponent PreviousModuleComponent;
      
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public VisitorComponent(ModuleComponent moduleComponent, ModuleComponent previousComponent) 
        {
            ModuleComponent = moduleComponent;
            PreviousModuleComponent = previousComponent;
        }

        public ModuleComponent GetModuleComponent()
        {
            return ModuleComponent;
        }
        protected virtual void Add(VisitorComponent moduleComponent) { }

        protected virtual void Remove(VisitorComponent moduleComponent) { }

        public virtual void Accept(ComponentVisitor visitor)
        {

        }
    }
}
