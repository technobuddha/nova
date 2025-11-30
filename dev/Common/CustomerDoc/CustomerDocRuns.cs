using System.Collections.Generic;

namespace Eliza.CustomerDoc
{
    /// <summary>
    /// List of runs in a paragraph. 
    /// </summary>
    public class CustomerDocRuns : List<CustomerDocRun>
    {
        /// <summary>
        /// Default constructor
        /// </summary>
        public CustomerDocRuns() : base()
        {
        }

        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="runs">list of runs to initialize new object with</param>
        public CustomerDocRuns(CustomerDocRuns runs) : base(runs)
        {
        }
    }
}
