using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
    public class ComponentVisitor
    {
        public virtual void Visit(GoTo goTo) { }
        public virtual void Visit(ModuleCase moduleCase) { }
        public virtual void Visit(ConditionBlock condition){ }
        public virtual void Visit(LoopBlock loopBlock) { }
        public virtual void Visit(ModuleAction moduleAction) { }
        public virtual void Visit(Note note) { }
        public virtual void Visit(Question question) { }
        public virtual void Visit(ScriptSnippet scriptSnippet) { }
        public virtual void Visit(Statement statement) { }
        public virtual void Visit(Transfer transfer) { }

    }

    public class ReferencedModuleVisitor : ComponentVisitor
    {
        List<VisitorComponent> Components = new List<VisitorComponent>();
        Dictionary<int, GoTo> ReferencedModules = new Dictionary<int, GoTo>();

        public ReferencedModuleVisitor(SpeechApplication application)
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

        public List<GoTo> GetReferencedModules()
        {
            foreach (VisitorComponent vc in Components)
            {
                vc.Accept(this);
            }
            return new List<GoTo>(ReferencedModules.Values);
        }
        public override void Visit(GoTo goTo)
        {
            if (ReferencedModules.ContainsKey(goTo.Target.Reference) == false)
                ReferencedModules.Add(goTo.Target.Reference, goTo);
        }

    }
}
