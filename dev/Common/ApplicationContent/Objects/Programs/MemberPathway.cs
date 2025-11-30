using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Programs
{
    public class MemberPathway
    {
        /// <summary>
        /// Outreaches contained in this program
        /// </summary>
        public List<Outreach> Applications { get; set; }

        /// <summary>
        /// Program Id
        /// </summary>
        public string Name { get; set; }
        public string Id { get; set; }

        public List<string> Comments { get; set; }

        public int Order { get; set; }

        public List<Timing> Timings { get; set; }
    }
}
