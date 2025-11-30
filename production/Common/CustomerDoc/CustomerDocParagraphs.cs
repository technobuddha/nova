using System.Collections.Generic;

namespace Eliza.CustomerDoc
{
    /// <summary>
    /// List of customer document paragraphs
    /// </summary>
    public class CustomerDocParagraphs : List<CustomerDocParagraph>
    {
        /// <summary>
        /// Default Contructor
        /// </summary>
        public CustomerDocParagraphs() : base()
        {
        }

        /// <summary>
        /// Copy Constructor
        /// </summary>
        /// <param name="paragraphs">list of paragraphs to initialize new object with</param>
        public CustomerDocParagraphs(CustomerDocParagraphs paragraphs) : base(paragraphs)
        {
        }
    }
}
