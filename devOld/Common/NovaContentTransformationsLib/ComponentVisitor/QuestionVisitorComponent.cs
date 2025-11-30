using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Visitors
{
    public class QuestionVisitorComponent : VisitorComponent
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="moduleComponent">module component for this item</param>
        public QuestionVisitorComponent(Question moduleComponent, ModuleComponent previousComponent) : base(moduleComponent, previousComponent)
        {
        }
        public override void Accept(ComponentVisitor visitor)
        {
            visitor.Visit(ModuleComponent as Question);
        }
    }
}
