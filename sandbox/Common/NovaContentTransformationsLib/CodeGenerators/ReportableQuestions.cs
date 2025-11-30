using System.Collections.Generic;
using System.Runtime.Serialization;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators
{
    [DataContract]
    public class ReportableQuestions
    {
        private List<ReportableQuestion> QuestionsXX = new List<ReportableQuestion>();
        [DataMember]
        public List<ReportableQuestion> Questions
        {
            get { return QuestionsXX; }
            set
            {
                if (value != null)
                    QuestionsXX = value;
            }
        }
    }
}
