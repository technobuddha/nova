using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Programs
{
    public class Timing
    {
        public string SourceAppId { get; set; }
        public string DestinationAppId { get; set; }

        public List<string> Comments { get; set; }

        public string Value { get; set; }
    }
}
