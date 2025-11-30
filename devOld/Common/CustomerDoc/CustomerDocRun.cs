using System;
using System.Collections.Generic;

namespace Eliza.CustomerDoc
{
    /// <summary>
    /// Run in a paragraph of a customer document. A run can have a style name and text
    /// </summary>
    public class CustomerDocRun
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="style">name of style to use for run</param>
        /// <param name="text">run text</param>
        public CustomerDocRun(string style, string text, string moduleName = "", bool isHyperlinked = false)
        {
            StyleName = style;
            Text = text;
            ModuleName = moduleName;
            IsHyperlinked = isHyperlinked;
        }
      
        /// <summary>
        /// Style name to use
        /// </summary>
        public string StyleName { get; set; }

        /// <summary>
        /// Text for run
        /// </summary>
        public string Text { get; set; }
     
        /// <summary>
        /// module name of a GoTo reference to hyperlink back to
        /// </summary>
        public string ModuleName { get; set; }
        /// <summary>
        /// Whether or not this text should be a hyperlink
        /// </summary>
        public bool IsHyperlinked { get; set; }
    }
}
