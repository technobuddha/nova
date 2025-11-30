using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{


    public class ReferencedComponentVisitor : ComponentVisitor
    {
        List<VisitorComponent> Components = new List<VisitorComponent>();
        List<VisitorComponent> ReferencedComponents = new List<VisitorComponent>();

        public ReferencedComponentVisitor(SpeechApplication application)
        {
            if ((application.Flow.Module != null) && (application.Flow.Module.Components != null))
            {
                ModuleComponent previousComponent = null;

                foreach (ModuleComponent mc in application.Flow.Module.Components)
                {
                    VisitorComponent component = VisitorComponentFactory.Create(mc, previousComponent);
                    Components.Add(component);
                    previousComponent = mc;
                }
            }
        }

        public List<VisitorComponent> GetReferenceComponents()
        {
            foreach (VisitorComponent vc in Components)
            {
                vc.Accept(this);
            }
            return ReferencedComponents;
        }

        public override void Visit(ModuleCase moduleCase)
        {

        }

    }
}
